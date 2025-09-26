'use client';

import { useRef } from 'react';
import { useFormState, useFormStatus } from 'react-dom';
import type { User } from '@/lib/definitions';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { createPostAction } from '@/lib/actions';
import { Image as ImageIcon, Send } from 'lucide-react';

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} size="sm">
      {pending ? 'Posting...' : <><Send size={16} className="mr-2" /> Post</>}
    </Button>
  );
}

export function CreatePostForm({ user }: { user: User }) {
  const [state, formAction] = useFormState(createPostAction, { errors: {}, success: false });
  const formRef = useRef<HTMLFormElement>(null);

  if (state.success) {
    formRef.current?.reset();
  }

  return (
    <Card>
      <CardContent className="p-4">
        <form ref={formRef} action={formAction} className="flex flex-col space-y-4">
          <div className="flex space-x-4">
            <Avatar>
              <AvatarImage src={user.avatarUrl} alt={user.name} />
              <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <input type="hidden" name="userId" value={user.id} />
              <Textarea
                name="text"
                placeholder="What's on your mind?"
                className="w-full bg-transparent border-none focus-visible:ring-0 focus-visible:ring-offset-0 p-0 text-lg"
                rows={2}
                aria-describedby="text-error"
              />
            </div>
          </div>
          {state.errors?.text && (
            <p id="text-error" className="text-sm text-destructive -mt-2 ml-16">
              {state.errors.text}
            </p>
          )}
          <div className="flex justify-between items-center ml-16">
            <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-primary">
              <ImageIcon size={20} />
              <span className="sr-only">Add Image</span>
            </Button>
            <SubmitButton />
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
