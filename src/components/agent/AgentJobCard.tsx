import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EvaluatedJobMatch } from "@/lib/agent/types";
import {
  Sparkles,
  Building2,
  MapPin,
  Briefcase,
  Bookmark,
  BookmarkCheck,
  ChevronRight,
  TrendingUp,
  CheckCircle2,
} from "lucide-react";

interface AgentJobCardProps {
  match: EvaluatedJobMatch;
  isSaved: boolean;
  onSaveToggle: (jobId: string) => void;
  onOpenDetails: (match: EvaluatedJobMatch) => void;
}

export function AgentJobCard({ match, isSaved, onSaveToggle, onOpenDetails }: AgentJobCardProps) {
  const { job, evaluation } = match;
  const score = evaluation.matchScore;

  const getScoreBadge = (val: number) => {
    if (val >= 80) {
      return "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20";
    }
    if (val >= 65) {
      return "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20";
    }
    return "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20";
  };

  const initials = (job.company || "Company")
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <Card className="group hover:shadow-md transition-all duration-200 border-border/80 hover:border-indigo-500/50 bg-card rounded-2xl overflow-hidden flex flex-col justify-between">
      <CardContent className="p-5 space-y-4">
        {/* Top Header Row with Company Avatar & Match Score */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start space-x-3 min-w-0">
            {/* Avatar Squircle */}
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-indigo-500/10 to-indigo-600/15 border border-indigo-500/20 flex items-center justify-center font-bold text-xs text-indigo-600 dark:text-indigo-400 shrink-0">
              {initials}
            </div>

            <div className="min-w-0 space-y-0.5">
              <div className="flex items-center space-x-2">
                <h3 className="font-bold text-sm sm:text-base text-foreground group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors truncate">
                  {job.title}
                </h3>
                {evaluation.tier === "AI_BYOK" && (
                  <Badge variant="outline" className="text-[10px] py-0 px-1.5 h-4 text-indigo-600 dark:text-indigo-400 border-indigo-300 dark:border-indigo-800">
                    <Sparkles className="h-2.5 w-2.5 mr-0.5" /> AI
                  </Badge>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-y-1 gap-x-2.5 text-xs text-muted-foreground">
                <span className="font-medium text-foreground flex items-center">
                  <Building2 className="h-3 w-3 mr-1 text-muted-foreground" />
                  {job.company}
                </span>
                <span className="flex items-center">
                  <MapPin className="h-3 w-3 mr-1 text-muted-foreground" />
                  {job.location || "Remote"}
                </span>
                {job.type && (
                  <span className="flex items-center">
                    <Briefcase className="h-3 w-3 mr-1 text-muted-foreground" />
                    {job.type}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Match Score Badge */}
          <div className={`px-2.5 py-1 rounded-full border text-xs font-bold flex items-center space-x-1 shrink-0 ${getScoreBadge(score)}`}>
            <TrendingUp className="h-3 w-3 mr-1" />
            <span>{score}% Match</span>
          </div>
        </div>

        {/* Why this job matches section */}
        {evaluation.whyMatched && evaluation.whyMatched.length > 0 && (
          <div className="space-y-1.5 bg-muted/25 p-3 rounded-xl border border-border/60 text-xs">
            <span className="font-semibold text-foreground flex items-center text-[11px]">
              <Sparkles className="h-3 w-3 mr-1 text-indigo-500" />
              Match Highlights:
            </span>
            <div className="space-y-1 text-muted-foreground">
              {evaluation.whyMatched.slice(0, 2).map((reason, idx) => (
                <div key={idx} className="flex items-start space-x-1.5 line-clamp-1">
                  <CheckCircle2 className="h-3 w-3 text-emerald-500 shrink-0 mt-0.5" />
                  <span>{reason}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Skills Breakdown */}
        <div className="space-y-1.5 text-xs">
          {evaluation.skillsMatched && evaluation.skillsMatched.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-muted-foreground font-medium text-[11px] mr-0.5">Skills you have:</span>
              {evaluation.skillsMatched.slice(0, 4).map((skill) => (
                <Badge key={skill} variant="secondary" className="text-[11px] px-2 py-0.5 bg-muted/50 border border-border/60 font-normal">
                  {skill}
                </Badge>
              ))}
              {evaluation.skillsMatched.length > 4 && (
                <span className="text-[11px] text-muted-foreground">+{evaluation.skillsMatched.length - 4}</span>
              )}
            </div>
          )}

          {evaluation.skillsGap && evaluation.skillsGap.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-muted-foreground font-medium text-[11px] mr-0.5">Skills to improve:</span>
              {evaluation.skillsGap.slice(0, 3).map((gap) => (
                <Badge key={gap} variant="outline" className="text-[11px] px-2 py-0.5 border-dashed font-normal text-muted-foreground">
                  {gap}
                </Badge>
              ))}
            </div>
          )}
        </div>

        {/* Card Footer Actions */}
        <div className="pt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-border/60">
          <div className="text-xs text-muted-foreground truncate max-w-[150px]">
            {job.salary ? <span className="font-semibold text-foreground">{job.salary}</span> : <span>Salary: Disclosed on apply</span>}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onSaveToggle(String(job.id))}
              className={`h-8 px-2.5 text-xs rounded-xl ${isSaved ? "text-indigo-600 border-indigo-300 dark:border-indigo-800 bg-indigo-50/50 dark:bg-indigo-950/30" : ""}`}
            >
              {isSaved ? <BookmarkCheck className="h-3.5 w-3.5 mr-1" /> : <Bookmark className="h-3.5 w-3.5 mr-1" />}
              {isSaved ? "Saved" : "Save Job"}
            </Button>

            <Button
              size="sm"
              onClick={() => onOpenDetails(match)}
              className="h-8 px-3 text-xs bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-medium shadow-sm"
            >
              Match Details <ChevronRight className="h-3.5 w-3.5 ml-1" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
