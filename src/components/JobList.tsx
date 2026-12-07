import { useState, useEffect } from "react";
import { JobCard, Job } from "./JobCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  AlertCircle,
  LogIn,
  X,
  Layers,
  LayoutGrid,
  Bookmark,
  ExternalLink,
  RotateCcw,
  CheckCircle2,
  MapPin,
  Building2,
  Calendar,
  Search,
  ArrowUpRight,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useNavigate } from "react-router-dom";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { API_BASE_URL } from "@/lib/api";
import { formatDistanceToNow } from "date-fns";

interface JobListProps {
  jobs: Job[];
  searchTerm: string;
  selectedCategory: string;
  onJobClick: (job: Job) => void;
  loading: boolean;
  resumeText?: string;
  minLPA?: number;
  page?: number;
  totalPages?: number;
  onPageChange?: (page: number) => void;
  onResetFilters?: () => void;
  defaultSwipeMode?: boolean;
}

function stripHtmlTags(text: string): string {
  if (!text) return "";
  return text
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function JobList({
  jobs,
  loading,
  resumeText,
  minLPA,
  page = 1,
  totalPages = 1,
  onPageChange,
  onResetFilters,
  defaultSwipeMode = false,
}: JobListProps) {
  const [error] = useState<string | null>(null);
  const [isSwipeMode, setIsSwipeMode] = useState(defaultSwipeMode);
  const [currentSwipeIndex, setCurrentSwipeIndex] = useState(0);
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [showSwipeHint, setShowSwipeHint] = useState(false);
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const [showAuthDialog, setShowAuthDialog] = useState(false);

  useEffect(() => {
    setIsSwipeMode(defaultSwipeMode);
  }, [defaultSwipeMode]);

  useEffect(() => {
    const seen = localStorage.getItem("gjw_swipe_hint_seen");
    if (!seen && !defaultSwipeMode) {
      const t = setTimeout(() => setShowSwipeHint(true), 1600);
      return () => clearTimeout(t);
    }
  }, [defaultSwipeMode]);

  const dismissHint = () => {
    localStorage.setItem("gjw_swipe_hint_seen", "true");
    setShowSwipeHint(false);
  };

  const handleSwipeModeToggle = () => {
    dismissHint();
    setIsSwipeMode((s) => !s);
  };

  const jobsToShow = jobs;

  useEffect(() => {
    setCurrentSwipeIndex(0);
    if (jobs.length > 0) {
      setSelectedJobId(jobs[0].id);
    } else {
      setSelectedJobId(null);
    }
  }, [jobs]);

  const computeMatch = (job: Job): number | undefined => {
    if (!resumeText || resumeText.trim().length <= 10) return undefined;
    const rWords = (resumeText.toLowerCase().match(/\b\w{4,}\b/g) || []) as string[];
    const jWords = `${job.title} ${job.description || ""} ${job.category || ""}`.toLowerCase().match(/\b\w{4,}\b/g) || [];
    if (jWords.length > 0) {
      const uniqueJ = [...new Set(jWords)] as string[];
      const intersection = uniqueJ.filter((w) => rWords.includes(w));
      return Math.min(100, Math.round((intersection.length / uniqueJ.length) * 200 + 30));
    }
    return 65;
  };

  const isJobLocked = (job: Job): boolean => {
    if (minLPA && minLPA > 0 && job.salary) {
      const nums = job.salary.match(/\d+(\.\d+)?/g);
      if (nums) {
        const maxVal = Math.max(...nums.map((n) => parseFloat(n)));
        if (maxVal < minLPA) return true;
      }
    }
    return false;
  };

  const goToPage = (p: number) => {
    if (p >= 1 && p <= totalPages && onPageChange) {
      onPageChange(p);
      setCurrentSwipeIndex(0);
      const jobsEl = document.getElementById("jobs");
      if (jobsEl) jobsEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleSwipeSave = async (job: Job) => {
    if (!isAuthenticated) {
      setShowAuthDialog(true);
      return;
    }
    try {
      await fetch(`${API_BASE_URL}/jobs/${job.id}/stage?status=SAVED`, {
        method: "POST",
        headers: { Authorization: `Bearer ${user?.token}` },
      });
      const saved = JSON.parse(localStorage.getItem("savedJobs") || "[]");
      if (!saved.find((s: Job) => s.id === job.id)) {
        saved.push(job);
        localStorage.setItem("savedJobs", JSON.stringify(saved));
      }
    } catch (err) {
      console.error("Failed to sync swipe save:", err);
    }
    setCurrentSwipeIndex((prev) => prev + 1);
  };

  const handleSwipePass = async (job: Job) => {
    if (isAuthenticated) {
      try {
        await fetch(`${API_BASE_URL}/jobs/${job.id}/stage?status=PASSED`, {
          method: "POST",
          headers: { Authorization: `Bearer ${user?.token}` },
        });
      } catch (err) {
        console.error("Failed to sync swipe pass:", err);
      }
    }
    setCurrentSwipeIndex((prev) => prev + 1);
  };

  useEffect(() => {
    if (!isSwipeMode) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (["INPUT", "TEXTAREA"].includes((e.target as HTMLElement).tagName)) return;
      const currentJob = jobsToShow[currentSwipeIndex];
      if (!currentJob) return;
      if (e.key === "ArrowLeft") handleSwipePass(currentJob);
      else if (e.key === "ArrowRight") handleSwipeSave(currentJob);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSwipeMode, currentSwipeIndex, jobsToShow]);

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-48 bg-slate-200/70 rounded-lg animate-pulse" />
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 rounded-xl border border-slate-200 bg-white animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <Card className="p-8 text-center bg-white border-slate-200">
        <CardContent className="space-y-4 pt-2">
          <AlertCircle className="h-10 w-10 mx-auto text-red-600" />
          <h3 className="text-base font-semibold text-slate-900">Unable to load jobs</h3>
          <p className="text-sm text-slate-500">{error}</p>
          <Button onClick={() => window.location.reload()}>Try Again</Button>
        </CardContent>
      </Card>
    );
  }

  if (jobsToShow.length === 0) {
    return (
      <div id="jobs">
        <Card className="p-10 text-center bg-white border-slate-200">
          <CardContent className="space-y-3 pt-2">
            <div className="mx-auto h-10 w-10 rounded-full bg-slate-100 flex items-center justify-center">
              <Search className="h-5 w-5 text-slate-400" />
            </div>
            <h3 className="text-base font-semibold text-slate-900">No matching roles found</h3>
            <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
              Try clearing a category filter, expanding your location, or trying a broader job title or company name.
            </p>
            {onResetFilters && (
              <div className="pt-1">
                <Button variant="outline" size="sm" onClick={onResetFilters}>
                  Clear search &amp; filters
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  const activeDesktopJob = jobsToShow.find((j) => j.id === selectedJobId) || jobsToShow[0];

  return (
    <div id="jobs" className="space-y-5">
      {/* Toolbar */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <h2 className="text-base font-semibold text-slate-900 tabular-nums">
            {jobsToShow.length} Role{jobsToShow.length !== 1 ? "s" : ""} Shown
          </h2>
          {!isSwipeMode && (
            <span className="text-xs text-slate-500 hidden sm:inline">
              Page {page} of {totalPages}
            </span>
          )}
        </div>

        <div className="relative flex items-center gap-2">
          <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5">
            <button
              type="button"
              onClick={() => {
                dismissHint();
                setIsSwipeMode(false);
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                !isSwipeMode ? "bg-slate-900 text-white" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              <span>Browse</span>
            </button>
            <button
              type="button"
              onClick={handleSwipeModeToggle}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                isSwipeMode ? "bg-indigo-600 text-white" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              <span>Discover Swipe</span>
            </button>
          </div>

          {showSwipeHint && (
            <div className="hidden sm:block absolute right-0 top-full mt-2 w-64 z-30 bg-white border border-slate-200 rounded-xl p-3.5 shadow-lg">
              <div className="flex items-start justify-between gap-2 mb-1.5">
                <p className="text-xs font-semibold text-slate-900">Try Discover Swipe Mode</p>
                <button type="button" onClick={dismissHint} className="text-slate-400 hover:text-slate-700">
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed mb-2.5">
                Triage opportunities one by one — save matches or skip quickly without distractions.
              </p>
              <div className="flex justify-between items-center text-xs">
                <button type="button" onClick={dismissHint} className="text-slate-400 hover:text-slate-600">
                  Dismiss
                </button>
                <button
                  type="button"
                  onClick={handleSwipeModeToggle}
                  className="font-medium text-indigo-600 hover:text-indigo-700"
                >
                  Open Discover &rarr;
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Mode 1: Discover Jobs Swipe Studio */}
      {isSwipeMode ? (
        <div className="surface-card p-5 sm:p-8 flex flex-col items-center justify-center min-h-[460px]">
          {currentSwipeIndex < jobsToShow.length ? (
            <div className="w-full max-w-xl space-y-6">
              {/* Progress indicator */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs text-slate-500 tabular-nums">
                  <span>Discovery Deck</span>
                  <span>
                    {currentSwipeIndex + 1} of {jobsToShow.length}
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full bg-indigo-600 transition-all duration-200"
                    style={{ width: `${((currentSwipeIndex + 1) / jobsToShow.length) * 100}%` }}
                  />
                </div>
              </div>

              {(() => {
                const job = jobsToShow[currentSwipeIndex];
                return (
                  <JobCard
                    key={job.id}
                    job={job}
                    matchScore={computeMatch(job)}
                    isLocked={isJobLocked(job)}
                    onSwipeLeft={() => handleSwipePass(job)}
                    onSwipeRight={() => handleSwipeSave(job)}
                  />
                );
              })()}

              {/* Tactile Action Controls */}
              <div className="flex flex-col items-center space-y-3">
                <div className="flex items-center gap-3 w-full max-w-md justify-center">
                  {currentSwipeIndex > 0 && (
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => setCurrentSwipeIndex((i) => Math.max(0, i - 1))}
                      title="Undo previous"
                      className="h-11 w-11 rounded-xl border-slate-200 text-slate-600 shrink-0"
                    >
                      <RotateCcw className="h-4 w-4" />
                    </Button>
                  )}
                  <Button
                    variant="outline"
                    className="flex-1 h-11 rounded-xl border-slate-200 text-slate-700 hover:bg-red-50 hover:text-red-700 hover:border-red-200 font-medium text-sm"
                    onClick={() => handleSwipePass(jobsToShow[currentSwipeIndex])}
                  >
                    <X className="h-4 w-4 mr-1.5" /> Skip
                  </Button>
                  <Button
                    className="flex-1 h-11 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-medium text-sm"
                    onClick={() => handleSwipeSave(jobsToShow[currentSwipeIndex])}
                  >
                    <Bookmark className="h-4 w-4 mr-1.5" /> Save Role
                  </Button>
                </div>
                <div className="text-xs text-slate-400 flex gap-5">
                  <span>&larr; Arrow / Drag Left to Skip</span>
                  <span>&rarr; Arrow / Drag Right to Save</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center space-y-3 max-w-sm">
              <div className="mx-auto h-11 w-11 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center">
                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
              </div>
              <h3 className="text-base font-semibold text-slate-900">Deck Complete</h3>
              <p className="text-xs sm:text-sm text-slate-500">
                You reviewed all {jobsToShow.length} roles on this page. Move to the next page or switch back to browse view.
              </p>
              <div className="flex justify-center gap-2 pt-2">
                <Button variant="outline" size="sm" onClick={() => setCurrentSwipeIndex(0)}>
                  Review Again
                </Button>
                <Button size="sm" onClick={() => setIsSwipeMode(false)} className="bg-slate-900 text-white">
                  Back to Browse
                </Button>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Mode 2: Split View on Desktop + Clean List on Mobile */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Panel: Compact Scannable Job List */}
          <div className="lg:col-span-5 space-y-3 min-w-0">
            {jobsToShow.map((job) => (
              <div key={job.id} className="min-w-0">
                <div className="hidden lg:block">
                  <JobCard
                    job={job}
                    compact
                    disableSwipe
                    isSelected={activeDesktopJob?.id === job.id}
                    onClick={() => setSelectedJobId(job.id)}
                    matchScore={computeMatch(job)}
                    isLocked={isJobLocked(job)}
                  />
                </div>
                <div className="lg:hidden">
                  <JobCard
                    job={job}
                    disableSwipe
                    matchScore={computeMatch(job)}
                    isLocked={isJobLocked(job)}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Right Panel: Sticky Selected Job Inspector (Desktop) */}
          {activeDesktopJob && (
            <div className="hidden lg:block lg:col-span-7 sticky top-20">
              <div className="surface-card p-6 space-y-5 max-h-[calc(100vh-6.5rem)] overflow-y-auto">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      {activeDesktopJob.category && (
                        <Badge variant="outline" className="text-xs capitalize bg-slate-50 border-slate-200 text-slate-700">
                          {activeDesktopJob.category}
                        </Badge>
                      )}
                      {activeDesktopJob.type && (
                        <Badge variant="outline" className="text-xs capitalize bg-slate-50 border-slate-200 text-slate-600">
                          {activeDesktopJob.type}
                        </Badge>
                      )}
                    </div>
                    <h3 className="text-xl font-semibold text-slate-900 leading-snug">
                      {activeDesktopJob.title}
                    </h3>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1 font-medium text-slate-700">
                        <Building2 className="h-3.5 w-3.5 text-slate-400" />
                        {activeDesktopJob.company}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-slate-400" />
                        {activeDesktopJob.location}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5 text-slate-400" />
                        {(() => {
                          try {
                            return formatDistanceToNow(new Date(activeDesktopJob.postedOn), { addSuffix: true });
                          } catch {
                            return "Recently posted";
                          }
                        })()}
                      </span>
                    </div>
                  </div>
                </div>

                {(activeDesktopJob.salary || activeDesktopJob.experienceRequired || activeDesktopJob.workMode) && (
                  <div className="grid grid-cols-3 gap-2.5 p-3 rounded-lg bg-slate-50 border border-slate-200/80 text-xs">
                    <div>
                      <span className="text-slate-400 block">Compensation</span>
                      <span className="font-mono font-semibold text-slate-900 mt-0.5 block">
                        {activeDesktopJob.salary || "Not disclosed"}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Experience</span>
                      <span className="font-medium text-slate-900 mt-0.5 block">
                        {activeDesktopJob.experienceRequired || "Flexible"}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Work Mode</span>
                      <span className="font-medium text-slate-900 mt-0.5 block">
                        {activeDesktopJob.workMode || "On-site / Hybrid"}
                      </span>
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-2.5">
                  <Button
                    onClick={() => window.open(activeDesktopJob.applyLink, "_blank", "noopener,noreferrer")}
                    className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium px-5"
                  >
                    <ExternalLink className="h-3.5 w-3.5 mr-1.5" />
                    Apply Now
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => navigate(`/jobs/${activeDesktopJob.id}`, { state: { job: activeDesktopJob } })}
                    className="text-xs font-medium border-slate-200 text-slate-700"
                  >
                    Full Job Page <ArrowUpRight className="h-3.5 w-3.5 ml-1" />
                  </Button>
                </div>

                <div className="h-px bg-slate-200" />

                {activeDesktopJob.skills && (
                  <div className="space-y-2">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Key Skills
                    </h4>
                    <div className="flex flex-wrap gap-1.5">
                      {activeDesktopJob.skills
                        .split(",")
                        .map((s) => s.trim())
                        .filter(Boolean)
                        .map((sk) => (
                          <span
                            key={sk}
                            className="px-2 py-0.5 rounded-md bg-slate-100 border border-slate-200 text-xs text-slate-700"
                          >
                            {sk}
                          </span>
                        ))}
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Role Overview
                  </h4>
                  <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                    {stripHtmlTags(activeDesktopJob.description || "Open the full job page for complete details and instructions.")}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Pagination */}
      {!isSwipeMode && totalPages > 1 && (
        <div className="flex justify-center items-center gap-1.5 pt-4 flex-wrap">
          <Button variant="outline" size="sm" disabled={page === 1} onClick={() => goToPage(page - 1)} className="h-8 text-xs">
            Prev
          </Button>
          {(() => {
            const pages: (number | string)[] = [];
            const maxVisible = 5;
            if (totalPages <= maxVisible) {
              for (let i = 1; i <= totalPages; i++) pages.push(i);
            } else if (page <= 3) {
              pages.push(1, 2, 3, 4, 5, "...", totalPages);
            } else if (page >= totalPages - 2) {
              pages.push(1, "...", totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
            } else {
              pages.push(1, "...", page - 1, page, page + 1, "...", totalPages);
            }
            return pages.map((p, i) =>
              p === "..." ? (
                <span key={`dots-${i}`} className="px-2 text-xs text-slate-400">...</span>
              ) : (
                <Button
                  key={p}
                  variant={page === p ? "default" : "outline"}
                  size="sm"
                  onClick={() => goToPage(Number(p))}
                  className={`h-8 w-8 p-0 text-xs tabular-nums ${
                    page === p ? "bg-slate-900 text-white" : "border-slate-200 text-slate-700"
                  }`}
                >
                  {p}
                </Button>
              )
            );
          })()}
          <Button variant="outline" size="sm" disabled={page === totalPages} onClick={() => goToPage(page + 1)} className="h-8 text-xs">
            Next
          </Button>
        </div>
      )}

      <Dialog open={showAuthDialog} onOpenChange={setShowAuthDialog}>
        <DialogContent className="sm:max-w-[400px] border border-slate-200 bg-white rounded-xl shadow-lg">
          <DialogHeader className="space-y-2 pt-2">
            <div className="mx-auto w-10 h-10 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center">
              <LogIn className="h-5 w-5 text-indigo-600" />
            </div>
            <DialogTitle className="text-lg font-semibold text-center text-slate-900">
              Save Job to Your Board
            </DialogTitle>
            <DialogDescription className="text-center text-slate-500 text-xs leading-relaxed">
              Sign in or create a free account to save jobs, track interview progress, and access your Kanban pipeline.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex flex-col sm:flex-row gap-2 pt-2">
            <Button
              variant="outline"
              className="flex-1 h-9 text-xs border-slate-200"
              onClick={() => {
                setShowAuthDialog(false);
                navigate("/auth?mode=login");
              }}
            >
              Sign In
            </Button>
            <Button
              className="flex-1 h-9 text-xs bg-slate-900 hover:bg-slate-800 text-white"
              onClick={() => {
                setShowAuthDialog(false);
                navigate("/auth?mode=register");
              }}
            >
              Create Account
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
