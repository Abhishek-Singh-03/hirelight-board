import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import Phaser from "phaser";
import { useCodeVerse } from "@/lib/codeverse/useCodeVerse";
import { CodeVerseShell } from "@/components/codeverse/CodeVerseShell";
import { PauseModal } from "@/components/codeverse/PauseModal";
import { SqlCityScene, SqlCityTarget } from "@/phaser/codeverse/SqlCityScene";
import { ElderOakPortrait, PipPortrait, BytePortrait } from "@/components/codeverse/NpcPortraitsSvg";
import { CharacterAvatarSvg } from "@/components/codeverse/CharacterAvatarSvg";
import { ArrowUp, ArrowDown, ArrowLeft, ArrowRight, Sparkles, Database, X } from "lucide-react";

type CityNpcId = "lyra" | "vex" | "sol" | "vera";

const CITY_DIALOGUES: Record<
  CityNpcId,
  { name: string; role: string; lines: string[]; actionLabel: string; route: string }
> = {
  lyra: {
    name: "Archivist Lyra",
    role: "Chapter 1 • Hall of Records",
    lines: [
      "Welcome to SQL City! Every scroll, coin ledger, and guild member here lives inside relational tables.",
      "Master SELECT, column projections, and DISTINCT in the Hall of Records!",
    ],
    actionLabel: "Play Table Seeker (Lv. 1–5)",
    route: "/codeverse/sql/26",
  },
  vex: {
    name: "Inspector Vex",
    role: "Chapter 2 • Filter Gates",
    lines: [
      "No rogue passes unchecked! Use WHERE conditions (`=`, `>=`, `AND`) to isolate exact records from city rosters.",
    ],
    actionLabel: "Play Clause Filter (Lv. 6–10)",
    route: "/codeverse/sql/31",
  },
  sol: {
    name: "Treasurer Sol",
    role: "Chapter 3 • Order Plaza",
    lines: [
      "Need the richest citizens or cheapest market finds? Pair ORDER BY ASC/DESC with LIMIT to sort any table cleanly.",
    ],
    actionLabel: "Play Ledger Sorter (Lv. 11–15)",
    route: "/codeverse/sql/36",
  },
  vera: {
    name: "Guildmaster Vera",
    role: "Chapter 4 • Vault Counters",
    lines: [
      "Time for city-wide audits! Use COUNT(*), SUM(), AVG(), and GROUP BY to summarize guild vaults.",
    ],
    actionLabel: "Play Vault Aggregator (Lv. 16–20)",
    route: "/codeverse/sql/41",
  },
};

export default function CodeVerseSqlPlay() {
  const { data, soundEnabled, toggleSound } = useCodeVerse();
  const navigate = useNavigate();

  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<SqlCityScene | null>(null);
  const gameRef = useRef<Phaser.Game | null>(null);

  const [nearTarget, setNearTarget] = useState<SqlCityTarget | null>(null);
  const [dialogueId, setDialogueId] = useState<CityNpcId | null>(null);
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

    const scene = new SqlCityScene(appearance, {
      onInteract: (target) => {
        if (target.id === "citadel-gate") {
          navigate("/codeverse/sql/46");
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
      backgroundColor: "#334155",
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [appearance.baseStyle, appearance.hairStyle, appearance.outfitStyle, appearance.accessoryStyle]);

  const setTouch = (x: number, y: number) => {
    sceneRef.current?.setTouchDirection(x, y);
  };

  const activeNpc = dialogueId ? CITY_DIALOGUES[dialogueId] : null;

  return (
    <CodeVerseShell onPauseClick={() => setPauseOpen(true)}>
      <div className="space-y-4">
        <div className="cv-parchment-panel px-4 py-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-base sm:text-lg font-extrabold text-[#123524]">
              SQL City &mdash; Citadel Courtyard
            </h1>
            <p className="text-xs text-[#4a5d4f]">
              Roam with <strong>WASD / Arrow Keys</strong> or the touch pad. Visit NPCs for Chapters 1–4 or cross the bridge to the <strong>Relational Citadel Gate</strong>!
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate("/codeverse/sql/26")}
            className="cv-btn-primary px-3.5 py-1.5 text-xs flex items-center gap-1.5 shrink-0"
          >
            <Database className="h-4 w-4" /> Open SQL Queries
          </button>
        </div>

        <div className="relative rounded-2xl overflow-hidden border-[3px] border-[#0c4a6e] shadow-[0_6px_0_#082f49] bg-[#0c4a6e]">
          <div ref={containerRef} className="w-full aspect-[800/520] max-h-[65vh]" />

          {activeNpc && (
            <div className="absolute inset-x-3 bottom-3 sm:inset-x-6 sm:bottom-5 cv-parchment-panel p-4 flex items-start gap-3.5 shadow-2xl">
              <div className="shrink-0 hidden sm:block">
                {dialogueId === "lyra" && <PipPortrait size={60} />}
                {dialogueId === "vex" && <ElderOakPortrait size={60} />}
                {dialogueId === "vera" && <BytePortrait size={60} />}
                {dialogueId === "sol" && (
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
                  <Database className="h-3.5 w-3.5" />
                  <span>{activeNpc.actionLabel}</span>
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="cv-parchment-panel p-3.5 flex flex-wrap items-center justify-between gap-4 select-none">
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

          <div className="flex-1 flex flex-col sm:flex-row sm:items-center justify-end gap-2">
            <button
              type="button"
              disabled={!nearTarget}
              onClick={() => sceneRef.current?.triggerInteract()}
              className="cv-btn-primary px-5 py-3 text-sm flex items-center justify-center gap-2 min-w-[190px]"
            >
              <Sparkles className="h-4 w-4" />
              <span>{nearTarget ? nearTarget.label : "Walk near NPC or Gate"}</span>
            </button>
          </div>
        </div>
      </div>

      <PauseModal
        open={pauseOpen}
        soundEnabled={soundEnabled}
        onToggleSound={toggleSound}
        onResume={() => setPauseOpen(false)}
        onRestart={() => {
          setPauseOpen(false);
          navigate(0);
        }}
        onExitToMap={() => navigate("/codeverse/map")}
      />
    </CodeVerseShell>
  );
}
