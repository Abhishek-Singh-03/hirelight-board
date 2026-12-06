import { useState } from "react";
import { MazeBlockOp, MazeInstructionBlock } from "@/lib/codeverse/types";
import { blocksToPythonLines } from "@/lib/codeverse/mazeInterpreter";
import { cvSound } from "@/lib/codeverse/sound";
import {
  ArrowUp,
  RotateCcw,
  RotateCw,
  Repeat,
  ShieldAlert,
  Sparkles,
  Trash2,
  ChevronUp,
  ChevronDown,
  Play,
  Plus,
} from "lucide-react";

interface BlockMeta {
  label: string;
  python: string;
  category: "statement" | "condition" | "loop";
  icon: typeof ArrowUp;
}

const BLOCK_META: Record<MazeBlockOp, BlockMeta> = {
  move_forward: { label: "Move Forward", python: "move_forward()", category: "statement", icon: ArrowUp },
  turn_left: { label: "Turn Left", python: "turn_left()", category: "statement", icon: RotateCcw },
  turn_right: { label: "Turn Right", python: "turn_right()", category: "statement", icon: RotateCw },
  collect_item: { label: "Collect Item", python: "collect_item()", category: "statement", icon: Sparkles },
  if_obstacle_turn_right: {
    label: "If Obstacle → Turn Right",
    python: "if obstacle_ahead(): turn_right()",
    category: "condition",
    icon: ShieldAlert,
  },
  if_obstacle_turn_left: {
    label: "If Obstacle → Turn Left",
    python: "if obstacle_ahead(): turn_left()",
    category: "condition",
    icon: ShieldAlert,
  },
  repeat: { label: "Repeat Loop", python: "for _ in range(N):", category: "loop", icon: Repeat },
};

const CATEGORY_STYLES: Record<BlockMeta["category"], string> = {
  statement: "bg-[#1f5e3b] text-[#fbf5e6] border-[#0e2f1d] shadow-[0_3px_0_#0e2f1d]",
  condition: "bg-[#d95d24] text-[#fbf5e6] border-[#7c2d12] shadow-[0_3px_0_#7c2d12]",
  loop: "bg-[#e69d14] text-[#1b2e22] border-[#754806] shadow-[0_3px_0_#754806]",
};

function makeId() {
  return Math.random().toString(36).slice(2, 9);
}

interface BlockCodeEditorProps {
  availableBlocks: MazeBlockOp[];
  blocks: MazeInstructionBlock[];
  onChange: (next: MazeInstructionBlock[]) => void;
  onRun: () => void;
  onReset: () => void;
  isRunning: boolean;
  recommendedCount: number;
}

export function BlockCodeEditor({
  availableBlocks,
  blocks,
  onChange,
  onRun,
  onReset,
  isRunning,
  recommendedCount,
}: BlockCodeEditorProps) {
  const [selectedLoopId, setSelectedLoopId] = useState<string | null>(null);
  const [showPythonPreview, setShowPythonPreview] = useState(false);
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  const addBlock = (op: MazeBlockOp) => {
    cvSound.playTap();
    const newBlock: MazeInstructionBlock =
      op === "repeat"
        ? { id: makeId(), op, count: 6, children: [{ id: makeId(), op: "move_forward" }] }
        : { id: makeId(), op };

    // If a Repeat loop is currently targeted and user adds a non-loop block, insert inside the loop!
    if (selectedLoopId && op !== "repeat") {
      const updated = blocks.map((b) =>
        b.id === selectedLoopId
          ? { ...b, children: [...(b.children || []), newBlock] }
          : b
      );
      onChange(updated);
      return;
    }

    onChange([...blocks, newBlock]);
    if (op === "repeat") {
      setSelectedLoopId(newBlock.id);
    }
  };

  const removeBlock = (index: number) => {
    cvSound.playTap();
    const removed = blocks[index];
    if (removed?.id === selectedLoopId) setSelectedLoopId(null);
    onChange(blocks.filter((_, idx) => idx !== index));
  };

  const moveBlock = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= blocks.length) return;
    cvSound.playTap();
    const copy = [...blocks];
    [copy[index], copy[target]] = [copy[target], copy[index]];
    onChange(copy);
  };

  const updateLoopCount = (loopId: string, count: number) => {
    onChange(blocks.map((b) => (b.id === loopId ? { ...b, count } : b)));
  };

  const removeChildBlock = (loopId: string, childIndex: number) => {
    cvSound.playTap();
    onChange(
      blocks.map((b) =>
        b.id === loopId
          ? { ...b, children: (b.children || []).filter((_, i) => i !== childIndex) }
          : b
      )
    );
  };

  const pythonLines = blocksToPythonLines(blocks);

  return (
    <div className="cv-parchment-panel p-3.5 sm:p-4 space-y-3.5 select-none">
      {/* Header + Mode Switch */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-extrabold text-sm sm:text-base text-[#1b2e22]">
            Command Palette
          </h3>
          <p className="text-[11px] text-[#5f6f64]">
            Tap blocks to build your sequence (Target: ~{recommendedCount} blocks)
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowPythonPreview((s) => !s)}
          className="cv-btn-secondary px-2.5 py-1 text-[11px]"
        >
          {showPythonPreview ? "Hide Python" : "View Python"}
        </button>
      </div>

      {/* Palette Buttons */}
      <div className="flex flex-wrap gap-2">
        {availableBlocks.map((op) => {
          const meta = BLOCK_META[op];
          const Icon = meta.icon;
          return (
            <button
              key={op}
              type="button"
              disabled={isRunning}
              onClick={() => addBlock(op)}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border-2 text-xs font-bold transition-transform active:translate-y-0.5 disabled:opacity-50 ${CATEGORY_STYLES[meta.category]}`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" />
              <span>{meta.label}</span>
              <Plus className="h-3 w-3 opacity-80" />
            </button>
          );
        })}
      </div>

      {selectedLoopId && (
        <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-[#fef3c7] border border-[#b47b05] text-[11px] text-[#754806] font-bold">
          <span>Adding blocks inside selected Repeat loop</span>
          <button type="button" onClick={() => setSelectedLoopId(null)} className="underline">
            Exit Loop Target
          </button>
        </div>
      )}

      {/* Program Workspace Sequence */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs font-bold text-[#1b2e22]">
          <span>Your Program Sequence ({blocks.length})</span>
          {blocks.length > 0 && (
            <button
              type="button"
              disabled={isRunning}
              onClick={() => {
                setSelectedLoopId(null);
                onChange([]);
              }}
              className="text-[11px] text-[#c2410c] hover:underline"
            >
              Clear All
            </button>
          )}
        </div>

        <div className="min-h-[150px] max-h-[250px] overflow-y-auto p-2.5 rounded-xl bg-[#f3e8cf] border-2 border-dashed border-[#8c754d] space-y-2">
          {blocks.length === 0 ? (
            <div className="h-[120px] flex flex-col items-center justify-center text-center text-xs text-[#5f6f64] px-3">
              <p className="font-semibold">No instructions added yet.</p>
              <p className="text-[11px] mt-0.5">Tap blocks above to stack your ranger&apos;s movements.</p>
            </div>
          ) : (
            blocks.map((block, idx) => {
              const meta = BLOCK_META[block.op];
              const Icon = meta.icon;
              const isSelectedLoop = block.id === selectedLoopId;

              return (
                <div
                  key={block.id}
                  draggable={!isRunning}
                  onDragStart={() => setDragIndex(idx)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (dragIndex !== null && dragIndex !== idx) {
                      const copy = [...blocks];
                      const [moved] = copy.splice(dragIndex, 1);
                      copy.splice(idx, 0, moved);
                      onChange(copy);
                    }
                    setDragIndex(null);
                  }}
                  className={`rounded-lg border-2 p-2 transition-all ${CATEGORY_STYLES[meta.category]} ${
                    isSelectedLoop ? "ring-2 ring-[#123524] ring-offset-1" : ""
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-[10px] font-mono opacity-80 w-4">{idx + 1}.</span>
                      <Icon className="h-3.5 w-3.5 shrink-0" />
                      <span className="text-xs font-bold truncate">{meta.label}</span>

                      {block.op === "repeat" && (
                        <select
                          aria-label="Repeat count"
                          value={block.count ?? 2}
                          disabled={isRunning}
                          onChange={(e) => updateLoopCount(block.id, parseInt(e.target.value, 10))}
                          className="ml-1 px-1.5 py-0.5 rounded bg-[#fbf5e6] text-[#1b2e22] border border-[#754806] text-xs font-extrabold"
                        >
                          {[2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                            <option key={n} value={n}>
                              {n}x
                            </option>
                          ))}
                        </select>
                      )}
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      {block.op === "repeat" && (
                        <button
                          type="button"
                          onClick={() => setSelectedLoopId(isSelectedLoop ? null : block.id)}
                          className="px-1.5 py-0.5 rounded bg-[#123524] text-[#fbf5e6] text-[10px] font-bold"
                        >
                          {isSelectedLoop ? "Done" : "+ Inner"}
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={isRunning || idx === 0}
                        onClick={() => moveBlock(idx, -1)}
                        aria-label="Move block up"
                        className="p-0.5 rounded hover:bg-black/15 disabled:opacity-35"
                      >
                        <ChevronUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={isRunning || idx === blocks.length - 1}
                        onClick={() => moveBlock(idx, 1)}
                        aria-label="Move block down"
                        className="p-0.5 rounded hover:bg-black/15 disabled:opacity-35"
                      >
                        <ChevronDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={isRunning}
                        onClick={() => removeBlock(idx)}
                        aria-label="Delete block"
                        className="p-0.5 rounded hover:bg-black/20"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Nested Children inside Repeat Loop */}
                  {block.op === "repeat" && (
                    <div className="mt-2 ml-4 pl-2 border-l-2 border-[#754806] space-y-1">
                      {(block.children || []).map((child, cIdx) => {
                        const cMeta = BLOCK_META[child.op];
                        const CIcon = cMeta.icon;
                        return (
                          <div
                            key={child.id}
                            className="flex items-center justify-between px-2 py-1 rounded bg-[#fbf5e6]/90 text-[#1b2e22] border border-[#754806]/50 text-[11px] font-bold"
                          >
                            <span className="flex items-center gap-1.5">
                              <CIcon className="h-3 w-3" />
                              {cMeta.label}
                            </span>
                            <button
                              type="button"
                              disabled={isRunning}
                              onClick={() => removeChildBlock(block.id, cIdx)}
                              className="text-[#c2410c] hover:text-[#9a3412]"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Generated Python Preview */}
      {showPythonPreview && (
        <div className="cv-code-scroll p-3 text-xs leading-relaxed overflow-x-auto">
          <div className="text-[10px] uppercase tracking-wider text-[#94a3b8] mb-1">
            Equivalent Python Code
          </div>
          <pre className="m-0">
            {pythonLines.length > 0 ? pythonLines.join("\n") : "# Add instruction blocks above"}
          </pre>
        </div>
      )}

      {/* Run & Reset Controls */}
      <div className="flex items-center gap-2 pt-1">
        <button
          type="button"
          onClick={onReset}
          disabled={isRunning}
          className="cv-btn-secondary px-3.5 py-2.5 text-xs flex items-center gap-1.5"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Reset
        </button>

        <button
          type="button"
          onClick={onRun}
          disabled={isRunning || blocks.length === 0}
          className="cv-btn-primary flex-1 py-2.5 px-4 text-sm flex items-center justify-center gap-2"
        >
          <Play className="h-4 w-4 fill-current" />
          <span>{isRunning ? "Running Program..." : "Run Code"}</span>
        </button>
      </div>
    </div>
  );
}
