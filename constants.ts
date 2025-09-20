
import { ModelConfig } from './types';

export const APP_TITLE = 'Gemini Studio';
export const MODEL_NAME = 'gemini-2.5-flash';

export const DEFAULT_CONFIG: ModelConfig = {
  systemInstruction: 'You are a helpful and creative assistant. Respond using Markdown for formatting when appropriate.',
  temperature: 0.7,
  topP: 0.95,
  topK: 40,
};
