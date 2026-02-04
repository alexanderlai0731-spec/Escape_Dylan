import React, { useEffect, useRef } from 'react';

interface NarrativeLogProps {
  history: { role: string; text: string }[];
  isTyping: boolean;
}

export const NarrativeLog: React.FC<NarrativeLogProps> = ({ history, isTyping }) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history, isTyping]);

  return (
    <div className="flex-1 overflow-y-auto mb-6 pr-2 space-y-6 min-h-[300px] max-h-[500px] custom-scrollbar font-serif">
      {history.map((msg, index) => {
        const isUser = msg.role === 'user';
        return (
          <div 
            key={index} 
            className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
          >
            <span className="text-[10px] text-[#57534e] mb-1 font-mono uppercase">
              {isUser ? '> Student' : '> The Shadow'}
            </span>
            <div 
              className={`
                max-w-[90%] px-4 py-2 border-l-2
                ${isUser 
                  ? 'border-[#78716c] text-[#a8a29e] italic' 
                  : 'border-[#991b1b] text-[#e7e5e4] leading-relaxed'
                }
              `}
            >
              <p className="text-lg">{msg.text}</p>
            </div>
          </div>
        );
      })}
      
      {isTyping && (
        <div className="flex justify-start items-center gap-2 mt-4 opacity-50">
          <span className="w-1.5 h-1.5 bg-[#991b1b] rounded-full animate-bounce"></span>
          <span className="w-1.5 h-1.5 bg-[#991b1b] rounded-full animate-bounce delay-75"></span>
          <span className="w-1.5 h-1.5 bg-[#991b1b] rounded-full animate-bounce delay-150"></span>
        </div>
      )}
      <div ref={bottomRef} />
    </div>
  );
};