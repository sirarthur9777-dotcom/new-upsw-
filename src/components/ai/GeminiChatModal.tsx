import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  Send,
  Sparkles,
  Bot,
  User,
  Mic,
  MicOff,
  Radio,
  Cpu,
  RefreshCw,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  Clock,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ChatMessage, ChatToolCall, ChatAction } from '../../types';

interface GeminiChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenLiveVoice: () => void;
}

export const GeminiChatModal: React.FC<GeminiChatModalProps> = ({
  isOpen,
  onClose,
  onOpenLiveVoice,
}) => {
  const {
    getErpStateSnapshot,
    applyChatAction,
  } = useApp();

  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const saved = localStorage.getItem('upsw_gemini_chat_history');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (_) {}
    }
    return [
      {
        id: 'welcome-01',
        role: 'assistant',
        content: `Namaste! I am your **SolarFlow AI Copilot** for Upadhyay Brother Solar Works.

I have direct access to our live ERP database and can answer queries or execute operations for:
- 📊 **Customers & Leads**: Search, customer profiles, proposals & follow-ups
- ☀️ **Solar Projects**: Capacities (kW), site progress, and assigned engineers
- 📅 **Installations**: Site scheduling and technician assignments
- 📦 **Inventory**: Real-time stock levels and low stock warnings
- 💰 **Billing & Dues**: Invoices, pending balances, and recording cash/UPI payments
- 🏛️ **Subsidies & Grid**: PM Surya Ghar Muft Bijli Yojana & PUVVNL net metering
- 🛠️ **Service Tickets**: Troubleshooting, plant maintenance, and inverter faults

How may I assist you today?`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        modelUsed: 'gemini-3.8-flash',
      },
    ];
  });

  const [inputPrompt, setInputPrompt] = useState('');
  const [selectedModel, setSelectedModel] = useState<string>('gemini-3.8-flash');
  const [rolePersona, setRolePersona] = useState<string>('erp_assistant');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [expandedToolCalls, setExpandedToolCalls] = useState<Record<string, boolean>>({});
  const [isListening, setIsListening] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    localStorage.setItem('upsw_gemini_chat_history', JSON.stringify(messages));
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Web Speech API for voice dictation
  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-IN';

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInputPrompt((prev) => (prev ? `${prev} ${transcript}` : transcript));
        setIsListening(false);
      };

      recognition.onerror = () => {
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    }
  }, []);

  const toggleListening = () => {
    if (!recognitionRef.current) {
      setErrorMessage('Speech recognition is not supported in this browser. Type your question or use Live Voice.');
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      try {
        setErrorMessage(null);
        recognitionRef.current.start();
        setIsListening(true);
      } catch (err) {
        console.warn('Mic start warning:', err);
        setIsListening(false);
      }
    }
  };

  const handleSendMessage = async (textToSend?: string) => {
    const query = (textToSend || inputPrompt).trim();
    if (!query || isLoading) return;

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInputPrompt('');
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const erpState = getErpStateSnapshot();

      // Send to server-side Gemini API
      const response = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: updatedMessages.map((m) => ({
            role: m.role,
            content: m.content,
          })),
          model: selectedModel,
          rolePersona,
          erpState,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || data.text || 'Failed to connect to Gemini API');
      }

      // Execute actions returned by tool calling
      if (data.actions && Array.isArray(data.actions)) {
        for (const act of data.actions) {
          await applyChatAction(act);
        }
      }

      const assistantMessage: ChatMessage = {
        id: `assist-${Date.now()}`,
        role: 'assistant',
        content: data.text || 'Action completed successfully.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        toolCalls: data.toolCalls || [],
        actions: data.actions || [],
        modelUsed: data.model || selectedModel,
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err: any) {
      console.warn('Chat request warning:', err?.message);
      setErrorMessage(err.message || 'Error executing request.');
      const errorMessage: ChatMessage = {
        id: `err-${Date.now()}`,
        role: 'assistant',
        content: `⚠️ **Connection Issue**: ${err.message || 'Unable to complete request. Please verify GEMINI_API_KEY or try again.'}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const clearChatHistory = () => {
    localStorage.removeItem('upsw_gemini_chat_history');
    setErrorMessage(null);
    setMessages([
      {
        id: 'welcome-fresh',
        role: 'assistant',
        content: `Chat history cleared. How may I assist you with your solar operations?`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        modelUsed: selectedModel,
      },
    ]);
  };

  const samplePrompts = [
    'Show pending customer payments and dues',
    'Which solar projects are currently running?',
    'What is our current inventory of inverters and solar panels?',
    'Check PM Surya Ghar subsidy application status',
    'Check net metering grid synchronization status',
    'Show pending customer follow-ups and leads',
  ];

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#141824]/55 backdrop-blur-sm p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-[#242C3E] border border-[#20283A]/10 dark:border-white/10 w-full max-w-4xl h-[90vh] max-h-[860px] rounded-2xl shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-[#20283A]/8 dark:border-white/10 bg-[#F3F5F9]/85 dark:bg-[#1A2030]/90 backdrop-blur-md flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#E9EAFE] dark:bg-[#929FFF]/15 text-[#6575D8] dark:text-[#929FFF] flex items-center justify-center border border-[#6575D8]/15 dark:border-[#929FFF]/20">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm sm:text-base font-semibold text-[#20283A] dark:text-[#F2F4FA]">
                  SolarFlow AI Copilot
                </h2>
                <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-md bg-[#E3F3F0] dark:bg-[#70C6B8]/15 text-[#278269] dark:text-[#70C6B8] font-semibold border border-[#55AFA5]/25">
                  <ShieldCheck className="w-3 h-3" />
                  Live ERP
                </span>
              </div>
              <p className="text-[11px] text-[#748096] dark:text-[#A2ABC0]">
                22 ERP Tools Active · Multi-turn Reasoning
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenLiveVoice();
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#6575D8] hover:bg-[#5262C4] dark:bg-[#929FFF] dark:hover:bg-[#AAB4FF] text-white dark:text-[#141824] text-xs font-semibold transition-colors cursor-pointer"
              title="Launch Real-time Voice Assistant"
            >
              <Radio className="w-3.5 h-3.5" />
              <span>Live Voice</span>
            </button>

            <button
              type="button"
              onClick={clearChatHistory}
              className="p-2 text-[#748096] hover:text-[#20283A] dark:text-[#A2ABC0] dark:hover:text-[#F2F4FA] rounded-xl hover:bg-[#E9EDF5] dark:hover:bg-[#262D3F] transition-colors cursor-pointer"
              title="Clear Conversation History"
            >
              <RefreshCw className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-2 text-[#748096] hover:text-[#20283A] dark:text-[#A2ABC0] dark:hover:text-[#F2F4FA] rounded-xl hover:bg-[#E9EDF5] dark:hover:bg-[#262D3F] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Sub-bar */}
        <div className="px-5 py-2.5 bg-[#E9EDF5]/60 dark:bg-[#1A2030]/75 border-b border-[#20283A]/8 dark:border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="text-[#748096] dark:text-[#A2ABC0] font-medium">Role:</span>
            <select
              value={rolePersona}
              onChange={(e) => setRolePersona(e.target.value)}
              className="bg-white dark:bg-[#242C3E] text-[#20283A] dark:text-[#F2F4FA] border border-[#20283A]/10 dark:border-white/10 rounded-lg px-2.5 py-1 text-xs focus:border-[#6575D8] dark:focus:border-[#929FFF] outline-none font-medium"
            >
              <option value="erp_assistant">Operational Copilot (General ERP)</option>
              <option value="project_manager">Site Project Manager (EPC Projects &amp; Tech)</option>
              <option value="finance_officer">Finance &amp; Accounts Officer (Billing &amp; Ledgers)</option>
              <option value="service_technician">Support Engineer (Net Metering &amp; Subsidy)</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[#748096] dark:text-[#A2ABC0] font-medium flex items-center gap-1">
              <Cpu className="w-3.5 h-3.5" />
              Model:
            </span>
            <select
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
              className="bg-white dark:bg-[#242C3E] text-[#20283A] dark:text-[#F2F4FA] border border-[#20283A]/10 dark:border-white/10 rounded-lg px-2.5 py-1 text-xs focus:border-[#6575D8] dark:focus:border-[#929FFF] outline-none font-medium"
            >
              <option value="gemini-3.8-flash">gemini-3.8-flash (Recommended)</option>
              <option value="gemini-3.1-pro-preview">gemini-3.1-pro-preview (Complex Reasoning)</option>
              <option value="gemini-3.1-flash-lite">gemini-3.1-flash-lite (Fast)</option>
            </select>
          </div>
        </div>

        {/* Inline Error Notice */}
        {errorMessage && (
          <div className="px-5 py-2 bg-[#D14D58]/10 border-b border-[#D14D58]/20 text-xs text-[#C43E4A] dark:text-[#F07882] flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{errorMessage}</span>
            </span>
            <button
              type="button"
              onClick={() => setErrorMessage(null)}
              className="text-[11px] font-semibold hover:underline cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Scrollable Message Thread */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 bg-[#F3F5F9]/60 dark:bg-[#141824]/50">
          {messages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={msg.id}
                className={`flex gap-3 max-w-[88%] ${isUser ? 'ml-auto flex-row-reverse' : 'mr-auto'}`}
              >
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 text-xs font-semibold ${
                    isUser
                      ? 'bg-[#6575D8] dark:bg-[#929FFF] text-white dark:text-[#141824]'
                      : 'bg-[#E9EAFE] dark:bg-[#262D3F] text-[#6575D8] dark:text-[#929FFF] border border-[#6575D8]/15 dark:border-white/10'
                  }`}
                >
                  {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>

                <div className="space-y-1.5 max-w-full">
                  <div
                    className={`rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                      isUser
                        ? 'bg-[#6575D8] dark:bg-[#929FFF] text-white dark:text-[#141824]'
                        : 'bg-white dark:bg-[#242C3E] text-[#20283A] dark:text-[#F2F4FA] border border-[#20283A]/10 dark:border-white/10 shadow-xs'
                    }`}
                  >
                    <div className="whitespace-pre-wrap">{msg.content}</div>
                  </div>

                  {msg.toolCalls && msg.toolCalls.length > 0 && (
                    <div className="space-y-1.5 pt-0.5">
                      {msg.toolCalls.map((tool, idx) => {
                        const key = `${msg.id}-tool-${idx}`;
                        const isExpanded = expandedToolCalls[key];
                        return (
                          <div
                            key={key}
                            className="bg-white dark:bg-[#242C3E] border border-[#20283A]/10 dark:border-white/10 rounded-xl p-2.5 text-xs"
                          >
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedToolCalls((prev) => ({
                                  ...prev,
                                  [key]: !prev[key],
                                }))
                              }
                              className="w-full flex items-center justify-between text-left font-mono font-medium text-[#6575D8] dark:text-[#929FFF] cursor-pointer"
                            >
                              <span className="flex items-center gap-1.5">
                                <Zap className="w-3.5 h-3.5" />
                                <span>Tool Call: {tool.name}()</span>
                              </span>
                              {isExpanded ? (
                                <ChevronUp className="w-3.5 h-3.5 text-[#748096] dark:text-[#A2ABC0]" />
                              ) : (
                                <ChevronDown className="w-3.5 h-3.5 text-[#748096] dark:text-[#A2ABC0]" />
                              )}
                            </button>

                            {isExpanded && (
                              <div className="mt-2 pt-2 border-t border-[#20283A]/10 dark:border-white/10 font-mono text-[11px] space-y-1.5 overflow-x-auto text-[#748096] dark:text-[#A2ABC0]">
                                {tool.args && Object.keys(tool.args).length > 0 && (
                                  <div>Args: {JSON.stringify(tool.args)}</div>
                                )}
                                {tool.result && (
                                  <div>
                                    Result:
                                    <pre className="max-h-36 overflow-y-auto bg-[#F3F5F9] dark:bg-[#1A2030] p-2 rounded-lg border border-[#20283A]/10 dark:border-white/10 text-[11px] mt-1">
                                      {JSON.stringify(tool.result, null, 2)}
                                    </pre>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {msg.actions && msg.actions.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {msg.actions.map((act, aIdx) => (
                        <span
                          key={aIdx}
                          className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-md bg-[#E3F3F0] dark:bg-[#70C6B8]/15 text-[#278269] dark:text-[#70C6B8] border border-[#55AFA5]/25 font-medium"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{act.summary}</span>
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center gap-2 text-[10px] text-[#748096] dark:text-[#A2ABC0] px-1">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {msg.timestamp}
                    </span>
                    {msg.modelUsed && (
                      <span className="px-1.5 py-0.5 rounded-md bg-[#E9EDF5] dark:bg-[#262D3F]">
                        {msg.modelUsed}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}

          {isLoading && (
            <div className="flex gap-3 max-w-[85%] mr-auto items-center">
              <div className="w-8 h-8 rounded-xl bg-[#E9EAFE] dark:bg-[#262D3F] text-[#6575D8] dark:text-[#929FFF] border border-[#6575D8]/15 dark:border-white/10 flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4 animate-spin" />
              </div>
              <div className="bg-white dark:bg-[#242C3E] text-[#748096] dark:text-[#A2ABC0] rounded-xl px-4 py-2 text-xs flex items-center gap-2 border border-[#20283A]/10 dark:border-white/10">
                <span className="font-medium">
                  {selectedModel === 'gemini-3.1-pro-preview'
                    ? 'Reasoning & Calling ERP Tools...'
                    : 'Executing Tool Calling & Synthesizing Response...'}
                </span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Suggested Prompts */}
        <div className="px-5 py-2 border-t border-[#20283A]/8 dark:border-white/10 bg-[#F3F5F9]/80 dark:bg-[#1A2030] overflow-x-auto whitespace-nowrap flex items-center gap-2">
          <span className="text-[10px] font-semibold text-[#748096] dark:text-[#A2ABC0] uppercase tracking-wider shrink-0">
            Suggested:
          </span>
          {samplePrompts.map((prompt, i) => (
            <button
              key={i}
              type="button"
              onClick={() => handleSendMessage(prompt)}
              className="text-xs px-2.5 py-1 rounded-lg bg-white dark:bg-[#242C3E] text-[#20283A] dark:text-[#F2F4FA] border border-[#20283A]/10 dark:border-white/10 hover:border-[#6575D8] dark:hover:border-[#929FFF] hover:text-[#6575D8] dark:hover:text-[#929FFF] transition-colors shrink-0 cursor-pointer"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <div className="p-3.5 border-t border-[#20283A]/8 dark:border-white/10 bg-white dark:bg-[#242C3E]">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex items-center gap-2"
          >
            <button
              type="button"
              onClick={toggleListening}
              className={`p-2.5 rounded-xl border transition-colors cursor-pointer ${
                isListening
                  ? 'bg-[#D14D58] text-white border-[#D14D58]'
                  : 'bg-[#F3F5F9] dark:bg-[#1A2030] text-[#748096] dark:text-[#A2ABC0] border-[#20283A]/10 dark:border-white/10 hover:text-[#6575D8] dark:hover:text-[#929FFF]'
              }`}
              title={isListening ? 'Listening... click to stop' : 'Dictate prompt'}
            >
              {isListening ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
            </button>

            <input
              type="text"
              value={inputPrompt}
              onChange={(e) => setInputPrompt(e.target.value)}
              placeholder={
                isListening
                  ? 'Listening to speech...'
                  : 'Ask about solar projects, record payments, check stock...'
              }
              className="flex-1 bg-[#F3F5F9] dark:bg-[#1A2030] text-[#20283A] dark:text-[#F2F4FA] placeholder-[#748096] dark:placeholder-[#A2ABC0] px-3.5 py-2.5 rounded-xl border border-[#20283A]/10 dark:border-white/10 text-sm focus:outline-none focus:border-[#6575D8] dark:focus:border-[#929FFF]"
            />

            <button
              type="submit"
              disabled={isLoading || !inputPrompt.trim()}
              className="px-4 py-2.5 rounded-xl bg-[#6575D8] hover:bg-[#5262C4] dark:bg-[#929FFF] dark:hover:bg-[#AAB4FF] disabled:opacity-50 text-white dark:text-[#141824] font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <span>Send</span>
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
