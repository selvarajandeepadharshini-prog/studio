'use client';

import { useState, useTransition, useEffect } from 'react';
import type { User, Post } from '@/lib/definitions';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader, Sparkles, Wand2 } from 'lucide-react';
import { getAiSuggestionAction } from '@/lib/actions';
import { useToast } from '@/hooks/use-toast';

export function AiSuggestionCard({ user, posts }: { user: User; posts: Post[] }) {
  const [suggestion, setSuggestion] = useState<string | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  useEffect(() => {
    const userPosts = posts.filter(p => p.userId === user.id);
    // Show card if user has no posts
    if (userPosts.length === 0) {
      setIsVisible(true);
    }
  }, [posts, user.id]);

  const handleGetSuggestion = () => {
    startTransition(async () => {
      const result = await getAiSuggestionAction(user.id);
      if (result.suggestion) {
        setSuggestion(result.suggestion);
      } else {
        toast({
          variant: "destructive",
          title: "Error",
          description: result.error || "Could not fetch a suggestion.",
        });
      }
    });
  };

  const handleUseSuggestion = () => {
    // In a real app, this would populate the post creation form.
    // For now, we'll just copy to clipboard.
    if(suggestion) {
      navigator.clipboard.writeText(suggestion);
      toast({
        title: "Copied to clipboard!",
        description: "The suggestion has been copied for you to paste.",
      });
    }
  };

  if (!isVisible) {
    return null;
  }

  return (
    <Card className="bg-gradient-to-br from-primary/10 to-accent/10">
      <CardHeader>
        <div className="flex items-center space-x-2">
          <Sparkles className="text-primary" />
          <CardTitle className="font-headline">Need some inspiration?</CardTitle>
        </div>
        <CardDescription>
          Feeling stuck? Let our AI suggest a post for you based on your profile.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {suggestion ? (
          <div className="space-y-4">
            <blockquote className="border-l-2 border-primary pl-4 italic text-foreground/80">
              {suggestion}
            </blockquote>
            <div className="flex space-x-2">
                <Button onClick={handleUseSuggestion} variant="default" size="sm">
                    <Wand2 size={16} className="mr-2" />
                    Use this suggestion
                </Button>
                <Button onClick={() => setSuggestion(null)} variant="ghost" size="sm">
                    Dismiss
                </Button>
            </div>
          </div>
        ) : (
          <Button onClick={handleGetSuggestion} disabled={isPending}>
            {isPending ? (
              <>
                <Loader size={16} className="mr-2 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Sparkles size={16} className="mr-2" />
                Generate a post idea
              </>
            )}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
