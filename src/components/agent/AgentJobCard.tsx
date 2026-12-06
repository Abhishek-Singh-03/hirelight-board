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
    <Card className="hover:border-primary/40 transition-colors border-border bg-card rounded-xl overflow-hidden flex flex-col justify-between">
      <CardContent className="p-4 sm:p-5 space-y-3.5">
        {/* Header Row */}
        <div className="flex items-start justify-between gap-2.5">
          <div className="flex items-start space-x-3 min-w-0">
            <div className="h-9 w-9 rounded-lg bg-muted border border-border flex items-center justify-center font-semibold text-xs text-foreground shrink-0">
              {initials}
            </div>

            <div className="min-w-0 space-y-0.5">
              <h3 className="font-semibold text-sm sm:text-base text-foreground truncate">
                {job.title}
              </h3>

              <div className="flex flex-wrap items-center gap-y-0.5 gap-x-2.5 text-xs text-muted-foreground">
                <span className="font-medium text-foreground/90 flex items-center">
                  <Building2 className="h-3 w-3 mr-1" />
                  {job.company}
                </span>
                <span className="flex items-center">
                  <MapPin className="h-3 w-3 mr-1" />
                  {job.location || "Remote"}
                </span>
                {job.type && (
                  <span className="hidden sm:flex items-center">
                    <Briefcase className="h-3 w-3 mr-1" />
                    {job.type}
                  </span>
                )}
              </div>
            </div>
          </div>

          <Badge variant="outline" className={`shrink-0 text-xs font-semibold ${getScoreBadge(score)}`}>
            {score}% match
          </Badge>
        </div>

        {/* Summary Highlight */}
        {evaluation.whyMatched && evaluation.whyMatched.length > 0 && (
          <p className="text-xs text-muted-foreground line-clamp-2">
            {evaluation.whyMatched[0]}
          </p>
        )}

        {/* Skills Breakdown */}
        <div className="space-y-1.5 text-xs">
          {evaluation.skillsMatched && evaluation.skillsMatched.length > 0 && (
            <div className="flex flex-wrap items-center gap-1">
              <span className="text-muted-foreground text-[11px] mr-0.5">Matched:</span>
              {evaluation.skillsMatched.slice(0, 4).map((skill) => (
                <Badge key={skill} variant="secondary" className="text-[11px] px-1.5 py-0 font-normal">
                  {skill}
                </Badge>
              ))}
              {evaluation.skillsMatched.length > 4 && (
                <span className="text-[11px] text-muted-foreground">+{evaluation.skillsMatched.length - 4}</span>
              )}
            </div>
          )}

          {evaluation.skillsGap && evaluation.skillsGap.length > 0 && (
            <div className="flex flex-wrap items-center gap-1">
              <span className="text-muted-foreground text-[11px] mr-0.5">Missing:</span>
              {evaluation.skillsGap.slice(0, 3).map((gap) => (
                <Badge key={gap} variant="outline" className="text-[11px] px-1.5 py-0 font-normal text-muted-foreground">
                  {gap}
                </Badge>
              ))}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="pt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-border">
          <div className="text-xs text-muted-foreground truncate max-w-[140px]">
            {job.salary ? <span className="font-medium text-foreground">{job.salary}</span> : <span>{job.type || "Full-time"}</span>}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onSaveToggle(String(job.id))}
              className="h-8 px-2.5 text-xs"
            >
              {isSaved ? <BookmarkCheck className="h-3.5 w-3.5 mr-1 text-primary" /> : <Bookmark className="h-3.5 w-3.5 mr-1" />}
              {isSaved ? "Saved" : "Save"}
            </Button>

            <Button
              size="sm"
              onClick={() => onOpenDetails(match)}
              className="h-8 px-3 text-xs"
            >
              Details <ChevronRight className="h-3.5 w-3.5 ml-0.5" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
