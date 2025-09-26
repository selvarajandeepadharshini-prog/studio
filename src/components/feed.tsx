import type { Post, User } from '@/lib/definitions';
import { PostCard } from '@/components/post-card';

export function Feed({ initialPosts, currentUser }: { initialPosts: Post[], currentUser: User }) {
  return (
    <div className="space-y-6">
      {initialPosts.map(post => (
        <PostCard key={post.id} post={post} currentUser={currentUser} />
      ))}
      {initialPosts.length === 0 && (
        <div className="text-center text-muted-foreground py-16">
            <h3 className="font-headline text-2xl">Your feed is quiet</h3>
            <p className="font-body">Follow some friends to see their posts here.</p>
        </div>
      )}
    </div>
  );
}
