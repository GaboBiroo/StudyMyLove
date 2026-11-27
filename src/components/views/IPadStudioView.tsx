import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bot,
  Download,
  X,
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
  KirbyMascot,
} from '../KirbyArtwork';
import { MathMarkdown } from '../MathMarkdown';
import { DuoButton } from '../ui/DuoButton';
import {
  FloatingPencilDock,
  type DrawingTool,
} from '../ui/FloatingPencilDock';
import type { AppViewId } from './DashboardView';

export type PaperTemplateId =
  | 'dot-grid'
  | 'eng-grid'
  | 'cornell'
  | 'kirby-pink'
  | 'blank';

const CANVAS_STORAGE_PREFIX = 'studymylove_ipad_canvas_v1_';

export interface ApplePencilNotebookCanvasProps {
  microtopic: Microtopic;
  profile?: UserStudyProfile;
  onUpdateProfile?: (next: UserStudyProfile) => void;
  compactMode?: boolean;
  onEarnGems?: (gems: number, reason: string) => void;
  paperTemplate?: PaperTemplateId;
}

export const ApplePencilNotebookCanvas: React.FC<ApplePencilNotebookCanvasProps> = ({
  microtopic,
  compactMode = false,
  paperTemplate = 'eng-grid',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);

  const [tool, setTool] = useState<DrawingTool>('pen');
  const [inkColor, setInkColor] = useState('#2B1E28');
  const [highlightColor, setHighlightColor] = useState(
    'rgba(254, 240, 138, 0.45)'
  );
  const [strokeWidth, setStrokeWidth] = useState(3);
  const [strictPencilOnly, setStrictPencilOnly] = useState(true);
  const [undoStack, setUndoStack] = useState<string[]>([]);
  const [, setStrokeCount] = useState(0);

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

    setStrokeCount((c: number) => c + 1);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    lastPointRef.current = null;
    const canvas = canvasRef.current;
    if (canvas && canvas.hasPointerCapture(e.pointerId)) {
      canvas.releasePointerCapture(e.pointerId);
    }
    persistCanvas();
  };

  const handleUndo = () => {
    const canvas = canvasRef.current;
    if (!canvas || undoStack.length === 0) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const previousSnap = undoStack[undoStack.length - 1];
    setUndoStack((prev) => prev.slice(0, -1));

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (previousSnap) {
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        persistCanvas();
      };
      img.src = previousSnap;
    } else {
      persistCanvas();
    }
  };

  const handleClearCanvas = () => {
    pushSnapshotForUndo();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    persistCanvas();
  };

  const handleDownloadPNG = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `studymylove-${microtopic.code}-resumo.png`;
    a.click();
  };

  const paperBgStyle = useMemo(() => {
    if (paperTemplate === 'eng-grid') {
      return {
        backgroundColor: '#FFFFFF',
        backgroundImage:
          'linear-gradient(to right, rgba(59, 130, 246, 0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(59, 130, 246, 0.12) 1px, transparent 1px)',
        backgroundSize: '24px 24px',
      };
    }
    if (paperTemplate === 'dot-grid') {
      return {
        backgroundColor: '#FFFFFF',
        backgroundImage:
          'radial-gradient(circle, rgba(100, 116, 139, 0.25) 1.2px, transparent 1.2px)',
        backgroundSize: '22px 22px',
      };
    }
    if (paperTemplate === 'cornell') {
      return {
        backgroundColor: '#FFFFFF',
        backgroundImage:
          'linear-gradient(to bottom, rgba(203, 213, 225, 0.6) 1px, transparent 1px)',
        backgroundSize: '100% 28px',
      };
    }
    if (paperTemplate === 'kirby-pink') {
      return {
        backgroundColor: '#FFF5F7',
        backgroundImage:
          'radial-gradient(circle, rgba(244, 140, 165, 0.28) 1.2px, transparent 1.2px)',
        backgroundSize: '24px 24px',
      };
    }
    return {
      backgroundColor: '#FFFFFF',
    };
  }, [paperTemplate]);

  return (
    <div className="relative w-full h-full flex flex-col select-none">
      {/* Canvas Container with Paper Pattern */}
      <div
        style={paperBgStyle}
        className="relative flex-1 w-full border-2 border-[#E5E5E5] rounded-2xl overflow-hidden shadow-xs"
      >
        {paperTemplate === 'cornell' && (
          <div className="pointer-events-none absolute top-0 bottom-0 left-[26%] border-l-2 border-rose-300/70" />
        )}

        <canvas
          ref={canvasRef}
          width={1600}
          height={compactMode ? 600 : 900}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className={`apple-pencil-canvas w-full ${
            compactMode ? 'h-[360px] sm:h-[420px]' : 'h-full min-h-[580px]'
          } cursor-crosshair block`}
        />
      </div>

      {/* Export button */}
      <button
        type="button"
        onClick={handleDownloadPNG}
        title="Exportar anotação como PNG"
        className="absolute top-4 right-4 z-10 p-2.5 bg-white/90 hover:bg-white border-2 border-[#E5E5E5] hover:border-[#1CB0F6] rounded-xl shadow-xs text-[#777777] hover:text-[#1CB0F6] cursor-pointer transition"
      >
        <Download className="w-4 h-4" />
      </button>

      {/* Floating Pencil Dock (Single Draggable Palette) */}
      <FloatingPencilDock
        tool={tool}
        onChangeTool={setTool}
        inkColor={inkColor}
        onChangeInkColor={setInkColor}
        highlightColor={highlightColor}
        onChangeHighlightColor={setHighlightColor}
        strokeWidth={strokeWidth}
        onChangeStrokeWidth={setStrokeWidth}
        onUndo={handleUndo}
        onClear={handleClearCanvas}
        strictPencilOnly={strictPencilOnly}
        onToggleStrictPencil={() => setStrictPencilOnly((s) => !s)}
        canUndo={undoStack.length > 0}
      />
    </div>
  );
};

interface IPadStudioViewProps {
  profile: UserStudyProfile;
  onUpdateProfile: (next: UserStudyProfile) => void;
  onNavigate: (view: AppViewId, microtopicId?: string) => void;
  devicePref?: DeviceModePreference;
  onChangeDevicePref?: (p: DeviceModePreference) => void;
  onEarnGems?: (gems: number, reason: string) => void;
}

export const IPadStudioView: React.FC<IPadStudioViewProps> = ({
  profile,
  onUpdateProfile,
  onNavigate,
  onEarnGems,
}) => {
  const [selectedTopicId, setSelectedTopicId] = useState(
    profile.selectedMicrotopicId
  );
  const [paperTemplate, setPaperTemplate] =
    useState<PaperTemplateId>('eng-grid');
  const [ollamaDrawerOpen, setOllamaDrawerOpen] = useState(false);
  const [ollamaOnline, setOllamaOnline] = useState(false);
  const [installedModels, setInstalledModels] = useState<OllamaModelInfo[]>([]);
  const [ollamaCfg, setOllamaCfg] = useState<OllamaConfig>(() =>
    loadOllamaConfig()
  );

  const [writtenNotes, setWrittenNotes] = useState('');
  const [customQuestion, setCustomQuestion] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResponse, setAiResponse] = useState<OllamaFeedbackResponse | null>(
    null
  );

  const microtopic = useMemo(
    () =>
      ALL_MICROTOPICS.find((m) => m.id === selectedTopicId) ??
      ALL_MICROTOPICS[0],
    [selectedTopicId]
  );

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

  const handleRunOllamaFeedback = async (
    mode:
      | 'analyze-ipad-summary'
      | 'explain-from-zero'
      | 'worked-example-coach'
      | 'study-diagnostic'
  ) => {
    setAiLoading(true);
    setAiResponse(null);

    let canvasDataUrl: string | undefined;
    try {
      canvasDataUrl =
        localStorage.getItem(`${CANVAS_STORAGE_PREFIX}${microtopic.id}`) ||
        undefined;
    } catch {
      // ignore
    }

    try {
      const resp = await requestStudyAndSummaryFeedback({
        config: ollamaCfg,
        microtopic,
        progress: profile.microtopics[microtopic.id],
        promptMode: mode,
        customUserQuestion: customQuestion,
        writtenNotes,
        canvasDataUrl,
        canvasStrokeCount: canvasDataUrl ? 20 : 0,
      });
      setAiResponse(resp);
      onEarnGems?.(30, `Feedback do Tutor IA em ${microtopic.code}`);
    } catch {
      // fallback
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="w-full h-[calc(100vh-60px)] bg-white flex flex-col p-4 select-none relative">
      {/* =====================================================================
          TOP MINIMAL BAR (Pills for microtopic, paper template and AI tutor)
          ===================================================================== */}
      <header className="h-12 flex items-center justify-between gap-3 mb-3 shrink-0">
        {/* Left Pill: Back to Trilha + Topic Selector */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="h-10 px-3.5 bg-white border-2 border-[#E5E5E5] hover:border-[#AFAFAF] rounded-2xl flex items-center gap-1.5 font-[var(--font-display)] font-extrabold text-xs text-[#3C3C3C] cursor-pointer transition"
          >
            <span>‹ Voltar</span>
          </button>

          <select
            value={selectedTopicId}
            onChange={(e) => setSelectedTopicId(e.target.value)}
            className="h-10 px-3 bg-[#F7F7F7] border-2 border-[#E5E5E5] rounded-2xl font-[var(--font-display)] font-bold text-xs text-[#3C3C3C] cursor-pointer"
          >
            {ALL_MICROTOPICS.map((mt) => (
              <option key={mt.id} value={mt.id}>
                {mt.code} - {mt.title}
              </option>
            ))}
          </select>
        </div>

        {/* Right Pill: Paper Template & Ollama Tutor Button */}
        <div className="flex items-center gap-2">
          <select
            value={paperTemplate}
            onChange={(e) => setPaperTemplate(e.target.value as PaperTemplateId)}
            className="h-10 px-3 bg-white border-2 border-[#E5E5E5] rounded-2xl font-[var(--font-display)] font-bold text-xs text-[#3C3C3C] cursor-pointer hidden sm:block"
          >
            <option value="eng-grid">📐 Quadriculado 5mm</option>
            <option value="dot-grid">⚫ Pontilhado GoodNotes</option>
            <option value="cornell">📝 Cornell Notes</option>
            <option value="kirby-pink">🌸 Rosa Kirby</option>
            <option value="blank">📄 Folha Branca</option>
          </select>

          {/* Tutor IA Button with Silent 8px Status Dot */}
          <button
            type="button"
            onClick={() => setOllamaDrawerOpen(true)}
            title="Abrir Tutor IA Ollama (Visão de Resumos do iPad)"
            className="h-10 px-3.5 bg-[#DDF4FF] border-2 border-[#1CB0F6] text-[#042C60] rounded-2xl flex items-center gap-2 font-[var(--font-display)] font-extrabold text-xs cursor-pointer transition active:translate-y-0.5"
          >
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                ollamaOnline ? 'bg-[#58CC02]' : 'bg-[#FF9600]'
              }`}
            />
            <Bot className="w-4 h-4 text-[#1CB0F6]" />
            <span className="hidden sm:inline">Tutor IA</span>
          </button>
        </div>
      </header>

      {/* =====================================================================
          MAIN FULLSCREEN 240Hz CANVAS (90%+ VIEWPORT)
          ===================================================================== */}
      <div className="flex-1 w-full min-h-0">
        <ApplePencilNotebookCanvas
          microtopic={microtopic}
          profile={profile}
          onUpdateProfile={onUpdateProfile}
          onEarnGems={onEarnGems}
          paperTemplate={paperTemplate}
        />
      </div>

      {/* =====================================================================
          SLIDE-OVER DRAWER: TUTOR IA OLLAMA (380px)
          ===================================================================== */}
      {ollamaDrawerOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex justify-end">
          <div className="bg-white w-full max-w-md h-full p-6 space-y-5 shadow-2xl overflow-y-auto select-none">
            <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-3">
              <div className="flex items-center gap-2">
                <KirbyMascot ability="doctor" size={32} />
                <div>
                  <h3 className="font-[var(--font-display)] font-extrabold text-lg text-[#3C3C3C]">
                    Tutor IA de Engenharia
                  </h3>
                  <div className="flex items-center gap-1.5 text-[11px] font-bold">
                    <span
                      className={`w-2 h-2 rounded-full ${
                        ollamaOnline ? 'bg-[#58CC02]' : 'bg-[#FF9600]'
                      }`}
                    />
                    <span className="text-[#777777]">
                      {ollamaOnline
                        ? `Ollama Ativo (${installedModels.length} modelos)`
                        : 'Motor Offline Integrado'}
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setOllamaDrawerOpen(false)}
                className="text-[#777777] hover:text-[#3C3C3C] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Microtopic context */}
            <div className="p-3 bg-[#F7F7F7] rounded-xl border border-[#E5E5E5] text-xs space-y-1">
              <span className="font-mono font-bold text-[#777777]">{microtopic.code}</span>
              <div className="font-bold text-[#3C3C3C]">{microtopic.title}</div>
            </div>

            {/* Notes input */}
            <div className="space-y-1.5">
              <label className="text-xs font-[var(--font-display)] font-extrabold uppercase text-[#777777] tracking-wider block">
                Suas Anotações / Dúvida:
              </label>
              <textarea
                value={writtenNotes}
                onChange={(e) => setWrittenNotes(e.target.value)}
                placeholder="Ex: Desenhei o ciclo Rankine e o diagrama T-s na lousa. As hipóteses estão corretas?"
                rows={3}
                className="w-full text-xs font-[var(--font-sans)] p-3 border-2 border-[#E5E5E5] rounded-xl focus:border-[#1CB0F6] focus:outline-none"
              />
            </div>

            {/* Custom Question input */}
            <div className="space-y-1.5">
              <label className="text-xs font-[var(--font-display)] font-extrabold uppercase text-[#777777] tracking-wider block">
                Pergunta Específica ao Tutor:
              </label>
              <input
                type="text"
                value={customQuestion}
                onChange={(e) => setCustomQuestion(e.target.value)}
                placeholder="Ex: Qual a fórmula da eficiência isentrópica?"
                className="w-full text-xs font-[var(--font-sans)] p-2.5 border-2 border-[#E5E5E5] rounded-xl focus:border-[#1CB0F6] focus:outline-none"
              />
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-2 gap-2">
              <DuoButton
                variant="instructive"
                size="sm"
                disabled={aiLoading}
                onClick={() => handleRunOllamaFeedback('analyze-ipad-summary')}
              >
                {aiLoading ? 'Analisando...' : 'Analisar Lousa'}
              </DuoButton>

              <DuoButton
                variant="info"
                size="sm"
                disabled={aiLoading}
                onClick={() => handleRunOllamaFeedback('explain-from-zero')}
              >
                Explicar do Zero
              </DuoButton>
            </div>

            {/* AI Response Display */}
            {aiResponse && (
              <div className="p-4 rounded-xl bg-[#F7F7F7] border-2 border-[#1CB0F6] space-y-3">
                <div className="flex items-center justify-between text-xs font-bold border-b border-[#E5E5E5] pb-2">
                  <span className="text-[#042C60]">Feedback ({aiResponse.modelUsed})</span>
                  <span className="text-[#58A700]">+30 💎</span>
                </div>

                <div className="text-sm sm:text-base font-[var(--font-sans)] text-[#3C3C3C] leading-relaxed">
                  <MathMarkdown text={aiResponse.markdownFeedback} />
                </div>

                <div className="p-3 bg-white rounded-lg border border-[#E5E5E5] text-xs sm:text-sm text-[#777777] space-y-1">
                  <span className="font-bold text-[#3C3C3C] block">Próximo Passo Recomendado: </span>
                  <MathMarkdown text={aiResponse.suggestedNextStep} />
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
