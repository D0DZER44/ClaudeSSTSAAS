/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { useOperationalStore } from '../lib/operational/useOperationalStore.ts';
import {
  Plus, Search, Filter, CheckCircle2, AlertCircle,
  FileText, Calendar, MoreVertical, ClipboardCheck, User, X,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils.ts';

const statusColors: Record<string, string> = {
  Concluída: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  Agendada: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
  'Em andamento': 'bg-orange-500/10 text-orange-400 border-orange-500/20',
  Atrasada: 'bg-red-500/10 text-red-400 border-red-500/20',
};

const InspecoesPage: React.FC = () => {
  const {
    inspections, sectors, responsibles,
    createInspection, completeInspection, completeInspectionWithNonConformity,
  } = useOperationalStore();

  const [showModal, setShowModal] = useState(false);
  const [search, setSearch] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [selectedSector, setSelectedSector] = useState('');
  const [selectedResponsible, setSelectedResponsible] = useState('');

  const filtered = useMemo(() => {
    if (!search.trim()) return inspections;
    const q = search.toLowerCase();
    return inspections.filter(i => i.titulo.toLowerCase().includes(q) || i.setor.toLowerCase().includes(q));
  }, [inspections, search]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !selectedSector || !selectedResponsible) return;
    createInspection({
      titulo: newTitle,
      setor: sectors.find(s => s.id === selectedSector)?.nome || 'Geral',
      responsavel: responsibles.find(r => r.id === selectedResponsible)?.nome || 'Consultor SST',
      data: new Date().toISOString().split('T')[0],
    });
    setNewTitle('');
    setSelectedSector('');
    setSelectedResponsible('');
    setShowModal(false);
  };

  return (
    <div className="flex flex-col h-full w-full bg-[#03060e] text-gray-300">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between px-6 py-5 border-b border-white/5 shrink-0 gap-4 bg-[#03060e]/80 backdrop-blur-md sticky top-0 z-30">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">Inspeções</h1>
          <p className="text-sm text-gray-400 mt-1">Auditorias de campo e verificações operacionais.</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#7c3aed] hover:bg-[#6d28d9] text-white rounded-lg font-semibold text-sm transition-all shadow-[0_0_15px_rgba(124,58,237,0.3)]"
        >
          <Plus className="w-4 h-4" />
          Nova Inspeção
        </button>
      </header>

      <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
        {/* Search */}
        <div className="flex items-center gap-3 bg-[#0a0f1a] border border-white/10 p-3 rounded-xl">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Pesquisar por título ou setor..."
              className="w-full bg-[#03060e] border border-white/10 rounded-lg py-2 pl-10 pr-4 text-sm text-gray-300 focus:outline-none focus:border-purple-500/50 transition-colors"
            />
          </div>
          <button className="p-2.5 border border-white/10 rounded-lg hover:bg-white/5 transition-colors">
            <Filter className="w-4 h-4 text-gray-400" />
          </button>
        </div>

        {/* List */}
        <div className="grid grid-cols-1 gap-3">
          {filtered.length > 0 ? filtered.map(inspection => (
            <motion.div
              key={inspection.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-[#0a0f1a] border border-white/10 hover:border-[#7c3aed]/40 p-5 rounded-xl flex flex-col md:flex-row md:items-center gap-6 transition-all"
            >
              <div className="flex-1 space-y-2 min-w-0">
                <div className="flex items-center gap-3 flex-wrap">
                  <h3 className="text-base font-semibold text-gray-100">{inspection.titulo}</h3>
                  <span className={cn(
                    'text-[9px] uppercase tracking-widest font-bold px-2 py-0.5 rounded border',
                    statusColors[inspection.status] || statusColors.Agendada
                  )}>
                    {inspection.status}
                  </span>
                  {inspection.hasNonConformity && (
                    <span className="text-[9px] uppercase tracking-widest font-bold px-2 py-0.5 rounded border bg-red-500/10 text-red-400 border-red-500/20">
                      Não conforme
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2 text-[11px] text-gray-400">
                  <span className="inline-flex items-center gap-1.5 bg-white/5 px-2 py-1 rounded">
                    <FileText className="w-3 h-3 text-gray-500" />
                    {inspection.setor}
                  </span>
                  <span className="inline-flex items-center gap-1.5 bg-white/5 px-2 py-1 rounded">
                    <User className="w-3 h-3 text-gray-500" />
                    {inspection.responsavel}
                  </span>
                  <span className="inline-flex items-center gap-1.5 bg-white/5 px-2 py-1 rounded">
                    <Calendar className="w-3 h-3 text-gray-500" />
                    {new Date(inspection.createdAt).toLocaleDateString('pt-BR')}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 ml-auto shrink-0">
                {inspection.status !== 'Concluída' ? (
                  <>
                    <button
                      onClick={() => completeInspection(inspection.id)}
                      className="px-3 py-2 text-[11px] font-bold uppercase tracking-wider bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-md hover:bg-blue-500/20 transition-all"
                    >
                      Conformidade
                    </button>
                    <button
                      onClick={() => completeInspectionWithNonConformity(inspection.id, 'Não conformidade detectada durante inspeção.')}
                      className="px-3 py-2 text-[11px] font-bold uppercase tracking-wider bg-red-500/10 text-red-400 border border-red-500/20 rounded-md hover:bg-red-500/20 transition-all"
                    >
                      Não Conforme
                    </button>
                  </>
                ) : (
                  <div className={cn(
                    'flex items-center gap-2 text-xs font-bold uppercase tracking-widest',
                    inspection.hasNonConformity ? 'text-red-400' : 'text-blue-400'
                  )}>
                    {inspection.hasNonConformity ? (
                      <><AlertCircle className="w-3.5 h-3.5" /> Reprovado</>
                    ) : (
                      <><CheckCircle2 className="w-3.5 h-3.5" /> Aprovado</>
                    )}
                  </div>
                )}
                <button className="p-2 text-gray-500 hover:text-gray-300 transition-colors">
                  <MoreVertical className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )) : (
            <div className="py-20 flex flex-col items-center justify-center text-gray-600 border border-dashed border-white/10 rounded-xl">
              <ClipboardCheck className="w-12 h-12 mb-4 opacity-30" />
              <p className="text-xs font-bold uppercase tracking-widest opacity-50">
                {search ? 'Nada encontrado' : 'Nenhum registro operacional'}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Modal */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowModal(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-md"
            />
            <motion.div
              initial={{ scale: 0.97, opacity: 0, y: 8 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.97, opacity: 0, y: 8 }}
              className="relative bg-[#0a0f1a] border border-white/10 w-full max-w-lg rounded-2xl p-7 shadow-2xl"
            >
              <button
                onClick={() => setShowModal(false)}
                className="absolute top-4 right-4 p-1.5 text-gray-500 hover:text-white hover:bg-white/5 rounded transition-colors"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-3 mb-7">
                <div className="p-3 bg-purple-500/10 rounded-xl border border-purple-500/20">
                  <ClipboardCheck className="w-5 h-5 text-purple-400" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">Nova Inspeção</h3>
                  <p className="text-xs text-gray-500 mt-0.5">Defina os parâmetros da auditoria.</p>
                </div>
              </div>

              <form onSubmit={handleCreate} className="space-y-5">
                <div className="space-y-2">
                  <label className="text-[11px] uppercase tracking-wider font-bold text-gray-400">Título</label>
                  <input
                    type="text"
                    autoFocus
                    required
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="Ex: Checklist Semanal — Caldeiras"
                    className="w-full bg-[#03060e] border border-white/10 rounded-lg py-3 px-4 text-gray-200 focus:outline-none focus:border-purple-500/50 transition-colors text-sm"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[11px] uppercase tracking-wider font-bold text-gray-400">Setor</label>
                  <select
                    required
                    value={selectedSector}
                    onChange={(e) => setSelectedSector(e.target.value)}
                    className="w-full bg-[#03060e] border border-white/10 rounded-lg py-3 px-4 text-gray-200 focus:outline-none focus:border-purple-500/50 transition-colors text-sm"
                  >
                    <option value="">Selecione um setor...</option>
                    {sectors.map(s => <option key={s.id} value={s.id}>{s.nome}</option>)}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[11px] uppercase tracking-wider font-bold text-gray-400">Responsável</label>
                  <select
                    required
                    value={selectedResponsible}
                    onChange={(e) => setSelectedResponsible(e.target.value)}
                    className="w-full bg-[#03060e] border border-white/10 rounded-lg py-3 px-4 text-gray-200 focus:outline-none focus:border-purple-500/50 transition-colors text-sm"
                  >
                    <option value="">Selecione um responsável...</option>
                    {responsibles.map(r => <option key={r.id} value={r.id}>{r.nome}</option>)}
                  </select>
                </div>

                <div className="flex gap-3 pt-5 border-t border-white/5">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="flex-1 py-2.5 border border-white/10 rounded-lg font-bold text-[11px] uppercase tracking-widest text-gray-400 hover:bg-white/5 transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 bg-[#7c3aed] hover:bg-[#6d28d9] rounded-lg font-bold text-[11px] uppercase tracking-widest text-white transition-colors shadow-[0_0_15px_rgba(124,58,237,0.3)]"
                  >
                    Registrar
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

export default InspecoesPage;
