import React from 'react';
import { Wrench } from 'lucide-react';

export type MascotPose = 'welcome' | 'bathroom' | 'tv' | 'pointing';

const MASCOT_IMAGES: Record<MascotPose, string> = {
  welcome: '/assets/aistudio/WhatsApp_Image_2026-12-13_at_02.13.59_cbd6b22c.jpeg',
  bathroom: '/assets/aistudio/WhatsApp_Image_2026-12-13_at_01.15.52_bf86d5ac.jpeg',
  tv: '/assets/aistudio/WhatsApp_Image_2026-12-13_at_02.13.58_871852d0.jpeg',
  pointing: '/assets/aistudio/WhatsApp_Image_2026-12-13_at_02.13.49_0e6614d5.jpeg',
};

interface MascotBubbleProps {
  message: string;
  pose?: MascotPose;
  compact?: boolean;
}

export const MascotBubble: React.FC<MascotBubbleProps> = ({
  message,
  pose = 'welcome',
  compact = false,
}) => {
  const [imgError, setImgError] = React.useState(false);

  return (
    <div className="flex items-start gap-3">
      <div
        className={`relative shrink-0 overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-600 bg-[#0D2342] ${
          compact ? 'h-14 w-14' : 'h-16 w-16 sm:h-20 sm:w-20'
        }`}
      >
        {!imgError ? (
          <img
            src={MASCOT_IMAGES[pose]}
            alt="Mascote Resolve em Casa com boné laranja e camisa xadrez azul"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover object-top"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[#0D2342] text-white">
            <Wrench className="h-6 w-6 text-[#F97316]" aria-hidden="true" />
          </div>
        )}
      </div>

      {/* Balão laranja obrigatório para todas as falas do mascote */}
      <div className="relative flex-1 rounded-2xl rounded-tl-sm bg-[#EA580C] px-4 py-3 text-white shadow-sm">
        <span
          aria-hidden="true"
          className="absolute -left-1.5 top-3.5 h-3 w-3 rotate-45 bg-[#EA580C]"
        />
        <p className="relative text-sm font-medium leading-snug text-white">
          {message}
        </p>
      </div>
    </div>
  );
};
