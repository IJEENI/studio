'use client';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { useToast } from "@/hooks/use-toast"
import React from 'react';

interface AIGeneratorDialogProps {
    children: React.ReactNode;
}

export function AIGeneratorDialog({ children }: AIGeneratorDialogProps) {
  const { toast } = useToast();

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    toast({
        title: "AI Generation",
        description: "This feature is coming soon!",
    })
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
                <Input id="topic" placeholder="e.g., Customer satisfaction survey" className="col-span-3" />
            </div>
            </div>
            <DialogFooter>
            <Button type="submit">Generate</Button>
            </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
