
'use client';

import { Button } from './ui/button';
import { Share2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface ShareSurveyButtonProps {
  surveyId: string;
}

export default function ShareSurveyButton({ surveyId }: ShareSurveyButtonProps) {
  const { toast } = useToast();

  const handleShare = () => {
    const url = `${window.location.origin}/surveys/${surveyId}`;
    navigator.clipboard.writeText(url);
    toast({
      title: 'Copied to clipboard!',
      description: 'The survey link has been copied to your clipboard.',
    });
  };

  return (
    <Button variant="ghost" size="icon" onClick={handleShare} title="Share">
      <Share2 />
    </Button>
  );
}
