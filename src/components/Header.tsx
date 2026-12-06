import { Search, Menu, LogIn, LogOut, User, Home, Briefcase, CircleDollarSign, BookOpen, LayoutDashboard, Building2, MessageSquare, Sparkles, Gamepad2, Flame } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import logo from "@/assets/logo.png";

interface HeaderProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  onSearchSubmit: () => void;
}

export function Header({ searchTerm, onSearchChange, onSearchSubmit }: HeaderProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [streak, setStreak] = useState(0);
  const { user, logout, isAuthenticated, isRecruiter } = useAuth();
  const navigate = useNavigate();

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

  const navItems = [
    { name: "Home", href: "/", icon: Home, show: true },
    { name: "Discover", href: "/?view=swipe#jobs", icon: Briefcase, show: !isRecruiter },
    { name: "AI Agent", href: "/agent", icon: Sparkles, show: !isRecruiter, isAccent: true },
    { name: "CodeVerse", href: "/codeverse", icon: Gamepad2, show: true },
    { name: "Salaries", href: "/salaries", icon: CircleDollarSign, show: true },
    { name: "Blog", href: "/blog", icon: BookOpen, show: true },
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard, show: isAuthenticated && !isRecruiter },
    { name: "Talent", href: "/talent", icon: Building2, show: isAuthenticated && isRecruiter },
    { name: "Community", href: "/community", icon: MessageSquare, show: true },
  ].filter((item) => item.show);

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex h-14 items-center justify-between gap-3">
          <a href="/" className="flex items-center gap-2 shrink-0">
            <div className="h-8 w-8 rounded-lg bg-slate-900 flex items-center justify-center">
              <img src={logo} alt="GoJobWise" className="h-5 w-5 object-contain" />
            </div>
            <span className="text-base font-semibold text-slate-900 tracking-tight">GoJobWise</span>
          </a>

          <div className="hidden md:flex flex-1 max-w-xs mx-2">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <Input
                placeholder="Search jobs..."
                value={searchTerm}
                onChange={(e) => onSearchChange(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") onSearchSubmit();
                }}
                className="h-8 pl-8 text-xs bg-slate-50 border-slate-200"
              />
            </div>
          </div>

          <div className="hidden lg:flex items-center gap-2">
            <nav className="flex items-center gap-1">
              {navItems.map((item) => (
                <a
                  key={item.name}
                  href={item.href}
                  className={`flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-md transition-colors ${
                    item.isAccent
                      ? "bg-indigo-50 text-indigo-700"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                  }`}
                >
                  <item.icon className="h-3.5 w-3.5" />
                  <span>{item.name}</span>
                </a>
              ))}
            </nav>

            {streak > 0 && (
              <div className="flex items-center gap-1 bg-amber-50 text-amber-700 border border-amber-200 px-2 py-1 rounded-md text-xs font-medium tabular-nums">
                <Flame className="h-3.5 w-3.5 text-amber-500" /> {streak}d
              </div>
            )}

            {isAuthenticated ? (
              <div className="flex items-center gap-1.5">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-100 text-slate-800 text-xs font-medium">
                  <User className="h-3.5 w-3.5 text-slate-500" />
                  <span className="truncate max-w-[90px]">{user?.name}</span>
                </span>
                <Button variant="ghost" size="sm" onClick={logout} className="h-8 px-2 text-xs text-slate-500 hover:text-red-600">
                  <LogOut className="h-3.5 w-3.5" />
                </Button>
              </div>
            ) : (
              <Button size="sm" className="h-8 text-xs bg-slate-900 hover:bg-slate-800 text-white" onClick={() => navigate("/auth")}>
                <LogIn className="h-3.5 w-3.5 mr-1.5" /> Sign In
              </Button>
            )}
          </div>

          <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setIsMobileMenuOpen(true)}>
            <Menu className="h-5 w-5 text-slate-700" />
          </Button>
        </div>

        <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
          <SheetContent side="left" className="w-[260px] p-4 bg-white">
            <SheetTitle className="text-sm font-semibold text-slate-900 mb-4">GoJobWise Menu</SheetTitle>
            <nav className="flex flex-col space-y-1">
              {navItems.map((item) => (
                <a
                  key={item.name}
                  href={item.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center gap-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 px-3 py-2 rounded-lg"
                >
                  <item.icon className="h-4 w-4 text-slate-400" />
                  <span>{item.name}</span>
                </a>
              ))}
            </nav>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
