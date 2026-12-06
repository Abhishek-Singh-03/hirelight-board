import { useState, useEffect } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/hooks/use-toast";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Loader2,
  CheckCircle2,
  Mail,
  KeyRound,
  ShieldCheck,
  Sun,
  Moon,
} from "lucide-react";
import logo from "@/assets/logo.png";
import { API_BASE_URL } from "@/lib/api";
import { usePageSEO } from "@/lib/seo";

export default function Auth() {
  usePageSEO({
    title: "Sign In or Create Account — GoJobWise",
    description:
      "Sign in to your GoJobWise account to save jobs, track applications on your Kanban board, run AI resume matches, and access verified salary insights.",
  });

  const [searchParams] = useSearchParams();
  const initialMode = (searchParams.get("mode") as "login" | "register" | "forgot") || "login";

  const [mode, setMode] = useState<"login" | "register" | "forgot">(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [registerSuccess, setRegisterSuccess] = useState(false);
  const [verifyLink, setVerifyLink] = useState("");
  const [unverifiedEmail, setUnverifiedEmail] = useState("");
  const [resendLoading, setResendLoading] = useState(false);

  const [forgotSuccess, setForgotSuccess] = useState(false);
  const [resetLink, setResetLink] = useState("");

  const { login } = useAuth();
  const { theme, setTheme } = useTheme();
  const isDark = theme === "dark";
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    const paramMode = searchParams.get("mode") as "login" | "register" | "forgot" | null;
    if (paramMode && ["login", "register", "forgot"].includes(paramMode)) {
      setMode(paramMode);
    }
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setUnverifiedEmail("");

    if (mode === "forgot") {
      try {
        const res = await fetch(`${API_BASE_URL}/auth/forgot-password`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        });
        const data = await res.json();
        if (!res.ok) {
          toast({
            title: "Error",
            description: data.error || "Something went wrong.",
            variant: "destructive",
          });
        } else {
          setResetLink(data.resetLink || "");
          setForgotSuccess(true);
        }
      } catch {
        toast({
          title: "Connection Error",
          description: "Cannot reach the server.",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
      return;
    }

    const endpoint = mode === "login" ? `${API_BASE_URL}/auth/login` : `${API_BASE_URL}/auth/register`;
    const body = mode === "login" ? { email, password } : { name, email, password, role: "JOB_SEEKER" };

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();

      if (!res.ok) {
        if (res.status === 403 && data.unverified) {
          setUnverifiedEmail(data.email || email);
          return;
        }
        toast({
          title: "Error",
          description: data.error || "Something went wrong.",
          variant: "destructive",
        });
        return;
      }

      if (mode === "register") {
        setVerifyLink(data.verifyLink || "");
        setRegisterSuccess(true);
        return;
      }

      login(data.token, data.name, data.role, data.userId);
      toast({ title: `Welcome back, ${data.name}`, description: `Signed in as ${data.role}.` });
      if (data.role === "RECRUITER") navigate("/talent");
      else navigate("/");
    } catch {
      toast({
        title: "Connection Error",
        description: "Cannot reach the server. Please try again shortly.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleResendVerification = async () => {
    setResendLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/auth/resend-verification`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: unverifiedEmail }),
      });
      const data = await res.json();
      toast({ title: "Verification link sent", description: "Use the link shown below." });
      if (data.verifyLink) setVerifyLink(data.verifyLink);
    } catch {
      toast({
        title: "Error",
        description: "Could not resend verification link.",
        variant: "destructive",
      });
    } finally {
      setResendLoading(false);
    }
  };

  if (registerSuccess) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white border border-slate-200 rounded-xl shadow-sm p-8 text-center space-y-6">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto">
            <CheckCircle2 className="h-6 w-6 text-emerald-600" />
          </div>
          <div className="space-y-1.5">
            <h1 className="text-xl font-bold text-slate-900">Account created</h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Your account is ready. Click the verification link below to activate it and start
              applying to jobs.
            </p>
          </div>

          {verifyLink && (
            <div className="space-y-3 text-left">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Verification Link
              </p>
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <p className="text-xs text-indigo-600 break-all font-mono">{verifyLink}</p>
              </div>
              <Button
                className="w-full h-10 bg-indigo-600 hover:bg-indigo-700 text-white font-medium"
                onClick={() => window.open(verifyLink, "_blank")}
              >
                Verify My Account
              </Button>
              <p className="text-xs text-slate-500 text-center">This link is valid for 24 hours.</p>
            </div>
          )}

          <Button
            variant="ghost"
            className="w-full text-slate-600 hover:text-slate-900"
            onClick={() => {
              setRegisterSuccess(false);
              setMode("login");
            }}
          >
            Already verified? Sign in
          </Button>
        </div>
      </div>
    );
  }

  if (forgotSuccess) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white border border-slate-200 rounded-xl shadow-sm p-8 text-center space-y-6">
          <div className="w-12 h-12 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-center mx-auto">
            <KeyRound className="h-6 w-6 text-indigo-600" />
          </div>
          <div className="space-y-1.5">
            <h1 className="text-xl font-bold text-slate-900">Reset link generated</h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Use the link below to set a new password. This link expires in{" "}
              <strong className="text-slate-900">1 hour</strong>.
            </p>
          </div>

          {resetLink && (
            <div className="space-y-3 text-left">
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <p className="text-xs text-indigo-600 break-all font-mono">{resetLink}</p>
              </div>
              <Button
                className="w-full h-10 bg-indigo-600 hover:bg-indigo-700 text-white font-medium"
                onClick={() => {
                  const url = new URL(resetLink);
                  navigate(`/reset-password?token=${url.searchParams.get("token")}`);
                }}
              >
                Reset My Password
              </Button>
            </div>
          )}

          <Button
            variant="ghost"
            className="w-full text-slate-600 hover:text-slate-900"
            onClick={() => {
              setForgotSuccess(false);
              setMode("login");
            }}
          >
            Back to Sign In
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col justify-center items-center p-4 sm:p-6">
      <div className="w-full max-w-md space-y-4">
        <div className="flex items-center justify-between">
          <Button
            variant="ghost"
            size="sm"
            className="gap-1.5 text-slate-600 hover:text-slate-900 -ml-2"
            onClick={() => navigate("/")}
          >
            <ArrowLeft className="h-4 w-4" /> Back to Jobs
          </Button>
          <div className="flex items-center gap-2">
            <Link to="/" className="flex items-center gap-2">
              <img src={logo} alt="GoJobWise" className="h-6 w-6 object-contain" />
              <span className="text-sm font-bold text-slate-900 tracking-tight">GoJobWise</span>
            </Link>
            <button
              type="button"
              onClick={() => setTheme(isDark ? "light" : "dark")}
              aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 transition-colors"
            >
              {isDark ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 sm:p-8 space-y-6">
          <div className="space-y-1.5">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              {mode === "login"
                ? "Welcome back"
                : mode === "register"
                  ? "Create your account"
                  : "Reset your password"}
            </h1>
            <p className="text-sm text-slate-500">
              {mode === "login"
                ? "Sign in to access your workspace, saved jobs, and AI job matches."
                : mode === "register"
                  ? "Start tracking applications, benchmarking skills, and discovering top roles."
                  : "Enter your email address and we will generate a secure reset link."}
            </p>
          </div>

          {unverifiedEmail && (
            <div className="p-4 rounded-lg bg-amber-50 border border-amber-200 space-y-2.5">
              <div className="flex items-center gap-2 text-sm font-semibold text-amber-900">
                <Mail className="h-4 w-4 text-amber-600" /> Email not verified
              </div>
              <p className="text-xs text-amber-800">
                Please verify <strong>{unverifiedEmail}</strong> before signing in.
              </p>
              <Button
                size="sm"
                variant="outline"
                className="w-full bg-white border-amber-300 text-amber-900 hover:bg-amber-100/60"
                onClick={handleResendVerification}
                disabled={resendLoading}
              >
                {resendLoading ? (
                  <Loader2 className="h-3.5 w-3.5 mr-2 animate-spin" />
                ) : (
                  <Mail className="h-3.5 w-3.5 mr-2" />
                )}
                {resendLoading ? "Sending..." : "Resend Verification Link"}
              </Button>
              {verifyLink && (
                <div className="p-2 rounded bg-white border border-amber-200">
                  <p className="text-xs text-indigo-600 break-all font-mono">{verifyLink}</p>
                </div>
              )}
            </div>
          )}

          {mode !== "forgot" && (
            <div className="grid grid-cols-2 rounded-lg bg-slate-100 p-1 border border-slate-200">
              {(["login", "register"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    setMode(m);
                    setUnverifiedEmail("");
                  }}
                  className={`py-1.5 text-sm font-medium rounded-md transition-all ${
                    mode === m
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {m === "login" ? "Sign In" : "Create Account"}
                </button>
              ))}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "register" && (
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700">Full Name</label>
                <Input
                  id="auth-name"
                  placeholder="Alex Sharma"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="h-10 bg-slate-50/70 border-slate-200"
                />
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700">Email Address</label>
              <Input
                id="auth-email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="h-10 bg-slate-50/70 border-slate-200"
              />
            </div>

            {mode !== "forgot" && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-medium text-slate-700">Password</label>
                  {mode === "login" && (
                    <button
                      type="button"
                      onClick={() => {
                        setMode("forgot");
                        setUnverifiedEmail("");
                      }}
                      className="text-xs font-medium text-indigo-600 hover:text-indigo-700 hover:underline"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Input
                    id="auth-password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Min. 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={6}
                    className="h-10 bg-slate-50/70 border-slate-200 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            )}

            <Button
              type="submit"
              disabled={loading}
              className="w-full h-10 bg-indigo-600 hover:bg-indigo-700 text-white font-medium"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Please wait...
                </>
              ) : mode === "login" ? (
                "Sign In"
              ) : mode === "register" ? (
                "Create Account"
              ) : (
                "Generate Reset Link"
              )}
            </Button>
          </form>

          <div className="pt-2 border-t border-slate-100 text-center text-xs text-slate-500">
            {mode === "forgot" ? (
              <>
                Remember your password?{" "}
                <button
                  type="button"
                  onClick={() => setMode("login")}
                  className="text-indigo-600 font-semibold hover:underline"
                >
                  Sign In
                </button>
              </>
            ) : (
              <>
                {mode === "login" ? "Don't have an account?" : "Already have an account?"}{" "}
                <button
                  type="button"
                  onClick={() => {
                    setMode(mode === "login" ? "register" : "login");
                    setUnverifiedEmail("");
                  }}
                  className="text-indigo-600 font-semibold hover:underline"
                >
                  {mode === "login" ? "Create one" : "Sign in"}
                </button>
              </>
            )}
          </div>
        </div>

        <p className="text-center text-xs text-slate-400 flex items-center justify-center gap-1.5">
          <ShieldCheck className="h-3.5 w-3.5 text-slate-400" /> Protected session authentication via
          GoJobWise
        </p>
      </div>
    </div>
  );
}
