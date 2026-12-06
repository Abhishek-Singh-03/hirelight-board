import { useNavigate } from "react-router-dom";
import { useCodeVerse } from "@/lib/codeverse/useCodeVerse";
import { CodeVerseShell } from "@/components/codeverse/CodeVerseShell";
import {
  PYTHON_FOREST_CHAPTERS,
  SQL_CITY_CHAPTERS,
  FUTURE_WORLDS,
} from "@/lib/codeverse/worldCatalog";
import {
  OUTPUT_ORACLE_LEVELS,
  DEBUG_MACHINE_LEVELS,
  CODE_BUILDER_LEVELS,
  MISSING_CODE_LEVELS,
  getMissionRoute,
} from "@/lib/codeverse/chapterGamesCatalog";
import { LOGIC_MAZE_LEVELS } from "@/lib/codeverse/mazeLevels";
import { SQL_CITY_LEVELS } from "@/lib/codeverse/sqlCityCatalog";
import { BaseEducationalMission } from "@/lib/codeverse/types";
import { Lock, CheckCircle2, Play, MapPin, Shield, Database } from "lucide-react";

const CHAPTER_LEVELS_MAP: Record<number, BaseEducationalMission[]> = {
  1: OUTPUT_ORACLE_LEVELS,
  2: DEBUG_MACHINE_LEVELS,
  3: CODE_BUILDER_LEVELS,
  4: MISSING_CODE_LEVELS,
  5: LOGIC_MAZE_LEVELS,
  6: SQL_CITY_LEVELS.filter((l) => l.chapterId === 6),
  7: SQL_CITY_LEVELS.filter((l) => l.chapterId === 7),
  8: SQL_CITY_LEVELS.filter((l) => l.chapterId === 8),
  9: SQL_CITY_LEVELS.filter((l) => l.chapterId === 9),
  10: SQL_CITY_LEVELS.filter((l) => l.chapterId === 10),
};

export default function CodeVerseWorldMap() {
  const { data } = useCodeVerse();
  const navigate = useNavigate();

  const completedSet = new Set((data?.completedMissions || []).map((m) => m.missionId));
  const totalCleared = Math.min(50, completedSet.size);
  const totalProgressPct = Math.round((totalCleared / 50) * 100);

  const isLevelUnlocked = (missionId: number) => {
    if ((missionId - 1) % 5 === 0) return true;
    return completedSet.has(missionId - 1);
  };

  return (
    <CodeVerseShell>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#123524]">Fantasy World Map</h1>
            <p className="text-xs sm:text-sm text-[#4a5d4f]">
              Explore <strong>Python Forest</strong> and <strong>SQL City</strong> (50 playable levels). Future continents await beyond the mountains.
            </p>
          </div>
          <div className="cv-parchment-panel px-4 py-2 text-xs font-extrabold text-[#1f5e3b] shrink-0">
            CodeVerse Mastery: {totalCleared} / 50 ({totalProgressPct}%)
          </div>
        </div>

        {/* Illustrated Fantasy Map Container */}
        <div className="relative rounded-2xl border-[3px] border-[#244731] bg-[#bce4ec] p-4 sm:p-6 shadow-[0_6px_0_#142c1d] overflow-hidden space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* Unlocked Region 1: Python Forest */}
            <div className="lg:col-span-8 rounded-xl border-[3px] border-[#1f5e3b] bg-[#dff4ea] p-4 sm:p-5 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-[#1f5e3b]" />
                  <h2 className="text-xl font-extrabold text-[#123524]">Python Forest (Unlocked)</h2>
                </div>
                <button
                  type="button"
                  onClick={() => navigate("/codeverse/play")}
                  className="cv-btn-forest px-3.5 py-1.5 text-xs"
                >
                  Walk in Village &rarr;
                </button>
              </div>

              <div className="space-y-3">
                {PYTHON_FOREST_CHAPTERS.map((ch) => {
                  const chLevels = CHAPTER_LEVELS_MAP[ch.id] || [];
                  const chCleared = chLevels.filter((lvl) => completedSet.has(lvl.missionId)).length;

                  return (
                    <div
                      key={ch.id}
                      className="rounded-xl border-2 p-3.5 bg-[#fbf5e6] border-[#1f5e3b] shadow-[0_4px_0_#1f5e3b]"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="text-[11px] font-extrabold uppercase text-[#1f5e3b]">
                            Chapter {ch.id} &bull; {ch.levelsRange} &bull; {ch.theme}
                          </span>
                          <h3 className="text-base font-extrabold text-[#123524]">
                            {ch.title} &mdash; {ch.gameName}
                          </h3>
                        </div>

                        <span className="px-2.5 py-0.5 rounded-full bg-[#1f5e3b] text-[#fbf5e6] text-[11px] font-bold">
                          {chCleared}/5 Cleared
                        </span>
                      </div>

                      <div className="mt-3 pt-3 border-t border-[#cbb890] grid grid-cols-1 sm:grid-cols-5 gap-2">
                        {chLevels.map((lvl) => {
                          const completed = completedSet.has(lvl.missionId);
                          const unlocked = isLevelUnlocked(lvl.missionId);
                          return (
                            <button
                              key={lvl.missionId}
                              type="button"
                              disabled={!unlocked}
                              onClick={() => navigate(getMissionRoute(lvl.missionId))}
                              className={`p-2.5 rounded-lg border-2 text-left transition-transform active:translate-y-0.5 ${
                                completed
                                  ? "bg-[#ecfdf5] border-[#1f5e3b] text-[#123524]"
                                  : unlocked
                                    ? "bg-[#fef3c7] border-[#b47b05] text-[#1b2e22] hover:bg-[#fde68a]"
                                    : "bg-[#e2d1ab]/60 border-[#8c754d]/50 text-[#5f6f64] cursor-not-allowed"
                              }`}
                            >
                              <div className="flex items-center justify-between text-[10px] font-extrabold mb-1">
                                <span>Lv.{lvl.levelNumber}</span>
                                {completed ? (
                                  <CheckCircle2 className="h-3.5 w-3.5 text-[#1f5e3b]" />
                                ) : unlocked ? (
                                  lvl.isBoss ? (
                                    <Shield className="h-3.5 w-3.5 text-[#c2410c]" />
                                  ) : (
                                    <Play className="h-3 w-3 text-[#b47b05]" />
                                  )
                                ) : (
                                  <Lock className="h-3 w-3" />
                                )}
                              </div>
                              <div className="text-xs font-bold leading-tight truncate">{lvl.title}</div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Locked Future Regions Sidebar */}
            <div className="lg:col-span-4 flex flex-col justify-between gap-3">
              <div className="cv-parchment-panel p-4 space-y-3 flex-1">
                <h2 className="text-base font-extrabold text-[#123524]">Locked Continents</h2>
                <p className="text-xs text-[#4a5d4f]">
                  SQL City has unlocked! Three remaining programming realms arrive in future expansions:
                </p>

                <div className="space-y-2.5 pt-1">
                  {FUTURE_WORLDS.map((world) => (
                    <div
                      key={world.id}
                      className="p-3 rounded-xl bg-[#e2d1ab]/75 border-2 border-[#8c754d] flex items-center justify-between gap-2 opacity-85"
                    >
                      <div>
                        <div className="font-extrabold text-sm text-[#1b2e22]">{world.name}</div>
                        <div className="text-[11px] text-[#5f6f64]">{world.tagline}</div>
                      </div>
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#5f6f64]/20 text-[#425449] text-[10px] font-bold shrink-0">
                        <Lock className="h-3 w-3" /> Locked
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Unlocked Region 2: SQL City — Citadel of Queries & Tables */}
          <div className="rounded-xl border-[3px] border-[#0c4a6e] bg-[#e0f2fe] p-4 sm:p-5 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Database className="h-5 w-5 text-[#0c4a6e]" />
                <h2 className="text-xl font-extrabold text-[#0c4a6e]">
                  SQL City &mdash; Citadel of Queries &amp; Tables (Unlocked)
                </h2>
              </div>
              <button
                type="button"
                onClick={() => navigate("/codeverse/sql-play")}
                className="cv-btn-primary px-3.5 py-1.5 text-xs"
              >
                Walk SQL City Plaza &rarr;
              </button>
            </div>

            <div className="space-y-3">
              {SQL_CITY_CHAPTERS.map((ch) => {
                const chLevels = CHAPTER_LEVELS_MAP[ch.id] || [];
                const chCleared = chLevels.filter((lvl) => completedSet.has(lvl.missionId)).length;

                return (
                  <div
                    key={ch.id}
                    className="rounded-xl border-2 p-3.5 bg-[#fbf5e6] border-[#0c4a6e] shadow-[0_4px_0_#0c4a6e]"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="text-[11px] font-extrabold uppercase text-[#0369a1]">
                          SQL Chapter {ch.id - 5} &bull; {ch.levelsRange} &bull; {ch.theme}
                        </span>
                        <h3 className="text-base font-extrabold text-[#0c4a6e]">
                          {ch.title} &mdash; {ch.gameName}
                        </h3>
                      </div>

                      <span className="px-2.5 py-0.5 rounded-full bg-[#0c4a6e] text-[#fbf5e6] text-[11px] font-bold">
                        {chCleared}/5 Cleared
                      </span>
                    </div>

                    <div className="mt-3 pt-3 border-t border-[#cbb890] grid grid-cols-1 sm:grid-cols-5 gap-2">
                      {chLevels.map((lvl) => {
                        const completed = completedSet.has(lvl.missionId);
                        const unlocked = isLevelUnlocked(lvl.missionId);
                        return (
                          <button
                            key={lvl.missionId}
                            type="button"
                            disabled={!unlocked}
                            onClick={() => navigate(getMissionRoute(lvl.missionId))}
                            className={`p-2.5 rounded-lg border-2 text-left transition-transform active:translate-y-0.5 ${
                              completed
                                ? "bg-[#ecfdf5] border-[#1f5e3b] text-[#123524]"
                                : unlocked
                                  ? "bg-[#e0f2fe] border-[#0369a1] text-[#0c4a6e] hover:bg-[#bae6fd]"
                                  : "bg-[#e2d1ab]/60 border-[#8c754d]/50 text-[#5f6f64] cursor-not-allowed"
                            }`}
                          >
                            <div className="flex items-center justify-between text-[10px] font-extrabold mb-1">
                              <span>Lv.{lvl.levelNumber}</span>
                              {completed ? (
                                <CheckCircle2 className="h-3.5 w-3.5 text-[#1f5e3b]" />
                              ) : unlocked ? (
                                lvl.isBoss ? (
                                  <Shield className="h-3.5 w-3.5 text-[#c2410c]" />
                                ) : (
                                  <Play className="h-3 w-3 text-[#0369a1]" />
                                )
                              ) : (
                                <Lock className="h-3 w-3" />
                              )}
                            </div>
                            <div className="text-xs font-bold leading-tight truncate">{lvl.title}</div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </CodeVerseShell>
  );
}
