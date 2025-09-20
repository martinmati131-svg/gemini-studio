
import React, { useMemo } from 'react';
import type { Message } from '../types';
import { MessageRole } from '../types';
import { UserIcon, SparklesIcon } from './Icons';

// This is a workaround since we can't import 'marked' with ESM in this environment
declare global {
    interface Window {
        marked: {
            parse(markdown: string): string;
        };
    }
}

interface MessageDisplayProps {
  message: Message;
}

const MessageDisplay: React.FC<MessageDisplayProps> = ({ message }) => {
    const { role, content, image } = message;

    const isUser = role === MessageRole.USER;
    const isModel = role === MessageRole.MODEL;
    const isError = role === MessageRole.ERROR;

    const containerClasses = `flex items-start gap-4 ${isUser ? 'justify-end' : ''}`;
    const bubbleClasses = `max-w-2xl rounded-xl px-4 py-3 ${
        isUser
            ? 'bg-purple-600 text-white order-1'
            : isModel
            ? 'bg-gray-700 text-gray-200'
            : 'bg-red-900/50 border border-red-700 text-red-300'
    }`;
    
    const Icon = isUser ? UserIcon : SparklesIcon;
    const iconContainerClasses = `w-8 h-8 flex-shrink-0 rounded-full flex items-center justify-center ${
        isUser ? 'bg-gray-600 text-gray-300 order-2' : 'bg-gray-800 text-purple-400'
    }`;

    const renderedContent = useMemo(() => {
        if (!isModel || !window.marked) return content;
        try {
            return window.marked.parse(content);
        } catch (e) {
            console.error("Markdown parsing error:", e);
            return content;
        }
    }, [content, isModel]);


    return (
        <div className={containerClasses}>
            {!isUser && (
                 <div className={iconContainerClasses}>
                    <Icon className="w-5 h-5" />
                </div>
            )}
            <div className={bubbleClasses}>
                {image && (
                    <img
                        src={image}
                        alt="User upload"
                        className="rounded-lg mb-2 max-w-xs"
                    />
                )}
                {isModel ? (
                     <div
                        className="prose prose-invert prose-sm max-w-none prose-pre:bg-gray-800 prose-pre:p-3 prose-pre:rounded-md"
                        dangerouslySetInnerHTML={{ __html: renderedContent }}
                    />
                ) : (
                    <p className="whitespace-pre-wrap">{content}</p>
                )}
            </div>
            {isUser && (
                <div className={iconContainerClasses}>
                    <Icon className="w-5 h-5" />
                </div>
            )}
        </div>
    );
};

export default MessageDisplay;
