import React, { useState } from 'react';
import {
  ArrowRight,
  LockKeyhole,
  ShieldCheck,
  AlertCircle,
  Wrench,
  Moon,
  Sun,
  ShieldAlert,
  Headphones,
  FileText,
} from 'lucide-react';
import { MascotBubble } from './MascotBubble';
import { SosView } from './SecondaryTabs';
import { SupportView, TermsPrivacyView } from './PublicPages';

type VisitorPage = 'entrar' | 'sos' | 'suporte' | 'termos';

interface LoginScreenProps {
  onVerifyEmail: (email: string) => Promise<{ authorized: boolean; message: string }>;
  isDark: boolean;
  onToggleDark: () => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  onVerifyEmail,
  isDark,
  onToggleDark,
}) => {
  const [visitorPage, setVisitorPage] = useState<VisitorPage>('entrar');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [mascotFailed, setMascotFailed] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setLoading(true);
    try {
      const result = await onVerifyEmail(email);
      if (!result.authorized) {
        setErrorMessage(result.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#08172E] flex flex-col justify-between transition-colors">
      {/* Barra superior limpa para visitante sem login (só Entrar, SOS, Suporte e Termos) */}
      <header className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D2342]">
        <div className="mx-auto max-w-4xl flex items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0D2342] dark:bg-[#16345C] text-white">
              <Wrench className="h-4 w-4 text-[#F97316]" aria-hidden="true" />
            </div>
            <span className="font-display text-base sm:text-lg font-bold tracking-tight text-[#0D2342] dark:text-white whitespace-nowrap">
              Resolve em Casa
            </span>
          </div>

          <nav aria-label="Menu do visitante" className="hidden sm:flex items-center gap-5">
            {(
              [
                { id: 'entrar', label: 'Entrar' },
                { id: 'sos', label: 'SOS' },
                { id: 'suporte', label: 'Suporte' },
                { id: 'termos', label: 'Termos' },
              ] as Array<{ id: VisitorPage; label: string }>
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setVisitorPage(item.id)}
                className={`text-sm font-semibold whitespace-nowrap py-1 border-b-2 transition-colors cursor-pointer ${
                  visitorPage === item.id
                    ? 'border-[#EA580C] text-[#EA580C]'
                    : 'border-transparent text-slate-600 dark:text-slate-300 hover:text-[#0D2342] dark:hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <button
            type="button"
            onClick={onToggleDark}
            aria-label={isDark ? 'Ativar modo claro' : 'Ativar modo escuro'}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#16345C] text-[#0D2342] dark:text-white cursor-pointer"
          >
            {isDark ? (
              <Sun className="h-4 w-4 text-[#F97316]" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </header>

      {/* Conteúdo permitido ao visitante sem login */}
      <main className="flex-1 mx-auto w-full max-w-4xl px-4 py-6 pb-24 sm:px-6 sm:py-10 sm:pb-12 flex flex-col justify-center">
        {visitorPage === 'entrar' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-5">
              <div className="hidden lg:block overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D2342]">
                {!mascotFailed ? (
                  <img
                    src="/assets/aistudio/WhatsApp_Image_2026-12-13_at_02.13.59_cbd6b22c.jpeg"
                    alt="Mascote Resolve em Casa com boné laranja para trás e camisa xadrez azul"
                    referrerPolicy="no-referrer"
                    onError={() => setMascotFailed(true)}
                    className="h-72 w-full object-cover object-top"
                  />
                ) : (
                  <div className="flex h-72 w-full items-center justify-center bg-[#0D2342] text-white">
                    <Wrench className="h-12 w-12 text-[#F97316]" aria-hidden="true" />
                  </div>
                )}
              </div>

              <MascotBubble
                pose="welcome"
                message="Fala! Já garantiu seu acesso na Cakto? Digita o mesmo e-mail usado na compra aqui ao lado para entrar."
              />
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D2342] p-6 sm:p-8 shadow-sm">
                <div className="mb-6">
                  <h1 className="font-display text-xl font-bold text-[#0D2342] dark:text-white text-balance">
                    Entrar com sua conta
                  </h1>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    Use exatamente o e-mail informado no pagamento da Cakto para liberar os guias.
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                  <div>
                    <label
                      htmlFor="cakto-email"
                      className="block text-sm font-semibold text-[#0D2342] dark:text-slate-200 mb-1.5"
                    >
                      E-mail da compra
                    </label>
                    <input
                      id="cakto-email"
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      required
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (errorMessage) setErrorMessage(null);
                      }}
                      placeholder="seuemail@exemplo.com"
                      className="w-full min-h-[48px] rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#08172E] px-4 py-3 text-base text-[#0D2342] dark:text-white placeholder:text-slate-400 focus:border-[#EA580C] focus:outline-none focus:ring-2 focus:ring-[#EA580C]/25 transition-colors"
                    />
                  </div>

                  {errorMessage && (
                    <div
                      role="alert"
                      className="flex items-start gap-2.5 rounded-xl border border-red-200 dark:border-red-500/40 bg-red-50 dark:bg-red-950/50 px-3.5 py-3 text-sm text-red-900 dark:text-red-100"
                    >
                      <AlertCircle className="h-5 w-5 shrink-0 text-red-600 dark:text-red-400 mt-0.5" aria-hidden="true" />
                      <div className="space-y-1">
                        <p className="font-semibold">Acesso não liberado</p>
                        <p className="text-xs leading-relaxed text-red-800 dark:text-red-200">
                          {errorMessage}
                        </p>
                      </div>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full min-h-[48px] flex items-center justify-center gap-2 rounded-xl bg-[#0D2342] dark:bg-[#EA580C] px-5 py-3 text-sm font-semibold text-white hover:opacity-95 active:scale-[0.99] disabled:opacity-60 transition-all cursor-pointer whitespace-nowrap"
                  >
                    <LockKeyhole className="h-4 w-4 text-[#F97316] dark:text-white" aria-hidden="true" />
                    <span>{loading ? 'Verificando e-mail...' : 'Entrar no aplicativo'}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </form>

                {/* Aviso obrigatório: sem pagamento, sem checkout e sem preço dentro do app */}
                <div className="mt-6 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#08172E] px-4 py-3.5">
                  <div className="flex items-start gap-2.5">
                    <ShieldCheck className="h-5 w-5 shrink-0 text-[#0D2342] dark:text-[#F97316] mt-0.5" aria-hidden="true" />
                    <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      <strong className="font-semibold text-[#0D2342] dark:text-white">
                        Sem pagamentos aqui dentro:
                      </strong>{' '}
                      este aplicativo é exclusivo para quem já comprou na Cakto. Não há checkout, cobrança ou venda interna.
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span>Acesso de demonstração:</span>
                  <button
                    type="button"
                    onClick={() => {
                      setEmail('cliente@resolveemcasa.com.br');
                      setErrorMessage(null);
                    }}
                    className="font-semibold text-[#EA580C] dark:text-[#F97316] hover:underline py-1 cursor-pointer whitespace-nowrap"
                  >
                    Usar cliente@resolveemcasa.com.br
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {visitorPage === 'sos' && (
          <SosView
            onCallReinforcement={() => {
              setVisitorPage('suporte');
            }}
          />
        )}

        {visitorPage === 'suporte' && <SupportView />}

        {visitorPage === 'termos' && <TermsPrivacyView />}
      </main>

      {/* Navegação inferior no mobile apenas com as 4 áreas públicas permitidas ao visitante */}
      <nav
        aria-label="Navegação do visitante"
        className="sm:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#0D2342]/95 backdrop-blur-md pb-safe"
      >
        <div className="grid grid-cols-4 h-16 items-center">
          {(
            [
              { id: 'entrar', label: 'Entrar', icon: LockKeyhole },
              { id: 'sos', label: 'SOS', icon: ShieldAlert },
              { id: 'suporte', label: 'Suporte', icon: Headphones },
              { id: 'termos', label: 'Termos', icon: FileText },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = visitorPage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setVisitorPage(item.id)}
                className={`min-h-[48px] flex flex-col items-center justify-center gap-1 cursor-pointer ${
                  active
                    ? 'text-[#EA580C] dark:text-[#F97316]'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
                <span className="text-[11px] font-semibold">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};
