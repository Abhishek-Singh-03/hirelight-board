import { useNavigate } from "react-router-dom";
import { useCodeVerse } from "@/lib/codeverse/useCodeVerse";
import { CodeVerseShell } from "@/components/codeverse/CodeVerseShell";
import { CharacterAvatarSvg } from "@/components/codeverse/CharacterAvatarSvg";
import { LOGIC_MAZE_LEVELS } from "@/lib/codeverse/mazeLevels";
import {
  ALL_CHAPTER_MISSIONS_OVERVIEW,
  OUTPUT_ORACLE_LEVELS,
  DEBUG_MACHINE_LEVELS,
  CODE_BUILDER_LEVELS,
  MISSING_CODE_LEVELS,
  getMissionRoute,
} from "@/lib/codeverse/chapterGamesCatalog";
import { ACHIEVEMENTS_CATALOG, PYTHON_FOREST_CHAPTERS, SQL_CITY_CHAPTERS } from "@/lib/codeverse/worldCatalog";
import { SQL_CITY_LEVELS } from "@/lib/codeverse/sqlCityCatalog";
import { BaseEducationalMission } from "@/lib/codeverse/types";
import { Play, Map as MapIcon, Flame, Trophy, Trees, Gamepad2, Database } from "lucide-react";

const ALL_LEVEL_LIST: BaseEducationalMission[] = [
  ...OUTPUT_ORACLE_LEVELS,
  ...DEBUG_MACHINE_LEVELS,
  ...CODE_BUILDER_LEVELS,
  ...MISSING_CODE_LEVELS,
  ...LOGIC_MAZE_LEVELS,
];

export default function CodeVerseHub() {
  const { data, loading } = useCodeVerse();
  const navigate = useNavigate();

  const profile = data?.profile;
  const completedIds = new Set((data?.completedMissions || []).map((m) => m.missionId));

  // Start cleanly at Level 1 and progress straight through Level 25
  const nextMission =
    ALL_LEVEL_LIST.find((lvl) => !completedIds.has(lvl.missionId)) ||
    ALL_LEVEL_LIST[ALL_LEVEL_LIST.length - 1];

  const unlockedAchievements = (data?.achievements || [])
    .map((id) => ACHIEVEMENTS_CATALOG.find((a) => a.id === id))
    .filter(Boolean);

  return (
    <CodeVerseShell>
      <div className="space-y-6">
        {/* Village Welcome Banner with Live Hero */}
        <section className="relative overflow-hidden rounded-2xl border-[3px] border-[#1f5e3b] bg-gradient-to-b from-[#bce4ec] via-[#dff4ea] to-[#3b8253] p-5 sm:p-7 shadow-[0_6px_0_#123524]">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-8 space-y-3">
              <span className="inline-block px-2.5 py-1 rounded-md bg-[#123524] text-[#eab308] text-xs font-extrabold uppercase tracking-wider">
                Python Forest &bull; {completedIds.size} / {ALL_LEVEL_LIST.length} Missions Cleared
              </span>

              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#123524]">
                Welcome back, {profile?.characterName || "Ranger"}!
              </h1>

              <p className="text-xs sm:text-sm text-[#1b2e22] font-medium max-w-xl">
                Continue your journey from <strong>Level {nextMission.levelNumber}</strong> or roam{" "}
                <strong>Python Forest Village</strong> to visit all 5 coding realms!
              </p>

              <div className="flex flex-wrap gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => navigate(getMissionRoute(nextMission.missionId))}
                  className="cv-btn-primary px-5 py-2.5 text-sm flex items-center gap-2"
                >
                  <Play className="h-4 w-4 fill-current" />
                  <span>
                    Continue Adventure (Level {nextMission.levelNumber})
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => navigate("/codeverse/play")}
                  className="cv-btn-forest px-4 py-2.5 text-sm flex items-center gap-2"
                >
                  <Trees className="h-4 w-4" />
                  <span>Explore Python Forest</span>
                </button>

                <button
                  type="button"
                  onClick={() => navigate("/codeverse/sql/26")}
                  className="cv-btn-secondary px-4 py-2.5 text-sm flex items-center gap-2"
                >
                  <Database className="h-4 w-4 text-[#0369a1]" />
                  <span>Enter SQL City</span>
                </button>

                <button
                  type="button"
                  onClick={() => navigate("/codeverse/map")}
                  className="cv-btn-secondary px-4 py-2.5 text-sm flex items-center gap-2"
                >
                  <MapIcon className="h-4 w-4" />
                  <span>World Map</span>
                </button>
              </div>
            </div>

            <div className="md:col-span-4 flex flex-col items-center justify-center">
              <div className="p-3 rounded-2xl bg-[#fbf5e6]/80 border-2 border-[#2b4d37]">
                <CharacterAvatarSvg
                  baseStyle={profile?.baseStyle || "forest-scout"}
                  hairStyle={profile?.hairStyle || "spiky-chestnut"}
                  outfitStyle={profile?.outfitStyle || "emerald-tunic"}
                  accessoryStyle={profile?.accessoryStyle || "none"}
                  size={128}
                />
              </div>
              <button
                type="button"
                onClick={() => navigate("/codeverse/create-character")}
                className="mt-2 text-xs font-extrabold text-[#fbf5e6] underline drop-shadow"
              >
                Edit Hero Look
              </button>
            </div>
          </div>
        </section>

        {/* Active Adventure Cards */}
        {loading && !data ? (
          <div className="cv-parchment-panel p-6 text-center text-sm font-semibold text-[#5f6f64]">
            Loading your Python Forest save data...
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {/* Current Chapter & Mission */}
              <div className="cv-parchment-panel p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold uppercase text-[#1f5e3b]">Current Mission</span>
                  <Gamepad2 className="h-4 w-4 text-[#1f5e3b]" />
                </div>
                <h2 className="text-lg font-extrabold text-[#123524]">
                  Level {nextMission.levelNumber}: {nextMission.title}
                </h2>
                <p className="text-xs text-[#4a5d4f] leading-relaxed">{nextMission.objective}</p>
                <div className="pt-1 flex items-center justify-between text-xs font-bold text-[#754806]">
                  <span>Reward: +{nextMission.xpReward} XP &bull; +{nextMission.coinReward} Coins</span>
                  <button
                    type="button"
                    onClick={() => navigate(getMissionRoute(nextMission.missionId))}
                    className="text-[#1f5e3b] underline"
                  >
                    Play &rarr;
                  </button>
                </div>
              </div>

              {/* Daily Streak Challenge */}
              <div className="cv-parchment-panel p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold uppercase text-[#d95d24]">Daily Challenge</span>
                  <Flame className="h-4 w-4 text-[#d95d24]" />
                </div>
                <h2 className="text-lg font-extrabold text-[#123524]">
                  {profile?.streakDays ?? 1}-Day Learning Streak
                </h2>
                <p className="text-xs text-[#4a5d4f] leading-relaxed">
                  Complete any mission across Python Forest today to grow your coding streak!
                </p>
                <div className="text-xs font-bold text-[#1f5e3b]">
                  Completed Total: {completedIds.size} / 25 mission(s)
                </div>
              </div>

              {/* Achievement Preview */}
              <div className="cv-parchment-panel p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold uppercase text-[#b47b05]">Achievements</span>
                  <Trophy className="h-4 w-4 text-[#b47b05]" />
                </div>
                <h2 className="text-lg font-extrabold text-[#123524]">
                  {unlockedAchievements.length} / {ACHIEVEMENTS_CATALOG.length} Unlocked
                </h2>
                {unlockedAchievements.length > 0 ? (
                  <ul className="space-y-1 text-xs text-[#4a5d4f]">
                    {unlockedAchievements.slice(0, 2).map((a) => (
                      <li key={a!.id} className="font-bold text-[#1b2e22]">
                        &bull; {a!.title}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-[#4a5d4f]">
                    Finish Level 1 in Output Oracle to unlock <strong>First Adventure</strong>!
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => navigate("/codeverse/profile")}
                  className="text-xs font-bold text-[#1f5e3b] underline"
                >
                  View All Rewards &amp; Badges &rarr;
                </button>
              </div>
            </div>

            {/* Quick-Jump All 5 Games Strip */}
            <section className="cv-parchment-panel p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base sm:text-lg font-extrabold text-[#123524]">
                  All 5 Chapters in Python Forest ({ALL_CHAPTER_MISSIONS_OVERVIEW.length + 5} Levels)
                </h2>
                <button
                  type="button"
                  onClick={() => navigate("/codeverse/map")}
                  className="text-xs font-bold text-[#1f5e3b] underline"
                >
                  Open Full World Map &rarr;
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                {PYTHON_FOREST_CHAPTERS.map((ch) => {
                  const startId = (ch.id - 1) * 5 + 1;
                  const chLevels = [startId, startId + 1, startId + 2, startId + 3, startId + 4];
                  const doneCount = chLevels.filter((id) => completedIds.has(id)).length;
                  const nextInChapter = chLevels.find((id) => !completedIds.has(id)) || startId;

                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => navigate(getMissionRoute(nextInChapter))}
                      className="p-3.5 rounded-xl border-2 border-[#2b4d37] bg-[#f3e8cf] hover:bg-[#ebdcb9] text-left flex flex-col justify-between gap-2 transition-transform active:translate-y-0.5"
                    >
                      <div>
                        <span className="text-[10px] font-extrabold uppercase text-[#1f5e3b]">
                          Ch. {ch.id} &bull; {ch.levelsRange}
                        </span>
                        <div className="font-extrabold text-sm text-[#123524]">{ch.gameName}</div>
                        <div className="text-[11px] text-[#4a5d4f] mt-0.5">{ch.theme}</div>
                      </div>
                      <div className="flex items-center justify-between text-[11px] font-extrabold text-[#754806]">
                        <span>{doneCount}/5 Done</span>
                        <span className="text-[#1f5e3b]">Play &rarr;</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Quick-Jump SQL City Realm */}
            <section className="cv-parchment-panel p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base sm:text-lg font-extrabold text-[#0c4a6e]">
                    SQL City &mdash; Citadel of Queries &amp; Tables ({SQL_CITY_LEVELS.length} Levels)
                  </h2>
                  <p className="text-xs text-[#4a5d4f]">
                    Roam the Citadel Plaza or run live SELECT, WHERE, ORDER BY, GROUP BY &amp; INNER JOIN queries!
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate("/codeverse/sql-play")}
                  className="cv-btn-secondary px-3.5 py-1.5 text-xs"
                >
                  Walk SQL City Plaza &rarr;
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                {SQL_CITY_CHAPTERS.map((ch) => {
                  const chLevels = SQL_CITY_LEVELS.filter((l) => l.chapterId === ch.id);
                  const doneCount = chLevels.filter((l) => completedIds.has(l.missionId)).length;
                  const nextInChapter =
                    chLevels.find((l) => !completedIds.has(l.missionId))?.missionId || chLevels[0].missionId;

                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => navigate(getMissionRoute(nextInChapter))}
                      className="p-3.5 rounded-xl border-2 border-[#0c4a6e] bg-[#e0f2fe] hover:bg-[#bae6fd] text-left flex flex-col justify-between gap-2 transition-transform active:translate-y-0.5"
                    >
                      <div>
                        <span className="text-[10px] font-extrabold uppercase text-[#0369a1]">
                          Ch. {ch.id - 5} &bull; {ch.levelsRange}
                        </span>
                        <div className="font-extrabold text-sm text-[#0c4a6e]">{ch.gameName}</div>
                        <div className="text-[11px] text-[#334155] mt-0.5">{ch.theme}</div>
                      </div>
                      <div className="flex items-center justify-between text-[11px] font-extrabold text-[#754806]">
                        <span>{doneCount}/5 Done</span>
                        <span className="text-[#0c4a6e]">Query &rarr;</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          </>
        )}
      </div>
    </CodeVerseShell>
  );
}
