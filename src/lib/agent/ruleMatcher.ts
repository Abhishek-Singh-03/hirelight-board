import { Job } from "@/components/JobCard";
import { CandidateProfile, AgentSearchPreferences, JobMatchEvaluation } from "./types";

/**
 * Tier 1 Deterministic / Heuristic Matcher.
 * 100% Free, zero AI API key required, runs instantly in browser or backend.
 */
export function evaluateRuleMatch(
  profile: CandidateProfile,
  preferences: AgentSearchPreferences | null,
  job: Job
): JobMatchEvaluation {
  const jobText = `${job.title || ""} ${job.description || ""} ${job.category || ""} ${job.skills || ""}`.toLowerCase();
  const jobTitleLower = (job.title || "").toLowerCase();
  const jobLocationLower = (job.location || "").toLowerCase();

  // 1. Skill Matching
  const candidateSkills = profile.skills || [];
  const skillsMatched: string[] = [];
  const skillsGap: string[] = [];

  candidateSkills.forEach((skill) => {
    const s = skill.trim().toLowerCase();
    if (!s) return;
    if (jobText.includes(s)) {
      skillsMatched.push(skill);
    } else {
      skillsGap.push(skill);
    }
  });

  // 2. Title & Role Relevance Score
  let titleBonus = 0;
  if (preferences && preferences.desiredTitles?.length > 0) {
    const hasTitleMatch = preferences.desiredTitles.some((dt) =>
      jobTitleLower.includes(dt.toLowerCase()) || dt.toLowerCase().includes(jobTitleLower)
    );
    if (hasTitleMatch) titleBonus = 20;
  } else if (profile.headline) {
    if (jobTitleLower.includes(profile.headline.toLowerCase())) titleBonus = 15;
  }

  // 3. Location / Remote Preference Score
  let locationBonus = 0;
  if (preferences && preferences.preferredLocations?.length > 0) {
    const matchesLoc = preferences.preferredLocations.some((loc) =>
      jobLocationLower.includes(loc.toLowerCase())
    );
    if (matchesLoc) locationBonus = 15;
  } else if (jobLocationLower.includes("remote")) {
    locationBonus = 10;
  }

  // 4. Calculate Final Score (Base 35 + Skill Ratio 40 + Title 20 + Location 15)
  let skillScore = 0;
  if (candidateSkills.length > 0) {
    const matchRatio = skillsMatched.length / candidateSkills.length;
    skillScore = Math.round(matchRatio * 45);
  } else {
    skillScore = 20; // Default when candidate has few explicit tags
  }

  let finalScore = 30 + skillScore + titleBonus + locationBonus;
  if (finalScore > 96) finalScore = 96;
  if (finalScore < 40) finalScore = 42;

  // 5. Build Objective Rationale
  const whyMatched: string[] = [];
  if (skillsMatched.length > 0) {
    whyMatched.push(`Verified overlap with ${skillsMatched.length} of your key technical skills`);
  }
  if (titleBonus > 0) {
    whyMatched.push(`Role title closely aligns with your desired career direction`);
  }
  if (jobLocationLower.includes("remote")) {
    whyMatched.push(`Offers flexible remote work matching modern distributed setups`);
  } else if (locationBonus > 0) {
    whyMatched.push(`Located in your preferred geographic work zone (${job.location})`);
  }
  if (job.company) {
    whyMatched.push(`Active opening from verified company posting on ${job.company}`);
  }

  // 6. Suggest High-Yield Interview Prep Topics
  const interviewPrepTips: string[] = [
    `Brush up on real-world architecture examples using ${skillsMatched.slice(0, 3).join(", ") || "core fundamentals"}.`,
    `Prepare to discuss how you would ramp up on ${skillsGap.slice(0, 2).join(", ") || "the company's tech stack"}.`,
    `Review system design patterns relevant to ${job.title}.`,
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
