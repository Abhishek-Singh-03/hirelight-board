import { useState } from "react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { EvaluatedJobMatch } from "@/lib/agent/types";
import { cleanJobDescription } from "@/lib/agent/formatUtils";
import {
  Sparkles,
  Building2,
  MapPin,
  Briefcase,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  ExternalLink,
  Clock,
  Send,
  Lightbulb,
  DollarSign,
  TrendingUp,
  FileText,
  Target,
  X,
} from "lucide-react";
import { toast } from "@/hooks/use-toast";

interface AgentJobDetailModalProps {
  match: EvaluatedJobMatch | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isSaved: boolean;
  isApplied: boolean;
  onSaveToggle: (jobId: string) => void;
  onMarkApplied: (jobId: string, note?: string) => void;
}

export function AgentJobDetailModal({
  match,
  open,
  onOpenChange,
  isSaved,
  isApplied,
  onSaveToggle,
  onMarkApplied,
}: AgentJobDetailModalProps) {
  const [activeTab, setActiveTab] = useState<"overview" | "match" | "prep">("overview");
  const [note, setNote] = useState("");

  if (!match) return null;
  const { job, evaluation } = match;

  const handleApplyClick = () => {
    if (job.applyLink) {
      window.open(job.applyLink, "_blank", "noopener,noreferrer");
    }
  };

  const handleMarkApplied = () => {
    onMarkApplied(String(job.id), note);
    toast({
      title: "Application Logged",
      description: `Marked application for ${job.title} at ${job.company}. Tracked in My Board!`,
    });
  };

  const formattedDescription = cleanJobDescription(job.description || "");

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-emerald-600 dark:text-emerald-400 border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/40";
    if (score >= 65) return "text-indigo-600 dark:text-indigo-400 border-indigo-300 dark:border-indigo-800 bg-indigo-50/70 dark:bg-indigo-950/40";
    return "text-amber-600 dark:text-amber-400 border-amber-300 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/40";
  };

  // Company avatar initials
  const initials = (job.company || "Company")
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[calc(100%-1.5rem)] sm:w-full max-w-3xl max-h-[90dvh] overflow-hidden flex flex-col p-0 bg-background border border-border shadow-xl rounded-xl">
        {/* Top Header */}
        <div className="p-4 sm:p-6 border-b border-border bg-muted/20 shrink-0">
          <div className="flex items-start space-x-3 pr-7 min-w-0">
            <div className="h-10 w-10 rounded-lg bg-muted border border-border flex items-center justify-center font-semibold text-sm text-foreground shrink-0">
              {initials}
            </div>

            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <DialogTitle className="text-base sm:text-lg font-bold tracking-tight text-foreground leading-snug">
                  {job.title}
                </DialogTitle>
                <DialogDescription className="sr-only">
                  Job details, match breakdown, and interview preparation for {job.title} at {job.company}.
                </DialogDescription>
                <Badge variant="outline" className={`text-[11px] font-semibold ${getScoreColor(evaluation.matchScore)}`}>
                  {evaluation.matchScore}% Match
                </Badge>
              </div>

              <div className="flex flex-wrap items-center gap-y-1 gap-x-3 text-xs text-muted-foreground">
                <span className="font-medium text-foreground flex items-center">
                  <Building2 className="h-3.5 w-3.5 mr-1 text-muted-foreground" /> {job.company}
                </span>
                <span className="flex items-center">
                  <MapPin className="h-3.5 w-3.5 mr-1 text-muted-foreground" /> {job.location || "Remote"}
                </span>
                {job.type && (
                  <span className="flex items-center">
                    <Briefcase className="h-3.5 w-3.5 mr-1 text-muted-foreground" /> {job.type}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* 3-Column Tab Controls (No Horizontal Overflow on Mobile) */}
          <div className="grid grid-cols-3 gap-1 p-1 bg-muted rounded-lg mt-4 border border-border">
            <button
              type="button"
              onClick={() => setActiveTab("overview")}
              className={`px-2 py-1.5 text-xs font-medium rounded-md text-center truncate transition-colors ${
                activeTab === "overview"
                  ? "bg-background text-foreground shadow-sm font-semibold"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Description
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("match")}
              className={`px-2 py-1.5 text-xs font-medium rounded-md text-center truncate transition-colors ${
                activeTab === "match"
                  ? "bg-background text-foreground shadow-sm font-semibold"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <span className="sm:hidden">Match</span>
              <span className="hidden sm:inline">Match Breakdown</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("prep")}
              className={`px-2 py-1.5 text-xs font-medium rounded-md text-center truncate transition-colors ${
                activeTab === "prep"
                  ? "bg-background text-foreground shadow-sm font-semibold"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <span className="sm:hidden">Prep</span>
              <span className="hidden sm:inline">Interview Prep</span>
            </button>
          </div>
        </div>

        {/* Tab Body Content */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 min-h-0 space-y-5">
          {/* TAB 1: JOB DESCRIPTION */}
          {activeTab === "overview" && (
            <div className="space-y-4">
              {job.salary && (
                <div className="p-3 bg-muted/30 rounded-lg border border-border flex items-center justify-between text-xs">
                  <span className="text-muted-foreground font-medium">Salary</span>
                  <span className="font-semibold text-foreground text-sm">{job.salary}</span>
                </div>
              )}

              <div className="space-y-2">
                <h4 className="font-semibold text-xs text-muted-foreground uppercase tracking-wide">
                  Role Overview &amp; Requirements
                </h4>

                <div className="text-xs sm:text-sm text-foreground/90 leading-relaxed whitespace-pre-line">
                  {formattedDescription || "Full position specifications available on employer application portal."}
                </div>
              </div>

              {job.applyLink && (
                <div className="pt-3 border-t border-border flex items-center justify-between text-xs text-muted-foreground">
                  <span>Source: {job.company}</span>
                  <a
                    href={job.applyLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline flex items-center"
                  >
                    Original Posting <ExternalLink className="h-3 w-3 ml-1" />
                  </a>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: MATCH BREAKDOWN */}
          {activeTab === "match" && (
            <div className="space-y-4">
              <div className="p-3.5 bg-muted/20 border border-border rounded-lg space-y-2">
                <span className="font-semibold text-sm text-foreground block">Why this matches</span>
                <div className="space-y-1.5 text-xs text-muted-foreground">
                  {evaluation.whyMatched && evaluation.whyMatched.length > 0 ? (
                    evaluation.whyMatched.map((reason, idx) => (
                      <div key={idx} className="flex items-start space-x-2">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0 mt-0.5" />
                        <span className="leading-relaxed text-foreground/85">{reason}</span>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs">Alignment based on skills and role title.</p>
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="text-xs font-medium text-muted-foreground block">
                  Matched Skills ({evaluation.skillsMatched?.length || 0})
                </span>
                <div className="flex flex-wrap gap-1.5 p-3 rounded-lg bg-muted/20 border border-border min-h-[46px]">
                  {evaluation.skillsMatched && evaluation.skillsMatched.length > 0 ? (
                    evaluation.skillsMatched.map((s) => (
                      <Badge key={s} variant="secondary" className="text-xs font-normal">
                        {s}
                      </Badge>
                    ))
                  ) : (
                    <span className="text-xs text-muted-foreground">No direct skill overlap found.</span>
                  )}
                </div>
              </div>

              {evaluation.skillsGap && evaluation.skillsGap.length > 0 && (
                <div className="space-y-1.5">
                  <span className="text-xs font-medium text-muted-foreground block">
                    Missing / Mentioned in Posting ({evaluation.skillsGap.length})
                  </span>
                  <div className="flex flex-wrap gap-1.5 p-3 rounded-lg bg-muted/20 border border-border">
                    {evaluation.skillsGap.map((s) => (
                      <Badge key={s} variant="outline" className="text-xs font-normal text-muted-foreground">
                        {s}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: INTERVIEW PREPARATION */}
          {activeTab === "prep" && (
            <div className="space-y-4">
              <div className="space-y-2.5">
                <h4 className="font-semibold text-sm text-foreground">Interview Tips</h4>

                <div className="space-y-2">
                  {evaluation.interviewPrepTips && evaluation.interviewPrepTips.length > 0 ? (
                    evaluation.interviewPrepTips.map((tip, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-lg bg-muted/20 border border-border flex items-start gap-2.5 text-xs leading-relaxed"
                      >
                        <span className="font-semibold text-muted-foreground shrink-0">{idx + 1}.</span>
                        <span className="text-foreground/90">{tip}</span>
                      </div>
                    ))
                  ) : (
                    <div className="p-3 rounded-lg bg-muted/20 border border-border text-xs text-muted-foreground">
                      Prepare 2-3 project examples relevant to {job.title}.
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-1.5 pt-1">
                <label className="text-xs font-medium text-muted-foreground block">
                  Notes
                </label>
                <Textarea
                  placeholder="Recruiter name, referral, interview dates..."
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  rows={3}
                  className="text-xs rounded-lg"
                />
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-3 sm:px-6 border-t border-border bg-muted/20 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onSaveToggle(String(job.id))}
              className="h-8 px-2.5 text-xs"
            >
              {isSaved ? <BookmarkCheck className="h-3.5 w-3.5 sm:mr-1 text-primary" /> : <Bookmark className="h-3.5 w-3.5 sm:mr-1" />}
              <span className="hidden sm:inline">{isSaved ? "Saved" : "Save"}</span>
            </Button>

            {!isApplied ? (
              <Button
                variant="outline"
                size="sm"
                onClick={handleMarkApplied}
                className="h-8 px-2.5 text-xs"
              >
                <Send className="h-3.5 w-3.5 mr-1" /> Mark Applied
              </Button>
            ) : (
              <Badge variant="secondary" className="text-xs font-medium px-2.5 py-1 text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5 mr-1" /> Applied
              </Badge>
            )}
          </div>

          <Button
            size="sm"
            className="h-8 px-3.5 text-xs"
            onClick={handleApplyClick}
          >
            Apply <ExternalLink className="h-3.5 w-3.5 ml-1.5" />
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
