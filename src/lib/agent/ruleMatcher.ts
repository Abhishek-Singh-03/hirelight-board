import { Job } from "@/components/JobCard";
import { CandidateProfile, AgentSearchPreferences, JobMatchEvaluation } from "./types";
import { KNOWN_SKILLS } from "./resumeParser";

const STOP_WORDS = new Set([
  "engineer", "developer", "senior", "sr", "junior", "jr", "lead", "staff", "principal",
  "associate", "intern", "architect", "manager", "director", "the", "and", "of", "in", "for", "with",
]);

const SENIOR_TITLE_REGEX =
  /\b(?:senior|sr\.?|staff|principal|distinguished|architect|vp|vice president|director|head of|engineering manager|tech lead|team lead|lead engineer|lead developer|lead|manager|sde[\s-]?(?:2|3|ii|iii)|engineer[\s-]?(?:ii|iii)|level\s*[345]|l[567]|ic[456]|p[45])\b/i;

const ENTRY_FRIENDLY_REGEX =
  /\b(?:fresher|entry[\s-]?level|junior|jr\.?|intern(?:ship)?|graduate|new grad|trainee|apprentice|campus|associate software|sde[\s-]?1|sde[\s-]?i\b)\b/i;

/**
 * Extracts explicit minimum required years of experience from job title, metadata, or description.
 */
export function extractJobRequiredMinYears(job: Job): number | null {
  const candidates: string[] = [
    job.experienceRequired || "",
    job.title || "",
    (job.description || "").slice(0, 1200),
  ];

  const patterns = [
    /(\d{1,2})\s*(?:\+|-\s*\d{1,2}|to\s*\d{1,2})?\s*(?:years?|yrs?)\s*(?:of\s+)?(?:relevant\s+|industry\s+|professional\s+|software\s+|hands-on\s+|work\s+)?experience/i,
    /(?:minimum|min\.?|at least)\s+(?:of\s+)?(\d{1,2})\s*\+?\s*(?:years?|yrs?)/i,
    /experience\s*(?:required|level)?\s*[:\-–]\s*(\d{1,2})\s*(?:\+|-\s*\d{1,2}|to\s*\d{1,2})?\s*(?:years?|yrs?)/i,
  ];

  for (const text of candidates) {
    if (!text) continue;
    for (const pattern of patterns) {
      const match = text.match(pattern);
      if (match?.[1]) {
        const yrs = parseInt(match[1], 10);
        if (!isNaN(yrs) && yrs >= 0 && yrs <= 25) {
          return yrs;
        }
      }
    }
  }
  return null;
}

/**
 * Returns true when a role is clearly too senior for an entry-level / fresher or lower-experience candidate.
 */
export function isOverSeniorForCandidate(
  job: Job,
  candidateExpYears: number,
  maxPreferredExp?: number
): boolean {
  const title = job.title || "";
  const category = (job.category || "").toLowerCase();
  const isEntryExplicit = ENTRY_FRIENDLY_REGEX.test(title) || category === "fresher" || category === "internship";
  const hasSeniorTitle = SENIOR_TITLE_REGEX.test(title);
  const explicitMinYears = extractJobRequiredMinYears(job);
  const ceiling = maxPreferredExp !== undefined ? Math.max(maxPreferredExp, candidateExpYears + 1) : candidateExpYears + 1;

  // For Freshers / Entry-level (0–1 years)
  if (candidateExpYears <= 1) {
    if (hasSeniorTitle) return true;
    if (explicitMinYears !== null && explicitMinYears >= 2) return true;
    if (!isEntryExplicit && /\b(?:3\+|4\+|5\+|6\+|7\+|8\+|10\+)\s*(?:yrs?|years?)\b/i.test(`${job.description || ""} ${job.experienceRequired || ""}`)) {
      return true;
    }
    return false;
  }

  // For candidates with 2+ years experience, flag roles far above their ceiling
  if (explicitMinYears !== null && explicitMinYears > ceiling + 2) {
    return true;
  }
  if (candidateExpYears < 4 && /\b(?:staff|principal|distinguished|director|vp|vice president|head of|architect)\b/i.test(title)) {
    return true;
  }
  return false;
}

/**
 * Checks whether a technical term exists cleanly inside target text.
 */
function termMatchesText(text: string, term: string): boolean {
  const clean = term.trim();
  if (!clean) return false;
  if (clean === "C++" || clean === "C#" || clean === ".NET") {
    return text.toLowerCase().includes(clean.toLowerCase());
  }
  const escaped = clean.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(?:^|[^a-zA-Z0-9])${escaped}(?:$|[^a-zA-Z0-9])`, "i").test(text);
}

/**
 * Computes tokenized role/title similarity between candidate target titles and a job title.
 */
function computeTitleAlignment(
  jobTitleLower: string,
  desiredTitles: string[],
  headline?: string
): { score: number; matchedRole: string | null } {
  const targets = desiredTitles.length > 0 ? desiredTitles : (headline ? [headline] : []);
  if (targets.length === 0) return { score: 0, matchedRole: null };

  for (const dt of targets) {
    const dtLower = dt.trim().toLowerCase();
    if (!dtLower) continue;
    if (jobTitleLower.includes(dtLower) || dtLower.includes(jobTitleLower)) {
      return { score: 30, matchedRole: dt };
    }
  }

  let bestScore = 0;
  let bestRole: string | null = null;
  for (const dt of targets) {
    const tokens = dt
      .toLowerCase()
      .split(/[\s/,()-]+/)
      .filter((t) => t.length >= 2 && !STOP_WORDS.has(t));

    if (tokens.length === 0) continue;
    const hits = tokens.filter((t) => termMatchesText(jobTitleLower, t));
    if (hits.length > 0) {
      const ratio = hits.length / tokens.length;
      const pts = Math.round(ratio * 24);
      if (pts > bestScore) {
        bestScore = pts;
        bestRole = dt;
      }
    }
  }

  return { score: bestScore, matchedRole: bestRole };
}

/**
 * Tier 1 Deterministic / Heuristic Matcher.
 * 100% Free, zero AI API key required, runs instantly in browser or backend.
 */
export function evaluateRuleMatch(
  profile: CandidateProfile,
  preferences: AgentSearchPreferences | null,
  job: Job
): JobMatchEvaluation {
  const jobText = `${job.title || ""} ${job.description || ""} ${job.category || ""} ${job.skills || ""}`;
  const jobTitleLower = (job.title || "").toLowerCase();
  const jobLocationLower = (job.location || "").toLowerCase();
  const candidateExp = profile.experienceYears ?? 0;

  // 1. Candidate Skill Overlap
  const candidateSkills = profile.skills || [];
  const candidateSkillSetLower = new Set(candidateSkills.map((s) => s.trim().toLowerCase()));
  const skillsMatched: string[] = [];

  candidateSkills.forEach((skill) => {
    if (termMatchesText(jobText, skill)) {
      skillsMatched.push(skill);
    }
  });

  // 2. Identify Actual Skill Gaps
  const skillsGap: string[] = [];
  for (const skill of KNOWN_SKILLS) {
    if (!candidateSkillSetLower.has(skill.toLowerCase()) && termMatchesText(jobText, skill)) {
      skillsGap.push(skill);
    }
  }

  // 3. Experience & Seniority Compatibility
  const overSenior = isOverSeniorForCandidate(job, candidateExp, preferences?.maxExperience);
  const entryFriendly =
    ENTRY_FRIENDLY_REGEX.test(job.title || "") ||
    ["fresher", "internship"].includes((job.category || "").toLowerCase()) ||
    /\b0[\s-]*(?:to|-)\s*[12]\s*(?:yrs?|years?)\b/i.test(`${job.experienceRequired || ""} ${job.description || ""}`);

  // 4. Role & Title Relevance (suppressed if seniority level clearly exceeds candidate experience)
  const rawTitle = computeTitleAlignment(
    jobTitleLower,
    preferences?.desiredTitles || [],
    profile.headline
  );
  const titleBonus = overSenior ? Math.round(rawTitle.score * 0.2) : rawTitle.score;
  const matchedRole = overSenior ? null : rawTitle.matchedRole;

  // 5. Location / Remote Preference Score
  let locationBonus = 0;
  let matchedLoc: string | null = null;
  if (preferences && preferences.preferredLocations?.length > 0) {
    for (const loc of preferences.preferredLocations) {
      if (loc && jobLocationLower.includes(loc.toLowerCase())) {
        locationBonus = 12;
        matchedLoc = loc;
        break;
      }
    }
  } else if (jobLocationLower.includes("remote")) {
    locationBonus = 10;
    matchedLoc = "Remote";
  }

  // 6. Calculate Objective Score
  let skillScore = 0;
  if (candidateSkills.length > 0 && skillsMatched.length > 0) {
    const totalRelevantJobSkills = skillsMatched.length + Math.min(skillsGap.length, 4);
    const jobCoverage = totalRelevantJobSkills > 0 ? skillsMatched.length / totalRelevantJobSkills : 0;
    const candidateCoverage = Math.min(1, skillsMatched.length / Math.min(candidateSkills.length, 6));
    skillScore = Math.round((jobCoverage * 0.5 + candidateCoverage * 0.5) * 50);
  }

  const hasRelevanceSignal = skillsMatched.length > 0 || titleBonus > 0;
  const baseline = hasRelevanceSignal ? 12 : 5;
  const entryBonus = candidateExp <= 1 && entryFriendly && !overSenior ? 12 : 0;

  let finalScore = baseline + skillScore + titleBonus + locationBonus + entryBonus;
  if (overSenior) {
    finalScore = Math.min(22, Math.max(8, Math.round(finalScore * 0.3)));
  }
  if (finalScore > 96) finalScore = 96;
  if (finalScore < 5) finalScore = 5;

  // 7. Build Objective Rationale
  const whyMatched: string[] = [];
  if (overSenior) {
    const reqYears = extractJobRequiredMinYears(job);
    whyMatched.push(
      reqYears !== null
        ? `Requires ~${reqYears}+ yrs experience (above your ${candidateExp} yr profile)`
        : `Senior/lead role requiring more experience than your ${candidateExp} yr profile`
    );
  }
  if (candidateExp <= 1 && entryFriendly && !overSenior) {
    whyMatched.push("Entry-level / fresher-friendly opportunity matching your experience level");
  }
  if (skillsMatched.length > 0) {
    whyMatched.push(`Verified overlap with ${skillsMatched.length} of your skills (${skillsMatched.slice(0, 4).join(", ")})`);
  }
  if (matchedRole) {
    whyMatched.push(`Role aligns directly with your target profile (${matchedRole})`);
  }
  if (jobLocationLower.includes("remote")) {
    whyMatched.push("Supports remote flexibility matching distributed preferences");
  } else if (matchedLoc) {
    whyMatched.push(`Matches your preferred location (${job.location})`);
  }
  if (whyMatched.length === 0 && job.company) {
    whyMatched.push(`Active opportunity listed by ${job.company}`);
  }

  // 8. Suggest High-Yield Interview Prep Topics
  const interviewPrepTips: string[] = [
    `Prepare architecture examples highlighting your experience with ${skillsMatched.slice(0, 3).join(", ") || profile.headline || "core engineering"}.`,
    skillsGap.length > 0
      ? `Be ready to discuss how you'd ramp up on ${skillsGap.slice(0, 3).join(", ")} mentioned in this role.`
      : `Review system design and scalability tradeoffs relevant to ${job.title}.`,
    `Expect role-specific technical questions tailored to ${job.title} at ${job.company || "the company"}.`,
  ];

  return {
    jobId: job.id,
    matchScore: finalScore,
    whyMatched,
    skillsMatched: skillsMatched.slice(0, 8),
    skillsGap: skillsGap.slice(0, 5),
    interviewPrepTips,
    tier: "RULE",
    createdAt: new Date().toISOString(),
  };
}
