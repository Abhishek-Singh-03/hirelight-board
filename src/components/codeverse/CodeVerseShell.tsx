import { ReactNode } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useCodeVerse } from "@/lib/codeverse/useCodeVerse";
import { useAuth } from "@/context/AuthContext";
import { getMissionRoute } from "@/lib/codeverse/chapterGamesCatalog";
import { CharacterAvatarSvg } from "./CharacterAvatarSvg";
import {
  Compass,
  Map as MapIcon,
  Database,
  Award,
  Volume2,
  VolumeX,
  Pause,
  Coins,
  LogOut,
  LogIn,
  Trees,
  Briefcase,
} from "lucide-react";

interface CodeVerseShellProps {
  children: ReactNode;
  onPauseClick?: () => void;
}

export function CodeVerseShell({ children, onPauseClick }: CodeVerseShellProps) {
  const { data, isGuestMode, soundEnabled, toggleSound } = useCodeVerse();
  const { logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const profile = data?.profile;
  const xpIntoLevel = (profile?.xp ?? 0) % 100;
  const completedIds = new Set((data?.completedMissions || []).map((m) => m.missionId));
  let nextSqlMission = 26;
  for (let id = 26; id <= 50; id++) {
    if (!completedIds.has(id)) {
      nextSqlMission = id;
      break;
    }
    if (id === 50) nextSqlMission = 50;
  }

  const isForestRoute =
    location.pathname.startsWith("/codeverse/play") ||
    ["/codeverse/oracle", "/codeverse/debug", "/codeverse/builder", "/codeverse/scrolls", "/codeverse/maze"].some(
      (p) => location.pathname.startsWith(p)
    );
  const isSqlRoute =
    location.pathname.startsWith("/codeverse/sql-play") ||
    location.pathname.startsWith("/codeverse/sql");

  const navItems = [
    { path: "/codeverse/hub", label: "Hub", icon: Compass, active: location.pathname.startsWith("/codeverse/hub") },
    { path: "/codeverse/map", label: "World Map", icon: MapIcon, active: location.pathname.startsWith("/codeverse/map") },
    { path: "/codeverse/play", label: "Forest", icon: Trees, active: isForestRoute },
    { path: getMissionRoute(nextSqlMission), label: "SQL City", icon: Database, active: isSqlRoute },
    { path: "/codeverse/profile", label: "Rewards & Profile", icon: Award, active: location.pathname.startsWith("/codeverse/profile") },
  ];

  return (
    <div className="codeverse-root flex flex-col min-h-screen pb-20 md:pb-6">
      {/* Compact Game Top HUD */}
      <header className="sticky top-0 z-40 bg-[#123524] text-[#fbf5e6] border-b-[3px] border-[#0b2015] shadow-md">
        <div className="max-w-6xl mx-auto px-3 sm:px-5 h-16 flex items-center justify-between gap-2">
          {/* Player Avatar + Name + Level */}
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => navigate("/codeverse/hub")}
              className="flex items-center gap-2 min-w-0 text-left group"
            >
              <div className="h-11 w-11 rounded-xl bg-[#fbf5e6] border-2 border-[#eab308] overflow-hidden flex items-center justify-center shrink-0">
                <CharacterAvatarSvg
                  baseStyle={profile?.baseStyle || "forest-scout"}
                  hairStyle={profile?.hairStyle || "spiky-chestnut"}
                  outfitStyle={profile?.outfitStyle || "emerald-tunic"}
                  accessoryStyle={profile?.accessoryStyle || "none"}
                  size={42}
                />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-sm sm:text-base truncate max-w-[90px] sm:max-w-[150px]">
                    {profile?.characterName || "Ranger"}
                  </span>
                  <span className="text-[11px] font-extrabold px-1.5 py-0.5 rounded bg-[#eab308] text-[#123524] shrink-0">
                    Lv.{profile?.level ?? 1}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 mt-1">
                  <div className="w-16 sm:w-24 h-2 bg-[#0b2015] rounded-full overflow-hidden border border-[#2c7a4b]">
                    <div
                      className="h-full bg-[#38bdf8] transition-all duration-300"
                      style={{ width: `${xpIntoLevel}%` }}
                    />
                  </div>
                  <span className="text-[10px] text-[#cbb890] font-semibold">
                    {profile?.xp ?? 0} XP
                  </span>
                </div>
              </div>
            </button>
          </div>

          {/* Desktop Navigation Pills */}
          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => navigate(item.path)}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold border-2 transition-colors ${
                    item.active
                      ? "bg-[#eab308] text-[#123524] border-[#754806]"
                      : "bg-[#1f5e3b] text-[#fbf5e6] border-[#0e281a] hover:bg-[#2c7a4b]"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right HUD Controls: Coins, Sound, GoJobWise, Pause, Optional Login/Logout */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => navigate("/")}
              title="Back to GoJobWise"
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#0e281a] hover:bg-[#1f5e3b] border border-[#2c7a4b] text-[#fbf5e6] text-xs font-bold"
            >
              <Briefcase className="h-3.5 w-3.5 text-[#38bdf8]" />
              <span className="hidden sm:inline">GoJobWise</span>
            </button>

            <div
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#0e281a] border border-[#eab308]/50 text-[#facc15] text-xs font-extrabold"
              title="Gold Coins"
            >
              <Coins className="h-3.5 w-3.5 shrink-0" />
              <span>{profile?.coins ?? 0}</span>
            </div>

            <button
              type="button"
              onClick={toggleSound}
              aria-label={soundEnabled ? "Mute Sound" : "Enable Sound"}
              className="p-2 rounded-lg bg-[#1f5e3b] hover:bg-[#2c7a4b] border border-[#0e281a] text-[#fbf5e6]"
            >
              {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4 text-[#cbb890]" />}
            </button>

            {onPauseClick && (
              <button
                type="button"
                onClick={onPauseClick}
                aria-label="Pause Menu"
                className="p-2 rounded-lg bg-[#e69d14] hover:bg-[#f3ae25] border border-[#754806] text-[#123524]"
              >
                <Pause className="h-4 w-4" />
              </button>
            )}

            {isGuestMode ? (
              <button
                type="button"
                onClick={() => navigate("/codeverse/auth?mode=login")}
                title="Optional Sign In to sync progress"
                className="hidden sm:flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#1f5e3b] hover:bg-[#2c7a4b] border border-[#0e281a] text-[#fbf5e6] text-xs font-bold"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>Sign In</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  logout();
                  navigate("/codeverse");
                }}
                aria-label="Log out"
                title="Log out"
                className="hidden sm:flex p-2 rounded-lg bg-[#1f5e3b] hover:bg-[#7f1d1d] border border-[#0e281a] text-[#fbf5e6]"
              >
                <LogOut className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-3 sm:px-5 py-5">
        {children}
      </main>

      {/* Mobile Bottom RPG Navigation Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#123524] border-t-[3px] border-[#0b2015] px-1 py-1.5 grid grid-cols-5 gap-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.label}
              type="button"
              onClick={() => navigate(item.path)}
              className={`flex flex-col items-center justify-center py-1 rounded-lg text-[10px] font-bold transition-colors ${
                item.active ? "bg-[#eab308] text-[#123524]" : "text-[#fbf5e6]/85 hover:bg-[#1f5e3b]"
              }`}
            >
              <Icon className="h-4 w-4 mb-0.5" />
              <span className="truncate max-w-full px-0.5">
                {item.label === "Rewards & Profile" ? "Profile" : item.label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
