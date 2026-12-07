import { Search, TrendingUp, Users, MapPin, Loader2, Sparkles, Layers, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Link } from "react-router-dom";

interface HeroSectionProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  onSearchSubmit: () => void;
  totalJobs: number;
  loading: boolean;
}

export function HeroSection({
  searchTerm,
  onSearchChange,
  onSearchSubmit,
  totalJobs,
  loading,
}: HeroSectionProps) {
  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchSubmit();
  };

  const stats = [
    { icon: TrendingUp, label: "Verified Active Roles", value: totalJobs > 0 ? totalJobs.toLocaleString() : "2,400+" },
    { icon: Users, label: "Hiring Companies", value: "500+" },
    { icon: MapPin, label: "Locations & Remote", value: "50+" },
  ];

  return (
    <section className="bg-white border-b border-slate-200 px-4 sm:px-6 py-8 md:py-10">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200/80 text-indigo-700 text-xs font-medium">
              <Sparkles className="h-3.5 w-3.5 shrink-0" />
              <span>AI Career Intelligence &amp; Curated Tech Hiring</span>
            </div>

            <h1 className="text-2xl sm:text-3xl md:text-4xl font-semibold text-slate-900 tracking-tight leading-tight">
              Find your next engineering role with clarity.
            </h1>

            <p className="text-sm sm:text-base text-slate-600 max-w-2xl leading-relaxed">
              Search verified roles across startups and enterprises, swipe to shortlist in Discover Mode, or let the AI Job Agent rank matches from your resume.
            </p>

            {/* Primary Search Bar */}
            <form onSubmit={handleFormSubmit} className="flex flex-col sm:flex-row gap-2 max-w-xl pt-1">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 pointer-events-none" />
                <Input
                  placeholder="Title, skill (React, Java, SQL), or company..."
                  value={searchTerm}
                  onChange={(e) => onSearchChange(e.target.value)}
                  className="pl-9 pr-8 h-10 bg-slate-50 border-slate-200 text-sm text-slate-900"
                />
                {searchTerm && (
                  <button
                    type="button"
                    onClick={() => onSearchChange("")}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
              <Button
                type="submit"
                className="h-10 px-5 bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium shrink-0"
              >
                Search Jobs
              </Button>
            </form>

            <div className="flex flex-wrap items-center gap-3 pt-1 text-xs">
              <Link
                to="/agent"
                className="inline-flex items-center gap-1.5 font-medium text-indigo-600 hover:text-indigo-700"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Open AI Job Agent</span>
                <span className="px-1.5 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-semibold leading-none">
                  Free
                </span>
                <span>&rarr;</span>
              </Link>
              <span className="text-slate-300">|</span>
              <Link
                to="/?view=swipe#jobs"
                className="inline-flex items-center gap-1.5 font-medium text-slate-600 hover:text-slate-900"
              >
                <Layers className="h-3.5 w-3.5" /> Try Discover Swipe Mode
              </Link>
            </div>
          </div>

          {/* Metrics Summary Grid */}
          <div className="lg:col-span-5 grid grid-cols-3 gap-3">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="p-3.5 sm:p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5"
              >
                <stat.icon className="h-4 w-4 text-indigo-600" />
                <div className="text-lg sm:text-xl font-semibold text-slate-900 tabular-nums">
                  {loading && stat.label === "Verified Active Roles" ? (
                    <Loader2 className="h-4 w-4 animate-spin text-slate-400" />
                  ) : (
                    stat.value
                  )}
                </div>
                <div className="text-[11px] font-medium text-slate-500 leading-snug">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
