/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { LayoutShell } from './components/LayoutShell.tsx';
import FloatingChat from './components/FloatingChat.tsx';

import DashboardPage from './pages/DashboardPage.tsx';
import InspecoesPage from './pages/InspecoesPage.tsx';
import RiscosPage from './pages/RiscosPage.tsx';
import AcoesPage from './pages/AcoesPage.tsx';
import RelatoriosPage from './pages/RelatoriosPage.tsx';
import ConfiguracoesPage from './pages/ConfiguracoesPage.tsx';

export default function App() {
  const location = useLocation();

  return (
    <LayoutShell>
      <div className="flex-1 overflow-y-auto custom-scrollbar">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className="h-full"
          >
            <Routes location={location}>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/inspecoes" element={<InspecoesPage />} />
              <Route path="/riscos" element={<RiscosPage />} />
              <Route path="/acoes" element={<AcoesPage />} />
              <Route path="/relatorios" element={<RelatoriosPage />} />
              <Route path="/configuracoes" element={<ConfiguracoesPage />} />
            </Routes>
          </motion.div>
        </AnimatePresence>
      </div>
      <FloatingChat />
    </LayoutShell>
  );
}
