/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useOperationalStore } from '../lib/operational/useOperationalStore.ts';
import {
  Plus, AlertTriangle, Flame, MapPin, X,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { RiskSeverity } from '../lib/operational/types.ts';
import { cn } from '../lib/utils.ts';

const severityColors: Record<string, string> = {
  Baixa: 'text-green-400 bg-green-500/10 border-green-500/20',
  Média: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
  Alta: 'text-orange-400 bg-orange-500/10 border-orange-500/20',
  Crítica: 'text-red-500 bg-red-500/10 border-red-500/20',
};

const RiscosPage: React.FC = () => {
  const { risks, sectors, createManualRisk } = useOperationalStore();
  const [showModal, setShowModal] = useState(false);

  const [title, setTitle] = useState('');
  const [sectorId, setSectorId] = useState('');
  const [severity, setSeverity] = useState<RiskSeverity>('Média');
  const [pacote, setPacote] = useState('');
  const [estimatedFine, setEstimatedFine] = useState('');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    createManualRisk({
      titulo: title,
      setor: sectors.find(s => s.id === sectorId)?.nome || 'Geral',
      severidade: severity,
      pacote: pacote || 'Base SST',
      multaEstimada: Number(estimatedFine) || 0,
    });
    setShowModal(false);
    setTitle('');
    setSectorId('');
    setPacote('');
    setEstimatedFine('');
  };

  return (
    <div className="flex flex-col h-full w-full bg-[#03060e] text-gray-300">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between px-6 py-5 border-b border-white/5 shrink-0 gap-4 bg-[#03060e]/80 backdrop-blur-md sticky top-0 z-30">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">Mapa de Riscos</h1>
          <p className="text-sm text-gray-400 mt-1">Monitoramento preventivo e mitigação de ameaças.</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#7c3aed] hover:bg-[#6d28d9] text-white rounded-lg font-semibold text-sm transition-all shadow-[0_0_15px_rgba(124,58,237,0.3)]"
        >
          <Plus className="w-4 h-4" />
          Mapear Risco
        </button>
      </header>

      <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
        <div className="bg-[#0a0f1a] border border-white/10 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-white/10 bg-[#03060e]">
                  <th className="px-6 py-4 text-[10px] font-bold text-gray-500 uppercase tracking-widest">Risco</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-gray-500 uppercase tracking-widest text-center">Severidade</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-gray-500 uppercase tracking-widest text-center">Prioridade</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-gray-500 uppercase tracking-widest">Setor</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-gray-500 uppercase tracking-widest">Status</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-gray-500 uppercase tracking-widest text-right">Multa</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {risks.length > 0 ? risks.map(r => (
                  <motion.tr
                    key={r.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="hover:bg-white/[0.02] transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="text-sm text-gray-100">{r.titulo}</span>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-[9px] font-mono text-gray-600 uppercase">REF: {r.id.slice(0, 12)}</span>
                          {r.inspectionId && (
                            <span className="text-[9px] font-mono text-purple-400/60 uppercase">INSP: {r.inspectionId.slice(0, 8)}</span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className={cn(
                        'text-[9px] px-2 py-0.5 rounded font-bold uppercase tracking-widest border',
                        severityColors[r.severidade] || severityColors['Média']
                      )}>
                        {r.severidade}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="text-[11px] font-medium text-gray-400">{r.prioridade}</span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-[11px] font-medium text-gray-400">
                        <MapPin className="w-3 h-3 text-gray-500" />
                        {r.setor}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className={cn(
                          'w-1.5 h-1.5 rounded-full',
                          r.status === 'Aberto' ? 'bg-orange-500 shadow-[0_0_8px_rgba(249,115,22,0.5)]' :
                            r.status === 'Resolvido' ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]' : 'bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)]'
                        )} />
                        <span className="text-[11px] uppercase tracking-wider text-gray-300">{r.status}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col items-end">
                        <span className="text-[12px] font-mono text-red-400 font-bold">
                          {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(r.multaEstimada)}
                        </span>
                        <span className="text-[9px] text-gray-600 uppercase tracking-widest mt-0.5">{r.origem}</span>
                      </div>
                    </td>
                  </motion.tr>
                )) : (
                  <tr>
                    <td colSpan={6} className="px-6 py-20 text-center">
                      <div className="flex flex-col items-center justify-center opacity-30">
                        <AlertTriangle className="w-12 h-12 mb-4" />
                        <p className="text-[11px] font-bold uppercase tracking-widest">Nenhum risco mapeado</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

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
              <button onClick={() => setShowModal(false)} className="absolute top-4 right-4 p-1.5 text-gray-500 hover:text-white hover:bg-white/5 rounded transition-colors">
                <X className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-3 mb-7">
                <div className="p-3 bg-orange-500/10 rounded-xl border border-orange-500/20">
                  <Flame className="w-5 h-5 text-orange-400" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">Novo Risco</h3>
                  <p className="text-xs text-gray-500 mt-0.5">Mapeamento manual de ameaça.</p>
                </div>
              </div>

              <form onSubmit={handleCreate} className="space-y-5">
                <div className="space-y-2">
                  <label className="text-[11px] uppercase tracking-wider font-bold text-gray-400">Descrição</label>
                  <input
                    type="text"
                    autoFocus
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Ex: Fadiga estrutural em silo de grãos"
                    className="w-full bg-[#03060e] border border-white/10 rounded-lg py-3 px-4 text-gray-200 focus:outline-none focus:border-purple-500/50 text-sm"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[11px] uppercase tracking-wider font-bold text-gray-400">Setor</label>
                  <select
                    required
                    value={sectorId}
                    onChange={(e) => setSectorId(e.target.value)}
                    className="w-full bg-[#03060e] border border-white/10 rounded-lg py-3 px-4 text-gray-200 focus:outline-none focus:border-purple-500/50 text-sm"
                  >
                    <option value="">Selecione...</option>
                    {sectors.map(s => <option key={s.id} value={s.id}>{s.nome}</option>)}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[11px] uppercase tracking-wider font-bold text-gray-400">Pacote / NR</label>
                    <input
                      type="text"
                      value={pacote}
                      onChange={(e) => setPacote(e.target.value)}
                      placeholder="Ex: NR-10"
                      className="w-full bg-[#03060e] border border-white/10 rounded-lg py-3 px-4 text-gray-200 focus:outline-none focus:border-purple-500/50 text-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[11px] uppercase tracking-wider font-bold text-gray-400">Multa (R$)</label>
                    <input
                      type="number"
                      value={estimatedFine}
                      onChange={(e) => setEstimatedFine(e.target.value)}
                      placeholder="0"
                      className="w-full bg-[#03060e] border border-white/10 rounded-lg py-3 px-4 text-gray-200 focus:outline-none focus:border-purple-500/50 text-sm"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[11px] uppercase tracking-wider font-bold text-gray-400">Severidade</label>
                  <select
                    value={severity}
                    onChange={(e) => setSeverity(e.target.value as RiskSeverity)}
                    className="w-full bg-[#03060e] border border-white/10 rounded-lg py-3 px-4 text-gray-200 focus:outline-none focus:border-purple-500/50 text-sm"
                  >
                    <option value="Baixa">Baixa</option>
                    <option value="Média">Média</option>
                    <option value="Alta">Alta</option>
                    <option value="Crítica">Crítica</option>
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
                    Mapear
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

export default RiscosPage;
