/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell, Download, Calendar, Activity, AlertTriangle,
  ShieldCheck, ShieldAlert, ArrowRight, Users,
  CheckCircle2, Clock, ClipboardCheck, AlertCircle,
  TrendingUp, UserX, BarChart3,
} from 'lucide-react';
import {
  ResponsiveContainer, AreaChart, Area, PieChart, Pie, Cell, Tooltip,
} from 'recharts';
import { useOperationalStore } from '../lib/operational/useOperationalStore.ts';
import { getOperationalMetrics } from '../lib/operational/calculations.ts';
import { cn } from '../lib/utils.ts';

const exposureSpark = [
  { name: '1', value: 200000 },
  { name: '2', value: 220000 },
  { name: '3', value: 210000 },
  { name: '4', value: 250000 },
  { name: '5', value: 278450 },
];

const SEVERITY_COLORS: Record<string, string> = {
  Crítica: '#ef4444',
  Alta: '#f97316',
  Média: '#3b82f6',
  Baixa: '#22c55e',
};

const DashboardPage: React.FC = () => {
  const state = useOperationalStore();
  const metrics = getOperationalMetrics(state);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setIsMounted(true), 80);
    return () => clearTimeout(t);
  }, []);

  const todayStr = new Date().toISOString().split('T')[0];

  const summary = useMemo(() => {
    const activeRisks = state.risks.filter(r => r.status === 'Aberto');
    const topRisks = [...activeRisks]
      .sort((a, b) => {
        const wA = a.severidade === 'Crítica' ? 4 : a.severidade === 'Alta' ? 3 : a.severidade === 'Média' ? 2 : 1;
        const wB = b.severidade === 'Crítica' ? 4 : b.severidade === 'Alta' ? 3 : b.severidade === 'Média' ? 2 : 1;
        return wB - wA;
      })
      .slice(0, 5);

    const sectorMap: Record<string, number> = {};
    activeRisks.forEach(r => {
      const s = r.setor || 'Geral';
      sectorMap[s] = (sectorMap[s] || 0) + 1;
    });
    const sortedSectors = Object.entries(sectorMap)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);

    const COLORS = ['#8b5cf6', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#64748b'];
    type SectorPieEntry = { name: string; value: number; color: string; isEmpty?: boolean };
    const sectorPie: SectorPieEntry[] = sortedSectors.length === 0
      ? [{ name: 'Sem dados', value: 1, color: '#374151', isEmpty: true }]
      : sortedSectors.slice(0, 5).map((s, i) => ({ ...s, color: COLORS[i % COLORS.length] }));

    const totalActions = state.actions.length;
    const completedActionsRate = totalActions > 0
      ? (state.actions.filter(a => a.status === 'Concluída').length / totalActions) * 100
      : null;
    const completedInspRate = state.inspections.length > 0
      ? (metrics.completedInspections / state.inspections.length) * 100
      : null;
    const resolvedRiskRate = state.risks.length > 0
      ? (state.risks.filter(r => r.status === 'Resolvido').length / state.risks.length) * 100
      : null;

    let weightSum = 0;
    let scoreSum = 0;
    if (completedInspRate !== null) { weightSum += 30; scoreSum += completedInspRate * 30; }
    if (completedActionsRate !== null) { weightSum += 25; scoreSum += completedActionsRate * 25; }
    if (resolvedRiskRate !== null) { weightSum += 15; scoreSum += resolvedRiskRate * 15; }
    const conformityRate = weightSum > 0 ? Math.round(scoreSum / weightSum) : 100;

    const upcoming: Array<{
      id: string; title: string; origin: string; sector: string; date: string; priority: string; link: string;
    }> = [];
    state.actions.filter(a => a.status !== 'Concluída' && a.prazo >= todayStr).forEach(a => {
      upcoming.push({
        id: `a_${a.id}`, title: a.titulo, origin: 'Ação', sector: '—',
        date: a.prazo, priority: a.prioridade, link: '/acoes',
      });
    });
    state.inspections.filter(i => i.status !== 'Concluída' && i.data >= todayStr).forEach(i => {
      upcoming.push({
        id: `i_${i.id}`, title: i.titulo, origin: 'Inspeção', sector: i.setor,
        date: i.data, priority: '—', link: '/inspecoes',
      });
    });
    upcoming.sort((a, b) => a.date.localeCompare(b.date));

    const recent = [
      ...state.inspections.map(i => ({
        id: `insp_${i.id}`, type: 'Inspeção', desc: i.titulo, when: i.updatedAt, status: i.status,
      })),
      ...state.risks.map(r => ({
        id: `risk_${r.id}`, type: 'Risco', desc: r.titulo, when: r.updatedAt, status: r.severidade,
      })),
      ...state.actions.map(a => ({
        id: `act_${a.id}`, type: 'Ação', desc: a.titulo, when: a.updatedAt, status: a.status,
      })),
    ].sort((a, b) => b.when - a.when).slice(0, 6);

    return {
      topRisks,
      sectorPie,
      conformityRate,
      upcoming: upcoming.slice(0, 5),
      recent,
    };
  }, [state, metrics.completedInspections, todayStr]);

  const exposureClass = metrics.openCriticalRisks >= 1
    ? 'border-red-500/30 text-red-500 bg-red-500/10'
    : metrics.openRisks >= 5
      ? 'border-white/20 text-white bg-white/5'
      : 'border-green-500/30 text-green-500 bg-green-500/10';

  const exposureLabel = metrics.openCriticalRisks >= 1
    ? 'Muito alto'
    : metrics.openRisks >= 5 ? 'Normal' : 'Baixa';

  return (
    <div className="flex flex-col h-full w-full bg-[#03060e] text-gray-300">
      {/* HEADER */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between px-6 py-5 border-b border-white/5 shrink-0 gap-4 bg-[#03060e]/80 backdrop-blur-md sticky top-0 z-30">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2 tracking-tight">
            Olá, Operador! <span>👋</span>
          </h1>
          <p className="text-sm text-gray-400 mt-1">Aqui está o panorama estratégico da segurança hoje.</p>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center bg-[#0a0f1a] border border-white/5 rounded-lg px-4 py-2 text-sm text-gray-300">
            <Calendar className="w-4 h-4 mr-2 text-gray-500" />
            <span>Hoje</span>
          </div>

          <button className="relative p-2.5 text-gray-400 hover:text-white transition-colors bg-[#0a0f1a] rounded-lg border border-white/5">
            <Bell className="w-5 h-5" />
            {metrics.openCriticalRisks > 0 && (
              <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-[#0a0f1a]"></span>
            )}
          </button>

          <button className="flex items-center bg-[#7c3aed] hover:bg-[#6d28d9] text-white px-5 py-2.5 rounded-lg text-sm font-semibold transition-all shadow-[0_0_15px_rgba(124,58,237,0.3)]">
            <Download className="w-4 h-4 mr-2" />
            Exportar
          </button>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar pb-12">
        {/* KPIs */}
        <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-5 gap-5">
          {/* KPI Exposição */}
          <div className="bg-[#0a0f1a] p-4 rounded-xl border border-white/10 hover:border-[#7c3aed]/50 transition-all duration-300 relative overflow-hidden flex flex-col justify-between group">
            <div className="flex items-center justify-between mb-4 relative z-10">
              <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                Exposição Financeira <Activity className="w-3.5 h-3.5 text-gray-500 group-hover:text-purple-400 transition-colors" />
              </span>
            </div>
            <div className="relative z-10 mt-auto flex flex-col pt-1">
              <span className="text-[10px] text-gray-500 uppercase font-bold tracking-widest mb-1.5">Total estimado</span>
              <div className="flex items-center gap-3 mb-2 flex-wrap">
                <span className={cn(
                  'text-[1.5rem] font-bold tracking-tighter leading-none',
                  metrics.openCriticalRisks > 0 ? 'text-red-500' : 'text-white'
                )}>
                  {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }).format(metrics.estimatedFinancialExposure)}
                </span>
                <span className={cn('text-[10px] font-bold px-2.5 py-1 rounded-full uppercase shrink-0 border', exposureClass)}>
                  {exposureLabel}
                </span>
              </div>
            </div>
            <div className="absolute -bottom-2 -left-2 right-0 h-16 opacity-20 pointer-events-none">
              <ResponsiveContainer width="105%" height="100%">
                <AreaChart data={exposureSpark}>
                  <defs>
                    <linearGradient id="colorExposure" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ef4444" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <Area type="monotone" dataKey="value" stroke="#ef4444" strokeWidth={2} fillOpacity={1} fill="url(#colorExposure)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* KPI Ações Críticas */}
          <div className="bg-[#0a0f1a] p-4 rounded-xl border border-white/10 hover:border-[#7c3aed]/50 transition-all duration-300 flex flex-col justify-between group">
            <div className="flex items-center justify-between mb-4">
              <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Ações Pendentes</span>
              <AlertTriangle className={cn('w-4 h-4', metrics.pendingActions > 0 ? 'text-red-500' : 'text-gray-500')} />
            </div>
            <div className="mt-auto pt-2">
              <div className={cn('text-[2.25rem] leading-none font-bold tracking-tighter mb-2', metrics.pendingActions > 0 ? 'text-red-500' : 'text-gray-300')}>
                {metrics.pendingActions}
              </div>
              <div className="text-[12px] text-red-500 font-bold mb-2">{metrics.overdueActions > 0 ? 'Atenção imediata' : 'Em andamento'}</div>
              <div className="flex flex-col gap-1 text-[12px] text-gray-400 font-medium">
                {metrics.overdueActions > 0 && <span>{metrics.overdueActions} atrasadas</span>}
                {metrics.actionsWithoutEvidence > 0 && <span>{metrics.actionsWithoutEvidence} sem evidência</span>}
                {metrics.overdueActions === 0 && metrics.actionsWithoutEvidence === 0 && <span className="text-gray-500">Tudo em ordem</span>}
              </div>
            </div>
          </div>

          {/* KPI Inspeções */}
          <div className="bg-[#0a0f1a] p-4 rounded-xl border border-white/10 hover:border-[#7c3aed]/50 transition-all duration-300 flex flex-col justify-between group">
            <div className="flex items-center justify-between mb-4">
              <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Inspeções</span>
              <ClipboardCheck className="w-4 h-4 text-blue-400" />
            </div>
            <div className="mt-auto pt-2">
              <div className="text-[2.25rem] leading-none font-bold tracking-tighter mb-2 text-blue-400">
                {metrics.totalInspections}
              </div>
              <div className="text-[12px] text-blue-400 font-bold mb-2">Total registrado</div>
              <div className="flex flex-col gap-1 text-[12px] text-gray-400 font-medium">
                <span>{metrics.completedInspections} concluídas</span>
                <span>{metrics.totalInspections - metrics.completedInspections} em aberto</span>
              </div>
            </div>
          </div>

          {/* KPI Conformidade */}
          <div className="bg-[#0a0f1a] p-4 rounded-xl border border-white/10 hover:border-[#7c3aed]/50 transition-all duration-300 flex flex-col justify-between group">
            <div className="flex items-center justify-between mb-4">
              <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Conformidade</span>
              <ShieldCheck className="w-4 h-4 text-green-500 group-hover:scale-110 transition-transform" />
            </div>
            <div className="mt-auto pt-2">
              <div className="text-[2.25rem] leading-none font-bold text-green-500 tracking-tighter mb-2">{summary.conformityRate}%</div>
              <div className="flex items-center gap-1.5 text-[12px] font-medium mt-1 mb-3 text-gray-400">
                <span>Plano operacional</span>
              </div>
              <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                <div
                  className="h-full bg-green-500 rounded-full transition-all duration-1000 ease-out"
                  style={{ width: isMounted ? `${summary.conformityRate}%` : '0%' }}
                ></div>
              </div>
            </div>
          </div>

          {/* KPI Score */}
          <div className="bg-[#0a0f1a] p-4 rounded-xl border border-white/10 hover:border-[#7c3aed]/50 transition-all duration-300 flex flex-col justify-between group">
            <div className="flex items-center justify-between mb-4">
              <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Score Maturidade</span>
              <BarChart3 className="w-4 h-4 text-purple-400" />
            </div>
            <div className="mt-auto pt-2">
              <div className="text-[2.25rem] leading-none font-bold text-purple-400 tracking-tighter mb-2">{metrics.maturityScore}%</div>
              <div className="text-[12px] text-purple-400 font-bold mb-2">Saúde operacional</div>
              <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                <div
                  className="h-full bg-purple-400 rounded-full transition-all duration-1000 ease-out"
                  style={{ width: isMounted ? `${metrics.maturityScore}%` : '0%' }}
                ></div>
              </div>
            </div>
          </div>
        </div>

        {/* CARD INTELIGÊNCIA OPERACIONAL */}
        <div className="bg-gradient-to-br from-[#120b29] to-[#0a0514] border border-[#7c3aed]/40 p-6 sm:p-8 rounded-xl relative overflow-hidden shadow-[0_0_40px_rgba(124,58,237,0.1)]">
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[#7c3aed]/10 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/3 pointer-events-none"></div>

          <div className="relative z-10 mb-8 border-b border-white/10 pb-8">
            <h2 className="text-[20px] sm:text-[22px] font-bold text-white tracking-wide">INTELIGÊNCIA OPERACIONAL</h2>
            <p className="text-base text-gray-400 mt-1">Resumo automático da operação</p>

            <div className="grid grid-cols-1 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-white/10 mt-8">
              <div className="flex items-center gap-4 sm:pr-6 py-4 sm:py-0">
                <AlertTriangle className={cn('w-8 h-8 shrink-0', metrics.openCriticalRisks > 0 ? 'text-red-500' : 'text-gray-500')} />
                <span className="text-sm text-gray-200 leading-tight"><strong className="text-lg">{metrics.openCriticalRisks} focos críticos</strong><br />exigem ação</span>
              </div>
              <div className="flex items-center gap-4 sm:px-6 py-4 sm:py-0">
                <ShieldAlert className="w-8 h-8 text-orange-500 shrink-0" />
                <span className="text-sm text-gray-200 leading-tight">
                  <strong className="text-lg">
                    {summary.sectorPie[0]?.isEmpty ? '—' : summary.sectorPie[0]?.name}
                  </strong><br />setor crítico
                </span>
              </div>
              <div className="flex items-center gap-4 sm:px-6 py-4 sm:py-0">
                <ShieldCheck className="w-8 h-8 text-blue-400 shrink-0" />
                <span className="text-sm text-gray-200 leading-tight">Prioridade:<br />
                  <span className="text-lg text-gray-300">
                    {metrics.openCriticalRisks > 0 ? 'Focos Críticos' : metrics.overdueActions > 0 ? 'Ações Atrasadas' : 'Monitoramento'}
                  </span>
                </span>
              </div>
              <div className="flex items-center gap-4 sm:pl-6 py-4 sm:py-0">
                <TrendingUp className="w-8 h-8 text-purple-400 shrink-0" />
                <span className="text-sm text-gray-200 leading-tight">Plano:<br />
                  <span className="text-lg text-gray-300">
                    {metrics.overdueActions > 0 || metrics.openCriticalRisks > 0 ? 'requer atualização' : 'em dia'}
                  </span>
                </span>
              </div>
            </div>
          </div>

          {/* Camada 2 */}
          <div className="relative z-10 grid grid-cols-1 md:grid-cols-4 gap-8 mb-8 pb-8 border-b border-white/10">
            <Link to="/inspecoes" className="block hover:bg-white/[0.02] p-2 -m-2 rounded-xl transition-colors group">
              <h3 className="text-[12px] font-bold text-gray-400 group-hover:text-[#7c3aed] transition-colors uppercase tracking-widest mb-6">Operação SST</h3>
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <Calendar className="w-5 h-5 text-gray-400 group-hover:text-[#7c3aed] transition-colors" />
                  <span className="text-2xl font-bold text-white w-8">{metrics.totalInspections}</span>
                  <span className="text-sm text-gray-400">Total</span>
                </div>
                <div className="flex items-center gap-4">
                  <CheckCircle2 className="w-5 h-5 text-green-500" />
                  <span className="text-2xl font-bold text-green-500 w-8">{metrics.completedInspections}</span>
                  <span className="text-sm text-gray-400">Concluídas</span>
                </div>
                <div className="flex items-center gap-4">
                  <Clock className="w-5 h-5 text-orange-500" />
                  <span className="text-2xl font-bold text-orange-500 w-8">{metrics.totalInspections - metrics.completedInspections}</span>
                  <span className="text-sm text-gray-400">Pendentes</span>
                </div>
              </div>
            </Link>

            <Link to="/acoes" className="block p-2 -m-2 rounded-xl transition-colors hover:bg-white/[0.02] group">
              <h3 className="text-[12px] font-bold text-gray-400 group-hover:text-[#7c3aed] transition-colors uppercase tracking-widest mb-6">Plano de Ação</h3>
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <ClipboardCheck className="w-5 h-5 text-blue-400" />
                  <span className="text-2xl font-bold text-blue-400 w-8">{metrics.pendingActions}</span>
                  <span className="text-sm text-gray-400">Em aberto</span>
                </div>
                <div className="flex items-center gap-4">
                  <CheckCircle2 className="w-5 h-5 text-green-500" />
                  <span className="text-2xl font-bold text-green-500 w-8">{metrics.actionsCompleted}</span>
                  <span className="text-sm text-gray-400">Concluídas</span>
                </div>
                <div className="flex items-center gap-4">
                  <AlertTriangle className="w-5 h-5 text-red-500" />
                  <span className="text-2xl font-bold text-red-500 w-8">{metrics.overdueActions}</span>
                  <span className="text-sm text-gray-400">Atrasadas</span>
                </div>
              </div>
            </Link>

            <div className="block p-2 -m-2 rounded-xl">
              <h3 className="text-[12px] font-bold text-gray-400 uppercase tracking-widest mb-6">Equipe & Faltas</h3>
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <Users className="w-5 h-5 text-purple-400" />
                  <span className="text-2xl font-bold text-purple-400 w-8">{state.responsibles.length}</span>
                  <span className="text-sm text-gray-400">Responsáveis</span>
                </div>
                <div className="flex items-center gap-4">
                  <UserX className="w-5 h-5 text-orange-400" />
                  <span className="text-2xl font-bold text-orange-400 w-8">{metrics.itemsWithoutResponsible}</span>
                  <span className="text-sm text-gray-400">Itens s/ responsável</span>
                </div>
                <div className="flex items-center gap-4">
                  <AlertCircle className="w-5 h-5 text-red-500" />
                  <span className="text-2xl font-bold text-red-500 w-8">{metrics.actionsWithoutEvidence}</span>
                  <span className="text-sm text-gray-400">Ações s/ evidência</span>
                </div>
              </div>
            </div>

            {/* Coluna 4 - Riscos por setor (donut) */}
            <div className="block p-2 -m-2 rounded-xl flex flex-col justify-between">
              <div>
                <h3 className="text-[12px] font-bold text-gray-400 uppercase tracking-widest mb-3">Riscos por Setor</h3>
                <div className="h-32">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={summary.sectorPie} dataKey="value" innerRadius={28} outerRadius={50} stroke="none" paddingAngle={2}>
                        {summary.sectorPie.map((entry, idx) => (
                          <Cell key={idx} fill={entry.color} opacity={(entry as any).isEmpty ? 0.3 : 1} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{ backgroundColor: '#03060e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '6px', fontSize: '11px' }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-1.5 mt-2">
                  {summary.sectorPie.slice(0, 3).map((s, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: s.color }} />
                      <span className="text-[11px] text-gray-400 truncate flex-1">{s.name}</span>
                      <span className="text-[11px] font-bold text-gray-300">{s.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="relative z-10 flex flex-col sm:flex-row items-center gap-4 sm:gap-6 pt-2">
            <Link to="/relatorios">
              <button className="w-full sm:w-auto bg-[#7c3aed] hover:bg-[#6d28d9] px-6 py-3 rounded-lg text-white font-bold text-sm transition-all flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(124,58,237,0.5)]">
                Abrir Relatórios <ArrowRight className="w-4 h-4 ml-2" />
              </button>
            </Link>
            <Link to="/riscos" className="w-full sm:w-auto text-gray-300 hover:text-white font-medium text-sm flex items-center justify-center gap-2 group transition-colors">
              Ver riscos <ArrowRight className="w-4 h-4 text-gray-500 group-hover:text-white group-hover:translate-x-1 transition-all" />
            </Link>
          </div>
        </div>

        {/* Linha inferior */}
        <div className="grid grid-cols-1 lg:grid-cols-[1.3fr_1fr_1fr] gap-5">
          {/* Riscos que exigem ação */}
          <div className="bg-[#0a0f1a] border border-white/10 hover:border-[#7c3aed]/50 transition-all duration-300 rounded-xl flex flex-col overflow-hidden">
            <div className="px-5 py-0 border-b border-white/5 flex items-center justify-between bg-[#0b0f19] h-[55px]">
              <h3 className="text-[11px] font-bold text-[#b48bf8] uppercase tracking-wider">Riscos que exigem ação</h3>
              <Link to="/riscos" className="text-[11px] text-[#7c3aed] font-medium hover:underline">Ver todos</Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="text-[9px] text-gray-500 uppercase tracking-widest bg-[#03060e]">
                  <tr>
                    <th className="px-5 py-3 font-bold">Risco</th>
                    <th className="px-5 py-3 font-bold">Severidade</th>
                    <th className="px-5 py-3 font-bold">Setor</th>
                    <th className="px-5 py-3 font-bold text-right">Multa</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {summary.topRisks.length > 0 ? summary.topRisks.map(r => (
                    <tr key={r.id} className="hover:bg-white/[0.02] transition-colors">
                      <td className="px-5 py-3.5 text-gray-200 truncate max-w-[200px]">{r.titulo}</td>
                      <td className="px-5 py-3.5">
                        <span className="text-[10px] px-2 py-0.5 rounded font-bold uppercase tracking-wider border"
                          style={{
                            color: SEVERITY_COLORS[r.severidade],
                            borderColor: `${SEVERITY_COLORS[r.severidade]}33`,
                            backgroundColor: `${SEVERITY_COLORS[r.severidade]}1A`,
                          }}>
                          {r.severidade}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-[12px] text-gray-400">{r.setor}</td>
                      <td className="px-5 py-3.5 text-right text-[12px] text-red-400 font-mono">
                        {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }).format(r.multaEstimada)}
                      </td>
                    </tr>
                  )) : (
                    <tr><td colSpan={4} className="px-5 py-12 text-center text-[11px] text-gray-600 uppercase tracking-widest">Sem riscos abertos</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Próximas atividades */}
          <div className="bg-[#0a0f1a] border border-white/10 rounded-xl flex flex-col overflow-hidden">
            <div className="px-5 border-b border-white/5 flex items-center justify-between bg-[#0b0f19] h-[55px]">
              <h3 className="text-[11px] font-bold text-[#b48bf8] uppercase tracking-wider">Próximas atividades</h3>
            </div>
            <div className="p-4 space-y-3 max-h-80 overflow-y-auto custom-scrollbar">
              {summary.upcoming.length > 0 ? summary.upcoming.map(u => (
                <Link to={u.link} key={u.id} className="block group">
                  <div className="bg-white/[0.02] hover:bg-white/[0.04] border border-white/5 rounded-lg p-3 transition-colors">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[10px] uppercase tracking-widest font-bold text-purple-300">{u.origin}</span>
                      <span className="text-[10px] text-gray-500 font-mono">{u.date}</span>
                    </div>
                    <p className="text-[13px] text-gray-200 truncate group-hover:text-white">{u.title}</p>
                    <p className="text-[11px] text-gray-500 mt-0.5 truncate">{u.sector}</p>
                  </div>
                </Link>
              )) : (
                <div className="py-12 text-center text-[11px] text-gray-600 uppercase tracking-widest">Sem atividades programadas</div>
              )}
            </div>
          </div>

          {/* Atividades recentes */}
          <div className="bg-[#0a0f1a] border border-white/10 rounded-xl flex flex-col overflow-hidden">
            <div className="px-5 border-b border-white/5 flex items-center justify-between bg-[#0b0f19] h-[55px]">
              <h3 className="text-[11px] font-bold text-[#b48bf8] uppercase tracking-wider">Atividades recentes</h3>
            </div>
            <div className="p-4 space-y-3 max-h-80 overflow-y-auto custom-scrollbar">
              {summary.recent.length > 0 ? summary.recent.map(a => (
                <div key={a.id} className="flex items-start gap-3 group">
                  <div className="w-8 h-8 rounded-lg bg-purple-500/10 border border-purple-500/20 flex items-center justify-center shrink-0">
                    <Activity className="w-3.5 h-3.5 text-purple-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-widest text-purple-300">{a.type}</span>
                      <span className="text-[10px] text-gray-600">·</span>
                      <span className="text-[10px] text-gray-500">{a.status}</span>
                    </div>
                    <p className="text-[12px] text-gray-200 truncate group-hover:text-white">{a.desc}</p>
                    <p className="text-[10px] text-gray-600 mt-0.5">{new Date(a.when).toLocaleString('pt-BR')}</p>
                  </div>
                </div>
              )) : (
                <div className="py-12 text-center text-[11px] text-gray-600 uppercase tracking-widest">Nenhum evento ainda</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
