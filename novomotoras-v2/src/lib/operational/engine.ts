/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  Inspection,
  Risk,
  Action,
  RiskSeverity,
  ActionPriority,
} from './types.ts';

/**
 * Motor de regras puras do sistema SST.
 */

/**
 * Gera um ID único com prefixo.
 */
export function generateId(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).substring(2, 11)}`;
}

/**
 * Mapeia severidade de risco para prioridade de ação.
 */
export function getPriorityFromSeverity(severidade: RiskSeverity): ActionPriority {
  switch (severidade) {
    case "Crítica": return "Crítica";
    case "Alta": return "Alta";
    case "Média": return "Média";
    case "Baixa": return "Baixa";
    default: return "Baixa";
  }
}

/**
 * Calcula o prazo de uma ação baseando-se na prioridade.
 */
export function getDeadlineByPriority(prioridade: ActionPriority): string {
  const date = new Date();

  switch (prioridade) {
    case "Crítica":
      date.setDate(date.getDate() + 1);
      break;
    case "Alta":
      date.setDate(date.getDate() + 3);
      break;
    case "Média":
      date.setDate(date.getDate() + 7);
      break;
    case "Baixa":
      date.setDate(date.getDate() + 15);
      break;
    default:
      date.setDate(date.getDate() + 15);
  }

  return date.toISOString().split('T')[0];
}

/**
 * Estima o valor da multa baseando-se na severidade.
 */
export function estimateFineBySeverity(severidade: RiskSeverity): number {
  switch (severidade) {
    case "Crítica": return 35000;
    case "Alta": return 15000;
    case "Média": return 5000;
    case "Baixa": return 1500;
    default: return 0;
  }
}

/**
 * Cria um objeto de risco a partir de uma inspeção negativa.
 */
export function createRiskFromInspection(inspection: Inspection): Risk | null {
  if (inspection.hasNonConformity !== true) {
    return null;
  }

  const severidade: RiskSeverity = "Alta";
  const now = Date.now();

  return {
    id: generateId('RSK'),
    inspectionId: inspection.id,
    titulo: "Não conformidade identificada em inspeção",
    setor: inspection.setor,
    severidade: severidade,
    prioridade: getPriorityFromSeverity(severidade),
    status: "Aberto",
    pacote: "Base SST",
    origem: "motor-operacional",
    multaEstimada: estimateFineBySeverity(severidade),
    createdAt: now,
    updatedAt: now
  };
}

/**
 * Cria uma ação a partir de um risco identificado (Alta/Crítica).
 */
export function createActionFromRisk(risk: Risk): Action | null {
  if (risk.severidade !== "Alta" && risk.severidade !== "Crítica") {
    return null;
  }

  const now = Date.now();
  const prioridade = risk.prioridade;

  return {
    id: generateId('ACT'),
    riskId: risk.id,
    inspectionId: risk.inspectionId,
    titulo: "Corrigir risco identificado",
    responsavel: "Consultor SST",
    status: "Pendente",
    prioridade: prioridade,
    prazo: getDeadlineByPriority(prioridade),
    evidencias: [],
    origem: "motor-operacional",
    createdAt: now,
    updatedAt: now
  };
}

/**
 * Verifica se uma ação pode ser concluída (exige evidência).
 */
export function canCompleteAction(action: Action): boolean {
  return action.evidencias.length > 0;
}
