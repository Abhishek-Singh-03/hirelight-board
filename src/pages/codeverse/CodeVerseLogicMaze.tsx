import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Phaser from "phaser";
import { useCodeVerse } from "@/lib/codeverse/useCodeVerse";
import { LOGIC_MAZE_LEVELS, getMazeLevelById } from "@/lib/codeverse/mazeLevels";
import { simulateMazeProgram } from "@/lib/codeverse/mazeInterpreter";
import { MazeInstructionBlock } from "@/lib/codeverse/types";
import { LogicMazeScene } from "@/phaser/codeverse/LogicMazeScene";
import { CodeVerseShell } from "@/components/codeverse/CodeVerseShell";
import { BlockCodeEditor } from "@/components/codeverse/BlockCodeEditor";
import { PauseModal } from "@/components/codeverse/PauseModal";
import { MissionCompletionModal } from "@/components/codeverse/MissionCompletionModal";
import { GuardianBossPortrait, PipPortrait } from "@/components/codeverse/NpcPortraitsSvg";
import { toast } from "@/hooks/use-toast";
import { Lightbulb, BookOpen, AlertTriangle, CheckCircle2, Lock, Shield } from "lucide-react";

export default function CodeVerseLogicMaze() {
  const { levelId } = useParams();
  const navigate = useNavigate();
  const { data, soundEnabled, toggleSound, completeMission } = useCodeVerse();

  const requestedId = levelId ? parseInt(levelId, 10) : 21;
  const activeLevel = getMazeLevelById(requestedId) || LOGIC_MAZE_LEVELS[0];

  const completedSet = new Set((data?.completedMissions || []).map((m) => m.missionId));
  const isLevelUnlocked = (id: number) => id === 21 || completedSet.has(id - 1);

  // Redirect to highest unlocked level if user navigates manually to a locked level
  useEffect(() => {
    if (data && !isLevelUnlocked(activeLevel.missionId)) {
      const highestUnlocked =
        [...LOGIC_MAZE_LEVELS].reverse().find((l) => isLevelUnlocked(l.missionId)) || LOGIC_MAZE_LEVELS[0];
      navigate(`/codeverse/maze/${highestUnlocked.missionId}`, { replace: true });
    }
  }, [activeLevel.missionId, data]);

  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<LogicMazeScene | null>(null);
  const gameRef = useRef<Phaser.Game | null>(null);

  const [blocks, setBlocks] = useState<MazeInstructionBlock[]>([]);
  const [attempts, setAttempts] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [showConcept, setShowConcept] = useState(false);
  const [traceLog, setTraceLog] = useState<string>("Ready! Arrange code blocks and press Run Code.");
  const [errorFeedback, setErrorFeedback] = useState<string | null>(null);

  const [pauseOpen, setPauseOpen] = useState(false);
  const [completionInfo, setCompletionInfo] = useState<{
    open: boolean;
    xpAwarded: number;
    coinsAwarded: number;
    alreadyCompleted: boolean;
    newAchievements: string[];
  }>({
    open: false,
    xpAwarded: 0,
    coinsAwarded: 0,
    alreadyCompleted: false,
    newAchievements: [],
  });

  const appearance = {
    characterName: data?.profile?.characterName || "Ranger",
    baseStyle: data?.profile?.baseStyle || "forest-scout",
    hairStyle: data?.profile?.hairStyle || "spiky-chestnut",
    outfitStyle: data?.profile?.outfitStyle || "emerald-tunic",
    accessoryStyle: data?.profile?.accessoryStyle || "none",
  } as const;

  // Reset editor state when switching levels
  useEffect(() => {
    setBlocks([]);
    setAttempts(0);
    setShowHint(false);
    setShowConcept(false);
    setErrorFeedback(null);
    setTraceLog("Ready! Arrange code blocks and press Run Code.");
  }, [activeLevel.missionId]);

  // Mount & cleanly destroy Phaser instance per level/appearance
  useEffect(() => {
    if (!containerRef.current) return;

    const scene = new LogicMazeScene(activeLevel, appearance);
    sceneRef.current = scene;

    const game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: containerRef.current,
      width: 640,
      height: 440,
      backgroundColor: "#163d29",
      scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
      },
      scene: [scene],
    });
    gameRef.current = game;

    return () => {
      game.destroy(true);
      gameRef.current = null;
      sceneRef.current = null;
    };
  }, [activeLevel.missionId, appearance.baseStyle, appearance.hairStyle, appearance.outfitStyle, appearance.accessoryStyle]);

  const handleReset = () => {
    setErrorFeedback(null);
    setTraceLog("Maze reset. Edit your instructions and run again!");
    sceneRef.current?.resetHero();
  };

  const handleRunCode = () => {
    if (isRunning) return;
    setErrorFeedback(null);
    const nextAttempt = attempts + 1;
    setAttempts(nextAttempt);

    const startSim = () => {
      const sim = simulateMazeProgram(activeLevel, blocks);
      setIsRunning(true);

      if (!sceneRef.current) {
        setIsRunning(false);
        return;
      }

      sceneRef.current.playSimulation(
        sim,
        (stepMsg) => setTraceLog(stepMsg),
        async (finalSim) => {
          setIsRunning(false);
          if (!finalSim.success) {
            setErrorFeedback(finalSim.error || "Check your sequence and try again!");
            return;
          }

          // Server-authoritative completion & reward persistence
          try {
            const res = await completeMission(activeLevel.missionId, {
              attempts: nextAttempt,
              stepsTaken: finalSim.stepsTaken,
              solutionBlocks: blocks,
            });

            setCompletionInfo({
              open: true,
              xpAwarded: res.xpAwarded ?? activeLevel.xpReward,
              coinsAwarded: res.coinsAwarded ?? activeLevel.coinReward,
              alreadyCompleted: Boolean(res.alreadyCompleted),
              newAchievements: res.newlyUnlockedAchievements || [],
            });
          } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : "Network error while validating mission.";
            toast({
              title: "Could not save completion",
              description: msg,
              variant: "destructive",
            });
          }
        }
      );
    };

    // Always reset visual board synchronously via CREATE event before playing new simulation
    if (sceneRef.current) {
      sceneRef.current.resetHero(startSim);
    } else {
      startSim();
    }
  };

  const nextLevel = LOGIC_MAZE_LEVELS.find((l) => l.missionId === activeLevel.missionId + 1);

  return (
    <CodeVerseShell onPauseClick={() => setPauseOpen(true)}>
      <div className="space-y-4">
        {/* Level Switcher Bar (Levels 21-25) */}
        <div className="cv-parchment-panel p-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {LOGIC_MAZE_LEVELS.map((lvl) => {
              const unlocked = isLevelUnlocked(lvl.missionId);
              const done = completedSet.has(lvl.missionId);
              const isCurrent = lvl.missionId === activeLevel.missionId;

              return (
                <button
                  key={lvl.missionId}
                  type="button"
                  disabled={!unlocked || isRunning}
                  onClick={() => navigate(`/codeverse/maze/${lvl.missionId}`)}
                  className={`px-3 py-1.5 rounded-lg border-2 text-xs font-bold flex items-center gap-1.5 transition-colors ${
                    isCurrent
                      ? "bg-[#1f5e3b] text-[#fbf5e6] border-[#0e2f1d]"
                      : done
                        ? "bg-[#ecfdf5] text-[#123524] border-[#1f5e3b]"
                        : unlocked
                          ? "bg-[#f3e8cf] text-[#1b2e22] border-[#8c754d] hover:bg-[#ebdcb9]"
                          : "bg-[#e2d1ab]/60 text-[#5f6f64] border-[#cbb890] cursor-not-allowed"
                  }`}
                >
                  {done ? (
                    <CheckCircle2 className={`h-3.5 w-3.5 ${isCurrent ? "text-[#fde047]" : "text-[#1f5e3b]"}`} />
                  ) : !unlocked ? (
                    <Lock className="h-3 w-3" />
                  ) : lvl.isBoss ? (
                    <Shield className="h-3.5 w-3.5 text-[#c2410c]" />
                  ) : null}
                  <span>Lv.{lvl.levelNumber}: {lvl.title}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Mission Briefing Banner */}
        <div className="cv-parchment-panel p-4 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="shrink-0 hidden sm:block">
                {activeLevel.isBoss ? <GuardianBossPortrait size={58} /> : <PipPortrait size={58} />}
              </div>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-[#1f5e3b] text-[#fbf5e6] text-[11px] font-bold">
                    Mission #{activeLevel.levelNumber}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[#fef3c7] border border-[#b47b05] text-[#754806] text-[11px] font-bold">
                    {activeLevel.difficulty}
                  </span>
                  <span className="text-xs font-bold text-[#0369a1]">
                    Concept: {activeLevel.learningConcept}
                  </span>
                </div>
                <h1 className="text-lg sm:text-xl font-extrabold text-[#123524]">{activeLevel.title}</h1>
                <p className="text-xs sm:text-sm text-[#425449]">{activeLevel.missionIntro}</p>
                <p className="text-xs font-bold text-[#1f5e3b]">Objective: {activeLevel.objective}</p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setShowConcept((s) => !s)}
                className="cv-btn-secondary px-3 py-1.5 text-xs flex items-center gap-1"
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>{showConcept ? "Hide Lesson" : "Learn Concept"}</span>
              </button>
              <button
                type="button"
                onClick={() => setShowHint((s) => !s)}
                className="cv-btn-secondary px-3 py-1.5 text-xs flex items-center gap-1"
              >
                <Lightbulb className="h-3.5 w-3.5 text-[#b47b05]" />
                <span>{showHint ? "Hide Hint" : "Hint"}</span>
              </button>
            </div>
          </div>

          {showConcept && (
            <div className="p-3.5 rounded-xl bg-[#e0f2fe] border-2 border-[#0369a1] text-xs space-y-2 text-[#0c4a6e]">
              <div className="font-extrabold">Python Lesson: {activeLevel.learningConcept}</div>
              <p>{activeLevel.conceptSummary}</p>
              <pre className="cv-code-scroll p-2.5 text-[11px] overflow-x-auto">{activeLevel.practicalExample}</pre>
            </div>
          )}

          {showHint && (
            <div className="p-3 rounded-xl bg-[#fef3c7] border-2 border-[#b47b05] text-xs text-[#754806] font-medium">
              <strong>Pip&apos;s Hint:</strong> {activeLevel.hint}
            </div>
          )}
        </div>

        {/* Main Gameplay Area: Phaser Maze Canvas + Block Programmer */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left: Phaser 3 Maze Canvas + Execution Log */}
          <div className="lg:col-span-7 space-y-3">
            <div className="rounded-2xl overflow-hidden border-[3px] border-[#244731] shadow-[0_6px_0_#142c1d] bg-[#163d29]">
              <div ref={containerRef} className="w-full aspect-[640/440]" />
            </div>

            {/* Live Trace / Feedback Bar */}
            <div className="cv-parchment-panel px-4 py-2.5 text-xs flex items-center justify-between gap-2">
              <span className="font-bold text-[#123524] truncate">{traceLog}</span>
              <span className="text-[11px] font-semibold text-[#5f6f64] shrink-0">
                Attempts: {attempts}
              </span>
            </div>

            {errorFeedback && (
              <div className="p-3.5 rounded-xl bg-[#ffedd5] border-2 border-[#c2410c] text-xs text-[#9a3412] space-y-1">
                <div className="flex items-center gap-1.5 font-extrabold">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  <span>{errorFeedback}</span>
                </div>
                <p className="text-[11px]">{activeLevel.commonMistakeNote}</p>
              </div>
            )}
          </div>

          {/* Right: Block Code Editor */}
          <div className="lg:col-span-5">
            <BlockCodeEditor
              availableBlocks={activeLevel.availableBlocks}
              blocks={blocks}
              onChange={setBlocks}
              onRun={handleRunCode}
              onReset={handleReset}
              isRunning={isRunning}
              recommendedCount={activeLevel.maxBlocksRecommended}
            />
          </div>
        </div>
      </div>

      <PauseModal
        open={pauseOpen}
        soundEnabled={soundEnabled}
        onResume={() => setPauseOpen(false)}
        onRestart={() => {
          setPauseOpen(false);
          handleReset();
        }}
        onToggleSound={toggleSound}
        onReturnToMap={() => navigate("/codeverse/map")}
      />

      <MissionCompletionModal
        open={completionInfo.open}
        level={activeLevel}
        profile={data?.profile || null}
        xpAwarded={completionInfo.xpAwarded}
        coinsAwarded={completionInfo.coinsAwarded}
        alreadyCompleted={completionInfo.alreadyCompleted}
        newAchievements={completionInfo.newAchievements}
        hasNextLevel={Boolean(nextLevel)}
        onBackToMap={() => {
          setCompletionInfo((c) => ({ ...c, open: false }));
          navigate("/codeverse/map");
        }}
        onContinue={() => {
          setCompletionInfo((c) => ({ ...c, open: false }));
          if (nextLevel) {
            navigate(`/codeverse/maze/${nextLevel.missionId}`);
          } else {
            navigate("/codeverse/profile");
          }
        }}
      />
    </CodeVerseShell>
  );
}
