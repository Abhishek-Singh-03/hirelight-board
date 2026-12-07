import { useState, useEffect } from "react";
import { AppShell } from "@/components/AppShell";
import { Footer } from "@/components/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { AgentJobCard } from "@/components/agent/AgentJobCard";
import { AgentJobDetailModal } from "@/components/agent/AgentJobDetailModal";
import { AgentOnboardingModal } from "@/components/agent/AgentOnboardingModal";
import { AiSettingsModal } from "@/components/agent/AiSettingsModal";
import {
  CandidateProfile,
  AgentSearchPreferences,
  UserAiConfiguration,
  EvaluatedJobMatch,
  AgentStats,
} from "@/lib/agent/types";
import { AgentStorage } from "@/lib/agent/agentStorage";
import { evaluateRuleMatch, isOverSeniorForCandidate } from "@/lib/agent/ruleMatcher";
import { evaluateJobWithBYOK } from "@/lib/agent/aiProviderClient";
import { discoverJobsFromAllSources } from "@/lib/agent/discoveryConnectors";
import { useAuth } from "@/context/AuthContext";
import { API_BASE_URL } from "@/lib/api";
import { usePageSEO } from "@/lib/seo";
import { toast } from "@/hooks/use-toast";
import {
  Sparkles,
  Search,
  Sliders,
  KeyRound,
  RefreshCw,
  TrendingUp,
  Bookmark,
  Send,
  ChevronDown,
  Loader2,
  ShieldCheck,
  Target,
} from "lucide-react";

export default function AgentDashboard() {
  usePageSEO({
    title: "AI Job Agent | GoJobWise",
    description:
      "Your personal career assistant workspace. Automated multi-source discovery from GoJobWise, Greenhouse, Lever, and Ashby ranked transparently by skill match.",
  });

  const { user, isAuthenticated } = useAuth();

  const [profile, setProfile] = useState<CandidateProfile | null>(() => AgentStorage.getProfile(user?.token));
  const [preferences, setPreferences] = useState<AgentSearchPreferences>(() => AgentStorage.getPreferences());
  const [aiConfig, setAiConfig] = useState<UserAiConfiguration>(() => AgentStorage.getAiConfig());
  const [matches, setMatches] = useState<EvaluatedJobMatch[]>(() => AgentStorage.getCachedMatches());
  const [allRankedPool, setAllRankedPool] = useState<EvaluatedJobMatch[]>(() => AgentStorage.getCachedMatches());
  const [visibleCount, setVisibleCount] = useState<number>(20);
  const [isLoadingMore, setIsLoadingMore] = useState<boolean>(false);
  const [selectedMatch, setSelectedMatch] = useState<EvaluatedJobMatch | null>(null);

  const [onboardingOpen, setOnboardingOpen] = useState(false);
  const [aiSettingsOpen, setAiSettingsOpen] = useState(false);
  const [detailModalOpen, setDetailModalOpen] = useState(false);

  const [isSearching, setIsSearching] = useState(false);
  const [searchStatusMsg, setSearchStatusMsg] = useState("");
  const [lastSearchTime, setLastSearchTime] = useState<string | null>(null);

  const [filterScore, setFilterScore] = useState<"all" | "80" | "70">("all");
  const [filterLocation, setFilterLocation] = useState<string>("all");
  const [includeSeniorRoles, setIncludeSeniorRoles] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState("");

  const [savedJobIds, setSavedJobIds] = useState<Set<string>>(new Set());
  const [appliedJobIds, setAppliedJobIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    const rawSaved = localStorage.getItem("savedJobs");
    if (rawSaved) {
      try {
        const list: Array<{ id: string | number; status?: string }> = JSON.parse(rawSaved);
        const saved = new Set<string>();
        const applied = new Set<string>();
        list.forEach((j) => {
          const s = (j.status || "saved").toLowerCase();
          if (s === "applied" || s === "interviewing" || s === "offer") {
            applied.add(String(j.id));
          } else {
            saved.add(String(j.id));
          }
        });
        setSavedJobIds(saved);
        setAppliedJobIds(applied);
      } catch {
        // ignore storage errors
      }
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated && user?.token) {
      AgentStorage.loadProfileRemote(user.token).then((remoteProfile) => {
        if (remoteProfile) setProfile(remoteProfile);
      });
    }
  }, [isAuthenticated, user]);

  useEffect(() => {
    if (!profile) {
      const timer = setTimeout(() => setOnboardingOpen(true), 600);
      return () => clearTimeout(timer);
    }
  }, [profile]);

  const activePool = allRankedPool.length > 0 ? allRankedPool : matches;
  const stats: AgentStats = {
    jobsDiscovered: activePool.length,
    matchingProfileCount: activePool.filter((m) => m.evaluation.matchScore >= 65).length,
    jobsSaved: savedJobIds.size,
    applicationsSubmitted: appliedJobIds.size,
  };

  const runJobDiscovery = async (override?: {
    profile?: CandidateProfile;
    preferences?: AgentSearchPreferences;
    aiConfig?: UserAiConfiguration;
  }) => {
    const activeProfile = override?.profile || profile;
    const activePreferences = override?.preferences || preferences;
    const activeAiConfig = override?.aiConfig || aiConfig;

    if (!activeProfile) {
      setOnboardingOpen(true);
      return;
    }

    setIsSearching(true);
    setSearchStatusMsg(
      "Initializing multi-source discovery (GoJobWise Database + Live Greenhouse, Lever, Ashby feeds)..."
    );

    try {
      const rawJobs = await discoverJobsFromAllSources(activePreferences, (status) =>
        setSearchStatusMsg(status)
      );

      setSearchStatusMsg(
        `Scoring ${rawJobs.length.toLocaleString()} opportunities against your profile & preferences...`
      );
      await new Promise((r) => setTimeout(r, 40));

      const preRanked: EvaluatedJobMatch[] = rawJobs.map((job) => ({
        job,
        evaluation: evaluateRuleMatch(activeProfile, activePreferences, job),
        status: savedJobIds.has(String(job.id)) ? "saved" : "discovered",
      }));

      const candidateExp = activeProfile.experienceYears ?? 0;
      const levelMatchedPool =
        candidateExp <= 1 && !includeSeniorRoles
          ? preRanked.filter(
              (m) => !isOverSeniorForCandidate(m.job, candidateExp, activePreferences.maxExperience)
            )
          : preRanked;
      const basePool = levelMatchedPool.length > 0 ? levelMatchedPool : preRanked;

      const relevantPool = basePool.filter((m) => m.evaluation.matchScore >= 25);
      const sortedPool = (relevantPool.length >= 10 ? relevantPool : basePool).sort(
        (a, b) => b.evaluation.matchScore - a.evaluation.matchScore
      );

      setAllRankedPool(sortedPool);
      setVisibleCount(20);

      const initialBatch = sortedPool.slice(0, 20);

      if (activeAiConfig.isValid && activeAiConfig.apiKey) {
        setSearchStatusMsg(
          `Applying deep ${activeAiConfig.provider.toUpperCase()} AI reasoning to top matches in parallel...`
        );
        const chunkSize = 5;
        for (let i = 0; i < initialBatch.length; i += chunkSize) {
          const chunk = initialBatch.slice(i, i + chunkSize);
          await Promise.all(
            chunk.map(async (item) => {
              try {
                const aiEval = await evaluateJobWithBYOK(
                  activeProfile,
                  activePreferences,
                  item.job,
                  activeAiConfig
                );
                item.evaluation = aiEval;
              } catch {
                // Keep rule evaluation fallback
              }
            })
          );
        }
        initialBatch.sort((a, b) => b.evaluation.matchScore - a.evaluation.matchScore);
      }

      setMatches(initialBatch);
      AgentStorage.saveCachedMatches(initialBatch);
      setLastSearchTime(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));

      const matchingCount = sortedPool.filter((m) => m.evaluation.matchScore >= 70).length;
      setSearchStatusMsg(
        `Discovery complete. ${matchingCount} strong matches identified across ${rawJobs.length} listings.`
      );

      toast({
        title: "Agent Discovery Complete",
        description: `Ranked ${sortedPool.length} relevant opportunities against your skills.`,
      });
    } catch {
      toast({
        title: "Search Paused",
        description: "Encountered a network interruption. Showing cached results.",
        variant: "destructive",
      });
    } finally {
      setIsSearching(false);
    }
  };

  const handleLoadMore = async () => {
    if (isLoadingMore || visibleCount >= allRankedPool.length) return;
    setIsLoadingMore(true);

    try {
      const nextBatchSize = 10;
      const nextBatch = allRankedPool.slice(visibleCount, visibleCount + nextBatchSize);

      if (aiConfig.isValid && aiConfig.apiKey && profile) {
        const chunkSize = 5;
        for (let i = 0; i < nextBatch.length; i += chunkSize) {
          const chunk = nextBatch.slice(i, i + chunkSize);
          await Promise.all(
            chunk.map(async (item) => {
              try {
                const aiEval = await evaluateJobWithBYOK(profile, preferences, item.job, aiConfig);
                item.evaluation = aiEval;
              } catch {
                // keep deterministic evaluation
              }
            })
          );
        }
      }

      const updatedMatches = [...matches, ...nextBatch];
      setMatches(updatedMatches);
      setVisibleCount((prev) => prev + nextBatch.length);
      AgentStorage.saveCachedMatches(updatedMatches);
    } catch (e) {
      console.warn("Failed to load more jobs", e);
    } finally {
      setIsLoadingMore(false);
    }
  };

  const handleSaveToggle = async (jobId: string) => {
    const nextSaved = new Set(savedJobIds);
    const existing: Array<{ id: string | number }> = JSON.parse(localStorage.getItem("savedJobs") || "[]");
    const targetMatch = matches.find((m) => String(m.job.id) === jobId);

    if (nextSaved.has(jobId)) {
      nextSaved.delete(jobId);
      const filtered = existing.filter((j) => String(j.id) !== jobId);
      localStorage.setItem("savedJobs", JSON.stringify(filtered));

      if (isAuthenticated && user?.token) {
        try {
          await fetch(`${API_BASE_URL}/jobs/${jobId}/track`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${user.token}` },
          });
        } catch {
          // non-blocking
        }
      }
      toast({ title: "Job Removed", description: "Removed from your saved jobs." });
    } else {
      nextSaved.add(jobId);
      if (targetMatch) {
        const filtered = existing.filter((j) => String(j.id) !== jobId);
        filtered.push({ ...targetMatch.job, status: "saved" });
        localStorage.setItem("savedJobs", JSON.stringify(filtered));
      }

      if (isAuthenticated && user?.token) {
        try {
          await fetch(`${API_BASE_URL}/jobs/${jobId}/track`, {
            method: "POST",
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${user.token}` },
            body: JSON.stringify({ status: "SAVED" }),
          });
          toast({ title: "Job Saved & Synced", description: "Saved to your GoJobWise board." });
        } catch {
          toast({ title: "Saved Locally", description: "Saved to browser storage." });
        }
      } else {
        toast({
          title: "Saved Locally",
          description: "Sign in anytime to sync across devices.",
        });
      }
    }
    setSavedJobIds(nextSaved);
  };

  const handleMarkApplied = async (jobId: string, note?: string) => {
    const nextApplied = new Set(appliedJobIds);
    nextApplied.add(jobId);
    setAppliedJobIds(nextApplied);

    const existing: Array<{ id: string | number }> = JSON.parse(localStorage.getItem("savedJobs") || "[]");
    const targetMatch = matches.find((m) => String(m.job.id) === jobId);

    const filtered = existing.filter((j) => String(j.id) !== jobId);
    if (targetMatch) {
      filtered.push({ ...targetMatch.job, status: "applied", note });
    }
    localStorage.setItem("savedJobs", JSON.stringify(filtered));

    if (isAuthenticated && user?.token) {
      try {
        await fetch(`${API_BASE_URL}/jobs/${jobId}/track`, {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${user.token}` },
          body: JSON.stringify({ status: "APPLIED" }),
        });
      } catch {
        // non-blocking
      }
    }
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  };

  const isEntryCandidate = (profile?.experienceYears ?? 1) <= 1;
  const isActivelyFiltering =
    searchQuery.trim().length > 0 || filterScore !== "all" || filterLocation !== "all";

  const sourceListForFilter = isActivelyFiltering ? activePool : matches;

  const filteredMatches = sourceListForFilter.filter((m) => {
    if (isEntryCandidate && !includeSeniorRoles) {
      if (isOverSeniorForCandidate(m.job, profile?.experienceYears ?? 0, preferences.maxExperience)) {
        return false;
      }
    }
    if (filterScore === "80" && m.evaluation.matchScore < 80) return false;
    if (filterScore === "70" && m.evaluation.matchScore < 70) return false;
    if (filterLocation === "remote" && !m.job.location?.toLowerCase().includes("remote")) return false;
    if (searchQuery.trim()) {
      const tokens = searchQuery.trim().toLowerCase().split(/\s+/).filter(Boolean);
      const matchText = `${m.job.title} ${m.job.company} ${m.job.location} ${m.job.description || ""} ${m.job.skills || ""} ${m.evaluation.skillsMatched.join(" ")} ${m.evaluation.whyMatched.join(" ")}`.toLowerCase();
      if (!tokens.every((t) => matchText.includes(t))) return false;
    }
    return true;
  });

  // Aggregate top missing skills across top matches for actionable guidance
  const topGapCounts = new Map<string, number>();
  matches.slice(0, 15).forEach((m) => {
    m.evaluation.missingSkills?.forEach((s) => {
      topGapCounts.set(s, (topGapCounts.get(s) || 0) + 1);
    });
  });
  const topGaps = [...topGapCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([skill]) => skill);

  const quickPrompts = [
    {
      label: "80%+ Strong Matches",
      action: () => {
        setFilterScore("80");
        setFilterLocation("all");
      },
    },
    {
      label: "Remote Roles Only",
      action: () => {
        setFilterLocation("remote");
      },
    },
    {
      label: "Filter by Top Skill",
      action: () => {
        const firstSkill = profile?.skills?.[0] || "react";
        setSearchQuery(firstSkill);
      },
    },
    {
      label: "Reset Focus Filters",
      action: () => {
        setFilterScore("all");
        setFilterLocation("all");
        setSearchQuery("");
      },
    },
  ];

  return (
    <AppShell
      title={`${getGreeting()} — AI Job Search Agent`}
      subtitle="Multi-source discovery ranked transparently against your resume, target roles, and skill gaps."
      searchTerm={searchQuery}
      onSearchChange={setSearchQuery}
      onSearchSubmit={() => {}}
      headerActions={
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setAiSettingsOpen(true)}
            className="h-8 text-xs border-slate-200 text-slate-700"
          >
            <KeyRound className="h-3.5 w-3.5 mr-1.5 text-slate-500" />
            {aiConfig.isValid ? `BYOK: ${aiConfig.provider.toUpperCase()}` : "BYOK AI Settings"}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setOnboardingOpen(true)}
            className="h-8 text-xs border-slate-200 text-slate-700"
          >
            <Sliders className="h-3.5 w-3.5 mr-1.5 text-slate-500" /> Resume &amp; Preferences
          </Button>
          <Button
            size="sm"
            onClick={() => runJobDiscovery()}
            disabled={isSearching}
            className="h-8 text-xs bg-slate-900 hover:bg-slate-800 text-white"
          >
            <RefreshCw className={`h-3.5 w-3.5 mr-1.5 ${isSearching ? "animate-spin" : ""}`} />
            {isSearching ? "Discovering..." : "Run Discovery"}
          </Button>
        </div>
      }
    >
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Metrics Summary */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
          <div className="surface-card p-4">
            <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
              <span>Ranked Pool</span>
              <Search className="h-3.5 w-3.5 text-slate-400" />
            </div>
            <div className="mt-1.5 text-2xl font-semibold text-slate-900 tabular-nums">
              {stats.jobsDiscovered}
            </div>
          </div>
          <div className="surface-card p-4">
            <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
              <span>Strong Matches (65%+)</span>
              <TrendingUp className="h-3.5 w-3.5 text-indigo-600" />
            </div>
            <div className="mt-1.5 text-2xl font-semibold text-indigo-600 tabular-nums">
              {stats.matchingProfileCount}
            </div>
          </div>
          <div className="surface-card p-4">
            <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
              <span>Saved Shortlist</span>
              <Bookmark className="h-3.5 w-3.5 text-slate-400" />
            </div>
            <div className="mt-1.5 text-2xl font-semibold text-slate-900 tabular-nums">
              {stats.jobsSaved}
            </div>
          </div>
          <div className="surface-card p-4">
            <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
              <span>Applied</span>
              <Send className="h-3.5 w-3.5 text-emerald-600" />
            </div>
            <div className="mt-1.5 text-2xl font-semibold text-emerald-600 tabular-nums">
              {stats.applicationsSubmitted}
            </div>
          </div>
        </div>

        {/* Workspace Split: Left Context + Prompts, Right Ranked Stream */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Assistant Context Column */}
          <aside className="lg:col-span-4 space-y-4">
            <div className="surface-card p-4 space-y-3.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-indigo-600" />
                  <h2 className="text-sm font-semibold text-slate-900">Candidate Brief</h2>
                </div>
                <span className="text-[11px] text-slate-400">
                  {lastSearchTime ? `Updated ${lastSearchTime}` : "Ready"}
                </span>
              </div>

              <div className="space-y-1">
                <div className="text-sm font-medium text-slate-900">
                  {profile?.headline || "Set up your resume profile"}
                </div>
                <p className="text-xs text-slate-500">
                  {profile?.experienceYears === 0
                    ? "0 yrs (Fresher / Entry-level)"
                    : `Exp: ${preferences.minExperience}–${preferences.maxExperience} yrs`}{" "}
                  &bull; {aiConfig.isValid ? `BYOK ${aiConfig.provider.toUpperCase()}` : "Deterministic Matcher"}
                </p>
              </div>

              <div className="space-y-1.5">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Target Roles &amp; Locations
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {preferences.desiredTitles.slice(0, 3).map((t) => (
                    <Badge key={t} variant="secondary" className="text-[11px] bg-slate-100 text-slate-700 font-medium">
                      {t}
                    </Badge>
                  ))}
                  {preferences.preferredLocations.slice(0, 2).map((l) => (
                    <Badge key={l} variant="outline" className="text-[11px] border-slate-200 text-slate-600 font-normal">
                      {l}
                    </Badge>
                  ))}
                </div>
              </div>

              {topGaps.length > 0 && (
                <div className="pt-2 border-t border-slate-100 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    <Target className="h-3.5 w-3.5 text-amber-500" />
                    <span>Common Skill Gaps</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {topGaps.map((g) => (
                      <span
                        key={g}
                        className="px-2 py-0.5 rounded bg-amber-50 border border-amber-200/80 text-amber-800 text-[11px] font-medium"
                      >
                        {g}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-2 border-t border-slate-100 flex items-center gap-2 text-[11px] text-slate-500">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                <span>API keys stay private in browser storage.</span>
              </div>
            </div>

            {/* Quick Assistant Prompts */}
            <div className="surface-card p-4 space-y-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Quick Focus Filters
              </h3>
              <div className="grid grid-cols-1 gap-1.5">
                {quickPrompts.map((qp) => (
                  <button
                    key={qp.label}
                    type="button"
                    onClick={qp.action}
                    className="w-full text-left px-3 py-2 rounded-lg border border-slate-200 bg-slate-50/70 hover:bg-indigo-50/60 hover:border-indigo-200 text-xs font-medium text-slate-700 transition-colors"
                  >
                    {qp.label}
                  </button>
                ))}
              </div>
            </div>

            {searchStatusMsg && (
              <div className="p-3 rounded-xl bg-white border border-slate-200 text-xs text-slate-600 leading-relaxed">
                {searchStatusMsg}
              </div>
            )}
          </aside>

          {/* Right Ranked Opportunities Stream */}
          <section className="lg:col-span-8 space-y-4 min-w-0">
            <div className="surface-card p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative flex-1">
                <Search className="h-3.5 w-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <Input
                  placeholder="Filter by role, company, location, or skill..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="h-8 pl-8 text-xs bg-slate-50 border-slate-200"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs">
                  {(["all", "80", "70"] as const).map((tier) => (
                    <button
                      key={tier}
                      type="button"
                      onClick={() => setFilterScore(tier)}
                      className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                        filterScore === tier
                          ? "bg-white text-slate-900 shadow-sm"
                          : "text-slate-500 hover:text-slate-900"
                      }`}
                    >
                      {tier === "all" ? "All" : `${tier}%+`}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setFilterLocation(filterLocation === "remote" ? "all" : "remote")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                    filterLocation === "remote"
                      ? "bg-slate-900 text-white border-slate-900"
                      : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  Remote Only
                </button>

                {isEntryCandidate && (
                  <button
                    type="button"
                    onClick={() => setIncludeSeniorRoles((prev) => !prev)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                      !includeSeniorRoles
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    {includeSeniorRoles ? "Showing All Levels" : "Entry / Fresher Only"}
                  </button>
                )}
              </div>
            </div>

            {filteredMatches.length > 0 ? (
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-3.5">
                  {filteredMatches.map((match) => (
                    <AgentJobCard
                      key={match.job.id}
                      match={match}
                      isSaved={savedJobIds.has(String(match.job.id))}
                      onSaveToggle={handleSaveToggle}
                      onOpenDetails={(m) => {
                        setSelectedMatch(m);
                        setDetailModalOpen(true);
                      }}
                    />
                  ))}
                </div>

                {allRankedPool.length > matches.length && (
                  <div className="flex flex-col items-center justify-center pt-2 space-y-2">
                    <p className="text-xs text-slate-500 tabular-nums">
                      Showing {matches.length} of {allRankedPool.length} ranked opportunities
                    </p>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleLoadMore}
                      disabled={isLoadingMore}
                      className="text-xs border-slate-200"
                    >
                      {isLoadingMore ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 mr-2 animate-spin" />
                          Evaluating next batch...
                        </>
                      ) : (
                        <>
                          Load Next 10 Matches <ChevronDown className="h-3.5 w-3.5 ml-1.5" />
                        </>
                      )}
                    </Button>
                  </div>
                )}
              </div>
            ) : (
              <Card className="p-10 text-center rounded-xl border-dashed border-slate-300 bg-white">
                <CardContent className="space-y-3 pt-2">
                  <div className="mx-auto h-11 w-11 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
                    <Search className="h-5 w-5" />
                  </div>
                  <h4 className="font-semibold text-sm text-slate-900">
                    No matching opportunities loaded yet
                  </h4>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto">
                    Upload your resume and click Run Discovery to score live jobs from GoJobWise and integrated boards.
                  </p>
                  <Button
                    onClick={() => runJobDiscovery()}
                    className="bg-slate-900 hover:bg-slate-800 text-white text-xs"
                  >
                    Run Discovery Search
                  </Button>
                </CardContent>
              </Card>
            )}
          </section>
        </div>
      </main>

      <AgentOnboardingModal
        open={onboardingOpen}
        onOpenChange={setOnboardingOpen}
        initialProfile={profile}
        initialPreferences={preferences}
        initialAiConfig={aiConfig}
        onComplete={({ profile: newProfile, preferences: newPrefs, aiConfig: newAi }) => {
          setProfile(newProfile);
          setPreferences(newPrefs);
          setAiConfig(newAi);
          AgentStorage.saveProfile(newProfile, user?.token);
          AgentStorage.savePreferences(newPrefs, user?.token);
          AgentStorage.saveAiConfig(newAi, user?.token);
          runJobDiscovery({ profile: newProfile, preferences: newPrefs, aiConfig: newAi });
        }}
      />

      <AiSettingsModal
        open={aiSettingsOpen}
        onOpenChange={setAiSettingsOpen}
        config={aiConfig}
        onSave={(newConfig) => {
          setAiConfig(newConfig);
          AgentStorage.saveAiConfig(newConfig, user?.token);
        }}
        onDelete={() => {
          AgentStorage.deleteAiConfig(user?.token);
          setAiConfig({ provider: "groq", apiKey: "", isValid: false });
        }}
      />

      <AgentJobDetailModal
        match={selectedMatch}
        open={detailModalOpen}
        onOpenChange={setDetailModalOpen}
        isSaved={selectedMatch ? savedJobIds.has(String(selectedMatch.job.id)) : false}
        isApplied={selectedMatch ? appliedJobIds.has(String(selectedMatch.job.id)) : false}
        onSaveToggle={handleSaveToggle}
        onMarkApplied={handleMarkApplied}
      />

      <Footer />
    </AppShell>
  );
}
