'use client';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import type { Form } from '@/types';
import FormRenderer from './form-renderer';

interface PreviewDialogProps {
  children: React.ReactNode;
  form: Form;
}

export function PreviewDialog({ children, form }: PreviewDialogProps) {
  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-w-4xl h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Form Preview</DialogTitle>
          <DialogDescription>
            This is how your form will look to respondents.
          </DialogDescription>
        </DialogHeader>
        <div className="flex-grow overflow-y-auto pr-4 -mr-6">
          <FormRenderer form={form} session={null} />
        </div>
      </DialogContent>
    </Dialog>
  );
}
