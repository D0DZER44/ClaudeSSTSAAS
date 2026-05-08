/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useOperationalStore } from '../lib/operational/useOperationalStore.ts';
import {
  CheckCircle2, Clock, User, ShieldCheck, AlertCircle,
  FileText, Camera, Check, Plus, X,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils.ts';

const priorityColor: Record<string, string> = {
  Baixa: 'text-green-400',
  Média: 'text-blue-400',
  Alta: 'text-orange-400',
  Crítica: 'text-red-500',
};

const statusBadge: Record<string, string> = {
  Concluída: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  Pendente: 'bg-orange-500/10 text-orange-400 border-orange-500/20',
  'Em andamento': 'bg-purple-500/10 text-purple-400 border-purple-500/20',
  Vencida: 'bg-red-500/10 text-red-400 border-red-500/20',
};

const AcoesPage: React.FC = () => {
  const { actions, addEvidence, completeAction } = useOperationalStore();
  const [evidenceModal, setEvidenceModal] = useState<string | null>(null);
  const [evidenceType, setEvidenceType] = useState('URL');
  const [evidenceText, setEvidenceText] = useState('');
  const [errorIds, setErrorIds] = useState<Record<string, string>>({});

  const handleAddEvidence = (e: React.FormEvent) => {
    e.preventDefault();
    if (!evidenceText.trim() || !evidenceModal) return;
    addEvidence(evidenceModal, { tipo: evidenceType, descricao: evidenceText });
    setEvidenceModal(null);
    setEvidenceText('');
    setErrorIds(prev => ({ ...prev, [evidenceModal]: '' }));
  };

  const handleComplete = (actionId: string, evidencesCount: number) => {
    if (evidencesCount === 0) {
      setErrorIds(prev => ({ ...prev, [actionId]: 'Para concluir, anexe uma evidência.' }));
      return;
    }
    try {
      completeAction(actionId);
      setErrorIds(prev => ({ ...prev, [actionId]: '' }));
    } catch (e: any) {
      setErrorIds(prev => ({ ...prev, [actionId]: e.message }));
    }
  };

  return (
    <div className="flex flex-col h-full w-full bg-[#03060e] text-gray-300">
      <header className="flex items-center justify-between px-6 py-5 border-b border-white/5 shrink-0 bg-[#03060e]/80 backdrop-blur-md sticky top-0 z-30">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">Plano de Ação</h1>
          <p className="text-sm text-gray-400 mt-1">Controle e execução de ações mitigadoras.</p>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
        <div className="bg-[#0a0f1a] border border-white/10 rounded-xl divide-y divide-white/5 overflow-hidden">
          {actions.length > 0 ? actions.map(action => (
            <motion.div
              key={action.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="p-6 flex flex-col lg:flex-row lg:items-start gap-6 hover:bg-white/[0.02] transition-colors"
            >
              <div className="flex-1 space-y-3 min-w-0">
                <div className="flex items-center gap-3 flex-wrap">
                  <ShieldCheck className={cn('w-5 h-5 shrink-0', priorityColor[action.prioridade] || priorityColor['Média'])} />
                  <h3 className="text-base font-semibold text-gray-100">{action.titulo}</h3>
                  <span className={cn(
                    'text-[9px] px-2 py-0.5 rounded font-bold uppercase tracking-widest border',
                    statusBadge[action.status] || statusBadge.Pendente
                  )}>
                    {action.status}
                  </span>
                  {action.evidencias.length === 0 && action.status !== 'Concluída' && (
                    <span className="text-[9px] px-2 py-0.5 rounded font-bold uppercase tracking-widest bg-gray-500/10 text-gray-400 border border-gray-500/20">
                      Sem evidência
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2 text-[11px] text-gray-400">
                  {action.riskId && (
                    <span className="inline-flex items-center gap-1.5 bg-white/5 px-2 py-1 rounded font-mono">
                      <AlertCircle className="w-3 h-3 text-gray-500" />
                      risk: {action.riskId.slice(0, 8)}
                    </span>
                  )}
                  {action.inspectionId && (
                    <span className="inline-flex items-center gap-1.5 bg-white/5 px-2 py-1 rounded font-mono">
                      <FileText className="w-3 h-3 text-gray-500" />
                      insp: {action.inspectionId.slice(0, 8)}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1.5 bg-white/5 px-2 py-1 rounded">
                    <span className="text-gray-500">Prioridade:</span>
                    <span className={priorityColor[action.prioridade]}>{action.prioridade}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 bg-white/5 px-2 py-1 rounded">
                    <User className="w-3 h-3 text-gray-500" />
                    {action.responsavel}
                  </span>
                  <span className="inline-flex items-center gap-1.5 bg-white/5 px-2 py-1 rounded">
                    <Clock className="w-3 h-3 text-gray-500" />
                    Prazo: {new Date(action.prazo).toLocaleDateString('pt-BR')}
                  </span>
                </div>

                {action.evidencias.length > 0 && (
                  <div className="space-y-2 mt-3">
                    <p className="text-[10px] uppercase font-bold text-gray-500 tracking-widest">Evidências</p>
                    <ul className="space-y-1">
                      {action.evidencias.map((ev, idx) => (
                        <li key={idx} className="text-[12px] text-gray-300 flex items-center gap-2 bg-black/40 p-2 rounded border border-white/5">
                          <Check className="w-3.5 h-3.5 text-green-500 shrink-0" />
                          <span className="truncate">{ev}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {errorIds[action.id] && (
                  <p className="text-[11px] font-medium text-red-400 mt-2">{errorIds[action.id]}</p>
                )}
              </div>

              <div className="shrink-0 flex flex-col gap-2 lg:w-44">
                {action.status !== 'Concluída' ? (
                  <>
                    <button
                      onClick={() => setEvidenceModal(action.id)}
                      className="px-4 py-2 bg-white/5 border border-white/10 text-gray-300 rounded-lg hover:bg-white/10 transition-colors text-[11px] uppercase tracking-wider font-bold flex items-center justify-center gap-2"
                    >
                      <Plus className="w-3 h-3" /> Evidência
                    </button>
                    <button
                      onClick={() => handleComplete(action.id, action.evidencias.length)}
                      className="px-4 py-2 bg-[#7c3aed] hover:bg-[#6d28d9] text-white rounded-lg shadow-[0_0_15px_rgba(124,58,237,0.3)] transition-all text-[11px] uppercase tracking-wider font-bold flex items-center justify-center gap-2"
                    >
                      <CheckCircle2 className="w-3 h-3" /> Concluir
                    </button>
                  </>
                ) : (
                  <div className="text-right">
                    <p className="text-[9px] text-gray-500 uppercase tracking-widest font-bold leading-none mb-1">Concluído em</p>
                    <p className="text-[12px] text-blue-400">{action.completedAt ? new Date(action.completedAt).toLocaleDateString('pt-BR') : '—'}</p>
                  </div>
                )}
              </div>
            </motion.div>
          )) : (
            <div className="py-32 flex flex-col items-center justify-center text-gray-600">
              <CheckCircle2 className="w-14 h-14 mb-4 opacity-20" />
              <p className="font-bold text-xs uppercase tracking-[0.2em] opacity-50">Pipeline limpo</p>
              <p className="text-[10px] text-gray-600 mt-2 font-mono">0 ações registradas</p>
            </div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {evidenceModal && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => { setEvidenceModal(null); setEvidenceText(''); }}
              className="absolute inset-0 bg-black/80 backdrop-blur-md"
            />
            <motion.div
              initial={{ scale: 0.97, opacity: 0, y: 8 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.97, opacity: 0, y: 8 }}
              className="relative bg-[#0a0f1a] border border-white/10 w-full max-w-lg rounded-2xl p-7 shadow-2xl"
            >
              <button onClick={() => { setEvidenceModal(null); setEvidenceText(''); }} className="absolute top-4 right-4 p-1.5 text-gray-500 hover:text-white hover:bg-white/5 rounded transition-colors">
                <X className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-3 mb-7">
                <div className="p-3 bg-blue-500/10 rounded-xl border border-blue-500/20">
                  <Camera className="w-5 h-5 text-blue-400" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">Adicionar Evidência</h3>
                  <p className="text-xs text-gray-500 mt-0.5">Documentação técnica.</p>
                </div>
              </div>

              <form onSubmit={handleAddEvidence} className="space-y-5">
                <div className="space-y-2">
                  <label className="text-[11px] uppercase tracking-wider font-bold text-gray-400">Tipo</label>
                  <select
                    value={evidenceType}
                    onChange={(e) => setEvidenceType(e.target.value)}
                    className="w-full bg-[#03060e] border border-white/10 rounded-lg py-3 px-4 text-gray-200 focus:outline-none focus:border-purple-500/50 text-sm"
                  >
                    <option value="URL">Link / URL</option>
                    <option value="Texto">Texto</option>
                    <option value="Arquivo">Arquivo Anexado</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-[11px] uppercase tracking-wider font-bold text-gray-400">Descrição / Prova</label>
                  <textarea
                    autoFocus
                    required
                    value={evidenceText}
                    onChange={(e) => setEvidenceText(e.target.value)}
                    placeholder="Descreva a ação corretiva ou insira a URL..."
                    className="w-full h-32 bg-[#03060e] border border-white/10 rounded-lg py-3 px-4 text-gray-200 focus:outline-none focus:border-purple-500/50 transition-colors resize-none text-sm"
                  />
                </div>

                <div className="flex gap-3 pt-5 border-t border-white/5">
                  <button
                    type="button"
                    onClick={() => { setEvidenceModal(null); setEvidenceText(''); }}
                    className="flex-1 py-2.5 border border-white/10 rounded-lg font-bold text-[11px] uppercase tracking-widest text-gray-400 hover:bg-white/5 transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 bg-[#7c3aed] hover:bg-[#6d28d9] rounded-lg font-bold text-[11px] uppercase tracking-widest text-white shadow-[0_0_15px_rgba(124,58,237,0.3)] transition-colors"
                  >
                    Salvar
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AcoesPage;
