import { Job } from "@/components/JobCard";
import { CandidateProfile, AgentSearchPreferences, JobMatchEvaluation } from "./types";
import { KNOWN_SKILLS } from "./resumeParser";

const STOP_WORDS = new Set(["engineer", "developer", "senior", "junior", "lead", "staff", "principal", "associate", "intern", "the", "and", "of", "in", "for", "with"]);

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

  // 1. Exact or direct substring phrase match
  for (const dt of targets) {
    const dtLower = dt.trim().toLowerCase();
    if (!dtLower) continue;
    if (jobTitleLower.includes(dtLower) || dtLower.includes(jobTitleLower)) {
      return { score: 30, matchedRole: dt };
    }
  }

  // 2. Domain keyword token overlap (e.g. "Backend", "Java", "Data", "DevOps", "Mobile", "ML", "Frontend")
  let bestScore = 0;
  let bestRole: string | null = null;
  for (const dt of targets) {
    const tokens = dt
      .toLowerCase()
      .split(/[\s/,()\-]+/)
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

  // 1. Candidate Skill Overlap (check which candidate skills appear in the job)
  const candidateSkills = profile.skills || [];
  const candidateSkillSetLower = new Set(candidateSkills.map((s) => s.trim().toLowerCase()));
  const skillsMatched: string[] = [];

  candidateSkills.forEach((skill) => {
    if (termMatchesText(jobText, skill)) {
      skillsMatched.push(skill);
    }
  });

  // 2. Identify Actual Skill Gaps (skills required by THIS job that the candidate does NOT have)
  const skillsGap: string[] = [];
  for (const skill of KNOWN_SKILLS) {
    if (!candidateSkillSetLower.has(skill.toLowerCase()) && termMatchesText(jobText, skill)) {
      skillsGap.push(skill);
    }
  }

  // 3. Role & Title Relevance
  const { score: titleBonus, matchedRole } = computeTitleAlignment(
    jobTitleLower,
    preferences?.desiredTitles || [],
    profile.headline
  );

  // 4. Location / Remote Preference Score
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

  // 5. Calculate Objective Score (Skill Overlap up to 50 + Title up to 30 + Location up to 12 + Base 8 when relevant)
  let skillScore = 0;
  if (candidateSkills.length > 0 && skillsMatched.length > 0) {
    const totalRelevantJobSkills = skillsMatched.length + Math.min(skillsGap.length, 4);
    const jobCoverage = totalRelevantJobSkills > 0 ? skillsMatched.length / totalRelevantJobSkills : 0;
    const candidateCoverage = Math.min(1, skillsMatched.length / Math.min(candidateSkills.length, 6));
    skillScore = Math.round((jobCoverage * 0.5 + candidateCoverage * 0.5) * 50);
  }

  // Only grant baseline relevance points if there is actual skill OR title alignment
  const hasRelevanceSignal = skillsMatched.length > 0 || titleBonus > 0;
  const baseline = hasRelevanceSignal ? 12 : 5;

  let finalScore = baseline + skillScore + titleBonus + locationBonus;
  if (finalScore > 96) finalScore = 96;
  if (finalScore < 5) finalScore = 5;

  // 6. Build Objective Rationale
  const whyMatched: string[] = [];
  if (skillsMatched.length > 0) {
    whyMatched.push(`Verified overlap with ${skillsMatched.length} of your skills (${skillsMatched.slice(0, 4).join(", ")})`);
  }
  if (matchedRole) {
    whyMatched.push(`Role aligns directly with your target profile (${matchedRole})`);
  }
  if (jobLocationLower.includes("remote")) {
    whyMatched.push(`Supports remote flexibility matching distributed preferences`);
  } else if (matchedLoc) {
    whyMatched.push(`Matches your preferred location (${job.location})`);
  }
  if (whyMatched.length === 0 && job.company) {
    whyMatched.push(`Active opportunity listed by ${job.company}`);
  }

  // 7. Suggest High-Yield Interview Prep Topics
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
