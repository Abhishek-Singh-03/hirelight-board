import { useState, useEffect } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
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
import { evaluateRuleMatch } from "@/lib/agent/ruleMatcher";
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
  Building2,
  CheckCircle2,
  AlertCircle,
  Filter,
  ShieldCheck,
  Zap,
  ChevronDown,
  Loader2,
} from "lucide-react";

export default function AgentDashboard() {
  usePageSEO({
    title: "AI Job Agent | GoJobWise",
    description: "Your personal AI agent for finding the right job. Automated discovery from Greenhouse, Lever, Ashby, and verified tech listings.",
  });

  const { user, isAuthenticated } = useAuth();

  // State
  const [profile, setProfile] = useState<CandidateProfile | null>(() => AgentStorage.getProfile(user?.token));
  const [preferences, setPreferences] = useState<AgentSearchPreferences>(() => AgentStorage.getPreferences());
  const [aiConfig, setAiConfig] = useState<UserAiConfiguration>(() => AgentStorage.getAiConfig());
  const [matches, setMatches] = useState<EvaluatedJobMatch[]>(() => AgentStorage.getCachedMatches());
  const [allRankedPool, setAllRankedPool] = useState<EvaluatedJobMatch[]>(() => AgentStorage.getCachedMatches());
  const [visibleCount, setVisibleCount] = useState<number>(20);
  const [isLoadingMore, setIsLoadingMore] = useState<boolean>(false);
  const [selectedMatch, setSelectedMatch] = useState<EvaluatedJobMatch | null>(null);

  // Modals
  const [onboardingOpen, setOnboardingOpen] = useState(false);
  const [aiSettingsOpen, setAiSettingsOpen] = useState(false);
  const [detailModalOpen, setDetailModalOpen] = useState(false);

  // Search Engine Status
  const [isSearching, setIsSearching] = useState(false);
  const [searchStatusMsg, setSearchStatusMsg] = useState("");
  const [lastSearchTime, setLastSearchTime] = useState<string | null>(null);

  // Filters
  const [filterScore, setFilterScore] = useState<"all" | "80" | "70">("all");
  const [filterLocation, setFilterLocation] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Tracked Jobs (Saved / Applied)
  const [savedJobIds, setSavedJobIds] = useState<Set<string>>(new Set());
  const [appliedJobIds, setAppliedJobIds] = useState<Set<string>>(new Set());

  // Load Initial Saved & Applied from localStorage / Backend
  useEffect(() => {
    const rawSaved = localStorage.getItem("savedJobs");
    if (rawSaved) {
      try {
        const list: any[] = JSON.parse(rawSaved);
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
      } catch (e) { }
    }
  }, []);

  // Sync profile if user is authenticated
  useEffect(() => {
    if (isAuthenticated && user?.token) {
      AgentStorage.loadProfileRemote(user.token).then((remoteProfile) => {
        if (remoteProfile) setProfile(remoteProfile);
      });
    }
  }, [isAuthenticated, user]);

  // Trigger Onboarding if no profile exists
  useEffect(() => {
    if (!profile) {
      const timer = setTimeout(() => setOnboardingOpen(true), 600);
      return () => clearTimeout(timer);
    }
  }, [profile]);

  // Calculate dynamic stats
  const activePool = allRankedPool.length > 0 ? allRankedPool : matches;
  const stats: AgentStats = {
    jobsDiscovered: activePool.length,
    matchingProfileCount: activePool.filter((m) => m.evaluation.matchScore >= 65).length,
    jobsSaved: savedJobIds.size,
    applicationsSubmitted: appliedJobIds.size,
  };

  // Run Real Discovery Engine (Fast Pre-Rank + Top 20 Parallel AI)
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
    setSearchStatusMsg("Initializing multi-source discovery (GoJobWise Database + Live Greenhouse, Lever, Ashby feeds)...");

    try {
      // 1. Fetch available jobs from both internal database & live external company feeds tailored to user's target roles
      const rawJobs = await discoverJobsFromAllSources(activePreferences, (status) => setSearchStatusMsg(status));

      setSearchStatusMsg(`Scoring ${rawJobs.length.toLocaleString()} opportunities against your profile & preferences...`);
      await new Promise((r) => setTimeout(r, 40));

      // 2. High-speed in-memory pre-ranking (< 100ms for 2,000+ jobs)
      const preRanked: EvaluatedJobMatch[] = rawJobs.map((job) => ({
        job,
        evaluation: evaluateRuleMatch(activeProfile, activePreferences, job),
        status: savedJobIds.has(String(job.id)) ? "saved" : "discovered",
      }));

      // Keep genuinely relevant jobs (>= 25% alignment) sorted highest-first
      const relevantPool = preRanked.filter((m) => m.evaluation.matchScore >= 25);
      const sortedPool = (relevantPool.length >= 10 ? relevantPool : preRanked).sort(
        (a, b) => b.evaluation.matchScore - a.evaluation.matchScore
      );

      setAllRankedPool(sortedPool);
      setVisibleCount(20);

      // 3. Process the first batch (top 20 jobs) with highest matches on top
      const initialBatch = sortedPool.slice(0, 20);

      if (activeAiConfig.isValid && activeAiConfig.apiKey) {
        setSearchStatusMsg(`Applying deep ${activeAiConfig.provider.toUpperCase()} AI reasoning to top matches in parallel...`);
        // Parallel batches of 5 for ultra-fast response
        const chunkSize = 5;
        for (let i = 0; i < initialBatch.length; i += chunkSize) {
          const chunk = initialBatch.slice(i, i + chunkSize);
          await Promise.all(
            chunk.map(async (item) => {
              try {
                const aiEval = await evaluateJobWithBYOK(activeProfile, activePreferences, item.job, activeAiConfig);
                item.evaluation = aiEval;
              } catch (e) {
                // Keep rule evaluation fallback
              }
            })
          );
        }
        // Re-sort initial batch to guarantee highest match is #1 on top
        initialBatch.sort((a, b) => b.evaluation.matchScore - a.evaluation.matchScore);
      }

      setMatches(initialBatch);
      AgentStorage.saveCachedMatches(initialBatch);
      setLastSearchTime(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));

      const matchingCount = sortedPool.filter((m) => m.evaluation.matchScore >= 70).length;
      setSearchStatusMsg(`Discovery complete. ${matchingCount} strong matches identified across ${rawJobs.length} listings!`);

      toast({
        title: "Agent Discovery Complete",
        description: `Ranked ${sortedPool.length} relevant opportunities. Top matches ready with highest scores first!`,
      });
    } catch (err: any) {
      toast({
        title: "Search Paused",
        description: "Encountered a network interruption while retrieving listings. Falling back to cached results.",
        variant: "destructive",
      });
    } finally {
      setIsSearching(false);
    }
  };

  // Load Next Batch of Opportunities (Paginated Infinite Flow)
  const handleLoadMore = async () => {
    if (isLoadingMore || visibleCount >= allRankedPool.length) return;
    setIsLoadingMore(true);

    try {
      const nextBatchSize = 10;
      const nextBatch = allRankedPool.slice(visibleCount, visibleCount + nextBatchSize);

      if (aiConfig.isValid && aiConfig.apiKey) {
        const chunkSize = 5;
        for (let i = 0; i < nextBatch.length; i += chunkSize) {
          const chunk = nextBatch.slice(i, i + chunkSize);
          await Promise.all(
            chunk.map(async (item) => {
              try {
                const aiEval = await evaluateJobWithBYOK(profile, preferences, item.job, aiConfig);
                item.evaluation = aiEval;
              } catch (e) { }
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

  // Save / Unsave Job
  const handleSaveToggle = async (jobId: string) => {
    const nextSaved = new Set(savedJobIds);
    const existing = JSON.parse(localStorage.getItem("savedJobs") || "[]");
    const targetMatch = matches.find((m) => String(m.job.id) === jobId);

    if (nextSaved.has(jobId)) {
      nextSaved.delete(jobId);
      const filtered = existing.filter((j: any) => String(j.id) !== jobId);
      localStorage.setItem("savedJobs", JSON.stringify(filtered));

      if (isAuthenticated && user?.token) {
        try {
          await fetch(`${API_BASE_URL}/jobs/${jobId}/track`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${user.token}` },
          });
        } catch (e) { }
      }

      toast({ title: "Job Removed", description: "Removed from your saved jobs." });
    } else {
      nextSaved.add(jobId);
      if (targetMatch) {
        existing.push({ ...targetMatch.job, status: "saved" });
        localStorage.setItem("savedJobs", JSON.stringify(existing));
      }

      if (isAuthenticated && user?.token) {
        try {
          await fetch(`${API_BASE_URL}/jobs/${jobId}/track`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${user.token}`,
            },
            body: JSON.stringify({ status: "SAVED" }),
          });
          toast({ title: "Job Saved & Synced", description: "Opportunity saved to your GoJobWise account." });
        } catch (e) {
          toast({ title: "Saved Locally", description: "Saved to device storage." });
        }
      } else {
        toast({
          title: "Saved Locally (Guest Mode)",
          description: "Sign in anytime to sync across devices and access your full Kanban board!",
        });
      }
    }
    setSavedJobIds(nextSaved);
  };

  // Mark as Applied
  const handleMarkApplied = async (jobId: string, note?: string) => {
    const nextApplied = new Set(appliedJobIds);
    nextApplied.add(jobId);
    setAppliedJobIds(nextApplied);

    const existing = JSON.parse(localStorage.getItem("savedJobs") || "[]");
    const targetMatch = matches.find((m) => String(m.job.id) === jobId);

    const filtered = existing.filter((j: any) => String(j.id) !== jobId);
    if (targetMatch) {
      filtered.push({ ...targetMatch.job, status: "applied", note });
    }
    localStorage.setItem("savedJobs", JSON.stringify(filtered));

    if (isAuthenticated && user?.token) {
      try {
        await fetch(`${API_BASE_URL}/jobs/${jobId}/track`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${user.token}`,
          },
          body: JSON.stringify({ status: "APPLIED" }),
        });
      } catch (e) { }
    }
  };

  // Dynamic time-of-day greeting
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  };

  // Filtered List
  const filteredMatches = matches.filter((m) => {
    if (filterScore === "80" && m.evaluation.matchScore < 80) return false;
    if (filterScore === "70" && m.evaluation.matchScore < 70) return false;
    if (filterLocation === "remote" && !m.job.location?.toLowerCase().includes("remote")) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const matchText = `${m.job.title} ${m.job.company} ${m.job.location}`.toLowerCase();
      if (!matchText.includes(q)) return false;
    }
    return true;
  });

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <Header searchTerm="" onSearchChange={() => { }} onSearchSubmit={() => { }} />

      <main className="flex-1 container mx-auto px-4 py-6 sm:py-8 max-w-6xl space-y-6">
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-border">
          <div className="space-y-1">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
              {getGreeting()} — Job Match Dashboard
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Personalized job recommendations ranked from GoJobWise and company career boards.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:flex items-center gap-2 shrink-0 w-full md:w-auto">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setAiSettingsOpen(true)}
              className="text-xs"
            >
              <KeyRound className="h-3.5 w-3.5 mr-1.5" />
              {aiConfig.isValid ? "AI Key Active" : "AI Settings"}
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setOnboardingOpen(true)}
              className="text-xs"
            >
              <Sliders className="h-3.5 w-3.5 mr-1.5" /> Update Resume
            </Button>
          </div>
        </div>

        {/* 4 Summary Stat Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
          <Card className="rounded-lg border-border bg-card">
            <CardContent className="p-3.5 sm:p-4">
              <span className="text-[11px] text-muted-foreground font-medium uppercase tracking-wide block">
                Matched Pool
              </span>
              <div className="mt-1.5 flex items-baseline justify-between">
                <span className="text-xl sm:text-2xl font-bold text-foreground">{stats.jobsDiscovered}</span>
                <Search className="h-4 w-4 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-lg border-border bg-card">
            <CardContent className="p-3.5 sm:p-4">
              <span className="text-[11px] text-muted-foreground font-medium uppercase tracking-wide block">
                Strong Matches
              </span>
              <div className="mt-1.5 flex items-baseline justify-between">
                <span className="text-xl sm:text-2xl font-bold text-primary">
                  {stats.matchingProfileCount}
                </span>
                <TrendingUp className="h-4 w-4 text-primary" />
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-lg border-border bg-card">
            <CardContent className="p-3.5 sm:p-4">
              <span className="text-[11px] text-muted-foreground font-medium uppercase tracking-wide block">
                Saved Jobs
              </span>
              <div className="mt-1.5 flex items-baseline justify-between">
                <span className="text-xl sm:text-2xl font-bold text-foreground">{stats.jobsSaved}</span>
                <Bookmark className="h-4 w-4 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-lg border-border bg-card">
            <CardContent className="p-3.5 sm:p-4">
              <span className="text-[11px] text-muted-foreground font-medium uppercase tracking-wide block">
                Applied
              </span>
              <div className="mt-1.5 flex items-baseline justify-between">
                <span className="text-xl sm:text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                  {stats.applicationsSubmitted}
                </span>
                <Send className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Profile Summary & Search Action */}
        <Card className="rounded-xl border border-border bg-card p-4 sm:p-5">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="space-y-2 w-full md:w-auto">
              <div className="flex items-center justify-between sm:justify-start gap-3">
                <div>
                  <h2 className="text-base sm:text-lg font-semibold text-foreground">
                    {profile?.headline || "Job Search Profile"}
                  </h2>
                  <span className="text-xs text-muted-foreground">
                    {isSearching ? "Searching listings..." : "Ready"} &bull; Last updated: {lastSearchTime || "Not run yet"}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5 text-xs pt-1">
                <Badge variant="secondary" className="font-normal">
                  Roles: {preferences.desiredTitles.slice(0, 3).join(", ")}
                </Badge>
                <Badge variant="secondary" className="font-normal">
                  Locations: {preferences.preferredLocations.slice(0, 2).join(", ")}
                </Badge>
                <Badge variant="secondary" className="font-normal">
                  Exp: {preferences.minExperience}-{preferences.maxExperience} Yrs
                </Badge>
                <Badge variant="outline" className="font-normal">
                  {aiConfig.isValid ? `AI: ${aiConfig.provider.toUpperCase()}` : "Built-in Free Matcher"}
                </Badge>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full md:w-auto shrink-0">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setOnboardingOpen(true)}
                className="w-full sm:w-auto text-xs"
              >
                Edit Preferences
              </Button>

              <Button
                size="sm"
                onClick={() => runJobDiscovery()}
                disabled={isSearching}
                className="w-full sm:w-auto text-xs"
              >
                <RefreshCw className={`h-3.5 w-3.5 mr-1.5 ${isSearching ? "animate-spin" : ""}`} />
                {isSearching ? "Searching..." : "Find Matching Jobs"}
              </Button>
            </div>
          </div>

          {searchStatusMsg && (
            <div className="mt-3 p-2.5 rounded-lg bg-muted/40 border border-border text-xs text-muted-foreground truncate">
              {searchStatusMsg}
            </div>
          )}
        </Card>

        {/* Results Section */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base sm:text-lg font-semibold text-foreground">
                Matching Jobs ({filteredMatches.length})
              </h3>
              <p className="text-xs text-muted-foreground">
                Sorted by skill overlap and role match score.
              </p>
            </div>

            {/* Filter controls */}
            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
              <div className="relative w-full sm:w-48">
                <Search className="h-3.5 w-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Filter title or company..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="h-9 sm:h-8 pl-8 text-xs w-full"
                />
              </div>

              <div className="flex items-center space-x-1 p-0.5 bg-muted border border-border rounded-lg text-xs overflow-x-auto max-w-full">
                <button
                  type="button"
                  onClick={() => setFilterScore("all")}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium shrink-0 ${
                    filterScore === "all" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground"
                  }`}
                >
                  All
                </button>
                <button
                  type="button"
                  onClick={() => setFilterScore("80")}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium shrink-0 ${
                    filterScore === "80" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground"
                  }`}
                >
                  80%+
                </button>
                <button
                  type="button"
                  onClick={() => setFilterScore("70")}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium shrink-0 ${
                    filterScore === "70" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground"
                  }`}
                >
                  70%+
                </button>
              </div>

              <button
                type="button"
                onClick={() => setFilterLocation(filterLocation === "remote" ? "all" : "remote")}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border shrink-0 ${
                  filterLocation === "remote"
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-background text-muted-foreground border-border hover:text-foreground"
                }`}
              >
                Remote Only
              </button>
            </div>
          </div>

          {/* Job List Feed */}
          {filteredMatches.length > 0 ? (
            <div className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                <div className="flex flex-col items-center justify-center pt-4 pb-2 space-y-2">
                  <p className="text-xs text-muted-foreground">
                    Showing {matches.length} of {allRankedPool.length} matching jobs
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleLoadMore}
                    disabled={isLoadingMore}
                    className="text-xs"
                  >
                    {isLoadingMore ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 mr-2 animate-spin" />
                        Loading more...
                      </>
                    ) : (
                      <>
                        Load Next 10 Jobs <ChevronDown className="h-3.5 w-3.5 ml-1.5" />
                      </>
                    )}
                  </Button>
                </div>
              )}
            </div>
          ) : (
            /* Empty State */
            <Card className="p-12 text-center rounded-2xl border-dashed border-border bg-muted/20">
              <div className="mx-auto h-12 w-12 rounded-full bg-muted flex items-center justify-center text-muted-foreground mb-3">
                <Search className="h-6 w-6" />
              </div>
              <h4 className="font-semibold text-base">No matching opportunities found yet</h4>
              <p className="text-xs text-muted-foreground max-w-sm mx-auto mt-1 mb-4">
                Click "Find Jobs for Me" above to run an automated search across GoJobWise and verified company boards.
              </p>
              <Button onClick={() => runJobDiscovery()} className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs">
                Run First Discovery Search
              </Button>
            </Card>
          )}
        </div>
      </main>

      {/* Onboarding / Setup Modal */}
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

      {/* BYOK Settings Modal */}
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

      {/* Match Details Modal */}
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
    </div>
  );
}
