

import { getDb } from '@/lib/firebase-admin';
import { SurveyResponse, Form } from '@/types';
import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const db = getDb();
    if (!db) {
      return NextResponse.json({ message: 'Database not available' }, { status: 500 });
    }

    const responseData: Omit<SurveyResponse, 'id' | 'surveyId' | 'submittedAt'> = await req.json();
    const surveyId = params.id;
    const surveyRef = db.collection('surveys').doc(surveyId);
    const session = await getSession();

    // Use a transaction to increment the response count and add the new response atomically.
    await db.runTransaction(async (transaction) => {
      const surveyDoc = await transaction.get(surveyRef);
      if (!surveyDoc.exists) {
        throw new Error("Survey not found");
      }

      const survey = surveyDoc.data() as Form;

      const isOwner = survey.ownerId === session?.uid;
      const isInvited = survey.settings?.access === 'private' && session?.email && survey.settings?.invitedEmails?.includes(session.email);
      const canSubmit = survey.settings?.access === 'public' || isOwner || isInvited;

      if (!canSubmit) {
        throw new Error("You are not authorized to submit a response to this survey.");
      }

      const newResponse: Omit<SurveyResponse, 'id'> = {
        surveyId,
        submittedAt: Date.now(),
        answers: responseData.answers,
        respondentEmail: session?.email || undefined,
      };

      const newResponseRef = surveyRef.collection('responses').doc();
      transaction.set(newResponseRef, newResponse);

      const currentResponseCount = surveyDoc.data()?.responseCount || 0;
      transaction.update(surveyRef, { responseCount: currentResponseCount + 1 });
    });


    return NextResponse.json({ message: 'Response submitted' }, { status: 201 });
  } catch (error: any) {
    console.error('Error creating response:', error);
    return NextResponse.json({ message: error.message || 'Internal Server Error' }, { status: error.message.includes('authorized') ? 403 : 500 });
  }
}

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const db = getDb();
    if (!db) {
      return NextResponse.json({ message: 'Database not available' }, { status: 500 });
    }

    const session = await getSession();
    const surveyDoc = await db.collection('surveys').doc(params.id).get();
    if (!surveyDoc.exists || surveyDoc.data()?.ownerId !== session?.uid) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const snapshot = await db.collection('surveys').doc(params.id).collection('responses').orderBy('submittedAt', 'desc').get();
    if (snapshot.empty) {
      return NextResponse.json([]);
    }
    const responses = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    return NextResponse.json(responses);
  } catch (error) {
    console.error('Error fetching responses:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
