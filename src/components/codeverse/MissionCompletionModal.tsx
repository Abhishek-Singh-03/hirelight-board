import { BaseEducationalMission, CodeVerseProfile } from "@/lib/codeverse/types";
import { CharacterAvatarSvg } from "./CharacterAvatarSvg";
import { ACHIEVEMENTS_CATALOG } from "@/lib/codeverse/worldCatalog";
import { Coins, Sparkles, Trophy, ArrowRight } from "lucide-react";

interface MissionCompletionModalProps {
  open: boolean;
  level: BaseEducationalMission;
  profile: CodeVerseProfile | null;
  xpAwarded: number;
  coinsAwarded: number;
  alreadyCompleted: boolean;
  newAchievements: string[];
  hasNextLevel: boolean;
  onContinue: () => void;
  onBackToMap: () => void;
}

export function MissionCompletionModal({
  open,
  level,
  profile,
  xpAwarded,
  coinsAwarded,
  alreadyCompleted,
  newAchievements,
  hasNextLevel,
  onContinue,
  onBackToMap,
}: MissionCompletionModalProps) {
  if (!open) return null;

  const unlockedMeta = newAchievements
    .map((id) => ACHIEVEMENTS_CATALOG.find((a) => a.id === id))
    .filter(Boolean);

  return (
    <div className="fixed inset-0 z-50 bg-black/65 flex items-center justify-center p-4">
      <div className="cv-parchment-panel w-full max-w-md p-5 sm:p-6 space-y-4 text-center animate-in fade-in zoom-in-95 duration-150">
        <div className="flex justify-center">
          <CharacterAvatarSvg
            baseStyle={profile?.baseStyle || "forest-scout"}
            hairStyle={profile?.hairStyle || "spiky-chestnut"}
            outfitStyle={profile?.outfitStyle || "emerald-tunic"}
            accessoryStyle={profile?.accessoryStyle || "none"}
            size={96}
            mood="celebrate"
          />
        </div>

        <div>
          <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#1f5e3b] text-[#fbf5e6] text-[11px] font-bold mb-1">
            Level {level.levelNumber} Cleared!
          </span>
          <h2 className="text-xl font-extrabold text-[#1b2e22]">{level.title} Complete</h2>
        </div>

        {/* Rewards */}
        {alreadyCompleted ? (
          <div className="p-2.5 rounded-lg bg-[#f3e8cf] border border-[#8c754d] text-xs font-semibold text-[#5f6f64]">
            Practice run complete! Rewards were already claimed for this mission.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 rounded-xl bg-[#e0f2fe] border-2 border-[#0369a1] flex flex-col items-center">
              <Sparkles className="h-5 w-5 text-[#0369a1] mb-1" />
              <span className="text-lg font-extrabold text-[#0c4a6e]">+{xpAwarded} XP</span>
              <span className="text-[11px] text-[#0369a1] font-semibold">Experience</span>
            </div>
            <div className="p-3 rounded-xl bg-[#fef3c7] border-2 border-[#b47b05] flex flex-col items-center">
              <Coins className="h-5 w-5 text-[#b47b05] mb-1" />
              <span className="text-lg font-extrabold text-[#754806]">+{coinsAwarded} Coins</span>
              <span className="text-[11px] text-[#b47b05] font-semibold">Gold Earned</span>
            </div>
          </div>
        )}

        {/* Newly Unlocked Achievements */}
        {unlockedMeta.length > 0 && (
          <div className="p-3 rounded-xl bg-[#fef9c3] border-2 border-[#eab308] text-left space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#754806]">
              <Trophy className="h-4 w-4 text-[#b47b05]" />
              <span>Achievement Unlocked!</span>
            </div>
            {unlockedMeta.map((ach) => (
              <div key={ach!.id} className="text-xs text-[#1b2e22]">
                <strong>{ach!.title}:</strong> {ach!.description}
              </div>
            ))}
          </div>
        )}

        {/* Concept Takeaway */}
        <div className="p-3 rounded-xl bg-[#f3e8cf] border border-[#8c754d] text-left text-xs text-[#1b2e22] space-y-1">
          <div className="font-bold text-[#1f5e3b]">Concept Mastered: {level.learningConcept}</div>
          <p className="leading-relaxed text-[#425449]">{level.successExplanation}</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-2 pt-1">
          <button type="button" onClick={onBackToMap} className="cv-btn-secondary py-2.5 px-4 text-xs flex-1">
            World Map
          </button>
          <button type="button" onClick={onContinue} className="cv-btn-primary py-2.5 px-4 text-sm flex-1 flex items-center justify-center gap-1.5">
            <span>{hasNextLevel ? "Next Level" : "View Profile"}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
