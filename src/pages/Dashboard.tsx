import { useState, useEffect } from "react";
import { useSearchParams, useNavigate, Link } from "react-router-dom";
import { AppShell } from "@/components/AppShell";
import { Footer } from "@/components/Footer";
import { JobCard, Job } from "@/components/JobCard";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Trash2,
  TrendingUp,
  Eye,
  EyeOff,
  Compass,
  Kanban,
  Bookmark,
  LayoutDashboard,
  Sparkles,
  Layers,
  Search,
  Trophy,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { useAuth } from "@/context/AuthContext";
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  ResponsiveContainer,
  Legend,
  Tooltip,
} from "recharts";
import { Textarea } from "@/components/ui/textarea";
import confetti from "canvas-confetti";
import { usePageSEO } from "@/lib/seo";
import { API_BASE_URL } from "@/lib/api";
import { AgentStorage } from "@/lib/agent/agentStorage";
import { EvaluatedJobMatch } from "@/lib/agent/types";

type StageKey = "saved" | "applied" | "interviewing" | "offer" | "rejected";
type TrackedJob = Job & { status?: StageKey };
type DashboardTab = "overview" | "compass" | "board" | "saved";

const defaultRadarData = [
  { subject: "React / Frontend", me: 85, ideal: 90, fullMark: 100 },
  { subject: "Backend / APIs", me: 40, ideal: 70, fullMark: 100 },
  { subject: "System Design", me: 20, ideal: 60, fullMark: 100 },
  { subject: "CSS / UI", me: 95, ideal: 75, fullMark: 100 },
  { subject: "Git / CI/CD", me: 60, ideal: 80, fullMark: 100 },
  { subject: "Communication", me: 90, ideal: 85, fullMark: 100 },
];

const Dashboard = () => {
  usePageSEO({
    title: "Career Command Center | GoJobWise",
    description:
      "Track applications with a Kanban pipeline, inspect Career Compass skill gap analytics, and review recommended roles.",
  });

  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const urlTab = searchParams.get("tab");
  const initialTab: DashboardTab =
    urlTab === "compass" || urlTab === "board" || urlTab === "saved" ? urlTab : "overview";

  const [activeSection, setActiveSection] = useState<DashboardTab>(initialTab);
  const [savedJobs, setSavedJobs] = useState<TrackedJob[]>([]);
  const [showOfferModal, setShowOfferModal] = useState<TrackedJob | null>(null);
  const [experienceText, setExperienceText] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [radarData, setRadarData] = useState(defaultRadarData);
  const [activeMobileStage, setActiveMobileStage] = useState<StageKey>("saved");
  const [agentMatches] = useState<EvaluatedJobMatch[]>(() => AgentStorage.getCachedMatches());
  const { user } = useAuth();
  const agentProfile = AgentStorage.getProfile(user?.token);

  useEffect(() => {
    const t = searchParams.get("tab");
    if (t === "compass" || t === "board" || t === "saved") setActiveSection(t);
    else setActiveSection("overview");
  }, [searchParams]);

  const switchSection = (tab: DashboardTab) => {
    setActiveSection(tab);
    if (tab === "overview") setSearchParams({});
    else setSearchParams({ tab });
  };

  useEffect(() => {
    if (user?.token) {
      fetch(`${API_BASE_URL}/jobs/tracked`, {
        headers: { Authorization: `Bearer ${user.token}` },
      })
        .then((res) => res.json())
        .then((data) => {
          const mapped = data.map((j: TrackedJob) => ({
            ...j,
            status: j.status ? (j.status.toLowerCase() as StageKey) : "saved",
          }));
          setSavedJobs(mapped);
        })
        .catch(() => {
          const jobs = JSON.parse(localStorage.getItem("savedJobs") || "[]");
          setSavedJobs(jobs);
        });
    } else {
      const jobs = JSON.parse(localStorage.getItem("savedJobs") || "[]");
      setSavedJobs(jobs);
    }

    const userId = user?.userId;
    if (userId) {
      fetch(`${API_BASE_URL}/talent/${userId}`)
        .then((res) => res.json())
        .then((u) => {
          try {
            const parsedSkills = JSON.parse(u.skills);
            if (parsedSkills && Object.keys(parsedSkills).length > 0) {
              const dynamicRadar = Object.keys(parsedSkills).map((subject) => ({
                subject,
                me: parsedSkills[subject],
                ideal: 85,
                fullMark: 100,
              }));
              setRadarData(dynamicRadar);
            }
          } catch {
            // Keep default skills radar
          }
        })
        .catch(() => {});
    }
  }, [user]);

  const handleRemove = async (jobId: string) => {
    if (user?.token) {
      try {
        const res = await fetch(`${API_BASE_URL}/jobs/${jobId}/track`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${user.token}` },
        });
        if (!res.ok) throw new Error("Failed");
      } catch (err) {
        console.error("Job delete sync failed:", err);
      }
    }
    const updated = savedJobs.filter((j) => j.id !== jobId);
    setSavedJobs(updated);
    localStorage.setItem("savedJobs", JSON.stringify(updated));
    toast({ title: "Role removed", description: "Removed from your tracker." });
  };

  const moveJob = async (jobId: string, status: StageKey) => {
    if (status === "offer") {
      confetti({
        particleCount: 120,
        spread: 65,
        origin: { y: 0.6 },
        colors: ["#059669", "#4f46e5", "#10b981"],
      });
      const job = savedJobs.find((j) => j.id === jobId);
      if (job) {
        setTimeout(() => setShowOfferModal(job), 1200);
      }
    }

    if (user?.token) {
      try {
        await fetch(`${API_BASE_URL}/jobs/${jobId}/stage?status=${status.toUpperCase()}`, {
          method: "POST",
          headers: { Authorization: `Bearer ${user.token}` },
        });
      } catch (err) {
        console.error("Status sync failed:", err);
      }
    }

    const updated = savedJobs.map((j) => (j.id === jobId ? { ...j, status } : j));
    setSavedJobs(updated);
    localStorage.setItem("savedJobs", JSON.stringify(updated));
  };

  const handleDrop = (e: React.DragEvent, status: StageKey) => {
    e.preventDefault();
    const jobId = e.dataTransfer.getData("jobId");
    if (jobId) moveJob(jobId, status);
  };

  const submitExperience = async () => {
    if (!showOfferModal) return;
    if (experienceText.trim().length < 50) {
      toast({
        title: "Too short",
        description: "Please write at least 50 characters to help peers.",
        variant: "destructive",
      });
      return;
    }

    const authRaw = localStorage.getItem("hl_auth");
    if (!authRaw) return;
    const auth = JSON.parse(authRaw);

    try {
      const res = await fetch(`${API_BASE_URL}/community`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${auth.token}`,
        },
        body: JSON.stringify({
          jobTitle: showOfferModal.title,
          company: showOfferModal.company || "Company",
          text: experienceText.trim(),
          type: "offer",
          anonymous: isAnonymous,
        }),
      });
      if (!res.ok) throw new Error("Failed");
      setShowOfferModal(null);
      setExperienceText("");
      setIsAnonymous(false);
      toast({ title: "Story Published", description: "Thank you for contributing to the community." });
    } catch {
      toast({ title: "Submission Failed", description: "Please try again.", variant: "destructive" });
    }
  };

  const saved = savedJobs.filter((j) => !j.status || j.status === "saved");
  const applied = savedJobs.filter((j) => j.status === "applied");
  const interviewing = savedJobs.filter((j) => j.status === "interviewing");
  const offers = savedJobs.filter((j) => j.status === "offer");
  const rejected = savedJobs.filter((j) => j.status === "rejected");

  const getGreeting = () => {
    const h = new Date().getHours();
    if (h < 12) return "Good morning";
    if (h < 17) return "Good afternoon";
    return "Good evening";
  };

  const columns: Array<{ key: StageKey; label: string; list: TrackedJob[]; dotClass: string }> = [
    { key: "saved", label: "Saved", list: saved, dotClass: "bg-slate-400" },
    { key: "applied", label: "Applied", list: applied, dotClass: "bg-blue-500" },
    { key: "interviewing", label: "Interviewing", list: interviewing, dotClass: "bg-amber-500" },
    { key: "offer", label: "Offer", list: offers, dotClass: "bg-emerald-500" },
    { key: "rejected", label: "Rejected", list: rejected, dotClass: "bg-red-500" },
  ];

  // Extract lowest gaps from radarData
  const gapSubjects = [...radarData]
    .sort((a, b) => (a.me - a.ideal) - (b.me - b.ideal))
    .slice(0, 2);

  return (
    <AppShell
      title={`${getGreeting()}, ${user?.name || "Explorer"}`}
      subtitle="Your career command center — track applications, inspect skill readiness, and act on high-fit matches."
      headerActions={
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => navigate("/?view=swipe#jobs")} className="h-8 text-xs border-slate-200">
            <Layers className="h-3.5 w-3.5 mr-1.5" /> Discover Swipe
          </Button>
          <Button size="sm" onClick={() => navigate("/agent")} className="h-8 text-xs bg-slate-900 hover:bg-slate-800 text-white">
            <Sparkles className="h-3.5 w-3.5 mr-1.5" /> AI Job Agent
          </Button>
        </div>
      }
    >
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Sub-navigation Tabs */}
        <div className="flex overflow-x-auto gap-1.5 border-b border-slate-200 pb-3">
          {[
            { id: "overview" as const, label: "Overview", icon: LayoutDashboard },
            { id: "compass" as const, label: "Career Compass", icon: Compass },
            { id: "board" as const, label: `My Applications (${savedJobs.length})`, icon: Kanban },
            { id: "saved" as const, label: `Saved Jobs (${saved.length})`, icon: Bookmark },
          ].map((t) => {
            const active = activeSection === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => switchSection(t.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium shrink-0 transition-colors ${
                  active
                    ? "bg-slate-900 text-white"
                    : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                <t.icon className="h-3.5 w-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* OVERVIEW TAB */}
        {activeSection === "overview" && (
          <div className="space-y-6">
            {/* Key Metrics */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="surface-card p-4">
                <span className="text-xs font-medium text-slate-500">Saved Roles</span>
                <div className="mt-1 text-2xl font-semibold text-slate-900 tabular-nums">{saved.length}</div>
              </div>
              <div className="surface-card p-4">
                <span className="text-xs font-medium text-slate-500">Applications Submitted</span>
                <div className="mt-1 text-2xl font-semibold text-blue-600 tabular-nums">{applied.length}</div>
              </div>
              <div className="surface-card p-4">
                <span className="text-xs font-medium text-slate-500">Active Interviews</span>
                <div className="mt-1 text-2xl font-semibold text-amber-600 tabular-nums">{interviewing.length}</div>
              </div>
              <div className="surface-card p-4">
                <span className="text-xs font-medium text-slate-500">AI Ranked Matches</span>
                <div className="mt-1 text-2xl font-semibold text-indigo-600 tabular-nums">
                  {agentMatches.length}
                </div>
              </div>
            </div>

            {/* Editorial Split: Top Recommendations + Career Readiness Insight */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7 surface-card p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-base font-semibold text-slate-900">Recommended Opportunities</h2>
                    <p className="text-xs text-slate-500">
                      Top ranked roles from your AI Job Agent session.
                    </p>
                  </div>
                  <Link to="/agent" className="text-xs font-medium text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1">
                    All matches <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                {agentMatches.length > 0 ? (
                  <div className="space-y-2.5">
                    {agentMatches.slice(0, 4).map((m) => (
                      <div
                        key={m.job.id}
                        className="p-3.5 rounded-lg border border-slate-200 hover:border-slate-300 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="min-w-0 space-y-0.5">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-sm text-slate-900 truncate">{m.job.title}</span>
                            <Badge className="bg-indigo-50 text-indigo-700 border border-indigo-200 text-[11px] tabular-nums shrink-0">
                              {m.evaluation.matchScore}% match
                            </Badge>
                          </div>
                          <p className="text-xs text-slate-500 truncate">
                            {m.job.company} &bull; {m.job.location || "Remote"}
                            {m.job.salary ? ` • ${m.job.salary}` : ""}
                          </p>
                          {m.evaluation.matchingSkills.length > 0 && (
                            <p className="text-[11px] text-slate-500">
                              Aligned on: {m.evaluation.matchingSkills.slice(0, 3).join(", ")}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => navigate(`/jobs/${m.job.id}`)}
                            className="h-8 text-xs border-slate-200"
                          >
                            View
                          </Button>
                          <Button
                            size="sm"
                            onClick={() => window.open(m.job.applyLink, "_blank", "noopener,noreferrer")}
                            className="h-8 text-xs bg-slate-900 text-white"
                          >
                            Apply
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-6 rounded-lg border border-dashed border-slate-200 text-center space-y-2.5">
                    <Search className="h-6 w-6 text-slate-400 mx-auto" />
                    <p className="text-sm font-medium text-slate-900">Run your first AI Job Agent discovery</p>
                    <p className="text-xs text-slate-500 max-w-sm mx-auto">
                      Upload your resume once to rank matching jobs from verified company boards.
                    </p>
                    <Button size="sm" onClick={() => navigate("/agent")} className="bg-slate-900 text-white text-xs">
                      Open AI Job Agent
                    </Button>
                  </div>
                )}
              </div>

              {/* Career Compass Preview & Recent Activity */}
              <div className="lg:col-span-5 space-y-4">
                <div className="surface-card p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                      <Compass className="h-4 w-4 text-indigo-600" />
                      Career Insights
                    </h2>
                    <button
                      type="button"
                      onClick={() => switchSection("compass")}
                      className="text-xs font-medium text-indigo-600 hover:underline"
                    >
                      Full Radar &rarr;
                    </button>
                  </div>

                  {agentProfile?.skills?.length ? (
                    <div className="space-y-1.5">
                      <span className="text-xs text-slate-500">Verified profile skills:</span>
                      <div className="flex flex-wrap gap-1.5">
                        {agentProfile.skills.slice(0, 6).map((s) => (
                          <span key={s} className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-xs font-medium">
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  ) : null}

                  <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/80 text-xs text-slate-600 space-y-1">
                    <div className="font-medium text-slate-900">Priority Growth Areas</div>
                    <p>
                      Strengthening <strong>{gapSubjects[0]?.subject}</strong> and{" "}
                      <strong>{gapSubjects[1]?.subject}</strong> closes the biggest market gap in your tracked targets.
                    </p>
                  </div>

                  <Link
                    to="/codeverse"
                    className="block text-xs font-medium text-indigo-600 hover:text-indigo-700"
                  >
                    Practice Python &amp; SQL inside CodeVerse Lab &rarr;
                  </Link>
                </div>

                <div className="surface-card p-5 space-y-3">
                  <h2 className="text-sm font-semibold text-slate-900">Recent Board Activity</h2>
                  {savedJobs.length > 0 ? (
                    <ul className="space-y-2 text-xs">
                      {savedJobs.slice(0, 4).map((j) => (
                        <li key={j.id} className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100 last:border-0 last:pb-0">
                          <span className="truncate font-medium text-slate-800">
                            {j.title} &middot; <span className="text-slate-500 font-normal">{j.company}</span>
                          </span>
                          <Badge variant="outline" className="text-[10px] capitalize shrink-0 border-slate-200 text-slate-600">
                            {j.status || "saved"}
                          </Badge>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-slate-500">Save or apply to roles to populate your activity log.</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* CAREER COMPASS TAB */}
        {activeSection === "compass" && (
          <div className="space-y-6">
            <div className="surface-card p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-5 space-y-4">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-medium">
                  <TrendingUp className="h-3.5 w-3.5" /> Skill Alignment Analytics
                </div>
                <h2 className="text-xl font-semibold text-slate-900">You vs. Target Role Benchmark</h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Comparing your tracked profile scores against market expectations across core engineering pillars. Prioritize{" "}
                  <strong className="text-slate-900">{gapSubjects[0]?.subject}</strong> to maximize shortlist readiness.
                </p>

                <div className="space-y-2 pt-2">
                  {radarData.map((row) => (
                    <div key={row.subject} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="font-medium text-slate-700">{row.subject}</span>
                        <span className="text-slate-500 tabular-nums">
                          {row.me}% / {row.ideal}% benchmark
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full bg-indigo-600 rounded-full"
                          style={{ width: `${Math.min(100, row.me)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-7 h-[340px]">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="72%" data={radarData}>
                    <PolarGrid stroke="#CBD5E1" />
                    <PolarAngleAxis dataKey="subject" tick={{ fill: "#334155", fontSize: 12 }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#FFFFFF",
                        border: "1px solid #E2E8F0",
                        borderRadius: "8px",
                        fontSize: "12px",
                        color: "#0F172A",
                      }}
                    />
                    <Legend />
                    <Radar name="Your Profile" dataKey="me" stroke="#4F46E5" fill="#4F46E5" fillOpacity={0.35} />
                    <Radar name="Market Demand" dataKey="ideal" stroke="#0F172A" fill="#94A3B8" fillOpacity={0.2} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Career Progression Roadmap */}
            <div className="surface-card p-6 space-y-4">
              <h3 className="text-base font-semibold text-slate-900">Career Progression Roadmap</h3>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                {[
                  { step: "1. Profile Baseline", desc: agentProfile?.headline || "Import resume in AI Agent", done: Boolean(agentProfile) },
                  { step: "2. Bridge Top Gaps", desc: `Target ${gapSubjects.map((g) => g.subject).join(" & ")}`, done: false },
                  { step: "3. Role Alignment", desc: "Shortlist 80%+ match opportunities", done: agentMatches.some((m) => m.evaluation.matchScore >= 80) },
                  { step: "4. Offer Conversion", desc: "Track stages & prep interviews", done: offers.length > 0 },
                ].map((stage) => (
                  <div key={stage.step} className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-semibold text-slate-900">
                      <span>{stage.step}</span>
                      {stage.done && <CheckCircle2 className="h-4 w-4 text-emerald-600" />}
                    </div>
                    <p className="text-xs text-slate-500">{stage.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* MY APPLICATIONS KANBAN TAB */}
        {activeSection === "board" && (
          savedJobs.length === 0 ? (
            <Card className="p-10 text-center bg-white border-slate-200">
              <CardContent className="space-y-3 pt-2">
                <Kanban className="h-8 w-8 text-slate-400 mx-auto" />
                <h3 className="text-base font-semibold text-slate-900">Your application pipeline is empty</h3>
                <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
                  Save opportunities from Find Jobs, Discover Swipe, or AI Job Agent to organize stages from Saved to Offer.
                </p>
                <div className="flex justify-center gap-2 pt-1">
                  <Button size="sm" onClick={() => navigate("/")} className="bg-slate-900 text-white text-xs">
                    Find Jobs
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => navigate("/?view=swipe#jobs")} className="text-xs">
                    Discover Jobs
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {/* Mobile Stage Switcher */}
              <div className="lg:hidden flex overflow-x-auto gap-1.5 pb-1">
                {columns.map((col) => (
                  <button
                    key={col.key}
                    type="button"
                    onClick={() => setActiveMobileStage(col.key)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium shrink-0 border ${
                      activeMobileStage === col.key
                        ? "bg-slate-900 text-white border-slate-900"
                        : "bg-white text-slate-600 border-slate-200"
                    }`}
                  >
                    {col.label} ({col.list.length})
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
                {columns.map((col, colIdx) => (
                  <div
                    key={col.key}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => handleDrop(e, col.key)}
                    className={`min-h-[420px] p-3 rounded-xl bg-slate-100/70 border border-slate-200/80 space-y-3 ${
                      activeMobileStage !== col.key ? "hidden lg:block" : ""
                    }`}
                  >
                    <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                      <span className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
                        <span className={`w-2 h-2 rounded-full ${col.dotClass}`} />
                        {col.label}
                      </span>
                      <span className="text-[11px] font-medium text-slate-500 tabular-nums">
                        {col.list.length}
                      </span>
                    </div>

                    <div className="space-y-2.5">
                      {col.list.map((job) => (
                        <div
                          key={job.id}
                          draggable
                          onDragStart={(e) => e.dataTransfer.setData("jobId", job.id)}
                          className="relative group/dash cursor-grab active:cursor-grabbing bg-white border border-slate-200 hover:border-indigo-300 rounded-lg p-3 space-y-2.5 shadow-2xs transition-colors"
                        >
                          <div className="flex items-start justify-between gap-2 pr-5">
                            <Link
                              to={`/jobs/${job.id}`}
                              className="text-xs font-semibold text-slate-900 hover:text-indigo-600 leading-snug line-clamp-2"
                            >
                              {job.title}
                            </Link>
                          </div>

                          <div className="text-[11px] text-slate-500 space-y-0.5">
                            <p className="font-medium text-slate-700 truncate">{job.company}</p>
                            <p className="truncate">{job.location}</p>
                          </div>

                          <div className="flex flex-wrap items-center gap-1">
                            {job.salary && (
                              <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200 text-[10px] font-medium text-slate-700 tabular-nums">
                                {job.salary}
                              </span>
                            )}
                            {job.type && (
                              <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-indigo-50 border border-indigo-200/70 text-[10px] font-medium text-indigo-700">
                                {job.type}
                              </span>
                            )}
                          </div>

                          <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-1.5">
                            <a
                              href={job.applyLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="inline-flex items-center justify-center px-2.5 py-1 rounded-md bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-medium transition-colors"
                            >
                              Apply
                            </a>

                            <div className="flex items-center gap-1">
                              {colIdx > 0 && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  title={`Move to ${columns[colIdx - 1].label}`}
                                  className="h-6 px-1.5 text-[10px] bg-white border-slate-200 text-slate-600"
                                  onClick={() => moveJob(job.id, columns[colIdx - 1].key)}
                                >
                                  &larr;
                                </Button>
                              )}
                              {colIdx < columns.length - 1 && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  title={`Move to ${columns[colIdx + 1].label}`}
                                  className="h-6 px-1.5 text-[10px] bg-white border-slate-200 text-slate-600"
                                  onClick={() => moveJob(job.id, columns[colIdx + 1].key)}
                                >
                                  &rarr;
                                </Button>
                              )}
                            </div>
                          </div>

                          <button
                            type="button"
                            aria-label="Remove job"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleRemove(job.id);
                            }}
                            className="absolute top-2 right-2 p-1 rounded-md bg-white border border-slate-200 text-slate-400 hover:text-red-600 opacity-0 group-hover/dash:opacity-100 transition-opacity z-20"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}

                      {col.list.length === 0 && (
                        <div className="border border-dashed border-slate-300 rounded-lg p-6 text-center text-xs text-slate-400">
                          Drop here
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )
        )}

        {/* SAVED JOBS TAB */}
        {activeSection === "saved" && (
          saved.length === 0 ? (
            <Card className="p-10 text-center bg-white border-slate-200">
              <CardContent className="space-y-3 pt-2">
                <Bookmark className="h-8 w-8 text-slate-400 mx-auto" />
                <h3 className="text-base font-semibold text-slate-900">No saved jobs yet</h3>
                <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
                  Use Save on any job card or swipe right in Discover Jobs to shortlist roles here.
                </p>
                <Button size="sm" onClick={() => navigate("/?view=swipe#jobs")} className="bg-slate-900 text-white text-xs">
                  Go to Discover Jobs
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {saved.map((job) => (
                <div key={job.id} className="space-y-2">
                  <JobCard job={job} disableSwipe hideTrackButton />
                  <div className="flex items-center justify-end gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleRemove(job.id)}
                      className="h-8 text-xs text-red-600 border-slate-200 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5 mr-1" /> Remove
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => moveJob(job.id, "applied")}
                      className="h-8 text-xs bg-slate-900 text-white"
                    >
                      Mark Applied
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )
        )}

        {/* Offer Celebration Experience Modal */}
        {showOfferModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
            <Card className="w-full max-w-lg bg-white border border-slate-200 shadow-xl rounded-xl">
              <CardContent className="p-6 sm:p-7 space-y-5">
                <div className="text-center space-y-2">
                  <div className="mx-auto h-12 w-12 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center">
                    <Trophy className="h-6 w-6 text-emerald-600" />
                  </div>
                  <h2 className="text-xl font-semibold text-slate-900">Congratulations on Your Offer</h2>
                  <p className="text-xs sm:text-sm text-slate-500">
                    Share your interview experience for{" "}
                    <strong className="text-slate-900">{showOfferModal.title}</strong> at{" "}
                    <strong className="text-slate-900">{showOfferModal.company}</strong> to help fellow candidates.
                  </p>
                </div>

                <div className="space-y-1">
                  <Textarea
                    placeholder="Outline your interview rounds, technical topics, and preparation tips..."
                    className="h-28 resize-none bg-slate-50 border-slate-200 text-sm"
                    value={experienceText}
                    onChange={(e) => setExperienceText(e.target.value)}
                  />
                  <div className="flex justify-between text-[11px] text-slate-400">
                    <span>Minimum 50 characters</span>
                    <span>{experienceText.length} / 5000</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsAnonymous((v) => !v)}
                  className={`w-full flex items-center gap-3 p-3 rounded-lg border text-left transition-colors ${
                    isAnonymous
                      ? "bg-indigo-50/70 border-indigo-200"
                      : "bg-slate-50 border-slate-200"
                  }`}
                >
                  {isAnonymous ? (
                    <EyeOff className="h-4 w-4 text-indigo-600 shrink-0" />
                  ) : (
                    <Eye className="h-4 w-4 text-slate-500 shrink-0" />
                  )}
                  <span className="text-xs font-medium text-slate-800 flex-1">
                    {isAnonymous ? "Posting anonymously" : `Posting as ${user?.name || "Candidate"}`}
                  </span>
                  <span className="text-[11px] text-indigo-600 font-medium">Toggle</span>
                </button>

                <div className="flex gap-2.5">
                  <Button variant="outline" className="flex-1" onClick={() => setShowOfferModal(null)}>
                    Skip
                  </Button>
                  <Button className="flex-1 bg-slate-900 text-white" onClick={submitExperience}>
                    Post Story
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </main>

      <Footer />
    </AppShell>
  );
};

export default Dashboard;
