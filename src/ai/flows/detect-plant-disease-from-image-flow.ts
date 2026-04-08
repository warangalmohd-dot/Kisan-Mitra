
'use server';
/**
 * @fileOverview A Genkit flow for detecting plant species and diseases from an image.
 *
 * - detectPlantDiseaseFromImage - A function that handles the plant and disease detection process.
 * - DetectPlantDiseaseFromImageInput - The input type for the detectPlantDiseaseFromImage function.
 * - DetectPlantDiseaseFromImageOutput - The return type for the detectPlantDiseaseFromImage function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const DetectPlantDiseaseFromImageInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of a plant leaf, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  language: z
    .enum(['en', 'hi', 'te'])
    .optional()
    .describe('The language in which the translated names should be provided.'),
});
export type DetectPlantDiseaseFromImageInput = z.infer<
  typeof DetectPlantDiseaseFromImageInputSchema
>;

const DetectPlantDiseaseFromImageOutputSchema = z.object({
  plantName: z.string().describe("The common name of the plant in English, e.g., 'Tomato'."),
  translatedPlantName: z.string().optional().describe('The name of the plant translated into the requested language.'),
  diseaseName: z.string().describe("The name of the detected plant disease in English, e.g., 'Leaf Blight'."),
  translatedDiseaseName: z.string().optional().describe('The name of the detected plant disease translated into the requested language.'),
  confidenceScore:
    z.number().min(0).max(1).describe("A confidence score (0-1) indicating the model's certainty about the diagnosis."),
  severityLevel:
    z.enum(['low', 'medium', 'high', 'severe']).describe("The severity level of the disease. Can be 'low', 'medium', 'high', or 'severe'."),
});
export type DetectPlantDiseaseFromImageOutput = z.infer<
  typeof DetectPlantDiseaseFromImageOutputSchema
>;

export async function detectPlantDiseaseFromImage(
  input: DetectPlantDiseaseFromImageInput
): Promise<DetectPlantDiseaseFromImageOutput> {
  return detectPlantDiseaseFromImageFlow(input);
}

const detectPlantDiseaseFromImagePrompt = ai.definePrompt({
  name: 'detectPlantDiseaseFromImagePrompt',
  input: { schema: DetectPlantDiseaseFromImageInputSchema },
  output: { schema: DetectPlantDiseaseFromImageOutputSchema },
  prompt: `You are an expert plant pathologist and botanist. Your task is to analyze the provided plant leaf image.

1. Identify the species of the plant (e.g., Tomato, Wheat, Potato).
2. Identify any diseases present on the leaf.

Provide the plant name and disease name in English. 
Also, if a language is provided (current language: {{{language}}}), provide the translated names for both the plant and the disease in that language.

Provide a confidence score (between 0 and 1) for your diagnosis, and the severity level of the disease. Respond only with a JSON object conforming to the output schema.

Photo of plant leaf: {{media url=photoDataUri}}`,
});

const detectPlantDiseaseFromImageFlow = ai.defineFlow(
  {
    name: 'detectPlantDiseaseFromImageFlow',
    inputSchema: DetectPlantDiseaseFromImageInputSchema,
    outputSchema: DetectPlantDiseaseFromImageOutputSchema,
  },
  async (input) => {
    try {
      const { output } = await detectPlantDiseaseFromImagePrompt(input);
      if (!output) {
        throw new Error('No output received from the AI model.');
      }
      return output;
    } catch (error: any) {
      console.error('Detection Flow Error:', error);
      throw error; // Rethrow to be caught by client-side UI
    }
  }
);
