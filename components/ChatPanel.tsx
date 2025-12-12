import React, { useState, useRef, useEffect } from 'react';
import { GeminiService } from '../services/geminiService';
import { ChatMessage } from '../types';
import { Send, Bot, User, Sparkles, X, Key, Info, LayoutDashboard, Globe, BrainCircuit } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface ChatPanelProps {
  isOpen: boolean;
  onClose: () => void;
  contextTicker?: string;
  onNavigateHome: () => void;
}

const gemini = new GeminiService();

const ChatPanel: React.FC<ChatPanelProps> = ({ isOpen, onClose, contextTicker, onNavigateHome }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'model',
      text: "**Live Market Engine Ready.**\n\nI scan the web for real-time prices, news, and sentiment. Toggle **Deep Think** for complex investment research.",
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [apiKey, setApiKey] = useState('');
  const [hasKey, setHasKey] = useState(gemini.hasKey());
  const [isThinkingMode, setIsThinkingMode] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSetKey = () => {
    if (apiKey.trim()) {
        gemini.setApiKey(apiKey);
        setHasKey(true);
    }
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: input,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      // Inject context if available
      let prompt = userMsg.text;
      if (contextTicker && !prompt.toUpperCase().includes(contextTicker)) {
          prompt += ` (Context: I am looking at ${contextTicker} on my dashboard, please tell me the real-world latest details about it.)`;
      }

      // Pass the thinking mode state to the service
      const stream = gemini.sendMessageStream(prompt, isThinkingMode);
      
      const botMsgId = (Date.now() + 1).toString();
      setMessages(prev => [...prev, {
        id: botMsgId,
        role: 'model',
        text: '',
        timestamp: new Date(),
        isStreaming: true
      }]);

      let fullText = '';
      for await (const chunk of stream) {
        fullText += chunk;
        setMessages(prev => prev.map(m => 
            m.id === botMsgId ? { ...m, text: fullText } : m
        ));
      }
      
      setMessages(prev => prev.map(m => 
        m.id === botMsgId ? { ...m, isStreaming: false } : m
      ));

    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: 'model',
        text: "Sorry, I encountered an error. Please check your API Key or try again.",
        timestamp: new Date()
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={`fixed inset-y-0 left-0 w-80 lg:w-96 bg-gray-950 border-r border-gray-800 shadow-2xl flex flex-col z-50 transform transition-transform duration-300 ${isOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}>
      {/* Header */}
      <div className="h-auto py-3 border-b border-gray-800 flex flex-col gap-3 px-4 bg-gray-900 shrink-0">
        <div className="flex items-center justify-between w-full">
            <div className="flex flex-col">
                <div className="flex items-center gap-2 text-emerald-400 font-bold text-lg">
                    <Sparkles size={20} />
                    <h2>Gemini Analyst</h2>
                </div>
                <div className="flex items-center gap-1 text-[10px] text-emerald-500/80 font-medium">
                    <Globe size={10} />
                    <span>LIVE WEB ACCESS</span>
                </div>
            </div>
            <div className="flex items-center gap-2">
                <button 
                    onClick={onNavigateHome} 
                    title="Go to Dashboard"
                    className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors"
                >
                    <LayoutDashboard size={20} />
                </button>
                <button onClick={onClose} className="lg:hidden text-gray-500 hover:text-white">
                    <X size={24} />
                </button>
            </div>
        </div>

        {/* Model Toggle */}
        <button 
            onClick={() => setIsThinkingMode(!isThinkingMode)}
            className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium border transition-all ${
                isThinkingMode 
                ? 'bg-indigo-500/10 border-indigo-500/50 text-indigo-300' 
                : 'bg-gray-800 border-gray-700 text-gray-400 hover:bg-gray-750'
            }`}
        >
            <div className="flex items-center gap-2">
                <BrainCircuit size={14} className={isThinkingMode ? "text-indigo-400 animate-pulse" : ""} />
                <span>Deep Think Mode</span>
            </div>
            <div className={`w-8 h-4 rounded-full relative transition-colors ${isThinkingMode ? 'bg-indigo-500' : 'bg-gray-700'}`}>
                <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full transition-all ${isThinkingMode ? 'left-4.5' : 'left-0.5'}`} style={{ left: isThinkingMode ? '18px' : '2px' }}></div>
            </div>
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {!hasKey && (
             <div className="bg-gray-800 p-4 rounded-lg border border-gray-700">
                <div className="flex items-center gap-2 text-yellow-500 mb-2 font-semibold">
                    <Key size={18} /> API Key Required
                </div>
                <p className="text-sm text-gray-400 mb-3">
                    To use the Gemini Agentic features, please enter your Google AI Studio API Key.
                </p>
                <div className="flex gap-2">
                    <input 
                        type="password" 
                        value={apiKey}
                        onChange={(e) => setApiKey(e.target.value)}
                        placeholder="Paste API Key here..."
                        className="flex-1 bg-gray-900 border border-gray-700 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
                    />
                    <button 
                        onClick={handleSetKey}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-2 rounded text-sm font-medium"
                    >
                        Save
                    </button>
                </div>
                <p className="text-xs text-gray-500 mt-2">
                    Key is stored locally in your browser.
                </p>
             </div>
        )}

        {messages.map((msg) => (
          <div key={msg.id} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                msg.role === 'model' 
                ? (isThinkingMode && msg.id !== 'welcome' ? 'bg-indigo-500/20 text-indigo-400' : 'bg-emerald-600/20 text-emerald-400') 
                : 'bg-gray-700 text-gray-300'
            }`}>
                {msg.role === 'model' ? <Bot size={18} /> : <User size={18} />}
            </div>
            <div className={`max-w-[90%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                msg.role === 'user' 
                ? 'bg-gray-800 text-white rounded-tr-none' 
                : 'bg-gray-900/50 text-gray-300 border border-gray-800 rounded-tl-none'
            }`}>
               {msg.role === 'model' ? (
                   <div className="prose prose-invert prose-sm">
                       <ReactMarkdown>{msg.text}</ReactMarkdown>
                   </div>
               ) : (
                   msg.text
               )}
               {msg.isStreaming && <span className={`inline-block w-2 h-2 ml-1 rounded-full animate-bounce ${isThinkingMode ? 'bg-indigo-400' : 'bg-emerald-400'}`}></span>}
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 border-t border-gray-800 bg-gray-900 shrink-0">
        <div className="relative">
            <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                disabled={!hasKey || isLoading}
                placeholder={isThinkingMode ? "Ask complex questions (e.g. 'Best clean energy stock?')..." : "Search markets..."}
                className={`w-full bg-gray-800 border rounded-xl pl-4 pr-12 py-3 text-sm text-white focus:outline-none disabled:opacity-50 transition-colors ${
                    isThinkingMode ? 'border-indigo-900/50 focus:border-indigo-500' : 'border-gray-700 focus:border-emerald-500'
                }`}
            />
            <button 
                onClick={handleSend}
                disabled={!hasKey || isLoading}
                className={`absolute right-2 top-1/2 -translate-y-1/2 p-2 disabled:text-gray-600 transition-colors ${
                    isThinkingMode ? 'text-indigo-400 hover:text-indigo-300' : 'text-emerald-400 hover:text-emerald-300'
                }`}
            >
                <Send size={18} />
            </button>
        </div>
        <div className="mt-2 flex justify-center text-xs text-gray-600">
            {isThinkingMode ? (
                <div className="flex items-center gap-1 text-indigo-400/80">
                    <BrainCircuit size={12} />
                    <span>Deep Thinking Mode Active</span>
                </div>
            ) : (
                <div className="flex items-center gap-1">
                    <Info size={12} className="mr-1" />
                    <span>AI uses Google Search for real-time info.</span>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default ChatPanel;