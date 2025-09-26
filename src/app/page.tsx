import { getCurrentUser, getFeedPosts, getUsersToFollow } from '@/lib/data';
import { AppHeader } from '@/components/app-header';
import { MainNav } from '@/components/main-nav';
import { WhoToFollow } from '@/components/who-to-follow';
import { CreatePostForm } from '@/components/create-post-form';
import { AiSuggestionCard } from '@/components/ai-suggestion-card';
import { Feed } from '@/components/feed';

export default async function Home() {
  const currentUser = await getCurrentUser();
  // In a real app, pagination would be needed here.
  const posts = await getFeedPosts(currentUser.id);
  const usersToFollow = await getUsersToFollow(currentUser.id);
  const allPosts = await getFeedPosts(currentUser.id, false);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <AppHeader user={currentUser} />
      <main className="container mx-auto max-w-7xl grid grid-cols-1 lg:grid-cols-10 gap-x-8 py-8">
        <aside className="hidden lg:block lg:col-span-2">
          <MainNav userId={currentUser.id} />
        </aside>

        <section className="lg:col-span-5 space-y-6">
          <CreatePostForm user={currentUser} />
          <AiSuggestionCard user={currentUser} posts={allPosts} />
          <Feed initialPosts={posts} currentUser={currentUser} />
        </section>

        <aside className="hidden lg:block lg:col-span-3">
          <WhoToFollow users={usersToFollow} />
        </aside>
      </main>
    </div>
  );
}
