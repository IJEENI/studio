
'use client';

import React, { useState } from 'react';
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
import { Textarea } from './ui/textarea';
import type { Form } from '@/types';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';
import { Badge } from './ui/badge';
import { X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface FormSettingsDialogProps {
    children: React.ReactNode;
    settings: Form['settings'];
    onUpdate: (settings: Partial<Form['settings']>) => void;
}

export function FormSettingsDialog({ children, settings, onUpdate }: FormSettingsDialogProps) {
    const [emailInput, setEmailInput] = useState('');
    const { toast } = useToast();
    
    const handleAddEmail = () => {
        if (emailInput && /^\S+@\S+\.\S+$/.test(emailInput)) {
            const updatedEmails = [...(settings.invitedEmails || []), emailInput];
            onUpdate({ invitedEmails: updatedEmails });
            setEmailInput('');
        } else {
            toast({
                title: 'Invalid Email',
                description: 'Please enter a valid email address.',
                variant: 'destructive',
            });
        }
    };
    
    const handleRemoveEmail = (emailToRemove: string) => {
        const updatedEmails = (settings.invitedEmails || []).filter(email => email !== emailToRemove);
        onUpdate({ invitedEmails: updatedEmails });
    };

    return (
        <Dialog>
        <DialogTrigger asChild>{children}</DialogTrigger>
        <DialogContent className="sm:max-w-[525px]">
            <DialogHeader>
            <DialogTitle>Form Settings</DialogTitle>
            <DialogDescription>
                Manage your form's settings, including access control and confirmation messages.
            </DialogDescription>
            </DialogHeader>
            <div className="grid gap-6 py-4">
                
                {/* Access Settings */}
                <div className="space-y-3">
                    <Label className="font-semibold">Survey Access</Label>
                    <RadioGroup 
                        value={settings.access} 
                        onValueChange={(value: 'public' | 'private') => onUpdate({ access: value })}
                    >
                        <div className="flex items-center space-x-2">
                        <RadioGroupItem value="public" id="public" />
                        <Label htmlFor="public">Public - Anyone with the link can respond.</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                        <RadioGroupItem value="private" id="private" />
                        <Label htmlFor="private">Private - Only invited people can respond.</Label>
                        </div>
                    </RadioGroup>
                </div>
                
                {/* Invited Emails for Private Surveys */}
                {settings.access === 'private' && (
                    <div className="space-y-3 pl-6 border-l-2 ml-2">
                        <Label htmlFor="emails" className="font-semibold">Invited Emails</Label>
                        <div className="flex gap-2">
                            <Input 
                                id="emails" 
                                placeholder="email@example.com"
                                value={emailInput}
                                onChange={e => setEmailInput(e.target.value)}
                                onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), handleAddEmail())}
                            />
                            <Button type="button" onClick={handleAddEmail}>Add</Button>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {(settings.invitedEmails || []).map(email => (
                                <Badge key={email} variant="secondary" className="flex items-center gap-1">
                                    {email}
                                    <button onClick={() => handleRemoveEmail(email)} className="rounded-full hover:bg-muted">
                                        <X className="h-3 w-3" />
                                    </button>
                                </Badge>
                            ))}
                        </div>
                    </div>
                )}
                
                {/* Confirmation Message */}
                <div className="space-y-3">
                    <Label htmlFor="confirmationMessage" className="font-semibold">Confirmation Message</Label>
                    <Textarea 
                        id="confirmationMessage"
                        placeholder="Your response has been recorded."
                        value={settings.confirmationMessage}
                        onChange={e => onUpdate({ confirmationMessage: e.target.value })}
                    />
                </div>
            </div>
            <DialogFooter>
                <DialogClose asChild>
                    <Button>Done</Button>
                </DialogClose>
            </DialogFooter>
        </DialogContent>
        </Dialog>
    );
}
