import React, { useState, useRef, useEffect } from 'react';
import { askWanderAI } from '../services/api';
import {
  X,
  Sparkles,
  Send,
  Bot,
  User,
  Compass,
  DollarSign,
  MapPin,
  Utensils,
  ShieldCheck,
  RotateCcw,
} from 'lucide-react';

interface WanderAIChatModalProps {
  onClose: () => void;
  userPreferences: any;
  selectedCurrency: string;
}

interface Message {
  role: 'user' | 'model';
  content: string;
  timestamp: string;
}

export const WanderAIChatModal: React.FC<WanderAIChatModalProps> = ({
  onClose,
  userPreferences,
  selectedCurrency,
}) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'model',
      content: `Hello! I am WANDER AI, your intelligent travel companion across 30 nations.
I can help you budget complete journeys, compare flights vs trains, suggest vegetarian street food, construct day-by-day itineraries, and check visa rules.

What would you like to explore today?`,
      timestamp: 'Just now',
    },
  ]);

  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const samplePrompts = [
    'Plan a 7-day Japan trip under ₹80,000 ($950)',
    'Find cheapest way to Switzerland from my home',
    'Show famous vegetarian food in Thailand',
    'What should I pack for Iceland in December?',
    'Suggest top photography spots in India & Japan',
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSend = async (messageText?: string) => {
    const textToSend = messageText || input;
    if (!textToSend.trim() || isLoading) return;

    const userMsg: Message = {
      role: 'user',
      content: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!messageText) setInput('');
    setIsLoading(true);

    const historyPayload = messages.map((m) => ({
      role: m.role,
      content: m.content,
    }));

    const responseText = await askWanderAI(
      textToSend,
      historyPayload,
      {
        ...userPreferences,
        preferredCurrency: selectedCurrency,
      }
    );

    const botMsg: Message = {
      role: 'model',
      content: responseText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, botMsg]);
    setIsLoading(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSend();
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-fade-in">
      <div className="relative w-full max-w-3xl h-[85vh] bg-slate-900 border border-slate-750 rounded-3xl shadow-2xl overflow-hidden flex flex-col">
        {/* Chat Header */}
        <div className="bg-slate-950 p-4 border-b border-slate-800 flex items-center justify-between z-10">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-teal-400 to-cyan-500 p-0.5 flex items-center justify-center shadow-lg shadow-teal-500/20">
              <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-teal-400" />
              </div>
            </div>
            <div>
              <div className="flex items-center space-x-1.5">
                <h3 className="font-bold text-white text-base font-serif">WANDER AI</h3>
                <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-teal-500/10 text-teal-300 border border-teal-500/30">
                  Gemini 3.8 Flash
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Grounding with verified WanderGuide database & live rates
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() =>
                setMessages([
                  {
                    role: 'model',
                    content: 'Wander AI chat history reset. Where would you like to journey next?',
                    timestamp: 'Just now',
                  },
                ])
              }
              className="p-2 rounded-xl text-slate-400 hover:text-white bg-slate-900 hover:bg-slate-800 transition"
              title="Reset Chat"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-full bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Message Thread */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 bg-slate-950/50">
          {messages.map((msg, index) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={index}
                className={`flex items-start space-x-3 ${isUser ? 'flex-row-reverse space-x-reverse' : ''}`}
              >
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 text-xs font-bold ${
                    isUser
                      ? 'bg-cyan-500 text-slate-950'
                      : 'bg-teal-500/20 text-teal-300 border border-teal-500/40'
                  }`}
                >
                  {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>

                <div
                  className={`max-w-[82%] sm:max-w-[75%] rounded-2xl p-4 text-xs sm:text-sm leading-relaxed ${
                    isUser
                      ? 'bg-cyan-600 text-white rounded-tr-none'
                      : 'bg-slate-900 border border-slate-800 text-slate-200 rounded-tl-none whitespace-pre-wrap'
                  }`}
                >
                  <div className="font-sans">{msg.content}</div>
                  <span
                    className={`block text-[10px] mt-1.5 ${
                      isUser ? 'text-cyan-200 text-right' : 'text-slate-500'
                    }`}
                  >
                    {msg.timestamp}
                  </span>
                </div>
              </div>
            );
          })}

          {isLoading && (
            <div className="flex items-start space-x-3">
              <div className="w-8 h-8 rounded-xl bg-teal-500/20 text-teal-300 border border-teal-500/40 flex items-center justify-center flex-shrink-0">
                <Bot className="w-4 h-4" />
              </div>
              <div className="bg-slate-900 border border-slate-800 rounded-2xl rounded-tl-none p-4 text-xs text-teal-300 flex items-center space-x-2">
                <div className="w-2 h-2 rounded-full bg-teal-400 animate-ping"></div>
                <span>Wander AI is calculating route options & verifying rates...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Quick Suggestion Chips */}
        <div className="bg-slate-950 px-4 py-2 border-t border-slate-800/80 flex items-center space-x-1.5 overflow-x-auto scrollbar-none text-xs">
          <span className="text-[10px] text-slate-500 uppercase font-bold flex-shrink-0 mr-1">
            Try:
          </span>
          {samplePrompts.map((p, idx) => (
            <button
              key={idx}
              onClick={() => handleSend(p)}
              className="px-2.5 py-1 rounded-full bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 whitespace-nowrap flex-shrink-0 transition"
            >
              {p}
            </button>
          ))}
        </div>

        {/* Chat Input Bar */}
        <div className="bg-slate-950 p-4 border-t border-slate-800">
          <div className="flex items-center space-x-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask anything (e.g. Plan 5 days in Switzerland, cheapest trains, safety in Bali)..."
              className="flex-1 px-4 py-2.5 bg-slate-900 text-xs sm:text-sm text-white rounded-xl border border-slate-700 focus:outline-none focus:border-teal-400 transition"
            />
            <button
              onClick={() => handleSend()}
              disabled={!input.trim() || isLoading}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-teal-400 to-cyan-500 hover:from-teal-300 hover:to-cyan-400 text-slate-950 font-bold text-xs flex items-center space-x-1.5 transition disabled:opacity-40"
            >
              <span>Send</span>
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
