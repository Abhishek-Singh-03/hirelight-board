import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { ForestHeroIllustration } from "@/components/codeverse/ForestHeroIllustration";
import { ElderOakPortrait, PipPortrait, BytePortrait } from "@/components/codeverse/NpcPortraitsSvg";
import { PYTHON_FOREST_CHAPTERS, SQL_CITY_CHAPTERS, FUTURE_WORLDS } from "@/lib/codeverse/worldCatalog";
import { getMissionRoute } from "@/lib/codeverse/chapterGamesCatalog";
import { Compass, Lock, Shield, Sparkles, Coins, Trophy, Play, MapPin, Briefcase } from "lucide-react";

export default function CodeVerseLanding() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const handleStart = () => {
    navigate("/codeverse/hub");
  };

  return (
    <div className="codeverse-root min-h-screen flex flex-col">
      {/* Top Navbar */}
      <header className="bg-[#123524] text-[#fbf5e6] border-b-[3px] border-[#0b2015]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-lg bg-[#eab308] border-2 border-[#754806] flex items-center justify-center text-[#123524]">
              <Compass className="h-5 w-5" />
            </div>
            <div>
              <span className="font-extrabold text-lg tracking-tight block leading-none">CodeVerse</span>
              <span className="text-[10px] text-[#cbb890] uppercase tracking-wider font-semibold">Python Forest Edition</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => navigate("/")}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1f5e3b] hover:bg-[#2c7a4b] border border-[#2c7a4b] text-[#fbf5e6] text-xs font-bold"
            >
              <Briefcase className="h-3.5 w-3.5 text-[#38bdf8]" />
              <span className="hidden sm:inline">GoJobWise</span>
            </button>
            <button type="button" onClick={() => navigate("/codeverse/hub")} className="cv-btn-primary px-3.5 sm:px-4 py-1.5 text-xs sm:text-sm">
              Enter Game Hub
            </button>
            {!isAuthenticated && (
              <button
                type="button"
                onClick={() => navigate("/codeverse/auth?mode=login")}
                className="cv-btn-secondary hidden sm:inline-flex px-3 py-1.5 text-xs sm:text-sm"
              >
                Login
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-6xl mx-auto w-full px-4 sm:px-6 py-8 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1f5e3b] text-[#fbf5e6] text-xs font-bold border border-[#0e2f1d]">
              <Shield className="h-3.5 w-3.5 text-[#eab308]" />
              2D Educational Adventure RPG • Zero AI Keys
            </span>

            <h1 className="text-3xl sm:text-5xl font-extrabold text-[#123524] leading-tight">
              Your Coding Adventure Starts Here.
            </h1>

            <p className="text-sm sm:text-base text-[#3b4f41] leading-relaxed">
              Step into <strong>Python Forest</strong>, explore ancient workshops and stone mazes with your custom hero, solve interactive coding challenges, and earn XP, coins, and achievements along the trail.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <button type="button" onClick={handleStart} className="cv-btn-primary px-6 py-3 text-sm sm:text-base flex items-center justify-center gap-2">
                <Play className="h-4 w-4 fill-current" />
                <span>Start Your Adventure</span>
              </button>
              <a
                href="#world-preview"
                className="cv-btn-secondary px-6 py-3 text-sm sm:text-base flex items-center justify-center gap-2 text-center"
              >
                <MapPin className="h-4 w-4" />
                <span>Explore the World</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-7">
            <ForestHeroIllustration />
          </div>
        </div>
      </section>

      {/* How the Game Works */}
      <section className="bg-[#f3e8cf] border-y-2 border-[#cbb890] py-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-6">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#123524]">How CodeVerse Works</h2>
            <p className="text-sm text-[#4a5d4f] mt-1">Learn Python concepts directly inside real game mechanics — never a plain quiz form.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="cv-parchment-panel p-5 space-y-2">
              <span className="text-xs font-extrabold uppercase text-[#1f5e3b]">Step 1 • Customize</span>
              <h3 className="text-lg font-bold text-[#123524]">Create Your Forest Hero</h3>
              <p className="text-xs sm:text-sm text-[#4a5d4f]">
                Pick your ranger base, hair, tunic, and scholarly gear before entering Python Forest Village.
              </p>
            </div>
            <div className="cv-parchment-panel p-5 space-y-2">
              <span className="text-xs font-extrabold uppercase text-[#b47b05]">Step 2 • Explore &amp; Program</span>
              <h3 className="text-lg font-bold text-[#123524]">Talk to NPCs &amp; Command</h3>
              <p className="text-xs sm:text-sm text-[#4a5d4f]">
                Meet Elder Oak, Pip, and Byte, then solve interactive missions using real Python logic and visual blocks.
              </p>
            </div>
            <div className="cv-parchment-panel p-5 space-y-2">
              <span className="text-xs font-extrabold uppercase text-[#0369a1]">Step 3 • Level Up</span>
              <h3 className="text-lg font-bold text-[#123524]">Earn XP, Coins &amp; Gear</h3>
              <p className="text-xs sm:text-sm text-[#4a5d4f]">
                Every solved mission saves directly to your server profile, unlocking new chapters and cosmetic rewards.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Guides & Python Forest Preview */}
      <section id="world-preview" className="max-w-6xl mx-auto w-full px-4 sm:px-6 py-10 space-y-10">
        {/* Meet Your Forest Guides */}
        <div className="space-y-4">
          <h2 className="text-2xl font-extrabold text-[#123524]">Meet Your Guides in Python Forest</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="cv-parchment-panel p-4 flex items-center gap-3.5">
              <ElderOakPortrait size={60} />
              <div>
                <h3 className="font-bold text-sm text-[#123524]">Elder Oak</h3>
                <p className="text-xs text-[#4a5d4f]">Forest guardian who introduces chapters and ancient trails.</p>
              </div>
            </div>
            <div className="cv-parchment-panel p-4 flex items-center gap-3.5">
              <PipPortrait size={60} />
              <div>
                <h3 className="font-bold text-sm text-[#123524]">Pip</h3>
                <p className="text-xs text-[#4a5d4f]">Cheerful forest companion offering timely hints and encouragement.</p>
              </div>
            </div>
            <div className="cv-parchment-panel p-4 flex items-center gap-3.5">
              <BytePortrait size={60} />
              <div>
                <h3 className="font-bold text-sm text-[#123524]">Byte</h3>
                <p className="text-xs text-[#4a5d4f]">Workshop mechanic who inspects traps, machines, and bugs.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Five Gameplay Experiences */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="text-2xl font-extrabold text-[#123524]">Five Chapters &amp; Gameplay Modes</h2>
              <p className="text-sm text-[#4a5d4f]">
                All 5 Python Forest chapters and 25 levels are playable right now — start at Level 1 or jump into any challenge!
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
            {PYTHON_FOREST_CHAPTERS.map((ch) => {
              const startMissionId = (ch.id - 1) * 5 + 1;
              return (
                <div
                  key={ch.id}
                  className="rounded-xl border-2 p-4 flex flex-col justify-between bg-[#1f5e3b] text-[#fbf5e6] border-[#0e2f1d] shadow-[0_4px_0_#0e2f1d]"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] font-bold">
                      <span>Ch. {ch.id} &bull; {ch.levelsRange}</span>
                      <span className="px-2 py-0.5 rounded bg-[#eab308] text-[#123524]">PLAYABLE</span>
                    </div>
                    <h3 className="font-extrabold text-base">{ch.gameName}</h3>
                    <p className="text-xs leading-relaxed text-[#dff4ea]">
                      {ch.description}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate(getMissionRoute(startMissionId))}
                    className="cv-btn-primary mt-4 py-1.5 px-3 text-xs w-full"
                  >
                    Play {ch.gameName} &rarr;
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Second Playable Realm: SQL City */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="text-2xl font-extrabold text-[#0c4a6e]">
                SQL City &mdash; Citadel of Queries &amp; Tables
              </h2>
              <p className="text-sm text-[#4a5d4f]">
                Run real deterministic SELECT, WHERE, ORDER BY, GROUP BY, and INNER JOIN queries across 25 Citadel levels!
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate("/codeverse/sql/26")}
              className="cv-btn-primary px-4 py-2 text-xs"
            >
              Play SQL City (Lv. 1) &rarr;
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
            {SQL_CITY_CHAPTERS.map((ch) => {
              const startMissionId = 26 + (ch.id - 6) * 5;
              return (
                <div
                  key={ch.id}
                  className="rounded-xl border-2 p-4 flex flex-col justify-between bg-[#0c4a6e] text-[#fbf5e6] border-[#082f49] shadow-[0_4px_0_#082f49]"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] font-bold">
                      <span>Ch. {ch.id - 5} &bull; {ch.levelsRange}</span>
                      <span className="px-2 py-0.5 rounded bg-[#eab308] text-[#123524]">PLAYABLE</span>
                    </div>
                    <h3 className="font-extrabold text-base">{ch.gameName}</h3>
                    <p className="text-xs leading-relaxed text-[#bae6fd]">{ch.description}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate(getMissionRoute(startMissionId))}
                    className="cv-btn-primary mt-4 py-1.5 px-3 text-xs w-full"
                  >
                    Play {ch.gameName} &rarr;
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Progression & Future Worlds */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="cv-parchment-panel p-5 space-y-4">
            <h3 className="text-xl font-extrabold text-[#123524]">Progression &amp; Rewards</h3>
            <p className="text-xs sm:text-sm text-[#4a5d4f]">
              Every solved maze and boss challenge awards curated XP and Gold Coins stored in your account ledger.
            </p>
            <div className="grid grid-cols-3 gap-2.5 text-center">
              <div className="p-3 rounded-lg bg-[#e0f2fe] border border-[#0369a1]">
                <Sparkles className="h-5 w-5 mx-auto text-[#0369a1] mb-1" />
                <div className="font-extrabold text-sm text-[#0c4a6e]">Level Up</div>
                <div className="text-[11px] text-[#0369a1]">Earn XP every level</div>
              </div>
              <div className="p-3 rounded-lg bg-[#fef3c7] border border-[#b47b05]">
                <Coins className="h-5 w-5 mx-auto text-[#b47b05] mb-1" />
                <div className="font-extrabold text-sm text-[#754806]">Gold Coins</div>
                <div className="text-[11px] text-[#b47b05]">Unlock ranger gear</div>
              </div>
              <div className="p-3 rounded-lg bg-[#ecfdf5] border border-[#1f5e3b]">
                <Trophy className="h-5 w-5 mx-auto text-[#1f5e3b] mb-1" />
                <div className="font-extrabold text-sm text-[#123524]">Badges</div>
                <div className="text-[11px] text-[#1f5e3b]">Boss &amp; skill trophies</div>
              </div>
            </div>
          </div>

          <div className="cv-parchment-panel p-5 space-y-4">
            <h3 className="text-xl font-extrabold text-[#123524]">Future Locked Worlds</h3>
            <p className="text-xs sm:text-sm text-[#4a5d4f]">
              Beyond Python Forest &amp; SQL City lie three uncharted programming realms arriving in upcoming releases:
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              {FUTURE_WORLDS.map((world) => (
                <div key={world.id} className="p-3 rounded-lg bg-[#e2d1ab]/60 border border-[#8c754d] flex items-start gap-2">
                  <Lock className="h-4 w-4 text-[#5f6f64] shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold text-xs text-[#1b2e22]">{world.name}</div>
                    <div className="text-[11px] text-[#5f6f64]">{world.tagline}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto bg-[#123524] text-[#cbb890] py-6 border-t-[3px] border-[#0b2015] text-xs">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>CodeVerse &mdash; Interactive Fantasy Programming Adventure</span>
          <div className="flex items-center gap-4">
            <button type="button" onClick={() => navigate("/")} className="hover:text-[#fbf5e6] underline">
              Back to GoJobWise
            </button>
            <span>&bull; Curated Deterministic Engine</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
