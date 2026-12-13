import React, { useState } from 'react';
import {
  Award,
  Bookmark,
  CheckCircle2,
  CheckSquare,
  ChevronRight,
  Clock,
  FileText,
  Headphones,
  KeyRound,
  LogOut,
  Moon,
  ScanLine,
  ShieldCheck,
  Square,
  Sun,
  Trophy,
  Wrench,
} from 'lucide-react';
import { REPAIR_GUIDES, type RepairGuide } from '../data/guides';
import {
  ACHIEVEMENTS,
  MAINTENANCE_TASKS,
  TOOLBOX_ITEMS,
  computeAccountProgress,
} from '../data/gamification';
import type {
  AccountDataBundle,
  HomeInventory,
  HomeVoltage,
} from '../lib/supabase/types';
import { MascotBubble } from './MascotBubble';

type MyHomeSubTab = 'resumo' | 'inventario' | 'manutencao' | 'ferramentas';

interface MyHomeViewProps {
  accountData: AccountDataBundle;
  isOwner: boolean;
  isDark: boolean;
  onToggleDark: () => void;
  onUpdateProfile: (
    patch: Partial<{
      display_name: string;
      home_voltage: HomeVoltage;
      water_shutoff_note: string;
      breaker_note: string;
      inventory: HomeInventory;
    }>
  ) => void;
  onCompleteMaintenance: (taskId: string) => void;
  onToggleToolboxItem: (toolId: string) => void;
  onSelectGuide: (guide: RepairGuide) => void;
  onOpenSellerArea: () => void;
  onOpenSupport: () => void;
  onOpenTerms: () => void;
  onSignOut: () => void;
}

function getDaysSince(iso: string | null): number | null {
  if (!iso) return null;
  const diff = Date.now() - new Date(iso).getTime();
  return Math.max(0, Math.floor(diff / (1000 * 60 * 60 * 24)));
}

export const MyHomeView: React.FC<MyHomeViewProps> = ({
  accountData,
  isOwner,
  isDark,
  onToggleDark,
  onUpdateProfile,
  onCompleteMaintenance,
  onToggleToolboxItem,
  onSelectGuide,
  onOpenSellerArea,
  onOpenSupport,
  onOpenTerms,
  onSignOut,
}) => {
  const { profile, repairs, maintenance, toolbox, diagnostics } = accountData;
  const [subTab, setSubTab] = useState<MyHomeSubTab>('resumo');

  const [name, setName] = useState(profile.display_name);
  const [voltage, setVoltage] = useState<HomeVoltage>(profile.home_voltage);
  const [shutoff, setShutoff] = useState(profile.water_shutoff_note);
  const [breaker, setBreaker] = useState(profile.breaker_note);
  const [acModel, setAcModel] = useState(profile.inventory.ac_model);
  const [showerType, setShowerType] = useState(profile.inventory.shower_type);
  const [washerBrand, setWasherBrand] = useState(profile.inventory.washer_brand);
  const [extraNotes, setExtraNotes] = useState(profile.inventory.extra_notes);
  const [savedNotice, setSavedNotice] = useState(false);

  const progress = computeAccountProgress(accountData);
  const favoriteGuides = REPAIR_GUIDES.filter((g) => Boolean(repairs[g.id]?.favorite));

  const ownedTools = TOOLBOX_ITEMS.filter((item) => Boolean(toolbox[item.id]?.owned));
  const missingTools = TOOLBOX_ITEMS.filter((item) => !toolbox[item.id]?.owned);

  const handleSaveInventory = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      display_name: name.trim() || 'Morador',
      home_voltage: voltage,
      water_shutoff_note: shutoff,
      breaker_note: breaker,
      inventory: {
        ac_model: acModel,
        shower_type: showerType,
        washer_brand: washerBrand,
        extra_notes: extraNotes,
      },
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-2">
        <h1 className="font-display text-xl font-bold text-[#0D2342] dark:text-white">
          Minha casa
        </h1>
        <span className="text-xs font-bold text-[#EA580C] tabular-nums">
          Nível {progress.currentLevel.level} · {progress.xp} XP
        </span>
      </div>

      {/* Sub-abas para manter pouca informação por tela */}
      <div className="grid grid-cols-4 gap-1 rounded-xl bg-slate-200/70 dark:bg-[#0D2342] p-1 border border-transparent dark:border-slate-700">
        {(
          [
            { id: 'resumo', label: 'Nível' },
            { id: 'inventario', label: 'Inventário' },
            { id: 'manutencao', label: 'Manutenção' },
            { id: 'ferramentas', label: 'Caixa' },
          ] as Array<{ id: MyHomeSubTab; label: string }>
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSubTab(tab.id)}
            className={`min-h-[40px] rounded-lg px-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap truncate ${
              subTab === tab.id
                ? 'bg-white dark:bg-[#EA580C] text-[#0D2342] dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-[#0D2342] dark:hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* SUB-ABA 1: NÍVEL, CONQUISTAS, FAVORITOS, ECONOMIA E CONTA */}
      {subTab === 'resumo' && (
        <div className="space-y-4">
          {/* Cartão de nível */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-[#0D2342] p-5 text-white space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#F97316]">
                  Patente atual · Nível {progress.currentLevel.level} de 5
                </p>
                <h2 className="mt-0.5 font-display text-lg font-bold text-white text-balance">
                  {progress.currentLevel.title}
                </h2>
              </div>
              <Trophy className="h-7 w-7 shrink-0 text-[#F97316]" aria-hidden="true" />
            </div>

            <div className="space-y-1.5">
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/15">
                <div
                  style={{ width: `${progress.levelProgressPct}%` }}
                  className="h-full rounded-full bg-[#EA580C] transition-all duration-300"
                />
              </div>
              <p className="text-xs text-slate-300 tabular-nums">
                {progress.nextLevel
                  ? `${progress.xp} XP · Faltam ${
                      progress.nextLevel.minXp - progress.xp
                    } XP para "${progress.nextLevel.title}"`
                  : `${progress.xp} XP · Nível máximo alcançado!`}
              </p>
            </div>
          </div>

          {/* Métricas de progresso, reparos e economia */}
          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D2342] p-3.5">
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Economizado
              </p>
              <p className="mt-1 text-base sm:text-lg font-extrabold text-[#EA580C] tabular-nums">
                R$ {progress.totalSavedBrl}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D2342] p-3.5">
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Reparos
              </p>
              <p className="mt-1 text-base sm:text-lg font-extrabold text-[#0D2342] dark:text-white tabular-nums">
                {progress.completedRepairsCount}/{progress.totalRepairsCount}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D2342] p-3.5">
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Progresso
              </p>
              <p className="mt-1 text-base sm:text-lg font-extrabold text-[#0D2342] dark:text-white tabular-nums">
                {progress.overallProgressPct}%
              </p>
            </div>
          </div>

          {/* Favoritos */}
          <section className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D2342] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bookmark className="h-4 w-4 text-[#EA580C]" aria-hidden="true" />
                <h3 className="font-display text-sm font-bold text-[#0D2342] dark:text-white">
                  Guias favoritos
                </h3>
              </div>
              <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {favoriteGuides.length}
              </span>
            </div>

            {favoriteGuides.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Toque no marcador em qualquer guia no Início para deixar aqui à mão.
              </p>
            ) : (
              <div className="space-y-2">
                {favoriteGuides.map((guide) => (
                  <button
                    key={guide.id}
                    type="button"
                    onClick={() => onSelectGuide(guide)}
                    className="w-full min-h-[44px] flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#08172E] px-3.5 py-2.5 text-left hover:border-[#EA580C] cursor-pointer"
                  >
                    <div>
                      <p className="text-sm font-bold text-[#0D2342] dark:text-white">
                        {guide.title}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {guide.category} · {guide.duration}
                      </p>
                    </div>
                    <ChevronRight className="h-4 w-4 text-slate-400" aria-hidden="true" />
                  </button>
                ))}
              </div>
            )}
          </section>

          {/* Conquistas */}
          <section className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D2342] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Award className="h-4 w-4 text-[#EA580C]" aria-hidden="true" />
                <h3 className="font-display text-sm font-bold text-[#0D2342] dark:text-white">
                  Conquistas
                </h3>
              </div>
              <span className="text-xs font-semibold text-[#EA580C] tabular-nums">
                {progress.unlockedAchievementsCount}/{ACHIEVEMENTS.length}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {ACHIEVEMENTS.map((ach) => {
                const unlocked = ach.isUnlocked(accountData);
                return (
                  <div
                    key={ach.id}
                    className={`rounded-xl border p-3 ${
                      unlocked
                        ? 'border-[#EA580C]/40 bg-orange-50/70 dark:bg-[#EA580C]/15'
                        : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#08172E] opacity-70'
                    }`}
                  >
                    <p
                      className={`text-xs font-bold ${
                        unlocked
                          ? 'text-[#EA580C] dark:text-orange-300'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {unlocked ? 'Desbloqueada · ' : 'Bloqueada · '}
                      {ach.title}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-300 leading-snug">
                      {ach.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Diagnósticos salvos do scanner por conta */}
          {diagnostics.length > 0 && (
            <section className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D2342] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ScanLine className="h-4 w-4 text-[#EA580C]" aria-hidden="true" />
                  <h3 className="font-display text-sm font-bold text-[#0D2342] dark:text-white">
                    Diagnósticos do scanner
                  </h3>
                </div>
                <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  {diagnostics.length}
                </span>
              </div>

              <div className="space-y-2">
                {diagnostics.slice(0, 5).map((diag) => (
                  <div
                    key={diag.id}
                    className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#08172E] px-3.5 py-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-bold text-[#0D2342] dark:text-white truncate">
                        {diag.diagnosis_title}
                      </p>
                      <span className="text-[11px] font-bold text-[#EA580C] shrink-0 tabular-nums">
                        Risco {diag.risk_score}/10
                      </span>
                    </div>
                    {diag.diagnosis_summary && (
                      <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                        {diag.diagnosis_summary}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Conta, Aparência e Sair */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D2342] p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  E-mail liberado pela Cakto
                </p>
                <p className="text-sm font-bold text-[#0D2342] dark:text-white break-all">
                  {profile.email}
                </p>
              </div>
              <ShieldCheck className="h-5 w-5 shrink-0 text-[#0D2342] dark:text-[#F97316]" aria-hidden="true" />
            </div>

            <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                {isDark ? (
                  <Moon className="h-4 w-4 text-[#F97316]" aria-hidden="true" />
                ) : (
                  <Sun className="h-4 w-4 text-[#EA580C]" aria-hidden="true" />
                )}
                <span className="font-semibold">Tema da tela</span>
              </div>
              <button
                type="button"
                onClick={onToggleDark}
                className="min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-[#16345C] px-3.5 py-1.5 text-xs font-semibold text-[#0D2342] dark:text-white cursor-pointer"
              >
                {isDark ? 'Modo escuro' : 'Modo claro'}
              </button>
            </div>
          </div>

          {/* Acesso exclusivo à Área do vendedor (apenas conta do dono) */}
          {isOwner && (
            <button
              type="button"
              onClick={onOpenSellerArea}
              className="w-full min-h-[48px] flex items-center justify-between rounded-xl border border-[#EA580C] bg-[#0D2342] px-4 py-3 text-left text-white hover:opacity-95 cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <KeyRound className="h-4 w-4 text-[#F97316]" aria-hidden="true" />
                <div>
                  <p className="text-sm font-bold">Área do vendedor (Dono)</p>
                  <p className="text-[11px] text-slate-300">
                    Compradores, mensagem única, suporte e webhook Cakto
                  </p>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-[#F97316]" aria-hidden="true" />
            </button>
          )}

          {/* Suporte e Termos de uso e Privacidade dentro do app */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onOpenSupport}
              className="min-h-[46px] flex items-center justify-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D2342] px-3 py-2.5 text-xs font-semibold text-[#0D2342] dark:text-white hover:border-[#EA580C] cursor-pointer"
            >
              <Headphones className="h-4 w-4 text-[#EA580C]" aria-hidden="true" />
              <span>Suporte</span>
            </button>

            <button
              type="button"
              onClick={onOpenTerms}
              className="min-h-[46px] flex items-center justify-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D2342] px-3 py-2.5 text-xs font-semibold text-[#0D2342] dark:text-white hover:border-[#EA580C] cursor-pointer"
            >
              <FileText className="h-4 w-4 text-[#EA580C]" aria-hidden="true" />
              <span>Termos e Privacidade</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onSignOut}
            className="w-full min-h-[46px] flex items-center justify-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D2342] px-4 py-2.5 text-sm font-semibold text-[#0D2342] dark:text-white hover:bg-slate-100 dark:hover:bg-[#16345C] cursor-pointer"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>Sair da conta</span>
          </button>
        </div>
      )}

      {/* SUB-ABA 2: INVENTÁRIO DA CASA */}
      {subTab === 'inventario' && (
        <div className="space-y-4">
          <MascotBubble
            pose="welcome"
            compact
            message="Anota modelo do chuveiro, ar-condicionado e máquina de lavar. Na hora de comprar peça na loja, você já tem tudo no bolso."
          />

          <form
            onSubmit={handleSaveInventory}
            className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D2342] p-4 space-y-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="inv-name"
                  className="block text-xs font-semibold text-[#0D2342] dark:text-slate-200 mb-1"
                >
                  Seu nome
                </label>
                <input
                  id="inv-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#08172E] px-3.5 py-2 text-sm text-[#0D2342] dark:text-white focus:border-[#EA580C] focus:outline-none"
                />
              </div>

              <div>
                <span className="block text-xs font-semibold text-[#0D2342] dark:text-slate-200 mb-1">
                  Tensão padrão da casa
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['127V', '220V', 'Bivolt'] as HomeVoltage[]).map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setVoltage(option)}
                      className={`min-h-[44px] rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                        voltage === option
                          ? 'border-[#0D2342] dark:border-[#EA580C] bg-[#0D2342] dark:bg-[#EA580C] text-white'
                          : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#08172E] text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label
                htmlFor="inv-ac"
                className="block text-xs font-semibold text-[#0D2342] dark:text-slate-200 mb-1"
              >
                Modelo do ar-condicionado
              </label>
              <input
                id="inv-ac"
                type="text"
                value={acModel}
                onChange={(e) => setAcModel(e.target.value)}
                placeholder="Ex: LG Dual Inverter 12.000 BTUs (220V)"
                className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#08172E] px-3.5 py-2 text-sm text-[#0D2342] dark:text-white placeholder:text-slate-400 focus:border-[#EA580C] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="inv-shower"
                className="block text-xs font-semibold text-[#0D2342] dark:text-slate-200 mb-1"
              >
                Tipo / modelo de chuveiro
              </label>
              <input
                id="inv-shower"
                type="text"
                value={showerType}
                onChange={(e) => setShowerType(e.target.value)}
                placeholder="Ex: Lorenzetti Acqua Duo 220V 7800W"
                className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#08172E] px-3.5 py-2 text-sm text-[#0D2342] dark:text-white placeholder:text-slate-400 focus:border-[#EA580C] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="inv-washer"
                className="block text-xs font-semibold text-[#0D2342] dark:text-slate-200 mb-1"
              >
                Marca / modelo da máquina de lavar
              </label>
              <input
                id="inv-washer"
                type="text"
                value={washerBrand}
                onChange={(e) => setWasherBrand(e.target.value)}
                placeholder="Ex: Brastemp BWK12AB 12 kg"
                className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#08172E] px-3.5 py-2 text-sm text-[#0D2342] dark:text-white placeholder:text-slate-400 focus:border-[#EA580C] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="inv-shutoff"
                  className="block text-xs font-semibold text-[#0D2342] dark:text-slate-200 mb-1"
                >
                  Onde fica o registro geral
                </label>
                <input
                  id="inv-shutoff"
                  type="text"
                  value={shutoff}
                  onChange={(e) => setShutoff(e.target.value)}
                  placeholder="Ex: Área de serviço"
                  className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#08172E] px-3.5 py-2 text-sm text-[#0D2342] dark:text-white placeholder:text-slate-400 focus:border-[#EA580C] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="inv-breaker"
                  className="block text-xs font-semibold text-[#0D2342] dark:text-slate-200 mb-1"
                >
                  Disjuntor do chuveiro
                </label>
                <input
                  id="inv-breaker"
                  type="text"
                  value={breaker}
                  onChange={(e) => setBreaker(e.target.value)}
                  placeholder="Ex: Chave 4 (40A)"
                  className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#08172E] px-3.5 py-2 text-sm text-[#0D2342] dark:text-white placeholder:text-slate-400 focus:border-[#EA580C] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="inv-extra"
                className="block text-xs font-semibold text-[#0D2342] dark:text-slate-200 mb-1"
              >
                Outras medidas úteis (tinta, lâmpadas, filtro)
              </label>
              <input
                id="inv-extra"
                type="text"
                value={extraNotes}
                onChange={(e) => setExtraNotes(e.target.value)}
                placeholder="Ex: Tinta sala Branco Neve fosco · Refil filtro IBBL C+3"
                className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#08172E] px-3.5 py-2 text-sm text-[#0D2342] dark:text-white placeholder:text-slate-400 focus:border-[#EA580C] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full min-h-[46px] rounded-xl bg-[#EA580C] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#dc4f07] cursor-pointer"
            >
              {savedNotice ? 'Inventário salvo na conta!' : 'Salvar inventário da casa'}
            </button>
          </form>
        </div>
      )}

      {/* SUB-ABA 3: LEMBRETES DE MANUTENÇÃO GAMIFICADOS */}
      {subTab === 'manutencao' && (
        <div className="space-y-4">
          <MascotBubble
            pose="pointing"
            compact
            message="Prevenir custa quase zero e dá XP pro seu nível subir! Faz a revisão periódica e marca aqui."
          />

          <div className="space-y-3">
            {MAINTENANCE_TASKS.map((task) => {
              const rec = maintenance[task.id];
              const daysAgo = getDaysSince(rec?.last_completed_at ?? null);
              const isUpToDate = daysAgo !== null && daysAgo < task.intervalDays;
              const remainingDays =
                daysAgo !== null ? Math.max(0, task.intervalDays - daysAgo) : 0;

              return (
                <div
                  key={task.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D2342] p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        {task.frequencyLabel} · +{task.xpReward} XP
                      </p>
                      <h3 className="mt-0.5 font-display text-base font-bold text-[#0D2342] dark:text-white">
                        {task.title}
                      </h3>
                    </div>
                    <span
                      className={`text-xs font-bold whitespace-nowrap tabular-nums ${
                        isUpToDate
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-[#EA580C]'
                      }`}
                    >
                      {isUpToDate
                        ? `Em dia (${remainingDays}d)`
                        : daysAgo === null
                        ? 'Pendente'
                        : 'Revisar agora'}
                    </span>
                  </div>

                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {task.tip}
                  </p>

                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      Feito {rec?.completions ?? 0}x
                    </span>
                    <button
                      type="button"
                      onClick={() => onCompleteMaintenance(task.id)}
                      className="min-h-[42px] inline-flex items-center gap-1.5 rounded-xl bg-[#0D2342] dark:bg-[#EA580C] px-4 py-2 text-xs font-semibold text-white hover:opacity-95 cursor-pointer"
                    >
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      <span>Fiz hoje (+{task.xpReward} XP)</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SUB-ABA 4: CAIXA DE FERRAMENTAS VIRTUAL */}
      {subTab === 'ferramentas' && (
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D2342] p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Wrench className="h-5 w-5 text-[#EA580C]" aria-hidden="true" />
              <div>
                <p className="text-sm font-bold text-[#0D2342] dark:text-white">
                  Sua caixa de ferramentas
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  {ownedTools.length} já tem · {missingTools.length} falta ter
                </p>
              </div>
            </div>
          </div>

          {missingTools.length > 0 && (
            <section className="space-y-2">
              <h3 className="font-display text-xs font-bold tracking-wide text-[#EA580C]">
                Falta na caixa ({missingTools.length})
              </h3>
              <div className="space-y-2">
                {missingTools.map((tool) => (
                  <button
                    key={tool.id}
                    type="button"
                    onClick={() => onToggleToolboxItem(tool.id)}
                    className="w-full min-h-[54px] flex items-center gap-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D2342] px-3.5 py-2.5 text-left hover:border-[#EA580C] cursor-pointer"
                  >
                    <Square className="h-5 w-5 shrink-0 text-slate-400" aria-hidden="true" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold text-[#0D2342] dark:text-white truncate">
                        {tool.name}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {tool.spec}
                        {tool.essential ? ' · Essencial' : ''}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          )}

          {ownedTools.length > 0 && (
            <section className="space-y-2">
              <h3 className="font-display text-xs font-bold tracking-wide text-slate-500 dark:text-slate-400">
                Já tenho em casa ({ownedTools.length})
              </h3>
              <div className="space-y-2">
                {ownedTools.map((tool) => (
                  <button
                    key={tool.id}
                    type="button"
                    onClick={() => onToggleToolboxItem(tool.id)}
                    className="w-full min-h-[54px] flex items-center gap-3 rounded-xl border border-[#EA580C]/40 bg-orange-50/50 dark:bg-[#EA580C]/10 px-3.5 py-2.5 text-left cursor-pointer"
                  >
                    <CheckSquare className="h-5 w-5 shrink-0 text-[#EA580C]" aria-hidden="true" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold text-[#0D2342] dark:text-white truncate">
                        {tool.name}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {tool.spec}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
};
