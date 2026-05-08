/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useOperationalStore } from '../lib/operational/useOperationalStore.ts';
import {
  Building2, Users, Plus, Trash2, Mail, ShieldCheck,
  RefreshCcw, Database,
} from 'lucide-react';

const ConfiguracoesPage: React.FC = () => {
  const {
    sectors, responsibles,
    addSector, removeSector, addResponsible, removeResponsible, resetAll,
  } = useOperationalStore();

  const [sectorName, setSectorName] = useState('');
  const [respName, setRespName] = useState('');
  const [respEmail, setRespEmail] = useState('');

  return (
    <div className="flex flex-col h-full w-full bg-[#03060e] text-gray-300">
      <header className="flex items-center justify-between px-6 py-5 border-b border-white/5 shrink-0 bg-[#03060e]/80 backdrop-blur-md sticky top-0 z-30">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">Configurações</h1>
          <p className="text-sm text-gray-400 mt-1">Configuração de malha operacional e dados.</p>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Setores */}
          <div className="bg-[#0a0f1a] border border-white/10 p-7 rounded-xl space-y-5">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-blue-500/10 rounded-xl border border-blue-500/20">
                <Building2 className="w-5 h-5 text-blue-400" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Setores</h3>
                <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">Localização Operacional</p>
              </div>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Nome do setor..."
                value={sectorName}
                onChange={(e) => setSectorName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && sectorName) {
                    addSector(sectorName);
                    setSectorName('');
                  }
                }}
                className="flex-1 bg-[#03060e] border border-white/10 rounded-lg py-3 px-4 text-gray-200 focus:outline-none focus:border-purple-500/50 text-sm"
              />
              <button
                onClick={() => {
                  if (sectorName) {
                    addSector(sectorName);
                    setSectorName('');
                  }
                }}
                className="p-3 bg-[#7c3aed] hover:bg-[#6d28d9] text-white rounded-lg transition-all shadow-[0_0_15px_rgba(124,58,237,0.3)]"
              >
                <Plus className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-white/[0.02] border border-white/5 rounded-lg overflow-hidden">
              {sectors.length > 0 ? (
                <div className="divide-y divide-white/5">
                  {sectors.map(s => (
                    <div key={s.id} className="flex items-center justify-between p-4 group hover:bg-white/[0.02] transition-colors">
                      <span className="text-sm font-medium text-gray-300">{s.nome}</span>
                      <button
                        onClick={() => removeSector(s.id)}
                        className="p-2 text-gray-600 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-12 text-center text-[11px] font-bold uppercase tracking-[0.2em] text-gray-700">Vazio</div>
              )}
            </div>
          </div>

          {/* Responsáveis */}
          <div className="bg-[#0a0f1a] border border-white/10 p-7 rounded-xl space-y-5">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-purple-500/10 rounded-xl border border-purple-500/20">
                <Users className="w-5 h-5 text-purple-400" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Responsáveis</h3>
                <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">Equipe SST</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              <input
                type="text"
                placeholder="Nome..."
                value={respName}
                onChange={(e) => setRespName(e.target.value)}
                className="bg-[#03060e] border border-white/10 rounded-lg py-3 px-4 text-gray-200 focus:outline-none focus:border-purple-500/50 text-sm"
              />
              <div className="flex gap-2">
                <input
                  type="email"
                  placeholder="E-mail..."
                  value={respEmail}
                  onChange={(e) => setRespEmail(e.target.value)}
                  className="flex-1 bg-[#03060e] border border-white/10 rounded-lg py-3 px-4 text-gray-200 focus:outline-none focus:border-purple-500/50 text-sm"
                />
                <button
                  onClick={() => {
                    if (respName && respEmail) {
                      addResponsible({ nome: respName, email: respEmail });
                      setRespName('');
                      setRespEmail('');
                    }
                  }}
                  className="p-3 bg-[#7c3aed] hover:bg-[#6d28d9] text-white rounded-lg transition-all shadow-[0_0_15px_rgba(124,58,237,0.3)]"
                >
                  <Plus className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="bg-white/[0.02] border border-white/5 rounded-lg overflow-hidden">
              {responsibles.length > 0 ? (
                <div className="divide-y divide-white/5">
                  {responsibles.map(r => (
                    <div key={r.id} className="flex items-center justify-between p-4 group hover:bg-white/[0.02] transition-colors">
                      <div>
                        <p className="text-sm font-medium text-gray-200">{r.nome}</p>
                        <div className="flex items-center gap-1.5 text-[11px] text-gray-500 mt-1">
                          <Mail className="w-3 h-3" />
                          <span>{r.email}</span>
                        </div>
                      </div>
                      <button
                        onClick={() => removeResponsible(r.id)}
                        className="p-2 text-gray-600 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-12 text-center text-[11px] font-bold uppercase tracking-[0.2em] text-gray-700">Vazio</div>
              )}
            </div>
          </div>
        </div>

        {/* Avançado */}
        <div className="pt-8 border-t border-white/5">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 bg-white/5 rounded-xl border border-white/10">
              <Database className="w-5 h-5 text-gray-400" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Manutenção de Dados</h3>
              <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">Operational Data Control</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="p-5 bg-[#0a0f1a] border border-white/10 rounded-xl space-y-4 flex flex-col justify-between">
              <div>
                <h4 className="text-xs font-bold text-blue-400 uppercase tracking-widest mb-2">Simulação Operacional</h4>
                <p className="text-[12px] text-gray-400 font-light leading-relaxed">Povoar a base com dados randômicos para testar fluxos.</p>
              </div>
              <button
                disabled
                className="flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-500/10 text-blue-400 rounded-lg font-bold text-[10px] uppercase tracking-widest border border-blue-500/20 cursor-not-allowed opacity-60"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                Em breve
              </button>
            </div>

            <div className="p-5 bg-red-950/10 border border-red-900/20 rounded-xl space-y-4 flex flex-col justify-between">
              <div>
                <h4 className="text-xs font-bold text-red-400 uppercase tracking-widest mb-2">Limpeza Total</h4>
                <p className="text-[12px] text-gray-400 font-light leading-relaxed">Apaga inspeções, riscos, ações, evidências, setores e responsáveis. Irreversível.</p>
              </div>
              <button
                onClick={() => {
                  if (confirm('Tem certeza que deseja resetar todos os dados? Esta ação é irreversível.')) {
                    resetAll();
                  }
                }}
                className="flex items-center justify-center gap-2 px-4 py-2.5 bg-red-500/10 text-red-400 rounded-lg hover:bg-red-500/20 transition-all font-bold text-[10px] uppercase tracking-widest border border-red-500/30"
              >
                <RefreshCcw className="w-3.5 h-3.5" />
                Resetar Database
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConfiguracoesPage;
