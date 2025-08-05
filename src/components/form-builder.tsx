
'use client';

import { useState, useEffect } from 'react';
import type { Form, Question, QuestionType } from '@/types';
import FormHeaderEditor from './form-header-editor';
import QuestionCard from './question-card';
import FormToolbar from './form-toolbar';
import { createNewQuestion } from '@/lib/constants';
import { Button } from './ui/button';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { Save, Loader2 } from 'lucide-react';
import { getAuth } from 'firebase/auth'; // Import Firebase Auth
import { app } from '@/lib/firebase';

const getInitialForm = (): Form => ({
  id: '',
  title: 'Untitled Form',
  description: '',
  questions: [
    {
      id: crypto.randomUUID(),
      title: 'What is your name?',
      type: 'short-answer',
      required: true,
    },
  ],
  settings: {
    confirmationMessage: 'Your response has been recorded.',
    access: 'public',
    invitedEmails: [],
  },
});

interface FormBuilderProps {
  initialData?: Form | null;
}

export default function FormBuilder({ initialData }: FormBuilderProps) {
  const [form, setForm] = useState<Form>(initialData || getInitialForm());
  const [selectedQuestionId, setSelectedQuestionId] = useState<string | null>(
    initialData?.questions[0]?.id || null
  );
  const [isSaving, setIsSaving] = useState(false);
  const { toast } = useToast();
  const router = useRouter();

  useEffect(() => {
    if (initialData) {
      setForm(initialData);
      if (initialData.questions.length > 0) {
        setSelectedQuestionId(initialData.questions[0].id)
      }
    } else {
      // Only set initial form on the client to avoid hydration mismatch
      const clientOnlyInitialForm = getInitialForm();
      setForm(clientOnlyInitialForm);
      setSelectedQuestionId(clientOnlyInitialForm.questions[0].id);
    }
  }, [initialData]);

  const updateFormHeader = (data: Partial<Pick<Form, 'title' | 'description'>>) => {
    setForm((prevForm) => ({ ...prevForm, ...data }));
  };

  const updateFormSettings = (settings: Partial<Form['settings']>) => {
    setForm(prevForm => ({
      ...prevForm,
      settings: {
        ...prevForm.settings,
        ...settings,
      },
    }));
  };

  const addQuestion = (type: QuestionType) => {
    const newQuestion: Question = {
      id: crypto.randomUUID(),
      title: 'Untitled Question',
      ...createNewQuestion(type),
    };
    setForm((prevForm) => ({
      ...prevForm,
      questions: [...prevForm.questions, newQuestion],
    }));
    setSelectedQuestionId(newQuestion.id);
  };

  const updateQuestion = (id: string, updatedQuestion: Partial<Question>) => {
    setForm((prevForm) => ({
      ...prevForm,
      questions: prevForm.questions.map((q) =>
        q.id === id ? { ...q, ...updatedQuestion } : q
      ),
    }));
  };

  const deleteQuestion = (id: string) => {
    setForm((prevForm) => ({
      ...prevForm,
      questions: prevForm.questions.filter((q) => q.id !== id),
    }));
  };

  const duplicateQuestion = (id: string) => {
    const questionToDuplicate = form.questions.find((q) => q.id === id);
    if (!questionToDuplicate) return;

    const newQuestion = { ...questionToDuplicate, id: crypto.randomUUID() };
    const index = form.questions.findIndex((q) => q.id === id);

    setForm((prevForm) => {
      const newQuestions = [...prevForm.questions];
      newQuestions.splice(index + 1, 0, newQuestion);
      return { ...prevForm, questions: newQuestions };
    });
    setSelectedQuestionId(newQuestion.id);
  };

  const moveQuestion = (id: string, direction: 'up' | 'down') => {
    const index = form.questions.findIndex((q) => q.id === id);
    if (index === -1) return;

    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= form.questions.length) return;

    setForm((prevForm) => {
      const newQuestions = [...prevForm.questions];
      const [movedQuestion] = newQuestions.splice(index, 1);
      newQuestions.splice(newIndex, 0, movedQuestion);
      return { ...prevForm, questions: newQuestions };
    });
  };

  // Function to get Firebase Auth token
  const getAuthToken = async (): Promise<string | null> => {
    try {
      if (!app) {
        console.error("Firebase app not initialized");
        return null;
      }
      const auth = getAuth(app);
      const currentUser = auth.currentUser;
      if (currentUser) {
        return await currentUser.getIdToken();
      }
      return null;
    } catch (error) {
      console.error("Error getting auth token:", error);
      return null;
    }
  };

  const handleSave = async () => {
    if (!form.title.trim()) {
      toast({
        title: 'Validation Error',
        description: 'Please enter a title for your survey.',
        variant: 'destructive',
      });
      return;
    }
    if (form.questions.length === 0) {
      toast({
        title: 'Validation Error',
        description: 'Please add at least one question to your survey.',
        variant: 'destructive',
      });
      return;
    }

    if (isSaving) return;

    setIsSaving(true);
    const isUpdating = !!form.id;
    const url = isUpdating ? `/api/surveys/${form.id}` : '/api/surveys';
    const method = isUpdating ? 'PUT' : 'POST';

    // Get the authentication token
    const authToken = await getAuthToken();
    if (!authToken) {
      console.error("Authentication token not found. User is not logged in.");
      toast({ title: 'Error', description: 'You must be logged in to save a survey.', variant: 'destructive' });
      setIsSaving(false);
      return;
    }

    try {
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${authToken}` },
        body: JSON.stringify(form),
      });

      if (!response.ok) {
        throw new Error('Failed to save survey');
      }

      const savedSurvey = await response.json();

      toast({
        title: 'Success!',
        description: `Survey ${isUpdating ? 'updated' : 'created'} successfully.`,
      });

      // Small delay to ensure server-side data is updated
      await new Promise(resolve => setTimeout(resolve, 100));

      // Always redirect to survey list after saving
      router.push('/');
      router.refresh();

    } catch (error) {
      console.error('Error: ', error);
      toast({
        title: 'Error',
        description: 'There was an issue saving your survey. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleAiGenerate = (generatedData: Partial<Form>) => {
    setForm(prevForm => ({
      ...prevForm,
      title: generatedData.title || prevForm.title,
      description: generatedData.description || prevForm.description,
      questions: generatedData.questions || prevForm.questions
    }));
    if (generatedData.questions && generatedData.questions.length > 0) {
      setSelectedQuestionId(generatedData.questions[0].id);
    } else {
      setSelectedQuestionId(null);
    }
  };

  // Prevent rendering on server or before client-side state is initialized
  if (!form.questions.length && !initialData) {
    return null;
  }

  return (
    <div className="relative flex w-full justify-center py-8 px-4">
      <div className="w-full max-w-4xl space-y-4">
        <div className="flex justify-end mb-4">
          <Button onClick={handleSave} disabled={isSaving}>
            {isSaving ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Save className="mr-2" />
            )}
            {form.id ? 'Save Changes' : 'Save Survey'}
          </Button>
        </div>
        <FormHeaderEditor
          title={form.title}
          description={form.description}
          onUpdate={updateFormHeader}
        />
        {form.questions.map((question, index) => (
          <QuestionCard
            key={question.id}
            question={question}
            isSelected={selectedQuestionId === question.id}
            onSelect={() => setSelectedQuestionId(question.id)}
            onUpdate={updateQuestion}
            onDelete={deleteQuestion}
            onDuplicate={duplicateQuestion}
            onMove={moveQuestion}
            isFirst={index === 0}
            isLast={index === form.questions.length - 1}
          />
        ))}
      </div>
      <FormToolbar
        addQuestion={addQuestion}
        form={form}
        onFormGenerate={handleAiGenerate}
        onSettingsChange={updateFormSettings}
      />
    </div>
  );
}
