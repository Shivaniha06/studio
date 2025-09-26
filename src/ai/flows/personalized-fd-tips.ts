'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating personalized tips for optimizing Fixed Deposit (FD) investments.
 *
 * - generatePersonalizedFdTips - A function that takes FD details and generates personalized investment tips.
 * - PersonalizedFdTipsInput - The input type for the generatePersonalizedFdTips function.
 * - PersonalizedFdTipsOutput - The return type for the generatePersonalizedFdTips function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PersonalizedFdTipsInputSchema = z.object({
  depositAmount: z.number().describe('The amount deposited in the fixed deposit.'),
  interestRate: z.number().describe('The interest rate for the fixed deposit.'),
  tenureMonths: z.number().describe('The tenure of the fixed deposit in months.'),
  compoundingFrequency: z
    .enum(['monthly', 'quarterly', 'annually'])
    .describe('The compounding frequency of the fixed deposit.'),
  maturityAmount: z.number().describe('The calculated maturity amount of the fixed deposit.'),
  interestEarned: z.number().describe('The calculated interest earned from the fixed deposit.'),
  taxLiability: z.number().optional().describe('The estimated tax liability on the interest earned.'),
  netReturn: z.number().optional().describe('The net return after tax, if applicable.'),
});
export type PersonalizedFdTipsInput = z.infer<typeof PersonalizedFdTipsInputSchema>;

const PersonalizedFdTipsOutputSchema = z.object({
  tips: z.array(z.string()).describe('An array of personalized tips for optimizing FD investments.'),
});
export type PersonalizedFdTipsOutput = z.infer<typeof PersonalizedFdTipsOutputSchema>;

export async function generatePersonalizedFdTips(
  input: PersonalizedFdTipsInput
): Promise<PersonalizedFdTipsOutput> {
  return personalizedFdTipsFlow(input);
}

const personalizedFdTipsPrompt = ai.definePrompt({
  name: 'personalizedFdTipsPrompt',
  input: {schema: PersonalizedFdTipsInputSchema},
  output: {schema: PersonalizedFdTipsOutputSchema},
  prompt: `You are an expert financial advisor specializing in fixed deposit (FD) investments.
  Based on the details of the user's FD, provide personalized tips to optimize their investment strategy.
  Consider factors like deposit amount, interest rate, tenure, compounding frequency, and tax liability (if available).
  Provide at least three actionable tips.

  FD Details:
  - Deposit Amount: {{{depositAmount}}}
  - Interest Rate: {{{interestRate}}}%
  - Tenure: {{{tenureMonths}}} months
  - Compounding Frequency: {{{compoundingFrequency}}}
  - Maturity Amount: {{{maturityAmount}}}
  - Interest Earned: {{{interestEarned}}}
  {{#if taxLiability}}
  - Tax Liability: {{{taxLiability}}}
  - Net Return: {{{netReturn}}}
  {{/if}}

  Tips:
  `,
});

const personalizedFdTipsFlow = ai.defineFlow(
  {
    name: 'personalizedFdTipsFlow',
    inputSchema: PersonalizedFdTipsInputSchema,
    outputSchema: PersonalizedFdTipsOutputSchema,
  },
  async input => {
    const {output} = await personalizedFdTipsPrompt(input);
    return output!;
  }
);
