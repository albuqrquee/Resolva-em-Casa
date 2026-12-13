import React, { useMemo, useState } from 'react';
import {
  Search,
  X,
  ScanLine,
  ShieldAlert,
  GraduationCap,
  Ruler,
  House,
  ShowerHead,
  Droplets,
  Frame,
  Tv,
  Wrench,
  Waves,
  Drill,
  PlugZap,
  PaintRoller,
  CheckCircle2,
  ChevronRight,
  Bookmark,
} from 'lucide-react';
import { REPAIR_GUIDES, type RepairGuide } from '../data/guides';
import type { AccountRepairRecord } from '../lib/supabase/types';
import { MascotBubble } from './MascotBubble';
import type { AppTab } from './BottomNav';

interface HomeViewProps {
  displayName: string;
  repairs: Record<string, AccountRepairRecord>;
  onNavigateTab: (tab: AppTab) => void;
  onOpenRuler: () => void;
  onSelectGuide: (guide: RepairGuide) => void;
  onToggleFavorite: (guideId: string) => void;
}

const GUIDE_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  'chuveiro-frio': ShowerHead,
  'pia-entupida': Waves,
  'pendurar-quadro': Frame,
  'tv-na-parede': Tv,
  'torneira-pingando': Droplets,
  descarga: Wrench,
  'furar-parede': Drill,
  'trocar-tomada': PlugZap,
  'pintar-parede': PaintRoller,
};

export const HomeView: React.FC<HomeViewProps> = ({
  displayName,
  repairs,
  onNavigateTab,
  onOpenRuler,
  onSelectGuide,
  onToggleFavorite,
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredGuides = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return REPAIR_GUIDES;
    return REPAIR_GUIDES.filter(
      (guide) =>
        guide.title.toLowerCase().includes(q) ||
        guide.category.toLowerCase().includes(q) ||
        guide.keywords.some((kw) => kw.toLowerCase().includes(q))
    );
  }, [searchQuery]);

  return (
    <div className="space-y-5">
      {/* Saudação do mascote em balão laranja */}
      <MascotBubble
        pose="welcome"
        compact
        message={`Fala, ${displayName}! O que precisa resolver hoje? Digita aí embaixo ou escolhe um guia.`}
      />

      {/* Busca por problema */}
      <div className="relative">
        <label htmlFor="home-search" className="sr-only">
          Buscar problema
        </label>
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        />
        <input
          id="home-search"
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Qual o problema? Ex: chuveiro, pia, tomada..."
          className="w-full min-h-[48px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D2342] pl-11 pr-10 py-3 text-sm text-[#0D2342] dark:text-white placeholder:text-slate-400 focus:border-[#EA580C] focus:outline-none focus:ring-2 focus:ring-[#EA580C]/20 transition-colors"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            aria-label="Limpar busca"
            className="absolute right-2 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-[#16345C] hover:text-[#0D2342] dark:hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Botão do scanner e banner compacto de SOS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
        <button
          type="button"
          onClick={() => onNavigateTab('scanner')}
          className="lg:col-span-6 min-h-[52px] flex items-center justify-between gap-3 rounded-xl bg-[#EA580C] px-4 py-3 text-left text-white hover:bg-[#dc4f07] active:scale-[0.99] transition-all cursor-pointer"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/15">
              <ScanLine className="h-5 w-5 text-white" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold leading-tight whitespace-nowrap truncate">
                Escanear problema
              </p>
              <p className="text-xs text-orange-100 truncate">
                Foto ou vídeo curto com diagnóstico
              </p>
            </div>
          </div>
          <ChevronRight className="h-5 w-5 shrink-0 text-white/90" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('sos')}
          className="lg:col-span-6 min-h-[52px] flex items-center justify-between gap-3 rounded-xl bg-[#0D2342] dark:bg-[#16345C] px-4 py-3 text-left text-white hover:opacity-95 active:scale-[0.99] transition-all cursor-pointer"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EA580C]/20">
              <ShieldAlert className="h-5 w-5 text-[#F97316]" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold leading-tight whitespace-nowrap truncate">
                SOS Emergência
              </p>
              <p className="text-xs text-slate-300 truncate">
                Cano estourado, queda de fase ou chave quebrada
              </p>
            </div>
          </div>
          <span className="text-xs font-semibold text-[#F97316] whitespace-nowrap shrink-0">
            Abrir
          </span>
        </button>
      </div>

      {/* Três atalhos: Cursos, Nível / Régua e Minha casa */}
      <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
        <button
          type="button"
          onClick={() => onNavigateTab('cursos')}
          className="min-h-[68px] flex flex-col items-center justify-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D2342] px-2 py-3 text-center hover:border-[#0D2342]/40 dark:hover:border-slate-500 active:scale-[0.99] transition-all cursor-pointer"
        >
          <GraduationCap className="h-5 w-5 text-[#0D2342] dark:text-white" aria-hidden="true" />
          <span className="text-xs font-semibold text-[#0D2342] dark:text-white whitespace-nowrap">
            Cursos
          </span>
        </button>

        <button
          type="button"
          onClick={onOpenRuler}
          className="min-h-[68px] flex flex-col items-center justify-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D2342] px-2 py-3 text-center hover:border-[#EA580C]/50 active:scale-[0.99] transition-all cursor-pointer"
        >
          <Ruler className="h-5 w-5 text-[#EA580C]" aria-hidden="true" />
          <span className="text-xs font-semibold text-[#0D2342] dark:text-white whitespace-nowrap">
            Nível / Régua
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('minha-casa')}
          className="min-h-[68px] flex flex-col items-center justify-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D2342] px-2 py-3 text-center hover:border-[#0D2342]/40 dark:hover:border-slate-500 active:scale-[0.99] transition-all cursor-pointer"
        >
          <House className="h-5 w-5 text-[#0D2342] dark:text-white" aria-hidden="true" />
          <span className="text-xs font-semibold text-[#0D2342] dark:text-white whitespace-nowrap">
            Minha casa
          </span>
        </button>
      </div>

      {/* 9 guias em cartões compactos */}
      <section aria-labelledby="guias-heading" className="space-y-3">
        <div className="flex items-baseline justify-between">
          <h2 id="guias-heading" className="font-display text-base font-bold text-[#0D2342] dark:text-white">
            Guias de reparo
          </h2>
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
            {filteredGuides.length} de {REPAIR_GUIDES.length}
          </span>
        </div>

        {filteredGuides.length === 0 ? (
          <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D2342] p-6 text-center space-y-2">
            <p className="text-sm font-semibold text-[#0D2342] dark:text-white">
              Nenhum guia encontrado para &ldquo;{searchQuery}&rdquo;
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Tente outro termo ou use o scanner para identificar o reparo.
            </p>
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="mt-1 inline-flex min-h-[40px] items-center justify-center rounded-lg px-4 py-2 text-xs font-semibold text-[#EA580C] hover:bg-orange-50 dark:hover:bg-[#16345C] cursor-pointer"
            >
              Mostrar todos os 9 guias
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3">
            {filteredGuides.map((guide) => {
              const Icon = GUIDE_ICONS[guide.id] ?? Wrench;
              const isDone = Boolean(repairs[guide.id]?.completed);
              const isFav = Boolean(repairs[guide.id]?.favorite);

              return (
                <div
                  key={guide.id}
                  className="min-h-[68px] flex items-center rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D2342] hover:border-[#0D2342]/40 dark:hover:border-slate-500 transition-all"
                >
                  <button
                    type="button"
                    onClick={() => onSelectGuide(guide)}
                    className="min-h-[68px] flex flex-1 min-w-0 items-center gap-3 p-3.5 text-left cursor-pointer"
                  >
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
                        isDone
                          ? 'bg-[#EA580C]/15 text-[#EA580C]'
                          : 'bg-[#0D2342]/6 dark:bg-[#16345C] text-[#0D2342] dark:text-white'
                      }`}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <h3 className="text-sm font-bold text-[#0D2342] dark:text-white truncate">
                          {guide.title}
                        </h3>
                        {isDone && (
                          <CheckCircle2
                            className="h-4 w-4 shrink-0 text-[#EA580C]"
                            aria-label="Concluído"
                          />
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap truncate">
                        {guide.category} · {guide.duration}
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleFavorite(guide.id)}
                    aria-label={isFav ? `Remover ${guide.title} dos favoritos` : `Favoritar ${guide.title}`}
                    className="mr-1.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-[#16345C] cursor-pointer"
                  >
                    <Bookmark
                      className={`h-4 w-4 ${
                        isFav ? 'fill-[#EA580C] text-[#EA580C]' : 'text-slate-400'
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
