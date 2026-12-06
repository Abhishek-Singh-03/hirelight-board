import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import Phaser from "phaser";
import { useCodeVerse } from "@/lib/codeverse/useCodeVerse";
import { CodeVerseShell } from "@/components/codeverse/CodeVerseShell";
import { PauseModal } from "@/components/codeverse/PauseModal";
import { PythonForestScene, ForestInteractTarget } from "@/phaser/codeverse/PythonForestScene";
import { ElderOakPortrait, PipPortrait, BytePortrait } from "@/components/codeverse/NpcPortraitsSvg";
import { CharacterAvatarSvg } from "@/components/codeverse/CharacterAvatarSvg";
import { ArrowUp, ArrowDown, ArrowLeft, ArrowRight, Sparkles, Gamepad2, X } from "lucide-react";

type DialogueTargetId = "elder-oak" | "pip" | "byte" | "bridge-logic";

const NPC_DIALOGUES: Record<
  DialogueTargetId,
  { name: string; role: string; lines: string[]; actionLabel: string; route: string }
> = {
  "elder-oak": {
    name: "Elder Oak",
    role: "Chapter 1 Guide • Output Oracle",
    lines: [
      "Welcome to Python Forest! Let's start at Chapter 1 by awakening the ancient Energy Crystals with print() and variables.",
      "Once the pillars glow, visit Byte's Workshop, the River Bridge, Pip's Scrolls, and the Maze Portal!",
    ],
    actionLabel: "Play Ch.1: Output Oracle (Lv. 1–5)",
    route: "/codeverse/oracle/1",
  },
  byte: {
    name: "Byte",
    role: "Chapter 2 Mechanic • Debug the Machine",
    lines: [
      "Bzz-clank! My workshop machines keep sparking due to missing quotes, typos, colons, and logic bugs.",
      "Inspect each line in Debug the Machine and apply the clean repair patch!",
    ],
    actionLabel: "Play Ch.2: Debug Machine (Lv. 6–10)",
    route: "/codeverse/debug/6",
  },
  "bridge-logic": {
    name: "River Timber Guard",
    role: "Chapter 3 Quest • Code Builder",
    lines: [
      "The northern river spans wide canyons! Snap Python statements and for-loops in exact order to construct wooden planks across.",
    ],
    actionLabel: "Play Ch.3: Code Builder (Lv. 11–15)",
    route: "/codeverse/builder/11",
  },
  pip: {
    name: "Pip",
    role: "Chapter 4 Scholar • Missing Code",
    lines: [
      "Hi friend! The Ancient Library scrolls lost sacred Python runes inside functions and loops.",
      "Help me restore every blank slot before entering the Guardian's Maze!",
    ],
    actionLabel: "Play Ch.4: Missing Code (Lv. 16–20)",
    route: "/codeverse/scrolls/16",
  },
};

export default function CodeVersePlay() {
  const { data, soundEnabled, toggleSound } = useCodeVerse();
  const navigate = useNavigate();

  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<PythonForestScene | null>(null);
  const gameRef = useRef<Phaser.Game | null>(null);

  const [nearTarget, setNearTarget] = useState<ForestInteractTarget | null>(null);
  const [dialogueId, setDialogueId] = useState<DialogueTargetId | null>(null);
  const [pauseOpen, setPauseOpen] = useState(false);

  const appearance = {
    characterName: data?.profile?.characterName || "Ranger",
    baseStyle: data?.profile?.baseStyle || "forest-scout",
    hairStyle: data?.profile?.hairStyle || "spiky-chestnut",
    outfitStyle: data?.profile?.outfitStyle || "emerald-tunic",
    accessoryStyle: data?.profile?.accessoryStyle || "none",
  } as const;

  useEffect(() => {
    if (!containerRef.current) return;

    const scene = new PythonForestScene(appearance, {
      onInteract: (target) => {
        if (target.id === "maze-gate") {
          navigate("/codeverse/maze/21");
        } else {
          setDialogueId(target.id);
        }
      },
      onNearTargetChange: (target) => setNearTarget(target),
    });
    sceneRef.current = scene;

    const game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: containerRef.current,
      width: 800,
      height: 520,
      backgroundColor: "#2a6b43",
      scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
      },
      physics: {
        default: "arcade",
        arcade: { debug: false },
      },
      scene: [scene],
    });
    gameRef.current = game;

    return () => {
      game.destroy(true);
      gameRef.current = null;
      sceneRef.current = null;
    };
  }, [appearance.baseStyle, appearance.hairStyle, appearance.outfitStyle, appearance.accessoryStyle]);

  const setTouch = (x: number, y: number) => {
    sceneRef.current?.setTouchDirection(x, y);
  };

  const activeNpc = dialogueId ? NPC_DIALOGUES[dialogueId] : null;

  return (
    <CodeVerseShell onPauseClick={() => setPauseOpen(true)}>
      <div className="space-y-4">
        {/* Top Context Strip */}
        <div className="cv-parchment-panel px-4 py-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-base sm:text-lg font-extrabold text-[#123524]">Python Forest Village</h1>
            <p className="text-xs text-[#4a5d4f]">
              Move with <strong>WASD / Arrow Keys</strong> or the touch pad. Approach NPCs or cross the bridge to the glowing <strong>Logic Maze Portal</strong>!
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate("/codeverse/maze/21")}
            className="cv-btn-primary px-3.5 py-1.5 text-xs flex items-center gap-1.5 shrink-0"
          >
            <Gamepad2 className="h-4 w-4" /> Jump to Logic Maze
          </button>
        </div>

        {/* Phaser Game Canvas */}
        <div className="relative rounded-2xl overflow-hidden border-[3px] border-[#244731] shadow-[0_6px_0_#142c1d] bg-[#163d29]">
          <div ref={containerRef} className="w-full aspect-[800/520] max-h-[65vh]" />

          {/* Dialogue Parchment Overlay */}
          {activeNpc && (
            <div className="absolute inset-x-3 bottom-3 sm:inset-x-6 sm:bottom-5 cv-parchment-panel p-4 flex items-start gap-3.5 shadow-2xl">
              <div className="shrink-0 hidden sm:block">
                {dialogueId === "elder-oak" && <ElderOakPortrait size={60} />}
                {dialogueId === "pip" && <PipPortrait size={60} />}
                {dialogueId === "byte" && <BytePortrait size={60} />}
                {dialogueId === "bridge-logic" && (
                  <CharacterAvatarSvg
                    baseStyle={appearance.baseStyle}
                    hairStyle={appearance.hairStyle}
                    outfitStyle={appearance.outfitStyle}
                    accessoryStyle={appearance.accessoryStyle}
                    size={60}
                  />
                )}
              </div>
              <div className="flex-1 space-y-2 min-w-0">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-extrabold text-sm text-[#123524]">{activeNpc.name}</span>
                    <span className="ml-2 text-[11px] font-semibold text-[#5f6f64]">{activeNpc.role}</span>
                  </div>
                  <button type="button" onClick={() => setDialogueId(null)} className="text-[#5f6f64] hover:text-[#1b2e22]">
                    <X className="h-4 w-4" />
                  </button>
                </div>
                {activeNpc.lines.map((line, i) => (
                  <p key={i} className="text-xs text-[#1b2e22] leading-relaxed">
                    {line}
                  </p>
                ))}
                <button
                  type="button"
                  onClick={() => navigate(activeNpc.route)}
                  className="cv-btn-primary px-4 py-1.5 text-xs inline-flex items-center gap-1.5"
                >
                  <Gamepad2 className="h-3.5 w-3.5" />
                  <span>{activeNpc.actionLabel}</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Mobile / Touch Controls & Proximity Action */}
        <div className="cv-parchment-panel p-3.5 flex flex-wrap items-center justify-between gap-4 select-none">
          {/* Touch D-Pad */}
          <div className="grid grid-cols-3 gap-1.5 w-36">
            <div />
            <button
              type="button"
              aria-label="Move Up"
              onPointerDown={() => setTouch(0, -1)}
              onPointerUp={() => setTouch(0, 0)}
              onPointerLeave={() => setTouch(0, 0)}
              className="cv-btn-secondary h-10 flex items-center justify-center"
            >
              <ArrowUp className="h-4 w-4" />
            </button>
            <div />
            <button
              type="button"
              aria-label="Move Left"
              onPointerDown={() => setTouch(-1, 0)}
              onPointerUp={() => setTouch(0, 0)}
              onPointerLeave={() => setTouch(0, 0)}
              className="cv-btn-secondary h-10 flex items-center justify-center"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Move Down"
              onPointerDown={() => setTouch(0, 1)}
              onPointerUp={() => setTouch(0, 0)}
              onPointerLeave={() => setTouch(0, 0)}
              className="cv-btn-secondary h-10 flex items-center justify-center"
            >
              <ArrowDown className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Move Right"
              onPointerDown={() => setTouch(1, 0)}
              onPointerUp={() => setTouch(0, 0)}
              onPointerLeave={() => setTouch(0, 0)}
              className="cv-btn-secondary h-10 flex items-center justify-center"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 flex flex-col sm:flex-row items-end sm:items-center justify-end gap-2">
            <button
              type="button"
              disabled={!nearTarget}
              onClick={() => sceneRef.current?.triggerInteract()}
              className="cv-btn-primary px-5 py-3 text-sm flex items-center gap-2 disabled:opacity-50"
            >
              <Sparkles className="h-4 w-4" />
              <span>{nearTarget ? nearTarget.label : "Walk near NPC or Portal"}</span>
            </button>
          </div>
        </div>
      </div>

      <PauseModal
        open={pauseOpen}
        soundEnabled={soundEnabled}
        onResume={() => setPauseOpen(false)}
        onToggleSound={toggleSound}
        onReturnToMap={() => navigate("/codeverse/map")}
      />
    </CodeVerseShell>
  );
}
