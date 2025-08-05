
'use client';

import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Share2, Copy, Mail, QrCode, Link, Settings } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from './ui/dialog';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Badge } from './ui/badge';

interface ShareSurveyButtonProps {
  surveyId: string;
  surveyTitle?: string;
  surveySettings?: {
    access: 'public' | 'private';
    invitedEmails?: string[];
  };
}

export default function ShareSurveyButton({ surveyId, surveyTitle, surveySettings }: ShareSurveyButtonProps) {
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [isInviting, setIsInviting] = useState(false);
  const [surveyUrl, setSurveyUrl] = useState('');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setSurveyUrl(`${window.location.origin}/surveys/${surveyId}`);
    }
  }, [surveyId]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(surveyUrl);
      toast({
        title: 'Copied to clipboard!',
        description: 'The survey link has been copied to your clipboard.',
      });
    } catch (error) {
      toast({
        title: 'Failed to copy',
        description: 'Please copy the link manually.',
        variant: 'destructive',
      });
    }
  };

  const handleEmailShare = () => {
    if (typeof window === 'undefined') return;

    const subject = encodeURIComponent(`Survey: ${surveyTitle || 'Please take this survey'}`);
    const body = encodeURIComponent(`Hi,\n\nI'd like to invite you to take this survey:\n\n${surveyUrl}\n\nThank you!`);
    window.open(`mailto:?subject=${subject}&body=${body}`);
  };

  const handleInviteEmail = async () => {
    if (!inviteEmail || !inviteEmail.includes('@')) {
      toast({
        title: 'Invalid email',
        description: 'Please enter a valid email address.',
        variant: 'destructive',
      });
      return;
    }

    setIsInviting(true);
    try {
      const response = await fetch(`/api/surveys/${surveyId}/invite`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: inviteEmail }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to send invitation');
      }

      const data = await response.json();
      toast({
        title: 'Invitation sent!',
        description: `${inviteEmail} has been invited to take this survey.`,
      });
      setInviteEmail('');

      // Refresh the page to update the invited emails list
      if (typeof window !== 'undefined') {
        window.location.reload();
      }
    } catch (error) {
      console.error('Invitation error:', error);
      toast({
        title: 'Failed to send invitation',
        description: error instanceof Error ? error.message : 'Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsInviting(false);
    }
  };

  const handleSocialShare = (platform: string) => {
    if (typeof window === 'undefined') return;

    const text = `Take this survey: ${surveyTitle || 'Survey'}`;
    const encodedUrl = encodeURIComponent(surveyUrl);
    const encodedText = encodeURIComponent(text);

    const shareUrls = {
      twitter: `https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
    };

    if (shareUrls[platform as keyof typeof shareUrls]) {
      window.open(shareUrls[platform as keyof typeof shareUrls], '_blank');
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" title="Share Survey">
          <Share2 />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Share Survey</DialogTitle>
          <DialogDescription>
            Share this survey with others to collect responses.
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="link" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="link">Link</TabsTrigger>
            <TabsTrigger value="email">Email</TabsTrigger>
            <TabsTrigger value="social">Social</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>

          <TabsContent value="link" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Link className="h-4 w-4" />
                  Direct Link
                </CardTitle>
                <CardDescription>
                  Copy and share this link with anyone you want to take the survey.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-2">
                  <Input value={surveyUrl} readOnly />
                  <Button onClick={handleCopyLink} size="sm">
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={surveySettings?.access === 'private' ? 'destructive' : 'default'}>
                    {surveySettings?.access === 'private' ? 'Private' : 'Public'}
                  </Badge>
                  <span className="text-sm text-muted-foreground">
                    {surveySettings?.access === 'private'
                      ? 'Only invited users can access this survey'
                      : 'Anyone with the link can access this survey'
                    }
                  </span>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="email" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Mail className="h-4 w-4" />
                  Email Invitations
                </CardTitle>
                <CardDescription>
                  Send email invitations to specific people.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-2">
                  <Input
                    placeholder="Enter email address"
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    type="email"
                  />
                  <Button
                    onClick={handleInviteEmail}
                    disabled={isInviting || !inviteEmail}
                    size="sm"
                  >
                    {isInviting ? 'Inviting...' : 'Invite'}
                  </Button>
                </div>
                <Button variant="outline" onClick={handleEmailShare} className="w-full">
                  <Mail className="h-4 w-4 mr-2" />
                  Open Email Client
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="social" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Social Media</CardTitle>
                <CardDescription>
                  Share this survey on social media platforms.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid grid-cols-3 gap-2">
                <Button
                  variant="outline"
                  onClick={() => handleSocialShare('twitter')}
                  className="flex flex-col items-center gap-2 h-auto py-4"
                >
                  <span className="text-blue-500">𝕏</span>
                  <span className="text-xs">Twitter</span>
                </Button>
                <Button
                  variant="outline"
                  onClick={() => handleSocialShare('facebook')}
                  className="flex flex-col items-center gap-2 h-auto py-4"
                >
                  <span className="text-blue-600">f</span>
                  <span className="text-xs">Facebook</span>
                </Button>
                <Button
                  variant="outline"
                  onClick={() => handleSocialShare('linkedin')}
                  className="flex flex-col items-center gap-2 h-auto py-4"
                >
                  <span className="text-blue-700">in</span>
                  <span className="text-xs">LinkedIn</span>
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="settings" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="h-4 w-4" />
                  Access Settings
                </CardTitle>
                <CardDescription>
                  Control who can access and respond to your survey.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Survey Access</Label>
                  <div className="flex items-center gap-2">
                    <Badge variant={surveySettings?.access === 'public' ? 'default' : 'secondary'}>
                      Public
                    </Badge>
                    <span className="text-sm text-muted-foreground">
                      Anyone with the link can respond
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={surveySettings?.access === 'private' ? 'destructive' : 'secondary'}>
                      Private
                    </Badge>
                    <span className="text-sm text-muted-foreground">
                      Only invited users can respond
                    </span>
                  </div>
                </div>
                {surveySettings?.invitedEmails && surveySettings.invitedEmails.length > 0 && (
                  <div className="space-y-2">
                    <Label>Invited Users ({surveySettings.invitedEmails.length})</Label>
                    <div className="max-h-32 overflow-y-auto space-y-1">
                      {surveySettings.invitedEmails.map((email, index) => (
                        <div key={index} className="text-sm text-muted-foreground">
                          {email}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
