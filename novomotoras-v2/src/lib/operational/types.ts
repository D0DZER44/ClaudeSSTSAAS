/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type InspectionStatus = "Agendada" | "Em andamento" | "Concluída" | "Atrasada";

export interface Inspection {
  id: string;
  titulo: string;
  setor: string;
  responsavel: string;
  status: InspectionStatus;
  data: string;
  hasNonConformity: boolean;
  observacao: string;
  createdAt: number;
  updatedAt: number;
}

export type RiskSeverity = "Baixa" | "Média" | "Alta" | "Crítica";
export type RiskPriority = "Baixa" | "Média" | "Alta" | "Crítica";
export type RiskStatus = "Aberto" | "Em análise" | "Resolvido";
export type RiskOrigin = "inspecao" | "manual" | "motor-operacional";

export interface Risk {
  id: string;
  inspectionId?: string;
  titulo: string;
  setor: string;
  severidade: RiskSeverity;
  prioridade: RiskPriority;
  status: RiskStatus;
  pacote: string;
  nr?: string;
  origem: RiskOrigin;
  multaEstimada: number;
  createdAt: number;
  updatedAt: number;
}

export type ActionStatus = "Pendente" | "Em andamento" | "Concluída" | "Vencida";
export type ActionPriority = "Baixa" | "Média" | "Alta" | "Crítica";
export type ActionOrigin = "risco" | "manual" | "motor-operacional";

export interface Action {
  id: string;
  riskId?: string;
  inspectionId?: string;
  titulo: string;
  responsavel: string;
  status: ActionStatus;
  prioridade: ActionPriority;
  prazo: string;
  evidencias: string[];
  origem: ActionOrigin;
  createdAt: number;
  updatedAt: number;
  completedAt?: number;
}

export interface Evidence {
  id: string;
  actionId: string;
  tipo: string;
  descricao: string;
  url?: string;
  createdAt: number;
}

export interface Sector {
  id: string;
  nome: string;
}

export interface Responsible {
  id: string;
  nome: string;
  email?: string;
}

export interface OperationalState {
  inspections: Inspection[];
  risks: Risk[];
  actions: Action[];
  evidences: Evidence[];
  sectors: Sector[];
  responsibles: Responsible[];
}
