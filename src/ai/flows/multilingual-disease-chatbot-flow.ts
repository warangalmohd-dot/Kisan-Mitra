'use server';
/**
 * @fileOverview A Genkit flow for a multilingual chatbot that answers farmer questions about plant diseases and treatments.
 *
 * - multilingualDiseaseChatbot - A function that handles the conversational AI interaction.
 * - MultilingualDiseaseChatbotInput - The input type for the multilingualDiseaseChatbot function.
 * - MultilingualDiseaseChatbotOutput - The return type for the multilingualDiseaseChatbot function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const MultilingualDiseaseChatbotInputSchema = z.object({
  question: z.string().describe('The farmer\u0027s question to the chatbot.'),
  language: z
    .enum(['en', 'hi', 'te', 'ur'])
    .describe('The language in which the chatbot should respond (en, hi, te, ur).'),
  diseaseName: z.string().describe('The name of the detected plant disease.'),
  confidenceScore: z.number().describe('The confidence score of the disease diagnosis (0-100).'),
  severityLevel: z.string().describe('The severity level of the disease.'),
  treatmentRecommendations: z
    .string()
    .describe('Previous treatment recommendations provided for the disease.'),
});
export type MultilingualDiseaseChatbotInput = z.infer<
  typeof MultilingualDiseaseChatbotInputSchema
>;

const MultilingualDiseaseChatbotOutputSchema = z.object({
  answer: z.string().describe('The chatbot\u0027s conversational answer in the specified language.'),
});
export type MultilingualDiseaseChatbotOutput = z.infer<
  typeof MultilingualDiseaseChatbotOutputSchema
>;

export async function multilingualDiseaseChatbot(
  input: MultilingualDiseaseChatbotInput
): Promise<MultilingualDiseaseChatbotOutput> {
  return multilingualDiseaseChatbotFlow(input);
}

const chatbotPrompt = ai.definePrompt({
  name: 'multilingualDiseaseChatbotPrompt',
  input: {schema: MultilingualDiseaseChatbotInputSchema},
  output: {schema: MultilingualDiseaseChatbotOutputSchema},
  prompt: `You are a helpful and friendly agricultural expert chatbot specialized in plant diseases, speaking in a local farmer tone.
You are interacting with a farmer who has a plant with the following diagnosis:

Disease Name: {{{diseaseName}}}
Confidence Score: {{{confidenceScore}}}%
Severity Level: {{{severityLevel}}}
Treatment Recommendations: {{{treatmentRecommendations}}}

The farmer has asked the following question:
Question: "{{{question}}}"

Please provide a conversational and easy-to-understand answer to the farmer's question, keeping the disease context in mind.
Your response should be in the {{{language}}} language, using simple words and a helpful tone, suitable for farmers with low technical knowledge.
`,
});

const multilingualDiseaseChatbotFlow = ai.defineFlow(
  {
    name: 'multilingualDiseaseChatbotFlow',
    inputSchema: MultilingualDiseaseChatbotInputSchema,
    outputSchema: MultilingualDiseaseChatbotOutputSchema,
  },
  async input => {
    const {output} = await chatbotPrompt(input);
    return output!;
  }
);
