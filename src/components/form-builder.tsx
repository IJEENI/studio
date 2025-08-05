'use client';

import { useState } from 'react';
import type { Form, Question, QuestionType } from '@/types';
import FormHeaderEditor from './form-header-editor';
import QuestionCard from './question-card';
import FormToolbar from './form-toolbar';
import { createNewQuestion } from '@/lib/constants';

const initialForm: Form = {
  id: crypto.randomUUID(),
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
  },
};

export default function FormBuilder() {
  const [form, setForm] = useState<Form>(initialForm);
  const [selectedQuestionId, setSelectedQuestionId] = useState<string | null>(
    initialForm.questions[0]?.id || null
  );

  const updateFormHeader = (data: Partial<Pick<Form, 'title' | 'description'>>) => {
    setForm((prevForm) => ({ ...prevForm, ...data }));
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

  return (
    <div className="relative flex w-full justify-center py-8 px-4">
      <div className="w-full max-w-4xl space-y-4">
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
      <FormToolbar addQuestion={addQuestion} form={form} />
    </div>
  );
}
