'use server';
/**
 * @fileOverview A Genkit flow for extracting structured story elements from a raw voice transcript.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const ExtractVoiceIdeaInputSchema = z.object({
  transcript: z.string().describe('The raw text captured from the child\'s speech.'),
});
export type ExtractVoiceIdeaInput = z.infer<typeof ExtractVoiceIdeaInputSchema>;

const ExtractVoiceIdeaOutputSchema = z.object({
  character_name: z.string().describe('The main character name extracted or invented.'),
  character_type: z.string().describe('The type of character (e.g. Wizard, Explorer).'),
  setting: z.string().describe('The story setting (e.g. Space, Forest, Castle).'),
  magical_object: z.string().describe('A special object or power mentioned or inferred.'),
  mood: z.enum(['funny', 'adventure', 'heartwarming', 'spooky']).describe('The overall mood of the idea.'),
  confidence: z.enum(['high', 'medium', 'low']).describe('Confidence in extraction.'),
});
export type ExtractVoiceIdeaOutput = z.infer<typeof ExtractVoiceIdeaOutputSchema>;

export async function extractVoiceIdea(input: ExtractVoiceIdeaInput): Promise<ExtractVoiceIdeaOutput> {
  return extractVoiceIdeaFlow(input);
}

const extractVoiceIdeaFlow = ai.defineFlow(
  {
    name: 'extractVoiceIdeaFlow',
    inputSchema: ExtractVoiceIdeaInputSchema,
    outputSchema: ExtractVoiceIdeaOutputSchema,
  },
  async (input) => {
    const promptText = `A child said this story idea out loud: '${input.transcript}'. 
      Extract the story elements and return ONLY the requested JSON. 
      If any field cannot be determined from the speech, make a creative child-appropriate guess that fits the theme. 
      character_name should be extracted or default to a fun name. 
      Be generous in interpretation and ensure fields like character_type and setting match common WonderTales options if possible.
      
      WonderTales character types: Wizard, Explorer, Dinosaur, Space Pilot, Dragon, Talking Animal, Cloud Spirit.
      WonderTales settings: Space, Forest, Ocean, Castle, City.`;

    let lastError;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const { output } = await ai.generate({
          prompt: promptText,
          output: { schema: ExtractVoiceIdeaOutputSchema },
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