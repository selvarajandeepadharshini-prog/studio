import 'server-only';
import type { User, Post, Comment, Like } from '@/lib/definitions';
import { PlaceHolderImages } from '@/lib/placeholder-images';

const getImage = (id: string) => PlaceHolderImages.find(img => img.id === id);

// In-memory store
let users: User[] = [
  { id: 'user-1', name: 'Elena', handle: 'elena', avatarUrl: getImage('avatar-1')?.imageUrl!, bio: 'Lover of sunrises, coffee, and good books. Exploring the world one page at a time.', following: ['user-2', 'user-3'] },
  { id: 'user-2', name: 'Marcus', handle: 'marcus', avatarUrl: getImage('avatar-2')?.imageUrl!, bio: 'Urban explorer, part-time philosopher. Seeking beauty in the mundane.', following: ['user-1'] },
  { id: 'user-3', name: 'Sofia', handle: 'sofia', avatarUrl: getImage('avatar-3')?.imageUrl!, bio: 'Gardener, baker, and dreamer. My cat is my muse.', following: ['user-1', 'user-4'] },
  { id: 'user-4', name: 'Liam', handle: 'liam', avatarUrl: getImage('avatar-4')?.imageUrl!, bio: 'Musician and night owl. Constantly searching for the perfect chord.', following: [] },
  { id: 'user-5', name: 'Chloe', handle: 'chloe', avatarUrl: getImage('avatar-5')?.imageUrl!, bio: 'Just a user with no posts to test the AI feature.', following: ['user-1', 'user-2', 'user-3'] },
];

let posts: Post[] = [
  { id: 'post-1', userId: 'user-1', text: 'Good morning! Nothing like a warm cup of coffee to start the day right. ☕️', imageUrl: getImage('post-1')?.imageUrl, imageHint: getImage('post-1')?.imageHint, createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString() },
  { id: 'post-2', userId: 'user-2', text: 'Found this peaceful path during my walk today. It’s the small moments.', imageUrl: getImage('post-2')?.imageUrl, imageHint: getImage('post-2')?.imageHint, createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString() },
  { id: 'post-3', userId: 'user-3', text: 'Finally finished setting up my little reading nook. So cozy! 📚', imageUrl: getImage('post-3')?.imageUrl, imageHint: getImage('post-3')?.imageHint, createdAt: new Date(Date.now() - 10 * 60 * 60 * 1000).toISOString() },
  { id: 'post-4', userId: 'user-1', text: 'Tried baking sourdough again. The crust is perfect this time!', imageUrl: getImage('post-4')?.imageUrl, imageHint: getImage('post-4')?.imageHint, createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString() },
  { id: 'post-5', userId: 'user-4', text: 'Rainy days are perfect for writing new melodies.', imageUrl: getImage('post-5')?.imageUrl, imageHint: getImage('post-5')?.imageHint, createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString() },
  { id: 'post-6', userId: 'user-3', text: 'My supervisor, hard at work.', imageUrl: getImage('post-6')?.imageUrl, imageHint: getImage('post-6')?.imageHint, createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString() },
];

let comments: Comment[] = [
    { id: 'comment-1', postId: 'post-1', userId: 'user-2', text: 'Looks so peaceful!', createdAt: new Date(Date.now() - 1.5 * 60 * 60 * 1000).toISOString() },
    { id: 'comment-2', postId: 'post-2', userId: 'user-1', text: 'Wow, where is that?', createdAt: new Date(Date.now() - 4.5 * 60 * 60 * 1000).toISOString() },
    { id: 'comment-3', postId: 'post-3', userId: 'user-1', text: 'I need one of these! Looks amazing.', createdAt: new Date(Date.now() - 9 * 60 * 60 * 1000).toISOString() },
    { id: 'comment-4', postId: 'post-3', userId: 'user-2', text: 'Dreamy setup.', createdAt: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString() },
];

let likes: Like[] = [
    { postId: 'post-1', userId: 'user-2' },
    { postId: 'post-1', userId: 'user-3' },
    { postId: 'post-2', userId: 'user-1' },
    { postId: 'post-3', userId: 'user-1' },
    { postId: 'post-3', userId: 'user-2' },
    { postId: 'post-3', userId: 'user-4' },
];

const CURRENT_USER_ID = 'user-1';

// Data Access Functions
export async function getCurrentUser() {
  return users.find(u => u.id === CURRENT_USER_ID)!;
}

export async function getUser(userId: string) {
  return users.find(u => u.id === userId);
}

export async function getUsers() {
    return users;
}

export async function getUsersToFollow(currentUserId: string) {
    const currentUser = await getUser(currentUserId);
    if (!currentUser) return [];
    return users.filter(u => u.id !== currentUserId && !currentUser.following.includes(u.id));
}

export async function getPosts() {
    return posts;
}

export async function getFeedPosts(currentUserId: string, filterByFollowing = true) {
    const currentUser = await getUser(currentUserId);
    if (!currentUser) return [];
    
    let feedPosts = posts;
    if (filterByFollowing) {
        const followedUserIds = new Set([...currentUser.following, currentUserId]);
        feedPosts = posts.filter(p => followedUserIds.has(p.userId));
    }
    
    return feedPosts.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function getPost(postId: string) {
    return posts.find(p => p.id === postId);
}

export async function getComments(postId: string) {
    return comments.filter(c => c.postId === postId).sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
}

export async function getLikes(postId: string) {
    return likes.filter(l => l.postId === postId);
}

// Data Mutation Functions (for use in server actions)
export function addPost(post: Omit<Post, 'id' | 'createdAt'>) {
    const newPost: Post = {
        ...post,
        id: `post-${Date.now()}`,
        createdAt: new Date().toISOString(),
    };
    posts.unshift(newPost);
    return newPost;
}

export function addComment(comment: Omit<Comment, 'id' | 'createdAt'>) {
    const newComment: Comment = {
        ...comment,
        id: `comment-${Date.now()}`,
        createdAt: new Date().toISOString(),
    };
    comments.push(newComment);
    return newComment;
}

export function toggleLike(postId: string, userId: string) {
    const likeIndex = likes.findIndex(l => l.postId === postId && l.userId === userId);
    if (likeIndex > -1) {
        likes.splice(likeIndex, 1);
        return false;
    } else {
        likes.push({ postId, userId });
        return true;
    }
}

export function toggleFollow(currentUserId: string, targetUserId: string) {
    const currentUser = users.find(u => u.id === currentUserId);
    if (!currentUser) return;
    
    const followingIndex = currentUser.following.indexOf(targetUserId);
    if (followingIndex > -1) {
        currentUser.following.splice(followingIndex, 1);
        return false;
    } else {
        currentUser.following.push(targetUserId);
        return true;
    }
}
