'use client';

import type { Form, Question, Option } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Button } from './ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';

interface FormRendererProps {
  form: Form;
}

const renderQuestion = (question: Question) => {
  const { type, title, required } = question;

  const renderTitle = () => (
    <h3 className="font-medium text-lg mb-4">
      {title} {required && <span className="text-destructive">*</span>}
    </h3>
  );

  switch (type) {
    case 'short-answer':
      return <Input placeholder="Your answer" />;
    case 'paragraph':
      return <Textarea placeholder="Your answer" />;
    case 'multiple-choice':
      return (
        <RadioGroup>
          {question.options?.map((option: Option) => (
            <div key={option.id} className="flex items-center space-x-2">
              <RadioGroupItem value={option.value} id={option.id} />
              <Label htmlFor={option.id}>{option.value}</Label>
            </div>
          ))}
        </RadioGroup>
      );
    case 'checkboxes':
      return (
        <div className="space-y-2">
          {question.options?.map((option: Option) => (
            <div key={option.id} className="flex items-center space-x-2">
              <Checkbox id={option.id} />
              <Label htmlFor={option.id}>{option.value}</Label>
            </div>
          ))}
        </div>
      );
    case 'dropdown':
      return (
        <Select>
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
            <RadioGroup className="flex">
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
                                    {type === 'multiple-choice-grid' ? (
                                        <RadioGroup>
                                            <RadioGroupItem value={`${row.id}-${col.id}`} id={`${question.id}-${row.id}-${col.id}`} />
                                        </RadioGroup>
                                    ) : (
                                        <Checkbox id={`${question.id}-${row.id}-${col.id}`} />
                                    )}
                                </TableCell>
                            ))}
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        );
    case 'date':
      return <Input type="date" className="w-[180px]" />;
    case 'time':
      return <Input type="time" className="w-[180px]" />;
    default:
      return null;
  }
};

export default function FormRenderer({ form }: FormRendererProps) {
  return (
    <div className="space-y-6">
      <Card>
        <div className="h-2.5 bg-primary rounded-t-lg" />
        <CardHeader>
          <CardTitle className="text-4xl">{form.title}</CardTitle>
          {form.description && (
            <CardDescription className="text-base pt-2">{form.description}</CardDescription>
          )}
        </CardHeader>
      </Card>

      <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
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
            <Button variant="link">Clear form</Button>
        </div>
      </form>
    </div>
  );
}
