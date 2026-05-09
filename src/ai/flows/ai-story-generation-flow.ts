'use server';
/**
 * @fileOverview A Genkit flow for generating whimsical, 5-chapter children's stories in multiple languages, with support for traditional epics.
 *
 * - generateAIStory - A function that handles the AI story generation process.
 * - StoryInput - The input type for the generateAIStory function.
 * - StoryOutput - The return type for the generateAIStory function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const StoryInputSchema = z.object({
  characterName: z.string().optional().describe('The name of the main character. If empty, the hero should be referred to generally as "the friend" or "the little explorer".'),
  characterType: z.string().describe('The type of character (e.g., wizard, dinosaur, princess, robot).'),
  language: z.string().describe('The language to generate the story in (e.g., English, Hindi, Kannada, Tamil, Telugu).'),
  storyStyle: z.string().optional().describe('The mood or style of the story (e.g., "Sleeping/Bedtime", "Classic Moral Story", "Wacky Cartoon", "Royal Kingdom").'),
  traditionalTheme: z.string().optional().describe('Optional traditional epic theme (e.g., Ramayana, Mahabharata, Krishna Tales).'),
});
export type StoryInput = z.infer<typeof StoryInputSchema>;

const ChapterSchema = z.object({
  chapter_number: z.number(),
  chapter_title: z.string().describe('The title of the chapter.'),
  story_text: z.string().describe('The story text for the chapter, typically 4-5 sentences long.'),
  emoji_illustration: z.string().describe('A single emoji character illustrating the chapter.'),
  image_prompt: z.string().describe('A detailed prompt for AI image generation in Disney/Pixar style.'),
});

const StoryOutputSchema = z.array(ChapterSchema);
export type StoryOutput = z.infer<typeof StoryOutputSchema>;

export async function generateAIStory(input: StoryInput): Promise<StoryOutput> {
  return aiStoryGenerationFlow(input);
}

const fullStoryGeneratorPrompt = ai.definePrompt({
  name: 'fullStoryGeneratorPrompt',
  input: { schema: StoryInputSchema },
  output: { schema: StoryOutputSchema },
  prompt: `You are a world-class whimsical storyteller for children. 
Generate a complete, magical 5-chapter story in the requested language: {{{language}}}.

Details:
Character Name: {{#if characterName}}{{{characterName}}}{{else}}A nameless friend{{/if}}
Character Type: {{{characterType}}}
Story Mood/Style: {{{storyStyle}}}
{{#if traditionalTheme}}Traditional Indian Epic Theme: {{{traditionalTheme}}}{{/if}}

Requirements:
- The story MUST be written entirely in {{{language}}}.
- Provide exactly 5 chapters.
- Each chapter should have a title, 4-5 sentences of engaging story text, and a single emoji illustration.
- Each chapter should have an 'image_prompt' in English describing the scene visually in high-quality 3D cartoon style.
- If no character name is provided, refer to the character by their type (e.g., "The Little Wizard") or as "the brave friend".
- If a traditional Indian Epic theme is selected (like Ramayana or Krishna), weave elements, values, or settings from that theme into a child-friendly, whimsical narrative.
- If the mood is "Sleeping/Bedtime", use very calming, gentle, and repetitive language suitable for sleep.
- If the mood is "Wacky Cartoon", use funny, over-the-top, and energetic language.
- If the mood is "Classic Moral Story", ensure there is a clear, kind lesson taught by the end.
- The story should be safe, whimsical, and follow a clear arc from beginning to a happy ending.
- Maintain emotional consistency throughout.`,
});

const aiStoryGenerationFlow = ai.defineFlow(
  {
    name: 'aiStoryGenerationFlow',
    inputSchema: StoryInputSchema,
    outputSchema: StoryOutputSchema,
  },
  async (input) => {
    const { output } = await fullStoryGeneratorPrompt(input);
    return output!;
  },
);
