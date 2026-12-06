import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { API_BASE_URL } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { toast } from "@/hooks/use-toast";
import { Compass, ArrowLeft, Loader2, CheckCircle2 } from "lucide-react";

export default function CodeVerseAuth() {
  const [searchParams] = useSearchParams();
  const initialMode = searchParams.get("mode") === "register" ? "register" : "login";
  const [mode, setMode] = useState<"login" | "register">(initialMode);

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [verifyLink, setVerifyLink] = useState("");
  const [verifiedNotice, setVerifiedNotice] = useState(false);

  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      navigate("/codeverse/hub", { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (mode === "register") {
      if (username.trim().length < 2) {
        toast({ title: "Invalid username", description: "Username must be at least 2 characters.", variant: "destructive" });
        return;
      }
      if (password.length < 6) {
        toast({ title: "Weak password", description: "Password must be at least 6 characters.", variant: "destructive" });
        return;
      }
      if (password !== confirmPassword) {
        toast({ title: "Passwords do not match", description: "Please re-enter matching passwords.", variant: "destructive" });
        return;
      }
    }

    setLoading(true);
    try {
      const endpoint = mode === "register" ? "/auth/register" : "/auth/login";
      const payload =
        mode === "register"
          ? { name: username.trim(), email: email.trim(), password, role: "CANDIDATE" }
          : { email: email.trim(), password };

      const res = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        if (res.status === 403 && data.unverified) {
          const regen = await fetch(`${API_BASE_URL}/auth/resend-verification`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: email.trim() }),
          });
          const regenData = await regen.json().catch(() => ({}));
          if (regenData.verifyLink) {
            setVerifyLink(regenData.verifyLink);
            return;
          }
        }
        toast({ title: "Authentication Error", description: data.error || "Please check your details.", variant: "destructive" });
        return;
      }

      if (mode === "register") {
        if (data.verifyLink) {
          setVerifyLink(data.verifyLink);
        } else {
          toast({ title: "Account Created", description: "You can now sign in to create your character!" });
          setMode("login");
        }
        return;
      }

      // Login succeeded
      login(data.token, data.name, data.role, data.userId);
      toast({ title: "Welcome back to CodeVerse!", description: `Signed in as ${data.name}.` });
      navigate(initialMode === "register" ? "/codeverse/create-character" : "/codeverse/hub");
    } catch {
      toast({ title: "Connection Error", description: "Could not reach authentication server.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleActivatePass = async () => {
    if (!verifyLink) return;
    setLoading(true);
    try {
      const token = new URL(verifyLink).searchParams.get("token");
      await fetch(`${API_BASE_URL}/auth/verify-email?token=${encodeURIComponent(token || "")}`, {
        method: "GET",
      }).catch(() => {});
      setVerifyLink("");
      setVerifiedNotice(true);
      setMode("login");
      toast({ title: "Adventure Pass Verified!", description: "Sign in now to customize your hero." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="codeverse-root min-h-screen flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-md space-y-4">
        <button
          type="button"
          onClick={() => navigate("/codeverse")}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1f5e3b] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Python Forest Entrance
        </button>

        <div className="cv-parchment-panel p-6 sm:p-7 space-y-5">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-xl bg-[#1f5e3b] border-2 border-[#0e2f1d] flex items-center justify-center text-[#eab308]">
              <Compass className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-[#123524]">
                {mode === "register" ? "Create Adventure Account" : "Enter CodeVerse"}
              </h1>
              <p className="text-xs text-[#5f6f64]">
                Save XP, coins, and unlocked missions across devices.
              </p>
            </div>
          </div>

          {verifiedNotice && (
            <div className="p-3 rounded-lg bg-[#ecfdf5] border border-[#1f5e3b] text-xs text-[#123524] flex items-center gap-2 font-semibold">
              <CheckCircle2 className="h-4 w-4 text-[#1f5e3b] shrink-0" />
              <span>Account verified! Enter your password below to begin.</span>
            </div>
          )}

          {verifyLink ? (
            <div className="p-4 rounded-xl bg-[#fef3c7] border-2 border-[#b47b05] space-y-3 text-center">
              <h2 className="font-bold text-sm text-[#754806]">Activate Your Adventure Pass</h2>
              <p className="text-xs text-[#425449]">
                Your account has been created. Verify it with one click below, then sign in to build your hero!
              </p>
              <button
                type="button"
                disabled={loading}
                onClick={handleActivatePass}
                className="cv-btn-primary w-full py-2.5 text-sm"
              >
                {loading ? "Verifying..." : "Verify & Continue to Login"}
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-lg bg-[#e2d1ab] border border-[#8c754d]">
                <button
                  type="button"
                  onClick={() => setMode("login")}
                  className={`py-1.5 rounded-md text-xs font-bold transition-colors ${
                    mode === "login" ? "bg-[#1f5e3b] text-[#fbf5e6]" : "text-[#1b2e22]"
                  }`}
                >
                  Login
                </button>
                <button
                  type="button"
                  onClick={() => setMode("register")}
                  className={`py-1.5 rounded-md text-xs font-bold transition-colors ${
                    mode === "register" ? "bg-[#1f5e3b] text-[#fbf5e6]" : "text-[#1b2e22]"
                  }`}
                >
                  Sign Up
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-3.5">
                {mode === "register" && (
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[#1b2e22] block">Username</label>
                    <input
                      type="text"
                      required
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="ForestRanger"
                      className="w-full px-3 py-2 rounded-lg bg-white border-2 border-[#8c754d] text-sm text-[#1b2e22] focus:outline-none focus:border-[#1f5e3b]"
                    />
                  </div>
                )}

                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#1b2e22] block">Email</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="adventurer@example.com"
                    className="w-full px-3 py-2 rounded-lg bg-white border-2 border-[#8c754d] text-sm text-[#1b2e22] focus:outline-none focus:border-[#1f5e3b]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#1b2e22] block">Password</label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="w-full px-3 py-2 rounded-lg bg-white border-2 border-[#8c754d] text-sm text-[#1b2e22] focus:outline-none focus:border-[#1f5e3b]"
                  />
                </div>

                {mode === "register" && (
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[#1b2e22] block">Confirm Password</label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter password"
                      className="w-full px-3 py-2 rounded-lg bg-white border-2 border-[#8c754d] text-sm text-[#1b2e22] focus:outline-none focus:border-[#1f5e3b]"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="cv-btn-primary w-full py-2.5 text-sm flex items-center justify-center gap-2 mt-2"
                >
                  {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>{mode === "register" ? "Create Account" : "Sign In"}</span>
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
