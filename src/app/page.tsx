

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { getDb, isFirebaseAdminConfigValid } from '@/lib/firebase-admin';
import type { Form } from '@/types';
import { Eye, Pencil, Trash2, BarChart3, Share2 } from 'lucide-react';
import Link from 'next/link';
import DeleteSurveyDialog from '@/components/delete-survey-dialog';
import UserNav from '@/components/user-nav';
import { getSession } from '@/lib/auth';
import ShareSurveyButton from '@/components/share-survey-button';
//implementation of getSession is assumed to be available
async function getSurveys(userId?: string) {
    if (!userId || !isFirebaseAdminConfigValid()) {
        return [];
    }

    const db = getDb();
    if (!db) {
        return [];
    }

    try {
        const snapshot = await db.collection('surveys').where('ownerId', '==', userId).get();
        const surveys = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Form));
        return surveys;
    } catch (error) {
        console.error('Error fetching surveys:', error);
        return [];
    }
}

export default async function Home() {
    const session = await getSession();
    const surveys = await getSurveys(session?.uid);

    return (
        <main className="min-h-screen bg-background p-4 sm:p-6 md:p-8">
            <div className="max-w-7xl mx-auto">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-3xl font-bold">My Surveys</h1>
                    <div className="flex items-center gap-4">
                        <UserNav />
                        <Button asChild>
                            <Link href="/build">Create New Survey</Link>
                        </Button>
                    </div>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Survey List</CardTitle>
                        <CardDescription>A list of all your created surveys.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Title</TableHead>
                                    <TableHead className="text-center">Responses</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {session && surveys.length > 0 ? (
                                    surveys.map((survey) => (
                                        <TableRow key={survey.id}>
                                            <TableCell className="font-medium">{survey.title}</TableCell>
                                            <TableCell className="text-center">{survey.responseCount || 0}</TableCell>
                                            <TableCell className="text-right space-x-2">
                                                <ShareSurveyButton
                                                    surveyId={survey.id}
                                                    surveyTitle={survey.title}
                                                    surveySettings={survey.settings}
                                                />
                                                <Button variant="ghost" size="icon" asChild>
                                                    <Link href={`/surveys/${survey.id}/responses`} title="Responses">
                                                        <BarChart3 />
                                                    </Link>
                                                </Button>
                                                <Button variant="ghost" size="icon" asChild>
                                                    <Link href={`/surveys/${survey.id}`} title="View" target="_blank">
                                                        <Eye />
                                                    </Link>
                                                </Button>
                                                <Button variant="ghost" size="icon" asChild>
                                                    <Link href={`/build/${survey.id}`} title="Edit">
                                                        <Pencil />
                                                    </Link>
                                                </Button>
                                                <DeleteSurveyDialog surveyId={survey.id}>
                                                    <Button variant="ghost" size="icon" title="Delete">
                                                        <Trash2 className="text-destructive" />
                                                    </Button>
                                                </DeleteSurveyDialog>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={3} className="text-center">
                                            {session ? "You haven't created any surveys yet." : "Please sign in to see your surveys."}
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>
        </main>
    );
}
