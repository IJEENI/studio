'use client';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface LinearScaleEditorProps {
    scale: { from: number; to: number; fromLabel: string; toLabel: string };
    onUpdate: (scale: { from: number; to: number; fromLabel: string; toLabel: string }) => void;
}

export default function LinearScaleEditor({ scale, onUpdate }: LinearScaleEditorProps) {
    const scaleOptions = [0, 1];
    const rangeOptions = Array.from({ length: 9 }, (_, i) => i + 2);

  return (
    <div className="flex items-center gap-4 mt-4">
      <Select value={String(scale.from)} onValueChange={(val) => onUpdate({ ...scale, from: Number(val) })}>
        <SelectTrigger className="w-20">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
            {scaleOptions.map(num => <SelectItem key={num} value={String(num)}>{num}</SelectItem>)}
        </SelectContent>
      </Select>
      <Label>to</Label>
      <Select value={String(scale.to)} onValueChange={(val) => onUpdate({ ...scale, to: Number(val) })}>
        <SelectTrigger className="w-20">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
            {rangeOptions.map(num => <SelectItem key={num} value={String(num)}>{num}</SelectItem>)}
        </SelectContent>
      </Select>
      <div className="flex-grow grid grid-cols-2 gap-4">
        <Input 
            value={scale.fromLabel} 
            onChange={(e) => onUpdate({...scale, fromLabel: e.target.value})}
            placeholder="Label (optional)"
        />
        <Input 
            value={scale.toLabel} 
            onChange={(e) => onUpdate({...scale, toLabel: e.target.value})}
            placeholder="Label (optional)"
            className="text-right"
        />
      </div>
    </div>
  );
}
