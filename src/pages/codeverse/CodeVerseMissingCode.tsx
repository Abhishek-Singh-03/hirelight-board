import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useCodeVerse } from "@/lib/codeverse/useCodeVerse";
import { MISSING_CODE_LEVELS, getMissionRoute } from "@/lib/codeverse/chapterGamesCatalog";
import { CodeVerseShell } from "@/components/codeverse/CodeVerseShell";
import { PauseModal } from "@/components/codeverse/PauseModal";
import { MissionCompletionModal } from "@/components/codeverse/MissionCompletionModal";
import { PipPortrait } from "@/components/codeverse/NpcPortraitsSvg";
import { cvSound } from "@/lib/codeverse/sound";
import { toast } from "@/hooks/use-toast";
import {
  BookOpen,
  Lightbulb,
  CheckCircle2,
  Lock,
  Shield,
  ScrollText,
  Sparkles,
} from "lucide-react";

export default function CodeVerseMissingCode() {
  const { levelId } = useParams();
  const navigate = useNavigate();
  const { data, soundEnabled, toggleSound, completeMission } = useCodeVerse();

  const requestedId = levelId ? parseInt(levelId, 10) : 16;
  const activeLevel =
    MISSING_CODE_LEVELS.find((l) => l.missionId === requestedId) || MISSING_CODE_LEVELS[0];

  const completedSet = new Set((data?.completedMissions || []).map((m) => m.missionId));
  const isUnlocked = (id: number) => id === 16 || completedSet.has(id - 1);

  useEffect(() => {
    if (data && !isUnlocked(activeLevel.missionId)) {
      const highest =
        [...MISSING_CODE_LEVELS].reverse().find((l) => isUnlocked(l.missionId)) ||
        MISSING_CODE_LEVELS[0];
      navigate(getMissionRoute(highest.missionId), { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeLevel.missionId, data]);

  const slotCount = activeLevel.expectedTokens.length;
  const [filledSlots, setFilledSlots] = useState<Array<string | null>>(
    Array.from({ length: slotCount }, () => null)
  );
  const [activeSlotIdx, setActiveSlotIdx] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [casting, setCasting] = useState(false);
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
    setFilledSlots(Array.from({ length: activeLevel.expectedTokens.length }, () => null));
    setActiveSlotIdx(0);
    setAttempts(0);
    setCasting(false);
    setFeedback(null);
    setShowHint(false);
    setShowConcept(false);
  }, [activeLevel.missionId, activeLevel.expectedTokens.length]);

  const chooseTokenForSlot = (token: string) => {
    if (casting) return;
    cvSound.playTap();
    setFeedback(null);
    setFilledSlots((prev) => {
      const next = [...prev];
      next[activeSlotIdx] = token;
      return next;
    });
    if (activeSlotIdx < slotCount - 1) {
      setActiveSlotIdx(activeSlotIdx + 1);
    }
  };

  const handleCastScroll = () => {
    if (casting || filledSlots.some((s) => !s)) return;
    cvSound.playTap();
    setFeedback(null);
    const nextAttempt = attempts + 1;
    setAttempts(nextAttempt);
    setCasting(true);

    setTimeout(async () => {
      const allCorrect = filledSlots.every((val, i) => val === activeLevel.expectedTokens[i]);
      setCasting(false);
      if (!allCorrect) {
        cvSound.playError();
        setFeedback(`Rune spell fizzled! ${activeLevel.commonMistakeNote}`);
        return;
      }

      cvSound.playSuccess();
      try {
        const res = await completeMission(activeLevel.missionId, {
          attempts: nextAttempt,
          stepsTaken: slotCount,
          solutionBlocks: [{ op: "missing_fill", slots: filledSlots as string[] }],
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
    }, 320);
  };

  const renderLineWithSlots = (line: string) => {
    const parts = line.split(/(\{\{\d+\}\})/g);
    return parts.map((part, i) => {
      const match = part.match(/^\{\{(\d+)\}\}$/);
      if (!match) return <span key={i}>{part}</span>;
      const idx = parseInt(match[1], 10);
      const val = filledSlots[idx];
      const focused = idx === activeSlotIdx;
      return (
        <button
          key={i}
          type="button"
          onClick={() => {
            cvSound.playTap();
            setActiveSlotIdx(idx);
          }}
          className={`inline-flex items-center px-2.5 py-0.5 mx-0.5 rounded-md border-2 font-mono text-xs sm:text-sm font-extrabold transition-colors ${
            focused
              ? "bg-[#eab308] text-[#123524] border-[#fef08a]"
              : val
                ? "bg-[#1f5e3b] text-[#fbf5e6] border-[#4ade80]"
                : "bg-[#0b2015] text-[#94a3b8] border-dashed border-[#eab308]"
          }`}
        >
          {val || `Blank #${idx + 1}`}
        </button>
      );
    });
  };

  return (
    <CodeVerseShell onPauseClick={() => setPauseOpen(true)}>
      <div className="space-y-4">
        {/* Chapter 4 Level Switcher */}
        <div className="cv-parchment-panel p-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {MISSING_CODE_LEVELS.map((lvl) => {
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
                <PipPortrait size={58} />
              </div>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-[#1f5e3b] text-[#fbf5e6] text-[11px] font-bold">
                    Ch. 4 &bull; Missing Code &bull; Lv.{activeLevel.levelNumber}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[#fef3c7] border border-[#b47b05] text-[#754806] text-[11px] font-bold">
                    {activeLevel.difficulty}
                  </span>
                  <span className="text-xs font-bold text-[#0369a1]">
                    Concept: {activeLevel.learningConcept}
                  </span>
                </div>
                <h1 className="text-lg sm:text-xl font-extrabold text-[#123524]">
                  {activeLevel.scrollTitle}: {activeLevel.title}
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
              <strong>Pip&apos;s Hint:</strong> {activeLevel.hint}
            </div>
          )}
        </div>

        {/* Ancient Scroll Workbench */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left: Illuminated Library Scroll */}
          <div className="lg:col-span-7 cv-wood-panel p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#eab308] flex items-center gap-1.5">
                <ScrollText className="h-4 w-4" /> {activeLevel.scrollTitle}
              </span>
              <span className="text-[11px] font-semibold text-[#cbb890]">
                +{activeLevel.xpReward} XP &bull; +{activeLevel.coinReward} Coins
              </span>
            </div>

            <div className="cv-code-scroll p-4 text-sm leading-loose overflow-x-auto space-y-1">
              {activeLevel.templateLines.map((line, i) => (
                <div key={i} className="whitespace-pre font-mono">
                  <span className="text-[#64748b] mr-3 select-none">{i + 1}</span>
                  {renderLineWithSlots(line)}
                </div>
              ))}
            </div>

            <p className="text-xs text-[#cbb890]">
              Click any golden blank inside the scroll to focus it, then tap a matching Python rune on the right.
            </p>
          </div>

          {/* Right: Rune Token Bank */}
          <div className="lg:col-span-5 cv-parchment-panel p-4 sm:p-5 space-y-4">
            <div>
              <h2 className="text-base font-extrabold text-[#123524]">
                Rune Choices for Blank #{activeSlotIdx + 1}
              </h2>
              <p className="text-xs text-[#4a5d4f]">
                Pick the exact Python keyword, operator, or variable to restore Blank #{activeSlotIdx + 1}:
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {(activeLevel.slotChoices[activeSlotIdx] || []).map((token) => {
                const isPicked = filledSlots[activeSlotIdx] === token;
                return (
                  <button
                    key={token}
                    type="button"
                    disabled={casting}
                    onClick={() => chooseTokenForSlot(token)}
                    className={`px-3 py-3 rounded-xl border-2 font-mono text-sm font-bold transition-all ${
                      isPicked
                        ? "bg-[#1f5e3b] text-[#fbf5e6] border-[#0e2f1d] shadow-[0_3px_0_#0e2f1d]"
                        : "bg-[#f3e8cf] text-[#1b2e22] border-[#8c754d] hover:bg-[#ebdcb9]"
                    }`}
                  >
                    {token}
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
              disabled={casting || filledSlots.some((s) => !s)}
              onClick={handleCastScroll}
              className="cv-btn-primary w-full py-3 text-sm flex items-center justify-center gap-2"
            >
              <Sparkles className="h-4 w-4" />
              <span>{casting ? "Validating Scroll..." : "Restore Ancient Scroll"}</span>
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
          setFilledSlots(Array.from({ length: slotCount }, () => null));
          setActiveSlotIdx(0);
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
