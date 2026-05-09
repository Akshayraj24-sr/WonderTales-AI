
'use server';
/**
 * @fileOverview A Genkit flow for generating whimsical children's stories or accurate ancient epics.
 * 
 * - Handles 4-chapter installments for Ancient Epics (Ramayana, etc.) to support daily reading.
 * - For Ancient Epics, it ensures accuracy to the source material and starts from the beginning.
 * - Handles 5-chapter arcs for standard whimsical stories.
 * - Supports multiple languages and dynamic character counts.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const StoryInputSchema = z.object({
  characterName: z.string().optional().describe('The name of the main character.'),
  characterType: z.string().describe('The type of character (e.g., wizard, explorer).'),
  language: z.string().describe('The language for the story (e.g., English, Hindi, Kannada, Tamil, Telugu).'),
  storyStyle: z.string().optional().describe('The mood (e.g., Bedtime, Cartoon, Moral).'),
  traditionalTheme: z.string().optional().describe('Optional traditional epic theme (e.g., Ramayana, Mahabharata).'),
  favoriteAnimal: z.string().optional().describe('The character\'s favorite animal companion or friend.'),
  characterCount: z.string().optional().describe('Description of the number of people in the story.'),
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
      prompt: `You are a world-class whimsical storyteller for children and an expert in traditional legends. 
      Generate a magical story installment in ${input.language}.
      
      Details:
      Character: ${input.characterName || 'A brave friend'} (${input.characterType})
      Group Size: ${input.characterCount || 'A solo hero'}
      Companion: ${input.favoriteAnimal || 'A magical friend'}
      Style: ${input.storyStyle || 'Whimsical Adventure'}
      Theme: ${isAncient ? `Ancient Epic: ${input.traditionalTheme}` : 'Original Tale'}
      
      Requirements for Ancient Epics (${input.traditionalTheme}):
      - This must be an ACCURATE retelling of the real story of ${input.traditionalTheme}.
      - Start from the VERY BEGINNING of the epic (e.g., for Ramayana, start with King Dasharatha and the birth of Rama).
      - Do NOT invent new fantasy plots; stay true to the authentic events while keeping it child-friendly.
      - Generate EXACTLY 4 chapters for this first part of the epic.
      
      Requirements for Original Tales:
      - Create a brand new whimsical adventure based on the character, mood, and group size.
      - Generate EXACTLY 5 chapters.
      
      General Requirements:
      - Written entirely in ${input.language}.
      - Each chapter: title, 4-5 sentences, one emoji, and an English image prompt.
      - Make it engaging, safe, and beautiful for kids.`,
      output: { schema: StoryOutputSchema },
    });

    return output!;
  },
);
