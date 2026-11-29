import { useState } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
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
      <DialogContent className="max-w-3xl max-h-[88vh] overflow-hidden flex flex-col p-0 bg-background border border-border shadow-2xl rounded-2xl">
        {/* Top Header Card */}
        <div className="p-6 border-b border-border bg-slate-50/60 dark:bg-slate-900/40 relative">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start space-x-3.5">
              {/* Company Logo Squircle */}
              <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-indigo-500/10 to-indigo-600/20 border border-indigo-500/20 flex items-center justify-center font-bold text-base text-indigo-600 dark:text-indigo-400 shrink-0 shadow-sm">
                {initials}
              </div>

              <div className="space-y-1">
                <div className="flex items-center space-x-2.5">
                  <h2 className="text-xl font-bold tracking-tight text-foreground">{job.title}</h2>
                  <div className={`px-2.5 py-0.5 rounded-full border text-xs font-bold inline-flex items-center space-x-1 ${getScoreColor(evaluation.matchScore)}`}>
                    <TrendingUp className="h-3 w-3 mr-1" />
                    <span>{evaluation.matchScore}% Match</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-y-1 gap-x-3.5 text-xs text-muted-foreground pt-0.5">
                  <span className="font-semibold text-foreground flex items-center">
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
                  {job.postedOn && (
                    <span className="flex items-center">
                      <Clock className="h-3.5 w-3.5 mr-1 text-muted-foreground" /> {job.postedOn}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Quick Header Actions */}
            <div className="flex items-center space-x-2 shrink-0">
              <Button
                variant="outline"
                size="sm"
                onClick={() => onSaveToggle(String(job.id))}
                className={`h-9 px-3 rounded-xl border-border text-xs font-medium ${
                  isSaved ? "text-indigo-600 border-indigo-300 dark:border-indigo-800 bg-indigo-50/50 dark:bg-indigo-950/30" : ""
                }`}
              >
                {isSaved ? <BookmarkCheck className="h-4 w-4 mr-1.5" /> : <Bookmark className="h-4 w-4 mr-1.5" />}
                {isSaved ? "Saved" : "Save Job"}
              </Button>

              <Button
                size="sm"
                className="h-9 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-sm"
                onClick={handleApplyClick}
              >
                Apply on Website <ExternalLink className="h-3.5 w-3.5 ml-1.5" />
              </Button>
            </div>
          </div>

          {/* Segmented Tab Controls */}
          <div className="flex items-center space-x-1 p-1 bg-muted/60 rounded-xl mt-5 w-fit border border-border/40">
            <button
              onClick={() => setActiveTab("overview")}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-all ${
                activeTab === "overview"
                  ? "bg-background text-foreground shadow-sm font-semibold"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <FileText className="h-3.5 w-3.5 inline mr-1.5" /> Job Description
            </button>
            <button
              onClick={() => setActiveTab("match")}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-all ${
                activeTab === "match"
                  ? "bg-background text-foreground shadow-sm font-semibold"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Target className="h-3.5 w-3.5 inline mr-1.5" /> Match Breakdown
            </button>
            <button
              onClick={() => setActiveTab("prep")}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-all ${
                activeTab === "prep"
                  ? "bg-background text-foreground shadow-sm font-semibold"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Lightbulb className="h-3.5 w-3.5 inline mr-1.5" /> Interview Prep Tips
            </button>
          </div>
        </div>

        {/* Tab Body Content */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {/* TAB 1: JOB DESCRIPTION */}
          {activeTab === "overview" && (
            <div className="space-y-5">
              {job.salary && (
                <div className="p-3.5 bg-muted/30 rounded-xl border border-border flex items-center justify-between text-xs">
                  <div className="flex items-center space-x-2">
                    <DollarSign className="h-4 w-4 text-emerald-600" />
                    <span className="text-muted-foreground font-medium">Published Compensation:</span>
                  </div>
                  <span className="font-bold text-foreground text-sm">{job.salary}</span>
                </div>
              )}

              <div className="space-y-3">
                <h4 className="font-bold text-sm tracking-tight text-foreground uppercase text-[11px] text-muted-foreground">
                  Role Overview & Requirements
                </h4>

                {/* Clean Formatted Description with Typography */}
                <div className="text-xs sm:text-sm text-foreground/90 leading-relaxed space-y-3 whitespace-pre-line font-normal">
                  {formattedDescription || "Full position specifications available on employer application portal."}
                </div>
              </div>

              {job.applyLink && (
                <div className="pt-4 border-t border-border flex items-center justify-between text-xs text-muted-foreground">
                  <span>Source: {job.company} Career Feed</span>
                  <a
                    href={job.applyLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-indigo-600 dark:text-indigo-400 hover:underline flex items-center"
                  >
                    View Original Posting <ExternalLink className="h-3 w-3 ml-1" />
                  </a>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: MATCH BREAKDOWN */}
          {activeTab === "match" && (
            <div className="space-y-5">
              {/* Objective Match Reasons */}
              <div className="p-4 bg-muted/20 border border-border rounded-xl space-y-2.5">
                <div className="flex items-center space-x-2">
                  <Sparkles className="h-4 w-4 text-indigo-500" />
                  <span className="font-bold text-sm text-foreground">Why this opportunity matches you:</span>
                </div>
                <div className="space-y-2 text-xs text-muted-foreground">
                  {evaluation.whyMatched && evaluation.whyMatched.length > 0 ? (
                    evaluation.whyMatched.map((reason, idx) => (
                      <div key={idx} className="flex items-start space-x-2">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0 mt-0.5" />
                        <span className="leading-relaxed text-foreground/80">{reason}</span>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs italic">Strong alignment across role domain and technology stack.</p>
                  )}
                </div>
              </div>

              {/* Skills You Already Have */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                    Skills You Possess ({evaluation.skillsMatched?.length || 0})
                  </span>
                  <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">
                    100% Verified in Profile
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5 p-3 rounded-xl bg-muted/20 border border-border min-h-[50px]">
                  {evaluation.skillsMatched && evaluation.skillsMatched.length > 0 ? (
                    evaluation.skillsMatched.map((s) => (
                      <Badge
                        key={s}
                        variant="secondary"
                        className="text-xs px-2.5 py-1 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
                      >
                        <CheckCircle2 className="h-3 w-3 mr-1" />
                        {s}
                      </Badge>
                    ))
                  ) : (
                    <span className="text-xs text-muted-foreground italic">Add more skills in onboarding to see detailed overlap.</span>
                  )}
                </div>
              </div>

              {/* Skills to Strengthen */}
              {evaluation.skillsGap && evaluation.skillsGap.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                      Skills to Strengthen ({evaluation.skillsGap.length})
                    </span>
                    <span className="text-[11px] text-muted-foreground">Mentioned in posting</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 p-3 rounded-xl bg-muted/20 border border-border">
                    {evaluation.skillsGap.map((s) => (
                      <Badge
                        key={s}
                        variant="outline"
                        className="text-xs px-2.5 py-1 border-dashed text-muted-foreground bg-background"
                      >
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
            <div className="space-y-5">
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <Lightbulb className="h-4 w-4 text-amber-500" />
                  <h4 className="font-bold text-sm text-foreground">Strategic Interview Focus Areas</h4>
                </div>

                <div className="space-y-2.5">
                  {evaluation.interviewPrepTips && evaluation.interviewPrepTips.length > 0 ? (
                    evaluation.interviewPrepTips.map((tip, idx) => (
                      <div
                        key={idx}
                        className="p-3.5 rounded-xl bg-muted/30 border border-border/80 flex items-start space-x-3 text-xs leading-relaxed"
                      >
                        <span className="font-bold text-xs h-5 w-5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0 border border-indigo-200 dark:border-indigo-800">
                          {idx + 1}
                        </span>
                        <span className="text-foreground/90">{tip}</span>
                      </div>
                    ))
                  ) : (
                    <div className="p-3.5 rounded-xl bg-muted/30 border border-border text-xs text-muted-foreground">
                      Prepare 2-3 STAR method stories demonstrating hands-on architectural problem solving for {job.title}.
                    </div>
                  )}
                </div>
              </div>

              {/* Application Tracking Notes */}
              <div className="space-y-2 pt-2">
                <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider block">
                  Private Application Notes
                </label>
                <Textarea
                  placeholder="Keep track of recruiter contacts, referral names, interview rounds, or follow-up dates..."
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  rows={3}
                  className="text-xs rounded-xl"
                />
              </div>
            </div>
          )}
        </div>

        {/* Modal Bottom Bar */}
        <div className="p-4 border-t border-border bg-slate-50/70 dark:bg-slate-900/40 flex items-center justify-between">
          <div>
            {!isApplied ? (
              <Button
                variant="outline"
                size="sm"
                onClick={handleMarkApplied}
                className="text-xs font-semibold border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 rounded-xl"
              >
                <Send className="h-3.5 w-3.5 mr-1.5" /> Mark as Applied
              </Button>
            ) : (
              <Badge className="bg-emerald-600 text-white px-3 py-1 text-xs rounded-full">
                <CheckCircle2 className="h-3.5 w-3.5 mr-1" /> Applied & Tracked
              </Badge>
            )}
          </div>

          <div className="flex items-center space-x-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onOpenChange(false)}
              className="text-xs text-muted-foreground hover:text-foreground rounded-xl"
            >
              Close
            </Button>
            <Button
              size="sm"
              className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-4 rounded-xl shadow-sm"
              onClick={handleApplyClick}
            >
              Apply Directly <ExternalLink className="h-3.5 w-3.5 ml-1.5" />
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
