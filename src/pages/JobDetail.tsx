import { useState, useEffect } from "react";
import { useParams, useNavigate, Link, useLocation } from "react-router-dom";
import { AppShell } from "@/components/AppShell";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Loader2,
  MapPin,
  Building2,
  Calendar,
  DollarSign,
  Briefcase,
  ExternalLink,
  ArrowLeft,
  Share2,
  Bookmark,
  FileText,
  Clock,
  BookOpen,
  Globe,
} from "lucide-react";
import { API_BASE_URL } from "@/lib/api";
import { Job } from "@/components/JobCard";
import { useAuth } from "@/context/AuthContext";
import { toast } from "@/hooks/use-toast";
import { formatDistanceToNow } from "date-fns";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

const unescapeHtml = (text: string): string => {
  if (!text) return "";
  return text
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ").replace(/&#\d+;/g, "");
};

const decodeHtml = (text: string): string => {
  if (!text) return "";
  return unescapeHtml(text).replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
};

const setMeta = (name: string, content: string) => {
  let el = document.querySelector(`meta[name="${name}"], meta[property="${name}"]`) as HTMLMetaElement;
  if (!el) {
    el = document.createElement("meta");
    const attr = name.startsWith("og:") || name.startsWith("twitter:") ? "property" : "name";
    el.setAttribute(attr, name);
    document.head.appendChild(el);
  }
  el.content = content;
};

export default function JobDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, user } = useAuth();

  const stateJob = (location.state as { job?: Job } | null)?.job;

  const [job, setJob] = useState<Job | null>(stateJob || null);
  const [loading, setLoading] = useState(!stateJob);
  const [notFound, setNotFound] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!job) return;
    const title = `${job.title} at ${job.company} | GoJobWise`;
    const desc = decodeHtml(job.description || "").substring(0, 160) || `${job.title} at ${job.company} — ${job.location}`;
    document.title = title;
    setMeta("description", desc);
    setMeta("og:title", title);
    setMeta("og:description", desc);
    setMeta("og:url", window.location.href);
    setMeta("twitter:title", title);
    setMeta("twitter:description", desc);
  }, [job]);

  useEffect(() => {
    document.title = "GoJobWise — Find Your Next Tech Job";
    return () => {
      document.title = "GoJobWise — Find Your Next Tech Job";
    };
  }, []);

  useEffect(() => {
    if (stateJob || !id) return;
    setLoading(true);
    fetch(`${API_BASE_URL}/jobs/${id}/detail`)
      .then((res) => {
        if (res.ok) return res.json();
        return fetch(`${API_BASE_URL}/jobs`)
          .then((r) => r.json())
          .then((jobs: Job[]) => {
            const found = jobs.find((j) => String(j.id) === String(id));
            if (!found) throw new Error("not found");
            return found;
          });
      })
      .then((data) => {
        if (!data) {
          setNotFound(true);
          return;
        }
        setJob(data);
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [id, stateJob]);

  const handleTrack = async () => {
    if (!isAuthenticated) {
      navigate("/auth?mode=login");
      return;
    }
    if (!job) return;
    setSaving(true);
    try {
      const res = await fetch(`${API_BASE_URL}/jobs/${id}/stage?status=SAVED`, {
        method: "POST",
        headers: { Authorization: `Bearer ${user?.token}` },
      });
      if (!res.ok) throw new Error();
      const saved = JSON.parse(localStorage.getItem("savedJobs") || "[]");
      if (!saved.find((s: Job) => s.id === job.id)) {
        saved.push(job);
        localStorage.setItem("savedJobs", JSON.stringify(saved));
      }
      toast({ title: "Job Saved", description: "Added to your tracker board." });
    } catch {
      toast({ title: "Error", description: "Could not save. Please try again.", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast({ title: "Link Copied", description: "Job URL copied to clipboard." });
    } catch {
      toast({ title: "Could not copy link", variant: "destructive" });
    }
  };

  const generateCoverLetter = () => {
    if (!job) return;
    const text = `Dear Hiring Manager at ${job.company},\n\nI am writing to express my strong interest in the ${job.title} position.\n\n"${decodeHtml(job.description || "").substring(0, 200).trim()}..."\n\nI would welcome the opportunity to discuss how my skills align with your needs.\n\nBest regards,\n[Your Name Here]`;
    const blob = new Blob([text], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Cover_Letter_${(job.company || "Company").replace(/[^a-zA-Z0-9]/g, "_")}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: "Cover Letter Ready", description: "Downloaded to your device." });
  };

  if (loading) {
    return (
      <AppShell>
        <main className="flex-1 flex items-center justify-center py-24">
          <div className="text-center space-y-3">
            <Loader2 className="h-8 w-8 animate-spin mx-auto text-indigo-600" />
            <p className="text-sm text-slate-500">Loading role details...</p>
          </div>
        </main>
        <Footer />
      </AppShell>
    );
  }

  if (notFound || !job) {
    return (
      <AppShell>
        <main className="flex-1 flex items-center justify-center py-24 px-4">
          <div className="surface-card p-8 text-center space-y-4 max-w-md">
            <Briefcase className="h-10 w-10 text-slate-400 mx-auto" />
            <h1 className="text-xl font-semibold text-slate-900">Role Not Found</h1>
            <p className="text-sm text-slate-500">This job posting may have been closed or removed.</p>
            <Button onClick={() => navigate("/")} className="bg-slate-900 text-white">
              <ArrowLeft className="h-4 w-4 mr-1.5" /> Back to Jobs
            </Button>
          </div>
        </main>
        <Footer />
      </AppShell>
    );
  }

  const formattedDate = (() => {
    try {
      return formatDistanceToNow(new Date(job.postedOn), { addSuffix: true });
    } catch {
      return "Recently posted";
    }
  })();

  const renderDescription = () => {
    if (!job.description) return null;
    const unescaped = unescapeHtml(job.description);
    const hasHTML = /<[a-z][\s\S]*>/i.test(unescaped);

    if (hasHTML) {
      return (
        <div
          className="prose prose-slate dark:prose-invert prose-sm sm:prose-base max-w-none prose-headings:text-slate-900 dark:prose-headings:text-slate-100 prose-a:text-indigo-600 dark:prose-a:text-indigo-400"
          dangerouslySetInnerHTML={{ __html: unescaped }}
        />
      );
    }

    return (
      <div className="prose prose-slate dark:prose-invert prose-sm sm:prose-base max-w-none prose-headings:text-slate-900 dark:prose-headings:text-slate-100 prose-a:text-indigo-600 dark:prose-a:text-indigo-400">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{unescaped}</ReactMarkdown>
      </div>
    );
  };

  const initials = (job.company || "C")
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <AppShell>
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <Link to="/" className="hover:text-slate-900 font-medium">Find Jobs</Link>
          <span>/</span>
          <span className="text-slate-900 font-medium truncate">{job.title}</span>
        </div>

        {/* Role Header Card */}
        <section className="surface-card p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="space-y-2.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                {job.category && (
                  <Badge variant="outline" className="bg-indigo-50 border-indigo-200 text-indigo-700 text-xs capitalize">
                    {job.category}
                  </Badge>
                )}
                {job.type && (
                  <Badge variant="outline" className="bg-slate-50 border-slate-200 text-slate-600 text-xs capitalize">
                    {job.type}
                  </Badge>
                )}
              </div>

              <h1 className="text-2xl sm:text-3xl font-semibold text-slate-900 tracking-tight leading-snug">
                {job.title}
              </h1>

              <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs sm:text-sm text-slate-600">
                <span className="inline-flex items-center gap-1.5 font-medium text-slate-800">
                  <Building2 className="h-4 w-4 text-slate-400" /> {job.company}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-slate-400" /> {job.location}
                </span>
                {job.salary && (
                  <span className="inline-flex items-center gap-1.5 font-mono font-medium text-slate-800">
                    <DollarSign className="h-4 w-4 text-slate-400" /> {job.salary}
                  </span>
                )}
                {job.experienceRequired && (
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-4 w-4 text-slate-400" /> {job.experienceRequired}
                  </span>
                )}
                {job.educationRequired && (
                  <span className="inline-flex items-center gap-1.5">
                    <BookOpen className="h-4 w-4 text-slate-400" /> {job.educationRequired}
                  </span>
                )}
                {job.workMode && (
                  <span className="inline-flex items-center gap-1.5">
                    <Globe className="h-4 w-4 text-slate-400" /> {job.workMode}
                  </span>
                )}
                <span className="inline-flex items-center gap-1.5 text-slate-500">
                  <Calendar className="h-4 w-4 text-slate-400" /> {formattedDate}
                </span>
                {job.lastDateToApply && (
                  <span className="inline-flex items-center gap-1.5 text-amber-700 font-medium">
                    <Calendar className="h-4 w-4" /> Apply by: {job.lastDateToApply}
                  </span>
                )}
              </div>

              {job.skills && (
                <div className="flex flex-wrap gap-1.5 pt-2">
                  {job.skills
                    .split(",")
                    .map((s) => s.trim())
                    .filter(Boolean)
                    .map((skill) => (
                      <Badge key={skill} variant="secondary" className="bg-slate-100 text-slate-700 text-xs font-medium">
                        {skill}
                      </Badge>
                    ))}
                </div>
              )}
            </div>

            <div className="h-14 w-14 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-base font-semibold text-slate-700 shrink-0">
              {initials}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-slate-100">
            <Button
              onClick={() => window.open(job.applyLink, "_blank", "noopener,noreferrer")}
              className="bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium px-6"
            >
              <ExternalLink className="h-4 w-4 mr-1.5" /> Apply Now
            </Button>
            <Button
              variant="outline"
              onClick={handleTrack}
              disabled={saving}
              className="border-slate-200 text-slate-700"
            >
              {saving ? <Loader2 className="h-4 w-4 mr-1.5 animate-spin" /> : <Bookmark className="h-4 w-4 mr-1.5" />}
              {saving ? "Saving..." : "Save to Board"}
            </Button>
            <Button
              variant="outline"
              onClick={generateCoverLetter}
              className="border-slate-200 text-slate-700"
            >
              <FileText className="h-4 w-4 mr-1.5" /> Cover Letter
            </Button>
            <Button variant="ghost" size="icon" onClick={handleShare} className="ml-auto text-slate-500" title="Copy link">
              <Share2 className="h-4 w-4" />
            </Button>
          </div>
        </section>

        {/* Description Body */}
        {job.description && (
          <section className="surface-card p-6 sm:p-8 space-y-4">
            <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2">
              <Briefcase className="h-4 w-4 text-indigo-600" />
              About This Role
            </h2>
            {renderDescription()}
          </section>
        )}

        {/* Footer CTA */}
        <div className="surface-card p-5 flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-50">
          <div>
            <p className="text-sm font-semibold text-slate-900">Ready to apply at {job.company}?</p>
            <p className="text-xs text-slate-500">Opens official company application link.</p>
          </div>
          <Button
            onClick={() => window.open(job.applyLink, "_blank", "noopener,noreferrer")}
            className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium"
          >
            <ExternalLink className="h-3.5 w-3.5 mr-1.5" /> Apply on Company Site
          </Button>
        </div>
      </main>

      <Footer />
    </AppShell>
  );
}
