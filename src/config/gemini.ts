import { GoogleGenerativeAI } from '@google/generative-ai';

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY || 'your-gemini-api-key-here');

// The generative model to use - using stable model name
export const geminiModel = genAI.getGenerativeModel({ model: 'gemini-pro' });