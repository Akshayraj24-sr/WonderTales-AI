'use server';
/**
 * @fileOverview A Genkit flow for generating whimsical, 5-chapter children's stories.
 *
 * - generateAIStory - A function that handles the AI story generation process.
 * - StoryInput - The input type for the generateAIStory function.
 * - StoryOutput - The return type for the generateAIStory function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const StoryInputSchema = z.object({
  characterName: z.string().describe('The name of the main character.'),
  characterType: z
    .string()
    .describe('The type of character (e.g., wizard, dinosaur, princess, robot).'),
  setting: z.string().describe('The setting of the story (e.g., forest, space, ocean).'),
  magicalObject: z
    .string()
    .describe('A magical object in the story (e.g., wand, rocket, map).'),
});
export type StoryInput = z.infer<typeof StoryInputSchema>;

const ChapterSchema = z.object({
  chapter_title: z.string().describe('The title of the chapter.'),
  story_text: z
    .string()
    .describe('The story text for the chapter, typically 3-4 sentences long.'),
  emoji_illustration: z.string().describe('A single emoji character illustrating the chapter.'),
});

const StoryOutputSchema = z.array(ChapterSchema).length(5);
export type StoryOutput = z.infer<typeof StoryOutputSchema>;

export async function generateAIStory(input: StoryInput): Promise<StoryOutput> {
  return aiStoryGenerationFlow(input);
}

const storyGeneratorPrompt = ai.definePrompt({
  name: 'storyGeneratorPrompt',
  input: { schema: StoryInputSchema },
  output: { schema: StoryOutputSchema },
  prompt: `You are a whimsical storyteller for children. Generate a fun, age-appropriate, 5-chapter story based on the following details. Each chapter should be 3-4 sentences long and include a single emoji illustration that perfectly matches the chapter's content. The entire story must be returned as a JSON array of chapter objects.

Here are the story details:
Main Character Name: {{{characterName}}}
Main Character Type: {{{characterType}}}
Setting: {{{setting}}}
Magical Object: {{{magicalObject}}}

Return the story as a JSON array of 5 chapters, where each chapter object has the following structure:
{
  "chapter_title": "Chapter Title Here",
  "story_text": "Story text for the chapter (3-4 sentences).",
  "emoji_illustration": "✨"
}

Ensure the output is valid JSON and contains exactly 5 chapters.`,
});

const aiStoryGenerationFlow = ai.defineFlow(
  {
    name: 'aiStoryGenerationFlow',
    inputSchema: StoryInputSchema,
    outputSchema: StoryOutputSchema,
  },
  async (input) => {
    const { output } = await storyGeneratorPrompt(input);
    return output!;
  },
);
