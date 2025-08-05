import type { Question, QuestionType } from '@/types';
import {
  Type,
  Pilcrow,
  ListOrdered,
  ListChecks,
  ChevronDownSquare,
  Star,
  Grip,
  Grid,
  Calendar,
  Clock,
} from 'lucide-react';

export const QUESTION_TYPES: {
  value: QuestionType;
  label: string;
  icon: React.ElementType;
}[] = [
  { value: 'short-answer', label: 'Short answer', icon: Type },
  { value: 'paragraph', label: 'Paragraph', icon: Pilcrow },
  { value: 'multiple-choice', label: 'Multiple choice', icon: ListOrdered },
  { value: 'checkboxes', label: 'Checkboxes', icon: ListChecks },
  { value: 'dropdown', label: 'Dropdown', icon: ChevronDownSquare },
  { value: 'linear-scale', label: 'Linear scale', icon: Star },
  {
    value: 'multiple-choice-grid',
    label: 'Multiple choice grid',
    icon: Grip,
  },
  { value: 'checkbox-grid', label: 'Checkbox grid', icon: Grid },
  { value: 'date', label: 'Date', icon: Calendar },
  { value: 'time', label: 'Time', icon: Clock },
];

export const createNewQuestion = (type: QuestionType): Omit<Question, 'id' | 'title'> => {
  const baseQuestion = {
    type,
    required: false,
  };

  switch (type) {
    case 'multiple-choice':
    case 'checkboxes':
    case 'dropdown':
      return {
        ...baseQuestion,
        options: [{ id: crypto.randomUUID(), value: 'Option 1' }],
      };
    case 'linear-scale':
      return {
        ...baseQuestion,
        scale: { from: 1, to: 5, fromLabel: 'Worst', toLabel: 'Best' },
      };
    case 'multiple-choice-grid':
    case 'checkbox-grid':
      return {
        ...baseQuestion,
        rows: [{ id: crypto.randomUUID(), value: 'Row 1' }],
        columns: [{ id: crypto.randomUUID(), value: 'Column 1' }],
      };
    default:
      return baseQuestion;
  }
};
