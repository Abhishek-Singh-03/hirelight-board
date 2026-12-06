import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCodeVerse } from "@/lib/codeverse/useCodeVerse";
import { CodeVerseShell } from "@/components/codeverse/CodeVerseShell";
import { CharacterAvatarSvg } from "@/components/codeverse/CharacterAvatarSvg";
import { ACHIEVEMENTS_CATALOG, COSMETICS_CATALOG } from "@/lib/codeverse/worldCatalog";
import { CharacterAppearance } from "@/lib/codeverse/types";
import { toast } from "@/hooks/use-toast";
import { cvSound } from "@/lib/codeverse/sound";
import { Coins, Trophy, Flame, Lock, CheckCircle2, Sparkles } from "lucide-react";

export default function CodeVerseProfile() {
  const { data, unlockCosmetic, saveCharacter } = useCodeVerse();
  const navigate = useNavigate();
  const [busyId, setBusyId] = useState<string | null>(null);

  const profile = data?.profile;
  const completedIds = new Set((data?.completedMissions || []).map((m) => m.missionId));
  const unlockedCosmetics = new Set(data?.unlockedCosmetics || []);
  const unlockedAchievements = new Set(data?.achievements || []);

  const xpIntoLevel = (profile?.xp ?? 0) % 100;
  const totalCleared = Math.min(50, completedIds.size);

  const handleBuyOrEquip = async (item: (typeof COSMETICS_CATALOG)[number]) => {
    if (!profile) return;
    setBusyId(item.id);
    try {
      const owned = item.price === 0 || unlockedCosmetics.has(item.id);
      if (!owned) {
        await unlockCosmetic(item.id);
        cvSound.playPickup();
        toast({ title: "Unlocked!", description: `${item.name} added to your wardrobe.` });
      }

      // Equip immediately
      await saveCharacter({
        characterName: profile.characterName,
        baseStyle:
          item.category === "base"
            ? (item.id as CharacterAppearance["baseStyle"])
            : profile.baseStyle,
        hairStyle:
          item.category === "hair"
            ? (item.id as CharacterAppearance["hairStyle"])
            : profile.hairStyle,
        outfitStyle:
          item.category === "outfit"
            ? (item.id as CharacterAppearance["outfitStyle"])
            : profile.outfitStyle,
        accessoryStyle:
          item.category === "accessory"
            ? (item.id as CharacterAppearance["accessoryStyle"])
            : profile.accessoryStyle,
      });
      cvSound.playTap();
      toast({ title: "Equipped", description: `Wearing ${item.name}!` });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Unlock failed.";
      toast({ title: "Cannot unlock", description: msg, variant: "destructive" });
    } finally {
      setBusyId(null);
    }
  };

  const isEquipped = (item: (typeof COSMETICS_CATALOG)[number]) => {
    if (!profile) return false;
    return (
      profile.baseStyle === item.id ||
      profile.hairStyle === item.id ||
      profile.outfitStyle === item.id ||
      profile.accessoryStyle === item.id
    );
  };

  return (
    <CodeVerseShell>
      <div className="space-y-6">
        {/* Player Summary Card */}
        <section className="cv-parchment-panel p-5 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-3 flex flex-col items-center">
            <div className="p-3 rounded-2xl bg-[#dff4ea] border-2 border-[#1f5e3b]">
              <CharacterAvatarSvg
                baseStyle={profile?.baseStyle || "forest-scout"}
                hairStyle={profile?.hairStyle || "spiky-chestnut"}
                outfitStyle={profile?.outfitStyle || "emerald-tunic"}
                accessoryStyle={profile?.accessoryStyle || "none"}
                size={120}
              />
            </div>
            <button
              type="button"
              onClick={() => navigate("/codeverse/create-character")}
              className="mt-2 text-xs font-bold text-[#1f5e3b] underline"
            >
              Customize Hero
            </button>
          </div>

          <div className="md:col-span-9 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h1 className="text-2xl font-extrabold text-[#123524]">{profile?.characterName || "Adventurer"}</h1>
                <p className="text-xs font-bold text-[#5f6f64]">
                  Level {profile?.level ?? 1} Ranger &bull; Python Forest Explorer
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-lg bg-[#fef3c7] border border-[#b47b05] text-xs font-extrabold text-[#754806] flex items-center gap-1">
                  <Coins className="h-4 w-4" /> {profile?.coins ?? 0} Coins
                </span>
                <span className="px-3 py-1 rounded-lg bg-[#ffedd5] border border-[#c2410c] text-xs font-extrabold text-[#9a3412] flex items-center gap-1">
                  <Flame className="h-4 w-4" /> {profile?.streakDays ?? 1}d Streak
                </span>
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs font-bold text-[#1b2e22]">
                <span>Level Progress ({profile?.xp ?? 0} Total XP)</span>
                <span>{xpIntoLevel} / 100 XP</span>
              </div>
              <div className="h-3 rounded-full bg-[#e2d1ab] border border-[#8c754d] overflow-hidden">
                <div className="h-full bg-[#1f5e3b]" style={{ width: `${xpIntoLevel}%` }} />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-center text-xs">
              <div className="p-3 rounded-lg bg-[#f3e8cf] border border-[#cbb890]">
                <div className="text-lg font-extrabold text-[#123524]">{completedIds.size}</div>
                <div className="text-[#5f6f64] font-semibold">Missions Completed</div>
              </div>
              <div className="p-3 rounded-lg bg-[#f3e8cf] border border-[#cbb890]">
                <div className="text-lg font-extrabold text-[#1f5e3b]">{totalCleared} / 50</div>
                <div className="text-[#5f6f64] font-semibold">CodeVerse Progress</div>
              </div>
              <div className="p-3 rounded-lg bg-[#f3e8cf] border border-[#cbb890] col-span-2 sm:col-span-1">
                <div className="text-lg font-extrabold text-[#b47b05]">{unlockedAchievements.size}</div>
                <div className="text-[#5f6f64] font-semibold">Achievements Earned</div>
              </div>
            </div>
          </div>
        </section>

        {/* Cosmetic Rewards Shop */}
        <section className="cv-parchment-panel p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-extrabold text-[#123524] flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-[#b47b05]" /> Cosmetic Wardrobe &amp; Coin Shop
              </h2>
              <p className="text-xs text-[#4a5d4f]">Unlock new ranger styles using coins earned in Python Forest.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {COSMETICS_CATALOG.filter((c) => c.price > 0 || isEquipped(c)).map((item) => {
              const owned = item.price === 0 || unlockedCosmetics.has(item.id);
              const equipped = isEquipped(item);
              const canAfford = (profile?.coins ?? 0) >= item.price;

              return (
                <div key={item.id} className="p-3.5 rounded-xl bg-[#f3e8cf] border-2 border-[#8c754d] flex flex-col justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-extrabold uppercase text-[#5f6f64]">{item.category}</span>
                    <div className="font-extrabold text-sm text-[#123524]">{item.name}</div>
                  </div>
                  <button
                    type="button"
                    disabled={busyId === item.id || (!owned && !canAfford) || equipped}
                    onClick={() => handleBuyOrEquip(item)}
                    className={`py-1.5 px-3 text-xs font-bold rounded-lg flex items-center justify-center gap-1 ${
                      equipped
                        ? "bg-[#1f5e3b] text-[#fbf5e6]"
                        : owned
                          ? "cv-btn-secondary"
                          : "cv-btn-primary"
                    }`}
                  >
                    {equipped ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" /> Equipped
                      </>
                    ) : owned ? (
                      "Equip"
                    ) : (
                      <>
                        {!canAfford && <Lock className="h-3 w-3" />}
                        <span>Unlock ({item.price} Coins)</span>
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* Achievements & Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-8 cv-parchment-panel p-5 space-y-3">
            <h2 className="text-lg font-extrabold text-[#123524] flex items-center gap-2">
              <Trophy className="h-5 w-5 text-[#b47b05]" /> Achievements
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {ACHIEVEMENTS_CATALOG.map((ach) => {
                const earned = unlockedAchievements.has(ach.id);
                return (
                  <div
                    key={ach.id}
                    className={`p-3 rounded-xl border-2 flex items-start gap-2.5 ${
                      earned ? "bg-[#fef9c3] border-[#eab308]" : "bg-[#e2d1ab]/50 border-[#cbb890] opacity-70"
                    }`}
                  >
                    {earned ? (
                      <Trophy className="h-4 w-4 text-[#b47b05] shrink-0 mt-0.5" />
                    ) : (
                      <Lock className="h-4 w-4 text-[#5f6f64] shrink-0 mt-0.5" />
                    )}
                    <div>
                      <div className="font-bold text-xs text-[#123524]">{ach.title}</div>
                      <div className="text-[11px] text-[#4a5d4f]">{ach.description}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-4 cv-parchment-panel p-5 space-y-3">
            <h2 className="text-lg font-extrabold text-[#123524]">Recent Activity</h2>
            {data?.recentActivity && data.recentActivity.length > 0 ? (
              <div className="space-y-2">
                {data.recentActivity.map((act) => (
                  <div key={act.activityDate} className="p-2.5 rounded-lg bg-[#f3e8cf] border border-[#cbb890] flex justify-between text-xs">
                    <span className="font-bold text-[#1b2e22]">{act.activityDate}</span>
                    <span className="text-[#1f5e3b] font-bold">
                      {act.missionsCompleted} missions &bull; +{act.xpEarned} XP
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[#5f6f64]">Complete your first mission in Logic Maze to log daily activity.</p>
            )}
          </div>
        </div>
      </div>
    </CodeVerseShell>
  );
}
