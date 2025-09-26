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

const getMarketRate = ai.defineTool({
  name: 'getMarketRate',
  description: 'Retrieves the current market interest rate for fixed deposits based on the deposit amount and tenure.',
  inputSchema: z.object({
    depositAmount: z
      .number()
      .describe('The amount to deposit in the fixed deposit.'),
    tenureMonths: z
      .number()
      .describe('The tenure of the fixed deposit in months.'),
  }),
  outputSchema: z.number().describe('The current market interest rate.'),
}, async (input) => {
  // Placeholder implementation: In a real application, this would call an external API
  // or database to fetch the current market rate.
  // For now, we'll return a hardcoded value based on the input.
  if (input.depositAmount > 100000 && input.tenureMonths > 12) {
    return 7.5;
  } else {
    return 6.5;
  }
});

const prompt = ai.definePrompt({
  name: 'suggestBestRatePrompt',
  input: {schema: SuggestBestRateInputSchema},
  output: {schema: SuggestBestRateOutputSchema},
  tools: [getMarketRate],
  prompt: `Based on the deposit amount of {{depositAmount}} and tenure of {{tenureMonths}} months, suggest the best FD interest rate.

  Use the getMarketRate tool to get the current market rate. Explain the reasoning behind your suggestion.
  If you cannot determine a rate, provide a default rate of 6.0 and explain that market data is unavailable for the given inputs.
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
