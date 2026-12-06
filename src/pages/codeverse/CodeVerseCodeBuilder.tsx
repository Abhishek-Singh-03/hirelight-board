import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useCodeVerse } from "@/lib/codeverse/useCodeVerse";
import { CODE_BUILDER_LEVELS, getMissionRoute } from "@/lib/codeverse/chapterGamesCatalog";
import { CodeBuilderBlock } from "@/lib/codeverse/types";
import { CodeVerseShell } from "@/components/codeverse/CodeVerseShell";
import { PauseModal } from "@/components/codeverse/PauseModal";
import { MissionCompletionModal } from "@/components/codeverse/MissionCompletionModal";
import { CharacterAvatarSvg } from "@/components/codeverse/CharacterAvatarSvg";
import { cvSound } from "@/lib/codeverse/sound";
import { toast } from "@/hooks/use-toast";
import {
  BookOpen,
  Lightbulb,
  CheckCircle2,
  Lock,
  Shield,
  Hammer,
  ChevronUp,
  ChevronDown,
  Trash2,
  Play,
  Plus,
} from "lucide-react";

export default function CodeVerseCodeBuilder() {
  const { levelId } = useParams();
  const navigate = useNavigate();
  const { data, soundEnabled, toggleSound, completeMission } = useCodeVerse();

  const requestedId = levelId ? parseInt(levelId, 10) : 11;
  const activeLevel =
    CODE_BUILDER_LEVELS.find((l) => l.missionId === requestedId) || CODE_BUILDER_LEVELS[0];

  const completedSet = new Set((data?.completedMissions || []).map((m) => m.missionId));
  const isUnlocked = (id: number) => id === 11 || completedSet.has(id - 1);

  useEffect(() => {
    if (data && !isUnlocked(activeLevel.missionId)) {
      const highest =
        [...CODE_BUILDER_LEVELS].reverse().find((l) => isUnlocked(l.missionId)) ||
        CODE_BUILDER_LEVELS[0];
      navigate(getMissionRoute(highest.missionId), { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeLevel.missionId, data]);

  const [selectedBlocks, setSelectedBlocks] = useState<CodeBuilderBlock[]>([]);
  const [attempts, setAttempts] = useState(0);
  const [bridgePhase, setBridgePhase] = useState<"idle" | "building" | "crossed" | "failed">("idle");
  const [builtPlanks, setBuiltPlanks] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [showConcept, setShowConcept] = useState(false);
  const [pauseOpen, setPauseOpen] = useState(false);
  const [completionInfo, setCompletionInfo] = useState<{
    open: boolean;
    xpAwarded: number;
    coinsAwarded: number;
    alreadyCompleted: boolean;
    newAchievements: string[];
  }>({ open: false, xpAwarded: 0, coinsAwarded: 0, alreadyCompleted: false, newAchievements: [] });

  useEffect(() => {
    setSelectedBlocks([]);
    setAttempts(0);
    setBridgePhase("idle");
    setBuiltPlanks(0);
    setFeedback(null);
    setShowHint(false);
    setShowConcept(false);
  }, [activeLevel.missionId]);

  const addSnippet = (block: CodeBuilderBlock) => {
    if (bridgePhase === "building") return;
    if (selectedBlocks.some((b) => b.id === block.id)) return;
    cvSound.playTap();
    setFeedback(null);
    setBridgePhase("idle");
    setSelectedBlocks((prev) => [...prev, block]);
  };

  const moveBlock = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= selectedBlocks.length) return;
    cvSound.playTap();
    const copy = [...selectedBlocks];
    [copy[index], copy[target]] = [copy[target], copy[index]];
    setSelectedBlocks(copy);
  };

  const removeBlock = (index: number) => {
    cvSound.playTap();
    setSelectedBlocks((prev) => prev.filter((_, i) => i !== index));
  };

  const handleBuildAndCross = () => {
    if (bridgePhase === "building") return;
    if (selectedBlocks.length === 0) return;

    const nextAttempt = attempts + 1;
    setAttempts(nextAttempt);
    setFeedback(null);
    setBridgePhase("building");
    setBuiltPlanks(0);

    const submittedIds = selectedBlocks.map((b) => b.id);
    const expectedIds = activeLevel.expectedSequenceIds;
    const isExactMatch =
      submittedIds.length === expectedIds.length &&
      submittedIds.every((id, i) => id === expectedIds[i]);

    // Step-by-step visual plank animation
    let step = 0;
    const interval = setInterval(async () => {
      step += 1;
      setBuiltPlanks(Math.min(activeLevel.bridgeGapCount, step));
      cvSound.playStep();

      if (step >= activeLevel.bridgeGapCount) {
        clearInterval(interval);
        if (!isExactMatch) {
          cvSound.playError();
          setBridgePhase("failed");
          setBuiltPlanks(0);
          setFeedback(
            `The bridge collapsed! Check instruction order — ${activeLevel.commonMistakeNote}`
          );
          return;
        }

        cvSound.playSuccess();
        setBridgePhase("crossed");
        try {
          const res = await completeMission(activeLevel.missionId, {
            attempts: nextAttempt,
            stepsTaken: submittedIds.length,
            solutionBlocks: [{ op: "builder_seq", ids: submittedIds }],
          });
          setCompletionInfo({
            open: true,
            xpAwarded: res.xpAwarded ?? activeLevel.xpReward,
            coinsAwarded: res.coinsAwarded ?? activeLevel.coinReward,
            alreadyCompleted: Boolean(res.alreadyCompleted),
            newAchievements: res.newlyUnlockedAchievements || [],
          });
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : "Could not save completion.";
          toast({ title: "Save Warning", description: msg, variant: "destructive" });
        }
      }
    }, 260);
  };

  const profile = data?.profile;

  return (
    <CodeVerseShell onPauseClick={() => setPauseOpen(true)}>
      <div className="space-y-4">
        {/* Chapter 3 Level Switcher */}
        <div className="cv-parchment-panel p-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {CODE_BUILDER_LEVELS.map((lvl) => {
              const unlocked = isUnlocked(lvl.missionId);
              const done = completedSet.has(lvl.missionId);
              const isCurrent = lvl.missionId === activeLevel.missionId;
              return (
                <button
                  key={lvl.missionId}
                  type="button"
                  disabled={!unlocked || bridgePhase === "building"}
                  onClick={() => navigate(getMissionRoute(lvl.missionId))}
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

        {/* Briefing */}
        <div className="cv-parchment-panel p-4 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-[#1f5e3b] text-[#fbf5e6] text-[11px] font-bold">
                  Ch. 3 &bull; Code Builder &bull; Lv.{activeLevel.levelNumber}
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
              <strong>Builder&apos;s Hint:</strong> {activeLevel.hint}
            </div>
          )}
        </div>

        {/* Visual River Bridge + Code Sequence Workbench */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left: River Crossing Canvas & Live Python Script */}
          <div className="lg:col-span-6 space-y-3">
            <div className="rounded-2xl overflow-hidden border-[3px] border-[#244731] shadow-[0_6px_0_#142c1d] bg-gradient-to-b from-[#bae6fd] to-[#dff4ea] p-4 space-y-3">
              <div className="flex items-center justify-between text-xs font-extrabold text-[#123524]">
                <span className="flex items-center gap-1.5">
                  <Hammer className="h-4 w-4 text-[#8b5a36]" />
                  <span>{activeLevel.scenarioLabel}</span>
                </span>
                <span>
                  +{activeLevel.xpReward} XP &bull; +{activeLevel.coinReward} Coins
                </span>
              </div>

              {/* River & Animated Plank Scene */}
              <div className="relative h-44 rounded-xl bg-[#38bdf8] border-2 border-[#0369a1] overflow-hidden flex items-end justify-between px-3 pb-3">
                {/* Left Bank */}
                <div className="w-16 h-20 rounded-t-lg bg-[#2c7a4b] border-2 border-[#123524] flex flex-col items-center justify-start pt-1 shrink-0 z-10">
                  {bridgePhase !== "crossed" && (
                    <CharacterAvatarSvg
                      baseStyle={profile?.baseStyle || "forest-scout"}
                      hairStyle={profile?.hairStyle || "spiky-chestnut"}
                      outfitStyle={profile?.outfitStyle || "emerald-tunic"}
                      accessoryStyle={profile?.accessoryStyle || "none"}
                      size={48}
                    />
                  )}
                </div>

                {/* Gap Slots Over Water */}
                <div className="flex-1 flex items-end justify-center gap-1.5 pb-12 px-1 z-10">
                  {Array.from({ length: activeLevel.bridgeGapCount }).map((_, idx) => {
                    const placed = idx < builtPlanks;
                    return (
                      <div
                        key={idx}
                        className={`h-5 flex-1 rounded border-2 transition-all duration-200 ${
                          placed
                            ? "bg-[#8b5a36] border-[#45240d] shadow-[0_3px_0_#45240d] scale-100"
                            : "bg-white/25 border-dashed border-[#0c4a6e] opacity-70 scale-95"
                        }`}
                      />
                    );
                  })}
                </div>

                {/* Right Bank + Beacon */}
                <div className="w-16 h-20 rounded-t-lg bg-[#2c7a4b] border-2 border-[#123524] flex flex-col items-center justify-start pt-1 shrink-0 z-10">
                  {bridgePhase === "crossed" ? (
                    <CharacterAvatarSvg
                      baseStyle={profile?.baseStyle || "forest-scout"}
                      hairStyle={profile?.hairStyle || "spiky-chestnut"}
                      outfitStyle={profile?.outfitStyle || "emerald-tunic"}
                      accessoryStyle={profile?.accessoryStyle || "none"}
                      size={48}
                      mood="celebrate"
                    />
                  ) : (
                    <div className="mt-2 h-6 w-6 rounded-full bg-[#facc15] border-2 border-[#754806] animate-pulse" />
                  )}
                </div>
              </div>
            </div>

            <div className="cv-code-scroll p-3.5 text-xs space-y-1">
              <div className="text-[10px] uppercase tracking-wider text-[#94a3b8]">
                Assembled Python Script
              </div>
              <pre className="m-0 overflow-x-auto text-[#fef3c7]">
                {selectedBlocks.length > 0
                  ? selectedBlocks.map((b) => b.code).join("\n")
                  : "# Click snippets on the right in execution order"}
              </pre>
            </div>
          </div>

          {/* Right: Snippet Tray & Ordered Stack */}
          <div className="lg:col-span-6 cv-parchment-panel p-4 space-y-4">
            <div>
              <h2 className="text-sm font-extrabold text-[#123524]">Step 1: Add Code Blocks in Order</h2>
              <div className="flex flex-wrap gap-2 mt-2">
                {activeLevel.availableSnippets.map((snip) => {
                  const used = selectedBlocks.some((b) => b.id === snip.id);
                  return (
                    <button
                      key={snip.id}
                      type="button"
                      disabled={used || bridgePhase === "building"}
                      onClick={() => addSnippet(snip)}
                      className="px-3 py-2 rounded-lg border-2 border-[#0e2f1d] bg-[#1f5e3b] text-[#fbf5e6] text-xs font-mono font-bold flex items-center gap-1.5 disabled:opacity-40 hover:bg-[#277348]"
                    >
                      <Plus className="h-3.5 w-3.5 text-[#eab308]" />
                      <span>{snip.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-bold text-[#1b2e22]">
                <span>Bridge Execution Sequence ({selectedBlocks.length}/{activeLevel.availableSnippets.length})</span>
                {selectedBlocks.length > 0 && (
                  <button
                    type="button"
                    disabled={bridgePhase === "building"}
                    onClick={() => setSelectedBlocks([])}
                    className="text-[11px] text-[#c2410c] hover:underline"
                  >
                    Clear All
                  </button>
                )}
              </div>

              <div className="min-h-[140px] p-2.5 rounded-xl bg-[#f3e8cf] border-2 border-dashed border-[#8c754d] space-y-2">
                {selectedBlocks.length === 0 ? (
                  <div className="h-28 flex items-center justify-center text-xs text-[#5f6f64] font-semibold">
                    Tap snippets above to assemble your bridge program.
                  </div>
                ) : (
                  selectedBlocks.map((b, idx) => (
                    <div
                      key={b.id}
                      className="rounded-lg border-2 border-[#0e2f1d] bg-[#1f5e3b] text-[#fbf5e6] px-3 py-2 flex items-center justify-between gap-2 text-xs font-mono"
                    >
                      <span className="truncate whitespace-pre">{idx + 1}. {b.code.replace(/\n/g, "  ")}</span>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          disabled={bridgePhase === "building" || idx === 0}
                          onClick={() => moveBlock(idx, -1)}
                          aria-label="Move up"
                          className="p-0.5 rounded hover:bg-black/20 disabled:opacity-35"
                        >
                          <ChevronUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={bridgePhase === "building" || idx === selectedBlocks.length - 1}
                          onClick={() => moveBlock(idx, 1)}
                          aria-label="Move down"
                          className="p-0.5 rounded hover:bg-black/20 disabled:opacity-35"
                        >
                          <ChevronDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={bridgePhase === "building"}
                          onClick={() => removeBlock(idx)}
                          aria-label="Delete"
                          className="p-0.5 rounded hover:bg-black/20"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {feedback && (
              <div className="p-3 rounded-xl bg-[#ffedd5] border-2 border-[#c2410c] text-xs font-semibold text-[#9a3412]">
                {feedback}
              </div>
            )}

            <button
              type="button"
              disabled={selectedBlocks.length === 0 || bridgePhase === "building"}
              onClick={handleBuildAndCross}
              className="cv-btn-primary w-full py-3 text-sm flex items-center justify-center gap-2"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>{bridgePhase === "building" ? "Constructing Bridge..." : "Build & Cross Bridge"}</span>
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
          setSelectedBlocks([]);
          setBridgePhase("idle");
          setBuiltPlanks(0);
          setFeedback(null);
          setPauseOpen(false);
        }}
        onExitToMap={() => navigate("/codeverse/map")}
      />

      <MissionCompletionModal
        open={completionInfo.open}
        level={activeLevel}
        profile={data?.profile || null}
        xpAwarded={completionInfo.xpAwarded}
        coinsAwarded={completionInfo.coinsAwarded}
        alreadyCompleted={completionInfo.alreadyCompleted}
        newAchievements={completionInfo.newAchievements}
        hasNextLevel={true}
        onContinue={() => {
          setCompletionInfo((prev) => ({ ...prev, open: false }));
          navigate(getMissionRoute(activeLevel.missionId + 1));
        }}
        onBackToMap={() => navigate("/codeverse/map")}
      />
    </CodeVerseShell>
  );
}
