
'use server';

import { generatePersonalizedFdTips, PersonalizedFdTipsInput } from '@/ai/flows/personalized-fd-tips';
import { suggestBestRate, SuggestBestRateInput } from '@/ai/flows/rate-suggestion-tool';
import { z } from 'zod';

const suggestRateSchema = z.object({
  depositAmount: z.number(),
  tenureMonths: z.number(),
});

const generateTipsSchema = z.object({
  depositAmount: z.number(),
  interestRate: z.number(),
  tenureMonths: z.number(),
  compoundingFrequency: z.enum(['monthly', 'quarterly', 'annually']),
  maturityAmount: z.number(),
  interestEarned: z.number(),
  taxLiability: z.number().optional(),
  netReturn: z.number().optional(),
});


export async function suggestRateAction(input: SuggestBestRateInput) {
  const parsedInput = suggestRateSchema.safeParse(input);
  if (!parsedInput.success) {
    return { success: false, error: 'Invalid input.' };
  }

  try {
    const result = await suggestBestRate(parsedInput.data);
    return { success: true, data: result };
  } catch (error) {
    console.error('Error in suggestRateAction:', error);
    return { success: false, error: 'Failed to get rate suggestion due to a server error.' };
  }
}

export async function generateTipsAction(input: PersonalizedFdTipsInput) {
    const parsedInput = generateTipsSchema.safeParse(input);
    if (!parsedInput.success) {
        return { success: false, error: 'Invalid input for generating tips.' };
    }

  try {
    const result = await generatePersonalizedFdTips(parsedInput.data);
    return { success: true, data: result };
  } catch (error) {
    console.error('Error in generateTipsAction:', error);
    return { success: false, error: 'Failed to generate tips due to a server error.' };
  }
}
