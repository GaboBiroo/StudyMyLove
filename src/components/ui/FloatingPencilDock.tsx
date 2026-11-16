import React, { useState } from 'react';
import {
  Eraser,
  GripVertical,
  Highlighter,
  PenTool,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react';

export type DrawingTool = 'pen' | 'highlighter' | 'eraser';

export interface FloatingPencilDockProps {
  tool: DrawingTool;
  onChangeTool: (tool: DrawingTool) => void;
  inkColor: string;
  onChangeInkColor: (color: string) => void;
  highlightColor: string;
  onChangeHighlightColor: (color: string) => void;
  strokeWidth: number;
  onChangeStrokeWidth: (w: number) => void;
  onUndo: () => void;
  onClear: () => void;
  strictPencilOnly: boolean;
  onToggleStrictPencil: () => void;
  canUndo?: boolean;
  className?: string;
}

const INK_COLORS = [
  { id: '#2B1E28', label: 'Grafite Técnico' },
  { id: '#2563EB', label: 'Azul Caneta' },
  { id: '#DC2626', label: 'Vermelho Correção' },
  { id: '#16A34A', label: 'Verde Aprovação' },
  { id: '#7C3AED', label: 'Roxo Conceito' },
  { id: '#E86F88', label: 'Rosa Kirby' },
];

const HIGHLIGHT_COLORS = [
  { id: 'rgba(254, 240, 138, 0.45)', label: 'Amarelo Marca-Texto' },
  { id: 'rgba(252, 231, 243, 0.55)', label: 'Rosa Kirby Pastel' },
  { id: 'rgba(187, 247, 208, 0.45)', label: 'Menta Fresca' },
  { id: 'rgba(224, 231, 255, 0.45)', label: 'Lavanda Suave' },
];

export const FloatingPencilDock: React.FC<FloatingPencilDockProps> = ({
  tool,
  onChangeTool,
  inkColor,
  onChangeInkColor,
  highlightColor,
  onChangeHighlightColor,
  strokeWidth,
  onChangeStrokeWidth,
  onUndo,
  onClear,
  strictPencilOnly,
  onToggleStrictPencil,
  canUndo = false,
  className = '',
}) => {
  const [showColorPopover, setShowColorPopover] = useState(false);
  const [clearConfirm, setClearConfirm] = useState(false);

  const handleClearClick = () => {
    if (!clearConfirm) {
      setClearConfirm(true);
      setTimeout(() => setClearConfirm(false), 3000);
    } else {
      onClear();
      setClearConfirm(false);
    }
  };

  return (
    <div
      className={`fixed bottom-5 left-1/2 -translate-x-1/2 z-40 h-[52px] px-3 bg-white/95 backdrop-blur-xs border-2 border-[#E5E5E5] border-b-4 border-b-[#D7D7D7] rounded-[20px] flex items-center gap-2 select-none shadow-sm ${className}`}
    >
      {/* Drag Handle */}
      <div className="text-[#AFAFAF] hover:text-[#777777] cursor-grab px-0.5">
        <GripVertical className="w-4 h-4" />
      </div>

      {/* Pen Tool */}
      <button
        type="button"
        onClick={() => {
          onChangeTool('pen');
          setShowColorPopover((s) => !s);
        }}
        title="Caneta Técnica"
        className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all cursor-pointer ${
          tool === 'pen'
            ? 'bg-[#1CB0F6] text-white -translate-y-1 shadow-xs'
            : 'text-[#777777] hover:bg-[#F7F7F7]'
        }`}
      >
        <PenTool className="w-4 h-4" />
      </button>

      {/* Highlighter Tool */}
      <button
        type="button"
        onClick={() => {
          onChangeTool('highlighter');
          setShowColorPopover((s) => !s);
        }}
        title="Marca-Texto"
        className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all cursor-pointer ${
          tool === 'highlighter'
            ? 'bg-[#FF9600] text-white -translate-y-1 shadow-xs'
            : 'text-[#777777] hover:bg-[#F7F7F7]'
        }`}
      >
        <Highlighter className="w-4 h-4" />
      </button>

      {/* Eraser Tool */}
      <button
        type="button"
        onClick={() => {
          onChangeTool('eraser');
          setShowColorPopover(false);
        }}
        title="Borracha"
        className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all cursor-pointer ${
          tool === 'eraser'
            ? 'bg-[#3C3C3C] text-white -translate-y-1 shadow-xs'
            : 'text-[#777777] hover:bg-[#F7F7F7]'
        }`}
      >
        <Eraser className="w-4 h-4" />
      </button>

      {/* Undo */}
      <button
        type="button"
        disabled={!canUndo}
        onClick={onUndo}
        title="Desfazer traço"
        className="w-9 h-9 rounded-xl flex items-center justify-center text-[#777777] hover:bg-[#F7F7F7] disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition"
      >
        <RotateCcw className="w-4 h-4" />
      </button>

      {/* Clear Canvas */}
      <button
        type="button"
        onClick={handleClearClick}
        title={clearConfirm ? 'Clique de novo para confirmar limpar' : 'Limpar lousa'}
        className={`px-2 h-9 rounded-xl flex items-center gap-1 text-xs font-bold transition cursor-pointer ${
          clearConfirm
            ? 'bg-[#FF4B4B] text-white'
            : 'text-[#777777] hover:bg-[#F7F7F7]'
        }`}
      >
        <Trash2 className="w-3.5 h-3.5" />
        {clearConfirm && <span>Confirmar?</span>}
      </button>

      {/* Divider */}
      <div className="w-[1.5px] h-6 bg-[#E5E5E5] mx-0.5" />

      {/* Palm Rejection (Só Apple Pencil) Toggle */}
      <button
        type="button"
        onClick={onToggleStrictPencil}
        title="Rejeição de Palma: aceitar apenas Apple Pencil e ignorar toque dos dedos"
        className={`px-2.5 h-9 rounded-xl flex items-center gap-1.5 text-xs font-[var(--font-display)] font-extrabold uppercase tracking-wider transition cursor-pointer border-2 ${
          strictPencilOnly
            ? 'bg-[#DDF4FF] text-[#1CB0F6] border-[#1CB0F6]'
            : 'bg-white text-[#777777] border-[#E5E5E5] hover:border-[#AFAFAF]'
        }`}
      >
        <Sparkles className="w-3.5 h-3.5" />
        <span>Só Pencil</span>
      </button>

      {/* Color & Stroke Popover Flyout */}
      {showColorPopover && (
        <div className="absolute bottom-16 left-1/2 -translate-x-1/2 bg-white border-2 border-[#E5E5E5] rounded-2xl p-3 shadow-lg space-y-2 select-none">
          <div className="flex items-center gap-2">
            {(tool === 'highlighter' ? HIGHLIGHT_COLORS : INK_COLORS).map((c) => {
              const isSelected =
                tool === 'highlighter'
                  ? highlightColor === c.id
                  : inkColor === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    if (tool === 'highlighter') {
                      onChangeHighlightColor(c.id);
                    } else {
                      onChangeInkColor(c.id);
                    }
                    setShowColorPopover(false);
                  }}
                  style={{ backgroundColor: c.id }}
                  className={`w-6 h-6 rounded-full border-2 cursor-pointer transition ${
                    isSelected
                      ? 'border-[#3C3C3C] scale-125 ring-2 ring-[#1CB0F6]'
                      : 'border-white hover:scale-110'
                  }`}
                  title={c.label}
                />
              );
            })}
          </div>

          {/* Stroke Width Selector */}
          <div className="flex items-center justify-between gap-1 pt-1 border-t border-[#E5E5E5] text-[10px] font-bold text-[#777777]">
            <span>Traço:</span>
            {[2, 3.5, 6].map((w) => (
              <button
                key={w}
                type="button"
                onClick={() => onChangeStrokeWidth(w)}
                className={`px-2 py-0.5 rounded-md border cursor-pointer ${
                  strokeWidth === w
                    ? 'bg-[#DDF4FF] text-[#1CB0F6] border-[#1CB0F6]'
                    : 'bg-[#F7F7F7] text-[#777777] border-transparent'
                }`}
              >
                {w}px
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
