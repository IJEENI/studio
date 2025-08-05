
import FormBuilder from '@/components/form-builder';
import { getDb } from '@/lib/firebase-admin';
import { Form } from '@/types';

async function getSurvey(id: string) {
  try {
    const db = getDb();
    if (!db) {
      return null;
    }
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

export default async function EditSurveyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const survey = await getSurvey(id);

  return (
    <main className="min-h-screen bg-background">
      <FormBuilder initialData={survey} />
    </main>
  );
}
