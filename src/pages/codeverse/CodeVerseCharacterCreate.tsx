import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useCodeVerse } from "@/lib/codeverse/useCodeVerse";
import { CharacterAvatarSvg } from "@/components/codeverse/CharacterAvatarSvg";
import { COSMETICS_CATALOG } from "@/lib/codeverse/worldCatalog";
import { AccessoryStyle, CharacterBaseStyle, HairStyle, OutfitStyle } from "@/lib/codeverse/types";
import { cvSound } from "@/lib/codeverse/sound";
import { toast } from "@/hooks/use-toast";
import { Lock, Sparkles, Loader2 } from "lucide-react";

export default function CodeVerseCharacterCreate() {
  const { data, saveCharacter } = useCodeVerse();
  const navigate = useNavigate();

  const [characterName, setCharacterName] = useState(data?.profile?.characterName || "Ranger");
  const [baseStyle, setBaseStyle] = useState<CharacterBaseStyle>(data?.profile?.baseStyle || "forest-scout");
  const [hairStyle, setHairStyle] = useState<HairStyle>(data?.profile?.hairStyle || "spiky-chestnut");
  const [outfitStyle, setOutfitStyle] = useState<OutfitStyle>(data?.profile?.outfitStyle || "emerald-tunic");
  const [accessoryStyle, setAccessoryStyle] = useState<AccessoryStyle>(data?.profile?.accessoryStyle || "none");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (data?.profile) {
      setCharacterName(data.profile.characterName || "Ranger");
      setBaseStyle(data.profile.baseStyle || "forest-scout");
      setHairStyle(data.profile.hairStyle || "spiky-chestnut");
      setOutfitStyle(data.profile.outfitStyle || "emerald-tunic");
      setAccessoryStyle(data.profile.accessoryStyle || "none");
    }
  }, [data?.profile]);

  const unlockedSet = new Set(
    data?.unlockedCosmetics?.length
      ? data.unlockedCosmetics
      : ["forest-scout", "oak-guardian", "spiky-chestnut", "braided-willow", "emerald-tunic", "sky-cloak", "none", "oak-glasses"]
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (characterName.trim().length < 2) {
      toast({ title: "Name required", description: "Character name must be at least 2 characters.", variant: "destructive" });
      return;
    }

    setSaving(true);
    try {
      await saveCharacter({
        characterName: characterName.trim(),
        baseStyle,
        hairStyle,
        outfitStyle,
        accessoryStyle,
      });
      cvSound.playSuccess();
      toast({ title: "Hero Ready!", description: `Welcome to Python Forest, ${characterName.trim()}!` });
      navigate("/codeverse/hub");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Could not save hero.";
      toast({ title: "Save Failed", description: msg, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const renderGroup = <T extends string>(
    label: string,
    category: "base" | "hair" | "outfit" | "accessory",
    selected: T,
    onSelect: (val: T) => void
  ) => {
    const items = COSMETICS_CATALOG.filter((c) => c.category === category);
    return (
      <div className="space-y-1.5">
        <span className="text-xs font-extrabold uppercase tracking-wide text-[#1f5e3b] block">{label}</span>
        <div className="grid grid-cols-2 gap-2">
          {items.map((item) => {
            const isUnlocked = item.price === 0 || unlockedSet.has(item.id);
            const active = selected === item.id;
            return (
              <button
                key={item.id}
                type="button"
                disabled={!isUnlocked}
                onClick={() => {
                  cvSound.playTap();
                  onSelect(item.id as T);
                }}
                className={`p-2 rounded-lg border-2 text-left text-xs font-bold flex items-center justify-between gap-1 transition-all ${
                  active
                    ? "bg-[#1f5e3b] text-[#fbf5e6] border-[#0e2f1d]"
                    : isUnlocked
                      ? "bg-[#f3e8cf] text-[#1b2e22] border-[#8c754d] hover:bg-[#ebdcb9]"
                      : "bg-[#e2d1ab]/50 text-[#5f6f64] border-[#cbb890] opacity-65 cursor-not-allowed"
                }`}
              >
                <span className="truncate">{item.name}</span>
                {!isUnlocked && (
                  <span className="inline-flex items-center gap-0.5 text-[10px] shrink-0">
                    <Lock className="h-3 w-3" /> {item.price}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="codeverse-root min-h-screen py-8 px-4 flex items-center justify-center">
      <div className="cv-parchment-panel max-w-4xl w-full p-5 sm:p-8">
        <div className="mb-6 text-center sm:text-left">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#123524]">Customize Your Forest Hero</h1>
          <p className="text-xs sm:text-sm text-[#4a5d4f] mt-1">
            Starter outfits are ready now. Earn coins in Python Forest to unlock legendary gear in the Rewards shop!
          </p>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          {/* Center Character Preview Stage */}
          <div className="md:col-span-5 flex flex-col items-center p-6 rounded-2xl bg-[#dff4ea] border-[3px] border-[#1f5e3b] shadow-inner space-y-4">
            <CharacterAvatarSvg
              baseStyle={baseStyle}
              hairStyle={hairStyle}
              outfitStyle={outfitStyle}
              accessoryStyle={accessoryStyle}
              size={180}
              mood="idle"
            />
            <div className="text-center">
              <div className="text-lg font-extrabold text-[#123524]">{characterName || "Ranger"}</div>
              <div className="text-xs text-[#1f5e3b] font-semibold">Level {data?.profile?.level ?? 1} Apprentice</div>
            </div>
          </div>

          {/* Customization Controls */}
          <div className="md:col-span-7 space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-extrabold uppercase tracking-wide text-[#1f5e3b] block">
                Character Name
              </label>
              <input
                type="text"
                required
                minLength={2}
                maxLength={30}
                value={characterName}
                onChange={(e) => setCharacterName(e.target.value)}
                placeholder="Enter hero name..."
                className="w-full px-3.5 py-2.5 rounded-lg bg-white border-2 border-[#8c754d] text-sm font-bold text-[#1b2e22] focus:outline-none focus:border-[#1f5e3b]"
              />
            </div>

            {renderGroup("Character Base", "base", baseStyle, setBaseStyle)}
            {renderGroup("Hair Style", "hair", hairStyle, setHairStyle)}
            {renderGroup("Outfit", "outfit", outfitStyle, setOutfitStyle)}
            {renderGroup("Accessory", "accessory", accessoryStyle, setAccessoryStyle)}

            <button
              type="submit"
              disabled={saving}
              className="cv-btn-primary w-full py-3 text-base flex items-center justify-center gap-2 mt-3"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              <span>Enter CodeVerse</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
