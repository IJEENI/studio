'use client';

import type { Question } from '@/types';
import { Input } from './ui/input';
import OptionEditor from './option-editor';
import GridEditor from './grid-editor';
import LinearScaleEditor from './linear-scale-editor';

interface QuestionEditorProps {
  question: Question;
  onUpdate: (id: string, updatedQuestion: Partial<Question>) => void;
}

export default function QuestionEditor({ question, onUpdate }: QuestionEditorProps) {
  const handleOptionsChange = (options: {id: string, value: string}[]) => {
    onUpdate(question.id, { options });
  };
  
  const handleRowsChange = (rows: {id: string, value: string}[]) => {
    onUpdate(question.id, { rows });
  };

  const handleColumnsChange = (columns: {id: string, value: string}[]) => {
    onUpdate(question.id, { columns });
  };

  switch (question.type) {
    case 'short-answer':
      return (
        <div className="border-b-2 border-dashed w-3/4 mt-2 pb-1 text-muted-foreground">
          Short answer text
        </div>
      );
    case 'paragraph':
      return (
         <div className="border-b-2 border-dashed w-full mt-2 pb-1 text-muted-foreground">
          Long answer text
        </div>
      );
    case 'multiple-choice':
    case 'checkboxes':
    case 'dropdown':
      return (
        <OptionEditor
          type={question.type}
          options={question.options || []}
          onUpdate={handleOptionsChange}
        />
      );
    case 'multiple-choice-grid':
    case 'checkbox-grid':
      return (
        <GridEditor
          rows={question.rows || []}
          columns={question.columns || []}
          onRowsUpdate={handleRowsChange}
          onColumnsUpdate={handleColumnsChange}
        />
      );
    case 'linear-scale':
        return <LinearScaleEditor scale={question.scale!} onUpdate={(scale) => onUpdate(question.id, { scale })} />;
    case 'date':
        return <Input type="date" disabled className="mt-2 w-48" />;
    case 'time':
        return <Input type="time" disabled className="mt-2 w-48" />;
    default:
      return null;
  }
}
