import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useCodeVerse } from "@/lib/codeverse/useCodeVerse";
import { DEBUG_MACHINE_LEVELS, getMissionRoute } from "@/lib/codeverse/chapterGamesCatalog";
import { CodeVerseShell } from "@/components/codeverse/CodeVerseShell";
import { PauseModal } from "@/components/codeverse/PauseModal";
import { MissionCompletionModal } from "@/components/codeverse/MissionCompletionModal";
import { BytePortrait } from "@/components/codeverse/NpcPortraitsSvg";
import { cvSound } from "@/lib/codeverse/sound";
import { toast } from "@/hooks/use-toast";
import {
  BookOpen,
  Lightbulb,
  CheckCircle2,
  Lock,
  Shield,
  Wrench,
  AlertTriangle,
  Cog,
} from "lucide-react";

export default function CodeVerseDebugMachine() {
  const { levelId } = useParams();
  const navigate = useNavigate();
  const { data, soundEnabled, toggleSound, completeMission } = useCodeVerse();

  const requestedId = levelId ? parseInt(levelId, 10) : 6;
  const activeLevel =
    DEBUG_MACHINE_LEVELS.find((l) => l.missionId === requestedId) || DEBUG_MACHINE_LEVELS[0];

  const completedSet = new Set((data?.completedMissions || []).map((m) => m.missionId));
  const isUnlocked = (id: number) => id === 6 || completedSet.has(id - 1);

  useEffect(() => {
    if (data && !isUnlocked(activeLevel.missionId)) {
      const highest =
        [...DEBUG_MACHINE_LEVELS].reverse().find((l) => isUnlocked(l.missionId)) ||
        DEBUG_MACHINE_LEVELS[0];
      navigate(getMissionRoute(highest.missionId), { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeLevel.missionId, data]);

  const [selectedLineIndex, setSelectedLineIndex] = useState<number | null>(null);
  const [selectedPatchId, setSelectedPatchId] = useState<string | null>(null);
  const [attempts, setAttempts] = useState(0);
  const [machineState, setMachineState] = useState<"sparking" | "testing" | "repaired">("sparking");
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
    setSelectedLineIndex(null);
    setSelectedPatchId(null);
    setAttempts(0);
    setMachineState("sparking");
    setFeedback(null);
    setShowHint(false);
    setShowConcept(false);
  }, [activeLevel.missionId]);

  const selectedPatch = activeLevel.patches.find((p) => p.id === selectedPatchId) || null;

  const handleTestMachine = () => {
    if (selectedLineIndex === null || !selectedPatchId || machineState === "testing") return;
    cvSound.playTap();
    setFeedback(null);
    const nextAttempt = attempts + 1;
    setAttempts(nextAttempt);
    setMachineState("testing");

    setTimeout(async () => {
      if (selectedLineIndex !== activeLevel.bugLineIndex) {
        cvSound.playError();
        setMachineState("sparking");
        setFeedback(
          `Line ${selectedLineIndex + 1} is already healthy! Tap the line containing the actual bug first.`
        );
        return;
      }

      if (selectedPatchId !== activeLevel.correctPatchId) {
        cvSound.playError();
        setMachineState("sparking");
        setFeedback(`Machine sputtered! ${activeLevel.commonMistakeNote}`);
        return;
      }

      cvSound.playSuccess();
      setMachineState("repaired");
      try {
        const res = await completeMission(activeLevel.missionId, {
          attempts: nextAttempt,
          stepsTaken: 1,
          solutionBlocks: [
            {
              op: "debug_fix",
              lineIndex: selectedLineIndex,
              patchId: selectedPatchId,
            },
          ],
        });
        setCompletionInfo({
          open: true,
          xpAwarded: res.xpAwarded ?? activeLevel.xpReward,
          coinsAwarded: res.coinsAwarded ?? activeLevel.coinReward,
          alreadyCompleted: Boolean(res.alreadyCompleted),
          newAchievements: res.newlyUnlockedAchievements || [],
        });
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "Could not record mission progress.";
        toast({ title: "Save Warning", description: msg, variant: "destructive" });
      }
    }, 350);
  };

  return (
    <CodeVerseShell onPauseClick={() => setPauseOpen(true)}>
      <div className="space-y-4">
        {/* Chapter 2 Level Switcher */}
        <div className="cv-parchment-panel p-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {DEBUG_MACHINE_LEVELS.map((lvl) => {
              const unlocked = isUnlocked(lvl.missionId);
              const done = completedSet.has(lvl.missionId);
              const isCurrent = lvl.missionId === activeLevel.missionId;
              return (
                <button
                  key={lvl.missionId}
                  type="button"
                  disabled={!unlocked}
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

        {/* Mission Briefing */}
        <div className="cv-parchment-panel p-4 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="shrink-0 hidden sm:block">
                <BytePortrait size={58} />
              </div>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-[#1f5e3b] text-[#fbf5e6] text-[11px] font-bold">
                    Ch. 2 &bull; Debug the Machine &bull; Lv.{activeLevel.levelNumber}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[#fef3c7] border border-[#b47b05] text-[#754806] text-[11px] font-bold">
                    {activeLevel.difficulty}
                  </span>
                  <span className="text-xs font-bold text-[#0369a1]">
                    Concept: {activeLevel.learningConcept}
                  </span>
                </div>
                <h1 className="text-lg sm:text-xl font-extrabold text-[#123524]">
                  {activeLevel.machineName}: {activeLevel.title}
                </h1>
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
              <strong>Byte&apos;s Hint:</strong> {activeLevel.hint}
            </div>
          )}
        </div>

        {/* Interactive Machine + Repair Workbench */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left: Machine Gear Status & Interactive Line Picker */}
          <div className="lg:col-span-7 cv-wood-panel p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Cog
                  className={`h-5 w-5 ${
                    machineState === "repaired"
                      ? "text-[#4ade80] animate-spin"
                      : "text-[#f97316]"
                  }`}
                />
                <span className="text-sm font-extrabold text-[#fbf5e6]">
                  {machineState === "repaired"
                    ? "Machine Running Smoothly!"
                    : "Fault Detected — Step 1: Tap the Buggy Line"}
                </span>
              </div>
              <span className="text-[11px] font-semibold text-[#cbb890]">
                +{activeLevel.xpReward} XP &bull; +{activeLevel.coinReward} Coins
              </span>
            </div>

            <div className="space-y-2">
              {activeLevel.codeLines.map((rawLine, idx) => {
                const isSelected = selectedLineIndex === idx;
                const displayLine =
                  isSelected && selectedPatch ? selectedPatch.fixedLine : rawLine;

                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      cvSound.playTap();
                      setSelectedLineIndex(idx);
                      setFeedback(null);
                      setMachineState("sparking");
                    }}
                    className={`w-full text-left px-3.5 py-3 rounded-xl border-2 font-mono text-xs sm:text-sm flex items-center justify-between gap-3 transition-all ${
                      isSelected
                        ? "bg-[#fef3c7] text-[#123524] border-[#eab308] shadow-[0_3px_0_#b47b05]"
                        : "bg-[#1a2a22] text-[#f4efe0] border-[#2c7a4b] hover:border-[#eab308]"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-[11px] font-bold opacity-60 shrink-0">
                        Line {idx + 1}
                      </span>
                      <code className="truncate whitespace-pre">{displayLine}</code>
                    </div>
                    <span className="text-[11px] font-bold shrink-0">
                      {isSelected ? "Inspecting" : "Select"}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Byte's Repair Patch Kit */}
          <div className="lg:col-span-5 cv-parchment-panel p-4 sm:p-5 space-y-4">
            <div>
              <h2 className="text-base font-extrabold text-[#123524] flex items-center gap-2">
                <Wrench className="h-4 w-4 text-[#b47b05]" />
                <span>Step 2: Apply Repair Patch</span>
              </h2>
              <p className="text-xs text-[#4a5d4f]">
                {selectedLineIndex === null
                  ? "Select a code line on the left machine first."
                  : `Patching Line ${selectedLineIndex + 1} — choose the exact fix:`}
              </p>
            </div>

            <div className="space-y-2">
              {activeLevel.patches.map((patch) => {
                const active = selectedPatchId === patch.id;
                return (
                  <button
                    key={patch.id}
                    type="button"
                    disabled={selectedLineIndex === null || machineState === "testing"}
                    onClick={() => {
                      cvSound.playTap();
                      setSelectedPatchId(patch.id);
                      setFeedback(null);
                    }}
                    className={`w-full px-3.5 py-2.5 rounded-xl border-2 text-left text-xs font-bold transition-all disabled:opacity-50 ${
                      active
                        ? "bg-[#1f5e3b] text-[#fbf5e6] border-[#0e2f1d]"
                        : "bg-[#f3e8cf] text-[#1b2e22] border-[#8c754d] hover:bg-[#ebdcb9]"
                    }`}
                  >
                    {patch.label}
                  </button>
                );
              })}
            </div>

            {feedback && (
              <div className="p-3 rounded-xl bg-[#ffedd5] border-2 border-[#c2410c] text-xs font-semibold text-[#9a3412] flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{feedback}</span>
              </div>
            )}

            <button
              type="button"
              disabled={selectedLineIndex === null || !selectedPatchId || machineState === "testing"}
              onClick={handleTestMachine}
              className="cv-btn-primary w-full py-3 text-sm flex items-center justify-center gap-2"
            >
              <Wrench className="h-4 w-4" />
              <span>{machineState === "testing" ? "Testing Machine..." : "Repair & Test Machine"}</span>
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
          setSelectedLineIndex(null);
          setSelectedPatchId(null);
          setMachineState("sparking");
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
