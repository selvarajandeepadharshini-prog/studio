'use client';

import { useState, useTransition, useRef } from 'react';
import type { Post, User, Comment as CommentType, Like } from '@/lib/definitions';
import { Button } from '@/components/ui/button';
import { Heart, MessageCircle, Send, Loader } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import { toggleLikeAction, createCommentAction } from '@/lib/actions';
import { useFormStatus } from 'react-dom';
import { formatDistanceToNow } from 'date-fns';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';

function CommentForm({ postId, userId }: { postId: string, userId: string }) {
  const { pending } = useFormStatus();
  const formRef = useRef<HTMLFormElement>(null);
  const { toast } = useToast();

  const handleAction = async (formData: FormData) => {
    // We don't get the result of the action here, so we can't easily update state optimistically.
    // For now, we'll rely on the revalidation to update the comments.
    // We also can't easily show errors.
    await createCommentAction(formData);
    formRef.current?.reset();
    toast({
        title: "Comment posted",
        description: "Your comment has been added successfully.",
    });
  }

  return (
    <form ref={formRef} action={handleAction} className="flex items-start space-x-3 pt-4">
      <input type="hidden" name="postId" value={postId} />
      <input type="hidden" name="userId" value={userId} />
      <Textarea
        name="text"
        placeholder="Write a comment..."
        className="flex-1"
        rows={1}
        required
      />
      <Button type="submit" size="icon" disabled={pending}>
        {pending ? <Loader size={16} className="animate-spin" /> : <Send size={16} />}
      </Button>
    </form>
  );
}

function Comment({ comment }: { comment: CommentType & { user?: User } }) {
  if (!comment.user) return null;
  return (
    <div className="flex items-start space-x-3">
      <Avatar className="h-8 w-8">
        <AvatarImage src={comment.user.avatarUrl} />
        <AvatarFallback>{comment.user.name.charAt(0)}</AvatarFallback>
      </Avatar>
      <div className="flex-1 text-sm bg-muted p-3 rounded-lg">
        <div className="flex items-baseline space-x-2">
          <Link href="#" className="font-semibold hover:underline">{comment.user.name}</Link>
          <span className="text-xs text-muted-foreground">
            {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
          </span>
        </div>
        <p className="font-body">{comment.text}</p>
      </div>
    </div>
  );
}


export function PostInteractions({ 
    post, 
    currentUser,
    initialLikes,
    initialComments,
}: { 
    post: Post; 
    currentUser: User;
    initialLikes: Like[];
    initialComments: (CommentType & { user?: User })[];
}) {
  const [likes, setLikes] = useState(initialLikes.length);
  const [isLiked, setIsLiked] = useState(initialLikes.some(like => like.userId === currentUser.id));
  const [showComments, setShowComments] = useState(false);
  const [isLikePending, startLikeTransition] = useTransition();

  const handleLike = () => {
    startLikeTransition(async () => {
      // Optimistic update
      setIsLiked(!isLiked);
      setLikes(likes + (!isLiked ? 1 : -1));
      await toggleLikeAction(post.id, currentUser.id);
      // We could re-fetch to confirm, but for now we trust the action.
    });
  };

  return (
    <div className="w-full">
      <div className="flex items-center space-x-6 text-muted-foreground">
        <Button variant="ghost" size="sm" onClick={handleLike} disabled={isLikePending} className="flex items-center space-x-2">
          <Heart size={20} className={isLiked ? 'fill-red-500 text-red-500' : ''} />
          <span>{likes}</span>
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setShowComments(!showComments)} className="flex items-center space-x-2">
          <MessageCircle size={20} />
          <span>{initialComments.length}</span>
        </Button>
      </div>
      {showComments && (
        <div className="mt-4 space-y-4">
          {initialComments.map(comment => (
            <Comment key={comment.id} comment={comment} />
          ))}
          <CommentForm postId={post.id} userId={currentUser.id} />
        </div>
      )}
    </div>
  );
}
