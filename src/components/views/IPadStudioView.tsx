import React, { useEffect, useRef, useState } from 'react';
import {
  Bot,
  CheckCircle2,
  Download,
  Eraser,
  Highlighter,
  Image as ImageIcon,
  PenTool,
  RefreshCw,
  RotateCcw,
  Send,
  Settings,
  Sparkles,
  Tablet,
  Trash2,
} from 'lucide-react';
import { ALL_MICROTOPICS } from '../../data/curriculum';
import type { Microtopic, UserStudyProfile } from '../../types/study';
import type { DeviceModePreference } from '../../utils/deviceDetection';
import {
  loadOllamaConfig,
  type OllamaConfig,
  type OllamaFeedbackResponse,
  type OllamaModelInfo,
  probeOllamaServer,
  requestStudyAndSummaryFeedback,
  saveOllamaConfig,
} from '../../utils/ollamaClient';
import {
  CopyAbilityBadge,
  KirbyMascot,
} from '../KirbyArtwork';
import { MathMarkdown } from '../MathMarkdown';

export type PaperTemplateId =
  | 'dot-grid'
  | 'eng-grid'
  | 'cornell'
  | 'kirby-pink'
  | 'blank';

const INK_COLORS = [
  { id: '#1E1B4B', label: 'Azul-Noite Nankin' },
  { id: '#E11D48', label: 'Rosa/Vermelho Destaque' },
  { id: '#2563EB', label: 'Azul Caneta' },
  { id: '#059669', label: 'Verde Engenharia' },
  { id: '#7C3AED', label: 'Roxo Elétrica' },
  { id: '#D97706', label: 'Âmbar Termo' },
];

const HIGHLIGHT_COLORS = [
  { id: 'rgba(253, 224, 71, 0.38)', label: 'Marca-Texto Amarelo' },
  { id: 'rgba(244, 140, 165, 0.35)', label: 'Marca-Texto Rosa Kirby' },
  { id: 'rgba(125, 211, 252, 0.38)', label: 'Marca-Texto Azul' },
  { id: 'rgba(134, 239, 172, 0.38)', label: 'Marca-Texto Verde' },
];

const CANVAS_STORAGE_PREFIX = 'studymylove_ipad_canvas_v1_';

interface ApplePencilNotebookCanvasProps {
  microtopic: Microtopic;
  profile: UserStudyProfile;
  onUpdateProfile: (next: UserStudyProfile) => void;
  onEarnGems?: (gems: number, reason: string) => void;
  compactMode?: boolean;
}

export const ApplePencilNotebookCanvas: React.FC<
  ApplePencilNotebookCanvasProps
> = ({
  microtopic,
  profile,
  onUpdateProfile,
  onEarnGems,
  compactMode = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);

  const [tool, setTool] = useState<'pen' | 'highlighter' | 'eraser'>('pen');
  const [inkColor, setInkColor] = useState(INK_COLORS[0].id);
  const [highlightColor, setHighlightColor] = useState(HIGHLIGHT_COLORS[0].id);
  const [strokeWidth, setStrokeWidth] = useState(3);
  const [paperTemplate, setPaperTemplate] =
    useState<PaperTemplateId>('eng-grid');
  const [strictPencilOnly, setStrictPencilOnly] = useState(false);
  const [lastPointerDetected, setLastPointerDetected] = useState<
    'pen' | 'touch' | 'mouse'
  >('mouse');
  const [lastPressure, setLastPressure] = useState<number>(0.5);
  const [strokeCount, setStrokeCount] = useState<number>(0);
  const [undoStack, setUndoStack] = useState<string[]>([]);

  // Ollama AI Tutor state
  const [ollamaCfg, setOllamaCfg] = useState<OllamaConfig>(() =>
    loadOllamaConfig()
  );
  const [showOllamaSettings, setShowOllamaSettings] = useState(false);
  const [ollamaOnline, setOllamaOnline] = useState<boolean | null>(null);
  const [installedModels, setInstalledModels] = useState<OllamaModelInfo[]>([]);
  const [aiLoading, setAiLoading] = useState(false);
  const [customPrompt, setCustomPrompt] = useState('');
  const [aiResponse, setAiResponse] = useState<OllamaFeedbackResponse | null>(
    null
  );

  const mtProgress = profile.microtopics[microtopic.id];
  const storageKey = `${CANVAS_STORAGE_PREFIX}${microtopic.id}`;

  // Load saved drawing when microtopic changes
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setUndoStack([]);
    setStrokeCount(0);

    try {
      const savedDataUrl = localStorage.getItem(storageKey);
      if (savedDataUrl) {
        const img = new Image();
        img.onload = () => {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          setStrokeCount(10);
        };
        img.src = savedDataUrl;
      }
    } catch {
      // ignore
    }
  }, [storageKey]);

  // Probe Ollama server on mount
  useEffect(() => {
    let mounted = true;
    probeOllamaServer(ollamaCfg.baseUrl).then((res) => {
      if (!mounted) return;
      setOllamaOnline(res.online);
      setInstalledModels(res.models);
      if (res.online && res.resolvedUrl && res.resolvedUrl !== ollamaCfg.baseUrl) {
        const nextCfg = { ...ollamaCfg, baseUrl: res.resolvedUrl };
        setOllamaCfg(nextCfg);
        saveOllamaConfig(nextCfg);
      }
    });
    return () => {
      mounted = false;
    };
  }, [ollamaCfg.baseUrl]);

  const persistCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      const dataUrl = canvas.toDataURL('image/png');
      localStorage.setItem(storageKey, dataUrl);
    } catch {
      // ignore storage quota
    }
  };

  const pushSnapshotForUndo = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      const snap = canvas.toDataURL('image/png');
      setUndoStack((prev) => [...prev.slice(-12), snap]);
    } catch {
      // ignore
    }
  };

  const getCanvasCoordinates = (
    canvas: HTMLCanvasElement,
    clientX: number,
    clientY: number
  ) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const pType = (e.pointerType as 'pen' | 'touch' | 'mouse') || 'mouse';
    setLastPointerDetected(pType);

    if (strictPencilOnly && pType === 'touch') {
      // Palm rejection: ignore finger/palm touch when strict Apple Pencil mode is on
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    e.preventDefault();
    canvas.setPointerCapture(e.pointerId);

    pushSnapshotForUndo();
    isDrawingRef.current = true;
    const pt = getCanvasCoordinates(canvas, e.clientX, e.clientY);
    lastPointRef.current = pt;
    setLastPressure(e.pressure || 0.5);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    const pType = (e.pointerType as 'pen' | 'touch' | 'mouse') || 'mouse';
    if (strictPencilOnly && pType === 'touch') return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // High-frequency Apple Pencil 240Hz coalesced events support
    const nativeEv = e.nativeEvent as PointerEvent;
    const coalesced: PointerEvent[] =
      typeof nativeEv.getCoalescedEvents === 'function'
        ? nativeEv.getCoalescedEvents()
        : [nativeEv];

    const eventsToProcess = coalesced.length > 0 ? coalesced : [nativeEv];

    for (const ev of eventsToProcess) {
      const currPt = getCanvasCoordinates(canvas, ev.clientX, ev.clientY);
      const prevPt = lastPointRef.current ?? currPt;
      const pressure = ev.pressure > 0 ? ev.pressure : 0.5;
      setLastPressure(Number(pressure.toFixed(2)));

      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      if (tool === 'eraser') {
        ctx.globalCompositeOperation = 'destination-out';
        ctx.lineWidth = strokeWidth * 6;
        ctx.strokeStyle = 'rgba(0,0,0,1)';
      } else if (tool === 'highlighter') {
        ctx.globalCompositeOperation = 'source-over';
        ctx.lineWidth = strokeWidth * 5;
        ctx.strokeStyle = highlightColor;
      } else {
        ctx.globalCompositeOperation = 'source-over';
        const dynamicWidth =
          pType === 'pen'
            ? Math.max(1.2, strokeWidth * (0.55 + pressure * 1.15))
            : strokeWidth;
        ctx.lineWidth = dynamicWidth;
        ctx.strokeStyle = inkColor;
      }

      ctx.beginPath();
      ctx.moveTo(prevPt.x, prevPt.y);
      ctx.lineTo(currPt.x, currPt.y);
      ctx.stroke();
      ctx.restore();

      lastPointRef.current = currPt;
    }
  };

  const handlePointerUp = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    lastPointRef.current = null;
    setStrokeCount((c) => c + 1);
    persistCanvas();
  };

  const handleUndo = () => {
    const canvas = canvasRef.current;
    if (!canvas || undoStack.length === 0) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const lastSnap = undoStack[undoStack.length - 1];
    setUndoStack((prev) => prev.slice(0, -1));

    const img = new Image();
    img.onload = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      persistCanvas();
    };
    img.src = lastSnap;
  };

  const handleClearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    pushSnapshotForUndo();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setStrokeCount(0);
    try {
      localStorage.removeItem(storageKey);
    } catch {
      // ignore
    }
  };

  const handleDownloadPNG = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `Resumo_Thaisa_${microtopic.code}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const handleUploadSummaryImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const canvas = canvasRef.current;
      if (!canvas || typeof reader.result !== 'string') return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      pushSnapshotForUndo();
      const img = new Image();
      img.onload = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        setStrokeCount((c) => c + 15);
        persistCanvas();
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  const handleUpdateNotesText = (text: string) => {
    if (!mtProgress) return;
    onUpdateProfile({
      ...profile,
      microtopics: {
        ...profile.microtopics,
        [microtopic.id]: {
          ...mtProgress,
          notes: text,
        },
      },
    });
  };

  const handleRunOllamaFeedback = async (
    mode:
      | 'analyze-ipad-summary'
      | 'explain-from-zero'
      | 'worked-example-coach'
      | 'study-diagnostic'
  ) => {
    setAiLoading(true);
    const canvas = canvasRef.current;
    const dataUrl = canvas ? canvas.toDataURL('image/png') : undefined;

    const result = await requestStudyAndSummaryFeedback({
      config: ollamaCfg,
      microtopic,
      progress: mtProgress,
      promptMode: mode,
      customUserQuestion: customPrompt.trim() || undefined,
      writtenNotes: mtProgress?.notes,
      canvasDataUrl: dataUrl,
      canvasStrokeCount: strokeCount,
    });

    setAiResponse(result);
    setAiLoading(false);

    if (onEarnGems) {
      onEarnGems(
        30,
        `🎨 Resumo / Estudo de ${microtopic.code} analisado pelo Tutor IA (+30 💎)`
      );
    }
  };

  const paperBgStyle: React.CSSProperties =
    paperTemplate === 'dot-grid'
      ? {
          backgroundColor: '#FFFDF9',
          backgroundImage: 'radial-gradient(#CBD5E1 1.25px, transparent 1.25px)',
          backgroundSize: '20px 20px',
        }
      : paperTemplate === 'eng-grid'
        ? {
            backgroundColor: '#FBFDFB',
            backgroundImage:
              'linear-gradient(to right, rgba(16, 185, 129, 0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(16, 185, 129, 0.14) 1px, transparent 1px)',
            backgroundSize: '22px 22px',
          }
        : paperTemplate === 'cornell'
          ? {
              backgroundColor: '#FFFDF7',
              backgroundImage:
                'linear-gradient(to bottom, rgba(148, 163, 184, 0.25) 1px, transparent 1px)',
              backgroundSize: '100% 28px',
            }
          : paperTemplate === 'kirby-pink'
            ? {
                backgroundColor: '#FFF5F7',
                backgroundImage:
                  'radial-gradient(rgba(232, 111, 136, 0.25) 1.25px, transparent 1.25px)',
                backgroundSize: '20px 20px',
              }
            : {
                backgroundColor: '#FFFFFF',
              };

  return (
    <div className="space-y-4">
      {/* Apple Pencil Toolbar */}
      <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-3.5 space-y-3 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          {/* Tool Buttons */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              onClick={() => setTool('pen')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 border cursor-pointer ${
                tool === 'pen'
                  ? 'bg-[var(--kirby-pink)] text-white border-[var(--kirby-pink-deep)]'
                  : 'bg-[var(--bg-elevated)] text-[var(--text-primary)] border-[var(--border-subtle)]'
              }`}
            >
              <PenTool className="w-3.5 h-3.5" />
              <span>Caneta Apple Pencil</span>
            </button>

            <button
              type="button"
              onClick={() => setTool('highlighter')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 border cursor-pointer ${
                tool === 'highlighter'
                  ? 'bg-amber-400 text-amber-950 border-amber-500'
                  : 'bg-[var(--bg-elevated)] text-[var(--text-primary)] border-[var(--border-subtle)]'
              }`}
            >
              <Highlighter className="w-3.5 h-3.5" />
              <span>Marca-Texto</span>
            </button>

            <button
              type="button"
              onClick={() => setTool('eraser')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 border cursor-pointer ${
                tool === 'eraser'
                  ? 'bg-slate-700 text-white border-slate-900'
                  : 'bg-[var(--bg-elevated)] text-[var(--text-primary)] border-[var(--border-subtle)]'
              }`}
            >
              <Eraser className="w-3.5 h-3.5" />
              <span>Borracha</span>
            </button>

            <button
              type="button"
              onClick={handleUndo}
              disabled={undoStack.length === 0}
              className="px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-[var(--bg-elevated)] border border-[var(--border-subtle)] disabled:opacity-40 cursor-pointer flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Desfazer</span>
            </button>

            <button
              type="button"
              onClick={handleClearCanvas}
              className="px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200 cursor-pointer flex items-center gap-1"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Limpar</span>
            </button>
          </div>

          {/* Paper Template & Export */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <select
              aria-label="Tipo de Folha do Caderno"
              value={paperTemplate}
              onChange={(e) =>
                setPaperTemplate(e.target.value as PaperTemplateId)
              }
              className="px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-[var(--bg-elevated)] border border-[var(--border-subtle)]"
            >
              <option value="eng-grid">📐 Papel Quadriculado Engenharia</option>
              <option value="dot-grid">⚫ Papel Pontilhado (GoodNotes)</option>
              <option value="cornell">📝 Pautado Cornell Notes</option>
              <option value="kirby-pink">🌸 Folha Rosa Kirby</option>
              <option value="blank">📄 Folha Branca Lisa</option>
            </select>

            <label className="px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-[var(--bg-elevated)] border border-[var(--border-subtle)] cursor-pointer flex items-center gap-1">
              <ImageIcon className="w-3.5 h-3.5 text-[var(--kirby-pink)]" />
              <span>Importar Print/Foto</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleUploadSummaryImage}
                className="hidden"
              />
            </label>

            <button
              type="button"
              onClick={handleDownloadPNG}
              className="px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-[var(--bg-elevated)] border border-[var(--border-subtle)] cursor-pointer flex items-center gap-1"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Salvar PNG</span>
            </button>
          </div>
        </div>

        {/* Color Swatches, Stroke Thickness & Palm Rejection */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--border-subtle)]">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[11px] font-bold text-[var(--text-secondary)]">
              Cor:
            </span>
            {(tool === 'highlighter' ? HIGHLIGHT_COLORS : INK_COLORS).map(
              (c) => {
                const selected =
                  tool === 'highlighter'
                    ? highlightColor === c.id
                    : inkColor === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    title={c.label}
                    onClick={() =>
                      tool === 'highlighter'
                        ? setHighlightColor(c.id)
                        : setInkColor(c.id)
                    }
                    style={{ backgroundColor: c.id }}
                    className={`w-6 h-6 rounded-full border-2 cursor-pointer transition ${
                      selected
                        ? 'border-[var(--text-primary)] scale-115 ring-2 ring-[var(--kirby-pink)]'
                        : 'border-white shadow-2xs'
                    }`}
                  />
                );
              }
            )}

            <span className="text-[11px] font-bold text-[var(--text-secondary)] ml-2">
              Traço:
            </span>
            {[2, 3.5, 5.5].map((w) => (
              <button
                key={w}
                type="button"
                onClick={() => setStrokeWidth(w)}
                className={`px-2 py-0.5 rounded-lg text-[11px] font-mono border cursor-pointer ${
                  strokeWidth === w
                    ? 'bg-[var(--kirby-pink-soft)] border-[var(--kirby-pink)] font-bold'
                    : 'bg-white border-[var(--border-subtle)]'
                }`}
              >
                {w === 2 ? 'Fino' : w === 3.5 ? 'Médio' : 'Forte'}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3 text-[11px]">
            <label className="inline-flex items-center gap-1.5 font-semibold text-[var(--text-secondary)] cursor-pointer">
              <input
                type="checkbox"
                checked={strictPencilOnly}
                onChange={(e) => setStrictPencilOnly(e.target.checked)}
                className="rounded accent-[var(--kirby-pink)]"
              />
              <span>✋ Rejeição de Palma (Só Apple Pencil risca)</span>
            </label>
            <span className="font-mono text-[10px] px-2 py-0.5 rounded-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
              Entrada: {lastPointerDetected === 'pen' ? '✏️ Apple Pencil' : lastPointerDetected === 'touch' ? '👆 Toque' : '🖱️ Mouse'} • Pressão: {lastPressure}
            </span>
          </div>
        </div>
      </div>

      {/* Interactive High-DPI Apple Pencil Canvas Sheet */}
      <div
        style={paperBgStyle}
        className="relative rounded-2xl border-2 border-[var(--border-strong)] overflow-hidden shadow-inner"
      >
        {/* Sheet Header Watermark */}
        <div className="px-4 py-2 bg-white/80 border-b border-[var(--border-subtle)] flex items-center justify-between text-xs">
          <span className="font-bold text-[var(--text-primary)]">
            📓 Caderno iPad da Thaisa • {microtopic.code} — {microtopic.title}
          </span>
          <span className="font-mono text-[11px] text-[var(--text-muted)]">
            {strokeCount} traços salvos automaticamente
          </span>
        </div>

        {paperTemplate === 'cornell' && (
          <div className="pointer-events-none absolute top-9 bottom-0 left-[26%] border-l-2 border-rose-300/70" />
        )}

        <canvas
          ref={canvasRef}
          width={1200}
          height={compactMode ? 520 : 680}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className={`apple-pencil-canvas w-full ${
            compactMode ? 'h-[340px] sm:h-[420px]' : 'h-[440px] sm:h-[560px]'
          } cursor-crosshair block`}
        />
      </div>

      {/* Written Summary Box + Ollama Multimodal AI Mentor Panel */}
      <div className="rounded-2xl bg-[var(--bg-surface)] border-2 border-violet-300 p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-violet-100 border border-violet-300 flex items-center justify-center shrink-0">
              <KirbyMascot ability="doctor" size={42} />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-kirby font-bold text-base text-[var(--text-primary)]">
                  🤖 Tutor IA Ollama (LLM & Visão de Resumos do iPad)
                </span>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                    ollamaOnline
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                      : 'bg-amber-50 text-amber-800 border-amber-300'
                  }`}
                >
                  {ollamaOnline
                    ? `🟢 Ollama Local Ativo (${installedModels.length} modelos)`
                    : '✨ Motor Pedagógico Integrado Pronto (Offline-Ready)'}
                </span>
              </div>
              <p className="text-xs text-[var(--text-secondary)]">
                O Tutor IA lê o seu <strong>desenho/resumo feito com Apple Pencil</strong>, suas anotações e o seu histórico em <strong>{microtopic.code}</strong> para devolver feedback na hora!
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowOllamaSettings((s) => !s)}
            className="px-3 py-1.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-xs font-bold flex items-center gap-1.5 cursor-pointer self-start"
          >
            <Settings className="w-3.5 h-3.5" />
            <span>Configurar Ollama</span>
          </button>
        </div>

        {/* Ollama Connection Settings Drawer */}
        {showOllamaSettings && (
          <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] space-y-3 text-xs">
            <div className="font-bold text-[var(--text-primary)]">
              ⚙️ Configuração do Servidor Ollama (PC Local ou Rede Wi-Fi para o iPad)
            </div>
            <p className="text-[var(--text-secondary)]">
              Para usar o Ollama rodando no PC enquanto a Thaisa estuda no iPad, inicie o Ollama com{' '}
              <code>OLLAMA_HOST=0.0.0.0:11434 OLLAMA_ORIGINS="*" ollama serve</code> e coloque o IP do PC abaixo:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block font-bold mb-1">URL do Ollama</label>
                <input
                  type="text"
                  value={ollamaCfg.baseUrl}
                  onChange={(e) => {
                    const next = { ...ollamaCfg, baseUrl: e.target.value };
                    setOllamaCfg(next);
                    saveOllamaConfig(next);
                  }}
                  placeholder="http://localhost:11434"
                  className="w-full px-3 py-1.5 rounded-lg bg-white border border-[var(--border-subtle)]"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Modelo de Texto (LLM)</label>
                <input
                  type="text"
                  value={ollamaCfg.preferredTextModel}
                  onChange={(e) => {
                    const next = {
                      ...ollamaCfg,
                      preferredTextModel: e.target.value,
                    };
                    setOllamaCfg(next);
                    saveOllamaConfig(next);
                  }}
                  placeholder="llama3.2 ou qwen2.5"
                  className="w-full px-3 py-1.5 rounded-lg bg-white border border-[var(--border-subtle)]"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">
                  Modelo Vision (Lê Desenhos do iPad)
                </label>
                <input
                  type="text"
                  value={ollamaCfg.preferredVisionModel}
                  onChange={(e) => {
                    const next = {
                      ...ollamaCfg,
                      preferredVisionModel: e.target.value,
                    };
                    setOllamaCfg(next);
                    saveOllamaConfig(next);
                  }}
                  placeholder="llama3.2-vision ou qwen2.5-vl"
                  className="w-full px-3 py-1.5 rounded-lg bg-white border border-[var(--border-subtle)]"
                />
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={async () => {
                  const res = await probeOllamaServer(ollamaCfg.baseUrl);
                  setOllamaOnline(res.online);
                  setInstalledModels(res.models);
                }}
                className="px-3 py-1.5 rounded-lg bg-violet-600 text-white font-bold flex items-center gap-1 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Testar Conexão Ollama</span>
              </button>
            </div>
          </div>
        )}

        {/* Quick Notes + Custom Question Input */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-[var(--text-primary)] mb-1">
              📝 Resumo Escrito / Palavras-Chave ({microtopic.code}):
            </label>
            <textarea
              rows={2}
              value={mtProgress?.notes ?? ''}
              onChange={(e) => handleUpdateNotesText(e.target.value)}
              placeholder="Escreva ou use o Scribble do Apple Pencil aqui com os pontos principais do seu resumo..."
              className="w-full p-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[var(--text-primary)] mb-1">
              💬 Pergunta específica para o Tutor IA (opcional):
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={customPrompt}
                onChange={(e) => setCustomPrompt(e.target.value)}
                placeholder="Ex: Esqueci alguma fórmula importante no meu resumo?"
                className="flex-1 px-3 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-xs"
              />
              <button
                type="button"
                disabled={aiLoading}
                onClick={() => handleRunOllamaFeedback('analyze-ipad-summary')}
                className="duo-btn-3d px-3.5 py-2 rounded-xl bg-violet-600 border-violet-800 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Enviar</span>
              </button>
            </div>
          </div>
        </div>

        {/* 4 Action Buttons for Ollama Study & Summary Absorption */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          <button
            type="button"
            disabled={aiLoading}
            onClick={() => handleRunOllamaFeedback('analyze-ipad-summary')}
            className="duo-btn-3d p-3 rounded-xl bg-violet-600 border-violet-800 text-white text-left text-xs font-bold cursor-pointer"
          >
            <div>🎨 Avaliar Meu Resumo do iPad</div>
            <div className="text-[10px] font-normal opacity-90 mt-0.5">
              Absorve o desenho + notas e dá feedback (+30 💎)
            </div>
          </button>

          <button
            type="button"
            disabled={aiLoading}
            onClick={() => handleRunOllamaFeedback('explain-from-zero')}
            className="duo-btn-3d p-3 rounded-xl bg-[var(--kirby-pink)] border-[var(--kirby-pink-deep)] text-white text-left text-xs font-bold cursor-pointer"
          >
            <div>🌱 Me Explique do Absoluto Zero</div>
            <div className="text-[10px] font-normal opacity-90 mt-0.5">
              Linguagem amigável + analogia simples
            </div>
          </button>

          <button
            type="button"
            disabled={aiLoading}
            onClick={() => handleRunOllamaFeedback('worked-example-coach')}
            className="duo-btn-3d p-3 rounded-xl bg-amber-500 border-amber-700 text-white text-left text-xs font-bold cursor-pointer"
          >
            <div>📖 Exemplo Passo a Passo</div>
            <div className="text-[10px] font-normal opacity-90 mt-0.5">
              Como montar a conta no papel sem errar
            </div>
          </button>

          <button
            type="button"
            disabled={aiLoading}
            onClick={() => handleRunOllamaFeedback('study-diagnostic')}
            className="duo-btn-3d p-3 rounded-xl bg-emerald-600 border-emerald-800 text-white text-left text-xs font-bold cursor-pointer"
          >
            <div>🧠 Diagnóstico dos Meus Estudos</div>
            <div className="text-[10px] font-normal opacity-90 mt-0.5">
              Plano de 20 min baseado nos seus acertos/erros
            </div>
          </button>
        </div>

        {aiLoading && (
          <div className="p-4 rounded-xl bg-violet-50 border border-violet-200 text-xs font-bold text-violet-900 flex items-center gap-2">
            <Sparkles className="w-4 h-4 animate-spin" />
            <span>
              O Tutor Kirby (Ollama) está absorvendo seu resumo do iPad e preparando o feedback...
            </span>
          </div>
        )}

        {aiResponse && !aiLoading && (
          <div className="p-4 sm:p-5 rounded-2xl bg-white border-2 border-violet-300 space-y-3 shadow-xs">
            <div className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-2">
              <div className="flex items-center gap-2 text-xs font-bold text-violet-900">
                <Bot className="w-4 h-4 text-violet-600" />
                <span>Feedback do Tutor IA • {aiResponse.modelUsed}</span>
              </div>
              <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                +30 💎 Gemas Ganhas!
              </span>
            </div>

            <div className="prose prose-sm max-w-none text-xs sm:text-sm text-[var(--text-primary)] leading-relaxed">
              <MathMarkdown text={aiResponse.markdownFeedback} />
            </div>

            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs font-semibold text-amber-950 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-amber-600 shrink-0" />
              <span>Próximo passo sugerido: {aiResponse.suggestedNextStep}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

interface IPadStudioViewProps {
  profile: UserStudyProfile;
  onUpdateProfile: (next: UserStudyProfile) => void;
  deviceMode: 'ipad' | 'pc';
  devicePref: DeviceModePreference;
  onChangeDevicePref: (pref: DeviceModePreference) => void;
  onEarnGems: (gems: number, reason: string) => void;
}

export const IPadStudioView: React.FC<IPadStudioViewProps> = ({
  profile,
  onUpdateProfile,
  deviceMode,
  devicePref,
  onChangeDevicePref,
  onEarnGems,
}) => {
  const selectedMt =
    ALL_MICROTOPICS.find((m) => m.id === profile.selectedMicrotopicId) ??
    ALL_MICROTOPICS[0];

  return (
    <div className="space-y-6">
      {/* Studio Banner & Device Adaptation Switcher */}
      <section className="dream-card p-5 sm:p-6 bg-gradient-to-br from-violet-50/80 via-pink-50/60 to-sky-50/70 border-2 border-[var(--border-strong)] space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-100 text-violet-900 border border-violet-300 text-xs font-bold">
              <Tablet className="w-3.5 h-3.5" />
              <span>
                ESTÚDIO IPAD + APPLE PENCIL & TUTOR OLLAMA ({deviceMode === 'ipad' ? 'MODO IPAD ATIVO 📱✏️' : 'MODO PC DESKTOP 🖥️'})
              </span>
            </div>
            <h1 className="font-kirby text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
              Caderno Digital Apple Pencil & IA de Resumos
            </h1>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] max-w-2xl">
              Use e abuse do seu <strong>iPad e Apple Pencil</strong> para desenhar esquemas, fazer resumos coloridos e resolver contas em folha quadriculada ou pontilhada. Depois, clique em <strong>Avaliar Meu Resumo</strong> para o <strong>Ollama</strong> absorver seus estudos e devolver um feedback completo!
            </p>
          </div>

          {/* Device Mode Adaptive Switcher */}
          <div className="rounded-2xl bg-white border border-[var(--border-subtle)] p-3 space-y-1.5 shrink-0">
            <div className="text-[11px] font-bold text-[var(--text-secondary)]">
              Adaptação de Dispositivo (iPad vs PC):
            </div>
            <div className="flex items-center gap-1.5">
              {(
                [
                  { id: 'auto', label: '✨ Auto-Detectar' },
                  { id: 'ipad', label: '📱✏️ Modo iPad + Pencil' },
                  { id: 'pc', label: '🖥️ Modo PC' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChangeDevicePref(opt.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                    devicePref === opt.id
                      ? 'bg-[var(--kirby-pink)] text-white border-[var(--kirby-pink-deep)]'
                      : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Microtopic Selector for the Notebook */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-[var(--border-subtle)]">
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="text-xs font-bold text-[var(--text-primary)]">
              📚 Caderno da Matéria:
            </span>
            <select
              aria-label="Selecionar matéria do caderno iPad"
              value={selectedMt.id}
              onChange={(e) =>
                onUpdateProfile({
                  ...profile,
                  selectedMicrotopicId: e.target.value,
                })
              }
              className="px-3 py-2 rounded-xl bg-white border border-[var(--border-strong)] text-xs sm:text-sm font-bold text-[var(--text-primary)]"
            >
              {ALL_MICROTOPICS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.code} — {m.title} ({m.unipOrigin})
                </option>
              ))}
            </select>
            <CopyAbilityBadge ability={selectedMt.copyAbility} showLabel />
          </div>
        </div>
      </section>

      {/* Main Apple Pencil Canvas + Ollama Tutor */}
      <ApplePencilNotebookCanvas
        microtopic={selectedMt}
        profile={profile}
        onUpdateProfile={onUpdateProfile}
        onEarnGems={onEarnGems}
      />
    </div>
  );
};
