'use client';

import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { X, GripVertical } from 'lucide-react';
import type { Option, QuestionType } from '@/types';

interface OptionEditorProps {
  type: Extract<QuestionType, 'multiple-choice' | 'checkboxes' | 'dropdown'>;
  options: Option[];
  onUpdate: (options: Option[]) => void;
}

export default function OptionEditor({ type, options, onUpdate }: OptionEditorProps) {
  const addOption = () => {
    const newOption = { id: crypto.randomUUID(), value: `Option ${options.length + 1}` };
    onUpdate([...options, newOption]);
  };

  const updateOption = (id: string, value: string) => {
    onUpdate(options.map((opt) => (opt.id === id ? { ...opt, value } : opt)));
  };

  const removeOption = (id: string) => {
    if (options.length > 1) {
      onUpdate(options.filter((opt) => opt.id !== id));
    }
  };

  const renderIcon = (index: number) => {
    switch (type) {
      case 'multiple-choice':
        return <RadioGroupItem value={String(index)} id={`r-${index}`} disabled/>;
      case 'checkboxes':
        return <Checkbox id={`c-${index}`} disabled/>;
      case 'dropdown':
        return <span className="text-sm font-semibold mr-2">{index + 1}.</span>;
    }
  };

  return (
    <div className="space-y-2 mt-4">
      <RadioGroup>
        {options.map((option, index) => (
          <div key={option.id} className="flex items-center gap-2 group">
            <GripVertical className="h-5 w-5 text-muted-foreground invisible group-hover:visible" />
            {renderIcon(index)}
            <Input
              value={option.value}
              onChange={(e) => updateOption(option.id, e.target.value)}
              className="flex-grow bg-transparent border-0 border-b-2 rounded-none focus:bg-secondary/30 focus:ring-0 focus:border-primary"
            />
            <Button
              variant="ghost"
              size="icon"
              onClick={() => removeOption(option.id)}
              className="invisible group-hover:visible"
              aria-label="Remove option"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        ))}
      </RadioGroup>
      <div className="pt-2">
        <Button variant="link" onClick={addOption} className="text-primary">
          Add option
        </Button>
      </div>
    </div>
  );
}
