'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { addPost, addComment, toggleLike as toggleLikeData, toggleFollow as toggleFollowData, getUser, getPosts } from '@/lib/data';
import { generateSuggestedPost, SuggestedPostInput } from '@/ai/flows/ai-suggested-post';

const postSchema = z.object({
  text: z.string().min(1, 'Post cannot be empty').max(280, 'Post cannot exceed 280 characters'),
  userId: z.string(),
});

export async function createPostAction(formData: FormData) {
  const validatedFields = postSchema.safeParse({
    text: formData.get('text'),
    userId: formData.get('userId'),
  });

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }

  addPost({
    userId: validatedFields.data.userId,
    text: validatedFields.data.text,
  });

  revalidatePath('/');
  return { success: true };
}

export async function toggleLikeAction(postId: string, userId: string) {
  toggleLikeData(postId, userId);
  revalidatePath('/');
}

export async function toggleFollowAction(targetUserId: string, currentUserId: string) {
  toggleFollowData(currentUserId, targetUserId);
  revalidatePath('/');
}

const commentSchema = z.object({
  text: z.string().min(1, 'Comment cannot be empty').max(280, 'Comment cannot exceed 280 characters'),
  postId: z.string(),
  userId: z.string(),
});

export async function createCommentAction(formData: FormData) {
  const validatedFields = commentSchema.safeParse({
    text: formData.get('text'),
    postId: formData.get('postId'),
    userId: formData.get('userId'),
  });

  if (!validatedFields.success) {
    // In a real app, you'd handle this error more gracefully
    console.error(validatedFields.error.flatten().fieldErrors);
    return;
  }
  
  addComment(validatedFields.data);
  revalidatePath('/');
}

export async function getAiSuggestionAction(userId: string) {
  try {
    const user = await getUser(userId);
    if (!user) {
      throw new Error('User not found');
    }

    const allPosts = await getPosts();
    const userPosts = allPosts.filter(p => p.userId === userId).slice(0, 3);

    const input: SuggestedPostInput = {
      userProfile: user.bio,
      recentPosts: userPosts.map(p => p.text).join('\n- '),
    };

    const result = await generateSuggestedPost(input);
    return { suggestion: result.suggestedPost };

  } catch (error) {
    console.error(error);
    return { error: 'Could not generate a suggestion at this time.' };
  }
}
