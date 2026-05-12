'use server';
/**
 * @fileOverview A Genkit flow for extracting key story elements to build the Story Universe.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const ExtractMemoryInputSchema = z.object({
  fullStoryText: z.string().describe('The complete text of the story to extract elements from.'),
});
export type ExtractMemoryInput = z.infer<typeof ExtractMemoryInputSchema>;

const ExtractMemoryOutputSchema = z.object({
  character_name: z.string().describe('The main character name.'),
  character_type: z.string().describe('The type of character.'),
  setting: z.string().describe('The primary setting.'),
  key_event: z.string().describe('One sentence describing the most important thing that happened.'),
  memorable_detail: z.string().describe('One unique detail like a special object or moment.'),
  world_name: z.string().describe('A fun 2-3 word name for this story world.'),
});
export type ExtractMemoryOutput = z.infer<typeof ExtractMemoryOutputSchema>;

export async function extractStoryMemory(input: ExtractMemoryInput): Promise<ExtractMemoryOutput> {
  return extractMemoryFlow(input);
}

const extractMemoryFlow = ai.defineFlow(
  {
    name: 'extractMemoryFlow',
    inputSchema: ExtractMemoryInputSchema,
    outputSchema: ExtractMemoryOutputSchema,
  },
  async (input) => {
    const promptText = `Extract the key story elements from this children's story and return ONLY the requested JSON structure.
      Invent a fun 2-3 word name for this story's world if not explicitly named (e.g. 'The Crystal Forest', 'Galaxy Station 9').
      
      Story: ${input.fullStoryText}`;

    let lastError;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const { output } = await ai.generate({
          prompt: promptText,
          output: { schema: ExtractMemoryOutputSchema },
        });
        return output!;
      } catch (e: any) {
        lastError = e;
        const errorMessage = e.message || '';
        if (errorMessage.includes('503') || errorMessage.includes('UNAVAILABLE') || errorMessage.includes('demand')) {
          await new Promise(resolve => setTimeout(resolve, 1000 * (attempt + 1)));
          continue;
        }
        throw e;
      }
    }
    throw lastError;
  },
);