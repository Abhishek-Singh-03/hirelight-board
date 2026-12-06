"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, MapPin, Building2, ExternalLink, FileText, LogIn, Bookmark, Lock } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { motion, useAnimation, useMotionValue, useTransform } from "framer-motion";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/context/AuthContext";
import { useNavigate } from "react-router-dom";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { API_BASE_URL } from "@/lib/api";

export interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  applyLink: string;
  postedOn: string;
  category?: string;
  description?: string;
  salary?: string;
  type?: string;
  lastDateToApply?: string;
  experienceRequired?: string;
  educationRequired?: string;
  skills?: string;
  workMode?: string;
}

interface JobCardProps {
  job: Job;
  onClick?: () => void;
  matchScore?: number;
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  isLocked?: boolean;
  hideTrackButton?: boolean;
  disableSwipe?: boolean;
  isSelected?: boolean;
  compact?: boolean;
}

export function JobCard({
  job,
  onClick,
  matchScore,
  onSwipeLeft,
  onSwipeRight,
  isLocked,
  hideTrackButton,
  disableSwipe,
  isSelected,
  compact,
}: JobCardProps) {
  const controls = useAnimation();
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-250, 0, 250], [-4, 0, 4]);
  const applyOpacity = useTransform(x, [-120, -40], [1, 0]);
  const saveOpacity = useTransform(x, [40, 120], [0, 1]);
  const [isDragging, setIsDragging] = useState(false);
  const { toast } = useToast();
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const [showAuthDialog, setShowAuthDialog] = useState(false);

  const decodeHtml = (text: string): string => {
    if (!text) return "";
    return text
      .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&")
      .replace(/&quot;/g, '"').replace(/&#39;/g, "'")
      .replace(/&nbsp;/g, " ").replace(/&#\d+;/g, "")
      .replace(/<[^>]*>/g, "")
      .replace(/[#_*~`]/g, "")
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
      .replace(/\s+/g, " ")
      .trim();
  };

  const handleCardClick = () => {
    if (!isDragging && !isLocked) {
      if (onClick) onClick();
      else navigate(`/jobs/${job.id}`, { state: { job } });
    }
  };

  const handleApplyClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    window.open(job.applyLink, "_blank", "noopener,noreferrer");
  };

  const generateCoverLetter = (e: React.MouseEvent) => {
    e.stopPropagation();
    const text = `Dear Hiring Manager at ${job.company},\n\nI am writing to express my strong interest in the ${job.title} position.\nGiven my background and experience, I am confident in my ability to contribute effectively to your team.\n\nKey highlights from the role:\n"${job.description ? decodeHtml(job.description).substring(0, 150).trim() + "..." : "Core engineering requirements."}"\n\nI would welcome the opportunity to discuss how my skills align with your needs.\n\nBest regards,\n[Your Name]`;
    const blob = new Blob([text], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Cover_Letter_${(job.company || "Company").replace(/[^a-zA-Z0-9]/g, "_")}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: "Cover Letter Ready", description: `Downloaded tailored draft for ${job.company}.` });
  };

  const formatPostedDate = (dateString: string) => {
    try {
      return formatDistanceToNow(new Date(dateString), { addSuffix: true });
    } catch {
      return "Recently";
    }
  };

  const getCategoryStyle = (category?: string) => {
    switch (category?.toLowerCase()) {
      case "remote":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "fresher":
        return "bg-indigo-50 text-indigo-700 border-indigo-200";
      case "government":
        return "bg-amber-50 text-amber-700 border-amber-200";
      default:
        return "bg-slate-100 text-slate-700 border-slate-200";
    }
  };

  const initials = (job.company || "C")
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <motion.div
      drag={disableSwipe ? false : "x"}
      dragConstraints={{ left: -250, right: 250 }}
      dragElastic={0.12}
      style={{ x, rotate }}
      onDragStart={() => setIsDragging(true)}
      onDragEnd={(_, info) => {
        if (disableSwipe) return;
        setIsDragging(false);
        const offsetX = info.offset.x;
        const velocityX = info.velocity.x;
        const isLeftSwipe = offsetX < -120 || velocityX < -500;
        const isRightSwipe = offsetX > 120 || velocityX > 500;

        if (isLeftSwipe && onSwipeLeft) {
          controls.start({ x: -800, opacity: 0, transition: { duration: 0.25 } }).then(() => {
            onSwipeLeft();
            controls.set({ x: 0, opacity: 1 });
          });
        } else if (isRightSwipe && onSwipeRight) {
          if (!isAuthenticated) {
            controls.start({ x: 0, transition: { type: "spring", stiffness: 350, damping: 30 } });
            setShowAuthDialog(true);
            return;
          }
          controls.start({ x: 800, opacity: 0, transition: { duration: 0.25 } }).then(() => {
            onSwipeRight();
            controls.set({ x: 0, opacity: 1 });
          });
        } else if (isLeftSwipe && !onSwipeLeft) {
          controls.start({ x: -800, opacity: 0, transition: { duration: 0.25 } }).then(() => {
            window.open(job.applyLink, "_blank", "noopener,noreferrer");
            controls.set({ x: 0, opacity: 1 });
          });
        } else {
          controls.start({ x: 0, transition: { type: "spring", stiffness: 350, damping: 30 } });
        }
      }}
      animate={controls}
      className={`w-full ${disableSwipe ? "" : "cursor-grab active:cursor-grabbing"}`}
    >
      <Card
        onClick={handleCardClick}
        className={`relative overflow-hidden rounded-xl border transition-all duration-150 bg-white ${
          isSelected
            ? "border-indigo-500 ring-1 ring-indigo-500/30 shadow-sm"
            : "border-slate-200 hover:border-slate-300 shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
        } ${isLocked ? "opacity-60 select-none pointer-events-none" : "cursor-pointer"}`}
      >
        {isLocked && (
          <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-white/75 backdrop-blur-[2px]">
            <Lock className="h-6 w-6 text-slate-500 mb-1.5" />
            <span className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 px-2.5 py-1 rounded-md">
              Below Minimum Salary Threshold
            </span>
          </div>
        )}

        <CardContent className={`${compact ? "p-4" : "p-5"} relative z-10`}>
          {!disableSwipe && (
            <>
              <motion.span
                style={{ opacity: applyOpacity }}
                className="absolute right-4 top-4 text-xs font-semibold px-2.5 py-1 rounded-md bg-red-50 text-red-700 border border-red-200 pointer-events-none z-20"
              >
                Skip &larr;
              </motion.span>
              <motion.span
                style={{ opacity: saveOpacity }}
                className="absolute left-4 top-4 text-xs font-semibold px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 pointer-events-none z-20"
              >
                Save &rarr;
              </motion.span>
            </>
          )}

          <div className="space-y-3">
            {/* Header */}
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                <div className="h-10 w-10 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-xs font-semibold text-slate-700 shrink-0">
                  {initials}
                </div>
                <div className="min-w-0">
                  <h3 className="font-semibold text-sm sm:text-base text-slate-900 leading-snug line-clamp-2">
                    {job.title}
                  </h3>
                  <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-0.5">
                    <Building2 className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                    <span className="font-medium text-slate-700 truncate">{job.company}</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col items-end gap-1.5 shrink-0">
                {matchScore !== undefined && (
                  <Badge className="bg-indigo-50 text-indigo-700 border border-indigo-200 font-semibold text-[11px] tabular-nums">
                    {matchScore}% match
                  </Badge>
                )}
                {job.category && (
                  <Badge variant="outline" className={`${getCategoryStyle(job.category)} text-[11px] capitalize font-medium`}>
                    {job.category}
                  </Badge>
                )}
              </div>
            </div>

            {/* Metadata row */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-slate-400" />
                {job.location}
              </span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5 text-slate-400" />
                {formatPostedDate(job.postedOn)}
              </span>
              {job.salary && (
                <span className="font-mono font-medium text-slate-700 bg-slate-100 px-2 py-0.5 rounded text-[11px]">
                  {job.salary}
                </span>
              )}
              {job.type && (
                <span className="text-[11px] px-2 py-0.5 rounded bg-slate-100 text-slate-600 capitalize">
                  {job.type}
                </span>
              )}
            </div>

            {/* Excerpt */}
            {!compact && job.description && (
              <p className="text-xs sm:text-sm text-slate-600 line-clamp-2 leading-relaxed">
                {decodeHtml(job.description)}
              </p>
            )}

            {/* Action row */}
            <div className="pt-1 flex items-center gap-2">
              <Button
                size="sm"
                onClick={handleApplyClick}
                className="flex-1 h-8 bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium"
              >
                <ExternalLink className="h-3.5 w-3.5 mr-1.5" />
                Quick Apply
              </Button>

              {!hideTrackButton && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (!isAuthenticated) {
                      setShowAuthDialog(true);
                      return;
                    }
                    fetch(`${API_BASE_URL}/jobs/${job.id}/stage?status=SAVED`, {
                      method: "POST",
                      headers: { Authorization: `Bearer ${user?.token}` },
                    })
                      .then((res) => {
                        if (!res.ok) throw new Error("Failed to save");
                        const saved = JSON.parse(localStorage.getItem("savedJobs") || "[]");
                        if (!saved.find((s: Job) => s.id === job.id)) {
                          saved.push(job);
                          localStorage.setItem("savedJobs", JSON.stringify(saved));
                          toast({ title: "Job Saved", description: "Added to your tracker board." });

                          const today = new Date().toDateString();
                          const streakData = JSON.parse(
                            localStorage.getItem("hustleStreak") || '{"count": 0, "lastDate": ""}'
                          );
                          if (streakData.lastDate !== today) {
                            const yesterday = new Date(Date.now() - 86400000).toDateString();
                            streakData.count = streakData.lastDate === yesterday ? streakData.count + 1 : 1;
                            streakData.lastDate = today;
                            localStorage.setItem("hustleStreak", JSON.stringify(streakData));
                            window.dispatchEvent(new Event("hustle-streak-updated"));
                          }
                        } else {
                          toast({ title: "Already Saved", description: "This job is already in your tracker." });
                        }
                      })
                      .catch(() => {
                        toast({
                          title: "Connection Error",
                          description: "Could not save job to server. Please try again.",
                          variant: "destructive",
                        });
                      });
                  }}
                  className="h-8 px-3 text-xs font-medium border-slate-200 text-slate-700 hover:bg-slate-50"
                >
                  <Bookmark className="h-3.5 w-3.5 mr-1.5 text-slate-500" />
                  Save
                </Button>
              )}

              <Button
                size="icon"
                variant="outline"
                onClick={generateCoverLetter}
                title="Download Cover Letter Draft"
                className="h-8 w-8 border-slate-200 text-slate-600 hover:bg-slate-50"
              >
                <FileText className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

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
              Sign in or create a free account to save opportunities, track applications, and sync your pipeline across devices.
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
    </motion.div>
  );
}
