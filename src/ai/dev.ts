
import { config } from 'dotenv';
config();

import '@/ai/flows/detect-plant-disease-from-image-flow.ts';
import '@/ai/flows/multilingual-disease-chatbot-flow.ts';
import '@/ai/flows/generate-treatment-recommendations-flow.ts';
import '@/ai/flows/text-to-speech-flow.ts';
