import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/google-genai';

/**
 * Singleton pattern for Genkit AI instance to prevent multiple initializations
 * during Next.js hot-reloads, which can cause EventEmitter memory leak warnings.
 */

const aiInstance = ((globalThis as any).ai || genkit({
  plugins: [googleAI()],
  model: 'googleai/gemini-2.5-flash',
})) as ReturnType<typeof genkit>;

if (process.env.NODE_ENV !== 'production') {
  (globalThis as any).ai = aiInstance;
}

export const ai = aiInstance;
