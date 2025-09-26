'use server';

/**
 * @fileOverview This file implements the RateSuggestionTool flow, which suggests the best FD interest rate based on deposit amount and tenure.
 *
 * - suggestBestRate - A function that suggests the best FD interest rate.
 * - SuggestBestRateInput - The input type for the suggestBestRate function.
 * - SuggestBestRateOutput - The return type for the suggestBestRate function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestBestRateInputSchema = z.object({
  depositAmount: z
    .number()
    .describe('The amount to deposit in the fixed deposit.'),
  tenureMonths: z
    .number()
    .describe('The tenure of the fixed deposit in months.'),
});
export type SuggestBestRateInput = z.infer<typeof SuggestBestRateInputSchema>;

const SuggestBestRateOutputSchema = z.object({
  suggestedRate: z
    .number()
    .describe('The suggested best interest rate for the FD.'),
  reasoning: z
    .string()
    .describe('The reasoning behind the suggested interest rate.'),
});
export type SuggestBestRateOutput = z.infer<typeof SuggestBestRateOutputSchema>;

export async function suggestBestRate(input: SuggestBestRateInput): Promise<SuggestBestRateOutput> {
  return suggestBestRateFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestBestRatePrompt',
  input: {schema: SuggestBestRateInputSchema},
  output: {schema: SuggestBestRateOutputSchema},
  prompt: `You are a financial advisor. Based on the deposit amount of {{depositAmount}} and tenure of {{tenureMonths}} months, suggest a competitive FD interest rate.
  
  Provide a suggested rate and a brief reasoning. For example, higher amounts and longer tenures might get better rates.
  A reasonable rate is generally between 6% and 8%.
  `,
});

const suggestBestRateFlow = ai.defineFlow(
  {
    name: 'suggestBestRateFlow',
    inputSchema: SuggestBestRateInputSchema,
    outputSchema: SuggestBestRateOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
