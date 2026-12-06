import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useCodeVerse } from "@/lib/codeverse/useCodeVerse";
import { OUTPUT_ORACLE_LEVELS, getMissionRoute } from "@/lib/codeverse/chapterGamesCatalog";
import { CodeVerseShell } from "@/components/codeverse/CodeVerseShell";
import { PauseModal } from "@/components/codeverse/PauseModal";
import { MissionCompletionModal } from "@/components/codeverse/MissionCompletionModal";
import { ElderOakPortrait } from "@/components/codeverse/NpcPortraitsSvg";
import { cvSound } from "@/lib/codeverse/sound";
import { toast } from "@/hooks/use-toast";
import {
  BookOpen,
  Lightbulb,
  CheckCircle2,
  Lock,
  Shield,
  Sparkles,
  Terminal,
  Zap,
} from "lucide-react";

export default function CodeVerseOutputOracle() {
  const { levelId } = useParams();
  const navigate = useNavigate();
  const { data, soundEnabled, toggleSound, completeMission } = useCodeVerse();

  const requestedId = levelId ? parseInt(levelId, 10) : 1;
  const activeLevel =
    OUTPUT_ORACLE_LEVELS.find((l) => l.missionId === requestedId) || OUTPUT_ORACLE_LEVELS[0];

  const completedSet = new Set((data?.completedMissions || []).map((m) => m.missionId));
  const isUnlocked = (id: number) => id === 1 || completedSet.has(id - 1);

  useEffect(() => {
    if (data && !isUnlocked(activeLevel.missionId)) {
      const highest =
        [...OUTPUT_ORACLE_LEVELS].reverse().find((l) => isUnlocked(l.missionId)) ||
        OUTPUT_ORACLE_LEVELS[0];
      navigate(getMissionRoute(highest.missionId), { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeLevel.missionId, data]);

  const [selectedOutput, setSelectedOutput] = useState<string | null>(null);
  const [attempts, setAttempts] = useState(0);
  const [phase, setPhase] = useState<"idle" | "charging" | "lit" | "error">("idle");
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
    setSelectedOutput(null);
    setAttempts(0);
    setPhase("idle");
    setFeedback(null);
    setShowHint(false);
    setShowConcept(false);
  }, [activeLevel.missionId]);

  const handleActivateCrystal = () => {
    if (!selectedOutput || phase === "charging") return;
    cvSound.playTap();
    setFeedback(null);
    const nextAttempt = attempts + 1;
    setAttempts(nextAttempt);
    setPhase("charging");

    setTimeout(async () => {
      if (selectedOutput !== activeLevel.expectedOutput) {
        cvSound.playError();
        setPhase("error");
        setFeedback(
          `Crystal dimmed! Python printed "${selectedOutput}" did not resonate — ${activeLevel.commonMistakeNote}`
        );
        return;
      }

      cvSound.playSuccess();
      setPhase("lit");
      try {
        const res = await completeMission(activeLevel.missionId, {
          attempts: nextAttempt,
          stepsTaken: 1,
          solutionBlocks: [{ op: "oracle_answer", value: selectedOutput }],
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
        {/* Chapter 1 Level Selector Bar */}
        <div className="cv-parchment-panel p-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {OUTPUT_ORACLE_LEVELS.map((lvl) => {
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
                <ElderOakPortrait size={58} />
              </div>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-[#1f5e3b] text-[#fbf5e6] text-[11px] font-bold">
                    Ch. 1 &bull; Output Oracle &bull; Lv.{activeLevel.levelNumber}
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
              <strong>Elder Oak&apos;s Hint:</strong> {activeLevel.hint}
            </div>
          )}
        </div>

        {/* Main Output Oracle Arena */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left: Forest Energy Pillar Illustration + Python Scroll */}
          <div className="lg:col-span-7 cv-wood-panel p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#eab308] flex items-center gap-1.5">
                <Sparkles className="h-4 w-4" /> Ancient Energy Conduit
              </span>
              <span className="text-[11px] font-semibold text-[#cbb890]">
                Reward: +{activeLevel.xpReward} XP &bull; +{activeLevel.coinReward} Coins
              </span>
            </div>

            {/* Illustrated Crystal Pillar SVG */}
            <div className="rounded-xl bg-[#0e281a] border-2 border-[#2c7a4b] p-4 flex flex-col sm:flex-row items-center gap-4">
              <svg viewBox="0 0 140 120" className="w-32 h-28 shrink-0" aria-label="Energy Crystal Pillar">
                <rect x="38" y="88" width="64" height="22" rx="4" fill="#5c3a21" stroke="#2b190c" strokeWidth="2.5" />
                <polygon
                  points="70,12 96,48 84,88 56,88 44,48"
                  fill={phase === "lit" ? "#facc15" : phase === "error" ? "#fb7185" : phase === "charging" ? "#38bdf8" : "#0ea5e9"}
                  stroke="#0b2015"
                  strokeWidth="3"
                />
                <polygon
                  points="70,22 86,50 76,82 64,82 54,50"
                  fill={phase === "lit" ? "#fef08a" : "#bae6fd"}
                  opacity="0.65"
                />
                {phase === "lit" && (
                  <>
                    <circle cx="32" cy="30" r="4" fill="#facc15" />
                    <circle cx="108" cy="28" r="5" fill="#facc15" />
                    <circle cx="114" cy="64" r="3" fill="#fef08a" />
                  </>
                )}
              </svg>

              <div className="flex-1 w-full space-y-2">
                <div className="text-xs font-bold text-[#dff4ea]">Python Script Running Inside Crystal:</div>
                <div className="cv-code-scroll p-3 text-sm leading-relaxed overflow-x-auto">
                  {activeLevel.codeLines.map((line, i) => (
                    <div key={i} className="flex gap-3">
                      <span className="text-[#64748b] select-none">{i + 1}</span>
                      <code className="text-[#fef3c7]">{line}</code>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Terminal Beam Output Preview */}
            <div className="rounded-xl bg-[#0b2015] border-2 border-[#1f5e3b] px-4 py-3 text-xs font-mono flex items-center justify-between gap-2">
              <span className="text-[#94a3b8] flex items-center gap-2">
                <Terminal className="h-4 w-4 text-[#38bdf8]" />
                <span>Console Output:</span>
              </span>
              <span className="font-bold text-[#fef08a]">
                {selectedOutput ? `>>> ${selectedOutput}` : ">>> (select prediction on right)"}
              </span>
            </div>
          </div>

          {/* Right: Output Prediction Rune Selector */}
          <div className="lg:col-span-5 cv-parchment-panel p-4 sm:p-5 space-y-4">
            <div>
              <h2 className="text-base font-extrabold text-[#123524]">Choose Exact Output</h2>
              <p className="text-xs text-[#4a5d4f]">
                Tap the crystal rune that matches what Python prints above, then awaken the pillar!
              </p>
            </div>

            <div className="space-y-2.5">
              {activeLevel.outputChoices.map((choice) => {
                const active = selectedOutput === choice;
                return (
                  <button
                    key={choice}
                    type="button"
                    disabled={phase === "charging"}
                    onClick={() => {
                      cvSound.playTap();
                      setPhase("idle");
                      setFeedback(null);
                      setSelectedOutput(choice);
                    }}
                    className={`w-full px-4 py-3 rounded-xl border-2 text-left font-mono text-sm font-bold flex items-center justify-between transition-all ${
                      active
                        ? "bg-[#1f5e3b] text-[#fbf5e6] border-[#0e2f1d] shadow-[0_3px_0_#0e2f1d]"
                        : "bg-[#f3e8cf] text-[#1b2e22] border-[#8c754d] hover:bg-[#ebdcb9]"
                    }`}
                  >
                    <span>{choice}</span>
                    {active && <Zap className="h-4 w-4 text-[#eab308]" />}
                  </button>
                );
              })}
            </div>

            {feedback && (
              <div className="p-3 rounded-xl bg-[#ffedd5] border-2 border-[#c2410c] text-xs font-semibold text-[#9a3412]">
                {feedback}
              </div>
            )}

            <button
              type="button"
              disabled={!selectedOutput || phase === "charging"}
              onClick={handleActivateCrystal}
              className="cv-btn-primary w-full py-3 text-sm flex items-center justify-center gap-2"
            >
              <Sparkles className="h-4 w-4" />
              <span>{phase === "charging" ? "Channeling Energy..." : "Activate Crystal"}</span>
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
          setSelectedOutput(null);
          setPhase("idle");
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
