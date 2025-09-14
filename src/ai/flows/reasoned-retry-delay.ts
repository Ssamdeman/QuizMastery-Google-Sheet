'use server';

/**
 * @fileOverview This file contains a Genkit flow that uses AI to determine an appropriate delay before prompting the user to retry after an incorrect answer.
 *
 * - reasonedRetryDelay - A function that determines the delay duration.
 * - ReasonedRetryDelayInput - The input type for the reasonedRetryDelay function.
 * - ReasonedRetryDelayOutput - The return type for the reasonedRetryDelay function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ReasonedRetryDelayInputSchema = z.object({
  attempts: z
    .number()
    .describe(
      'The number of attempts the user has made to answer the question.'
    ),
  question: z.string().describe('The text of the current question.'),
});
export type ReasonedRetryDelayInput = z.infer<typeof ReasonedRetryDelayInputSchema>;

const ReasonedRetryDelayOutputSchema = z.object({
  delay: z
    .number()
    .describe(
      'The delay in milliseconds before prompting the user to try again.'
    ),
  reasoning: z
    .string()
    .describe('The AI reasoning behind the chosen delay.'),
});
export type ReasonedRetryDelayOutput = z.infer<typeof ReasonedRetryDelayOutputSchema>;

export async function reasonedRetryDelay(
  input: ReasonedRetryDelayInput
): Promise<ReasonedRetryDelayOutput> {
  return reasonedRetryDelayFlow(input);
}

const prompt = ai.definePrompt({
  name: 'reasonedRetryDelayPrompt',
  input: {schema: ReasonedRetryDelayInputSchema},
  output: {schema: ReasonedRetryDelayOutputSchema},
  prompt: `You are an AI assistant that determines the appropriate delay before prompting a user to retry a quiz question after an incorrect answer.

  Consider the number of attempts the user has already made and the complexity of the question when determining the delay. Provide a short reasoning for the chosen delay.

  Question: {{{question}}}
  Number of attempts: {{{attempts}}}

  The delay should be in milliseconds.
  `,
});

const reasonedRetryDelayFlow = ai.defineFlow(
  {
    name: 'reasonedRetryDelayFlow',
    inputSchema: ReasonedRetryDelayInputSchema,
    outputSchema: ReasonedRetryDelayOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
