
import { getDb } from '@/lib/firebase-admin';
import { Form } from '@/types';
import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const db = getDb();
    if (!db) {
      console.error('Firebase database not available');
      return NextResponse.json({ message: 'Database not available' }, { status: 500 });
    }

    const snapshot = await db.collection('surveys').where('ownerId', '==', session.uid).get();
    const surveys = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    return NextResponse.json(surveys);
  } catch (error) {
    console.error('Error fetching surveys:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const db = getDb();
    if (!db) {
      console.error('Firebase database not available');
      return NextResponse.json({ message: 'Database not available' }, { status: 500 });
    }

    const surveyData: Omit<Form, 'id'> = await req.json();
    const docRef = await db.collection('surveys').add({
      ...surveyData,
      ownerId: session.uid
    });
    return NextResponse.json({ id: docRef.id, ...surveyData, ownerId: session.uid }, { status: 201 });
  } catch (error) {
    console.error('Error creating survey:', error); // Log the error object for more details
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
