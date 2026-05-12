'use server';
/**
 * @fileOverview A Genkit flow for generating a story comprehension quiz.
 * 
 * - Takes full story text as input.
 * - Generates exactly 3 multiple choice questions.
 * - Each question includes 4 options, a correct index, and a child-friendly fun fact.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const QuizQuestionSchema = z.object({
  question: z.string().describe('A simple comprehension question about the story.'),
  options: z.array(z.string()).length(4).describe('Exactly 4 multiple choice options.'),
  correct_index: z.number().min(0).max(3).describe('The index of the correct answer (0-3).'),
  fun_fact: z.string().describe('A simple, encouraging fun fact related to the answer or story.'),
});

const StoryQuizInputSchema = z.object({
  fullStoryText: z.string().describe('The complete text of the story to base the quiz on.'),
});
export type StoryQuizInput = z.infer<typeof StoryQuizInputSchema>;

const StoryQuizOutputSchema = z.array(QuizQuestionSchema).length(3);
export type StoryQuizOutput = z.infer<typeof StoryQuizOutputSchema>;

export async function generateStoryQuiz(input: StoryQuizInput): Promise<StoryQuizOutput> {
  return storyQuizFlow(input);
}

const storyQuizFlow = ai.defineFlow(
  {
    name: 'storyQuizFlow',
    inputSchema: StoryQuizInputSchema,
    outputSchema: StoryQuizOutputSchema,
  },
  async (input) => {
    const promptText = `You are a friendly teacher. Based on this children's story, create a comprehension quiz with exactly 3 multiple choice questions.
      
      Story Text:
      ${input.fullStoryText}
      
      Requirements:
      - Keep language very simple for children aged 5-10.
      - Each question must have exactly 4 clear options.
      - Provide a fun, encouraging fact after each answer.
      - Return the data as a JSON array of 3 question objects.`;

    let lastError;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const { output } = await ai.generate({
          prompt: promptText,
          output: { schema: StoryQuizOutputSchema },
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