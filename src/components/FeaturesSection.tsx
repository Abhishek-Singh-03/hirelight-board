import { useNavigate } from "react-router-dom";
import { Sparkles, Bookmark, LayoutDashboard, FileText, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

const features = [
  {
    icon: Bookmark,
    iconBg: "bg-rose-50 border-rose-200",
    iconColor: "text-rose-600",
    title: "Discover Swipe Studio",
    subtitle: "Swipe or Browse",
    description:
      "Save strong roles with a quick swipe or inspect full descriptions side by side without losing your place.",
    badge: "Fast Discovery",
  },
  {
    icon: LayoutDashboard,
    iconBg: "bg-indigo-50 border-indigo-200",
    iconColor: "text-indigo-600",
    title: "Kanban Application Tracker",
    subtitle: "Structured Pipeline",
    description:
      "Move applications cleanly across Saved, Applied, Interviewing, and Offer stages from one workspace.",
    badge: "Free Forever",
  },
  {
    icon: FileText,
    iconBg: "bg-emerald-50 border-emerald-200",
    iconColor: "text-emerald-600",
    title: "AI Cover Letter Generator",
    subtitle: "Tailored Applications",
    description:
      "Match your resume highlights directly to each role description to draft concise, relevant cover letters.",
    badge: "Resume Match",
  },
  {
    icon: Sparkles,
    iconBg: "bg-amber-50 border-amber-200",
    iconColor: "text-amber-600",
    title: "AI Job Agent",
    subtitle: "Skill Scoring",
    description:
      "Evaluate 2,000+ open positions against your skills and experience to surface high-fit opportunities first.",
    badge: "BYOK Ready",
  },
];

export function FeaturesSection() {
  const navigate = useNavigate();

  return (
    <section className="py-16 px-4 bg-[#F8FAFC] border-t border-slate-200">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12 space-y-3">
          <div className="inline-flex items-center gap-1.5 bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-semibold px-3 py-1 rounded-full">
            <Sparkles className="h-3.5 w-3.5" />
            Career Intelligence Platform
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Built to bring clarity to your job search
          </h2>
          <p className="text-slate-600 text-sm sm:text-base max-w-xl mx-auto">
            Create a free account to unlock tracking, compensation insights, and AI-assisted role
            matching.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {features.map((f) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.2 }}
              className="rounded-xl border border-slate-200 bg-white p-6 hover:border-indigo-300 transition-colors"
            >
              <div className="flex flex-col h-full gap-4">
                <div className="flex items-center justify-between">
                  <div
                    className={`w-10 h-10 rounded-lg border flex items-center justify-center ${f.iconBg}`}
                  >
                    <f.icon className={`h-5 w-5 ${f.iconColor}`} />
                  </div>
                  <span className="text-[11px] font-semibold text-slate-600 bg-slate-100 border border-slate-200 px-2.5 py-0.5 rounded-full">
                    {f.badge}
                  </span>
                </div>

                <div>
                  <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1">
                    {f.subtitle}
                  </p>
                  <h3 className="text-base font-semibold text-slate-900 mb-1.5">{f.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{f.description}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="text-center mt-10">
          <Button
            size="lg"
            onClick={() => navigate("/auth?mode=register")}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium px-6 h-11 rounded-lg group"
          >
            Create Free Account
            <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
          </Button>
          <p className="text-slate-500 text-xs mt-2.5">
            Free for candidates. Verified roles updated daily.
          </p>
        </div>
      </div>
    </section>
  );
}
