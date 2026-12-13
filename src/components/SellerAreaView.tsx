import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  KeyRound,
  Lock,
  Mail,
  Send,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  UserPlus,
  UserX,
  Webhook,
} from 'lucide-react';
import { sellerRepository } from '../lib/supabase/repository';
import type { AuthorizedEmailRecord, SellerDashboardData } from '../lib/supabase/types';
import { MascotBubble } from './MascotBubble';

interface SellerAreaViewProps {
  buyerToken: string;
  sellerToken: string | null;
  onSellerAuthenticated: (sellerToken: string) => void;
  onBack: () => void;
}

type SellerTab = 'compradores' | 'suporte' | 'webhook';

export const SellerAreaView: React.FC<SellerAreaViewProps> = ({
  buyerToken,
  sellerToken,
  onSellerAuthenticated,
  onBack,
}) => {
  const [pinConfigured, setPinConfigured] = useState<boolean | null>(null);
  const [pinViaEnv, setPinViaEnv] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinConfirm, setPinConfirm] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);
  const [pinLoading, setPinLoading] = useState(false);

  const [dashboard, setDashboard] = useState<SellerDashboardData | null>(null);
  const [activeTab, setActiveTab] = useState<SellerTab>('compradores');

  // Edição de configurações (Suporte + Mensagem padrão única)
  const [supportWhatsapp, setSupportWhatsapp] = useState('');
  const [supportEmail, setSupportEmail] = useState('');
  const [welcomeTemplate, setWelcomeTemplate] = useState('');
  const [settingsSaved, setSettingsSaved] = useState(false);

  // Interpolação automática da mensagem padrão com nome e e-mail do comprador
  const [selectedBuyer, setSelectedBuyer] = useState<AuthorizedEmailRecord | null>(null);
  const [copiedMessage, setCopiedMessage] = useState(false);

  // Liberação manual (somente reserva)
  const [manualName, setManualName] = useState('');
  const [manualEmail, setManualEmail] = useState('');
  const [manualError, setManualError] = useState<string | null>(null);

  // Simulação do webhook Cakto para teste do dono
  const [simEmail, setSimEmail] = useState('novo.comprador@exemplo.com');
  const [simName, setSimName] = useState('Marcos Oliveira');
  const [simEvent, setSimEvent] = useState<'purchase_approved' | 'refund' | 'chargeback' | 'canceled'>(
    'purchase_approved'
  );
  const [copiedWebhookUrl, setCopiedWebhookUrl] = useState(false);

  useEffect(() => {
    if (sellerToken) return;
    sellerRepository
      .getPinStatus(buyerToken)
      .then((res) => {
        setPinConfigured(res.configured);
        setPinViaEnv(res.viaEnv);
      })
      .catch((err) => {
        setPinError(err instanceof Error ? err.message : 'Erro ao checar acesso do dono.');
      });
  }, [buyerToken, sellerToken]);

  useEffect(() => {
    if (!sellerToken) return;
    sellerRepository
      .getDashboard(sellerToken)
      .then((data) => {
        setDashboard(data);
        setSupportWhatsapp(data.settings.supportWhatsapp);
        setSupportEmail(data.settings.supportEmail);
        setWelcomeTemplate(data.settings.welcomeTemplate);
        if (data.buyers.length > 0) {
          setSelectedBuyer(data.buyers[0]);
        }
      })
      .catch((err) => {
        setPinError(err instanceof Error ? err.message : 'Erro ao carregar painel.');
      });
  }, [sellerToken]);

  const applyDashboard = (data: SellerDashboardData) => {
    setDashboard(data);
    setSupportWhatsapp(data.settings.supportWhatsapp);
    setSupportEmail(data.settings.supportEmail);
    setWelcomeTemplate(data.settings.welcomeTemplate);
  };

  const handlePinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPinError(null);
    setPinLoading(true);
    try {
      if (!pinConfigured) {
        if (pinInput !== pinConfirm) {
          setPinError('Os dois PINs digitados precisam ser iguais.');
          setPinLoading(false);
          return;
        }
        const res = await sellerRepository.setupOwnerPin(buyerToken, pinInput);
        onSellerAuthenticated(res.token);
      } else {
        const res = await sellerRepository.verifyOwnerPin(buyerToken, pinInput);
        onSellerAuthenticated(res.token);
      }
    } catch (err) {
      setPinError(err instanceof Error ? err.message : 'Falha ao validar PIN.');
    } finally {
      setPinLoading(false);
    }
  };

  const renderedBuyerMessage = useMemo(() => {
    const buyerName = selectedBuyer?.buyer_name || 'Comprador';
    const buyerEmail = selectedBuyer?.email || 'email@comprador.com';
    return welcomeTemplate
      .replace(/\{\{\s*nome\s*\}\}|\{\s*nome\s*\}/gi, buyerName)
      .replace(/\{\{\s*email\s*\}\}|\{\s*email\s*\}/gi, buyerEmail);
  }, [welcomeTemplate, selectedBuyer]);

  const webhookUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/api/webhooks/cakto`
      : '/api/webhooks/cakto';

  /* ---------------------- TELA DE PIN DO DONO ---------------------- */
  if (!sellerToken) {
    return (
      <div className="space-y-5">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl px-2.5 py-2 text-sm font-semibold text-[#0D2342] dark:text-white hover:bg-slate-100 dark:hover:bg-[#16345C] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Voltar</span>
        </button>

        <div className="flex items-center gap-2.5">
          <KeyRound className="h-6 w-6 text-[#EA580C]" aria-hidden="true" />
          <h1 className="font-display text-xl font-bold text-[#0D2342] dark:text-white">
            Área do vendedor
          </h1>
        </div>

        <MascotBubble
          pose="pointing"
          compact
          message={
            pinConfigured === false
              ? 'Primeira vez na Área do vendedor! Cria seu PIN numérico de 4 a 8 dígitos para proteger os dados dos compradores.'
              : 'Área exclusiva da conta do dono. Digita seu PIN de acesso para abrir a gestão da Cakto e do suporte.'
          }
        />

        <form
          onSubmit={handlePinSubmit}
          className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D2342] p-5 space-y-4 max-w-md"
        >
          <div className="flex items-center gap-2 text-xs font-semibold text-[#EA580C]">
            <Lock className="h-4 w-4" aria-hidden="true" />
            <span>
              {pinConfigured === false
                ? 'Primeira configuração · Criar PIN do dono'
                : 'Acesso protegido por PIN do dono'}
            </span>
          </div>

          <div>
            <label
              htmlFor="owner-pin"
              className="block text-xs font-semibold text-[#0D2342] dark:text-slate-200 mb-1"
            >
              {pinConfigured === false ? 'Novo PIN (4 a 8 números)' : 'PIN do dono'}
            </label>
            <input
              id="owner-pin"
              type="password"
              inputMode="numeric"
              pattern="[0-9]{4,8}"
              required
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value.replace(/\D/g, '').slice(0, 8))}
              placeholder="••••"
              className="w-full min-h-[48px] rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#08172E] px-4 py-2.5 text-lg tracking-widest text-[#0D2342] dark:text-white focus:border-[#EA580C] focus:outline-none"
            />
          </div>

          {pinConfigured === false && (
            <div>
              <label
                htmlFor="owner-pin-confirm"
                className="block text-xs font-semibold text-[#0D2342] dark:text-slate-200 mb-1"
              >
                Confirme o PIN
              </label>
              <input
                id="owner-pin-confirm"
                type="password"
                inputMode="numeric"
                pattern="[0-9]{4,8}"
                required
                value={pinConfirm}
                onChange={(e) => setPinConfirm(e.target.value.replace(/\D/g, '').slice(0, 8))}
                placeholder="••••"
                className="w-full min-h-[48px] rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#08172E] px-4 py-2.5 text-lg tracking-widest text-[#0D2342] dark:text-white focus:border-[#EA580C] focus:outline-none"
              />
            </div>
          )}

          {pinError && (
            <p role="alert" className="text-xs font-semibold text-red-600 dark:text-red-400">
              {pinError}
            </p>
          )}

          {pinViaEnv && (
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              PIN definido via variável OWNER_PIN do servidor.
            </p>
          )}

          <button
            type="submit"
            disabled={pinLoading || pinConfigured === null}
            className="w-full min-h-[48px] rounded-xl bg-[#EA580C] px-4 py-3 text-sm font-semibold text-white hover:bg-[#dc4f07] disabled:opacity-60 cursor-pointer"
          >
            {pinLoading
              ? 'Validando...'
              : pinConfigured === false
              ? 'Criar PIN e entrar'
              : 'Desbloquear Área do vendedor'}
          </button>
        </form>
      </div>
    );
  }

  /* ---------------------- PAINEL DO VENDEDOR ---------------------- */
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl px-2.5 py-2 text-sm font-semibold text-[#0D2342] dark:text-white hover:bg-slate-100 dark:hover:bg-[#16345C] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Voltar</span>
        </button>

        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
          {dashboard?.settings.supabaseConnected
            ? 'Supabase conectado'
            : 'Modo demonstração (sem SUPABASE_URL)'}
        </span>
      </div>

      <div>
        <h1 className="font-display text-xl font-bold text-[#0D2342] dark:text-white">
          Área do vendedor
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Compradores Cakto, mensagem pronta, suporte e webhook automático
        </p>
      </div>

      {/* Sub-abas da Área do vendedor */}
      <div className="grid grid-cols-3 gap-1 rounded-xl bg-slate-200/70 dark:bg-[#0D2342] p-1 border border-transparent dark:border-slate-700">
        {(
          [
            { id: 'compradores', label: `Compradores (${dashboard?.buyers.length ?? 0})` },
            { id: 'suporte', label: `Suporte (${dashboard?.supportMessages.length ?? 0})` },
            { id: 'webhook', label: 'Webhook Cakto' },
          ] as Array<{ id: SellerTab; label: string }>
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`min-h-[42px] rounded-lg px-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap truncate ${
              activeTab === tab.id
                ? 'bg-white dark:bg-[#EA580C] text-[#0D2342] dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-[#0D2342] dark:hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ABA 1: COMPRADORES + MENSAGEM ÚNICA + RESERVA MANUAL */}
      {activeTab === 'compradores' && dashboard && (
        <div className="space-y-5">
          {/* Mensagem padrão única com nome e e-mail trocando sozinhos */}
          <section className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D2342] p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-sm font-bold text-[#0D2342] dark:text-white">
                Mensagem padrão única para comprador
              </h2>
              <span className="text-[11px] font-semibold text-[#EA580C]">
                Usa {'{{nome}}'} e {'{{email}}'}
              </span>
            </div>

            <textarea
              rows={3}
              value={welcomeTemplate}
              onChange={(e) => setWelcomeTemplate(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#08172E] px-3.5 py-2.5 text-xs leading-relaxed text-[#0D2342] dark:text-white focus:border-[#EA580C] focus:outline-none"
            />

            <div className="rounded-xl border border-orange-200 dark:border-orange-500/40 bg-orange-50 dark:bg-orange-500/15 p-3.5 space-y-2">
              <p className="text-[11px] font-bold text-[#EA580C]">
                Prévia pronta para: {selectedBuyer?.buyer_name || 'Selecione um comprador abaixo'}
              </p>
              <p className="text-sm leading-relaxed text-[#0D2342] dark:text-white">
                {renderedBuyerMessage}
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={async () => {
                    await navigator.clipboard.writeText(renderedBuyerMessage);
                    setCopiedMessage(true);
                    setTimeout(() => setCopiedMessage(false), 2000);
                  }}
                  className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl bg-[#0D2342] dark:bg-[#EA580C] px-3.5 py-2 text-xs font-semibold text-white cursor-pointer"
                >
                  {copiedMessage ? (
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>{copiedMessage ? 'Mensagem copiada!' : 'Copiar mensagem pronta'}</span>
                </button>

                <button
                  type="button"
                  onClick={async () => {
                    const updated = await sellerRepository.updateSettings(sellerToken, {
                      supportWhatsapp,
                      supportEmail,
                      welcomeTemplate,
                    });
                    applyDashboard(updated);
                    setSettingsSaved(true);
                    setTimeout(() => setSettingsSaved(false), 2000);
                  }}
                  className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#16345C] px-3.5 py-2 text-xs font-semibold text-[#0D2342] dark:text-white cursor-pointer"
                >
                  <span>{settingsSaved ? 'Modelo salvo!' : 'Salvar modelo'}</span>
                </button>
              </div>
            </div>
          </section>

          {/* Lista de compradores e e-mails liberados */}
          <section className="space-y-2.5">
            <h2 className="font-display text-sm font-bold text-[#0D2342] dark:text-white">
              Lista de compradores e e-mails liberados
            </h2>

            <div className="space-y-2">
              {dashboard.buyers.map((buyer) => {
                const isSelected = selectedBuyer?.email === buyer.email;
                const isActive = buyer.status === 'active';
                return (
                  <div
                    key={buyer.email}
                    className={`rounded-xl border p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      isSelected
                        ? 'border-[#EA580C] bg-orange-50/40 dark:bg-[#0D2342]'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D2342]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-bold text-[#0D2342] dark:text-white truncate">
                          {buyer.buyer_name || 'Comprador'}
                        </p>
                        <span
                          className={`text-xs font-bold ${
                            isActive
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-red-600 dark:text-red-400'
                          }`}
                        >
                          · {isActive ? 'Ativo' : 'Bloqueado'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 truncate">
                        {buyer.email}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        Origem: {buyer.source === 'cakto' ? 'Cakto' : 'Manual'}
                        {buyer.cakto_order_id ? ` · Pedido ${buyer.cakto_order_id}` : ''}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setSelectedBuyer(buyer)}
                        className="min-h-[38px] rounded-xl border border-slate-300 dark:border-slate-600 px-3 py-1.5 text-xs font-semibold text-[#0D2342] dark:text-white hover:bg-slate-50 dark:hover:bg-[#16345C] cursor-pointer"
                      >
                        Montar mensagem
                      </button>

                      <button
                        type="button"
                        onClick={async () => {
                          const updated = await sellerRepository.toggleBuyerStatus(
                            sellerToken,
                            buyer.email,
                            isActive ? 'revoked' : 'active'
                          );
                          applyDashboard(updated);
                        }}
                        className={`min-h-[38px] inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                          isActive
                            ? 'bg-red-50 dark:bg-red-950/50 text-red-700 dark:text-red-300'
                            : 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300'
                        }`}
                      >
                        {isActive ? (
                          <>
                            <UserX className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Bloquear</span>
                          </>
                        ) : (
                          <>
                            <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Liberar</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Liberação manual apenas como reserva */}
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setManualError(null);
              try {
                const updated = await sellerRepository.releaseBuyerManual(sellerToken, {
                  email: manualEmail,
                  buyerName: manualName,
                });
                applyDashboard(updated);
                setManualEmail('');
                setManualName('');
              } catch (err) {
                setManualError(
                  err instanceof Error ? err.message : 'Não foi possível liberar o e-mail.'
                );
              }
            }}
            className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-[#0D2342]/60 p-4 space-y-3"
          >
            <div className="flex items-center gap-2">
              <UserPlus className="h-4 w-4 text-[#EA580C]" aria-hidden="true" />
              <h3 className="font-display text-sm font-bold text-[#0D2342] dark:text-white">
                Liberação manual (apenas reserva)
              </h3>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Use somente se algum comprador tiver urgência antes da entrega do webhook automático da Cakto.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                value={manualName}
                onChange={(e) => setManualName(e.target.value)}
                placeholder="Nome do comprador"
                className="min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#08172E] px-3 py-2 text-sm text-[#0D2342] dark:text-white"
              />
              <input
                type="email"
                required
                value={manualEmail}
                onChange={(e) => setManualEmail(e.target.value)}
                placeholder="email@comprador.com"
                className="min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#08172E] px-3 py-2 text-sm text-[#0D2342] dark:text-white"
              />
            </div>

            {manualError && <p className="text-xs text-red-600">{manualError}</p>}

            <button
              type="submit"
              className="min-h-[44px] rounded-xl bg-[#0D2342] dark:bg-[#EA580C] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
            >
              Liberar e-mail manualmente
            </button>
          </form>
        </div>
      )}

      {/* ABA 2: CANAIS DE SUPORTE + CAIXA DE MENSAGENS */}
      {activeTab === 'suporte' && dashboard && (
        <div className="space-y-5">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const updated = await sellerRepository.updateSettings(sellerToken, {
                supportWhatsapp,
                supportEmail,
                welcomeTemplate,
              });
              applyDashboard(updated);
              setSettingsSaved(true);
              setTimeout(() => setSettingsSaved(false), 2000);
            }}
            className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D2342] p-4 sm:p-5 space-y-3"
          >
            <h2 className="font-display text-sm font-bold text-[#0D2342] dark:text-white">
              Contatos de suporte exibidos no app
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="seller-wa"
                  className="block text-xs font-semibold text-[#0D2342] dark:text-slate-200 mb-1"
                >
                  WhatsApp de suporte
                </label>
                <input
                  id="seller-wa"
                  type="tel"
                  value={supportWhatsapp}
                  onChange={(e) => setSupportWhatsapp(e.target.value)}
                  placeholder="(11) 99999-9999"
                  className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#08172E] px-3 py-2 text-sm text-[#0D2342] dark:text-white"
                />
              </div>

              <div>
                <label
                  htmlFor="seller-email"
                  className="block text-xs font-semibold text-[#0D2342] dark:text-slate-200 mb-1"
                >
                  E-mail de suporte
                </label>
                <input
                  id="seller-email"
                  type="email"
                  value={supportEmail}
                  onChange={(e) => setSupportEmail(e.target.value)}
                  placeholder="suporte@resolveemcasa.com.br"
                  className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#08172E] px-3 py-2 text-sm text-[#0D2342] dark:text-white"
                />
              </div>
            </div>

            <button
              type="submit"
              className="min-h-[44px] rounded-xl bg-[#EA580C] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
            >
              {settingsSaved ? 'Contatos salvos!' : 'Salvar contatos de suporte'}
            </button>
          </form>

          <section className="space-y-2.5">
            <h2 className="font-display text-sm font-bold text-[#0D2342] dark:text-white">
              Mensagens de suporte recebidas
            </h2>

            {dashboard.supportMessages.length === 0 ? (
              <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D2342] p-5 text-center text-xs text-slate-500 dark:text-slate-400">
                Nenhuma mensagem enviada pelos usuários ainda.
              </div>
            ) : (
              <div className="space-y-2.5">
                {dashboard.supportMessages.map((msg) => {
                  const isResolved = msg.status === 'resolved';
                  return (
                    <div
                      key={msg.id}
                      className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D2342] p-4 space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-bold text-[#0D2342] dark:text-white">
                            {msg.sender_name}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {msg.sender_email}
                          </p>
                        </div>
                        <span
                          className={`text-xs font-bold ${
                            isResolved
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-[#EA580C]'
                          }`}
                        >
                          {isResolved ? 'Resolvida' : 'Em aberto'}
                        </span>
                      </div>

                      <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                        {msg.message}
                      </p>

                      <div className="flex flex-wrap gap-2 pt-1">
                        <a
                          href={`mailto:${encodeURIComponent(msg.sender_email)}?subject=${encodeURIComponent(
                            'Suporte Resolve em Casa'
                          )}`}
                          className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-600 px-3 py-1.5 text-xs font-semibold text-[#0D2342] dark:text-white"
                        >
                          <Mail className="h-3.5 w-3.5 text-[#EA580C]" aria-hidden="true" />
                          <span>Responder por e-mail</span>
                        </a>

                        <button
                          type="button"
                          onClick={async () => {
                            const updated = await sellerRepository.resolveSupportMessage(
                              sellerToken,
                              msg.id,
                              isResolved ? 'open' : 'resolved'
                            );
                            applyDashboard(updated);
                          }}
                          className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl bg-[#0D2342] dark:bg-[#16345C] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5 text-[#F97316]" aria-hidden="true" />
                          <span>{isResolved ? 'Reabrir' : 'Marcar como resolvida'}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}

      {/* ABA 3: WEBHOOK CAKTO + PASSO A PASSO + LOGS */}
      {activeTab === 'webhook' && dashboard && (
        <div className="space-y-5">
          {/* Endereço público e status da chave secreta */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D2342] p-4 sm:p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Webhook className="h-5 w-5 text-[#EA580C]" aria-hidden="true" />
              <h2 className="font-display text-sm font-bold text-[#0D2342] dark:text-white">
                Endereço público do webhook para a Cakto
              </h2>
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#08172E] px-3 py-2.5">
              <code className="flex-1 text-xs font-mono text-[#0D2342] dark:text-slate-100 break-all">
                {webhookUrl}
              </code>
              <button
                type="button"
                onClick={async () => {
                  await navigator.clipboard.writeText(webhookUrl);
                  setCopiedWebhookUrl(true);
                  setTimeout(() => setCopiedWebhookUrl(false), 2000);
                }}
                className="shrink-0 min-h-[36px] inline-flex items-center gap-1 rounded-lg bg-[#EA580C] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
              >
                {copiedWebhookUrl ? (
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{copiedWebhookUrl ? 'Copiado' : 'Copiar URL'}</span>
              </button>
            </div>

            <div className="flex items-center gap-2 text-xs">
              {dashboard.settings.webhookSecretConfigured ? (
                <>
                  <ShieldCheck className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                  <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                    Chave secreta CAKTO_WEBHOOK_SECRET configurada no servidor.
                  </span>
                </>
              ) : (
                <>
                  <ShieldAlert className="h-4 w-4 text-[#EA580C]" aria-hidden="true" />
                  <span className="text-slate-600 dark:text-slate-300">
                    Defina <strong>CAKTO_WEBHOOK_SECRET</strong> em Settings &gt; Secrets antes de ativar na Cakto.
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Instruções passo a passo para configurar na Cakto */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D2342] p-4 sm:p-5 space-y-3">
            <h3 className="font-display text-sm font-bold text-[#0D2342] dark:text-white">
              Passo a passo para configurar na Cakto
            </h3>
            <ol className="space-y-2 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
              <li>
                <strong>01.</strong> Copie o endereço público acima (<code className="font-mono">/api/webhooks/cakto</code>).
              </li>
              <li>
                <strong>02.</strong> No painel da <strong>Cakto</strong>, acesse <strong>Integrações &gt; Webhooks</strong> e crie um novo webhook apontando para esse endereço.
              </li>
              <li>
                <strong>03.</strong> Informe a mesma chave secreta definida em <code className="font-mono">CAKTO_WEBHOOK_SECRET</code> no campo de token/assinatura (cabeçalho <code className="font-mono">x-cakto-secret</code>, <code className="font-mono">x-webhook-secret</code> ou campo <code className="font-mono">secret</code>).
              </li>
              <li>
                <strong>04.</strong> Ative os eventos: <strong>Compra aprovada</strong> (libera o e-mail), <strong>Reembolso</strong>, <strong>Chargeback</strong> e <strong>Cancelamento</strong> (bloqueiam automaticamente).
              </li>
            </ol>
          </div>

          {/* Simulação rápida pelo dono */}
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const updated = await sellerRepository.simulateCaktoEvent(sellerToken, {
                eventType: simEvent,
                buyerEmail: simEmail,
                buyerName: simName,
              });
              applyDashboard(updated);
            }}
            className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D2342] p-4 space-y-3"
          >
            <h3 className="font-display text-sm font-bold text-[#0D2342] dark:text-white">
              Simular aviso da Cakto (teste do dono)
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <select
                value={simEvent}
                onChange={(e) =>
                  setSimEvent(
                    e.target.value as 'purchase_approved' | 'refund' | 'chargeback' | 'canceled'
                  )
                }
                className="min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#08172E] px-3 py-2 text-xs text-[#0D2342] dark:text-white"
              >
                <option value="purchase_approved">Compra aprovada</option>
                <option value="refund">Reembolso</option>
                <option value="chargeback">Chargeback</option>
                <option value="canceled">Cancelamento</option>
              </select>

              <input
                type="text"
                value={simName}
                onChange={(e) => setSimName(e.target.value)}
                placeholder="Nome do comprador"
                className="min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#08172E] px-3 py-2 text-xs text-[#0D2342] dark:text-white"
              />

              <input
                type="email"
                required
                value={simEmail}
                onChange={(e) => setSimEmail(e.target.value)}
                placeholder="email@comprador.com"
                className="min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#08172E] px-3 py-2 text-xs text-[#0D2342] dark:text-white"
              />
            </div>

            <button
              type="submit"
              className="min-h-[42px] inline-flex items-center gap-1.5 rounded-xl bg-[#0D2342] dark:bg-[#EA580C] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Executar evento de teste</span>
            </button>
          </form>

          {/* Registro dos avisos recebidos */}
          <section className="space-y-2.5">
            <h3 className="font-display text-sm font-bold text-[#0D2342] dark:text-white">
              Registro dos avisos recebidos ({dashboard.webhookLogs.length})
            </h3>

            {dashboard.webhookLogs.length === 0 ? (
              <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D2342] p-5 text-center text-xs text-slate-500 dark:text-slate-400">
                Nenhum aviso de webhook registrado ainda.
              </div>
            ) : (
              <div className="space-y-2">
                {dashboard.webhookLogs.map((log) => (
                  <div
                    key={log.id}
                    className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D2342] p-3.5 space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#EA580C]">
                        {log.event_type} · HTTP {log.status_code}
                      </span>
                      <span className="text-[11px] text-slate-400 tabular-nums">
                        {new Date(log.received_at).toLocaleString('pt-BR')}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-[#0D2342] dark:text-white">
                      {log.buyer_email}
                      {log.buyer_name ? ` (${log.buyer_name})` : ''}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      {log.action_taken}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
};
