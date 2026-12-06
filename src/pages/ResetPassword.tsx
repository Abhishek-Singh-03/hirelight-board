import { useState, useEffect } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Eye, EyeOff, Loader2, CheckCircle2, KeyRound, AlertCircle } from "lucide-react";
import logo from "@/assets/logo.png";
import { API_BASE_URL } from "@/lib/api";

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { toast } = useToast();

  const token = searchParams.get("token") || "";
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [stage, setStage] = useState<"form" | "success">("form");

  useEffect(() => {
    if (!token) {
      toast({
        title: "Invalid Link",
        description: "Missing reset token. Please request a new reset link.",
        variant: "destructive",
      });
    }
  }, [token, toast]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) {
      toast({
        title: "Too short",
        description: "Password must be at least 6 characters.",
        variant: "destructive",
      });
      return;
    }
    if (password !== confirm) {
      toast({
        title: "Mismatch",
        description: "Passwords do not match.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/auth/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({
          title: "Reset Failed",
          description: data.error || "Invalid or expired reset link.",
          variant: "destructive",
        });
      } else {
        setStage("success");
      }
    } catch {
      toast({
        title: "Error",
        description: "Could not reach the server.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-md space-y-4">
        <div className="flex justify-center">
          <Link to="/" className="flex items-center gap-2">
            <img src={logo} alt="GoJobWise" className="h-7 w-7 object-contain" />
            <span className="text-base font-bold text-slate-900 tracking-tight">GoJobWise</span>
          </Link>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 sm:p-8 space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-center mx-auto">
              {stage === "success" ? (
                <CheckCircle2 className="h-6 w-6 text-emerald-600" />
              ) : (
                <KeyRound className="h-6 w-6 text-indigo-600" />
              )}
            </div>
            <h1 className="text-xl font-bold text-slate-900">
              {stage === "success" ? "Password updated" : "Set new password"}
            </h1>
            <p className="text-sm text-slate-500">
              {stage === "success"
                ? "Your password has been updated. You can now sign in with your new credentials."
                : "Choose a strong password for your GoJobWise account."}
            </p>
          </div>

          {stage === "success" ? (
            <Button
              className="w-full h-10 bg-indigo-600 hover:bg-indigo-700 text-white font-medium"
              onClick={() => navigate("/auth?mode=login")}
            >
              Sign In
            </Button>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {!token && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>This reset link is invalid or expired.</span>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700">New Password</label>
                <div className="relative">
                  <Input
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

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700">Confirm Password</label>
                <Input
                  type="password"
                  placeholder="Re-enter your password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  required
                  className="h-10 bg-slate-50/70 border-slate-200"
                />
                {confirm && password !== confirm && (
                  <p className="text-xs text-red-600">Passwords do not match</p>
                )}
              </div>

              <Button
                type="submit"
                disabled={loading || !token}
                className="w-full h-10 bg-indigo-600 hover:bg-indigo-700 text-white font-medium"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Updating...
                  </>
                ) : (
                  "Update Password"
                )}
              </Button>

              <p className="text-center text-xs text-slate-500">
                Remember your password?{" "}
                <button
                  type="button"
                  onClick={() => navigate("/auth?mode=login")}
                  className="text-indigo-600 font-semibold hover:underline"
                >
                  Sign In
                </button>
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
