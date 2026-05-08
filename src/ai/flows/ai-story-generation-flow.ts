
'use server';
/**
 * @fileOverview A Genkit flow for generating whimsical, 5-chapter interactive children's stories.
 *
 * - generateAIStory - A function that handles the AI story generation process.
 * - StoryInput - The input type for the generateAIStory function.
 * - StoryOutput - The return type for the generateAIStory function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const StoryInputSchema = z.object({
  characterName: z.string().describe('The name of the main character.'),
  characterType: z.string().describe('The type of character (e.g., wizard, dinosaur, princess, robot).'),
  setting: z.string().describe('The setting of the story (e.g., forest, space, ocean).'),
  magicalObject: z.string().describe('A magical object in the story (e.g., wand, rocket, map).'),
  numberOfCharacters: z.string().optional().describe('How many people/characters are in the story (e.g., "Just one hero", "A small group", "A whole village").'),
  storyStyle: z.string().optional().describe('The style of the story (e.g., "Classic Moral Story", "Modern Adventure", "Silly & Funny").'),
});
export type StoryInput = z.infer<typeof StoryInputSchema>;

const ChoiceSchema = z.object({
  id: z.string(),
  text: z.string().describe('The descriptive text of the choice.'),
});

const ChapterSchema = z.object({
  chapter_number: z.number(),
  chapter_title: z.string().describe('The title of the chapter.'),
  story_text: z.string().describe('The story text for the chapter, typically 4-5 sentences long.'),
  emoji_illustration: z.string().describe('A single emoji character illustrating the chapter.'),
  image_prompt: z.string().describe('A detailed prompt for AI image generation in Disney/Pixar style.'),
  choices: z.array(ChoiceSchema).describe('2-3 choices for the reader to decide what happens next.'),
});

const StoryOutputSchema = z.array(ChapterSchema);
export type StoryOutput = z.infer<typeof StoryOutputSchema>;

export async function generateAIStory(input: StoryInput): Promise<StoryOutput> {
  return aiStoryGenerationFlow(input);
}

const storyGeneratorPrompt = ai.definePrompt({
  name: 'storyGeneratorPrompt',
  input: { schema: StoryInputSchema },
  output: { schema: ChapterSchema },
  prompt: `You are a world-class whimsical storyteller for children, similar to Disney or Pixar writers. 
Generate a magical first chapter of a story based on the details below. 

The story should be immersive, emotional, and age-appropriate. 

Details:
Character: {{{characterName}}} (a {{{characterType}}})
Setting: {{{setting}}}
Magical Object: {{{magicalObject}}}
Number of Characters involved: {{{numberOfCharacters}}}
Story Style: {{{storyStyle}}}

Provide exactly 3 interactive choices for the child to decide what happens next. 
Also provide a 'image_prompt' that describes the scene visually in high-quality 3D cartoon style.`,
});

const aiStoryGenerationFlow = ai.defineFlow(
  {
    name: 'aiStoryGenerationFlow',
    inputSchema: StoryInputSchema,
    outputSchema: StoryOutputSchema,
  },
  async (input) => {
    // We generate the first chapter initially
    const { output: chapter1 } = await storyGeneratorPrompt(input);
    
    // In a production app, we would also trigger image generation here.
    // For this MVP, we return the chapter as the start of a story list.
    return [chapter1!];
  },
);

// Flow to continue the story based on a choice
const ContinueStoryInputSchema = z.object({
  previousChapters: z.array(ChapterSchema),
  selectedChoice: z.string(),
  originalInput: StoryInputSchema,
  nextChapterNumber: z.number().optional(),
});

export async function continueStory(input: z.infer<typeof ContinueStoryInputSchema>): Promise<StoryOutput> {
  const continuePrompt = ai.definePrompt({
    name: 'continueStoryPrompt',
    input: { schema: ContinueStoryInputSchema },
    output: { schema: ChapterSchema },
    prompt: `Continue the story for {{{originalInput.characterName}}}. 
The user chose: "{{{selectedChoice}}}". 
Story Style Context: {{{originalInput.storyStyle}}}

Previous Story context:
{{#each previousChapters}}
Chapter {{chapter_number}}: {{story_text}}
{{/each}}

Write the next chapter (Chapter {{{nextChapterNumber}}}). 
Keep it whimsical and exciting. 
Provide 3 new choices for the next step, UNLESS it's Chapter 5, then provide no choices and end the story happily.`,
  });

  const { output: nextChapter } = await continuePrompt({
    ...input,
    nextChapterNumber: input.previousChapters.length + 1
  });
  return [...input.previousChapters, nextChapter!];
}
