

import FormRenderer from '@/components/form-renderer';
import { db } from '@/lib/firebase-admin';
import { Form } from '@/types';
import { notFound } from 'next/navigation';
import { getSession } from '@/lib/auth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertTriangle } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

async function getSurvey(id: string) {
    try {
        const doc = await db.collection('surveys').doc(id).get();
        if (!doc.exists) {
            return null;
        }
        return { id: doc.id, ...doc.data() } as Form;
    } catch (error) {
        console.error('Error fetching survey:', error);
        return null;
    }
}

export default async function SurveyPage({ params }: { params: { id: string }}) {
  const survey = await getSurvey(params.id);
  const session = await getSession();

  if (!survey) {
    notFound();
  }

  const isOwner = survey.ownerId === session?.uid;
  const isInvited = survey.settings?.access === 'private' && session?.email && survey.settings?.invitedEmails?.includes(session.email);

  const canView = survey.settings?.access === 'public' || isOwner || isInvited;

  if (!canView) {
    return (
      <main className="min-h-screen bg-secondary/30 py-12 px-4 flex items-center justify-center">
        <Card className="w-full max-w-md text-center">
            <CardHeader>
                <CardTitle className="flex justify-center">
                    <AlertTriangle className="w-12 h-12 text-destructive" />
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                <h2 className="text-2xl font-bold">Access Denied</h2>
                <p className="text-muted-foreground">
                    This survey is private and you have not been invited to respond.
                </p>
                {!session && (
                    <Button asChild>
                        <Link href={`/sign-in?redirect=/surveys/${params.id}`}>Sign in to check access</Link>
                    </Button>
                )}
            </CardContent>
        </Card>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-secondary/30 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <FormRenderer form={survey} session={session} />
      </div>
    </main>
  );
}
