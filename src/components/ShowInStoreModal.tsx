import React from 'react';
import { X, Store } from 'lucide-react';
import type { ShoppingItem } from '../data/guides';

interface ShowInStoreModalProps {
  item: Pick<ShoppingItem, 'technicalName' | 'exactSpec' | 'storeClerkNote'> | null;
  onClose: () => void;
}

export const ShowInStoreModal: React.FC<ShowInStoreModalProps> = ({ item, onClose }) => {
  if (!item) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="store-card-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#08172E]/85 backdrop-blur-xs p-4"
    >
      <div className="w-full max-w-lg rounded-3xl border-2 border-[#EA580C] bg-white dark:bg-[#0D2342] p-6 sm:p-8 shadow-2xl space-y-6">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-[#EA580C]">
            <Store className="h-5 w-5" aria-hidden="true" />
            <span className="text-xs font-bold tracking-wide uppercase">
              Mostrar para o atendente
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar cartão da loja"
            className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 dark:bg-[#16345C] text-[#0D2342] dark:text-white hover:bg-slate-200 dark:hover:bg-[#224675] cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-4 py-2">
          <h2
            id="store-card-title"
            className="font-display text-2xl sm:text-3xl font-extrabold leading-tight text-[#0D2342] dark:text-white text-balance"
          >
            {item.technicalName}
          </h2>

          <div className="rounded-2xl bg-orange-50 dark:bg-[#EA580C]/20 border border-orange-200 dark:border-[#EA580C]/40 p-4">
            <p className="text-xs font-semibold text-[#EA580C] dark:text-orange-300">
              Medida / Especificação exata
            </p>
            <p className="mt-1 text-xl sm:text-2xl font-bold leading-snug text-[#0D2342] dark:text-white">
              {item.exactSpec}
            </p>
          </div>

          <p className="text-base leading-relaxed text-slate-700 dark:text-slate-200">
            &ldquo;{item.storeClerkNote}&rdquo;
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full min-h-[52px] rounded-2xl bg-[#0D2342] dark:bg-[#EA580C] px-6 py-3.5 text-base font-bold text-white hover:opacity-95 cursor-pointer"
        >
          Voltar para o guia
        </button>
      </div>
    </div>
  );
};
