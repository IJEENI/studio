
'use client';

import { useState } from 'react';
import type { Form, Question, Option, Answer, QuestionType } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Button } from './ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { useToast } from '@/hooks/use-toast';
import type { User } from 'firebase/auth';

interface FormRendererProps {
  form: Form;
  session: { email?: string | null; uid: string; } | null
}

export default function FormRenderer({ form, session }: FormRendererProps) {
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const { toast } = useToast();

  const handleValueChange = (questionId: string, value: any) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
  };

  const renderQuestion = (question: Question) => {
    const { id, type, title, required } = question;
    const value = answers[id];

    switch (type) {
      case 'short-answer':
        return <Input placeholder="Your answer" value={value || ''} onChange={(e) => handleValueChange(id, e.target.value)} required={required}/>;
      case 'paragraph':
        return <Textarea placeholder="Your answer" value={value || ''} onChange={(e) => handleValueChange(id, e.target.value)} required={required}/>;
      case 'multiple-choice':
        return (
          <RadioGroup onValueChange={(val) => handleValueChange(id, val)} value={value} required={required}>
            {question.options?.map((option: Option) => (
              <div key={option.id} className="flex items-center space-x-2">
                <RadioGroupItem value={option.value} id={`${id}-${option.id}`} />
                <Label htmlFor={`${id}-${option.id}`}>{option.value}</Label>
              </div>
            ))}
          </RadioGroup>
        );
      case 'checkboxes':
        return (
          <div className="space-y-2">
            {question.options?.map((option: Option) => (
              <div key={option.id} className="flex items-center space-x-2">
                <Checkbox
                  id={`${id}-${option.id}`}
                  checked={value?.includes && value.includes(option.value)}
                  onCheckedChange={(checked) => {
                    const currentSelection = value || [];
                    const newSelection = checked
                      ? [...currentSelection, option.value]
                      : currentSelection.filter((v: string) => v !== option.value);
                    handleValueChange(id, newSelection);
                  }}
                />
                <Label htmlFor={`${id}-${option.id}`}>{option.value}</Label>
              </div>
            ))}
          </div>
        );
      case 'dropdown':
        return (
          <Select onValueChange={(val) => handleValueChange(id, val)} value={value} required={required}>
            <SelectTrigger className="w-[280px]">
              <SelectValue placeholder="Choose an option" />
            </SelectTrigger>
            <SelectContent>
              {question.options?.map((option: Option) => (
                <SelectItem key={option.id} value={option.value}>
                  {option.value}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        );
      case 'linear-scale':
        return (
          <div className="flex items-center justify-between gap-4">
              <Label className="w-24 text-center">{question.scale?.fromLabel}</Label>
              <RadioGroup className="flex" onValueChange={(val) => handleValueChange(id, val)} value={value} required={required}>
              {Array.from({ length: (question.scale?.to ?? 5) - (question.scale?.from ?? 1) + 1 }, (_, i) => i + (question.scale?.from ?? 1)).map(val => (
                  <div key={val} className="flex flex-col items-center gap-2 w-12">
                      <Label htmlFor={`${question.id}-${val}`}>{val}</Label>
                      <RadioGroupItem value={String(val)} id={`${question.id}-${val}`} />
                  </div>
              ))}
              </RadioGroup>
              <Label className="w-24 text-center">{question.scale?.toLabel}</Label>
          </div>
        );
      case 'multiple-choice-grid':
        return (
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead></TableHead>
                        {question.columns?.map(col => <TableHead key={col.id} className="text-center">{col.value}</TableHead>)}
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {question.rows?.map(row => (
                         <TableRow key={row.id}>
                            <TableCell>{row.value}</TableCell>
                            <RadioGroup 
                                className="flex justify-around items-center contents" 
                                onValueChange={(val) => handleValueChange(id, {...value, [row.value]: val})} 
                                value={value?.[row.value]} 
                                required={required}
                            >
                                {question.columns?.map(col => (
                                    <TableCell key={col.id} className="text-center">
                                        <RadioGroupItem value={col.value} id={`${question.id}-${row.id}-${col.id}`} />
                                    </TableCell>
                                ))}
                            </RadioGroup>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        );
    case 'checkbox-grid':
         return (
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead></TableHead>
                        {question.columns?.map(col => <TableHead key={col.id} className="text-center">{col.value}</TableHead>)}
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {question.rows?.map(row => (
                        <TableRow key={row.id}>
                            <TableCell>{row.value}</TableCell>
                            {question.columns?.map(col => (
                                <TableCell key={col.id} className="text-center">
                                    <Checkbox id={`${question.id}-${row.id}-${col.id}`} 
                                     checked={value?.[row.value]?.includes(col.value)}
                                     onCheckedChange={(checked) => {
                                        const currentAnswers = value || {};
                                        const currentRowSelection = currentAnswers[row.value] || [];
                                        const newRowSelection = checked
                                            ? [...currentRowSelection, col.value]
                                            : currentRowSelection.filter((v: string) => v !== col.value);
                                        handleValueChange(id, {...currentAnswers, [row.value]: newRowSelection});
                                     }}
                                    />
                                </TableCell>
                            ))}
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        );
      case 'date':
        return <Input type="date" className="w-[180px]" value={value} onChange={(e) => handleValueChange(id, e.target.value)} required={required}/>;
      case 'time':
        return <Input type="time" className="w-[180px]" value={value} onChange={(e) => handleValueChange(id, e.target.value)} required={required}/>;
      default:
        return null;
    }
  };

   const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const formattedAnswers: Answer[] = form.questions.map(q => ({
        questionId: q.id,
        type: q.type,
        value: answers[q.id] || ''
    }));

    try {
        const response = await fetch(`/api/surveys/${form.id}/responses`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ answers: formattedAnswers }),
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || 'Failed to submit response');
        }
        setIsSubmitted(true);

    } catch (error: any) {
        console.error(error);
        toast({
            title: 'Error',
            description: error.message || 'There was an issue submitting your response. Please try again.',
            variant: 'destructive',
        });
    }
  };

  const handleClear = () => {
    setAnswers({});
  }

  if (isSubmitted) {
    return (
        <Card className="text-center p-8">
            <CardHeader>
                <CardTitle className="text-3xl">Thank You!</CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-lg">{form.settings.confirmationMessage}</p>
            </CardContent>
        </Card>
    )
  }

  return (
    <div className="space-y-6">
      <Card>
        <div className="h-2.5 bg-primary rounded-t-lg" />
        <CardHeader>
          <CardTitle className="text-4xl">{form.title}</CardTitle>
          {form.description && (
            <CardDescription className="text-base pt-2">{form.description}</CardDescription>
          )}
           <CardDescription className="text-xs pt-4 text-destructive">
            * Required
          </CardDescription>
        </CardHeader>
      </Card>

      <form className="space-y-6" onSubmit={handleSubmit}>
        {form.questions.map((question) => (
          <Card key={question.id}>
            <CardContent className="p-6">
              <h3 className="font-medium text-base mb-4">
                {question.title} {question.required && <span className="text-destructive">*</span>}
              </h3>
              {renderQuestion(question)}
            </CardContent>
          </Card>
        ))}
         <div className="flex justify-between">
            <Button type="submit">Submit</Button>
            <Button variant="link" type="button" onClick={handleClear}>Clear form</Button>
        </div>
      </form>
    </div>
  );
}

    