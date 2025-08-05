import { db } from '@/lib/firebase-admin';
import { SurveyResponse } from '@/types';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const responseData: Omit<SurveyResponse, 'id' | 'surveyId' | 'submittedAt'> = await req.json();
    const surveyId = params.id;

    const newResponse: Omit<SurveyResponse, 'id'> = {
        surveyId,
        submittedAt: Date.now(),
        answers: responseData.answers
    };

    const docRef = await db.collection('surveys').doc(surveyId).collection('responses').add(newResponse);

    return NextResponse.json({ id: docRef.id, ...newResponse }, { status: 201 });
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
        const responses = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        return NextResponse.json(responses);
    } catch (error) {
        console.error('Error fetching responses:', error);
        return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
    }
}
