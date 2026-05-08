/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useOperationalStore } from '../lib/operational/useOperationalStore.ts';
import { getOperationalMetrics } from '../lib/operational/calculations.ts';
import {
  Download, FileText, TrendingDown, PieChart as PieChartIcon,
} from 'lucide-react';
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend,
} from 'recharts';
import { motion } from 'motion/react';

const RelatoriosPage: React.FC = () => {
  const state = useOperationalStore();
  const metrics = getOperationalMetrics(state);

  const risksBySeverity = {
    critical: state.risks.filter(r => r.severidade === 'Crítica').length,
    high: state.risks.filter(r => r.severidade === 'Alta').length,
    medium: state.risks.filter(r => r.severidade === 'Média').length,
    low: state.risks.filter(r => r.severidade === 'Baixa').length,
  };

  const severityData = [
    { name: 'Crítico', value: risksBySeverity.critical, color: '#ef4444' },
    { name: 'Alto', value: risksBySeverity.high, color: '#f97316' },
    { name: 'Médio', value: risksBySeverity.medium, color: '#3b82f6' },
    { name: 'Baixo', value: risksBySeverity.low, color: '#22c55e' },
  ].filter(d => d.value > 0);

  const KPI = ({ label, value, accent }: { label: string; value: string | number; accent?: string }) => (
    <div className="bg-[#03060e] p-5 rounded-lg border border-white/5">
      <p className="text-[9px] text-gray-500 uppercase tracking-[0.2em] font-bold mb-2">{label}</p>
      <span className={`text-2xl font-bold ${accent || 'text-gray-100'}`}>{value}</span>
    </div>
  );

  return (
    <div className="flex flex-col h-full w-full bg-[#03060e] text-gray-300">
      <header className="flex items-center justify-between px-6 py-5 border-b border-white/5 shrink-0 bg-[#03060e]/80 backdrop-blur-md sticky top-0 z-30">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">Relatórios</h1>
          <p className="text-sm text-gray-400 mt-1">Consolidação estratégica de dados operacionais.</p>
        </div>
        <button
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#7c3aed] hover:bg-[#6d28d9] text-white rounded-lg font-semibold text-sm transition-all shadow-[0_0_15px_rgba(124,58,237,0.3)]"
        >
          <Download className="w-4 h-4" />
          Exportar
        </button>
      </header>

      <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Indicadores */}
          <div className="bg-[#0a0f1a] border border-white/10 p-7 rounded-xl space-y-6">
            <div className="flex items-center gap-3 pb-4 border-b border-white/5">
              <div className="p-3 bg-blue-500/10 rounded-xl border border-blue-500/20">
                <FileText className="w-5 h-5 text-blue-400" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Indicadores de Desempenho</h3>
                <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">SST Operational Core</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <KPI label="Total Inspeções" value={metrics.totalInspections.toString().padStart(2, '0')} />
              <KPI label="Insp. Concluídas" value={metrics.completedInspections.toString().padStart(2, '0')} />
              <KPI label="Ações Pendentes" value={metrics.pendingActions.toString().padStart(2, '0')} accent="text-orange-400" />
              <KPI label="Ações Concluídas" value={metrics.actionsCompleted.toString().padStart(2, '0')} accent="text-green-400" />
              <KPI label="Ações s/ Evidência" value={metrics.actionsWithoutEvidence.toString().padStart(2, '0')} />
              <KPI label="Score Maturidade" value={`${metrics.maturityScore}%`} accent="text-purple-400" />
            </div>

            <div className="bg-[#03060e] p-5 rounded-lg border border-white/5">
              <p className="text-[9px] text-gray-500 uppercase tracking-[0.2em] font-bold mb-2">Exposição Financeira Estimada</p>
              <span className="text-2xl font-bold text-red-400">
                {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }).format(metrics.estimatedFinancialExposure)}
              </span>
            </div>

            <div className="space-y-3 pt-4 border-t border-white/5">
              <h4 className="text-[10px] font-bold text-gray-500 uppercase tracking-[0.2em]">Carga de Risco por Setor</h4>
              <div className="space-y-3">
                {metrics.risksBySector.length > 0 ? metrics.risksBySector.map(item => (
                  <div key={item.name} className="flex items-center gap-3">
                    <span className="text-[11px] font-bold text-gray-400 w-24 truncate uppercase tracking-wider">{item.name}</span>
                    <div className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${(item.value / Math.max(...metrics.risksBySector.map(v => v.value), 1)) * 100}%` }}
                        className="h-full bg-purple-500"
                      />
                    </div>
                    <span className="text-[11px] font-mono text-gray-300 w-8 text-right">{item.value.toString().padStart(2, '0')}</span>
                  </div>
                )) : (
                  <p className="text-[11px] text-gray-600 uppercase tracking-widest">Sem dados</p>
                )}
              </div>
            </div>
          </div>

          {/* Pizza */}
          <div className="bg-[#0a0f1a] border border-white/10 p-7 rounded-xl flex flex-col">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 bg-purple-500/10 rounded-xl border border-purple-500/20">
                <PieChartIcon className="w-5 h-5 text-purple-400" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Distribuição de Severidade</h3>
                <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">Matriz de Riscos</p>
              </div>
            </div>

            <div className="flex-1 h-[340px]">
              {severityData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={severityData}
                      cx="50%"
                      cy="45%"
                      innerRadius={80}
                      outerRadius={110}
                      paddingAngle={6}
                      dataKey="value"
                      stroke="none"
                    >
                      {severityData.map((entry, idx) => (
                        <Cell key={idx} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ backgroundColor: '#03060e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '6px', fontSize: '11px' }}
                    />
                    <Legend
                      verticalAlign="bottom"
                      height={36}
                      iconType="circle"
                      formatter={(v) => <span className="text-[11px] text-gray-400 font-medium uppercase tracking-wider ml-1">{v}</span>}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-gray-700 opacity-30">
                  <TrendingDown className="w-12 h-12 mb-4" />
                  <p className="text-[11px] font-bold uppercase tracking-widest">Sem dados</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RelatoriosPage;
