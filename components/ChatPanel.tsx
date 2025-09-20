import React, { useState, useEffect, useRef, useCallback } from 'react';
import { GoogleGenAI, Chat } from '@google/genai';
import type { ModelConfig, Message } from '../types';
import { MessageRole } from '../types';
import { MODEL_NAME } from '../constants';
import PromptInput from './PromptInput';
import MessageDisplay from './MessageDisplay';
import { SparklesIcon } from './Icons';

interface ChatPanelProps {
  config: ModelConfig;
  messages: Message[];
  setMessages: React.Dispatch<React.SetStateAction<Message[]>>;
}

const ChatPanel: React.FC<ChatPanelProps> = ({ config, messages, setMessages }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [chat, setChat] = useState<Chat | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      if (!process.env.API_KEY) {
        throw new Error("API_KEY environment variable not set.");
      }
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      // When config changes (e.g., clearing chat), a new chat instance is created.
      const newChat = ai.chats.create({
        model: MODEL_NAME,
        config: {
          systemInstruction: config.systemInstruction,
          temperature: config.temperature,
          topP: config.topP,
          topK: config.topK,
        },
      });
      setChat(newChat);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'An unknown error occurred during initialization.');
      console.error(e);
    }
  }, [config]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = useCallback(async (prompt: string, image?: {
    base64: string,
    mimeType: string
  }) => {
    if (!chat) {
      setError('Chat is not initialized.');
      return;
    }

    setIsLoading(true);
    setError(null);

    const userMessage: Message = {
      id: self.crypto.randomUUID(),
      role: MessageRole.USER,
      content: prompt,
      image: image?.base64,
    };
    
    const modelMessageId = self.crypto.randomUUID();
    setMessages((prevMessages) => [...prevMessages, userMessage, {
      id: modelMessageId,
      role: MessageRole.MODEL,
      content: '',
    }]);
    
    const parts = [];
    if (image) {
      parts.push({
        inlineData: {
          data: image.base64.split(',')[1],
          mimeType: image.mimeType,
        }
      });
    }
    parts.push({ text: prompt });

    try {
      const stream = await chat.sendMessageStream({ message: parts });
      let fullResponse = '';
      for await (const chunk of stream) {
        const chunkText = chunk.text;
        fullResponse += chunkText;
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === modelMessageId ? { ...msg, content: fullResponse } : msg
          )
        );
      }
    } catch (e) {
      const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
      console.error(e);
      setError(errorMessage);
       setMessages((prev) =>
          prev.map((msg) =>
            msg.id === modelMessageId ? { ...msg, role: MessageRole.ERROR, content: `Error: ${errorMessage}` } : msg
          )
        );
    } finally {
      setIsLoading(false);
    }
  }, [chat, setMessages]);

  return (
    <div className="flex flex-col flex-1 bg-[#1e1f20]">
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {messages.length === 0 && !isLoading ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-400 text-center">
            <SparklesIcon className="w-16 h-16 mb-4 text-gray-500" />
            <h2 className="text-2xl font-semibold text-gray-300">Hello!</h2>
            <p className="max-w-md">Start a conversation by typing your prompt below. You can also adjust the model settings on the right.</p>
          </div>
        ) : (
          messages.map((message) => (
            <MessageDisplay key={message.id} message={message} />
          ))
        )}
        {isLoading && messages[messages.length-1]?.role === MessageRole.MODEL && <div className="animate-pulse w-3 h-5 bg-purple-400 rounded-sm ml-12"></div>}
        <div ref={messagesEndRef} />
      </div>
       {error && (
        <div className="px-6 py-2">
            <div className="bg-red-900/50 border border-red-700 text-red-300 p-3 rounded-lg text-sm">
                <strong>Error:</strong> {error}
            </div>
        </div>
      )}
      <div className="p-4 border-t border-gray-700">
        <PromptInput onSendMessage={handleSendMessage} isLoading={isLoading} />
      </div>
    </div>
  );
};

export default ChatPanel;
