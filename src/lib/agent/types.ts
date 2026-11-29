import { Job } from "@/components/JobCard";

export type AiProvider = "groq" | "gemini" | "openai" | "claude" | "deepseek" | "custom";

export interface CandidateProfile {
  id?: number;
  userId?: number;
  headline: string;
  experienceYears: number;
  skills: string[];
  resumeText: string;
  education: string;
  currentCompany: string;
  noticePeriodDays: number;
  updatedAt?: string;
}

export interface AgentSearchPreferences {
  id?: number;
  userId?: number;
  desiredTitles: string[];
  preferredLocations: string[];
  workModes: ("Remote" | "Hybrid" | "On-site")[];
  minSalary: number; // in LPA or USD
  minExperience: number;
  maxExperience: number;
  industries: string[];
  isActive: boolean;
  lastRunAt?: string;
}

export interface UserAiConfiguration {
  provider: AiProvider;
  apiKey: string;
  model?: string;
  customBaseUrl?: string; // e.g. https://openrouter.ai/api/v1 or http://localhost:11434/v1
  isValid?: boolean;
  lastTestedAt?: string;
}

export interface JobMatchEvaluation {
  jobId: string | number;
  matchScore: number; // 0 - 100
  whyMatched: string[];
  skillsMatched: string[];
  skillsGap: string[];
  interviewPrepTips: string[];
  tier: "RULE" | "AI_BYOK";
  createdAt?: string;
}

export interface EvaluatedJobMatch {
  job: Job;
  evaluation: JobMatchEvaluation;
  status?: "discovered" | "saved" | "applied" | "dismissed";
}

export interface AgentStats {
  jobsDiscovered: number;
  matchingProfileCount: number;
  jobsSaved: number;
  applicationsSubmitted: number;
}
