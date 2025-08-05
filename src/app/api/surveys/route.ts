import { db } from '@/lib/firebase-admin';
import { Form } from '@/types';
import { NextRequest, NextResponse } from 'next/server';

export async function GET() {
  try {
    const snapshot = await db.collection('surveys').get();
    const surveys = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    return NextResponse.json(surveys);
  } catch (error) {
    console.error('Error fetching surveys:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const survey: Form = await req.json();
    const { id, ...surveyData } = survey;
    const docRef = await db.collection('surveys').add(surveyData);
    return NextResponse.json({ id: docRef.id, ...surveyData }, { status: 201 });
  } catch (error) {
    console.error('Error creating survey:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
