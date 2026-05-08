/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  Inspection,
  Risk,
  Action,
  Evidence,
  Sector,
  Responsible,
} from './types.ts';
import {
  generateId,
  createRiskFromInspection,
  createActionFromRisk,
  getPriorityFromSeverity,
  estimateFineBySeverity
} from './engine.ts';

interface OperationalState {
  inspections: Inspection[];
  risks: Risk[];
  actions: Action[];
  evidences: Evidence[];
  sectors: Sector[];
  responsibles: Responsible[];
}

interface OperationalActions {
  createInspection: (data: Omit<Inspection, 'id' | 'createdAt' | 'updatedAt' | 'status' | 'hasNonConformity' | 'observacao'>) => void;
  completeInspection: (id: string) => void;
  completeInspectionWithNonConformity: (id: string, observacao: string) => void;
  createManualRisk: (data: Omit<Risk, 'id' | 'createdAt' | 'updatedAt' | 'status' | 'origem' | 'prioridade'>) => void;
  createManualAction: (data: Omit<Action, 'id' | 'createdAt' | 'updatedAt' | 'status' | 'evidencias' | 'origem'>) => void;
  addEvidence: (actionId: string, data: Omit<Evidence, 'id' | 'createdAt' | 'actionId'>) => void;
  completeAction: (id: string, evidenceDescription?: string) => void;
  addSector: (nome: string) => void;
  removeSector: (id: string) => void;
  addResponsible: (data: Omit<Responsible, 'id'>) => void;
  removeResponsible: (id: string) => void;
  resetAll: () => void;
}

export type OperationalStore = OperationalState & OperationalActions;

export const useOperationalStore = create<OperationalStore>()(
  persist(
    (set, get) => ({
      inspections: [],
      risks: [],
      actions: [],
      evidences: [],
      sectors: [],
      responsibles: [],

      resetAll: () => {
        set({
          inspections: [],
          risks: [],
          actions: [],
          evidences: [],
          sectors: [],
          responsibles: []
        });
      },

      createInspection: (data) => {
        const now = Date.now();
        const inspection: Inspection = {
          ...data,
          id: generateId('INSP'),
          status: 'Agendada',
          hasNonConformity: false,
          observacao: '',
          createdAt: now,
          updatedAt: now,
        };
        set((state) => ({ inspections: [...state.inspections, inspection] }));
      },

      completeInspection: (id) => {
        set((state) => ({
          inspections: state.inspections.map((insp) =>
            insp.id === id ? { ...insp, status: 'Concluída', updatedAt: Date.now() } : insp
          ),
        }));
      },

      completeInspectionWithNonConformity: (id, observacao) => {
        const state = get();
        const inspection = state.inspections.find((i) => i.id === id);

        if (!inspection) return;

        const updatedInspection: Inspection = {
          ...inspection,
          status: 'Concluída',
          hasNonConformity: true,
          observacao,
          updatedAt: Date.now(),
        };

        const existingRisk = state.risks.find((r) => r.inspectionId === id);
        const newRisks = [...state.risks];
        const newActions = [...state.actions];

        if (!existingRisk) {
          const risk = createRiskFromInspection(updatedInspection);
          if (risk) {
            newRisks.push(risk);
            const action = createActionFromRisk(risk);
            if (action) {
              newActions.push(action);
            }
          }
        }

        set({
          inspections: state.inspections.map((insp) => (insp.id === id ? updatedInspection : insp)),
          risks: newRisks,
          actions: newActions,
        });
      },

      createManualRisk: (data) => {
        const now = Date.now();
        const prioridade = getPriorityFromSeverity(data.severidade);
        const risk: Risk = {
          ...data,
          id: generateId('RSK'),
          status: 'Aberto',
          origem: 'manual',
          prioridade,
          multaEstimada: data.multaEstimada ?? estimateFineBySeverity(data.severidade),
          createdAt: now,
          updatedAt: now,
        };

        const action = createActionFromRisk(risk);
        set((state) => ({
          risks: [...state.risks, risk],
          actions: action ? [...state.actions, action] : state.actions,
        }));
      },

      createManualAction: (data) => {
        const now = Date.now();
        const action: Action = {
          ...data,
          id: generateId('ACT'),
          status: 'Pendente',
          evidencias: [],
          origem: 'manual',
          createdAt: now,
          updatedAt: now,
        };
        set((state) => ({ actions: [...state.actions, action] }));
      },

      addEvidence: (actionId, data) => {
        const now = Date.now();
        const evidence: Evidence = {
          ...data,
          id: generateId('EVD'),
          actionId,
          createdAt: now,
        };

        set((state) => ({
          evidences: [...state.evidences, evidence],
          actions: state.actions.map((act) =>
            act.id === actionId
              ? { ...act, evidencias: [...act.evidencias, evidence.descricao], updatedAt: now }
              : act
          ),
        }));
      },

      completeAction: (id, evidenceDescription) => {
        const now = Date.now();

        if (evidenceDescription) {
          const evidence: Evidence = {
            id: generateId('EVD'),
            actionId: id,
            tipo: 'validação',
            descricao: evidenceDescription,
            createdAt: now,
          };
          set((state) => ({
            evidences: [...state.evidences, evidence],
            actions: state.actions.map((act) =>
              act.id === id
                ? { ...act, evidencias: [...act.evidencias, evidence.descricao], updatedAt: now }
                : act
            ),
          }));
        }

        const action = get().actions.find((a) => a.id === id);
        if (!action) return;

        if (action.evidencias.length === 0 && !evidenceDescription) {
          throw new Error("Para concluir esta ação, anexe uma evidência.");
        }

        set((state) => ({
          actions: state.actions.map((act) =>
            act.id === id ? { ...act, status: 'Concluída', updatedAt: now, completedAt: now } : act
          ),
        }));
      },

      addSector: (nome) => {
        set((state) => ({
          sectors: [...state.sectors, { id: generateId('SEC'), nome }],
        }));
      },

      removeSector: (id) => {
        set((state) => ({
          sectors: state.sectors.filter(s => s.id !== id)
        }));
      },

      addResponsible: (data) => {
        set((state) => ({
          responsibles: [...state.responsibles, { ...data, id: generateId('RESP') }],
        }));
      },

      removeResponsible: (id) => {
        set((state) => ({
          responsibles: state.responsibles.filter(r => r.id !== id)
        }));
      },
    }),
    {
      name: 'operational-storage',
    }
  )
);
