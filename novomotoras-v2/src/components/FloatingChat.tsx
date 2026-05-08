/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Sparkles } from 'lucide-react';
import { cn } from '../lib/utils.ts';
import { useOperationalStore } from '../lib/operational/useOperationalStore.ts';
import { getOperationalMetrics } from '../lib/operational/calculations.ts';

interface ChatMessage {
  id: string;
  sender: 'user' | 'lari';
  text: string;
  time: string;
}

const now = () => new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

function respondLari(input: string, summary: string): string {
  const text = input.toLowerCase();
  if (text.includes('risco')) {
    return `Riscos abertos detectados pelo motor. ${summary}`;
  }
  if (text.includes('inspeç') || text.includes('inspec')) {
    return `Operações de inspeção em curso. ${summary}`;
  }
  if (text.includes('ação') || text.includes('acao') || text.includes('ações') || text.includes('acoes')) {
    return `Ações pendentes na sua fila operacional. ${summary}`;
  }
  if (text.includes('resumo') || text.includes('panorama') || text.includes('status')) {
    return summary;
  }
  return `Posso te ajudar com riscos, inspeções, ações ou um panorama geral. ${summary}`;
}

const FloatingChat: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'lari',
      text: 'Olá! Sou a L.A.R.I — seu copiloto SST. Como posso ajudar hoje?',
      time: now(),
    },
  ]);
  const endRef = useRef<HTMLDivElement>(null);
  const state = useOperationalStore();

  const summary = (() => {
    const m = getOperationalMetrics(state);
    return `Atualmente: ${m.openRisks} riscos abertos (${m.openCriticalRisks} críticos), ${m.pendingActions} ações pendentes e ${m.completedInspections}/${m.totalInspections} inspeções concluídas. Score de maturidade: ${m.maturityScore}%.`;
  })();

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping, open]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: input.trim(),
      time: now(),
    };
    setMessages((p) => [...p, userMsg]);
    setInput('');
    setIsTyping(true);
    setTimeout(() => {
      setMessages((p) => [
        ...p,
        {
          id: (Date.now() + 1).toString(),
          sender: 'lari',
          text: respondLari(userMsg.text, summary),
          time: now(),
        },
      ]);
      setIsTyping(false);
    }, 900);
  };

  return (
    <>
      {/* Floating button */}
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="fixed bottom-6 right-6 z-40 w-14 h-14 rounded-full bg-[#7c3aed] hover:bg-[#6d28d9] text-white flex items-center justify-center shadow-[0_0_20px_rgba(124,58,237,0.4)] transition-all hover:scale-105 print:hidden"
          aria-label="Abrir chat L.A.R.I"
        >
          <MessageSquare className="w-6 h-6" />
          <span className="absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full bg-purple-300 animate-pulse"></span>
        </button>
      )}

      {/* Chat panel */}
      {open && (
        <div className="fixed bottom-6 right-6 z-40 w-[380px] max-w-[calc(100vw-32px)] h-[540px] max-h-[calc(100vh-32px)] flex flex-col bg-[#0a0f1a] border border-white/10 rounded-2xl shadow-2xl overflow-hidden print:hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/5 bg-gradient-to-r from-[#120b29] to-[#0a0514]">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="text-sm font-bold text-white leading-none">L.A.R.I</p>
                <p className="text-[10px] uppercase tracking-widest text-purple-300 mt-1 font-bold">Copiloto SST</p>
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="p-1.5 text-gray-400 hover:text-white hover:bg-white/5 rounded transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
            {messages.map((m) => (
              <div
                key={m.id}
                className={cn('flex flex-col', m.sender === 'user' ? 'items-end' : 'items-start')}
              >
                <div
                  className={cn(
                    'max-w-[85%] px-3.5 py-2.5 rounded-2xl text-sm leading-snug',
                    m.sender === 'user'
                      ? 'bg-[#7c3aed] text-white rounded-br-sm'
                      : 'bg-white/5 text-gray-200 rounded-bl-sm border border-white/5'
                  )}
                >
                  {m.text}
                </div>
                <span className="text-[10px] text-gray-600 mt-1 px-2">{m.time}</span>
              </div>
            ))}
            {isTyping && (
              <div className="flex items-start">
                <div className="bg-white/5 border border-white/5 rounded-2xl rounded-bl-sm px-3.5 py-2.5 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-pulse" />
                  <span
                    className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-pulse"
                    style={{ animationDelay: '120ms' }}
                  />
                  <span
                    className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-pulse"
                    style={{ animationDelay: '240ms' }}
                  />
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          <form
            onSubmit={submit}
            className="p-3 border-t border-white/5 flex items-center gap-2 bg-[#0a0f1a]"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Pergunte sobre riscos, ações, inspeções..."
              className="flex-1 bg-[#03060e] border border-white/10 rounded-lg px-3 py-2 text-sm text-gray-200 focus:outline-none focus:border-purple-500/50 transition-colors"
            />
            <button
              type="submit"
              disabled={!input.trim()}
              className="w-9 h-9 rounded-lg bg-[#7c3aed] hover:bg-[#6d28d9] disabled:opacity-40 disabled:cursor-not-allowed text-white flex items-center justify-center transition-colors"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
};

export default FloatingChat;
