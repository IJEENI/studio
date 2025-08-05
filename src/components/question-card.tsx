'use client';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Copy, Trash2, ArrowUpCircle, ArrowDownCircle } from 'lucide-react';
import type { Question, QuestionType } from '@/types';
import { QUESTION_TYPES } from '@/lib/constants';
import QuestionEditor from './question-editor';
import { cn } from '@/lib/utils';

interface QuestionCardProps {
  question: Question;
  isSelected: boolean;
  onSelect: () => void;
  onUpdate: (id: string, updatedQuestion: Partial<Question>) => void;
  onDelete: (id: string) => void;
  onDuplicate: (id: string) => void;
  onMove: (id: string, direction: 'up' | 'down') => void;
  isFirst: boolean;
  isLast: boolean;
}

export default function QuestionCard({
  question,
  isSelected,
  onSelect,
  onUpdate,
  onDelete,
  onDuplicate,
  onMove,
  isFirst,
  isLast,
}: QuestionCardProps) {
  const handleTypeChange = (type: QuestionType) => {
    const { createNewQuestion } = require('@/lib/constants');
    const newQuestionDefaults = createNewQuestion(type);
    onUpdate(question.id, { type, ...newQuestionDefaults });
  };

  return (
    <Card
      onClick={onSelect}
      className={cn(
        'transition-all duration-300 relative border-2',
        isSelected ? 'border-primary' : 'border-transparent'
      )}
    >
      <div
        className={cn(
          'absolute left-[-2px] top-1/2 -translate-y-1/2 h-1/2 w-1.5 bg-primary rounded-r-full transition-opacity',
          isSelected ? 'opacity-100' : 'opacity-0'
        )}
      />
      <CardContent className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div className="md:col-span-2">
            <Input
              value={question.title}
              onChange={(e) => onUpdate(question.id, { title: e.target.value })}
              placeholder="Question"
              className="text-base font-medium p-2 border-0 focus-visible:ring-1 focus-visible:ring-ring bg-secondary/50 h-auto"
            />
          </div>
          <div>
            <Select
              value={question.type}
              onValueChange={(value: QuestionType) => handleTypeChange(value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Question type" />
              </SelectTrigger>
              <SelectContent>
                {QUESTION_TYPES.map(({ value, label, icon: Icon }) => (
                  <SelectItem key={value} value={value}>
                    <div className="flex items-center">
                      <Icon className="mr-2 h-4 w-4" />
                      {label}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="pl-2">
          <QuestionEditor question={question} onUpdate={onUpdate} />
        </div>
      </CardContent>
      <Separator />
      <CardFooter className="flex justify-between items-center p-3 bg-card">
        <div className="flex gap-2 items-center">
            <Button variant="ghost" size="icon" onClick={() => onDuplicate(question.id)} aria-label="Duplicate question">
              <Copy className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="icon" onClick={() => onDelete(question.id)} aria-label="Delete question">
              <Trash2 className="h-5 w-5" />
            </Button>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center space-x-2">
            <Switch
              id={`required-${question.id}`}
              checked={question.required}
              onCheckedChange={(checked) => onUpdate(question.id, { required: checked })}
            />
            <Label htmlFor={`required-${question.id}`}>Required</Label>
          </div>
          <Separator orientation="vertical" className="h-6" />
          <div className="flex gap-1">
            <Button variant="ghost" size="icon" disabled={isFirst} onClick={() => onMove(question.id, 'up')} aria-label="Move up">
                <ArrowUpCircle className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="icon" disabled={isLast} onClick={() => onMove(question.id, 'down')} aria-label="Move down">
                <ArrowDownCircle className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </CardFooter>
    </Card>
  );
}
