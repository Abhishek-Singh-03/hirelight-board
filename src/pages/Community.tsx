import { useState, useEffect, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { AppShell } from "@/components/AppShell";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  ThumbsUp,
  MessageSquare,
  Share2,
  Building2,
  Calendar,
  PenLine,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  Search,
  Clock,
  XCircle,
  User,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "next-themes";
import MDEditor, { commands } from "@uiw/react-md-editor";
import ReactMarkdown from "react-markdown";
import { API_BASE_URL as API } from "@/lib/api";
import { usePageSEO } from "@/lib/seo";

interface ExperiencePost {
  id: string;
  jobTitle: string;
  company: string;
  author: string;
  text: string;
  date: string;
  upvotes: number;
  type: "offer" | "interview" | "rejection";
  shareCode?: string;
}

interface ToastState {
  type: "success" | "error";
  message: string;
}

function OutcomeBadge({ type }: { type: ExperiencePost["type"] }) {
  if (type === "offer") {
    return (
      <Badge className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-medium gap-1 shrink-0">
        <CheckCircle2 className="h-3.5 w-3.5" /> Received Offer
      </Badge>
    );
  }
  if (type === "rejection") {
    return (
      <Badge className="bg-red-50 text-red-700 border border-red-200 text-xs font-medium gap-1 shrink-0">
        <XCircle className="h-3.5 w-3.5" /> Rejected
      </Badge>
    );
  }
  return (
    <Badge className="bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs font-medium gap-1 shrink-0">
      <Clock className="h-3.5 w-3.5" /> In Process
    </Badge>
  );
}

export default function Community() {
  usePageSEO({
    title: "Interview Experiences & Career Stories — GoJobWise Community",
    description:
      "Read verified software engineering interview experiences, offer stories, technical round breakdowns, and company reviews shared by Indian developers.",
  });

  const { user, token } = useAuth();
  const { theme } = useTheme();
  const { shareCode } = useParams<{ shareCode?: string }>();
  const navigate = useNavigate();

  const [posts, setPosts] = useState<ExperiencePost[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | "offer" | "interview" | "rejection">("all");
  const [showForm, setShowForm] = useState(false);
  const [selectedPost, setSelectedPost] = useState<ExperiencePost | null>(null);
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [upvotedPosts, setUpvotedPosts] = useState<Set<string>>(() => {
    try {
      const saved = localStorage.getItem("hl_upvoted");
      return saved ? new Set(JSON.parse(saved)) : new Set();
    } catch {
      return new Set();
    }
  });
  const [form, setForm] = useState({
    jobTitle: "",
    company: "",
    type: "offer" as "offer" | "interview" | "rejection",
    text: "",
  });

  const showToast = (type: "success" | "error", message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  };

  useEffect(() => {
    fetch(`${API}/community`)
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setPosts(data);
          if (shareCode) {
            const match = data.find(
              (p: ExperiencePost) => p.shareCode === shareCode || p.id === shareCode
            );
            if (match) setSelectedPost(match);
          }
        }
      })
      .catch((err) => console.error("Failed to fetch community posts", err));
  }, [shareCode]);

  const handleUpvote = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();

    if (upvotedPosts.has(id)) {
      showToast("error", "You already marked this post helpful.");
      return;
    }

    setPosts((prev) => prev.map((p) => (p.id === id ? { ...p, upvotes: p.upvotes + 1 } : p)));
    if (selectedPost?.id === id) {
      setSelectedPost((prev) => (prev ? { ...prev, upvotes: prev.upvotes + 1 } : null));
    }

    const newUpvoted = new Set(upvotedPosts).add(id);
    setUpvotedPosts(newUpvoted);
    localStorage.setItem("hl_upvoted", JSON.stringify([...newUpvoted]));

    fetch(`${API}/community/${id}/upvote`, { method: "POST" }).catch((err) =>
      console.error("Upvote failed", err)
    );
  };

  const handleShare = (post: ExperiencePost, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();

    const code = post.shareCode || post.id;
    const postUrl = `${window.location.origin}/community/${code}`;
    const textToShare = `Read this interview experience for ${post.jobTitle} at ${post.company}:\n\n${postUrl}`;

    if (navigator.share) {
      navigator
        .share({
          title: `${post.company} Interview Experience`,
          text: `${post.jobTitle} at ${post.company}`,
          url: postUrl,
        })
        .catch(console.error);
    } else {
      navigator.clipboard.writeText(textToShare);
      showToast("success", "Post link copied to clipboard.");
    }
  };

  const handleSubmit = async () => {
    if (!token) {
      showToast("error", "Please log in to share your experience.");
      return;
    }
    if (!form.jobTitle.trim() || !form.company.trim() || !form.text.trim()) {
      showToast("error", "Please fill in all fields before submitting.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch(`${API}/community`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ ...form, anonymous: isAnonymous }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast("error", data.error || "Something went wrong.");
      } else {
        showToast("success", "Your experience was posted to the community.");
        setForm({ jobTitle: "", company: "", type: "offer", text: "" });
        setIsAnonymous(false);
        setShowForm(false);
        fetch(`${API}/community`)
          .then((r) => r.json())
          .then((next) => {
            if (Array.isArray(next)) setPosts(next);
          });
      }
    } catch {
      showToast("error", "Could not connect. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = useMemo(() => {
    const q = searchTerm.toLowerCase();
    return posts.filter((p) => {
      const matchesType = typeFilter === "all" || p.type === typeFilter;
      const matchesQuery =
        !q ||
        p.company.toLowerCase().includes(q) ||
        p.jobTitle.toLowerCase().includes(q) ||
        p.text.toLowerCase().includes(q);
      return matchesType && matchesQuery;
    });
  }, [posts, searchTerm, typeFilter]);

  return (
    <AppShell
      title="Community"
      subtitle="Real interview rounds, timelines, and debriefs shared by verified candidates"
      searchTerm={searchTerm}
      onSearchChange={setSearchTerm}
      headerActions={
        <Button
          size="sm"
          id="share-experience-btn"
          className="h-9 bg-indigo-600 hover:bg-indigo-700 text-white gap-1.5"
          onClick={() => setShowForm((v) => !v)}
        >
          {showForm ? <X className="h-4 w-4" /> : <PenLine className="h-4 w-4" />}
          {showForm ? "Cancel" : "Share Experience"}
        </Button>
      }
    >
      {/* Inline Notification Banner */}
      {toast && (
        <div
          className={`fixed top-16 right-4 z-[100] flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-lg border bg-white ${
            toast.type === "success"
              ? "border-emerald-200 text-emerald-800"
              : "border-red-200 text-red-700"
          }`}
        >
          {toast.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 text-red-600 shrink-0" />
          )}
          <p className="text-sm font-medium">{toast.message}</p>
        </div>
      )}

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* Filter & Search Bar */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by company, role, or interview topic..."
              className="pl-10 h-10 bg-slate-50 border-slate-200 text-sm"
            />
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {([
              { id: "all", label: "All Stories" },
              { id: "offer", label: "Offers" },
              { id: "interview", label: "In Process" },
              { id: "rejection", label: "Rejected" },
            ] as const).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTypeFilter(item.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                  typeFilter === item.id
                    ? "bg-indigo-600 text-white border-indigo-600"
                    : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Share Experience Form */}
        {showForm && (
          <div className="bg-white border border-indigo-200 rounded-xl p-6 shadow-sm space-y-5">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                  <PenLine className="h-4 w-4 text-indigo-600" /> Share Your Interview Experience
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Document round structure, questions asked, and timeline to help peers prepare.
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setShowForm(false)}
                className="text-slate-500"
              >
                Close
              </Button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700">Job Title *</label>
                <Input
                  id="exp-job-title"
                  placeholder="e.g. SDE 2, Backend Engineer"
                  value={form.jobTitle}
                  onChange={(e) => setForm((f) => ({ ...f, jobTitle: e.target.value }))}
                  className="h-10 bg-slate-50/70 border-slate-200"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700">Company *</label>
                <Input
                  id="exp-company"
                  placeholder="e.g. Groww, Razorpay"
                  value={form.company}
                  onChange={(e) => setForm((f) => ({ ...f, company: e.target.value }))}
                  className="h-10 bg-slate-50/70 border-slate-200"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700">Interview Outcome</label>
              <div className="flex gap-2 flex-wrap">
                {([
                  { key: "offer", label: "Received Offer", icon: CheckCircle2 },
                  { key: "interview", label: "In Process", icon: Clock },
                  { key: "rejection", label: "Rejected", icon: XCircle },
                ] as const).map((t) => {
                  const Icon = t.icon;
                  const active = form.type === t.key;
                  return (
                    <button
                      key={t.key}
                      type="button"
                      id={`exp-type-${t.key}`}
                      onClick={() => setForm((f) => ({ ...f, type: t.key }))}
                      className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium border transition-colors ${
                        active
                          ? t.key === "offer"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-300"
                            : t.key === "rejection"
                              ? "bg-red-50 text-red-700 border-red-300"
                              : "bg-indigo-50 text-indigo-700 border-indigo-300"
                          : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" /> {t.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700">
                Experience Breakdown{" "}
                <span className="text-slate-400 font-normal">(Markdown supported, min 50 chars)</span>
              </label>
              <div data-color-mode={theme === "dark" ? "dark" : "light"} className="rounded-lg overflow-hidden border border-slate-200">
                <MDEditor
                  value={form.text}
                  onChange={(val) => setForm((f) => ({ ...f, text: val || "" }))}
                  preview="edit"
                  height={240}
                  commands={commands
                    .getCommands()
                    .filter((cmd: { name?: string }) => cmd.name !== "image")}
                  extraCommands={[]}
                />
              </div>
              <p className="text-xs text-slate-400 text-right tabular-nums">
                {form.text.length} / 5000
              </p>
            </div>

            <div
              id="exp-anonymous-toggle"
              onClick={() => setIsAnonymous((v) => !v)}
              className={`flex items-center gap-3 p-3.5 rounded-lg border cursor-pointer transition-colors select-none ${
                isAnonymous ? "bg-indigo-50/70 border-indigo-200" : "bg-slate-50 border-slate-200"
              }`}
            >
              <div
                className={`flex items-center justify-center h-9 w-9 rounded-lg ${
                  isAnonymous ? "bg-indigo-100 text-indigo-700" : "bg-white border border-slate-200 text-slate-500"
                }`}
              >
                {isAnonymous ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </div>
              <div className="flex-1">
                <p className="font-medium text-sm text-slate-900">
                  {isAnonymous ? "Posting Anonymously" : "Posting with your profile name"}
                </p>
                <p className="text-xs text-slate-500">
                  {isAnonymous
                    ? 'Your identity is hidden — displayed publicly as "Anonymous".'
                    : "Your display name will appear alongside your post. Click to switch."}
                </p>
              </div>
              <div
                className={`h-5 w-9 rounded-full transition-colors flex items-center px-0.5 ${
                  isAnonymous ? "bg-indigo-600 justify-end" : "bg-slate-300 justify-start"
                }`}
              >
                <div className="h-4 w-4 rounded-full bg-white shadow-xs" />
              </div>
            </div>

            {!user && (
              <div className="flex items-center gap-2 text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-4 py-3">
                <AlertCircle className="h-4 w-4 text-amber-600 shrink-0" />
                <span>Sign in to publish an interview experience to the community.</span>
              </div>
            )}

            <div className="flex justify-end">
              <Button
                id="exp-submit-btn"
                className="h-10 px-6 bg-indigo-600 hover:bg-indigo-700 text-white font-medium"
                onClick={handleSubmit}
                disabled={submitting}
              >
                {submitting
                  ? "Posting..."
                  : `Post ${isAnonymous ? "Anonymously" : "Experience"}`}
              </Button>
            </div>
          </div>
        )}

        {/* Experience Feed */}
        <div className="space-y-4">
          {filtered.map((post) => (
            <article
              key={post.id}
              onClick={() => setSelectedPost(post)}
              className="bg-white border border-slate-200 hover:border-indigo-300 rounded-xl p-5 sm:p-6 transition-colors cursor-pointer space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="space-y-1.5 min-w-0">
                  <h2 className="text-base sm:text-lg font-semibold text-slate-900 flex items-center gap-2">
                    <Building2 className="h-4 w-4 text-indigo-600 shrink-0" />
                    <span className="truncate">
                      {post.jobTitle} at {post.company}
                    </span>
                  </h2>
                  <div className="text-xs text-slate-500 flex flex-wrap items-center gap-4">
                    <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                      {post.author === "Anonymous" ? (
                        <>
                          <EyeOff className="h-3.5 w-3.5 text-slate-400" /> Anonymous
                        </>
                      ) : (
                        <>
                          <User className="h-3.5 w-3.5 text-slate-400" /> {post.author}
                        </>
                      )}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-slate-400" /> {post.date}
                    </span>
                  </div>
                </div>
                <OutcomeBadge type={post.type} />
              </div>

              <div className="bg-slate-50 border border-slate-200/70 rounded-lg p-4 max-h-28 overflow-hidden relative">
                <div className="prose prose-sm prose-slate dark:prose-invert max-w-none line-clamp-3">
                  <ReactMarkdown>{post.text}</ReactMarkdown>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    className={`h-8 gap-1.5 text-xs rounded-lg ${
                      upvotedPosts.has(post.id)
                        ? "text-indigo-700 bg-indigo-50"
                        : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                    }`}
                    onClick={(e) => handleUpvote(post.id, e)}
                  >
                    <ThumbsUp className="h-3.5 w-3.5" />
                    <span className="tabular-nums">{post.upvotes}</span> Helpful
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 gap-1.5 text-xs text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg"
                    onClick={(e) => handleShare(post, e)}
                  >
                    <Share2 className="h-3.5 w-3.5" /> Share
                  </Button>
                </div>
                <span className="text-xs font-medium text-indigo-600">Read debrief →</span>
              </div>
            </article>
          ))}

          {filtered.length === 0 && (
            <div className="bg-white border border-dashed border-slate-300 rounded-xl py-16 px-4 text-center">
              <MessageSquare className="h-10 w-10 text-slate-300 mx-auto mb-3" />
              <h3 className="text-base font-semibold text-slate-900">No experiences found</h3>
              <p className="text-sm text-slate-500 mt-1">
                Try clearing your filters or be the first to contribute your interview debrief.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Full Story Detail Modal */}
      {selectedPost && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs overflow-y-auto"
          onClick={() => {
            setSelectedPost(null);
            if (shareCode) navigate("/community", { replace: true });
          }}
        >
          <div
            className="w-full max-w-3xl max-h-[85vh] overflow-y-auto bg-white border border-slate-200 rounded-xl shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-white/95 backdrop-blur border-b border-slate-200 px-6 py-4 flex items-start justify-between gap-4 z-10">
              <div className="space-y-1 min-w-0">
                <h2 className="text-lg sm:text-xl font-bold text-slate-900 flex items-center gap-2">
                  <Building2 className="h-5 w-5 text-indigo-600 shrink-0" />
                  <span className="truncate">
                    {selectedPost.jobTitle} at {selectedPost.company}
                  </span>
                </h2>
                <div className="text-xs text-slate-500 flex flex-wrap items-center gap-4">
                  <span className="font-medium text-slate-700 inline-flex items-center gap-1.5">
                    {selectedPost.author === "Anonymous" ? (
                      <>
                        <EyeOff className="h-3.5 w-3.5" /> Anonymous
                      </>
                    ) : (
                      <>
                        <User className="h-3.5 w-3.5" /> {selectedPost.author}
                      </>
                    )}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5" /> {selectedPost.date}
                  </span>
                </div>
              </div>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8 rounded-lg shrink-0"
                onClick={() => {
                  setSelectedPost(null);
                  if (shareCode) navigate("/community", { replace: true });
                }}
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="p-6 space-y-6">
              <div>
                <OutcomeBadge type={selectedPost.type} />
              </div>

              <div className="prose prose-slate dark:prose-invert max-w-none bg-slate-50 border border-slate-200 rounded-xl p-5 sm:p-6">
                <ReactMarkdown>{selectedPost.text}</ReactMarkdown>
              </div>

              <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row gap-3 justify-between items-center">
                <span className="text-xs font-medium text-slate-500">
                  Was this interview breakdown helpful?
                </span>
                <div className="flex gap-2 w-full sm:w-auto justify-center">
                  <Button
                    variant="outline"
                    size="sm"
                    className={`gap-1.5 ${
                      upvotedPosts.has(selectedPost.id)
                        ? "bg-indigo-600 text-white border-indigo-600 hover:bg-indigo-700 hover:text-white"
                        : "text-slate-700"
                    }`}
                    onClick={() => handleUpvote(selectedPost.id)}
                  >
                    <ThumbsUp className="h-3.5 w-3.5" />
                    {upvotedPosts.has(selectedPost.id) ? "Helpful" : "Upvote"} (
                    {selectedPost.upvotes})
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-1.5 text-slate-700"
                    onClick={() => handleShare(selectedPost)}
                  >
                    <Share2 className="h-3.5 w-3.5" /> Share
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </AppShell>
  );
}
