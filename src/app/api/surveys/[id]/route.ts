
import { db } from '@/lib/firebase-admin';
import { Form } from '@/types';
import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';

async function getSurvey(id: string) {
    const doc = await db!.collection('surveys').doc(id).get();
    if (!doc.exists) {
        return null;
    }
    return { id: doc.id, ...doc.data() } as Form;
}

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const doc = await db!.collection('surveys').doc(params.id).get();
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
  { params }: { params: { id: string } }
) {
  try {
    const session = await getSession();
    const surveyToUpdate = await getSurvey(params.id);

    if (!session || surveyToUpdate?.ownerId !== session.uid) {
        return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const surveyData: Partial<Form> = await req.json();
    await db!.collection('surveys').doc(params.id).update(surveyData);
    return NextResponse.json({ id: params.id, ...surveyData });
  } catch (error) {
    console.error('Error updating survey:', error instanceof Error ? error.message : error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getSession();
    const surveyToDelete = await getSurvey(params.id);

    if (!session || surveyToDelete?.ownerId !== session.uid) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    await db!.collection('surveys').doc(params.id).delete();
    return new Response(null, { status: 204 });
  } catch (error) {
    console.error('Error deleting survey:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
