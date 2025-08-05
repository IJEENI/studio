

import { getDb } from '@/lib/firebase-admin';
import { Form, SurveyResponse, Answer } from '@/types';
import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { format } from 'date-fns';

// Helper function to format answer values for CSV
function formatAnswerForCsv(value: any): string {
  let formattedValue: string;
  if (typeof value === 'string') {
    formattedValue = value;
  } else if (Array.isArray(value)) {
    formattedValue = value.join(', ');
  } else if (typeof value === 'object' && value !== null) {
    formattedValue = Object.entries(value)
      .map(([row, answer]) => `${row}: ${Array.isArray(answer) ? answer.join(', ') : answer}`)
      .join('; ');
  } else {
    formattedValue = '';
  }
  // Escape double quotes and wrap in double quotes
  return `"${formattedValue.replace(/"/g, '""')}"`;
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

    if (!surveyDoc.exists) {
      return NextResponse.json({ message: 'Survey not found' }, { status: 404 });
    }

    const survey = { id: surveyDoc.id, ...surveyDoc.data() } as Form;

    if (survey.ownerId !== session?.uid) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const responsesSnapshot = await db.collection('surveys').doc(params.id).collection('responses').orderBy('submittedAt', 'asc').get();
    const responses = responsesSnapshot.docs.map(doc => doc.data() as Omit<SurveyResponse, 'id' | 'surveyId'>);

    const questionMap = new Map(survey.questions.map(q => [q.id, q.title]));
    const questionOrder = survey.questions.map(q => q.id);

    // CSV Headers
    const headers = ['"Submission Date"', '"Respondent"', ...survey.questions.map(q => `"${q.title}"`)].join(',');

    // CSV Rows
    const rows = responses.map(response => {
      const submissionDate = `"${format(new Date(response.submittedAt), 'yyyy-MM-dd HH:mm:ss')}"`;
      const respondent = `"${response.respondentEmail || 'Anonymous'}"`;
      const answerMap = new Map(response.answers.map(a => [a.questionId, a.value]));

      const orderedAnswers = questionOrder.map(qid => {
        const value = answerMap.get(qid);
        return formatAnswerForCsv(value);
      });

      return [submissionDate, respondent, ...orderedAnswers].join(',');
    });

    const csvContent = [headers, ...rows].join('\n');
    const surveyTitleSlug = survey.title.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');

    return new NextResponse(csvContent, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename="responses-${surveyTitleSlug}.csv"`,
      }
    });

  } catch (error) {
    console.error('Error generating CSV:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
