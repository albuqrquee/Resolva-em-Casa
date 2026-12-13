import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  AlertTriangle,
  Bookmark,
  CheckCircle2,
  Wrench,
  Store,
  ShieldAlert,
  PhoneCall,
  CheckSquare,
  Square,
  Volume2,
  VolumeX,
  Mic,
  MicOff,
} from 'lucide-react';
import type { ComicStepPanel, RepairGuide, ShoppingItem } from '../data/guides';
import { MascotBubble } from './MascotBubble';
import { PanelDiagram } from './PanelDiagram';
import { ShowInStoreModal } from './ShowInStoreModal';
import type { ReinforcementContext } from './CallReinforcementModal';

interface GuideDetailViewProps {
  guide: RepairGuide;
  isCompleted: boolean;
  isFavorite: boolean;
  onToggleCompleted: (guideId: string) => void;
  onToggleFavorite: (guideId: string) => void;
  onBack: () => void;
  onCallReinforcement: (context: ReinforcementContext) => void;
}

type GuideSection = 'quadrinhos' | 'lista' | 'seguranca';

interface SpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionInstance;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

export const GuideDetailView: React.FC<GuideDetailViewProps> = ({
  guide,
  isCompleted,
  isFavorite,
  onToggleCompleted,
  onToggleFavorite,
  onBack,
  onCallReinforcement,
}) => {
  const [section, setSection] = useState<GuideSection>('quadrinhos');
  const [panelIndex, setPanelIndex] = useState(0);
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});
  const [storeItem, setStoreItem] = useState<ShoppingItem | null>(null);

  const [isSpeaking, setIsSpeaking] = useState(false);
  const [handsFreeActive, setHandsFreeActive] = useState(false);
  const [lastVoiceCommand, setLastVoiceCommand] = useState<string | null>(null);
  const [voiceError, setVoiceError] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const handsFreeRef = useRef(false);
  const panelIndexRef = useRef(0);

  const panels = guide.comicSteps;
  const activePanel = panels[panelIndex] ?? panels[0];
  const isFirstPanel = panelIndex === 0;
  const isLastPanel = panelIndex === panels.length - 1;

  useEffect(() => {
    panelIndexRef.current = panelIndex;
  }, [panelIndex]);

  useEffect(() => {
    handsFreeRef.current = handsFreeActive;
  }, [handsFreeActive]);

  const stopSpeech = useCallback(() => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, []);

  const speakPanel = useCallback(
    (panel: ComicStepPanel) => {
      if (!('speechSynthesis' in window)) {
        setVoiceError('Seu navegador não suporta leitura em voz alta.');
        return;
      }
      window.speechSynthesis.cancel();
      const parts = [
        `Quadro ${panel.panelNumber} de ${panels.length}.`,
        panel.title,
        panel.action,
        panel.safetyNote ? `Atenção: ${panel.safetyNote}` : '',
        `Dica: ${panel.mascotLine}`,
      ]
        .filter(Boolean)
        .join(' ');

      const utterance = new SpeechSynthesisUtterance(parts);
      utterance.lang = 'pt-BR';
      utterance.rate = 1;
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
    },
    [panels.length]
  );

  const stopHandsFree = useCallback(() => {
    handsFreeRef.current = false;
    setHandsFreeActive(false);
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignora parada duplicada
      }
      recognitionRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      stopSpeech();
      stopHandsFree();
    };
  }, [stopSpeech, stopHandsFree]);

  const toggleHandsFree = () => {
    if (handsFreeActive) {
      stopHandsFree();
      stopSpeech();
      setLastVoiceCommand(null);
      return;
    }

    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setVoiceError(
        'Comando de voz não disponível neste navegador. Use o botão "Ouvir quadro" para leitura em voz alta.'
      );
      return;
    }

    setVoiceError(null);
    const recognition = new Ctor();
    recognition.lang = 'pt-BR';
    recognition.continuous = true;
    recognition.interimResults = false;

    recognition.onresult = (event) => {
      const idx = event.results.length - 1;
      const transcript = (event.results[idx]?.[0]?.transcript ?? '').toLowerCase().trim();
      if (!transcript) return;
      setLastVoiceCommand(transcript);

      if (
        transcript.includes('próximo') ||
        transcript.includes('proximo') ||
        transcript.includes('avançar') ||
        transcript.includes('avancar')
      ) {
        const nextIdx = Math.min(panels.length - 1, panelIndexRef.current + 1);
        setPanelIndex(nextIdx);
        speakPanel(panels[nextIdx]);
      } else if (transcript.includes('repetir') || transcript.includes('de novo') || transcript.includes('ler')) {
        speakPanel(panels[panelIndexRef.current]);
      } else if (transcript.includes('anterior') || transcript.includes('voltar')) {
        const prevIdx = Math.max(0, panelIndexRef.current - 1);
        setPanelIndex(prevIdx);
        speakPanel(panels[prevIdx]);
      } else if (transcript.includes('parar') || transcript.includes('silêncio')) {
        stopSpeech();
      }
    };

    recognition.onerror = (event) => {
      if (event.error === 'not-allowed') {
        setVoiceError('Permita acesso ao microfone para usar comandos de voz.');
        stopHandsFree();
      }
    };

    recognition.onend = () => {
      if (handsFreeRef.current) {
        try {
          recognition.start();
        } catch {
          stopHandsFree();
        }
      }
    };

    try {
      recognition.start();
      recognitionRef.current = recognition;
      setHandsFreeActive(true);
      speakPanel(activePanel);
    } catch {
      setVoiceError('Não foi possível iniciar o microfone neste aparelho.');
    }
  };

  const toggleCheck = (key: string) => {
    setCheckedItems((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="space-y-4">
      {/* Barra superior compacta */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => {
            stopSpeech();
            stopHandsFree();
            onBack();
          }}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl px-2.5 py-2 text-sm font-semibold text-[#0D2342] dark:text-white hover:bg-slate-100 dark:hover:bg-[#16345C] transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Voltar</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onToggleFavorite(guide.id)}
            aria-label={isFavorite ? 'Remover dos favoritos' : 'Salvar nos favoritos'}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D2342] hover:bg-slate-50 dark:hover:bg-[#16345C] cursor-pointer"
          >
            <Bookmark
              className={`h-4 w-4 ${
                isFavorite ? 'fill-[#EA580C] text-[#EA580C]' : 'text-slate-500 dark:text-slate-300'
              }`}
              aria-hidden="true"
            />
          </button>

          <button
            type="button"
            onClick={() =>
              onCallReinforcement({
                title: guide.title,
                diagnosisSummary: `Guia: ${guide.title} (${guide.category}). Motivo: ${guide.whenToCallPro}`,
              })
            }
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D2342] px-3.5 py-2 text-xs font-semibold text-[#0D2342] dark:text-white hover:bg-slate-50 dark:hover:bg-[#16345C] cursor-pointer whitespace-nowrap"
          >
            <PhoneCall className="h-3.5 w-3.5 text-[#EA580C]" aria-hidden="true" />
            <span>Chamar reforço</span>
          </button>
        </div>
      </div>

      {/* Cabeçalho e estimativa de custo / economia */}
      <div className="space-y-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0D2342] dark:text-white text-balance">
            {guide.title}
          </h1>
          <p className="mt-0.5 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            {guide.category} · {guide.duration} · {guide.difficulty}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D2342] px-3.5 py-2.5">
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Peças estimadas
            </p>
            <p className="mt-0.5 text-sm font-bold text-[#0D2342] dark:text-white tabular-nums">
              {guide.estimatedPartsCost}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D2342] px-3.5 py-2.5">
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Comparado ao profissional
            </p>
            <p className="mt-0.5 text-sm font-bold text-[#EA580C] tabular-nums">
              {guide.estimatedSavings}
            </p>
          </div>
        </div>
      </div>

      {/* Navegação interna por tela */}
      <div className="grid grid-cols-3 gap-1 rounded-xl bg-slate-200/70 dark:bg-[#0D2342] p-1 border border-transparent dark:border-slate-700">
        <button
          type="button"
          onClick={() => setSection('quadrinhos')}
          className={`min-h-[42px] rounded-lg px-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
            section === 'quadrinhos'
              ? 'bg-white dark:bg-[#EA580C] text-[#0D2342] dark:text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-300 hover:text-[#0D2342] dark:hover:text-white'
          }`}
        >
          Passo a passo
        </button>
        <button
          type="button"
          onClick={() => setSection('lista')}
          className={`min-h-[42px] rounded-lg px-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
            section === 'lista'
              ? 'bg-white dark:bg-[#EA580C] text-[#0D2342] dark:text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-300 hover:text-[#0D2342] dark:hover:text-white'
          }`}
        >
          Checklist e Loja
        </button>
        <button
          type="button"
          onClick={() => setSection('seguranca')}
          className={`min-h-[42px] rounded-lg px-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
            section === 'seguranca'
              ? 'bg-white dark:bg-[#EA580C] text-[#0D2342] dark:text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-300 hover:text-[#0D2342] dark:hover:text-white'
          }`}
        >
          Segurança
        </button>
      </div>

      {/* ABA 1: PASSO A PASSO EM QUADRINHOS + VOZ / MODO MÃOS SUJAS */}
      {section === 'quadrinhos' && activePanel && (
        <div className="space-y-3.5">
          {/* Controles de áudio e modo mãos sujas */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => (isSpeaking ? stopSpeech() : speakPanel(activePanel))}
              className={`min-h-[44px] flex items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                isSpeaking
                  ? 'border-[#EA580C] bg-[#EA580C] text-white'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D2342] text-[#0D2342] dark:text-white hover:bg-slate-50 dark:hover:bg-[#16345C]'
              }`}
            >
              {isSpeaking ? (
                <>
                  <VolumeX className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Parar leitura</span>
                </>
              ) : (
                <>
                  <Volume2 className="h-4 w-4 shrink-0 text-[#EA580C]" aria-hidden="true" />
                  <span>Ouvir quadro</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={toggleHandsFree}
              className={`min-h-[44px] flex items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                handsFreeActive
                  ? 'border-[#EA580C] bg-[#0D2342] text-white'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D2342] text-[#0D2342] dark:text-white hover:bg-slate-50 dark:hover:bg-[#16345C]'
              }`}
            >
              {handsFreeActive ? (
                <>
                  <Mic className="h-4 w-4 shrink-0 text-[#F97316]" aria-hidden="true" />
                  <span>Voz ativa (ouvir)</span>
                </>
              ) : (
                <>
                  <MicOff className="h-4 w-4 shrink-0 text-[#EA580C]" aria-hidden="true" />
                  <span>Modo mãos sujas</span>
                </>
              )}
            </button>
          </div>

          {handsFreeActive && (
            <div className="rounded-xl border border-[#EA580C]/40 bg-orange-50 dark:bg-[#EA580C]/15 px-3.5 py-2.5 text-xs text-[#0D2342] dark:text-orange-100">
              <p className="font-semibold">
                Modo mãos sujas ativo · Diga: &ldquo;próximo passo&rdquo;, &ldquo;repetir&rdquo; ou &ldquo;anterior&rdquo;
              </p>
              {lastVoiceCommand && (
                <p className="mt-0.5 text-[11px] opacity-80">
                  Último comando ouvido: &ldquo;{lastVoiceCommand}&rdquo;
                </p>
              )}
            </div>
          )}

          {voiceError && (
            <p className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D2342] px-3.5 py-2.5 text-xs text-slate-600 dark:text-slate-300">
              {voiceError}
            </p>
          )}

          {/* Progresso dos quadrinhos */}
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span className="tabular-nums">
              Quadro {panelIndex + 1} de {panels.length}
            </span>
            <div className="flex items-center gap-1.5">
              {panels.map((p, idx) => (
                <button
                  key={p.panelNumber}
                  type="button"
                  aria-label={`Ir para quadro ${idx + 1}`}
                  onClick={() => setPanelIndex(idx)}
                  className={`h-2.5 rounded-full transition-all cursor-pointer ${
                    idx === panelIndex
                      ? 'w-7 bg-[#EA580C]'
                      : 'w-2.5 bg-slate-300 dark:bg-slate-600'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Quadro único em destaque */}
          <article className="rounded-2xl border-2 border-[#0D2342] dark:border-slate-600 bg-white dark:bg-[#0D2342] p-4 sm:p-5 space-y-4 shadow-sm">
            <PanelDiagram
              type={activePanel.diagram}
              panelNumber={activePanel.panelNumber}
            />

            <div className="space-y-1.5">
              <h2 className="font-display text-lg sm:text-xl font-bold text-[#0D2342] dark:text-white text-balance">
                {activePanel.title}
              </h2>
              <p className="text-sm sm:text-base leading-relaxed text-slate-700 dark:text-slate-200">
                {activePanel.action}
              </p>
            </div>

            {activePanel.safetyNote && (
              <div className="flex items-start gap-2.5 rounded-xl border border-orange-200 dark:border-orange-500/40 bg-orange-50 dark:bg-orange-500/15 px-3.5 py-2.5">
                <AlertTriangle
                  className="h-4 w-4 shrink-0 text-[#EA580C] mt-0.5"
                  aria-hidden="true"
                />
                <p className="text-xs font-semibold text-[#0D2342] dark:text-orange-100 leading-snug">
                  {activePanel.safetyNote}
                </p>
              </div>
            )}

            <MascotBubble
              pose={activePanel.pose}
              compact
              message={activePanel.mascotLine}
            />
          </article>

          {/* Controles de navegação entre quadros */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              disabled={isFirstPanel}
              onClick={() => {
                const prev = Math.max(0, panelIndex - 1);
                setPanelIndex(prev);
                if (handsFreeActive) speakPanel(panels[prev]);
              }}
              className="min-h-[48px] flex items-center justify-center gap-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#0D2342] px-4 py-3 text-sm font-semibold text-[#0D2342] dark:text-white hover:bg-slate-50 dark:hover:bg-[#16345C] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Quadro anterior</span>
            </button>

            {!isLastPanel ? (
              <button
                type="button"
                onClick={() => {
                  const next = Math.min(panels.length - 1, panelIndex + 1);
                  setPanelIndex(next);
                  if (handsFreeActive) speakPanel(panels[next]);
                }}
                className="min-h-[48px] flex items-center justify-center gap-2 rounded-xl bg-[#EA580C] px-4 py-3 text-sm font-semibold text-white hover:bg-[#dc4f07] cursor-pointer"
              >
                <span>Próximo quadro</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onToggleCompleted(guide.id)}
                className={`min-h-[48px] flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition-colors cursor-pointer ${
                  isCompleted
                    ? 'border border-[#EA580C] bg-orange-50 dark:bg-[#EA580C]/20 text-[#EA580C] dark:text-orange-200'
                    : 'bg-[#0D2342] dark:bg-[#EA580C] text-white hover:opacity-95'
                }`}
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>{isCompleted ? 'Concluído!' : 'Concluir reparo'}</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* ABA 2: CHECKLIST DE FERRAMENTAS/MATERIAIS + LISTA DE COMPRAS INTELIGENTE */}
      {section === 'lista' && (
        <div className="space-y-4">
          <section className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D2342] p-4 space-y-3">
            <div className="flex items-center gap-2">
              <Wrench className="h-4 w-4 text-[#EA580C]" aria-hidden="true" />
              <h2 className="font-display text-sm font-bold text-[#0D2342] dark:text-white">
                Checklist de ferramentas e materiais
              </h2>
            </div>

            <div className="space-y-1.5">
              {[...guide.tools, ...guide.materials].map((item) => {
                const checked = Boolean(checkedItems[item]);
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggleCheck(item)}
                    className="w-full min-h-[44px] flex items-center gap-3 rounded-xl px-2.5 py-2 text-left hover:bg-slate-50 dark:hover:bg-[#16345C] transition-colors cursor-pointer"
                  >
                    {checked ? (
                      <CheckSquare className="h-5 w-5 shrink-0 text-[#EA580C]" aria-hidden="true" />
                    ) : (
                      <Square className="h-5 w-5 shrink-0 text-slate-400" aria-hidden="true" />
                    )}
                    <span
                      className={`text-sm ${
                        checked
                          ? 'line-through text-slate-400 dark:text-slate-500'
                          : 'text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      {item}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-sm font-bold text-[#0D2342] dark:text-white">
              Lista de compras inteligente
            </h2>

            {guide.shoppingList.map((item) => (
              <div
                key={item.id}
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
                  className="w-full min-h-[52px] flex items-center justify-center gap-2.5 rounded-xl bg-[#0D2342] dark:bg-[#EA580C] px-4 py-3 text-base font-extrabold tracking-wide text-white hover:opacity-95 cursor-pointer"
                >
                  <Store className="h-5 w-5" aria-hidden="true" />
                  <span>MOSTRAR NA LOJA</span>
                </button>
              </div>
            ))}
          </section>
        </div>
      )}

      {/* ABA 3: SEGURANÇA E QUANDO CHAMAR PROFISSIONAL */}
      {section === 'seguranca' && (
        <div className="space-y-4">
          <div className="rounded-xl border border-orange-200 dark:border-orange-500/40 bg-orange-50 dark:bg-orange-500/15 p-4 space-y-2">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-[#EA580C]" aria-hidden="true" />
              <h2 className="font-display text-sm font-bold text-[#0D2342] dark:text-white">
                Alerta de segurança obrigatório
              </h2>
            </div>
            <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">
              {guide.safetyAlert}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D2342] p-4 space-y-3">
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-5 w-5 text-[#0D2342] dark:text-[#F97316]" aria-hidden="true" />
              <h2 className="font-display text-sm font-bold text-[#0D2342] dark:text-white">
                Quando chamar um profissional
              </h2>
            </div>
            <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">
              {guide.whenToCallPro}
            </p>
            <button
              type="button"
              onClick={() =>
                onCallReinforcement({
                  title: guide.title,
                  diagnosisSummary: `Preciso de reforço em ${guide.title}: ${guide.whenToCallPro}`,
                })
              }
              className="w-full min-h-[48px] flex items-center justify-center gap-2 rounded-xl bg-[#EA580C] px-4 py-3 text-sm font-semibold text-white hover:bg-[#dc4f07] cursor-pointer"
            >
              <PhoneCall className="h-4 w-4" aria-hidden="true" />
              <span>Montar pedido para profissional (Chamar reforço)</span>
            </button>
          </div>

          <MascotBubble pose="welcome" compact message={guide.mascotTip} />
        </div>
      )}

      <ShowInStoreModal item={storeItem} onClose={() => setStoreItem(null)} />
    </div>
  );
};
