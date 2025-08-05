'use client';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from '@/components/ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { useToast } from "@/hooks/use-toast"
import React, { useState } from 'react';
import { generateForm } from '@/ai/flows/generate-form-flow';
import type { Form, Question } from '@/types';
import { Loader2 } from 'lucide-react';

interface AIGeneratorDialogProps {
    children: React.ReactNode;
    onFormGenerate: (generatedData: Partial<Form>) => void;
}

export function AIGeneratorDialog({ children, onFormGenerate }: AIGeneratorDialogProps) {
  const { toast } = useToast();
  const [topic, setTopic] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!topic || isLoading) return;
    setIsLoading(true);

    try {
        const result = await generateForm({ topic });
        const generatedForm: Partial<Form> = {
            title: result.title,
            description: result.description,
            questions: result.questions.map(q => ({
                ...q,
                id: crypto.randomUUID(),
                options: q.options?.map(o => ({...o, id: crypto.randomUUID()})),
                rows: q.rows?.map(r => ({...r, id: crypto.randomUUID()})),
                columns: q.columns?.map(c => ({...c, id: crypto.randomUUID()})),
            })) as Question[]
        }
        onFormGenerate(generatedForm);

        toast({
            title: "Success!",
            description: "Your form has been generated.",
        });
        
        // Find the DialogClose button and click it to close the dialog
        const closeButton = document.getElementById('ai-dialog-close');
        closeButton?.click();

    } catch (error) {
        console.error(error);
        toast({
            title: "AI Generation Failed",
            description: "There was an error generating the form. Please try again.",
            variant: "destructive"
        })
    } finally {
        setIsLoading(false);
        setTopic('');
    }
  }

  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <form onSubmit={handleSubmit}>
            <DialogHeader>
            <DialogTitle>Generate form with AI</DialogTitle>
            <DialogDescription>
                Describe the topic of your form, and we'll generate a set of relevant questions for you.
            </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="topic" className="text-right">
                Topic
                </Label>
                <Input id="topic" placeholder="e.g., Customer satisfaction" className="col-span-3" value={topic} onChange={(e) => setTopic(e.target.value)} disabled={isLoading} />
            </div>
            </div>
            <DialogFooter>
                <DialogClose asChild>
                    <Button id="ai-dialog-close" variant="ghost">Cancel</Button>
                </DialogClose>
                <Button type="submit" disabled={isLoading}>
                    {isLoading && <Loader2 className="animate-spin mr-2" />}
                    {isLoading ? 'Generating...' : 'Generate'}
                </Button>
            </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
