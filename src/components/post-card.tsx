import Image from 'next/image';
import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';
import type { Post, User, Comment as CommentType } from '@/lib/definitions';
import { getUser, getComments, getLikes } from '@/lib/data';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { PostInteractions } from '@/components/post-interactions';

export async function PostCard({ post, currentUser }: { post: Post; currentUser: User }) {
  const author = await getUser(post.userId);

  if (!author) {
    return null;
  }

  const [initialLikes, initialCommentsData] = await Promise.all([
    getLikes(post.id),
    getComments(post.id),
  ]);

  const initialComments = await Promise.all(
    initialCommentsData.map(async (c) => {
      const user = await getUser(c.userId);
      return { ...c, user: user as User };
    })
  );

  const timeAgo = formatDistanceToNow(new Date(post.createdAt), { addSuffix: true });

  return (
    <Card>
      <CardHeader className="p-4">
        <div className="flex items-center space-x-3">
          <Avatar>
            <AvatarImage src={author.avatarUrl} alt={author.name} />
            <AvatarFallback>{author.name.charAt(0)}</AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <div className="flex items-baseline space-x-2">
              <Link href="#" className="font-semibold hover:underline font-headline text-lg">
                {author.name}
              </Link>
              <span className="text-sm text-muted-foreground">@{author.handle}</span>
            </div>
            <p className="text-xs text-muted-foreground">{timeAgo}</p>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4 px-4 pb-2">
        <p className="whitespace-pre-wrap text-base font-body">{post.text}</p>
        {post.imageUrl && (
          <div className="relative aspect-video w-full overflow-hidden rounded-lg border">
            <Image 
              src={post.imageUrl} 
              alt="Post image" 
              fill 
              className="object-cover" 
              data-ai-hint={post.imageHint}
            />
          </div>
        )}
      </CardContent>

      <CardFooter className="p-4 pt-2">
        <PostInteractions 
          post={post} 
          currentUser={currentUser}
          initialLikes={initialLikes}
          initialComments={initialComments}
        />
      </CardFooter>
    </Card>
  );
}
