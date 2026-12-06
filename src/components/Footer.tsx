import { Link } from "react-router-dom";
import logo from "@/assets/logo.png";

export function Footer() {
  const currentYear = new Date().getFullYear();

  const sections = [
    {
      title: "Platform",
      links: [
        { label: "Find Jobs", to: "/" },
        { label: "Discover Swipe", to: "/?view=swipe#jobs" },
        { label: "AI Job Agent", to: "/agent" },
        { label: "My Board", to: "/dashboard" },
      ],
    },
    {
      title: "Intelligence",
      links: [
        { label: "Salary Insights", to: "/salaries" },
        { label: "Interview Stories", to: "/community" },
        { label: "Career Blog", to: "/blog" },
        { label: "CodeVerse Practice", to: "/codeverse" },
      ],
    },
    {
      title: "Support",
      links: [
        { label: "Contact Us", to: "/contact" },
        { label: "Sign In", to: "/auth" },
      ],
    },
  ];

  return (
    <footer className="bg-white border-t border-slate-200 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="h-7 w-7 rounded-md bg-slate-900 flex items-center justify-center">
                <img src={logo} alt="GoJobWise" className="h-4 w-4 object-contain" />
              </div>
              <span className="font-semibold text-sm text-slate-900 tracking-tight">GoJobWise</span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed max-w-xs">
              AI-assisted career intelligence, curated job discovery, transparent salary insights, and interview readiness built for engineers.
            </p>
          </div>

          {sections.map((section) => (
            <div key={section.title} className="space-y-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                {section.title}
              </h3>
              <ul className="space-y-1.5">
                {section.links.map((l) => (
                  <li key={l.label}>
                    <Link
                      to={l.to}
                      className="text-xs text-slate-600 hover:text-slate-900 transition-colors"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-8 pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>&copy; {currentYear} GoJobWise. All rights reserved.</span>
          <span>gojobwise.com</span>
        </div>
      </div>
    </footer>
  );
}
