import React, { useEffect, useState } from 'react';
import {
  Camera,
  Video,
  ScanLine,
  ShieldAlert,
  Droplets,
  Zap,
  KeyRound,
  Download,
  ChevronRight,
  Store,
  PhoneCall,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { REPAIR_GUIDES, type RepairGuide, type ShoppingItem } from '../data/guides';
import { SOS_EMERGENCIES, type SosEmergencyGuide } from '../data/sos';
import { MascotBubble } from './MascotBubble';
import { ShowInStoreModal } from './ShowInStoreModal';
import type { ReinforcementContext } from './CallReinforcementModal';

/* ----------------------------- SCANNER VIEW ----------------------------- */

interface ScanShoppingItem {
  technicalName: string;
  exactSpec: string;
  storeClerkNote: string;
}

interface ScanDiagnosisResult {
  diagnosisTitle: string;
  diagnosisSummary: string;
  mascotAdvice: string;
  riskLevel: 'diy' | 'caution' | 'pro';
  riskScore: number;
  riskReason: string;
  estimatedPartsCost: string;
  matchedGuideId?: string;
  steps: string[];
  shoppingList: ScanShoppingItem[];
}

interface ScannerViewProps {
  authToken: string;
  onSelectGuide: (guide: RepairGuide) => void;
  onCallReinforcement: (context: ReinforcementContext) => void;
  onDiagnosisSaved?: () => void;
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const base64 = result.includes(',') ? result.split(',')[1] ?? '' : result;
      resolve(base64);
    };
    reader.onerror = () => reject(new Error('Não foi possível ler o arquivo selecionado.'));
    reader.readAsDataURL(file);
  });
}

export const ScannerView: React.FC<ScannerViewProps> = ({
  authToken,
  onSelectGuide,
  onCallReinforcement,
  onDiagnosisSaved,
}) => {
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isVideo, setIsVideo] = useState(false);
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<ScanDiagnosisResult | null>(null);
  const [storeItem, setStoreItem] = useState<Pick<
    ShoppingItem,
    'technicalName' | 'exactSpec' | 'storeClerkNote'
  > | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 18 * 1024 * 1024) {
      setErrorMsg('Escolha uma foto ou vídeo curto de até 18 MB.');
      return;
    }
    setErrorMsg(null);
    setMediaFile(file);
    setIsVideo(file.type.startsWith('video/'));
    setPreviewUrl(URL.createObjectURL(file));
    setResult(null);
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mediaFile && !description.trim()) {
      setErrorMsg('Envie uma foto ou vídeo curto, ou escreva o que está acontecendo.');
      return;
    }

    setErrorMsg(null);
    setLoading(true);
    try {
      let mediaBase64 = '';
      let mimeType = '';
      if (mediaFile) {
        mediaBase64 = await fileToBase64(mediaFile);
        mimeType = mediaFile.type || 'image/jpeg';
      }

      const response = await fetch('/api/scan-problem', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          mediaBase64,
          mimeType,
          description: description.trim(),
        }),
      });

      const data = (await response.json()) as ScanDiagnosisResult & { error?: string };
      if (!response.ok) {
        throw new Error(data.error || 'Falha ao analisar o problema.');
      }

      setResult(data);
      onDiagnosisSaved?.();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Não foi possível concluir o diagnóstico.'
      );
    } finally {
      setLoading(false);
    }
  };

  const riskScore = Math.max(1, Math.min(10, result?.riskScore ?? 3));
  const riskPercent = riskScore * 10;
  const riskLabel =
    result?.riskLevel === 'pro' || riskScore >= 7
      ? 'Chame um profissional'
      : result?.riskLevel === 'caution' || riskScore >= 4
      ? 'Atenção redobrada'
      : 'Faça você mesmo';

  const matchedGuide = result?.matchedGuideId
    ? REPAIR_GUIDES.find((g) => g.id === result.matchedGuideId)
    : undefined;

  return (
    <div className="space-y-5">
      <h1 className="font-display text-xl font-bold text-[#0D2342] dark:text-white">
        Scanner de problemas
      </h1>

      <MascotBubble
        pose="pointing"
        compact
        message="Manda uma foto ou vídeo curto do defeito que eu analiso na hora, meço o risco e já separo a lista de peças."
      />

      <form
        onSubmit={handleAnalyze}
        className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D2342] p-4 sm:p-5 space-y-4"
      >
        {previewUrl ? (
          <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700 bg-black/5">
            {isVideo ? (
              <video
                src={previewUrl}
                controls
                playsInline
                className="h-52 w-full object-contain bg-black"
              />
            ) : (
              <img
                src={previewUrl}
                alt="Mídia enviada do problema"
                referrerPolicy="no-referrer"
                className="h-52 w-full object-cover"
              />
            )}
          </div>
        ) : (
          <div className="flex h-40 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-[#08172E] px-4 text-center">
            <div className="flex items-center gap-2 text-[#0D2342] dark:text-[#F97316]">
              <Camera className="h-7 w-7" aria-hidden="true" />
              <Video className="h-7 w-7" aria-hidden="true" />
            </div>
            <p className="mt-2 text-sm font-semibold text-[#0D2342] dark:text-white">
              Enviar foto ou vídeo curto
            </p>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Mostre bem o ponto com defeito (até 18 MB)
            </p>
          </div>
        )}

        <label className="w-full min-h-[46px] flex items-center justify-center gap-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-[#16345C] px-4 py-2.5 text-sm font-semibold text-[#0D2342] dark:text-white hover:bg-slate-100 dark:hover:bg-[#224675] transition-colors cursor-pointer">
          <Camera className="h-4 w-4 text-[#EA580C]" aria-hidden="true" />
          <span>{previewUrl ? 'Trocar foto / vídeo' : 'Escolher foto ou vídeo curto'}</span>
          <input
            type="file"
            accept="image/*,video/*"
            onChange={handleFileChange}
            className="sr-only"
          />
        </label>

        <div>
          <label
            htmlFor="scan-desc"
            className="block text-xs font-semibold text-[#0D2342] dark:text-slate-200 mb-1"
          >
            O que está acontecendo? (opcional se enviou mídia)
          </label>
          <input
            id="scan-desc"
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Ex: Registro do chuveiro está pingando mesmo fechado"
            className="w-full min-h-[46px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#08172E] px-3.5 py-2.5 text-sm text-[#0D2342] dark:text-white placeholder:text-slate-400 focus:border-[#EA580C] focus:outline-none"
          />
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-red-200 dark:border-red-500/40 bg-red-50 dark:bg-red-950/50 px-3.5 py-3 text-xs text-red-900 dark:text-red-100"
          >
            <AlertCircle className="h-4 w-4 shrink-0 text-red-600 dark:text-red-400 mt-0.5" aria-hidden="true" />
            <span>{errorMsg}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full min-h-[48px] flex items-center justify-center gap-2 rounded-xl bg-[#EA580C] px-5 py-3 text-sm font-semibold text-white hover:bg-[#dc4f07] disabled:opacity-60 transition-colors cursor-pointer"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Analisando problema...</span>
            </>
          ) : (
            <>
              <ScanLine className="h-4 w-4" aria-hidden="true" />
              <span>Gerar diagnóstico completo</span>
            </>
          )}
        </button>
      </form>

      {/* Resultado do diagnóstico */}
      {result && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D2342] p-4 sm:p-5 space-y-4">
            <div>
              <p className="text-xs font-semibold text-[#EA580C]">Diagnóstico identificado</p>
              <h2 className="mt-0.5 font-display text-lg font-bold text-[#0D2342] dark:text-white">
                {result.diagnosisTitle}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                {result.diagnosisSummary}
              </p>
              {result.estimatedPartsCost && (
                <p className="mt-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Peças estimadas: {result.estimatedPartsCost}
                </p>
              )}
            </div>

            {/* Termômetro de risco */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#08172E] p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#0D2342] dark:text-white">
                  Termômetro de risco
                </span>
                <span
                  className={`text-xs font-extrabold tabular-nums ${
                    riskScore >= 7 ? 'text-red-600 dark:text-red-400' : 'text-[#EA580C]'
                  }`}
                >
                  {riskLabel} ({riskScore}/10)
                </span>
              </div>

              <div className="relative h-3 w-full overflow-hidden rounded-full bg-gradient-to-r from-emerald-500 via-amber-400 to-red-600">
                <div
                  style={{ left: `calc(${riskPercent}% - 8px)` }}
                  className="absolute top-1/2 -translate-y-1/2 h-4 w-4 rounded-full border-2 border-white bg-[#0D2342] shadow"
                />
              </div>

              <div className="flex justify-between text-[11px] font-medium text-slate-500 dark:text-slate-400">
                <span>Faça você mesmo</span>
                <span>Chame um profissional</span>
              </div>

              <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                {result.riskReason}
              </p>
            </div>

            <MascotBubble pose="pointing" compact message={result.mascotAdvice} />

            {/* Botão Chamar reforço */}
            <button
              type="button"
              onClick={() =>
                onCallReinforcement({
                  title: result.diagnosisTitle,
                  diagnosisSummary: `${result.diagnosisSummary} (${riskLabel} · ${riskScore}/10)`,
                  initialPhotoUrl: !isVideo ? previewUrl : null,
                })
              }
              className="w-full min-h-[48px] flex items-center justify-center gap-2 rounded-xl border border-[#0D2342] dark:border-slate-500 bg-white dark:bg-[#16345C] px-4 py-3 text-sm font-semibold text-[#0D2342] dark:text-white hover:bg-slate-50 dark:hover:bg-[#224675] cursor-pointer"
            >
              <PhoneCall className="h-4 w-4 text-[#EA580C]" aria-hidden="true" />
              <span>Chamar reforço (enviar diagnóstico e fotos)</span>
            </button>

            {matchedGuide && (
              <button
                type="button"
                onClick={() => onSelectGuide(matchedGuide)}
                className="w-full min-h-[46px] flex items-center justify-center gap-2 rounded-xl bg-[#0D2342] dark:bg-[#EA580C] px-4 py-2.5 text-sm font-semibold text-white hover:opacity-95 cursor-pointer"
              >
                <span>Abrir guia completo em quadrinhos: {matchedGuide.title}</span>
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Passo a passo do scanner */}
          {result.steps?.length > 0 && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D2342] p-4 sm:p-5 space-y-3">
              <h3 className="font-display text-sm font-bold text-[#0D2342] dark:text-white">
                Passo a passo recomendado
              </h3>
              <ol className="space-y-2.5">
                {result.steps.map((step, i) => (
                  <li key={step} className="flex items-start gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#0D2342] dark:bg-[#EA580C] text-xs font-bold text-white tabular-nums">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                      {step}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {/* Lista de compras do scanner */}
          {result.shoppingList?.length > 0 && (
            <div className="space-y-2.5">
              <h3 className="font-display text-sm font-bold text-[#0D2342] dark:text-white">
                Lista de compras sugerida
              </h3>
              {result.shoppingList.map((item) => (
                <div
                  key={`${item.technicalName}-${item.exactSpec}`}
                  className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D2342] p-4 space-y-3"
                >
                  <div>
                    <p className="text-base font-bold text-[#0D2342] dark:text-white">
                      {item.technicalName}
                    </p>
                    <p className="mt-1 text-sm font-semibold text-[#EA580C]">
                      Medida: {item.exactSpec}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setStoreItem(item)}
                    className="w-full min-h-[50px] flex items-center justify-center gap-2 rounded-xl bg-[#0D2342] dark:bg-[#EA580C] px-4 py-3 text-base font-extrabold tracking-wide text-white hover:opacity-95 cursor-pointer"
                  >
                    <Store className="h-5 w-5" aria-hidden="true" />
                    <span>MOSTRAR NA LOJA</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <ShowInStoreModal item={storeItem} onClose={() => setStoreItem(null)} />
    </div>
  );
};

/* ------------------------------- SOS VIEW ------------------------------- */

const OFFLINE_SOS_KEY = 'resolve_em_casa:offline_sos_v1';

interface SosViewProps {
  onCallReinforcement: (context: ReinforcementContext) => void;
}

const SOS_ICONS: Record<SosEmergencyGuide['id'], React.ComponentType<{ className?: string }>> = {
  'cano-estourado': Droplets,
  'energia-metade': Zap,
  'chave-quebrada': KeyRound,
};

export const SosView: React.FC<SosViewProps> = ({ onCallReinforcement }) => {
  const [selectedId, setSelectedId] = useState<SosEmergencyGuide['id']>('cano-estourado');
  const [offlineSaved, setOfflineSaved] = useState<boolean>(() => {
    try {
      return Boolean(window.localStorage.getItem(OFFLINE_SOS_KEY));
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(OFFLINE_SOS_KEY, JSON.stringify(SOS_EMERGENCIES));
      setOfflineSaved(true);
    } catch {
      // ignora
    }
  }, []);

  const activeEmergency =
    SOS_EMERGENCIES.find((item) => item.id === selectedId) ?? SOS_EMERGENCIES[0];

  const handleDownloadOffline = () => {
    try {
      window.localStorage.setItem(OFFLINE_SOS_KEY, JSON.stringify(SOS_EMERGENCIES));
      setOfflineSaved(true);
    } catch {
      // ignora
    }

    const htmlDoc = `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>Guias SOS Offline - Resolve em Casa</title>
  <style>
    body{font-family:system-ui,-apple-system,sans-serif;max-width:720px;margin:0 auto;padding:20px;background:#f8fafc;color:#0d2342}
    h1{color:#0d2342;border-bottom:3px solid #ea580c;padding-bottom:8px}
    .card{background:#fff;border:1px solid #cbd5e1;border-radius:14px;padding:16px;margin:16px 0}
    .badge{color:#ea580c;font-weight:700;font-size:13px}
    ol{padding-left:20px;line-height:1.6}
  </style>
</head>
<body>
  <h1>Resolve em Casa · Guias SOS Offline</h1>
  <p>Arquivo salvo para consulta imediata sem conexão com a internet.</p>
  ${SOS_EMERGENCIES.map(
    (e) => `<div class="card">
      <div class="badge">${e.subtitle}</div>
      <h2>${e.title}</h2>
      <p><strong>Contenção imediata:</strong></p>
      <ol>${e.immediateSteps.map((s) => `<li>${s}</li>`).join('')}</ol>
      <p><strong>Não faça:</strong> ${e.doNotDo.join(' ')}</p>
      <p><strong>Quando chamar profissional:</strong> ${e.whenToCallPro}</p>
    </div>`
  ).join('')}
</body>
</html>`;

    const blob = new Blob([htmlDoc], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'sos-offline-resolve-em-casa.html';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <ShieldAlert className="h-6 w-6 text-[#EA580C]" aria-hidden="true" />
          <h1 className="font-display text-xl font-bold text-[#0D2342] dark:text-white">
            Modo SOS Emergência
          </h1>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        {SOS_EMERGENCIES.map((item) => {
          const Icon = SOS_ICONS[item.id];
          const active = item.id === activeEmergency.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedId(item.id)}
              className={`min-h-[64px] flex items-center gap-3 rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                active
                  ? 'border-[#EA580C] bg-[#0D2342] text-white'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D2342] text-[#0D2342] dark:text-white hover:border-[#EA580C]/50'
              }`}
            >
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
                  active ? 'bg-[#EA580C] text-white' : 'bg-orange-50 dark:bg-[#16345C] text-[#EA580C]'
                }`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <span className="text-sm font-bold leading-tight">{item.title}</span>
            </button>
          );
        })}
      </div>

      <MascotBubble
        pose={activeEmergency.id === 'cano-estourado' ? 'bathroom' : 'pointing'}
        compact
        message={activeEmergency.mascotAlert}
      />

      <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D2342] p-4 sm:p-5 space-y-4">
        <div>
          <p className="text-xs font-bold text-[#EA580C]">{activeEmergency.subtitle}</p>
          <h2 className="mt-0.5 font-display text-lg font-bold text-[#0D2342] dark:text-white">
            Contenção imediata
          </h2>
        </div>

        <ol className="space-y-3">
          {activeEmergency.immediateSteps.map((step, idx) => (
            <li key={step} className="flex items-start gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#EA580C] text-xs font-bold text-white tabular-nums">
                {String(idx + 1).padStart(2, '0')}
              </span>
              <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                {step}
              </p>
            </li>
          ))}
        </ol>

        <div className="rounded-xl border border-red-200 dark:border-red-500/40 bg-red-50 dark:bg-red-950/40 p-3.5 space-y-1.5">
          <p className="text-xs font-bold text-red-900 dark:text-red-200">
            O que não fazer agora
          </p>
          {activeEmergency.doNotDo.map((rule) => (
            <p key={rule} className="text-xs leading-relaxed text-red-800 dark:text-red-100">
              • {rule}
            </p>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={handleDownloadOffline}
            className="min-h-[48px] flex items-center justify-center gap-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-[#16345C] px-4 py-3 text-sm font-semibold text-[#0D2342] dark:text-white hover:bg-slate-100 dark:hover:bg-[#224675] cursor-pointer"
          >
            <Download className="h-4 w-4 text-[#EA580C]" aria-hidden="true" />
            <span>Baixar guias SOS offline</span>
          </button>

          <button
            type="button"
            onClick={() =>
              onCallReinforcement({
                title: `SOS: ${activeEmergency.title}`,
                diagnosisSummary: `${activeEmergency.subtitle}. ${activeEmergency.whenToCallPro}`,
              })
            }
            className="min-h-[48px] flex items-center justify-center gap-2 rounded-xl bg-[#EA580C] px-4 py-3 text-sm font-semibold text-white hover:bg-[#dc4f07] cursor-pointer"
          >
            <PhoneCall className="h-4 w-4" aria-hidden="true" />
            <span>Chamar reforço</span>
          </button>
        </div>

        {offlineSaved && (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Cópia de emergência salva no aparelho para consulta offline.
          </p>
        )}
      </div>
    </div>
  );
};
