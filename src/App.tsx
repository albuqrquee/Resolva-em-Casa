/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { ArrowLeft, Moon, Sun, Wrench } from 'lucide-react';
import { authRepository, accountRepository } from './lib/supabase/repository';
import type {
  AccountDataBundle,
  HomeInventory,
  HomeVoltage,
} from './lib/supabase/types';
import type { RepairGuide } from './data/guides';
import { LoginScreen } from './components/LoginScreen';
import { BottomNav, type AppTab } from './components/BottomNav';
import { HomeView } from './components/HomeView';
import { GuideDetailView } from './components/GuideDetailView';
import { LevelRulerModal } from './components/LevelRulerModal';
import {
  CallReinforcementModal,
  type ReinforcementContext,
} from './components/CallReinforcementModal';
import { ScannerView, SosView } from './components/SecondaryTabs';
import { CoursesView } from './components/CoursesView';
import { MyHomeView } from './components/MyHomeView';
import { SellerAreaView } from './components/SellerAreaView';
import { SupportView, TermsPrivacyView } from './components/PublicPages';

const THEME_STORAGE_KEY = 'resolve_em_casa:dark_mode_v1';

type SubView = null | 'seller' | 'support' | 'terms';

export default function App() {
  // Tokens de sessão e do dono mantidos exclusivamente em memória React (nunca em localStorage)
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [isOwner, setIsOwner] = useState(false);
  const [sellerToken, setSellerToken] = useState<string | null>(null);
  const [accountData, setAccountData] = useState<AccountDataBundle | null>(null);

  const [activeTab, setActiveTab] = useState<AppTab>('inicio');
  const [selectedGuide, setSelectedGuide] = useState<RepairGuide | null>(null);
  const [subView, setSubView] = useState<SubView>(null);
  const [isRulerOpen, setIsRulerOpen] = useState(false);
  const [reinforcementContext, setReinforcementContext] =
    useState<ReinforcementContext | null>(null);

  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(THEME_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, String(isDark));
    } catch {
      // ignora erro de armazenamento
    }
  }, [isDark]);

  const handleToggleDark = () => {
    setIsDark((prev) => !prev);
  };

  const handleSignOut = () => {
    setAuthToken(null);
    setSellerToken(null);
    setIsOwner(false);
    setAccountData(null);
    setSelectedGuide(null);
    setSubView(null);
    setActiveTab('inicio');
  };

  const handleVerifyEmail = async (email: string) => {
    const result = await authRepository.verifyCaktoPurchaseEmail(email);
    if (result.authorized && result.token && result.profile) {
      const bundle = await accountRepository.getAccountData(result.token);
      setAuthToken(result.token);
      setIsOwner(Boolean(result.isOwner));
      setSellerToken(null);
      setAccountData(bundle);
      setActiveTab('inicio');
      setSelectedGuide(null);
      setSubView(null);
    }
    return { authorized: result.authorized, message: result.message };
  };

  const handleSelectTab = (tab: AppTab) => {
    setActiveTab(tab);
    setSelectedGuide(null);
    setSubView(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const refreshAccountData = async () => {
    if (!authToken) return;
    try {
      const updated = await accountRepository.getAccountData(authToken);
      setAccountData(updated);
    } catch {
      handleSignOut();
    }
  };

  const runAccountMutation = async (fn: (token: string) => Promise<AccountDataBundle>) => {
    if (!authToken) return;
    try {
      const updated = await fn(authToken);
      setAccountData(updated);
    } catch {
      // Se o acesso foi revogado pelo webhook da Cakto, encerra a sessão imediatamente
      handleSignOut();
    }
  };

  const handleToggleGuideCompleted = async (guideId: string) => {
    await runAccountMutation((token) => accountRepository.toggleGuideCompleted(token, guideId));
  };

  const handleToggleGuideFavorite = async (guideId: string) => {
    await runAccountMutation((token) => accountRepository.toggleGuideFavorite(token, guideId));
  };

  const handleToggleLesson = async (lessonId: string) => {
    await runAccountMutation((token) => accountRepository.toggleLessonCompleted(token, lessonId));
  };

  const handleCompleteMaintenance = async (taskId: string) => {
    await runAccountMutation((token) => accountRepository.completeMaintenanceTask(token, taskId));
  };

  const handleToggleToolboxItem = async (toolId: string) => {
    await runAccountMutation((token) => accountRepository.toggleToolboxItem(token, toolId));
  };

  const handleUpdateProfile = async (
    patch: Partial<{
      display_name: string;
      home_voltage: HomeVoltage;
      water_shutoff_note: string;
      breaker_note: string;
      inventory: HomeInventory;
    }>
  ) => {
    await runAccountMutation((token) => accountRepository.updateHomeProfile(token, patch));
  };

  if (!accountData || !authToken) {
    return (
      <LoginScreen
        onVerifyEmail={handleVerifyEmail}
        isDark={isDark}
        onToggleDark={handleToggleDark}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#08172E] text-[#0D2342] dark:text-slate-100 md:flex transition-colors">
      <BottomNav
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        userEmail={accountData.profile.email}
        isDark={isDark}
        onToggleDark={handleToggleDark}
      />

      <div className="flex-1 min-w-0">
        {/* Cabeçalho mobile compacto e não fixo */}
        <header className="md:hidden flex items-center justify-between px-4 py-3 bg-white dark:bg-[#0D2342] border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0D2342] dark:bg-[#16345C] text-white">
              <Wrench className="h-4 w-4 text-[#F97316]" aria-hidden="true" />
            </div>
            <span className="font-display text-base font-bold tracking-tight text-[#0D2342] dark:text-white whitespace-nowrap">
              Resolve em Casa
            </span>
          </div>

          <button
            type="button"
            onClick={handleToggleDark}
            aria-label={isDark ? 'Ativar modo claro' : 'Ativar modo escuro'}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 text-[#0D2342] dark:text-white hover:bg-slate-100 dark:hover:bg-[#16345C] cursor-pointer"
          >
            {isDark ? (
              <Sun className="h-4 w-4 text-[#F97316]" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </header>

        <main className="mx-auto w-full max-w-4xl px-4 py-5 pb-24 sm:px-6 md:py-8 md:pb-12">
          {subView === 'seller' && isOwner ? (
            <SellerAreaView
              buyerToken={authToken}
              sellerToken={sellerToken}
              onSellerAuthenticated={(token) => setSellerToken(token)}
              onBack={() => setSubView(null)}
            />
          ) : subView === 'support' ? (
            <div className="space-y-4">
              <button
                type="button"
                onClick={() => setSubView(null)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl px-2.5 py-2 text-sm font-semibold text-[#0D2342] dark:text-white hover:bg-slate-100 dark:hover:bg-[#16345C] cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Voltar</span>
              </button>
              <SupportView
                defaultEmail={accountData.profile.email}
                defaultName={accountData.profile.display_name}
              />
            </div>
          ) : subView === 'terms' ? (
            <div className="space-y-4">
              <button
                type="button"
                onClick={() => setSubView(null)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl px-2.5 py-2 text-sm font-semibold text-[#0D2342] dark:text-white hover:bg-slate-100 dark:hover:bg-[#16345C] cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Voltar</span>
              </button>
              <TermsPrivacyView />
            </div>
          ) : selectedGuide ? (
            <GuideDetailView
              guide={selectedGuide}
              isCompleted={Boolean(accountData.repairs[selectedGuide.id]?.completed)}
              isFavorite={Boolean(accountData.repairs[selectedGuide.id]?.favorite)}
              onToggleCompleted={handleToggleGuideCompleted}
              onToggleFavorite={handleToggleGuideFavorite}
              onBack={() => setSelectedGuide(null)}
              onCallReinforcement={(ctx) => setReinforcementContext(ctx)}
            />
          ) : activeTab === 'inicio' ? (
            <HomeView
              displayName={accountData.profile.display_name}
              repairs={accountData.repairs}
              onNavigateTab={handleSelectTab}
              onOpenRuler={() => setIsRulerOpen(true)}
              onSelectGuide={(guide) => setSelectedGuide(guide)}
              onToggleFavorite={handleToggleGuideFavorite}
            />
          ) : activeTab === 'scanner' ? (
            <ScannerView
              authToken={authToken}
              onSelectGuide={(guide) => {
                setSelectedGuide(guide);
                setActiveTab('inicio');
              }}
              onCallReinforcement={(ctx) => setReinforcementContext(ctx)}
              onDiagnosisSaved={refreshAccountData}
            />
          ) : activeTab === 'sos' ? (
            <SosView
              onCallReinforcement={(ctx) => setReinforcementContext(ctx)}
            />
          ) : activeTab === 'cursos' ? (
            <CoursesView
              lessons={accountData.lessons}
              onToggleLesson={handleToggleLesson}
            />
          ) : (
            <MyHomeView
              accountData={accountData}
              isOwner={isOwner}
              isDark={isDark}
              onToggleDark={handleToggleDark}
              onUpdateProfile={handleUpdateProfile}
              onCompleteMaintenance={handleCompleteMaintenance}
              onToggleToolboxItem={handleToggleToolboxItem}
              onSelectGuide={(guide) => {
                setSelectedGuide(guide);
                setActiveTab('inicio');
              }}
              onOpenSellerArea={() => setSubView('seller')}
              onOpenSupport={() => setSubView('support')}
              onOpenTerms={() => setSubView('terms')}
              onSignOut={handleSignOut}
            />
          )}
        </main>
      </div>

      <LevelRulerModal
        isOpen={isRulerOpen}
        onClose={() => setIsRulerOpen(false)}
      />

      <CallReinforcementModal
        context={reinforcementContext}
        userName={accountData.profile.display_name}
        homeVoltage={accountData.profile.home_voltage}
        onClose={() => setReinforcementContext(null)}
      />
    </div>
  );
}
