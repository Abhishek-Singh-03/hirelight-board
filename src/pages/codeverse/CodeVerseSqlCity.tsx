import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useCodeVerse } from "@/lib/codeverse/useCodeVerse";
import { SQL_CITY_LEVELS, evaluateSqlMission } from "@/lib/codeverse/sqlCityCatalog";
import { SQL_CITY_TABLES, SqlRow } from "@/lib/codeverse/sqlEngine";
import { SQL_CITY_CHAPTERS } from "@/lib/codeverse/worldCatalog";
import { getMissionRoute } from "@/lib/codeverse/chapterGamesCatalog";
import { CodeVerseShell } from "@/components/codeverse/CodeVerseShell";
import { PauseModal } from "@/components/codeverse/PauseModal";
import { MissionCompletionModal } from "@/components/codeverse/MissionCompletionModal";
import { cvSound } from "@/lib/codeverse/sound";
import { toast } from "@/hooks/use-toast";
import {
  BookOpen,
  Lightbulb,
  CheckCircle2,
  Lock,
  Shield,
  Database,
  Play,
  RotateCcw,
  Table2,
  MapPin,
} from "lucide-react";

export default function CodeVerseSqlCity() {
  const { levelId } = useParams();
  const navigate = useNavigate();
  const { data, soundEnabled, toggleSound, completeMission } = useCodeVerse();

  const requestedId = levelId ? parseInt(levelId, 10) : 26;
  const activeLevel =
    SQL_CITY_LEVELS.find((l) => l.missionId === requestedId) || SQL_CITY_LEVELS[0];

  const completedSet = new Set((data?.completedMissions || []).map((m) => m.missionId));
  const isUnlocked = (id: number) => {
    if (id === 26 || id === 31 || id === 36 || id === 41 || id === 46) return true;
    return completedSet.has(id - 1);
  };

  useEffect(() => {
    if (data && !isUnlocked(activeLevel.missionId)) {
      const chLevels = SQL_CITY_LEVELS.filter((l) => l.chapterId === activeLevel.chapterId);
      const highest = [...chLevels].reverse().find((l) => isUnlocked(l.missionId)) || chLevels[0];
      navigate(getMissionRoute(highest.missionId), { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeLevel.missionId, data]);

  const [sqlText, setSqlText] = useState(activeLevel.starterTokens.join(" "));
  const [attempts, setAttempts] = useState(0);
  const [resultPreview, setResultPreview] = useState<{
    cols: string[];
    rows: SqlRow[];
    error?: string;
  } | null>(null);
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
    setSqlText(activeLevel.starterTokens.join(" "));
    setAttempts(0);
    setResultPreview(null);
    setShowHint(false);
    setShowConcept(false);
  }, [activeLevel.missionId, activeLevel.starterTokens]);

  const currentChapterLevels = SQL_CITY_LEVELS.filter(
    (l) => l.chapterId === activeLevel.chapterId
  );

  const appendToken = (token: string) => {
    cvSound.playTap();
    setResultPreview(null);
    setSqlText((prev) => {
      const trimmed = prev.trim();
      return trimmed ? `${trimmed} ${token}` : token;
    });
  };

  const handleRunQuery = async () => {
    cvSound.playTap();
    const nextAttempt = attempts + 1;
    setAttempts(nextAttempt);

    const evalRes = evaluateSqlMission(activeLevel, sqlText);
    setResultPreview({
      cols: evalRes.actualCols,
      rows: evalRes.actualRows,
      error: evalRes.error,
    });

    if (!evalRes.ok) {
      cvSound.playError();
      return;
    }

    cvSound.playSuccess();
    try {
      const res = await completeMission(activeLevel.missionId, {
        attempts: nextAttempt,
        stepsTaken: 1,
        solutionBlocks: [{ op: "sql_query", sql: sqlText.trim() }],
      });
      setCompletionInfo({
        open: true,
        xpAwarded: res.xpAwarded ?? activeLevel.xpReward,
        coinsAwarded: res.coinsAwarded ?? activeLevel.coinReward,
        alreadyCompleted: Boolean(res.alreadyCompleted),
        newAchievements: res.newlyUnlockedAchievements || [],
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Could not save query progress.";
      toast({ title: "Save Warning", description: msg, variant: "destructive" });
    }
  };

  return (
    <CodeVerseShell onPauseClick={() => setPauseOpen(true)}>
      <div className="space-y-4">
        {/* SQL City Chapter Tabs + Level Selector */}
        <div className="cv-parchment-panel p-3 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {SQL_CITY_CHAPTERS.map((ch) => {
                const active = ch.id === activeLevel.chapterId;
                const firstId = 26 + (ch.id - 6) * 5;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => navigate(`/codeverse/sql/${firstId}`)}
                    className={`px-2.5 py-1 rounded-lg border text-xs font-extrabold transition-colors ${
                      active
                        ? "bg-[#0c4a6e] text-[#fbf5e6] border-[#082f49]"
                        : "bg-[#e0f2fe] text-[#0c4a6e] border-[#0369a1]/40 hover:bg-[#bae6fd]"
                    }`}
                  >
                    Ch.{ch.id - 5}: {ch.gameName}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => navigate("/codeverse/sql-play")}
              className="cv-btn-secondary px-3 py-1 text-xs flex items-center gap-1.5"
            >
              <MapPin className="h-3.5 w-3.5 text-[#0369a1]" />
              <span>Walk SQL City Plaza</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-[#cbb890]">
            {currentChapterLevels.map((lvl) => {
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
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-[#0c4a6e] text-[#fbf5e6] text-[11px] font-bold">
                  SQL City &bull; Lv.{activeLevel.levelNumber} of 25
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
                <span>{showConcept ? "Hide Lesson" : "Learn SQL"}</span>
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
              <div className="font-extrabold">SQL Lesson: {activeLevel.learningConcept}</div>
              <p>{activeLevel.conceptSummary}</p>
              <pre className="cv-code-scroll p-2.5 text-[11px] overflow-x-auto">{activeLevel.practicalExample}</pre>
            </div>
          )}

          {showHint && (
            <div className="p-3 rounded-xl bg-[#fef3c7] border-2 border-[#b47b05] text-xs text-[#754806] font-medium">
              <strong>Archivist&apos;s Hint:</strong> {activeLevel.hint}
            </div>
          )}
        </div>

        {/* Citadel Database Tables + SQL Query Workbench */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left: Source Database Tables */}
          <div className="lg:col-span-5 space-y-3">
            {activeLevel.tableNames.map((tblName) => {
              const table = SQL_CITY_TABLES[tblName];
              if (!table) return null;
              return (
                <div key={tblName} className="cv-parchment-panel p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold uppercase text-[#0c4a6e] flex items-center gap-1.5">
                      <Table2 className="h-4 w-4" /> Table: {table.name}
                    </span>
                    <span className="text-[11px] font-semibold text-[#5f6f64]">
                      {table.rows.length} rows
                    </span>
                  </div>

                  <div className="overflow-x-auto rounded-lg border border-[#8c754d]">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead className="bg-[#0c4a6e] text-[#fbf5e6]">
                        <tr>
                          {table.columns.map((c) => (
                            <th key={c} className="px-2.5 py-1.5 font-mono font-bold whitespace-nowrap">
                              {c}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="bg-[#fbf5e6] divide-y divide-[#cbb890]">
                        {table.rows.map((row, idx) => (
                          <tr key={idx} className="hover:bg-[#f3e8cf]">
                            {table.columns.map((c) => (
                              <td key={c} className="px-2.5 py-1.5 font-mono text-[#1b2e22] whitespace-nowrap">
                                {String(row[c])}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right: SQL Query Builder + Live Result Grid */}
          <div className="lg:col-span-7 space-y-4">
            <div className="cv-parchment-panel p-4 space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold uppercase text-[#1f5e3b] flex items-center gap-1.5">
                  <Database className="h-4 w-4" /> SQL Citadel Terminal
                </span>
                <span className="text-[11px] font-bold text-[#754806]">
                  Reward: +{activeLevel.xpReward} XP &bull; +{activeLevel.coinReward} Coins
                </span>
              </div>

              {/* Tappable SQL Token Palette */}
              <div>
                <div className="text-[11px] font-bold text-[#5f6f64] mb-1.5">
                  Tap tokens below or type directly in the query box:
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {activeLevel.clausePalette.map((tok) => (
                    <button
                      key={tok}
                      type="button"
                      onClick={() => appendToken(tok)}
                      className="px-2.5 py-1 rounded-lg border-2 border-[#082f49] bg-[#0c4a6e] hover:bg-[#0369a1] text-[#fbf5e6] font-mono text-xs font-bold"
                    >
                      + {tok}
                    </button>
                  ))}
                </div>
              </div>

              {/* Editable SQL Input */}
              <div className="space-y-1.5">
                <textarea
                  rows={2}
                  aria-label="SQL Query Editor"
                  value={sqlText}
                  onChange={(e) => {
                    setResultPreview(null);
                    setSqlText(e.target.value);
                  }}
                  className="cv-code-scroll w-full p-3 text-xs sm:text-sm text-[#fef08a] focus:outline-none focus:ring-2 focus:ring-[#eab308]"
                  placeholder="SELECT * FROM citizens"
                />
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    cvSound.playTap();
                    setResultPreview(null);
                    setSqlText(activeLevel.starterTokens.join(" "));
                  }}
                  className="cv-btn-secondary px-3.5 py-2.5 text-xs flex items-center gap-1.5"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Reset
                </button>
                <button
                  type="button"
                  onClick={handleRunQuery}
                  disabled={!sqlText.trim()}
                  className="cv-btn-primary flex-1 py-2.5 px-4 text-sm flex items-center justify-center gap-2"
                >
                  <Play className="h-4 w-4 fill-current" />
                  <span>Execute SQL Query</span>
                </button>
              </div>
            </div>

            {/* Actual Live Query Output */}
            {resultPreview && (
              <div className="cv-parchment-panel p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-extrabold uppercase text-[#123524]">
                    Query Output ({resultPreview.rows.length} row(s))
                  </h3>
                </div>

                {resultPreview.error && (
                  <div className="p-3 rounded-lg bg-[#ffedd5] border-2 border-[#c2410c] text-xs font-semibold text-[#9a3412]">
                    {resultPreview.error}
                  </div>
                )}

                {resultPreview.cols.length > 0 && (
                  <div className="overflow-x-auto rounded-lg border border-[#2b4d37]">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead className="bg-[#123524] text-[#fbf5e6]">
                        <tr>
                          {resultPreview.cols.map((c) => (
                            <th key={c} className="px-2.5 py-1.5 font-mono font-bold whitespace-nowrap">
                              {c}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="bg-[#fbf5e6] divide-y divide-[#cbb890]">
                        {resultPreview.rows.length === 0 ? (
                          <tr>
                            <td colSpan={resultPreview.cols.length} className="px-3 py-2 text-center text-[#5f6f64]">
                              0 rows matched filter.
                            </td>
                          </tr>
                        ) : (
                          resultPreview.rows.map((r, rIdx) => (
                            <tr key={rIdx}>
                              {resultPreview.cols.map((c) => (
                                <td key={c} className="px-2.5 py-1.5 font-mono text-[#1b2e22] whitespace-nowrap">
                                  {String(r[c] ?? "")}
                                </td>
                              ))}
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <PauseModal
        open={pauseOpen}
        soundEnabled={soundEnabled}
        onToggleSound={toggleSound}
        onResume={() => setPauseOpen(false)}
        onRestart={() => {
          setSqlText(activeLevel.starterTokens.join(" "));
          setResultPreview(null);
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
        hasNextLevel={activeLevel.missionId < 50}
        onContinue={() => {
          setCompletionInfo((prev) => ({ ...prev, open: false }));
          if (activeLevel.missionId < 50) {
            navigate(getMissionRoute(activeLevel.missionId + 1));
          } else {
            navigate("/codeverse/profile");
          }
        }}
        onBackToMap={() => navigate("/codeverse/map")}
      />
    </CodeVerseShell>
  );
}
