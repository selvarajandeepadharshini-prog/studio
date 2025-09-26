// This is a server-side file.
'use server';

/**
 * @fileOverview Generates suggested post content for users who haven't posted recently.
 *
 * - generateSuggestedPost - A function that generates a suggested post.
 * - SuggestedPostInput - The input type for the generateSuggestedPost function.
 * - SuggestedPostOutput - The return type for the generateSuggestedPost function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestedPostInputSchema = z.object({
  userProfile: z
    .string()
    .describe("Briefly describe the user's profile, interests, and recent activities."),
  recentPosts: z
    .string()
    .optional()
    .describe('A summary of the user last few posts, if any.'),
});
export type SuggestedPostInput = z.infer<typeof SuggestedPostInputSchema>;

const SuggestedPostOutputSchema = z.object({
  suggestedPost: z
    .string()
    .describe('A thoughtful and relevant suggested post for the user.'),
});
export type SuggestedPostOutput = z.infer<typeof SuggestedPostOutputSchema>;

export async function generateSuggestedPost(
  input: SuggestedPostInput
): Promise<SuggestedPostOutput> {
  return generateSuggestedPostFlow(input);
}

const suggestedPostPrompt = ai.definePrompt({
  name: 'suggestedPostPrompt',
  input: {schema: SuggestedPostInputSchema},
  output: {schema: SuggestedPostOutputSchema},
  prompt: `You are a social media content creation assistant. Your task is to suggest a post
for a user of the Kindred Circle social network, based on their profile and recent posts.

User Profile: {{{userProfile}}}
Recent Posts: {{#if recentPosts}}{{{recentPosts}}}{{else}}None{{/if}}

Generate a single, thoughtful, and relevant post suggestion that the user could share.
Focus on being engaging and considerate, fitting the warm and intimate atmosphere of Kindred Circle.

Suggested Post:`,
});

const generateSuggestedPostFlow = ai.defineFlow(
  {
    name: 'generateSuggestedPostFlow',
    inputSchema: SuggestedPostInputSchema,
    outputSchema: SuggestedPostOutputSchema,
  },
  async input => {
    const {output} = await suggestedPostPrompt(input);
    return output!;
  }
);
