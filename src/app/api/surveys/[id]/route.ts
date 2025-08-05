import { db } from '@/lib/firebase-admin';
import { Form } from '@/types';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const doc = await db.collection('surveys').doc(params.id).get();
    if (!doc.exists) {
      return NextResponse.json({ message: 'Survey not found' }, { status: 404 });
    }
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
    const survey: Partial<Form> = await req.json();
    await db.collection('surveys').doc(params.id).update(survey);
    return NextResponse.json({ id: params.id, ...survey });
  } catch (error) {
    console.error('Error updating survey:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await db.collection('surveys').doc(params.id).delete();
    return new Response(null, { status: 204 });
  } catch (error) {
    console.error('Error deleting survey:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
