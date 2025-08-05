
'use client';

import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { X } from 'lucide-react';
import type { Option } from '@/types';
import { Label } from './ui/label';

interface GridEditorProps {
  rows: Option[];
  columns: Option[];
  onRowsUpdate: (rows: Option[]) => void;
  onColumnsUpdate: (columns: Option[]) => void;
}

const ItemEditor = ({
  label,
  items,
  onUpdate,
}: {
  label: string;
  items: Option[];
  onUpdate: (items: Option[]) => void;
}) => {
  const addItem = () => {
    const newItem = { id: crypto.randomUUID(), value: `${label.slice(0, -1)} ${items.length + 1}` };
    onUpdate([...items, newItem]);
  };

  const updateItem = (id: string, value: string) => {
    onUpdate(items.map((item) => (item.id === id ? { ...item, value } : item)));
  };

  const removeItem = (id: string) => {
    if (items.length > 1) {
      onUpdate(items.filter((item) => item.id !== id));
    }
  };

  return (
    <div className="space-y-2">
        <Label className="font-semibold">{label}</Label>
        {items.map((item) => (
            <div key={item.id} className="flex items-center gap-2 group">
            <Input
                value={item.value}
                onChange={(e) => updateItem(item.id, e.target.value)}
                className="flex-grow bg-transparent border-0 border-b-2 rounded-none focus:bg-secondary/30 focus:ring-0 focus:border-primary"
            />
            <Button
                variant="ghost"
                size="icon"
                onClick={() => removeItem(item.id)}
                className="invisible group-hover:visible"
                aria-label={`Remove ${label.slice(0, -1)}`}
            >
                <X className="h-4 w-4" />
            </Button>
            </div>
        ))}
        <Button variant="link" onClick={addItem} className="text-primary p-0">
            Add {label.toLowerCase().slice(0, -1)}
        </Button>
    </div>
  );
};


export default function GridEditor({ rows, columns, onRowsUpdate, onColumnsUpdate }: GridEditorProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-4">
      <ItemEditor label="Rows" items={rows} onUpdate={onRowsUpdate} />
      <ItemEditor label="Columns" items={columns} onUpdate={onColumnsUpdate} />
    </div>
  );
}
