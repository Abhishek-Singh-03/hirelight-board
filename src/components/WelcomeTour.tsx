import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Bookmark, LayoutDashboard, FileText, Sparkles, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import logo from "@/assets/logo.png";

const VISITOR_KEY = "gjw_visitor_tour_v2";
const USER_KEY = "gjw_user_tour_v2";

const features = [
  {
    icon: Bookmark,
    color: "text-rose-600",
    bg: "bg-rose-50",
    border: "border-rose-200",
    label: "Discover Swipe Studio",
    desc: "Swipe through curated openings or browse split-view",
  },
  {
    icon: LayoutDashboard,
    color: "text-indigo-600",
    bg: "bg-indigo-50",
    border: "border-indigo-200",
    label: "Kanban Application Tracker",
    desc: "Track every stage from saved role to offer",
  },
  {
    icon: FileText,
    color: "text-emerald-600",
    bg: "bg-emerald-50",
    border: "border-emerald-200",
    label: "AI Cover Letter Generator",
    desc: "Generate tailored cover letters from your resume",
  },
  {
    icon: Sparkles,
    color: "text-amber-600",
    bg: "bg-amber-50",
    border: "border-amber-200",
    label: "AI Job Agent & Skill Match",
    desc: "Filter 2,000+ listings by your exact skill profile",
  },
];

interface WelcomeTourProps {
  mode: "visitor" | "user";
}

export function WelcomeTour({ mode }: WelcomeTourProps) {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const storageKey = mode === "visitor" ? VISITOR_KEY : USER_KEY;

  useEffect(() => {
    const seen = localStorage.getItem(storageKey);
    if (!seen) {
      const t = setTimeout(() => setOpen(true), 900);
      return () => clearTimeout(t);
    }
  }, [storageKey]);

  const close = () => {
    localStorage.setItem(storageKey, "true");
    setOpen(false);
  };

  const handleCta = () => {
    close();
    navigate(mode === "visitor" ? "/auth?mode=register" : "/dashboard");
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="bg"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs"
            onClick={close}
          />

          <motion.div
            key="modal"
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.97 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none"
          >
            <div className="pointer-events-auto flex w-full max-w-2xl rounded-xl overflow-hidden shadow-xl border border-slate-200 bg-white">
              {/* Left Sidebar Brand Column */}
              <div className="hidden sm:flex flex-col justify-between w-56 flex-shrink-0 bg-slate-50 border-r border-slate-200 p-6">
                <div>
                  <div className="flex items-center gap-2 mb-6">
                    <img src={logo} alt="GoJobWise" className="h-7 w-7 object-contain" />
                    <span className="text-slate-900 font-bold text-sm tracking-tight">
                      GoJobWise
                    </span>
                  </div>
                  <h2 className="text-slate-900 font-bold text-lg leading-snug">
                    Job search,{" "}
                    <span className="text-indigo-600">organized with clarity.</span>
                  </h2>
                  <p className="text-slate-500 text-xs mt-3 leading-relaxed">
                    Career intelligence, verified pay bands, and Kanban tracking in one clean
                    workspace.
                  </p>
                </div>

                <div className="bg-white border border-slate-200 rounded-lg p-3.5 text-center">
                  <p className="text-xl font-bold text-slate-900 tabular-nums">2,000+</p>
                  <p className="text-[11px] text-slate-500 font-medium mt-0.5">Active Openings</p>
                </div>
              </div>

              {/* Right Content Panel */}
              <div className="flex-1 bg-white p-6 flex flex-col">
                <div className="flex items-start justify-between mb-5">
                  <div>
                    <p className="text-[11px] font-semibold text-indigo-600 uppercase tracking-wider mb-1">
                      {mode === "visitor" ? "Welcome to GoJobWise" : "Workspace ready"}
                    </p>
                    <h3 className="text-lg font-bold text-slate-900">
                      {mode === "visitor"
                        ? "Built for focused career search"
                        : "Explore your career toolkit"}
                    </h3>
                  </div>
                  <button
                    onClick={close}
                    className="text-slate-400 hover:text-slate-700 transition-colors mt-0.5 flex-shrink-0 ml-3"
                    aria-label="Close welcome dialog"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <div className="flex flex-col gap-2.5 flex-1">
                  {features.map((f) => (
                    <div
                      key={f.label}
                      className="flex items-center gap-3.5 rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 py-2.5"
                    >
                      <div
                        className={`flex-shrink-0 w-8 h-8 rounded-lg ${f.bg} border ${f.border} flex items-center justify-center`}
                      >
                        <f.icon className={`h-4 w-4 ${f.color}`} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 truncate">{f.label}</p>
                        <p className="text-xs text-slate-500 truncate">{f.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-5 flex items-center gap-3">
                  <button
                    onClick={close}
                    className="text-xs font-medium text-slate-500 hover:text-slate-800 transition-colors flex-shrink-0"
                  >
                    {mode === "visitor" ? "Skip for now" : "Dismiss"}
                  </button>
                  <Button
                    onClick={handleCta}
                    className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-medium h-10 group"
                  >
                    {mode === "visitor" ? "Create Free Account" : "Go to Dashboard"}
                    <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
                  </Button>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
