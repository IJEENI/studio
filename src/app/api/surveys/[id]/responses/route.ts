
import { db } from '@/lib/firebase-admin';
import { SurveyResponse } from '@/types';
import { NextRequest, NextResponse } from 'next/server';
import * as admin from 'firebase-admin';

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const responseData: Omit<SurveyResponse, 'id' | 'surveyId' | 'submittedAt'> = await req.json();
    const surveyId = params.id;
    const surveyRef = db.collection('surveys').doc(surveyId);

    // Use a transaction to increment the response count and add the new response atomically.
    await db.runTransaction(async (transaction) => {
      const surveyDoc = await transaction.get(surveyRef);
      if (!surveyDoc.exists) {
        throw new Error("Survey not found");
      }

      const newResponse: Omit<SurveyResponse, 'id'> = {
          surveyId,
          submittedAt: Date.now(),
          answers: responseData.answers
      };

      const newResponseRef = surveyRef.collection('responses').doc();
      transaction.set(newResponseRef, newResponse);
      
      const currentResponseCount = surveyDoc.data()?.responseCount || 0;
      transaction.update(surveyRef, { responseCount: currentResponseCount + 1 });
    });


    return NextResponse.json({ message: 'Response submitted' }, { status: 201 });
  } catch (error) {
    console.error('Error creating response:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}

export async function GET(
    req: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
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
