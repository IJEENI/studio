
import FormRenderer from '@/components/form-renderer';
import { db } from '@/lib/firebase-admin';
import { Form } from '@/types';
import { notFound } from 'next/navigation';

async function getSurvey(id: string) {
    try {
        const doc = await db.collection('surveys').doc(id).get();
        if (!doc.exists) {
            return null;
        }
        return { id: doc.id, ...doc.data() } as Form;
    } catch (error) {
        console.error('Error fetching survey:', error);
        return null;
    }
}

export default async function SurveyPage({ params }: { params: { id: string }}) {
  const survey = await getSurvey(params.id);

  if (!survey) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-secondary/30 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <FormRenderer form={survey} />
      </div>
    </main>
  );
}
