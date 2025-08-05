import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/firebase-admin';
import { getSession } from '@/lib/auth';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await getSession();

    if (!session) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const db = getDb();
    if (!db) {
      return NextResponse.json({ message: 'Database not available' }, { status: 500 });
    }

    // Get the survey to verify ownership
    const surveyDoc = await db.collection('surveys').doc(id).get();
    if (!surveyDoc.exists) {
      return NextResponse.json({ message: 'Survey not found' }, { status: 404 });
    }

    const survey = surveyDoc.data();
    if (!survey || survey.ownerId !== session.uid) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const { email } = await req.json();

    if (!email || !email.includes('@')) {
      return NextResponse.json({ message: 'Invalid email address' }, { status: 400 });
    }

    // Add email to the survey's invited emails list
    const currentInvitedEmails = survey.settings?.invitedEmails || [];
    const updatedInvitedEmails = [...new Set([...currentInvitedEmails, email])];

    await db.collection('surveys').doc(id).update({
      'settings.invitedEmails': updatedInvitedEmails
    });

    return NextResponse.json({
      success: true,
      message: 'Email invited successfully',
      invitedEmails: updatedInvitedEmails
    });

  } catch (error) {
    console.error('Error inviting email:', error);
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

    if (!session) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const db = getDb();
    if (!db) {
      return NextResponse.json({ message: 'Database not available' }, { status: 500 });
    }

    // Get the survey to verify ownership
    const surveyDoc = await db.collection('surveys').doc(id).get();
    if (!surveyDoc.exists) {
      return NextResponse.json({ message: 'Survey not found' }, { status: 404 });
    }

    const survey = surveyDoc.data();
    if (!survey || survey.ownerId !== session.uid) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const { email } = await req.json();

    if (!email) {
      return NextResponse.json({ message: 'Email is required' }, { status: 400 });
    }

    // Remove email from the survey's invited emails list
    const currentInvitedEmails = survey.settings?.invitedEmails || [];
    const updatedInvitedEmails = currentInvitedEmails.filter((e: string) => e !== email);

    await db.collection('surveys').doc(id).update({
      'settings.invitedEmails': updatedInvitedEmails
    });

    return NextResponse.json({
      success: true,
      message: 'Email removed successfully',
      invitedEmails: updatedInvitedEmails
    });

  } catch (error) {
    console.error('Error removing email:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
} 