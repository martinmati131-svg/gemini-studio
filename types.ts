export enum MessageRole {
  USER = 'user',
  MODEL = 'model',
  ERROR = 'error',
}

export interface Message {
  id: string;
  role: MessageRole;
  content: string;
  image?: string; // base64 data URL
}

export interface ModelConfig {
  systemInstruction: string;
  temperature: number;
  topP: number;
  topK: number;
}

export interface ChatSession {
  messages: Message[];
  config: ModelConfig;
}
