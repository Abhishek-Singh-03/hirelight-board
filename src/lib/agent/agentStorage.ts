import { CandidateProfile, AgentSearchPreferences, UserAiConfiguration, EvaluatedJobMatch, AgentStats } from "./types";
import { API_BASE_URL } from "@/lib/api";
import { sanitizeResumeText } from "./resumeParser";

const PROFILE_KEY = "gojobwise_agent_profile";
const PREFS_KEY = "gojobwise_agent_prefs";
const AI_CONFIG_KEY = "gojobwise_agent_ai_config";
const MATCHES_CACHE_KEY = "gojobwise_agent_matches_cache";
const TRACKED_JOBS_KEY = "savedJobs";

export const AgentStorage = {
  // ── Candidate Profile ──────────────────────────────────────────
  getProfile(token?: string): CandidateProfile | null {
    try {
      const raw = localStorage.getItem(PROFILE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed.resumeText === "string") {
          parsed.resumeText = sanitizeResumeText(parsed.resumeText);
        }
        return parsed;
      }
    } catch (e) {
      console.warn("Failed to read profile from localStorage", e);
    }
    return null;
  },

  async loadProfileRemote(token: string): Promise<CandidateProfile | null> {
    try {
      const res = await fetch(`${API_BASE_URL}/api/agent/profile`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        const profile: CandidateProfile = {
          ...data,
          skills: typeof data.skills === "string" ? JSON.parse(data.skills) : data.skills || [],
        };
        localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
        return profile;
      }
    } catch (e) {
      console.warn("Could not load remote profile, using local:", e);
    }
    return this.getProfile(token);
  },

  async saveProfile(profile: CandidateProfile, token?: string): Promise<void> {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
    if (token) {
      try {
        await fetch(`${API_BASE_URL}/api/agent/profile`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            ...profile,
            skills: JSON.stringify(profile.skills),
          }),
        });
      } catch (e) {
        console.warn("Failed to sync profile to backend", e);
      }
    }
  },

  // ── Search Preferences ─────────────────────────────────────────
  getPreferences(): AgentSearchPreferences {
    try {
      const raw = localStorage.getItem(PREFS_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return {
      desiredTitles: ["Frontend Engineer", "Full Stack Developer", "Software Engineer"],
      preferredLocations: ["Remote", "Bengaluru", "Mumbai"],
      workModes: ["Remote", "Hybrid"],
      minSalary: 0,
      minExperience: 0,
      maxExperience: 10,
      industries: ["Technology", "SaaS", "FinTech"],
      isActive: true,
    };
  },

  async savePreferences(prefs: AgentSearchPreferences, token?: string): Promise<void> {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    if (token) {
      try {
        await fetch(`${API_BASE_URL}/api/agent/preferences`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            ...prefs,
            desiredTitles: JSON.stringify(prefs.desiredTitles),
            preferredLocations: JSON.stringify(prefs.preferredLocations),
            workModes: JSON.stringify(prefs.workModes),
            industries: JSON.stringify(prefs.industries),
          }),
        });
      } catch (e) {
        console.warn("Failed to sync preferences to backend", e);
      }
    }
  },

  // ── AI Configuration ───────────────────────────────────────────
  getAiConfig(): UserAiConfiguration {
    try {
      const raw = localStorage.getItem(AI_CONFIG_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return {
      provider: "groq",
      apiKey: "",
      isValid: false,
    };
  },

  async saveAiConfig(config: UserAiConfiguration, token?: string): Promise<void> {
    localStorage.setItem(AI_CONFIG_KEY, JSON.stringify(config));
    if (token) {
      try {
        await fetch(`${API_BASE_URL}/api/agent/ai-config`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            provider: config.provider,
            apiKey: config.apiKey,
            model: config.model || "",
          }),
        });
      } catch (e) {
        console.warn("Failed to sync AI config to backend", e);
      }
    }
  },

  deleteAiConfig(token?: string): void {
    localStorage.removeItem(AI_CONFIG_KEY);
    if (token) {
      fetch(`${API_BASE_URL}/api/agent/ai-config`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      }).catch(console.warn);
    }
  },

  // ── Match Cache ────────────────────────────────────────────────
  getCachedMatches(): EvaluatedJobMatch[] {
    try {
      const raw = localStorage.getItem(MATCHES_CACHE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return [];
  },

  saveCachedMatches(matches: EvaluatedJobMatch[]): void {
    localStorage.setItem(MATCHES_CACHE_KEY, JSON.stringify(matches));
  },

  // ── Agent Summary Stats ────────────────────────────────────────
  getStats(evaluatedMatches: EvaluatedJobMatch[]): AgentStats {
    let saved = 0;
    let applied = 0;

    try {
      const trackedRaw = localStorage.getItem(TRACKED_JOBS_KEY);
      if (trackedRaw) {
        const trackedList: any[] = JSON.parse(trackedRaw);
        saved = trackedList.filter((j) => !j.status || j.status === "saved").length;
        applied = trackedList.filter((j) => j.status === "applied" || j.status === "interviewing" || j.status === "offer").length;
      }
    } catch (e) {}

    const matchingCount = evaluatedMatches.filter((m) => m.evaluation.matchScore >= 65).length;

    return {
      jobsDiscovered: evaluatedMatches.length,
      matchingProfileCount: matchingCount,
      jobsSaved: saved,
      applicationsSubmitted: applied,
    };
  },
};
