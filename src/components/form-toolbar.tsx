'use client';

import { PlusCircle, Eye, Bot } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { QUESTION_TYPES } from '@/lib/constants';
import type { Form, QuestionType } from '@/types';
import { PreviewDialog } from './preview-dialog';
import { AIGeneratorDialog } from './ai-generator-dialog';

interface FormToolbarProps {
  addQuestion: (type: QuestionType) => void;
  form: Form;
  onFormGenerate: (generatedData: Partial<Form>) => void;
}

export default function FormToolbar({ addQuestion, form, onFormGenerate }: FormToolbarProps) {
  return (
    <div className="fixed top-1/2 -translate-y-1/2 right-4 md:right-8 lg:right-16 z-10">
      <div className="flex flex-col gap-2 p-2 bg-card rounded-lg shadow-lg border">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" aria-label="Add question">
              <PlusCircle className="h-6 w-6 text-primary" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent side="left">
            {QUESTION_TYPES.map(({ value, label, icon: Icon }) => (
              <DropdownMenuItem key={value} onClick={() => addQuestion(value)}>
                <Icon className="mr-2 h-4 w-4" />
                {label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <PreviewDialog form={form}>
          <Button variant="ghost" size="icon" aria-label="Preview form">
            <Eye className="h-6 w-6" />
          </Button>
        </PreviewDialog>

        <AIGeneratorDialog onFormGenerate={onFormGenerate}>
           <Button variant="ghost" size="icon" aria-label="Generate with AI">
            <Bot className="h-6 w-6" />
          </Button>
        </AIGeneratorDialog>
      </div>
    </div>
  );
}
