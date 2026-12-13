import React from 'react';
import {
  ZapOff,
  DropletOff,
  Flame,
  Waves,
  Ruler,
  Drill,
  Tv,
  Wrench,
  PlugZap,
  PaintRoller,
  CheckCircle2,
} from 'lucide-react';
import type { PanelDiagramType } from '../data/guides';

interface PanelDiagramProps {
  type: PanelDiagramType;
  panelNumber: number;
}

const DIAGRAM_LABELS: Record<PanelDiagramType, { label: string; sub: string }> = {
  'breaker-off': { label: 'DISJUNTOR DESLIGADO', sub: 'Chave para baixo (OFF)' },
  'valve-close': { label: 'REGISTRO FECHADO', sub: 'Sentido horário até travar' },
  'shower-resistor': { label: 'ENCAIXE NOS PINOS', sub: 'Alinhar terminais sem forçar' },
  'water-flush': { label: 'ÁGUA FRIA PRIMEIRO', sub: 'Encher 15s antes de ligar energia' },
  'siphon-bucket': { label: 'BALDE EMBAIXO', sub: 'Soltar copo do sifão com a mão' },
  'level-mark': { label: 'NÍVEL E MARCAÇÃO', sub: 'Longe de tomadas e canos' },
  'drill-wall': { label: 'BROCA NO LIMITE', sub: 'Fita crepe marca a profundidade' },
  'tv-mount': { label: 'SUPORTE TRAVADO', sub: 'Parafusos firmes na alvenaria' },
  'faucet-cartridge': { label: 'TROCA DO REPARO', sub: 'Pano protegendo o cromado' },
  'toilet-tank': { label: 'CAIXA ACOPLADA', sub: 'Limpar sede e ajustar obturador' },
  'outlet-wires': { label: 'FIOS IDENTIFICADOS', sub: 'Foto antes · aperto firme' },
  'paint-wall': { label: 'RECORTE E ROLO EM W', sub: 'Proteção com fita crepe' },
  'finish-check': { label: 'CONFERÊNCIA FINAL', sub: 'Testar funcionamento e vedação' },
};

export const PanelDiagram: React.FC<PanelDiagramProps> = ({ type, panelNumber }) => {
  const meta = DIAGRAM_LABELS[type];

  const renderGraphic = () => {
    switch (type) {
      case 'breaker-off':
        return (
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-14 flex-col items-center justify-between rounded-xl border-2 border-[#0D2342] dark:border-slate-300 bg-white dark:bg-[#08172E] p-2">
              <span className="text-[9px] font-bold text-slate-400">ON</span>
              <div className="h-5 w-8 rounded bg-[#EA580C] flex items-center justify-center text-[9px] font-extrabold text-white">
                OFF
              </div>
            </div>
            <ZapOff className="h-10 w-10 text-[#EA580C]" aria-hidden="true" />
          </div>
        );
      case 'valve-close':
        return (
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#0D2342] dark:border-slate-300 bg-white dark:bg-[#08172E]">
              <div className="h-2.5 w-10 rounded-full bg-[#EA580C]" />
            </div>
            <DropletOff className="h-10 w-10 text-[#EA580C]" aria-hidden="true" />
          </div>
        );
      case 'shower-resistor':
        return <Flame className="h-12 w-12 text-[#EA580C]" aria-hidden="true" />;
      case 'water-flush':
      case 'siphon-bucket':
        return <Waves className="h-12 w-12 text-[#0D2342] dark:text-[#F97316]" aria-hidden="true" />;
      case 'level-mark':
        return <Ruler className="h-12 w-12 text-[#EA580C]" aria-hidden="true" />;
      case 'drill-wall':
        return <Drill className="h-12 w-12 text-[#0D2342] dark:text-[#F97316]" aria-hidden="true" />;
      case 'tv-mount':
        return <Tv className="h-12 w-12 text-[#0D2342] dark:text-[#F97316]" aria-hidden="true" />;
      case 'faucet-cartridge':
      case 'toilet-tank':
        return <Wrench className="h-12 w-12 text-[#EA580C]" aria-hidden="true" />;
      case 'outlet-wires':
        return <PlugZap className="h-12 w-12 text-[#EA580C]" aria-hidden="true" />;
      case 'paint-wall':
        return <PaintRoller className="h-12 w-12 text-[#EA580C]" aria-hidden="true" />;
      case 'finish-check':
        return <CheckCircle2 className="h-12 w-12 text-[#EA580C]" aria-hidden="true" />;
    }
  };

  return (
    <div className="relative overflow-hidden rounded-xl border-2 border-[#0D2342] dark:border-slate-500 bg-slate-50 dark:bg-[#0D2342]/70 px-4 py-5 flex flex-col items-center justify-center text-center gap-2.5">
      <span className="absolute left-3 top-2.5 text-[11px] font-extrabold tracking-wide text-[#0D2342] dark:text-slate-200 tabular-nums">
        QUADRO {String(panelNumber).padStart(2, '0')}
      </span>
      <div className="mt-3">{renderGraphic()}</div>
      <div>
        <p className="font-display text-xs font-extrabold tracking-wide text-[#0D2342] dark:text-white">
          {meta.label}
        </p>
        <p className="text-xs text-slate-600 dark:text-slate-300">{meta.sub}</p>
      </div>
    </div>
  );
};
