

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { getDb } from '@/lib/firebase-admin';
import { Form, SurveyResponse } from '@/types';
import { Download, Eye } from 'lucide-react';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { format } from 'date-fns';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { getSession } from '@/lib/auth';

async function getSurvey(id: string) {
    const db = getDb();
    if (!db) {
        return null;
    }
    const doc = await db.collection('surveys').doc(id).get();
    if (!doc.exists) {
        return null;
    }
    return { id: doc.id, ...doc.data() } as Form;
}

async function getResponses(id: string) {
    const db = getDb();
    if (!db) {
        return [];
    }
    const snapshot = await db.collection('surveys').doc(id).collection('responses').orderBy('submittedAt', 'desc').get();
    if (snapshot.empty) {
        return [];
    }
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as SurveyResponse));
}


export default async function ResponsesPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const session = await getSession();
    const survey = await getSurvey(id);

    if (!survey) {
        notFound();
    }

    if (survey.ownerId !== session?.uid) {
        redirect('/sign-in');
    }

    const responses = await getResponses(id);


    return (
        <main className="min-h-screen bg-background p-4 sm:p-6 md:p-8">
            <div className="max-w-7xl mx-auto">
                <div className="flex justify-between items-center mb-6">
                    <div className="space-y-1">
                        <Button variant="link" asChild className="p-0 h-auto">
                            <Link href="/">&larr; Back to Surveys</Link>
                        </Button>
                        <h1 className="text-3xl font-bold">Survey Responses</h1>
                    </div>
                    <Button asChild>
                        <Link href={`/api/surveys/${id}/responses/csv`} target="_blank">
                            <Download className="mr-2" />
                            Download CSV
                        </Link>
                    </Button>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Responses for: &apos;{survey.title}&apos;</CardTitle>
                        <CardDescription>A list of all {responses.length} responses for this survey.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {responses.length > 0 ? (
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Submission Date</TableHead>
                                        <TableHead>Respondent</TableHead>
                                        <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {responses.map((response) => (
                                        <TableRow key={response.id}>
                                            <TableCell>
                                                {format(new Date(response.submittedAt), 'PPP p')}
                                            </TableCell>
                                            <TableCell>{response.respondentEmail || 'Anonymous'}</TableCell>
                                            <TableCell className="text-right">
                                                <Button variant="ghost" size="icon" asChild>
                                                    <Link href={`/surveys/${survey.id}/responses/${response.id}`} title="View Response">
                                                        <Eye />
                                                    </Link>
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        ) : (
                            <div className="text-center py-12">
                                <p>No responses yet.</p>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </main>
    );
}
