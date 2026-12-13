import React, { useCallback, useEffect, useState } from 'react';
import { X, Compass, RotateCcw, Smartphone } from 'lucide-react';
import { MascotBubble } from './MascotBubble';

interface LevelRulerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface OrientationPermissionAPI {
  requestPermission?: () => Promise<'granted' | 'denied'>;
}

export const LevelRulerModal: React.FC<LevelRulerModalProps> = ({ isOpen, onClose }) => {
  const [mode, setMode] = useState<'level' | 'ruler'>('level');
  const [rawX, setRawX] = useState<number>(0);
  const [rawY, setRawY] = useState<number>(0);
  const [offsetX, setOffsetX] = useState<number>(0);
  const [offsetY, setOffsetY] = useState<number>(0);
  const [sensorActive, setSensorActive] = useState(false);
  const [sensorStatus, setSensorStatus] = useState<string | null>(null);

  // Calibração de escala da régua (px por cm, padrão ~37.8 px/cm = 96 DPI)
  const [pxPerCm, setPxPerCm] = useState<number>(38);

  const attachListener = useCallback(() => {
    const handleOrientation = (event: DeviceOrientationEvent) => {
      if (typeof event.gamma === 'number' || typeof event.beta === 'number') {
        const g = Math.max(-45, Math.min(45, Math.round(event.gamma ?? 0)));
        const b = Math.max(-45, Math.min(45, Math.round(event.beta ?? 0)));
        setRawX(g);
        setRawY(b);
        setSensorActive(true);
      }
    };
    window.addEventListener('deviceorientation', handleOrientation);
    return () => {
      window.removeEventListener('deviceorientation', handleOrientation);
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const api = window.DeviceOrientationEvent as unknown as OrientationPermissionAPI | undefined;
    if (api && typeof api.requestPermission === 'function') {
      // iOS exige gesto do usuário para liberar sensores
      return;
    }
    return attachListener();
  }, [isOpen, attachListener]);

  const handleRequestSensorPermission = async () => {
    const api = window.DeviceOrientationEvent as unknown as OrientationPermissionAPI | undefined;
    if (api && typeof api.requestPermission === 'function') {
      try {
        const res = await api.requestPermission();
        if (res === 'granted') {
          attachListener();
          setSensorStatus('Sensor do celular ativado.');
        } else {
          setSensorStatus('Permissão negada. Use os controles manuais abaixo.');
        }
      } catch {
        setSensorStatus('Não foi possível acessar o sensor neste aparelho.');
      }
    } else {
      attachListener();
      setSensorStatus(
        'Escutando sensores do aparelho. Se estiver no computador, use o ajuste manual.'
      );
    }
  };

  if (!isOpen) return null;

  const angleX = Math.max(-45, Math.min(45, rawX - offsetX));
  const angleY = Math.max(-45, Math.min(45, rawY - offsetY));
  const isAlignedX = Math.abs(angleX) <= 1;
  const isFlatAligned = Math.abs(angleX) <= 1 && Math.abs(angleY) <= 1;

  const bubbleOffsetPct = Math.max(-38, Math.min(38, (angleX / 45) * 38));
  const bullseyeX = Math.max(-32, Math.min(32, (angleX / 45) * 32));
  const bullseyeY = Math.max(-32, Math.min(32, (angleY / 45) * 32));

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="tool-modal-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#08172E]/70 backdrop-blur-xs p-0 sm:p-4"
    >
      <div className="w-full sm:max-w-md max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#0D2342] border border-slate-200 dark:border-slate-700 p-5 sm:p-6 shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <h2 id="tool-modal-title" className="font-display text-lg font-bold text-[#0D2342] dark:text-white">
            Nível e Régua
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar ferramenta"
            className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#16345C] hover:text-[#0D2342] dark:hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 dark:bg-[#08172E] p-1">
          <button
            type="button"
            onClick={() => setMode('level')}
            className={`min-h-[40px] rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              mode === 'level'
                ? 'bg-white dark:bg-[#EA580C] text-[#0D2342] dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-[#0D2342] dark:hover:text-white'
            }`}
          >
            Nível de bolha (2 eixos)
          </button>
          <button
            type="button"
            onClick={() => setMode('ruler')}
            className={`min-h-[40px] rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              mode === 'ruler'
                ? 'bg-white dark:bg-[#EA580C] text-[#0D2342] dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-[#0D2342] dark:hover:text-white'
            }`}
          >
            Régua calibrada
          </button>
        </div>

        {mode === 'level' ? (
          <div className="space-y-4">
            <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#08172E] p-4 text-center space-y-4">
              {/* Leitura X / Y */}
              <div className="flex items-center justify-center gap-5">
                <div className="flex items-center gap-1.5">
                  <Compass className="h-4 w-4 text-[#EA580C]" aria-hidden="true" />
                  <span className="text-lg font-bold text-[#0D2342] dark:text-white tabular-nums">
                    X: {angleX > 0 ? `+${angleX}°` : `${angleX}°`}
                  </span>
                </div>
                <span className="text-lg font-bold text-[#0D2342] dark:text-white tabular-nums">
                  Y: {angleY > 0 ? `+${angleY}°` : `${angleY}°`}
                </span>
              </div>

              {/* Nível horizontal + mira circular 2D */}
              <div className="flex items-center justify-center gap-4">
                <div className="relative flex-1 h-12 overflow-hidden rounded-full border-2 border-[#0D2342] dark:border-slate-400 bg-[#0D2342]/10 dark:bg-[#16345C]">
                  <div
                    aria-hidden="true"
                    className="absolute left-1/2 top-0 bottom-0 w-9 -translate-x-1/2 border-x border-dashed border-[#0D2342]/40 dark:border-slate-300/40"
                  />
                  <div
                    style={{ transform: `translate(calc(-50% + ${bubbleOffsetPct * 2}px), -50%)` }}
                    className={`absolute left-1/2 top-1/2 h-8 w-8 rounded-full transition-transform duration-100 ${
                      isAlignedX ? 'bg-[#EA580C]' : 'bg-[#0D2342] dark:bg-slate-200'
                    }`}
                  />
                </div>

                {/* Mira 2D para superfícies planas (ex: máquina de lavar) */}
                <div className="relative h-20 w-20 shrink-0 rounded-full border-2 border-[#0D2342] dark:border-slate-400 bg-[#0D2342]/10 dark:bg-[#16345C]">
                  <div
                    aria-hidden="true"
                    className="absolute left-1/2 top-1/2 h-7 w-7 -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-[#0D2342]/40 dark:border-slate-300/40"
                  />
                  <div
                    style={{
                      transform: `translate(calc(-50% + ${bullseyeX}px), calc(-50% + ${bullseyeY}px))`,
                    }}
                    className={`absolute left-1/2 top-1/2 h-5 w-5 rounded-full transition-transform duration-100 ${
                      isFlatAligned ? 'bg-[#EA580C]' : 'bg-[#0D2342] dark:bg-slate-200'
                    }`}
                  />
                </div>
              </div>

              <p className="text-xs font-semibold text-[#0D2342] dark:text-slate-200">
                {isFlatAligned
                  ? 'Nivelado nos 2 eixos (0°)'
                  : isAlignedX
                  ? 'Alinhado na horizontal (X = 0°)'
                  : 'Ajuste até a bolha ficar laranja no centro'}
              </p>

              {/* Ações de sensor e calibração */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleRequestSensorPermission}
                  className="min-h-[40px] flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#0D2342] px-2.5 py-2 text-xs font-semibold text-[#0D2342] dark:text-white cursor-pointer"
                >
                  <Smartphone className="h-3.5 w-3.5 text-[#EA580C]" aria-hidden="true" />
                  <span>{sensorActive ? 'Sensor ativo' : 'Ativar sensor'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setOffsetX(rawX);
                    setOffsetY(rawY);
                  }}
                  className="min-h-[40px] flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#0D2342] px-2.5 py-2 text-xs font-semibold text-[#0D2342] dark:text-white cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5 text-[#EA580C]" aria-hidden="true" />
                  <span>Zerar aqui</span>
                </button>
              </div>

              {sensorStatus && (
                <p className="text-[11px] text-slate-500 dark:text-slate-400">{sensorStatus}</p>
              )}

              {!sensorActive && (
                <div className="pt-1 space-y-2 text-left">
                  <div>
                    <label htmlFor="level-sim-x" className="block text-[11px] text-slate-500 dark:text-slate-400">
                      Teste manual eixo X ({rawX}°)
                    </label>
                    <input
                      id="level-sim-x"
                      type="range"
                      min={-45}
                      max={45}
                      value={rawX}
                      onChange={(e) => setRawX(Number(e.target.value))}
                      className="w-full accent-[#EA580C]"
                    />
                  </div>
                  <div>
                    <label htmlFor="level-sim-y" className="block text-[11px] text-slate-500 dark:text-slate-400">
                      Teste manual eixo Y ({rawY}°)
                    </label>
                    <input
                      id="level-sim-y"
                      type="range"
                      min={-45}
                      max={45}
                      value={rawY}
                      onChange={(e) => setRawY(Number(e.target.value))}
                      className="w-full accent-[#EA580C]"
                    />
                  </div>
                </div>
              )}
            </div>

            <MascotBubble
              pose="tv"
              compact
              message="Encosta o celular na prateleira ou em cima da máquina de lavar. Se a capa do celular for grossa, apoia e toca em 'Zerar aqui' antes."
            />
          </div>
        ) : (
          <div className="space-y-4">
            <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#08172E] p-4 space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-xs font-semibold text-[#0D2342] dark:text-white">
                  Régua em centímetros e milímetros
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  Escala {pxPerCm} px/cm
                </span>
              </div>

              <div className="overflow-x-auto rounded-lg border border-[#0D2342]/20 dark:border-slate-700 bg-slate-50 dark:bg-[#0D2342] p-3">
                <div
                  style={{ width: `${10 * pxPerCm}px` }}
                  className="relative h-20 border-t-2 border-[#0D2342] dark:border-slate-300 flex"
                >
                  {Array.from({ length: 10 }).map((_, cm) => (
                    <div
                      key={cm}
                      style={{ width: `${pxPerCm}px` }}
                      className="relative shrink-0 h-14 border-l border-[#0D2342] dark:border-slate-300"
                    >
                      <span className="absolute left-1 top-6 text-[11px] font-bold text-[#0D2342] dark:text-white tabular-nums">
                        {cm}
                      </span>
                      <div className="flex justify-between w-full">
                        {Array.from({ length: 10 }).map((__, mm) => (
                          <span
                            key={mm}
                            className={`w-px bg-slate-400 dark:bg-slate-400 ${
                              mm === 5 ? 'h-4 bg-[#EA580C]' : mm === 0 ? 'h-5' : 'h-2.5'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  ))}
                  <div className="relative h-14 border-l border-[#0D2342] dark:border-slate-300">
                    <span className="absolute left-1 top-6 text-[11px] font-bold text-[#0D2342] dark:text-white tabular-nums">
                      10
                    </span>
                  </div>
                </div>
              </div>

              {/* Calibrador com cartão bancário padrão (8,56 cm) */}
              <div className="space-y-1.5 pt-1">
                <div className="flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-300">
                  <span>Calibrar com cartão padrão (8,56 cm):</span>
                  <span className="font-bold text-[#EA580C] tabular-nums">
                    8,56 cm
                  </span>
                </div>
                <div
                  style={{ width: `${8.56 * pxPerCm}px` }}
                  className="h-5 rounded border border-dashed border-[#EA580C] bg-orange-50 dark:bg-[#EA580C]/20"
                />
                <input
                  type="range"
                  min={28}
                  max={60}
                  step={1}
                  value={pxPerCm}
                  onChange={(e) => setPxPerCm(Number(e.target.value))}
                  aria-label="Calibrar escala da régua"
                  className="w-full accent-[#EA580C]"
                />
              </div>
            </div>

            <MascotBubble
              pose="pointing"
              compact
              message="Encosta um cartão de banco na linha laranja pontilhada e ajusta o controle até bater certinho. Depois é só medir parafuso, bucha ou furo!"
            />
          </div>
        )}
      </div>
    </div>
  );
};
