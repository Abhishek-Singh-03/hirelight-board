import { useState, useEffect, useMemo } from "react";
import { AppShell } from "@/components/AppShell";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  IndianRupee,
  TrendingUp,
  Building2,
  Plus,
  Search,
  CheckCircle2,
  X,
  Lock,
  ShieldCheck,
  Briefcase,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "@/lib/api";
import { usePageSEO } from "@/lib/seo";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
} from "recharts";

interface Salary {
  id: string;
  company: string;
  role: string;
  yoe: number;
  baseSalary: number;
  bonus: number;
  stock: number;
  date: string;
}

interface GroupedSalary {
  key: string;
  company: string;
  role: string;
  yoe: number;
  samples: number;
  avgBase: number;
  avgBonus: number;
  avgStock: number;
  avgTotal: number;
}

export default function Salaries() {
  usePageSEO({
    title: "Tech Salaries & Compensation Insights India — Base, Bonus & Equity",
    description:
      "Explore anonymous, community-verified salary breakdowns (Base, Bonus, ESOPs/RSUs) across Indian tech companies, startups, and product firms on GoJobWise.",
  });

  const [salaries, setSalaries] = useState<Salary[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [showForm, setShowForm] = useState(false);

  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [yoe, setYoe] = useState("");
  const [base, setBase] = useState("");
  const [bonus, setBonus] = useState("");
  const [stock, setStock] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const { user, logout } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const fetchSalaries = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE_URL}/salaries`);
      if (res.ok) {
        const data = await res.json();
        setSalaries(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSalaries();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.token) {
      toast({
        title: "Sign in required",
        description: "Please sign in to submit anonymous compensation data.",
        variant: "destructive",
      });
      navigate("/auth");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE_URL}/salaries`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${user.token}`,
        },
        body: JSON.stringify({
          company,
          role,
          yoe: Number(yoe) || 0,
          baseSalary: Number(base),
          bonus: Number(bonus) || 0,
          stock: Number(stock) || 0,
        }),
      });

      if (!res.ok) {
        if (res.status === 401 || res.status === 403) {
          localStorage.removeItem("hl_auth");
          logout();
          navigate("/auth");
          throw new Error("Your session has expired. Please log in again.");
        }
        const err = await res.json();
        throw new Error(err.error || "Failed to add salary");
      }

      toast({
        title: "Salary contributed",
        description: "Thank you for helping improve pay transparency.",
      });
      setShowForm(false);
      setCompany("");
      setRole("");
      setYoe("");
      setBase("");
      setBonus("");
      setStock("");
      fetchSalaries();
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : "Failed to submit salary";
      toast({
        title: "Submission failed",
        description: message,
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const groupedData = useMemo(() => {
    const q = searchTerm.toLowerCase();
    const filtered = salaries.filter(
      (s) => s.company.toLowerCase().includes(q) || s.role.toLowerCase().includes(q)
    );

    const groups = filtered.reduce<
      Record<
        string,
        {
          key: string;
          company: string;
          role: string;
          yoe: number;
          samples: number;
          totalBase: number;
          totalBonus: number;
          totalStock: number;
          totalCtc: number;
        }
      >
    >((acc, s) => {
      const key = `${s.company.toLowerCase()}::${s.role.toLowerCase()}::${s.yoe}`;
      if (!acc[key]) {
        acc[key] = {
          key,
          company: s.company,
          role: s.role,
          yoe: s.yoe,
          samples: 0,
          totalBase: 0,
          totalBonus: 0,
          totalStock: 0,
          totalCtc: 0,
        };
      }
      acc[key].samples += 1;
      acc[key].totalBase += s.baseSalary;
      acc[key].totalBonus += s.bonus;
      acc[key].totalStock += s.stock;
      acc[key].totalCtc += s.baseSalary + s.bonus + s.stock;
      return acc;
    }, {});

    return Object.values(groups)
      .map(
        (g): GroupedSalary => ({
          key: g.key,
          company: g.company,
          role: g.role,
          yoe: g.yoe,
          samples: g.samples,
          avgBase: Number((g.totalBase / g.samples).toFixed(1)),
          avgBonus: Number((g.totalBonus / g.samples).toFixed(1)),
          avgStock: Number((g.totalStock / g.samples).toFixed(1)),
          avgTotal: Number((g.totalCtc / g.samples).toFixed(1)),
        })
      )
      .sort((a, b) => b.avgTotal - a.avgTotal);
  }, [salaries, searchTerm]);

  const stats = useMemo(() => {
    if (groupedData.length === 0) {
      return { medianTotal: 0, topTotal: 0, companies: 0, submissions: salaries.length };
    }
    const sorted = [...groupedData].sort((a, b) => a.avgTotal - b.avgTotal);
    const mid = Math.floor(sorted.length / 2);
    const medianTotal = sorted[mid]?.avgTotal ?? 0;
    const topTotal = sorted[sorted.length - 1]?.avgTotal ?? 0;
    const companies = new Set(groupedData.map((g) => g.company.toLowerCase())).size;
    return { medianTotal, topTotal, companies, submissions: salaries.length };
  }, [groupedData, salaries.length]);

  const chartData = useMemo(
    () =>
      groupedData.slice(0, 6).map((g) => ({
        label: `${g.company} (${g.yoe}y)`,
        Base: g.avgBase,
        Bonus: g.avgBonus,
        Equity: g.avgStock,
      })),
    [groupedData]
  );

  return (
    <AppShell
      title="Salary Insights"
      subtitle="Verified base, bonus, and equity breakdowns across Indian tech companies"
      searchTerm={searchTerm}
      onSearchChange={setSearchTerm}
      headerActions={
        <Button
          size="sm"
          onClick={() => {
            if (!user) {
              navigate("/auth");
              return;
            }
            setShowForm(!showForm);
          }}
          className="h-9 rounded-lg font-medium bg-indigo-600 hover:bg-indigo-700 text-white"
        >
          {showForm ? (
            <>
              <X className="h-4 w-4 mr-1.5" /> Cancel
            </>
          ) : (
            <>
              <Plus className="h-4 w-4 mr-1.5" /> Contribute Salary
            </>
          )}
        </Button>
      }
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* Top Metrics */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500">
              <span>Verified Reports</span>
              <ShieldCheck className="h-4 w-4 text-indigo-600" />
            </div>
            <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">
              {stats.submissions}
            </p>
            <p className="mt-0.5 text-xs text-slate-500">100% anonymous entries</p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500">
              <span>Companies Tracked</span>
              <Building2 className="h-4 w-4 text-slate-500" />
            </div>
            <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">
              {stats.companies}
            </p>
            <p className="mt-0.5 text-xs text-slate-500">Matching current query</p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500">
              <span>Median Total CTC</span>
              <IndianRupee className="h-4 w-4 text-emerald-600" />
            </div>
            <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">
              ₹{stats.medianTotal}L
            </p>
            <p className="mt-0.5 text-xs text-slate-500">Annualized across roles</p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500">
              <span>Highest Band</span>
              <TrendingUp className="h-4 w-4 text-amber-600" />
            </div>
            <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">
              ₹{stats.topTotal}L
            </p>
            <p className="mt-0.5 text-xs text-slate-500">Top aggregated compensation</p>
          </div>
        </section>

        {/* Submit Salary Drawer / Panel */}
        {showForm && (
          <form
            onSubmit={handleSubmit}
            className="bg-white border border-indigo-200 rounded-xl p-6 shadow-sm space-y-5"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Submit Anonymous Compensation
                </h2>
                <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1.5">
                  <Lock className="h-3.5 w-3.5 text-emerald-600" />
                  Your account identity is stripped before saving compensation records.
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setShowForm(false)}
                className="text-slate-500 hover:text-slate-900 self-start sm:self-center"
              >
                Close
              </Button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Company *
                </label>
                <Input
                  required
                  placeholder="e.g. Razorpay, Swiggy, Google"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  className="bg-slate-50/70 border-slate-200 h-10"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Job Role *
                </label>
                <Input
                  required
                  placeholder="e.g. SDE-2, Senior Frontend"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="bg-slate-50/70 border-slate-200 h-10"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Years of Experience *
                </label>
                <Input
                  required
                  type="number"
                  min="0"
                  max="50"
                  placeholder="e.g. 3"
                  value={yoe}
                  onChange={(e) => setYoe(e.target.value)}
                  className="bg-slate-50/70 border-slate-200 h-10 tabular-nums"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Annual Base Salary (LPA in ₹ Lakhs) *
                </label>
                <Input
                  required
                  type="number"
                  step="0.1"
                  min="1"
                  placeholder="e.g. 24.5"
                  value={base}
                  onChange={(e) => setBase(e.target.value)}
                  className="bg-slate-50/70 border-slate-200 h-10 tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Annual Performance Bonus (LPA)
                </label>
                <Input
                  type="number"
                  step="0.1"
                  min="0"
                  placeholder="e.g. 2.5"
                  value={bonus}
                  onChange={(e) => setBonus(e.target.value)}
                  className="bg-slate-50/70 border-slate-200 h-10 tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Annualized ESOP / RSU Equity (LPA)
                </label>
                <Input
                  type="number"
                  step="0.1"
                  min="0"
                  placeholder="e.g. 5.0"
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                  className="bg-slate-50/70 border-slate-200 h-10 tabular-nums"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <Button
                type="submit"
                disabled={submitting}
                className="bg-indigo-600 hover:bg-indigo-700 text-white h-10 px-5 rounded-lg font-medium"
              >
                <CheckCircle2 className="h-4 w-4 mr-2" />
                {submitting ? "Submitting..." : "Publish Anonymously"}
              </Button>
            </div>
          </form>
        )}

        {/* Filter Bar & Chart Row */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Filter by company (Zepto, Atlassian) or role (SDE-2, PM)..."
              className="pl-10 h-10 bg-slate-50 border-slate-200 text-sm"
            />
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Badge variant="outline" className="border-slate-200 text-slate-600 bg-slate-50 font-medium">
              {groupedData.length} compensation bands shown
            </Badge>
            {searchTerm && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSearchTerm("")}
                className="h-7 px-2 text-xs text-slate-500 hover:text-slate-900"
              >
                Clear
              </Button>
            )}
          </div>
        </div>

        {/* Stacked Compensation Breakdown Chart */}
        {chartData.length > 1 && (
          <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  Top Compensation Breakdown (LPA)
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Comparison of average Base, Bonus, and Equity across leading matching benchmarks
                </p>
              </div>
              <span className="text-xs font-medium text-slate-500">Values in ₹ Lakhs</span>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 16, left: 0, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis
                    dataKey="label"
                    tick={{ fill: "#64748B", fontSize: 12 }}
                    axisLine={{ stroke: "#E2E8F0" }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: "#64748B", fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                    unit="L"
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--popover))",
                      borderColor: "hsl(var(--border))",
                      color: "hsl(var(--popover-foreground))",
                      borderRadius: "8px",
                      fontSize: "12px",
                      boxShadow: "0 4px 12px rgba(15,23,42,0.12)",
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: "12px" }} />
                  <Bar dataKey="Base" stackId="a" fill="#4F46E5" radius={[0, 0, 0, 0]} />
                  <Bar dataKey="Bonus" stackId="a" fill="#10B981" radius={[0, 0, 0, 0]} />
                  <Bar dataKey="Equity" stackId="a" fill="#F59E0B" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Salary Directory Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="bg-white border border-slate-200 rounded-xl p-5 h-52 animate-pulse"
              />
            ))}
          </div>
        ) : groupedData.length === 0 ? (
          <div className="bg-white border border-dashed border-slate-300 rounded-xl py-16 px-4 text-center">
            <Briefcase className="h-10 w-10 text-slate-300 mx-auto mb-3" />
            <h3 className="text-base font-semibold text-slate-900">
              No compensation records match
            </h3>
            <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
              Try clearing your filter or be the first to contribute an anonymous salary report for
              this company or role.
            </p>
            <Button
              size="sm"
              className="mt-4 bg-indigo-600 hover:bg-indigo-700 text-white"
              onClick={() => {
                if (!user) navigate("/auth");
                else setShowForm(true);
              }}
            >
              <Plus className="h-4 w-4 mr-1.5" /> Contribute Salary
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {groupedData.map((group) => (
              <div
                key={group.key}
                className="bg-white border border-slate-200 hover:border-slate-300 rounded-xl p-5 transition-colors flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 pb-3.5 border-b border-slate-100">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <div className="h-8 w-8 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-xs font-bold text-slate-700 shrink-0">
                          {group.company.slice(0, 2).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-semibold text-slate-900 text-sm truncate">
                            {group.company}
                          </h3>
                          <p className="text-xs text-slate-600 truncate">{group.role}</p>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col items-end shrink-0 gap-1">
                      <Badge
                        variant="secondary"
                        className="bg-indigo-50 text-indigo-700 border border-indigo-200/80 text-[11px] font-medium tabular-nums"
                      >
                        {group.yoe} {group.yoe === 1 ? "yr" : "yrs"} exp
                      </Badge>
                      <span className="text-[11px] text-slate-400 tabular-nums">
                        {group.samples} {group.samples === 1 ? "report" : "reports"}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4">
                    <p className="text-[11px] uppercase tracking-wider font-medium text-slate-400">
                      Average Total CTC
                    </p>
                    <p className="text-2xl font-bold text-slate-900 tabular-nums mt-0.5 flex items-baseline gap-1">
                      <span>₹{group.avgTotal}</span>
                      <span className="text-sm font-medium text-slate-500">LPA</span>
                    </p>
                  </div>
                </div>

                {/* Split Bar */}
                <div className="mt-4 pt-3.5 border-t border-slate-100 space-y-2.5">
                  <div className="h-2 rounded-full bg-slate-100 overflow-hidden flex">
                    {group.avgTotal > 0 && (
                      <>
                        <div
                          className="bg-indigo-600 h-full"
                          style={{ width: `${(group.avgBase / group.avgTotal) * 100}%` }}
                          title={`Base: ₹${group.avgBase}L`}
                        />
                        <div
                          className="bg-emerald-500 h-full"
                          style={{ width: `${(group.avgBonus / group.avgTotal) * 100}%` }}
                          title={`Bonus: ₹${group.avgBonus}L`}
                        />
                        <div
                          className="bg-amber-400 h-full"
                          style={{ width: `${(group.avgStock / group.avgTotal) * 100}%` }}
                          title={`Equity: ₹${group.avgStock}L`}
                        />
                      </>
                    )}
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div>
                      <span className="flex items-center gap-1 text-slate-400 text-[11px]">
                        <span className="h-1.5 w-1.5 rounded-full bg-indigo-600" /> Base
                      </span>
                      <span className="font-semibold text-slate-800 tabular-nums">
                        ₹{group.avgBase}L
                      </span>
                    </div>
                    <div>
                      <span className="flex items-center gap-1 text-slate-400 text-[11px]">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Bonus
                      </span>
                      <span className="font-semibold text-slate-800 tabular-nums">
                        ₹{group.avgBonus}L
                      </span>
                    </div>
                    <div>
                      <span className="flex items-center gap-1 text-slate-400 text-[11px]">
                        <span className="h-1.5 w-1.5 rounded-full bg-amber-400" /> Equity
                      </span>
                      <span className="font-semibold text-slate-800 tabular-nums">
                        ₹{group.avgStock}L
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <Footer />
    </AppShell>
  );
}
