# **App Name**: CropPulse AI

## Core Features:

- Image Capture & Upload: Enables users to capture new photos with their device camera or select existing leaf images for analysis, with automatic preprocessing.
- AI-Powered Disease Diagnosis: Leverages Google Vision API or a trained TensorFlow/Keras model as an AI tool to detect plant diseases from images, providing disease name, confidence score, and severity level.
- Intelligent Treatment Recommendations: Offers precise, localized advice on organic and chemical treatments, including dosage and application timing, tailored to the detected disease. This acts as an AI-powered advisory tool.
- Multilingual Conversational AI (Gemini): Integrates a Google Gemini-powered chatbot for farmers to ask questions via text or voice input ('What disease is this?', 'How to cure it?') in local languages, receiving relevant, helpful answers as an AI tool.
- Multilingual Voice Guidance: Delivers all diagnostic results, treatment recommendations, and chatbot responses audibly in local languages (Telugu, Hindi, Urdu, English) using Google Text-to-Speech API for easy comprehension via a '🔊 Listen to Advice' button.
- Diagnosis History Tracker: Stores a record of past plant diagnoses and suggested treatments in Firebase Firestore, allowing farmers to track progress over time.
- Simplified Mobile UI: Features an intuitive, mobile-first design with large, icon-driven buttons and minimal text, optimized for accessibility on low-end phones and unreliable network conditions.

## Style Guidelines:

- Color concept: 'Plant Health and Growth'. A light color scheme emphasizes clarity and optimism. The primary color is a balanced, healthy green (#50B82E), signifying life and agricultural prosperity. The background color is a soft, desaturated green (#E7F4E8), providing a calm and easy-on-the-eyes canvas. The accent color is a vibrant lime green (#89DC44), analogous to the primary hue, drawing attention to calls-to-action and new growth.
- Body and headline font: 'Inter', a grotesque-style sans-serif. Chosen for its modern, neutral, and highly readable characteristics, which is crucial for delivering clear information to farmers with varying technical literacy. 'Inter' also performs well across different languages and on low-resolution screens.
- Prominent, clear, and intuitive icons will be used for all primary actions and information, reducing reliance on text to make the app accessible across language barriers and for users with low literacy. Icons will be easily distinguishable and support 'big buttons' design.
- An ultra-simple, mobile-first layout with minimal clutter. Core functionality will be immediately visible with large, thumb-friendly buttons and generous spacing to prevent mis-taps. A clear hierarchical structure will guide users effortlessly through the disease detection and advice process.
- Subtle, non-distracting animations will provide positive feedback to users, such as when an image is successfully uploaded, a diagnosis is in progress, or a new piece of advice is displayed. These animations will be minimal to conserve data and battery life on low-end devices.