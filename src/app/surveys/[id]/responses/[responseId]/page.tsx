
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { getSession } from '@/lib/auth';
import { getDb } from '@/lib/firebase-admin';
import { Form, SurveyResponse } from '@/types';
import { format } from 'date-fns';
import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';

async function getSurveyAndResponse(surveyId: string, responseId: string) {
    const db = getDb();
    if (!db) {
        return { survey: null, response: null };
    }

    const surveyDoc = await db.collection('surveys').doc(surveyId).get();
    if (!surveyDoc.exists) {
        return { survey: null, response: null };
    }

    const responseDoc = await db.collection('surveys').doc(surveyId).collection('responses').doc(responseId).get();
    if (!responseDoc.exists) {
        return { survey: { id: surveyDoc.id, ...surveyDoc.data() } as Form, response: null };
    }

    return {
        survey: { id: surveyDoc.id, ...surveyDoc.data() } as Form,
        response: { id: responseDoc.id, ...responseDoc.data() } as SurveyResponse
    }
}

function getAnswerValue(value: any) {
    if (typeof value === 'string') {
        return value;
    }
    if (Array.isArray(value)) {
        return value.join(', ');
    }
    if (typeof value === 'object' && value !== null) {
        return Object.entries(value)
            .map(([row, answer]) => `${row}: ${Array.isArray(answer) ? answer.join(', ') : answer}`)
            .join('; ');
    }
    return 'N/A';
}


export default async function SingleResponsePage({ params }: { params: Promise<{ id: string, responseId: string }> }) {
    const { id, responseId } = await params;
    const session = await getSession();
    const { survey, response } = await getSurveyAndResponse(id, responseId);

    if (!survey) {
        notFound();
    }

    if (survey.ownerId !== session?.uid) {
        redirect('/sign-in');
    }

    if (!response) {
        notFound();
    }

    const questionMap = new Map(survey.questions.map(q => [q.id, q.title]));

    return (
        <main className="min-h-screen bg-background p-4 sm:p-6 md:p-8">
            <div className="max-w-4xl mx-auto">
                <div className="mb-6">
                    <Button variant="link" asChild className="p-0 h-auto">
                        <Link href={`/surveys/${survey.id}/responses`}>&larr; Back to all responses</Link>
                    </Button>
                </div>
                <Card>
                    <CardHeader>
                        <CardTitle>Response Details</CardTitle>
                        <CardDescription>
                            Submitted on {format(new Date(response.submittedAt), 'PPP p')}
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        {response.answers.map((answer, index) => (
                            <div key={answer.questionId}>
                                <h3 className="font-semibold text-lg">{questionMap.get(answer.questionId) || 'Untitled Question'}</h3>
                                <p className="text-muted-foreground mt-1">{getAnswerValue(answer.value)}</p>
                                {index < response.answers.length - 1 && <Separator className="mt-6" />}
                            </div>
                        ))}
                    </CardContent>
                </Card>
            </div>
        </main>
    );
}
