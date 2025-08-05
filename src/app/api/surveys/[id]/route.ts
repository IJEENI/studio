
import { getDb } from '@/lib/firebase-admin';
import { Form } from '@/types';
import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';

async function getSurvey(id: string) {
  const db = getDb();
  if (!db) {
    throw new Error('Database not available');
  }
  const doc = await db.collection('surveys').doc(id).get();
  if (!doc.exists) {
    return null;
  }
  return { id: doc.id, ...doc.data() } as Form;
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const db = getDb();
    if (!db) {
      return NextResponse.json({ message: 'Database not available' }, { status: 500 });
    }
    const doc = await db.collection('surveys').doc(id).get();
    if (!doc.exists) {
      return NextResponse.json({ message: 'Survey not found' }, { status: 404 });
    }
    // Public view, no auth needed
    return NextResponse.json({ id: doc.id, ...doc.data() });
  } catch (error) {
    console.error('Error fetching survey:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await getSession();
    const surveyToUpdate = await getSurvey(id);

    if (!session || surveyToUpdate?.ownerId !== session.uid) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const db = getDb();
    if (!db) {
      return NextResponse.json({ message: 'Database not available' }, { status: 500 });
    }

    const surveyData: Partial<Form> = await req.json();
    await db.collection('surveys').doc(id).update(surveyData);
    return NextResponse.json({ id, ...surveyData });
  } catch (error) {
    console.error('Error updating survey:', error instanceof Error ? error.message : error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await getSession();
    const surveyToDelete = await getSurvey(id);

    if (!session || surveyToDelete?.ownerId !== session.uid) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const db = getDb();
    if (!db) {
      return NextResponse.json({ message: 'Database not available' }, { status: 500 });
    }

    await db.collection('surveys').doc(id).delete();
    return new Response(null, { status: 204 });
  } catch (error) {
    console.error('Error deleting survey:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
