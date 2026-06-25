import React, { useState, useRef, useEffect } from 'react';
import { Send } from 'lucide-react';
import { useAppContext } from '../../context/AppContext';
import { sendChatToGemini } from '../../utils/api';
import { marked } from 'marked';

export default function ChatBlock() {
  const { sessions, activeSessionId, apiKey, updateSessionChatHistory } = useAppContext();
  const session = sessions.find(s => s.id === activeSessionId);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [session?.chatHistory, typing]);

  if (!session) {
    return (
      <div className="flex items-center justify-center h-64 text-white/30 text-sm">
        Upload a report to start consulting
      </div>
    );
  }

  const submit = async (e) => {
    e.preventDefault();
    const text = input.trim();
    if (!text) return;
    setInput('');
    const next = [...session.chatHistory, { html: text, sender: 'user', isMarkdown: false }];
    updateSessionChatHistory(session.id, next);
    setTyping(true);
    try {
      const reply = await sendChatToGemini(text, session.rawContext, apiKey);
      updateSessionChatHistory(session.id, [...next, { html: marked.parse(reply), sender: 'bot', isMarkdown: true }]);
    } catch {
      updateSessionChatHistory(session.id, [...next, { html: 'An error occurred, please try again.', sender: 'bot', isMarkdown: false }]);
    } finally {
      setTyping(false);
    }
  };

  return (
    <div className="flex flex-col h-full" style={{ minHeight: 0 }}>
      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-5 space-y-4" style={{ minHeight: 0 }}>
        {session.chatHistory.map((msg, i) => {
          const isUser = msg.sender === 'user';
          return (
            <div key={i} className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[78%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  isUser
                    ? 'bg-white/10 text-white/90'
                    : 'bg-white/5 text-white/65 border border-white/8'
                } ${msg.isMarkdown ? 'prose prose-invert prose-sm max-w-none' : ''}`}
                dangerouslySetInnerHTML={{ __html: msg.html }}
              />
            </div>
          );
        })}
        {typing && (
          <div className="flex justify-start">
            <div className="bg-white/5 border border-white/8 rounded-2xl px-4 py-3 flex gap-1">
              {[0, 0.15, 0.3].map((d, i) => (
                <div
                  key={i}
                  className="w-1.5 h-1.5 rounded-full bg-white/40 animate-bounce"
                  style={{ animationDelay: `${d}s`, animationDuration: '0.9s' }}
                />
              ))}
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* Input */}
      <div className="p-4 border-t border-white/8 flex-shrink-0">
        <form onSubmit={submit} className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder="Ask about your results…"
            className="flex-1 bg-white/5 border border-white/10 rounded-full px-5 py-2.5 text-sm text-white/80 placeholder-white/25 outline-none focus:border-white/25 transition-colors"
            autoComplete="off"
          />
          <button
            type="submit"
            className="w-10 h-10 rounded-full bg-white/8 hover:bg-white/15 flex items-center justify-center text-white/60 hover:text-white transition-colors flex-shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
