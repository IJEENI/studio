

export type QuestionType =
  | 'short-answer'
  | 'paragraph'
  | 'multiple-choice'
  | 'checkboxes'
  | 'dropdown'
  | 'linear-scale'
  | 'multiple-choice-grid'
  | 'checkbox-grid'
  | 'date'
  | 'time';

export interface Option {
  id: string;
  value: string;
}

export interface Question {
  id: string;
  title: string;
  type: QuestionType;
  required: boolean;
  options?: Option[];
  scale?: { from: number; to: number; fromLabel: string; toLabel: string };
  rows?: Option[];
  columns?: Option[];
}

export interface Form {
  id: string;
  title: string;
  description: string;
  questions: Question[];
  settings: {
    confirmationMessage: string;
    access: 'public' | 'private';
    invitedEmails?: string[];
  };
  ownerId?: string;
  responseCount?: number;
}

export interface Answer {
  questionId: string;
  type: QuestionType;
  value: string | string[] | Record<string, string> | Record<string, string[]>;
}

export interface SurveyResponse {
  id: string;
  surveyId: string;
  submittedAt: number;
  answers: Answer[];
  respondentEmail?: string;
}
