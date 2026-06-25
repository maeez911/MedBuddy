import React, { useState, useRef, useEffect } from 'react';
import { Send, User, Bot } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { sendChatToGemini } from '../utils/api';
import { marked } from 'marked';

export default function ConsultAI() {
  const { sessions, activeSessionId, apiKey, updateSessionChatHistory } = useAppContext();
  const session = sessions.find(s => s.id === activeSessionId);
  const [inputVal, setInputVal] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [session?.chatHistory, isTyping]);

  if (!session) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const text = inputVal.trim();
    if (!text) return;

    setInputVal('');
    
    const newHistory = [...session.chatHistory, { html: text, sender: 'user', isMarkdown: false }];
    updateSessionChatHistory(session.id, newHistory);
    setIsTyping(true);

    try {
      const markdownReply = await sendChatToGemini(text, session.rawContext, apiKey);
      const parsedReply = marked.parse(markdownReply);
      updateSessionChatHistory(session.id, [...newHistory, { html: parsedReply, sender: 'bot', isMarkdown: true }]);
    } catch (err) {
      updateSessionChatHistory(session.id, [...newHistory, { html: "Sorry, I encountered an error. Please verify your connection.", sender: 'bot', isMarkdown: false }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto h-[calc(100vh-8rem)] flex flex-col card overflow-hidden">
      <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-white">
        {session.chatHistory.map((msg, idx) => {
          const isUser = msg.sender === 'user';
          return (
            <div key={idx} className={`flex gap-3 max-w-[85%] mb-4 ${isUser ? 'flex-row-reverse self-end ml-auto' : 'flex-row'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${isUser ? 'bg-slate-200' : 'bg-slate-100'}`}>
                {isUser ? <User className="w-4 h-4 text-slate-500" /> : <Bot className="w-4 h-4 text-teal" />}
              </div>
              <div 
                className={`rounded-md p-3 text-sm ${isUser ? 'bg-slate-800 text-white' : 'bg-slate-50 border border-slate-100 text-slate-800'} ${msg.isMarkdown ? 'prose prose-sm max-w-none' : ''}`}
                dangerouslySetInnerHTML={{ __html: msg.html }}
              />
            </div>
          );
        })}
        {isTyping && (
          <div className="flex gap-3 max-w-[85%] flex-row mb-4">
            <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center flex-shrink-0">
              <Bot className="w-4 h-4 text-teal" />
            </div>
            <div className="rounded-md p-3 bg-slate-50 border border-slate-100">
              <div className="spinner w-4 h-4 border-2"></div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 border-t border-slate-100 bg-white">
        <form onSubmit={handleSubmit} className="flex gap-2">
          <input 
            type="text" 
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            className="flex-1 border border-slate-300 rounded-sm px-4 py-2 text-sm focus:outline-none focus:border-teal focus:ring-1 focus:ring-teal text-slate-800"
            placeholder="Ask about cholesterol, diet, or risks..." 
            autoComplete="off" 
          />
          <button 
            type="submit" 
            className="bg-navy hover:bg-navy-light text-white px-4 py-2 rounded-sm transition-colors flex items-center justify-center w-12"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
