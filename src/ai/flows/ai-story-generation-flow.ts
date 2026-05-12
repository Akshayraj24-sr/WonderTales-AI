'use server';
/**
 * @fileOverview A Genkit flow for generating whimsical children's stories or accurate ancient epics.
 * Now includes Story Universe context for shared universe references.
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
  ageGroup: z.string().optional().describe('The age group of the child (3-5, 6-8, 9-12).'),
  universeContext: z.array(z.string()).optional().describe('Context from past stories for easter eggs.'),
});
export type StoryInput = z.infer<typeof StoryInputSchema>;

const ChapterSchema = z.object({
  chapter_number: z.number(),
  chapter_title: z.string().describe('Title of the chapter.'),
  story_text: z.string().describe('Age-appropriate engaging story text.'),
  emoji_illustration: z.string().describe('A single emoji illustrating the scene.'),
  image_prompt: z.string().describe('Visual prompt for AI image generation.'),
});

const StoryOutputSchema = z.object({
  title: z.string().describe('The overall title of this story installment.'),
  summary: z.string().describe('A 1-sentence summary of this installment.'),
  chapters: z.array(ChapterSchema),
  referencedUniverseCharacter: z.string().optional().describe('The name of a past character referenced as an easter egg.'),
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
    const age = input.ageGroup || '6-8';

    let ageInstructions = "";
    if (age === '3-5') {
      ageInstructions = `Write for a 4-year-old child. Use ONLY very simple words (max 2 syllables). Each chapter must be exactly 2 short sentences. Include lots of repetition and rhyming if possible. Use many emojis in the text. The plot should be very simple: a small problem that gets solved quickly.`;
    } else if (age === '6-8') {
      ageInstructions = `Write for a 7-year-old child. Use clear simple sentences, max 15 words each. Each chapter should be 3-4 sentences. Include mild suspense, a clear challenge, and a satisfying resolution. Vocabulary should be engaging but not difficult.`;
    } else if (age === '9-12') {
      ageInstructions = `Write for a 10-year-old child. Use rich descriptive language, varied sentence lengths, and interesting vocabulary. Each chapter should be 5-6 sentences with genuine plot development, character emotion, and tension. The story should have real stakes and a meaningful resolution.`;
    }

    const universePrompt = input.universeContext?.length 
      ? `This child has built a Story Universe with these past adventures: 
         ${input.universeContext.join('; ')}. 
         Subtly weave 1-2 small references to these past stories into the new story — a character mention, a legend, a place name, or an object. 
         Make it feel like a shared universe. The references should feel like Easter eggs that a returning reader would recognise and enjoy. 
         Do NOT make the references the main plot — they should be small background details only. 
         If you reference a specific character from the list, set the referencedUniverseCharacter field to their name.`
      : '';

    const promptText = `You are a world-class whimsical storyteller for children and an expert in traditional legends. 
      Generate a magical story installment in ${input.language}.
      
      Target Age Guidelines:
      ${ageInstructions}
      
      ${universePrompt}
      
      Details:
      Character: ${input.characterName || 'A brave friend'} (${input.characterType})
      Group Size: ${input.characterCount || 'A solo hero'}
      Companion: ${input.favoriteAnimal || 'A magical friend'}
      Style: ${input.storyStyle || 'Whimsical Adventure'}
      Theme: ${isAncient ? `Ancient Epic: ${input.traditionalTheme}` : 'Original Tale'}
      
      Requirements for Ancient Epics (${input.traditionalTheme}):
      - This must be an ACCURATE retelling of the real story of ${input.traditionalTheme}.
      - Start from the VERY BEGINNING of the epic.
      - Do NOT invent new fantasy plots; stay true to the authentic events while keeping it child-friendly.
      - Generate EXACTLY 4 chapters.
      
      Requirements for Original Tales:
      - Create a brand new whimsical adventure based on the character, mood, and group size.
      - Generate EXACTLY 5 chapters.
      
      General Requirements:
      - Written entirely in ${input.language}.
      - Each chapter: title, story text (following age guidelines), one emoji, and an English image prompt.
      - Make it engaging, safe, and beautiful for kids.`;

    let lastError;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const { output } = await ai.generate({
          prompt: promptText,
          output: { schema: StoryOutputSchema },
        });
        return output!;
      } catch (e: any) {
        lastError = e;
        const errorMessage = e.message || '';
        if (errorMessage.includes('503') || errorMessage.includes('UNAVAILABLE') || errorMessage.includes('demand')) {
          // Wait before retry: 1s, 2s, 3s...
          await new Promise(resolve => setTimeout(resolve, 1000 * (attempt + 1)));
          continue;
        }
        throw e;
      }
    }
    throw lastError;
  },
);