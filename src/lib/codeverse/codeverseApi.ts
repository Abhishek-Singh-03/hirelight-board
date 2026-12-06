import { API_BASE_URL } from "@/lib/api";
import {
  CharacterAppearance,
  CodeVerseDashboardData,
  GenericSolutionBlock,
  MazeInstructionBlock,
} from "./types";

export interface MissionCompletionResponse {
  alreadyCompleted?: boolean;
  xpAwarded?: number;
  coinsAwarded?: number;
  newlyUnlockedAchievements?: string[];
}

function authHeaders(token: string) {
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
}

export const CodeVerseApi = {
  async getDashboard(token: string): Promise<CodeVerseDashboardData> {
    const res = await fetch(`${API_BASE_URL}/api/codeverse/profile`, {
      headers: authHeaders(token),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || data.message || `Failed to load game profile (${res.status})`);
    }
    return data;
  },

  async saveCharacter(token: string, appearance: CharacterAppearance) {
    const res = await fetch(`${API_BASE_URL}/api/codeverse/character`, {
      method: "POST",
      headers: authHeaders(token),
      body: JSON.stringify(appearance),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || "Could not save character appearance.");
    }
    return data;
  },

  async completeMission(
    token: string,
    missionId: number,
    payload: {
      attempts: number;
      stepsTaken: number;
      solutionBlocks: Array<MazeInstructionBlock | GenericSolutionBlock>;
    }
  ): Promise<MissionCompletionResponse> {
    const res = await fetch(`${API_BASE_URL}/api/codeverse/missions/${missionId}/complete`, {
      method: "POST",
      headers: authHeaders(token),
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || "Mission validation failed on server.");
    }
    return data as MissionCompletionResponse;
  },

  async unlockCosmetic(token: string, cosmeticId: string) {
    const res = await fetch(`${API_BASE_URL}/api/codeverse/cosmetics/unlock`, {
      method: "POST",
      headers: authHeaders(token),
      body: JSON.stringify({ cosmeticId }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || "Could not unlock cosmetic.");
    }
    return data;
  },

  async updateSound(token: string, soundEnabled: boolean) {
    const res = await fetch(`${API_BASE_URL}/api/codeverse/settings`, {
      method: "PUT",
      headers: authHeaders(token),
      body: JSON.stringify({ soundEnabled }),
    });
    if (!res.ok) {
      throw new Error("Could not save settings.");
    }
    return res.json();
  },
};
