import { useState, useEffect, useCallback } from "react";
import { AppShell } from "@/components/AppShell";
import { Footer } from "@/components/Footer";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Search,
  User,
  MapPin,
  Briefcase,
  Mail,
  FileText,
  PlusCircle,
  Loader2,
  Building2,
  IndianRupee,
  Link as LinkIcon,
  Tag,
  X,
  ClipboardList,
  Sparkles,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { API_BASE_URL } from "@/lib/api";

interface TalentProfile {
  id: string;
  name: string;
  role: string;
  location: string;
  experience: string;
  skills: string[];
  matchScore: number;
  bio: string;
}

interface PostedJob {
  id: string;
  title: string;
  company: string;
  location: string;
  salary: string;
  category: string;
  createdAt?: string;
}

const RecruiterDashboard = () => {
  const { user } = useAuth();
  const { toast } = useToast();

  const [activeTab, setActiveTab] = useState<"talent" | "post" | "myjobs">("talent");
  const [searchTerm, setSearchTerm] = useState("");
  const [candidates, setCandidates] = useState<TalentProfile[]>([]);
  const [loadingCandidates, setLoadingCandidates] = useState(true);
  const [myJobs, setMyJobs] = useState<PostedJob[]>([]);
  const [loadingMyJobs, setLoadingMyJobs] = useState(false);

  const [jobForm, setJobForm] = useState({
    title: "",
    company: "",
    location: "Remote",
    salary: "",
    applyLink: "",
    category: "tech",
    description: "",
    type: "full-time",
  });
  const [posting, setPosting] = useState(false);

  useEffect(() => {
    fetch(`${API_BASE_URL}/talent`)
      .then((res) => res.json())
      .then((data) => setCandidates(Array.isArray(data) ? data : []))
      .catch(() =>
        toast({ title: "Error", description: "Could not load talent profiles.", variant: "destructive" })
      )
      .finally(() => setLoadingCandidates(false));
  }, [toast]);

  const fetchMyJobs = useCallback(() => {
    if (!user) return;
    setLoadingMyJobs(true);
    const auth = JSON.parse(localStorage.getItem("hl_auth") || "{}");
    fetch(`${API_BASE_URL}/jobs/mine`, {
      headers: { Authorization: `Bearer ${auth.token}` },
    })
      .then((res) => res.json())
      .then((data) => setMyJobs(Array.isArray(data) ? data : []))
      .catch(() =>
        toast({ title: "Error", description: "Could not load your listings.", variant: "destructive" })
      )
      .finally(() => setLoadingMyJobs(false));
  }, [user, toast]);

  useEffect(() => {
    if (activeTab === "myjobs") fetchMyJobs();
  }, [activeTab, fetchMyJobs]);

  const handlePostJob = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!jobForm.title || !jobForm.company) {
      toast({
        title: "Missing fields",
        description: "Job Title and Company are required.",
        variant: "destructive",
      });
      return;
    }
    setPosting(true);
    const auth = JSON.parse(localStorage.getItem("hl_auth") || "{}");
    try {
      const res = await fetch(`${API_BASE_URL}/jobs/post`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${auth.token}` },
        body: JSON.stringify(jobForm),
      });
      if (!res.ok) throw new Error("Failed");
      toast({
        title: "Job published",
        description: `${jobForm.title} at ${jobForm.company} is now live.`,
      });
      setJobForm({
        title: "",
        company: "",
        location: "Remote",
        salary: "",
        applyLink: "",
        category: "tech",
        description: "",
        type: "full-time",
      });
      setActiveTab("myjobs");
    } catch {
      toast({
        title: "Error",
        description: "Could not publish job listing. Try again.",
        variant: "destructive",
      });
    } finally {
      setPosting(false);
    }
  };

  const filteredCandidates = candidates.filter(
    (c) =>
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.skills.some((s) => s.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <AppShell
      title="Recruiter Talent Hub"
      subtitle={`Signed in as ${user?.name || "Recruiter"} — discover verified candidates and manage open listings`}
      searchTerm={searchTerm}
      onSearchChange={setSearchTerm}
      headerActions={
        <Button
          size="sm"
          className="h-9 bg-indigo-600 hover:bg-indigo-700 text-white gap-1.5"
          onClick={() => setActiveTab("post")}
        >
          <PlusCircle className="h-4 w-4" /> Post a Job
        </Button>
      }
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* Clean Pill Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 bg-white border border-slate-200 p-1 rounded-xl w-fit">
          {([
            { key: "talent", label: "Find Talent", icon: Search },
            { key: "post", label: "Post a Job", icon: PlusCircle },
            { key: "myjobs", label: "My Listings", icon: ClipboardList },
          ] as const).map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  activeTab === tab.key
                    ? "bg-indigo-600 text-white"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                }`}
              >
                <Icon className="h-4 w-4" /> {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab: Find Talent */}
        {activeTab === "talent" && (
          <div className="space-y-5">
            <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative flex-1 max-w-lg">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input
                  placeholder="Search candidates by name, role, or skill (e.g. React, Python)..."
                  className="pl-10 h-10 bg-slate-50 border-slate-200"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <span className="text-xs font-medium text-slate-500 tabular-nums">
                {filteredCandidates.length} candidates matching
              </span>
            </div>

            {loadingCandidates ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
              </div>
            ) : filteredCandidates.length === 0 ? (
              <div className="bg-white border border-dashed border-slate-300 rounded-xl py-16 text-center text-slate-500 text-sm">
                No candidates found matching your filter.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredCandidates.map((c) => (
                  <div
                    key={c.id}
                    className="bg-white border border-slate-200 hover:border-slate-300 rounded-xl p-5 space-y-4 transition-colors flex flex-col justify-between"
                  >
                    <div className="space-y-3">
                      <div className="flex justify-between items-start gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-10 h-10 rounded-full bg-indigo-50 border border-indigo-200 flex items-center justify-center shrink-0">
                            <User className="h-4 w-4 text-indigo-600" />
                          </div>
                          <div className="min-w-0">
                            <h3 className="font-semibold text-slate-900 text-sm truncate">
                              {c.name}
                            </h3>
                            <p className="text-indigo-600 text-xs font-medium truncate">{c.role}</p>
                          </div>
                        </div>
                        {c.matchScore > 85 && (
                          <Badge className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-semibold shrink-0 gap-1">
                            <Sparkles className="h-3 w-3" /> Top Match
                          </Badge>
                        )}
                      </div>

                      <div className="flex items-center text-xs text-slate-500 gap-3">
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5" /> {c.location}
                        </span>
                        <span className="flex items-center gap-1">
                          <Briefcase className="h-3.5 w-3.5" /> {c.experience}
                        </span>
                      </div>

                      <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">{c.bio}</p>

                      <div className="flex flex-wrap gap-1.5">
                        {c.skills.slice(0, 4).map((s) => (
                          <Badge
                            key={s}
                            variant="secondary"
                            className="bg-slate-100 text-slate-700 border-slate-200 text-[11px] font-normal px-2 py-0.5"
                          >
                            {s}
                          </Badge>
                        ))}
                        {c.skills.length > 4 && (
                          <Badge variant="outline" className="text-[11px] text-slate-500">
                            +{c.skills.length - 4}
                          </Badge>
                        )}
                      </div>
                    </div>

                    <div className="flex gap-2 pt-3 border-t border-slate-100">
                      <Button
                        size="sm"
                        className="flex-1 h-8 text-xs gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white"
                        onClick={() =>
                          toast({
                            title: "Message request sent",
                            description: `We have notified ${c.name} of your outreach.`,
                          })
                        }
                      >
                        <Mail className="h-3.5 w-3.5" /> Contact
                      </Button>
                      <Button variant="outline" size="sm" className="h-8 gap-1.5 text-xs">
                        <FileText className="h-3.5 w-3.5" /> Profile
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab: Post Job */}
        {activeTab === "post" && (
          <div className="max-w-2xl bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
            <div className="border-b border-slate-100 pb-4">
              <h2 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                <PlusCircle className="h-5 w-5 text-indigo-600" /> Post a New Job Listing
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Published listings appear immediately on the public GoJobWise board.
              </p>
            </div>

            <form onSubmit={handlePostJob} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-700 flex items-center gap-1.5">
                    <Briefcase className="h-3.5 w-3.5 text-slate-400" /> Job Title *
                  </label>
                  <Input
                    placeholder="e.g. Senior React Developer"
                    value={jobForm.title}
                    onChange={(e) => setJobForm((p) => ({ ...p, title: e.target.value }))}
                    required
                    className="h-10 bg-slate-50/70 border-slate-200"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-700 flex items-center gap-1.5">
                    <Building2 className="h-3.5 w-3.5 text-slate-400" /> Company *
                  </label>
                  <Input
                    placeholder="e.g. Acme Tech"
                    value={jobForm.company}
                    onChange={(e) => setJobForm((p) => ({ ...p, company: e.target.value }))}
                    required
                    className="h-10 bg-slate-50/70 border-slate-200"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-700 flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-slate-400" /> Location
                  </label>
                  <Input
                    placeholder="e.g. Bengaluru / Remote"
                    value={jobForm.location}
                    onChange={(e) => setJobForm((p) => ({ ...p, location: e.target.value }))}
                    className="h-10 bg-slate-50/70 border-slate-200"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-700 flex items-center gap-1.5">
                    <IndianRupee className="h-3.5 w-3.5 text-slate-400" /> Salary / CTC
                  </label>
                  <Input
                    placeholder="e.g. 15-20 LPA"
                    value={jobForm.salary}
                    onChange={(e) => setJobForm((p) => ({ ...p, salary: e.target.value }))}
                    className="h-10 bg-slate-50/70 border-slate-200"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-700 flex items-center gap-1.5">
                    <Tag className="h-3.5 w-3.5 text-slate-400" /> Category
                  </label>
                  <select
                    value={jobForm.category}
                    onChange={(e) => setJobForm((p) => ({ ...p, category: e.target.value }))}
                    className="w-full h-10 rounded-md border border-slate-200 bg-slate-50/70 px-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                  >
                    <option value="tech">Tech</option>
                    <option value="fresher">Fresher</option>
                    <option value="remote">Remote</option>
                    <option value="government">Government</option>
                    <option value="internship">Internship</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-700 flex items-center gap-1.5">
                    <LinkIcon className="h-3.5 w-3.5 text-slate-400" /> Apply Link
                  </label>
                  <Input
                    placeholder="https://careers.company.com/job"
                    value={jobForm.applyLink}
                    onChange={(e) => setJobForm((p) => ({ ...p, applyLink: e.target.value }))}
                    className="h-10 bg-slate-50/70 border-slate-200"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700">Job Description</label>
                <Textarea
                  placeholder="Describe the role, key responsibilities, required technical skills, and compensation structure..."
                  className="h-36 resize-none bg-slate-50/70 border-slate-200"
                  value={jobForm.description}
                  onChange={(e) => setJobForm((p) => ({ ...p, description: e.target.value }))}
                />
              </div>

              <div className="flex gap-3 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1"
                  onClick={() =>
                    setJobForm({
                      title: "",
                      company: "",
                      location: "Remote",
                      salary: "",
                      applyLink: "",
                      category: "tech",
                      description: "",
                      type: "full-time",
                    })
                  }
                >
                  <X className="h-4 w-4 mr-1.5" /> Clear
                </Button>
                <Button
                  type="submit"
                  disabled={posting}
                  className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-medium"
                >
                  {posting ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Publishing...
                    </>
                  ) : (
                    "Publish Job"
                  )}
                </Button>
              </div>
            </form>
          </div>
        )}

        {/* Tab: My Jobs */}
        {activeTab === "myjobs" && (
          <div>
            {loadingMyJobs ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
              </div>
            ) : myJobs.length === 0 ? (
              <div className="bg-white border border-dashed border-slate-300 rounded-xl py-16 text-center space-y-3">
                <ClipboardList className="h-10 w-10 text-slate-300 mx-auto" />
                <h3 className="text-base font-semibold text-slate-900">No posted listings yet</h3>
                <p className="text-sm text-slate-500">Your published open roles will appear here.</p>
                <Button
                  size="sm"
                  onClick={() => setActiveTab("post")}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white gap-1.5"
                >
                  <PlusCircle className="h-4 w-4" /> Post Your First Job
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-xs font-medium text-slate-500 tabular-nums">
                  {myJobs.length} active {myJobs.length === 1 ? "listing" : "listings"}
                </p>
                {myJobs.map((job) => (
                  <div
                    key={job.id}
                    className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <h3 className="font-semibold text-slate-900 text-base">{job.title}</h3>
                      <p className="text-xs text-slate-500 flex flex-wrap items-center gap-3 mt-1.5">
                        <span className="inline-flex items-center gap-1">
                          <Building2 className="h-3.5 w-3.5" /> {job.company}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5" /> {job.location}
                        </span>
                        {job.salary && (
                          <span className="inline-flex items-center gap-1">
                            <IndianRupee className="h-3.5 w-3.5" /> {job.salary}
                          </span>
                        )}
                      </p>
                    </div>
                    <Badge className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs w-fit">
                      Live
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
      <Footer />
    </AppShell>
  );
};

export default RecruiterDashboard;
