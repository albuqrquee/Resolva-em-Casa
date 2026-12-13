import React, { useMemo, useState } from 'react';
import { X, Camera, Copy, Check, Send, PhoneCall, Trash2 } from 'lucide-react';
import { MascotBubble } from './MascotBubble';

export interface ReinforcementContext {
  title: string;
  diagnosisSummary: string;
  initialPhotoUrl?: string | null;
}

interface CallReinforcementModalProps {
  context: ReinforcementContext | null;
  userName: string;
  homeVoltage: string;
  onClose: () => void;
}

export const CallReinforcementModal: React.FC<CallReinforcementModalProps> = ({
  context,
  userName,
  homeVoltage,
  onClose,
}) => {
  const [neighborhood, setNeighborhood] = useState('');
  const [proPhone, setProPhone] = useState('');
  const [extraNotes, setExtraNotes] = useState('');
  const [photos, setPhotos] = useState<string[]>(() =>
    context?.initialPhotoUrl ? [context.initialPhotoUrl] : []
  );
  const [copied, setCopied] = useState(false);

  const formattedMessage = useMemo(() => {
    if (!context) return '';
    return [
      `*Pedido de Reforço - Resolve em Casa*`,
      `Solicitante: ${userName}`,
      `Problema: ${context.title}`,
      `Diagnóstico: ${context.diagnosisSummary}`,
      `Tensão da casa: ${homeVoltage}`,
      neighborhood.trim() ? `Bairro/Cidade: ${neighborhood.trim()}` : '',
      extraNotes.trim() ? `Observações: ${extraNotes.trim()}` : '',
      photos.length > 0
        ? `Fotos anexadas no celular: ${photos.length} foto(s) pronta(s) para enviar na conversa.`
        : '',
    ]
      .filter(Boolean)
      .join('\n');
  }, [context, userName, homeVoltage, neighborhood, extraNotes, photos.length]);

  if (!context) return null;

  const handleAddPhotos = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    const urls = files.slice(0, 3 - photos.length).map((f) => URL.createObjectURL(f));
    setPhotos((prev) => [...prev, ...urls].slice(0, 3));
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formattedMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  const cleanPhone = proPhone.replace(/\D/g, '');
  const whatsappUrl = cleanPhone
    ? `https://wa.me/55${cleanPhone}?text=${encodeURIComponent(formattedMessage)}`
    : `https://wa.me/?text=${encodeURIComponent(formattedMessage)}`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="reinforcement-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#08172E]/70 backdrop-blur-xs p-0 sm:p-4"
    >
      <div className="w-full sm:max-w-lg max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#0D2342] border border-slate-200 dark:border-slate-700 p-5 sm:p-6 shadow-2xl space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <PhoneCall className="h-5 w-5 text-[#EA580C]" aria-hidden="true" />
            <h2
              id="reinforcement-title"
              className="font-display text-lg font-bold text-[#0D2342] dark:text-white"
            >
              Chamar reforço
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar pedido de reforço"
            className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#16345C] cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <MascotBubble
          pose="pointing"
          compact
          message="Sem problema chamar quem entende! Já montei o resumo técnico e você pode anexar fotos pra mandar pro profissional da sua região."
        />

        {/* Diagnóstico resumido */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#08172E] p-3.5 space-y-1">
          <p className="text-xs font-semibold text-[#EA580C]">Resumo do diagnóstico</p>
          <p className="text-sm font-bold text-[#0D2342] dark:text-white">{context.title}</p>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            {context.diagnosisSummary}
          </p>
        </div>

        {/* Fotos para enviar */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#0D2342] dark:text-slate-200">
              Fotos do problema ({photos.length}/3)
            </span>
            {photos.length < 3 && (
              <label className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-slate-100 dark:bg-[#16345C] px-3 py-1.5 text-xs font-semibold text-[#0D2342] dark:text-white hover:bg-slate-200 dark:hover:bg-[#224675] cursor-pointer">
                <Camera className="h-3.5 w-3.5 text-[#EA580C]" aria-hidden="true" />
                <span>Adicionar foto</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleAddPhotos}
                  className="sr-only"
                />
              </label>
            )}
          </div>

          {photos.length > 0 && (
            <div className="grid grid-cols-3 gap-2">
              {photos.map((url, idx) => (
                <div
                  key={url}
                  className="relative aspect-square overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700"
                >
                  <img
                    src={url}
                    alt={`Foto ${idx + 1} do problema`}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setPhotos((prev) => prev.filter((_, i) => i !== idx))}
                    aria-label="Remover foto"
                    className="absolute right-1 top-1 flex h-7 w-7 items-center justify-center rounded-lg bg-[#08172E]/80 text-white cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Local e telefone do profissional */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="pro-neighborhood"
              className="block text-xs font-semibold text-[#0D2342] dark:text-slate-200 mb-1"
            >
              Seu bairro / cidade
            </label>
            <input
              id="pro-neighborhood"
              type="text"
              value={neighborhood}
              onChange={(e) => setNeighborhood(e.target.value)}
              placeholder="Ex: Vila Mariana, SP"
              className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#08172E] px-3 py-2 text-sm text-[#0D2342] dark:text-white placeholder:text-slate-400 focus:border-[#EA580C] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="pro-whatsapp"
              className="block text-xs font-semibold text-[#0D2342] dark:text-slate-200 mb-1"
            >
              WhatsApp do profissional (opcional)
            </label>
            <input
              id="pro-whatsapp"
              type="tel"
              inputMode="tel"
              value={proPhone}
              onChange={(e) => setProPhone(e.target.value)}
              placeholder="(11) 99999-9999"
              className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#08172E] px-3 py-2 text-sm text-[#0D2342] dark:text-white placeholder:text-slate-400 focus:border-[#EA580C] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="pro-notes"
            className="block text-xs font-semibold text-[#0D2342] dark:text-slate-200 mb-1"
          >
            Detalhe extra (horário, acesso, andar)
          </label>
          <textarea
            id="pro-notes"
            rows={2}
            value={extraNotes}
            onChange={(e) => setExtraNotes(e.target.value)}
            placeholder="Ex: Melhor horário após 18h, prédio com portaria."
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#08172E] px-3 py-2 text-sm text-[#0D2342] dark:text-white placeholder:text-slate-400 focus:border-[#EA580C] focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
          <button
            type="button"
            onClick={handleCopy}
            className="min-h-[48px] flex items-center justify-center gap-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#16345C] px-4 py-2.5 text-sm font-semibold text-[#0D2342] dark:text-white hover:bg-slate-50 dark:hover:bg-[#224675] cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-[#EA580C]" aria-hidden="true" />
                <span>Pedido copiado</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" aria-hidden="true" />
                <span>Copiar resumo</span>
              </>
            )}
          </button>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[48px] flex items-center justify-center gap-2 rounded-xl bg-[#EA580C] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#dc4f07] transition-colors"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            <span>Enviar no WhatsApp</span>
          </a>
        </div>
      </div>
    </div>
  );
};
