'use client';

import React, { useState, useEffect } from 'react';
import type { Form } from '@/types'; // Assuming '@/types' defines your Form structure
import { Label } from './ui/label';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Switch } from './ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';

interface FormSettingsProps {
  settings: Form['settings'];
  onSettingsChange: (settings: Partial<Form['settings']>) => void;
}

export default function FormSettings({ settings, onSettingsChange }: FormSettingsProps) {
  const [currentSettings, setCurrentSettings] = useState(settings);

  useEffect(() => {
    setCurrentSettings(settings);
  }, [settings]);

  const handleChange = (field: keyof Form['settings'], value: any) => {
    const updatedSettings = {
      ...currentSettings,
      [field]: value,
    };
    setCurrentSettings(updatedSettings);
    onSettingsChange(updatedSettings);
  };

  return (
    <div className="space-y-4">
      <div>
        <Label htmlFor="confirmationMessage">Confirmation Message</Label>
        <Textarea
          id="confirmationMessage"
          value={currentSettings.confirmationMessage}
          onChange={(e) => handleChange('confirmationMessage', e.target.value)}
        />
      </div>
      <div>
        <Label htmlFor="access">Form Access</Label>
        <Select value={currentSettings.access} onValueChange={(value: Form['settings']['access']) => handleChange('access', value)}>
          <SelectTrigger id="access">
            <SelectValue placeholder="Select access level" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="public">Public</SelectItem>
            <SelectItem value="private">Private (Invite Only)</SelectItem>
          </SelectContent>
        </Select>
      </div>
      {currentSettings.access === 'private' && (
        <div>
          <Label htmlFor="invitedEmails">Invited Emails (comma-separated)</Label>
          <Input
            id="invitedEmails"
            value={currentSettings.invitedEmails!.join(', ')}
            onChange={(e) => handleChange('invitedEmails', e.target.value.split(',').map(email => email.trim()))}
          />
        </div>
      )}
      {/* Add more settings here as needed */}
    </div>
  );
}