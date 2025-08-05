'use client';

import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';

interface FormHeaderEditorProps {
  title: string;
  description: string;
  onUpdate: (data: { title?: string; description?: string }) => void;
}

export default function FormHeaderEditor({ title, description, onUpdate }: FormHeaderEditorProps) {
  return (
    <Card className="overflow-hidden">
        <div className="h-2.5 bg-primary" />
        <CardContent className="p-6 space-y-4">
            <Input
                value={title}
                onChange={(e) => onUpdate({ title: e.target.value })}
                placeholder="Form title"
                className="text-3xl font-bold h-auto p-2 border-0 focus-visible:ring-1 focus-visible:ring-ring bg-secondary/50"
            />
            <Textarea
                value={description}
                onChange={(e) => onUpdate({ description: e.target.value })}
                placeholder="Form description"
                className="p-2 border-0 focus-visible:ring-1 focus-visible:ring-ring bg-secondary/50"
                rows={2}
            />
        </CardContent>
    </Card>
  );
}
