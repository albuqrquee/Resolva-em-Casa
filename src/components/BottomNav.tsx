import React from 'react';
import { Home, ScanLine, ShieldAlert, GraduationCap, House, Wrench, Moon, Sun } from 'lucide-react';

export type AppTab = 'inicio' | 'scanner' | 'sos' | 'cursos' | 'minha-casa';

interface NavItem {
  id: AppTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'inicio', label: 'Início', icon: Home },
  { id: 'scanner', label: 'Scanner', icon: ScanLine },
  { id: 'sos', label: 'SOS', icon: ShieldAlert },
  { id: 'cursos', label: 'Cursos', icon: GraduationCap },
  { id: 'minha-casa', label: 'Minha casa', icon: House },
];

interface BottomNavProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  userEmail: string;
  isDark: boolean;
  onToggleDark: () => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onSelectTab,
  userEmail,
  isDark,
  onToggleDark,
}) => {
  return (
    <>
      {/* Navegação lateral em telas médias/grandes */}
      <aside
        aria-label="Navegação principal"
        className="hidden md:flex md:w-64 md:shrink-0 md:flex-col md:border-r md:border-slate-200 dark:md:border-slate-800 md:bg-white dark:md:bg-[#0D2342] md:min-h-screen md:sticky md:top-0 md:h-screen"
      >
        <div className="flex items-center justify-between gap-2 px-5 py-5 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0D2342] dark:bg-[#16345C] text-white">
              <Wrench className="h-4 w-4 text-[#F97316]" aria-hidden="true" />
            </div>
            <span className="font-display text-base font-bold tracking-tight text-[#0D2342] dark:text-white whitespace-nowrap truncate">
              Resolve em Casa
            </span>
          </div>
          <button
            type="button"
            onClick={onToggleDark}
            aria-label={isDark ? 'Ativar modo claro' : 'Ativar modo escuro'}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-500 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#16345C] cursor-pointer"
          >
            {isDark ? (
              <Sun className="h-4 w-4 text-[#F97316]" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`w-full min-h-[44px] flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-[#0D2342] dark:bg-[#EA580C] text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#16345C] hover:text-[#0D2342] dark:hover:text-white'
                }`}
              >
                <Icon
                  className={`h-5 w-5 shrink-0 ${
                    isActive
                      ? 'text-[#F97316] dark:text-white'
                      : item.id === 'sos'
                      ? 'text-[#EA580C]'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-slate-100 dark:border-slate-800 px-5 py-4">
          <p className="text-xs font-medium text-slate-400">Conta conectada</p>
          <p className="mt-0.5 truncate text-xs font-semibold text-[#0D2342] dark:text-slate-200">
            {userEmail}
          </p>
        </div>
      </aside>

      {/* Navegação inferior mobile-first (5 itens fixos no rodapé) */}
      <nav
        aria-label="Navegação inferior"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#0D2342]/95 backdrop-blur-md pb-safe"
      >
        <div className="grid grid-cols-5 h-16 items-center">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`min-h-[48px] flex flex-col items-center justify-center gap-1 px-1 transition-colors cursor-pointer ${
                  isActive
                    ? 'text-[#EA580C] dark:text-[#F97316]'
                    : 'text-slate-500 dark:text-slate-400 hover:text-[#0D2342] dark:hover:text-white'
                }`}
              >
                <Icon
                  className={`h-5 w-5 shrink-0 ${
                    isActive
                      ? 'text-[#EA580C] dark:text-[#F97316]'
                      : item.id === 'sos'
                      ? 'text-[#0D2342] dark:text-slate-200'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                />
                <span className="text-[11px] font-semibold tracking-tight whitespace-nowrap truncate max-w-full">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};
