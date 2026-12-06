import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from "react";
import { useAuth } from "@/context/AuthContext";
import { CodeVerseApi, MissionCompletionResponse } from "./codeverseApi";
import {
  CodeVerseDashboardData,
  CharacterAppearance,
  MazeInstructionBlock,
  GenericSolutionBlock,
  GameType,
} from "./types";
import { COSMETICS_CATALOG } from "./worldCatalog";
import { cvSound } from "./sound";

const GUEST_STORAGE_KEY = "cv_guest_save_v1";

const DEFAULT_UNLOCKED_COSMETICS = COSMETICS_CATALOG.filter((c) => c.price === 0).map((c) => c.id);

function createDefaultGuestData(): CodeVerseDashboardData {
  const today = new Date().toISOString().slice(0, 10);
  return {
    profile: {
      userId: 0,
      characterName: "Ranger",
      baseStyle: "forest-scout",
      hairStyle: "spiky-chestnut",
      outfitStyle: "emerald-tunic",
      accessoryStyle: "none",
      xp: 0,
      level: 1,
      coins: 15,
      currentWorld: "python-forest",
      currentChapter: 1,
      streakDays: 1,
      lastActiveDate: today,
      soundEnabled: true,
      unlockedCosmetics: DEFAULT_UNLOCKED_COSMETICS,
    },
    unlockedCosmetics: DEFAULT_UNLOCKED_COSMETICS,
    completedMissions: [],
    achievements: [],
    recentActivity: [{ activityDate: today, missionsCompleted: 0, xpEarned: 0 }],
  };
}

function loadGuestData(): CodeVerseDashboardData {
  try {
    const raw = localStorage.getItem(GUEST_STORAGE_KEY);
    if (!raw) return createDefaultGuestData();
    const parsed = JSON.parse(raw) as CodeVerseDashboardData;
    if (!parsed?.profile) return createDefaultGuestData();
    return parsed;
  } catch {
    return createDefaultGuestData();
  }
}

function saveGuestData(next: CodeVerseDashboardData) {
  try {
    localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota failures
  }
}

function getGuestMissionMeta(missionId: number): {
  chapterId: number;
  gameType: GameType;
  xp: number;
  coins: number;
} {
  if (missionId >= 1 && missionId <= 5) {
    const xpMap = [0, 15, 15, 20, 20, 60];
    const coinMap = [0, 8, 8, 10, 10, 25];
    return { chapterId: 1, gameType: "OUTPUT_ORACLE", xp: xpMap[missionId], coins: coinMap[missionId] };
  }
  if (missionId >= 6 && missionId <= 10) {
    const xpMap = [20, 20, 25, 25, 80];
    const coinMap = [10, 10, 12, 12, 30];
    return { chapterId: 2, gameType: "DEBUG_MACHINE", xp: xpMap[missionId - 6], coins: coinMap[missionId - 6] };
  }
  if (missionId >= 11 && missionId <= 15) {
    const xpMap = [20, 25, 25, 30, 100];
    const coinMap = [10, 12, 12, 15, 35];
    return { chapterId: 3, gameType: "CODE_BUILDER", xp: xpMap[missionId - 11], coins: coinMap[missionId - 11] };
  }
  if (missionId >= 16 && missionId <= 20) {
    const xpMap = [20, 25, 25, 30, 120];
    const coinMap = [10, 12, 12, 15, 40];
    return { chapterId: 4, gameType: "MISSING_CODE", xp: xpMap[missionId - 16], coins: coinMap[missionId - 16] };
  }
  if (missionId >= 21 && missionId <= 25) {
    const xpMap = [20, 20, 30, 30, 200];
    const coinMap = [10, 10, 15, 15, 50];
    return { chapterId: 5, gameType: "LOGIC_MAZE", xp: xpMap[missionId - 21] ?? 20, coins: coinMap[missionId - 21] ?? 10 };
  }
  // SQL City (missions 26-50 across Chapters 6-10)
  const chapterId = 6 + Math.floor((missionId - 26) / 5);
  const idxInCh = (missionId - 26) % 5;
  const xpByChapter = [
    [20, 20, 20, 25, 60],
    [25, 25, 25, 30, 80],
    [25, 30, 25, 30, 90],
    [25, 25, 30, 30, 110],
    [35, 35, 40, 40, 200],
  ];
  const coinsByChapter = [
    [10, 10, 10, 12, 25],
    [12, 12, 12, 15, 30],
    [12, 15, 12, 15, 35],
    [12, 12, 15, 15, 40],
    [15, 15, 20, 20, 60],
  ];
  const chOffset = Math.max(0, Math.min(4, chapterId - 6));
  return {
    chapterId,
    gameType: "MISSING_CODE",
    xp: xpByChapter[chOffset][idxInCh] ?? 25,
    coins: coinsByChapter[chOffset][idxInCh] ?? 12,
  };
}

interface CodeVerseContextType {
  data: CodeVerseDashboardData | null;
  loading: boolean;
  error: string | null;
  isGuestMode: boolean;
  soundEnabled: boolean;
  refreshProfile: () => Promise<void>;
  saveCharacter: (appearance: CharacterAppearance) => Promise<void>;
  completeMission: (
    missionId: number,
    payload: {
      attempts: number;
      stepsTaken: number;
      solutionBlocks: Array<MazeInstructionBlock | GenericSolutionBlock>;
    }
  ) => Promise<MissionCompletionResponse>;
  unlockCosmetic: (cosmeticId: string) => Promise<void>;
  toggleSound: () => Promise<void>;
}

const CodeVerseContext = createContext<CodeVerseContextType | null>(null);

export function CodeVerseProvider({ children }: { children: ReactNode }) {
  const { user, isAuthenticated } = useAuth();
  const [data, setData] = useState<CodeVerseDashboardData | null>(() => loadGuestData());
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const isGuestMode = !isAuthenticated || !user?.token;

  const refreshProfile = useCallback(async () => {
    if (!isAuthenticated || !user?.token) {
      const guest = loadGuestData();
      setData(guest);
      const snd = guest.profile.soundEnabled ?? true;
      setSoundEnabled(snd);
      cvSound.setEnabled(snd);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await CodeVerseApi.getDashboard(user.token);
      setData(res);
      const snd = res.profile?.soundEnabled ?? true;
      setSoundEnabled(snd);
      cvSound.setEnabled(snd);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Could not load online CodeVerse profile.";
      setError(msg);
      // Graceful fallback to local progress if backend is offline
      setData((prev) => prev || loadGuestData());
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, user?.token]);

  useEffect(() => {
    refreshProfile();
  }, [refreshProfile]);

  const saveCharacter = async (appearance: CharacterAppearance) => {
    if (isAuthenticated && user?.token) {
      await CodeVerseApi.saveCharacter(user.token, appearance);
      await refreshProfile();
      return;
    }
    const current = loadGuestData();
    const next: CodeVerseDashboardData = {
      ...current,
      profile: {
        ...current.profile,
        characterName: appearance.characterName.trim() || "Ranger",
        baseStyle: appearance.baseStyle,
        hairStyle: appearance.hairStyle,
        outfitStyle: appearance.outfitStyle,
        accessoryStyle: appearance.accessoryStyle,
      },
    };
    saveGuestData(next);
    setData(next);
  };

  const completeMission = async (
    missionId: number,
    payload: {
      attempts: number;
      stepsTaken: number;
      solutionBlocks: Array<MazeInstructionBlock | GenericSolutionBlock>;
    }
  ): Promise<MissionCompletionResponse> => {
    if (isAuthenticated && user?.token) {
      const res = await CodeVerseApi.completeMission(user.token, missionId, payload);
      await refreshProfile();
      return res;
    }

    // Guest local deterministic progression & reward award
    const current = loadGuestData();
    const alreadyCompleted = current.completedMissions.some((m) => m.missionId === missionId);
    if (alreadyCompleted) {
      return {
        alreadyCompleted: true,
        xpAwarded: 0,
        coinsAwarded: 0,
        newlyUnlockedAchievements: [],
      };
    }

    const meta = getGuestMissionMeta(missionId);
    let xpAwarded = meta.xp;
    let coinsAwarded = meta.coins;
    const isChapterEnd = missionId % 5 === 0;
    if (isChapterEnd) {
      xpAwarded += 100;
      coinsAwarded += 50;
    }

    const nextMissions = [
      ...current.completedMissions,
      {
        missionId,
        chapterId: meta.chapterId,
        gameType: meta.gameType,
        status: "COMPLETED" as const,
        attempts: Math.max(1, payload.attempts),
        bestSteps: Math.max(1, payload.stepsTaken),
      },
    ];

    const earnedSet = new Set(current.achievements);
    const newlyUnlocked: string[] = [];
    const unlockAch = (id: string) => {
      if (!earnedSet.has(id)) {
        earnedSet.add(id);
        newlyUnlocked.push(id);
      }
    };

    unlockAch("first_adventure");
    if (missionId === 5) unlockAch("output_oracle");
    if (missionId >= 6 && missionId <= 10) unlockAch("debugging_beginner");
    if (missionId === 15) unlockAch("code_builder");
    if (missionId === 20) unlockAch("missing_code_master");
    if (missionId >= 21 && missionId <= 25) unlockAch("maze_explorer");
    if (missionId === 25) unlockAch("guardian_defeated");
    const pfCompleted = nextMissions.filter((m) => m.missionId >= 1 && m.missionId <= 25).length;
    if (pfCompleted >= 25) unlockAch("python_forest_explorer");

    if (missionId >= 26 && missionId <= 50) unlockAch("sql_initiate");
    if (missionId === 35) unlockAch("clause_filter_pro");
    if (missionId === 45) unlockAch("vault_accountant");
    if (missionId === 50) unlockAch("citadel_architect");

    const totalXp = current.profile.xp + xpAwarded;
    const nextLevel = 1 + Math.floor(totalXp / 100);
    const totalCoins = current.profile.coins + coinsAwarded;
    const today = new Date().toISOString().slice(0, 10);

    const nextData: CodeVerseDashboardData = {
      ...current,
      profile: {
        ...current.profile,
        xp: totalXp,
        level: nextLevel,
        coins: totalCoins,
        currentChapter: Math.max(current.profile.currentChapter, meta.chapterId),
        lastActiveDate: today,
      },
      completedMissions: nextMissions,
      achievements: Array.from(earnedSet),
      recentActivity: [
        { activityDate: today, missionsCompleted: nextMissions.length, xpEarned: totalXp },
      ],
    };

    saveGuestData(nextData);
    setData(nextData);

    return {
      alreadyCompleted: false,
      xpAwarded,
      coinsAwarded,
      newlyUnlockedAchievements: newlyUnlocked,
    };
  };

  const unlockCosmetic = async (cosmeticId: string) => {
    if (isAuthenticated && user?.token) {
      await CodeVerseApi.unlockCosmetic(user.token, cosmeticId);
      await refreshProfile();
      return;
    }

    const item = COSMETICS_CATALOG.find((c) => c.id === cosmeticId);
    if (!item) throw new Error("Unknown cosmetic item.");
    const current = loadGuestData();
    if (current.unlockedCosmetics.includes(cosmeticId)) return;
    if (current.profile.coins < item.price) {
      throw new Error("Not enough coins. Earn more by completing missions!");
    }

    const nextUnlocked = [...current.unlockedCosmetics, cosmeticId];
    const nextData: CodeVerseDashboardData = {
      ...current,
      profile: {
        ...current.profile,
        coins: current.profile.coins - item.price,
        unlockedCosmetics: nextUnlocked,
      },
      unlockedCosmetics: nextUnlocked,
    };
    saveGuestData(nextData);
    setData(nextData);
  };

  const toggleSound = async () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    cvSound.setEnabled(next);
    if (isAuthenticated && user?.token) {
      try {
        await CodeVerseApi.updateSound(user.token, next);
      } catch {
        // Non-blocking
      }
    } else {
      const current = loadGuestData();
      const updated: CodeVerseDashboardData = {
        ...current,
        profile: { ...current.profile, soundEnabled: next },
      };
      saveGuestData(updated);
      setData(updated);
    }
  };

  return (
    <CodeVerseContext.Provider
      value={{
        data,
        loading,
        error,
        isGuestMode,
        soundEnabled,
        refreshProfile,
        saveCharacter,
        completeMission,
        unlockCosmetic,
        toggleSound,
      }}
    >
      {children}
    </CodeVerseContext.Provider>
  );
}

export function useCodeVerse() {
  const ctx = useContext(CodeVerseContext);
  if (!ctx) throw new Error("useCodeVerse must be used within CodeVerseProvider");
  return ctx;
}
