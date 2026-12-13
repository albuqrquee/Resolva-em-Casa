import React, { useEffect, useState } from 'react';
import {
  FileText,
  Headphones,
  Mail,
  MessageCircle,
  Send,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { publicRepository } from '../lib/supabase/repository';
import type { PublicSupportConfig } from '../lib/supabase/types';
import { MascotBubble } from './MascotBubble';

/* --------------------- TERMOS DE USO E PRIVACIDADE --------------------- */

export const TermsPrivacyView: React.FC = () => {
  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2.5">
        <FileText className="h-6 w-6 text-[#EA580C]" aria-hidden="true" />
        <h1 className="font-display text-xl font-bold text-[#0D2342] dark:text-white">
          Termos de uso e Privacidade
        </h1>
      </div>

      <MascotBubble
        pose="welcome"
        compact
        message="Tudo bem claro e sem letras miúdas: aqui dentro não tem venda nem cobrança nenhuma, e seus dados ficam separados na sua conta."
      />

      <div className="space-y-3">
        <section className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D2342] p-4 sm:p-5 space-y-2">
          <h2 className="font-display text-base font-bold text-[#0D2342] dark:text-white">
            1. Acesso exclusivo e ausência de pagamentos internos
          </h2>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            O Resolve em Casa é um ambiente exclusivo para compradores liberados pela Cakto. Não existe carrinho, assinatura, checkout ou qualquer botão de cobrança dentro do aplicativo. O acesso é liberado para o mesmo e-mail utilizado na compra e pode ser suspenso automaticamente em caso de reembolso, chargeback ou cancelamento.
          </p>
        </section>

        <section className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D2342] p-4 sm:p-5 space-y-2">
          <h2 className="font-display text-base font-bold text-[#0D2342] dark:text-white">
            2. Segurança em reparos domésticos
          </h2>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Os guias têm caráter educativo para pequenos reparos do dia a dia. Antes de iniciar qualquer procedimento elétrico ou hidráulico, desligue o disjuntor correspondente ou feche o registro de água. Caso o termômetro de risco ou o guia indiquem complexidade estrutural, elétrica de alta carga ou vazamento embutido, acione um profissional qualificado.
          </p>
        </section>

        <section className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D2342] p-4 sm:p-5 space-y-2">
          <h2 className="font-display text-base font-bold text-[#0D2342] dark:text-white">
            3. Privacidade e dados por conta
          </h2>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Seu inventário da casa, progresso de aulas, reparos concluídos, favoritos, caixa de ferramentas e diagnósticos do scanner ficam armazenados de forma isolada para a sua conta. Mensagens enviadas ao suporte são utilizadas exclusivamente para atendimento ao cliente.
          </p>
        </section>
      </div>
    </div>
  );
};

/* ----------------------------- SUPORTE ----------------------------- */

interface SupportViewProps {
  defaultEmail?: string;
  defaultName?: string;
}

export const SupportView: React.FC<SupportViewProps> = ({
  defaultEmail = '',
  defaultName = '',
}) => {
  const [config, setConfig] = useState<PublicSupportConfig | null>(null);
  const [senderName, setSenderName] = useState(defaultName);
  const [senderEmail, setSenderEmail] = useState(defaultEmail);
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [sentOk, setSentOk] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    publicRepository
      .getSupportConfig()
      .then(setConfig)
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSentOk(false);
    setSending(true);
    try {
      await publicRepository.sendSupportMessage({
        senderName,
        senderEmail,
        message,
      });
      setSentOk(true);
      setMessage('');
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Não foi possível enviar sua mensagem.'
      );
    } finally {
      setSending(false);
    }
  };

  const cleanPhone = (config?.supportWhatsapp ?? '').replace(/\D/g, '');
  const whatsappHref = cleanPhone
    ? `https://wa.me/${cleanPhone.startsWith('55') ? cleanPhone : `55${cleanPhone}`}?text=${encodeURIComponent(
        'Olá! Preciso de ajuda com meu acesso ao Resolve em Casa.'
      )}`
    : null;

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2.5">
        <Headphones className="h-6 w-6 text-[#EA580C]" aria-hidden="true" />
        <h1 className="font-display text-xl font-bold text-[#0D2342] dark:text-white">
          Suporte ao usuário
        </h1>
      </div>

      <MascotBubble
        pose="pointing"
        compact
        message="Teve dúvida com o e-mail da compra ou precisa de ajuda? Chama no canal direto ou manda uma mensagem aqui embaixo."
      />

      {/* Canais configurados na Área do vendedor */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {whatsappHref ? (
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[60px] flex items-center gap-3 rounded-xl border border-[#EA580C] bg-[#EA580C] px-4 py-3 text-white hover:bg-[#dc4f07] transition-colors"
          >
            <MessageCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <p className="text-xs font-medium text-orange-100">WhatsApp do suporte</p>
              <p className="text-sm font-bold truncate">{config?.supportWhatsapp}</p>
            </div>
          </a>
        ) : (
          <div className="min-h-[60px] flex items-center gap-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D2342] px-4 py-3">
            <MessageCircle className="h-5 w-5 shrink-0 text-slate-400" aria-hidden="true" />
            <div className="min-w-0">
              <p className="text-xs text-slate-500 dark:text-slate-400">WhatsApp do suporte</p>
              <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                Use o formulário abaixo
              </p>
            </div>
          </div>
        )}

        {config?.supportEmail ? (
          <a
            href={`mailto:${encodeURIComponent(config.supportEmail)}`}
            className="min-h-[60px] flex items-center gap-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D2342] px-4 py-3 text-[#0D2342] dark:text-white hover:border-[#EA580C] transition-colors"
          >
            <Mail className="h-5 w-5 shrink-0 text-[#EA580C]" aria-hidden="true" />
            <div className="min-w-0">
              <p className="text-xs text-slate-500 dark:text-slate-400">E-mail de suporte</p>
              <p className="text-sm font-bold truncate">{config.supportEmail}</p>
            </div>
          </a>
        ) : null}
      </div>

      {/* Formulário direto para a Área do vendedor */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D2342] p-4 sm:p-5 space-y-4"
      >
        <h2 className="font-display text-base font-bold text-[#0D2342] dark:text-white">
          Enviar mensagem para o suporte
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="sup-name"
              className="block text-xs font-semibold text-[#0D2342] dark:text-slate-200 mb-1"
            >
              Seu nome
            </label>
            <input
              id="sup-name"
              type="text"
              required
              value={senderName}
              onChange={(e) => setSenderName(e.target.value)}
              placeholder="Ex: João Pedro"
              className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#08172E] px-3.5 py-2 text-sm text-[#0D2342] dark:text-white focus:border-[#EA580C] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="sup-email"
              className="block text-xs font-semibold text-[#0D2342] dark:text-slate-200 mb-1"
            >
              E-mail (o mesmo da compra, se já comprou)
            </label>
            <input
              id="sup-email"
              type="email"
              required
              value={senderEmail}
              onChange={(e) => setSenderEmail(e.target.value)}
              placeholder="seuemail@exemplo.com"
              className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#08172E] px-3.5 py-2 text-sm text-[#0D2342] dark:text-white focus:border-[#EA580C] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="sup-msg"
            className="block text-xs font-semibold text-[#0D2342] dark:text-slate-200 mb-1"
          >
            Como podemos ajudar?
          </label>
          <textarea
            id="sup-msg"
            rows={3}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Descreva sua dúvida sobre acesso ou uso do aplicativo..."
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#08172E] px-3.5 py-2.5 text-sm text-[#0D2342] dark:text-white focus:border-[#EA580C] focus:outline-none"
          />
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-red-200 dark:border-red-500/40 bg-red-50 dark:bg-red-950/40 px-3.5 py-2.5 text-xs text-red-900 dark:text-red-100"
          >
            <AlertCircle className="h-4 w-4 shrink-0 text-red-600 mt-0.5" aria-hidden="true" />
            <span>{errorMsg}</span>
          </div>
        )}

        {sentOk && (
          <div className="flex items-start gap-2 rounded-xl border border-emerald-200 dark:border-emerald-500/40 bg-emerald-50 dark:bg-emerald-950/40 px-3.5 py-2.5 text-xs text-emerald-900 dark:text-emerald-100">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" aria-hidden="true" />
            <span>Mensagem enviada! Nossa equipe responderá pelo e-mail informado.</span>
          </div>
        )}

        <button
          type="submit"
          disabled={sending}
          className="w-full min-h-[48px] flex items-center justify-center gap-2 rounded-xl bg-[#0D2342] dark:bg-[#EA580C] px-4 py-3 text-sm font-semibold text-white hover:opacity-95 disabled:opacity-60 cursor-pointer"
        >
          <Send className="h-4 w-4" aria-hidden="true" />
          <span>{sending ? 'Enviando...' : 'Enviar mensagem'}</span>
        </button>

        <div className="flex items-center gap-2 pt-1 text-xs text-slate-500 dark:text-slate-400">
          <ShieldCheck className="h-4 w-4 shrink-0 text-[#EA580C]" aria-hidden="true" />
          <span>Sem cobranças ou vendas dentro do aplicativo.</span>
        </div>
      </form>
    </div>
  );
};
