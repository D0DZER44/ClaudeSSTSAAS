/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Inspection, Risk, Action } from './types.ts';

export interface DashboardStats {
  totalInspections: number;
  criticalRisksOpen: number;
  pendingActions: number;
  actionsMissingEvidence: number;
  overdueActions: number;
  itemsNoResponsible: number;
  risksBySector: { name: string; value: number }[];
}

export interface OperationalReport {
  inspectionsCount: number;
  completedInspections: number;
  risksBySeverity: {
    critical: number;
    high: number;
    medium: number;
    low: number;
  };
  actionsPending: number;
  actionsCompleted: number;
  actionsMissingEvidence: number;
  financialExposure: number;
  risksBySector: { name: string; value: number }[];
  timestamp: number;
}

export interface OperationalMetrics {
  totalInspections: number;
  completedInspections: number;
  openCriticalRisks: number;
  openRisks: number;
  pendingActions: number;
  overdueActions: number;
  actionsWithoutEvidence: number;
  itemsWithoutResponsible: number;
  estimatedFinancialExposure: number;
  risksBySector: { name: string; value: number }[];
  actionsCompleted: number;
  maturityScore: number;
}

/**
 * Calcula as métricas operacionais consolidadas.
 */
export function getOperationalMetrics(state: {
  inspections: Inspection[];
  risks: Risk[];
  actions: Action[];
}): OperationalMetrics {
  const inspections = state.inspections || [];
  const risks = state.risks || [];
  const actions = state.actions || [];

  const nowStr = new Date().toISOString().split('T')[0];

  const totalInspections = Number(inspections.length) || 0;
  const completedInspections = Number(inspections.filter(i => i.status === 'Concluída').length) || 0;

  const openCriticalRisks = Number(risks.filter(r => r.status === 'Aberto' && r.severidade === 'Crítica').length) || 0;
  const openRisks = Number(risks.filter(r => r.status === 'Aberto').length) || 0;

  const pendingActions = Number(actions.filter(a => a.status === 'Pendente' || a.status === 'Em andamento').length) || 0;
  const actionsCompleted = Number(actions.filter(a => a.status === 'Concluída').length) || 0;

  const overdueActions = Number(actions.filter(a => a.status !== 'Concluída' && a.prazo < nowStr).length) || 0;
  const actionsWithoutEvidence = Number(actions.filter(a => !a.evidencias || a.evidencias.length === 0).length) || 0;

  const itemsWithoutResponsible = Number(
    actions.filter(a => !a.responsavel || a.responsavel === "A definir" || a.responsavel === "").length +
    inspections.filter(i => !i.responsavel || i.responsavel === "").length
  ) || 0;

  const estimatedFinancialExposure = Number(risks.reduce((total, r) => {
    if (r.status === 'Aberto') {
      return total + (Number(r.multaEstimada) || 0);
    }
    return total;
  }, 0)) || 0;

  const sectorMap: Record<string, number> = {};
  risks.forEach(r => {
    const nomeSetor = r.setor || "Geral";
    sectorMap[nomeSetor] = (sectorMap[nomeSetor] || 0) + 1;
  });
  const risksBySector = Object.entries(sectorMap)
    .map(([name, value]) => ({ name, value: Number(value) || 0 }))
    .sort((a, b) => b.value - a.value);

  const baseScore = 100;
  const penalties = (openCriticalRisks * 10) + (overdueActions * 5) + (actionsWithoutEvidence * 3);
  const maturityScore = Number(Math.max(0, baseScore - penalties)) || 0;

  return {
    totalInspections,
    completedInspections,
    openCriticalRisks,
    openRisks,
    pendingActions,
    overdueActions,
    actionsWithoutEvidence,
    itemsWithoutResponsible,
    estimatedFinancialExposure,
    risksBySector,
    actionsCompleted,
    maturityScore
  };
}

export function getDashboardStats(state: {
  inspections: Inspection[];
  risks: Risk[];
  actions: Action[];
}): DashboardStats {
  const inspections = state.inspections || [];
  const risks = state.risks || [];
  const actions = state.actions || [];

  const now = new Date();
  const todayStr = now.toISOString().split('T')[0];

  const totalInspections = Number(inspections.length) || 0;
  const criticalRisksOpen = Number(risks.filter(r => r.status === 'Aberto' && r.severidade === 'Crítica').length) || 0;
  const pendingActions = Number(actions.filter(a => a.status === 'Pendente' || a.status === 'Em andamento').length) || 0;

  const overdueActions = Number(actions.filter(a =>
    a.status !== 'Concluída' && a.prazo < todayStr
  ).length) || 0;

  const actionsMissingEvidence = Number(actions.filter(a =>
    (!a.evidencias || a.evidencias.length === 0)
  ).length) || 0;

  const itemsNoResponsible = Number(
    actions.filter(a => !a.responsavel || a.responsavel === "Consultor SST").length +
    inspections.filter(i => !i.responsavel).length
  ) || 0;

  const sectorMap: Record<string, number> = {};
  risks.forEach(r => {
    const nomeSetor = r.setor || "Geral";
    sectorMap[nomeSetor] = (sectorMap[nomeSetor] || 0) + 1;
  });
  const risksBySector = Object.entries(sectorMap)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);

  return {
    totalInspections,
    criticalRisksOpen,
    pendingActions,
    actionsMissingEvidence,
    overdueActions,
    itemsNoResponsible,
    risksBySector,
  };
}

export function generateOperationalReport(state: {
  inspections: Inspection[];
  risks: Risk[];
  actions: Action[];
}): OperationalReport {
  const inspections = state.inspections || [];
  const risks = state.risks || [];
  const actions = state.actions || [];

  const risksBySeverity = {
    low: risks.filter(r => r.severidade === 'Baixa').length,
    medium: risks.filter(r => r.severidade === 'Média').length,
    high: risks.filter(r => r.severidade === 'Alta').length,
    critical: risks.filter(r => r.severidade === 'Crítica').length,
  };

  const sectorMap: Record<string, number> = {};
  risks.forEach(r => {
    const nomeSetor = r.setor || "Geral";
    sectorMap[nomeSetor] = (sectorMap[nomeSetor] || 0) + 1;
  });
  const risksBySector = Object.entries(sectorMap)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);

  return {
    inspectionsCount: inspections.length,
    completedInspections: inspections.filter(i => i.status === 'Concluída').length,
    risksBySeverity,
    actionsPending: actions.filter(a => a.status === 'Pendente' || a.status === 'Em andamento').length,
    actionsCompleted: actions.filter(a => a.status === 'Concluída').length,
    actionsMissingEvidence: actions.filter(a => !a.evidencias || a.evidencias.length === 0).length,
    financialExposure: risks.reduce((acc, r) => acc + (r.status === 'Aberto' ? (r.multaEstimada || 0) : 0), 0),
    risksBySector,
    timestamp: Date.now()
  };
}
