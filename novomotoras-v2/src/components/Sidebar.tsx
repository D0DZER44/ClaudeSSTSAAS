/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Home, ClipboardCheck, Activity, AlertTriangle,
  FileText, Settings, LogOut, Moon, Sun
} from 'lucide-react';
import { useOperationalStore } from '../lib/operational/useOperationalStore.ts';
import { cn } from '../lib/utils.ts';

interface NavItem {
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
  badge?: string | number;
  color?: string;
}

const buildNavGroups = (pendingCount: number): NavItem[][] => ([
  [
    { name: 'Visão Geral', href: '/', icon: Home },
    { name: 'Inspeções', href: '/inspecoes', icon: ClipboardCheck },
    { name: 'Riscos', href: '/riscos', icon: AlertTriangle },
  ],
  [
    { name: 'Ações', href: '/acoes', icon: Activity, badge: pendingCount > 0 ? pendingCount : undefined },
  ],
  [
    { name: 'Relatórios', href: '/relatorios', icon: FileText },
    { name: 'Configurações', href: '/configuracoes', icon: Settings },
  ],
]);

interface SidebarProps {
  onClose?: () => void;
}

export function Sidebar({ onClose }: SidebarProps) {
  const location = useLocation();
  const pathname = location.pathname;
  const [isDark, setIsDark] = useState(true);
  const { actions } = useOperationalStore();
  const pendingActions = actions.filter(a => a.status === 'Pendente' || a.status === 'Em andamento').length;

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.remove('theme-light');
    } else {
      document.documentElement.classList.add('theme-light');
    }
  }, [isDark]);

  const navGroups = buildNavGroups(pendingActions);
  const items = navGroups.flat();

  return (
    <aside className="w-[260px] flex-shrink-0 flex flex-col h-screen bg-[#0b0f19] border-r border-white/5 sticky top-0 print:hidden">
      {/* Logo */}
      <div className="p-6 pb-4">
        <Link to="/" className="flex items-center gap-3" onClick={onClose}>
          <div className="w-9 h-9 rounded-lg flex items-center justify-center shadow-lg bg-gradient-to-br from-[#121826] to-[#1e1a30] border border-purple-500/30 overflow-hidden relative shrink-0">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-5 h-5 text-purple-400">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
          </div>
          <div>
            <h1 className="font-bold text-white text-xl tracking-tight leading-tight">Apex Ops</h1>
            <p className="text-[9px] text-gray-500 uppercase tracking-widest font-bold">SST Inteligência</p>
          </div>
        </Link>
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1 scrollbar-none">
        {items.map((item) => {
          const isActive =
            (item.href === '/' && pathname === '/') ||
            (item.href !== '/' && pathname.startsWith(item.href));
          const Icon = item.icon;
          return (
            <Link
              key={item.name}
              to={item.href}
              onClick={onClose}
              className={cn(
                "flex items-center justify-between px-3 py-2.5 rounded-lg text-[13px] font-medium transition-all duration-200",
                isActive
                  ? "bg-purple-500/10 text-purple-400 font-bold border border-purple-500/10"
                  : "text-gray-400 hover:text-gray-200 hover:bg-white/5 border border-transparent"
              )}
            >
              <div className="flex items-center gap-3 w-full">
                <Icon
                  className="w-[18px] h-[18px] shrink-0"
                  style={{ color: isActive ? '#c084fc' : undefined }}
                />
                <span className="truncate">{item.name}</span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {item.badge !== undefined && (
                  <span
                    className={cn(
                      "text-[9px] px-1.5 py-0.5 rounded border font-bold uppercase tracking-wider",
                      typeof item.badge === 'string'
                        ? "bg-purple-500/10 text-purple-400 border-purple-500/20"
                        : "bg-white/5 text-gray-300 border-white/10"
                    )}
                  >
                    {item.badge}
                  </span>
                )}
              </div>
            </Link>
          );
        })}
      </div>

      {/* User profile */}
      <div className="p-4 border-t border-white/5 bg-[#121826]/30 pb-12">
        <div className="flex items-center gap-3 mb-4 px-2 cursor-pointer hover:bg-white/5 p-2 rounded-lg transition-colors -mx-2">
          <div className="w-9 h-9 shrink-0 rounded-full bg-gradient-to-tr from-purple-700 to-purple-500 border border-white/10 flex items-center justify-center text-white text-xs font-bold">
            RO
          </div>
          <div className="flex-1 overflow-hidden">
            <p className="text-sm font-bold text-white truncate">Rafael Oliveira</p>
            <p className="text-[10px] uppercase tracking-wider text-gray-500 truncate font-medium">Administrador</p>
          </div>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4 text-gray-500">
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </div>

        <div className="flex items-center gap-2 px-2">
          <button className="flex items-center gap-2 text-xs font-medium text-gray-400 hover:text-red-400 hover:bg-red-400/10 px-2 py-1.5 rounded-md transition-colors flex-1 -ml-2">
            <LogOut className="w-3.5 h-3.5" />
            Sair
          </button>

          <div className="flex items-center bg-[#0b0f19] rounded-full p-0.5 border border-white/10 shadow-sm shrink-0">
            <button
              onClick={() => setIsDark(true)}
              className={cn(
                "p-1.5 rounded-full transition-all",
                isDark
                  ? "bg-[#1e1a30] text-purple-400 border border-purple-500/30"
                  : "text-gray-500 hover:text-gray-300"
              )}
            >
              <Moon className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setIsDark(false)}
              className={cn(
                "p-1.5 rounded-full transition-all",
                !isDark
                  ? "bg-white text-gray-900 shadow border border-gray-200"
                  : "text-gray-500 hover:text-gray-300"
              )}
            >
              <Sun className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
