import React, { useState, useEffect } from 'react';
import type { ModelConfig, Message, ChatSession } from './types';
import { DEFAULT_CONFIG, APP_TITLE } from './constants';
import ChatPanel from './components/ChatPanel';
import ConfigPanel from './components/ConfigPanel';
import { SparklesIcon, TrashIcon } from './components/Icons';

const LOCAL_STORAGE_KEY = 'gemini-studio-clone-session';

const App: React.FC = () => {
  const [config, setConfig] = useState<ModelConfig>(DEFAULT_CONFIG);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isInitialized, setIsInitialized] = useState(false);

  // Load session from localStorage on initial mount
  useEffect(() => {
    try {
      const savedSession = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (savedSession) {
        const { messages: savedMessages, config: savedConfig } = JSON.parse(savedSession) as ChatSession;
        if (savedMessages && savedConfig) {
            setMessages(savedMessages);
            setConfig(savedConfig);
        }
      }
    } catch (error) {
      console.error("Failed to load chat session from localStorage", error);
    }
    setIsInitialized(true);
  }, []);

  // Save session to localStorage whenever messages or config change
  useEffect(() => {
    if (isInitialized) {
      try {
        const session: ChatSession = { messages, config };
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(session));
      } catch (error) {
        console.error("Failed to save chat session to localStorage", error);
      }
    }
  }, [messages, config, isInitialized]);

  const handleClearChat = () => {
    setMessages([]);
    setConfig(DEFAULT_CONFIG);
    // The localStorage will be cleared by the useEffect above
  };

  return (
    <div className="flex h-screen bg-[#131314] text-gray-200 font-sans">
      <div className="flex flex-1 flex-col">
        <header className="flex items-center justify-between p-4 border-b border-gray-700">
           <div className="flex items-center gap-2">
            <SparklesIcon className="w-6 h-6 text-purple-400" />
            <h1 className="text-xl font-semibold text-gray-100">{APP_TITLE}</h1>
           </div>
           <button 
             onClick={handleClearChat} 
             className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-300 bg-gray-800 rounded-md hover:bg-gray-700 transition-colors"
             aria-label="Clear chat history"
           >
            <TrashIcon className="w-4 h-4" />
            Clear Chat
           </button>
        </header>
        <main className="flex flex-1 overflow-hidden">
          <ChatPanel 
            config={config} 
            messages={messages}
            setMessages={setMessages}
          />
          <ConfigPanel config={config} setConfig={setConfig} />
        </main>
      </div>
    </div>
  );
};

export default App;
