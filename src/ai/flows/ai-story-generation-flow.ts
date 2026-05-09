'use server';
/**
 * @fileOverview A Genkit flow for generating whimsical children's stories.
 * 
 * - Handles 4-chapter installments for Ancient Epics (Ramayana, etc.) to support daily reading.
 * - Handles 5-chapter arcs for standard whimsical stories.
 * - Supports multiple languages.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const StoryInputSchema = z.object({
  characterName: z.string().optional().describe('The name of the main character.'),
  characterType: z.string().describe('The type of character (e.g., wizard, explorer).'),
  language: z.string().describe('The language for the story (e.g., English, Hindi, Kannada, Tamil, Telugu).'),
  storyStyle: z.string().optional().describe('The mood (e.g., Bedtime, Cartoon, Moral).'),
  traditionalTheme: z.string().optional().describe('Optional traditional epic theme (e.g., Ramayana, Mahabharata).'),
  magicalPower: z.string().optional().describe('A special magical power or skill the character possesses.'),
});
export type StoryInput = z.infer<typeof StoryInputSchema>;

const ChapterSchema = z.object({
  chapter_number: z.number(),
  chapter_title: z.string().describe('Title of the chapter.'),
  story_text: z.string().describe('4-5 sentences of engaging story text.'),
  emoji_illustration: z.string().describe('A single emoji illustrating the scene.'),
  image_prompt: z.string().describe('Visual prompt for AI image generation.'),
});

const StoryOutputSchema = z.object({
  title: z.string().describe('The overall title of this story installment.'),
  summary: z.string().describe('A 1-sentence summary of this installment.'),
  chapters: z.array(ChapterSchema),
});
export type StoryOutput = z.infer<typeof StoryOutputSchema>;

export async function generateAIStory(input: StoryInput): Promise<StoryOutput> {
  return aiStoryGenerationFlow(input);
}

const aiStoryGenerationFlow = ai.defineFlow(
  {
    name: 'aiStoryGenerationFlow',
    inputSchema: StoryInputSchema,
    outputSchema: StoryOutputSchema,
  },
  async (input) => {
    const isAncient = !!input.traditionalTheme && input.traditionalTheme !== 'None';
    const chapterCount = isAncient ? 4 : 5;

    const { output } = await ai.generate({
      prompt: `You are a world-class whimsical storyteller for children. 
      Generate a magical story installment in ${input.language}.
      
      Details:
      Character: ${input.characterName || 'A brave friend'} (${input.characterType})
      Magic Power: ${input.magicalPower || 'Whimsical Wonder'}
      Style: ${input.storyStyle || 'Whimsical Adventure'}
      Theme: ${isAncient ? `Ancient Epic: ${input.traditionalTheme}` : 'Original Tale'}
      
      Requirements:
      - Written entirely in ${input.language}.
      - IMPORTANT: Generate EXACTLY ${chapterCount} chapters.
      ${isAncient ? '- This is a "Part 1" or daily installment of the epic. Focus on an early episode.' : ''}
      - Each chapter: title, 4-5 sentences, one emoji, and an English image prompt.
      - Make it child-friendly, safe, and engaging.`,
      output: { schema: StoryOutputSchema },
    });

    return output!;
  },
);
