import React, { useState, useRef, useEffect } from 'react';
import { PaperAirplaneIcon, PaperClipIcon, XMarkIcon, MicrophoneIcon } from './Icons';

interface PromptInputProps {
  onSendMessage: (prompt: string, image?: { base64: string; mimeType: string }) => void;
  isLoading: boolean;
}

// Add SpeechRecognition types to the window object
declare global {
  interface Window {
    SpeechRecognition: typeof SpeechRecognition;
    webkitSpeechRecognition: typeof SpeechRecognition;
  }
}

const PromptInput: React.FC<PromptInputProps> = ({ onSendMessage, isLoading }) => {
  const [prompt, setPrompt] = useState('');
  const [image, setImage] = useState<{ base64: string; mimeType: string; name: string } | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
        textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [prompt]);

  // Cleanup recognition on component unmount
  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage({
          base64: reader.result as string,
          mimeType: file.type,
          name: file.name
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSend = () => {
    if ((prompt.trim() || image) && !isLoading) {
      onSendMessage(prompt, image ?? undefined);
      setPrompt('');
      setImage(null);
      if(fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };
  
  const handleToggleRecording = () => {
    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Your browser does not support the Web Speech API. Please try Chrome or Safari.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      setIsRecording(true);
    };

    recognition.onend = () => {
      setIsRecording(false);
    };
    
    recognition.onerror = (event) => {
      console.error("Speech recognition error:", event.error);
      setIsRecording(false);
    };

    let finalTranscript = '';
    recognition.onresult = (event) => {
      let interimTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        } else {
          interimTranscript += event.results[i][0].transcript;
        }
      }
      setPrompt(finalTranscript + interimTranscript);
    };

    recognition.start();
  };


  return (
    <div className="bg-gray-800 border border-gray-600 rounded-xl p-2 flex flex-col">
      {image && (
        <div className="p-2 mb-2">
            <div className="bg-gray-700/50 rounded-lg p-2 flex items-center justify-between">
                <span className="text-sm text-gray-300 truncate">{image.name}</span>
                <button onClick={() => {setImage(null); if(fileInputRef.current) fileInputRef.current.value = '';}} className="p-1 rounded-full hover:bg-gray-600">
                    <XMarkIcon className="w-4 h-4 text-gray-400"/>
                </button>
            </div>
        </div>
      )}
      <div className="flex items-start">
        <button
          onClick={() => fileInputRef.current?.click()}
          className="p-2 text-gray-400 hover:text-gray-200 rounded-full hover:bg-gray-700 transition-colors"
          aria-label="Attach file"
        >
          <PaperClipIcon className="w-6 h-6" />
        </button>
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          className="hidden"
          accept="image/*"
        />
        <textarea
          ref={textareaRef}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Enter a prompt here..."
          className="flex-1 bg-transparent resize-none outline-none text-gray-200 mx-2 placeholder-gray-500 max-h-48"
          rows={1}
          disabled={isLoading}
        />
        <button
          onClick={handleToggleRecording}
          className={`p-2 rounded-full transition-colors ${
            isRecording ? 'text-red-500 animate-pulse' : 'text-gray-400 hover:text-gray-200 hover:bg-gray-700'
          }`}
          aria-label={isRecording ? 'Stop recording' : 'Start recording'}
        >
          <MicrophoneIcon className="w-6 h-6" />
        </button>
        <button
          onClick={handleSend}
          disabled={isLoading || (!prompt.trim() && !image)}
          className="p-2 rounded-full transition-colors disabled:opacity-50 disabled:cursor-not-allowed enabled:hover:bg-purple-500 enabled:bg-purple-600 ml-1"
          aria-label="Send prompt"
        >
          <PaperAirplaneIcon className="w-6 h-6 text-white" />
        </button>
      </div>
    </div>
  );
};

export default PromptInput;