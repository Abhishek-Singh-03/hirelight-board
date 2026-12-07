import { useState, useEffect, ReactNode } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useTheme } from "next-themes";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import logo from "@/assets/logo.png";
import {
  Search,
  LayoutDashboard,
  Layers,
  Briefcase,
  Sparkles,
  Compass,
  Kanban,
  Bookmark,
  CircleDollarSign,
  MessageSquare,
  BookOpen,
  Gamepad2,
  Building2,
  HelpCircle,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  Flame,
  LogIn,
  LogOut,
  User as UserIcon,
  Sun,
  Moon,
  X,
} from "lucide-react";

interface AppShellProps {
  children: ReactNode;
  searchTerm?: string;
  onSearchChange?: (val: string) => void;
  onSearchSubmit?: () => void;
  title?: string;
  subtitle?: string;
  headerActions?: ReactNode;
}

interface NavEntry {
  label: string;
  href: string;
  icon: typeof Briefcase;
  match: (pathname: string, search: string) => boolean;
  show?: boolean;
}

export function AppShell({
  children,
  searchTerm,
  onSearchChange,
  onSearchSubmit,
  title,
  subtitle,
  headerActions,
}: AppShellProps) {
  const { user, isAuthenticated, isRecruiter, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const isDark = theme === "dark";
  const location = useLocation();
  const navigate = useNavigate();

  const [collapsed, setCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem("gjw_sidebar_collapsed") === "true";
    } catch {
      return false;
    }
  });
  const [mobileOpen, setMobileOpen] = useState(false);
  const [localSearch, setLocalSearch] = useState(searchTerm ?? "");
  const [streak, setStreak] = useState(0);

  useEffect(() => {
    if (searchTerm !== undefined) setLocalSearch(searchTerm);
  }, [searchTerm]);

  useEffect(() => {
    const loadStreak = () => {
      try {
        const data = JSON.parse(localStorage.getItem("hustleStreak") || '{"count":0,"lastDate":""}');
        const today = new Date().toDateString();
        const yesterday = new Date(Date.now() - 86400000).toDateString();
        if (data.lastDate && data.lastDate !== today && data.lastDate !== yesterday) {
          setStreak(0);
        } else {
          setStreak(data.count || 0);
        }
      } catch {
        setStreak(0);
      }
    };
    loadStreak();
    window.addEventListener("hustle-streak-updated", loadStreak);
    return () => window.removeEventListener("hustle-streak-updated", loadStreak);
  }, []);

  const toggleSidebar = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("gjw_sidebar_collapsed", String(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const handleSearchTrigger = () => {
    if (onSearchSubmit) {
      onSearchSubmit();
    } else {
      const q = localSearch.trim();
      navigate(q ? `/?search=${encodeURIComponent(q)}` : "/");
    }
  };

  const navGroups: Array<{ heading: string; items: NavEntry[] }> = [
    {
      heading: "Main",
      items: [
        {
          label: "Dashboard",
          href: "/dashboard",
          icon: LayoutDashboard,
          match: (p, s) => p === "/dashboard" && !s.includes("tab="),
          show: !isRecruiter,
        },
        {
          label: "Discover Jobs",
          href: "/?view=swipe#jobs",
          icon: Layers,
          match: (p, s) => p === "/" && s.includes("view=swipe"),
          show: !isRecruiter,
        },
        {
          label: "Find Jobs",
          href: "/",
          icon: Briefcase,
          match: (p, s) => (p === "/" && !s.includes("view=swipe")) || p.startsWith("/jobs/"),
          show: !isRecruiter,
        },
        {
          label: "AI Job Agent",
          href: "/agent",
          icon: Sparkles,
          match: (p) => p === "/agent" || p === "/ai-agent",
          show: !isRecruiter,
        },
      ],
    },
    {
      heading: "Career",
      items: [
        {
          label: "Career Compass",
          href: "/dashboard?tab=compass",
          icon: Compass,
          match: (p, s) => p === "/dashboard" && s.includes("tab=compass"),
          show: !isRecruiter,
        },
        {
          label: "My Applications",
          href: "/dashboard?tab=board",
          icon: Kanban,
          match: (p, s) => p === "/dashboard" && s.includes("tab=board"),
          show: !isRecruiter,
        },
        {
          label: "Saved Jobs",
          href: "/dashboard?tab=saved",
          icon: Bookmark,
          match: (p, s) => p === "/dashboard" && s.includes("tab=saved"),
          show: !isRecruiter,
        },
        {
          label: "Salary Insights",
          href: "/salaries",
          icon: CircleDollarSign,
          match: (p) => p === "/salaries",
        },
        {
          label: "Community",
          href: "/community",
          icon: MessageSquare,
          match: (p) => p.startsWith("/community"),
        },
      ],
    },
    {
      heading: "Explore",
      items: [
        {
          label: "Career Blog",
          href: "/blog",
          icon: BookOpen,
          match: (p) => p.startsWith("/blog"),
        },
        {
          label: "CodeVerse Lab",
          href: "/codeverse",
          icon: Gamepad2,
          match: (p) => p.startsWith("/codeverse"),
        },
      ],
    },
    {
      heading: "Account",
      items: [
        {
          label: "Talent Hub",
          href: "/talent",
          icon: Building2,
          match: (p) => p === "/talent",
          show: isRecruiter,
        },
        {
          label: "Contact & Help",
          href: "/contact",
          icon: HelpCircle,
          match: (p) => p === "/contact",
        },
      ],
    },
  ];

  const renderNavContent = (isCompact: boolean, closeDrawer?: () => void) => (
    <div className="flex flex-col h-full">
      {/* Brand Row */}
      <div className={`h-14 px-3.5 border-b border-slate-200 flex items-center ${isCompact ? "justify-center" : "justify-between"}`}>
        <Link
          to="/"
          onClick={closeDrawer}
          className="flex items-center gap-2.5 min-w-0"
        >
          <div className="h-8 w-8 rounded-lg bg-slate-900 flex items-center justify-center shrink-0">
            <img src={logo} alt="GoJobWise" className="h-5 w-5 object-contain" />
          </div>
          {!isCompact && (
            <div className="min-w-0">
              <span className="text-sm font-semibold text-slate-900 tracking-tight block leading-none">
                GoJobWise
              </span>
              <span className="text-[11px] text-slate-500 block mt-0.5">
                Career Intelligence
              </span>
            </div>
          )}
        </Link>

        {!closeDrawer && !isCompact && (
          <button
            type="button"
            onClick={toggleSidebar}
            title="Collapse sidebar"
            aria-label="Collapse sidebar"
            className="hidden lg:inline-flex p-1.5 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
          >
            <PanelLeftClose className="h-4 w-4" />
          </button>
        )}
      </div>

      {!closeDrawer && isCompact && (
        <div className="px-2.5 pt-3 flex justify-center">
          <button
            type="button"
            onClick={toggleSidebar}
            title="Expand sidebar"
            aria-label="Expand sidebar"
            className="hidden lg:inline-flex w-full h-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-600 hover:text-indigo-700 hover:bg-indigo-50 hover:border-indigo-200 transition-colors"
          >
            <PanelLeftOpen className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Navigation Sections */}
      <div className="flex-1 overflow-y-auto px-2.5 py-4 space-y-5">
        {navGroups.map((group) => {
          const visibleItems = group.items.filter((i) => i.show !== false);
          if (visibleItems.length === 0) return null;

          return (
            <div key={group.heading} className="space-y-1">
              {!isCompact && (
                <div className="px-2.5 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  {group.heading}
                </div>
              )}
              {visibleItems.map((item) => {
                const Icon = item.icon;
                const active = item.match(location.pathname, location.search);
                const isCodeVerse = item.href === "/codeverse";
                return (
                  <button
                    key={item.label}
                    type="button"
                    title={isCompact ? item.label : undefined}
                    onClick={() => {
                      navigate(item.href);
                      closeDrawer?.();
                    }}
                    className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] font-medium transition-all ${
                      isCompact ? "justify-center" : ""
                    } ${
                      isCodeVerse
                        ? active
                          ? "gjw-codeverse-nav bg-gradient-to-r from-emerald-100 via-emerald-50 to-amber-50 border border-emerald-300 text-emerald-950 font-semibold shadow-xs"
                          : "gjw-codeverse-nav bg-gradient-to-r from-emerald-50/90 via-[#f3faf4] to-amber-50/70 border border-emerald-200/80 text-emerald-900 hover:border-emerald-300 hover:from-emerald-100/80 hover:to-amber-50"
                        : active
                          ? "bg-indigo-50 text-indigo-700 font-semibold"
                          : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/80"
                    }`}
                  >
                    {isCodeVerse ? (
                      <motion.span
                        className="relative inline-flex items-center justify-center shrink-0"
                        animate={{ y: [0, -2.5, 0], rotate: [0, -6, 6, 0] }}
                        transition={{ duration: 2.4, repeat: Infinity, repeatDelay: 1.1, ease: "easeInOut" }}
                      >
                        <span className="h-5 w-5 rounded-md bg-[#14532d] text-amber-300 flex items-center justify-center shadow-2xs border border-emerald-700/40">
                          <Gamepad2 className="h-3.5 w-3.5" />
                        </span>
                        <motion.span
                          aria-hidden="true"
                          className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-amber-400 ring-2 ring-white"
                          animate={{ scale: [0.85, 1.25, 0.85], opacity: [0.75, 1, 0.75] }}
                          transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
                        />
                      </motion.span>
                    ) : (
                      <Icon
                        className={`h-4 w-4 shrink-0 ${
                          active ? "text-indigo-600" : "text-slate-400"
                        }`}
                      />
                    )}
                    {!isCompact && (
                      <span className="flex-1 flex items-center justify-between gap-2 min-w-0 text-left">
                        <span className="truncate">{item.label}</span>
                        {item.href === "/agent" && (
                          <span className="px-1.5 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-semibold leading-none shrink-0">
                            Free
                          </span>
                        )}
                        {isCodeVerse && (
                          <span className="px-1.5 py-0.5 rounded bg-[#14532d] text-amber-300 text-[9px] font-bold uppercase tracking-wider leading-none shrink-0 shadow-2xs">
                            Play
                          </span>
                        )}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          );
        })}
      </div>

      {/* Account Footer */}
      <div className="p-3 border-t border-slate-200 bg-slate-50/70">
        {isAuthenticated && user ? (
          <div className={`flex items-center ${isCompact ? "justify-center" : "justify-between gap-2"}`}>
            <button
              type="button"
              onClick={() => {
                navigate(isRecruiter ? "/talent" : "/dashboard");
                closeDrawer?.();
              }}
              className="flex items-center gap-2.5 min-w-0 text-left"
              title={user.name}
            >
              <div className="h-8 w-8 rounded-full bg-slate-900 text-white text-xs font-semibold flex items-center justify-center shrink-0">
                {(user.name || "U").charAt(0).toUpperCase()}
              </div>
              {!isCompact && (
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-slate-900 truncate">{user.name}</div>
                  <div className="text-[11px] text-slate-500 capitalize">
                    {user.role?.replace(/_/g, " ").toLowerCase()}
                  </div>
                </div>
              )}
            </button>
            {!isCompact && (
              <button
                type="button"
                onClick={() => {
                  logout();
                  closeDrawer?.();
                }}
                title="Sign out"
                aria-label="Sign out"
                className="p-1.5 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors shrink-0"
              >
                <LogOut className="h-4 w-4" />
              </button>
            )}
          </div>
        ) : (
          <Button
            size="sm"
            onClick={() => {
              navigate("/auth");
              closeDrawer?.();
            }}
            className={`w-full bg-slate-900 hover:bg-slate-800 text-white text-xs ${
              isCompact ? "px-0 justify-center" : ""
            }`}
          >
            <LogIn className={`h-3.5 w-3.5 ${isCompact ? "" : "mr-1.5"}`} />
            {!isCompact && "Sign In"}
          </Button>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex">
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 sticky top-0 h-screen bg-white border-r border-slate-200 transition-all duration-200 z-30 ${
          collapsed ? "w-[68px]" : "w-[244px]"
        }`}
      >
        {renderNavContent(collapsed)}
      </aside>

      {/* Mobile Navigation Drawer */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-[272px] p-0 bg-white border-r border-slate-200">
          <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
          {renderNavContent(false, () => setMobileOpen(false))}
        </SheetContent>
      </Sheet>

      {/* Workspace Column */}
      <div className="flex-1 min-w-0 flex flex-col min-h-screen">
        {/* Top Utility Bar */}
        <header className="sticky top-0 z-20 h-14 bg-white/90 backdrop-blur-md border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            {collapsed && (
              <button
                type="button"
                onClick={toggleSidebar}
                aria-label="Expand sidebar"
                title="Expand sidebar"
                className="hidden lg:inline-flex p-2 -ml-1 rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-indigo-700 hover:bg-indigo-50 hover:border-indigo-200 transition-colors"
              >
                <PanelLeftOpen className="h-4 w-4" />
              </button>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="lg:hidden p-2 -ml-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            >
              <Menu className="h-5 w-5" />
            </button>

            <Link to="/" className="lg:hidden flex items-center gap-2 shrink-0">
              <div className="h-7 w-7 rounded-md bg-slate-900 flex items-center justify-center">
                <img src={logo} alt="GoJobWise" className="h-4 w-4 object-contain" />
              </div>
              <span className="font-semibold text-sm text-slate-900">GoJobWise</span>
            </Link>

            {/* Quick Global Job Search */}
            <div className="hidden sm:flex items-center relative max-w-md w-full">
              <button
                type="button"
                onClick={handleSearchTrigger}
                aria-label="Run search"
                className="absolute left-2.5 text-slate-400 hover:text-slate-700"
              >
                <Search className="h-4 w-4" />
              </button>
              <Input
                placeholder="Search roles, skills, or companies..."
                value={searchTerm !== undefined ? searchTerm : localSearch}
                onChange={(e) => {
                  if (onSearchChange) onSearchChange(e.target.value);
                  else setLocalSearch(e.target.value);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleSearchTrigger();
                  }
                }}
                className="h-9 pl-9 pr-8 bg-slate-50 border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:ring-indigo-500/30 focus-visible:border-indigo-500 rounded-lg"
              />
              {(searchTerm !== undefined ? searchTerm : localSearch) && (
                <button
                  type="button"
                  aria-label="Clear global search"
                  onClick={() => {
                    if (onSearchChange) onSearchChange("");
                    else setLocalSearch("");
                  }}
                  className="absolute right-2.5 text-slate-400 hover:text-slate-700"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Right Quick Actions */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setTheme(isDark ? "light" : "dark")}
              aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
              title={isDark ? "Switch to light mode" : "Switch to dark mode"}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900 transition-colors"
            >
              {isDark ? (
                <Sun className="h-4 w-4 text-amber-400" />
              ) : (
                <Moon className="h-4 w-4 text-slate-600" />
              )}
            </button>

            {streak > 0 && (
              <div
                className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-50 border border-amber-200/80 text-amber-700 text-xs font-medium tabular-nums"
                title="Daily Activity Streak"
              >
                <Flame className="h-3.5 w-3.5 text-amber-500" />
                <span>{streak}d streak</span>
              </div>
            )}

            {!isRecruiter && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate("/agent")}
                className="hidden md:inline-flex h-8 text-xs font-medium border-slate-200 text-slate-700 hover:bg-slate-50 gap-1.5"
              >
                <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
                <span>AI Agent</span>
                <span className="px-1.5 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-semibold leading-none">
                  Free
                </span>
              </Button>
            )}

            {isAuthenticated && user ? (
              <button
                type="button"
                onClick={() => navigate(isRecruiter ? "/talent" : "/dashboard")}
                className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700"
              >
                <UserIcon className="h-3.5 w-3.5 text-slate-500" />
                <span className="max-w-[90px] truncate">{user.name}</span>
              </button>
            ) : (
              <Button
                size="sm"
                onClick={() => navigate("/auth")}
                className="h-8 text-xs font-medium bg-slate-900 hover:bg-slate-800 text-white"
              >
                Sign In
              </Button>
            )}
          </div>
        </header>

        {/* Optional Workspace Sub-header */}
        {(title || headerActions) && (
          <div className="bg-white border-b border-slate-200/80 px-4 sm:px-6 py-4">
            <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                {title && <h1 className="text-xl sm:text-2xl font-semibold text-slate-900 tracking-tight">{title}</h1>}
                {subtitle && <p className="text-xs sm:text-sm text-slate-500 mt-0.5">{subtitle}</p>}
              </div>
              {headerActions && <div className="flex items-center gap-2 shrink-0">{headerActions}</div>}
            </div>
          </div>
        )}

        {/* Main Content */}
        <div className="flex-1 flex flex-col">
          {children}
        </div>
      </div>
    </div>
  );
}
