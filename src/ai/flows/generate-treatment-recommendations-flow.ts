'use server';
/**
 * @fileOverview A Genkit flow for generating personalized plant disease treatment recommendations.
 *
 * - generateTreatmentRecommendations - A function that handles the generation of treatment plans.
 * - GenerateTreatmentRecommendationsInput - The input type for the generateTreatmentRecommendations function.
 * - GenerateTreatmentRecommendationsOutput - The return type for the generateTreatmentRecommendations function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateTreatmentRecommendationsInputSchema = z.object({
  diseaseName: z.string().describe('The name of the diagnosed plant disease.'),
  cropType: z.string().describe('The type of crop affected by the disease.'),
  severityLevel: z
    .enum(['low', 'medium', 'high'])
    .describe('The severity level of the plant disease.'),
  localWeatherConditions: z
    .string()
    .describe(
      'Current and recent local weather conditions, e.g., "hot and humid", "dry and cool".'
    ),
  location: z
    .string()
    .describe(
      'The general geographical location of the farmer, e.g., "Andhra Pradesh, India".'
    ),
});
export type GenerateTreatmentRecommendationsInput = z.infer<
  typeof GenerateTreatmentRecommendationsInputSchema
>;

const TreatmentRecommendationSchema = z.object({
  type: z.enum(['organic', 'chemical']).describe('Type of solution (organic or chemical).'),
  solutionName: z.string().describe('Name of the recommended solution or pesticide.'),
  dosage: z.string().describe('Recommended dosage for the solution.'),
  applicationTiming: z
    .string()
    .describe('When and how often to apply the solution (e.g., "every 7 days in the morning").'),
  additionalNotes: z.string().describe('Any additional important notes or precautions.'),
});

const GenerateTreatmentRecommendationsOutputSchema = z.object({
  recommendations: z
    .array(TreatmentRecommendationSchema)
    .describe('A list of personalized treatment recommendations.'),
  generalAdvice: z
    .string()
    .describe(
      'General friendly advice for the farmer in simple, local language and tone.'
    ),
});
export type GenerateTreatmentRecommendationsOutput = z.infer<
  typeof GenerateTreatmentRecommendationsOutputSchema
>;

export async function generateTreatmentRecommendations(
  input: GenerateTreatmentRecommendationsInput
): Promise<GenerateTreatmentRecommendationsOutput> {
  return generateTreatmentRecommendationsFlow(input);
}

const generateTreatmentRecommendationsPrompt = ai.definePrompt({
  name: 'generateTreatmentRecommendationsPrompt',
  input: {schema: GenerateTreatmentRecommendationsInputSchema},
  output: {schema: GenerateTreatmentRecommendationsOutputSchema},
  prompt: `You are an experienced agricultural expert and a friendly advisor to farmers. Your goal is to provide clear, actionable, and personalized treatment recommendations for plant diseases. Speak in a simple, encouraging tone, using language that a local farmer would easily understand.

The farmer's plant has been diagnosed with:
Disease Name: {{{diseaseName}}}
Crop Type: {{{cropType}}}
Severity Level: {{{severityLevel}}}
Local Weather Conditions: {{{localWeatherConditions}}}
Farmer's Location: {{{location}}}

Based on this information, please provide both organic and chemical treatment recommendations. For each recommendation, specify the solution name, dosage, application timing, and any additional important notes. Also, include some overall friendly advice for the farmer.

Ensure your language is simple and direct, like you're talking to a friend. For example: "Your plant has Leaf Blight. Don't worry. Spray neem oil every 5 days."

Example Structure for a recommendation:
- Organic Solution: Neem Oil
  - Dosage: 10ml per liter of water
  - Timing: Apply every 5-7 days in the morning until symptoms subside.
  - Notes: Best applied in cool weather to avoid leaf burn.
- Chemical Solution: Copper Oxychloride
  - Dosage: 2.5 grams per liter of water
  - Timing: Apply once every 10 days, avoiding flowering period.
  - Notes: Wear protective gear.

Provide a comprehensive and easy-to-follow treatment plan.`,
});

const generateTreatmentRecommendationsFlow = ai.defineFlow(
  {
    name: 'generateTreatmentRecommendationsFlow',
    inputSchema: GenerateTreatmentRecommendationsInputSchema,
    outputSchema: GenerateTreatmentRecommendationsOutputSchema,
  },
  async input => {
    const {output} = await generateTreatmentRecommendationsPrompt(input);
    if (!output) {
      throw new Error('Failed to generate treatment recommendations.');
    }
    return output;
  }
);
