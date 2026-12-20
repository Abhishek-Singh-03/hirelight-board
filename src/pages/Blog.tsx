import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { AppShell } from "@/components/AppShell";
import { Footer } from "@/components/Footer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { BookOpen, Clock, ArrowRight, Sparkles, Search, Tag, RefreshCw } from "lucide-react";
import { API_BASE_URL, fetchJsonWithRetry } from "@/lib/api";
import { usePageSEO } from "@/lib/seo";

interface BlogPostSummary {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  coverImage?: string;
  tags?: string;
  authorName: string;
  createdAt: string;
}

function readingTime(text: string): string {
  const words = text.trim().split(/\s+/).length;
  return `${Math.max(1, Math.ceil(words / 200))} min read`;
}

export default function Blog() {
  usePageSEO({
    title: "Career Intelligence Journal — Interview Playbooks, Resume & Salary Guides",
    description:
      "Read expert interview preparation guides, resume optimization strategies, tech salary negotiation insights, and engineering career playbooks on GoJobWise.",
  });

  const [posts, setPosts] = useState<BlogPostSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [wakingUp, setWakingUp] = useState(false);
  const [reloadToken, setReloadToken] = useState(0);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedTag, setSelectedTag] = useState<string>("All");

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setLoadError(false);
    setWakingUp(false);

    fetchJsonWithRetry<BlogPostSummary[]>(`${API_BASE_URL}/blog`, {
      signal: controller.signal,
      onRetry: () => setWakingUp(true),
    })
      .then((data) => {
        setPosts(Array.isArray(data) ? data : []);
        setLoadError(false);
        setLoading(false);
      })
      .catch((err) => {
        if ((err as Error)?.name === "AbortError") return;
        setLoadError(true);
        setLoading(false);
      });

    return () => controller.abort();
  }, [reloadToken]);

  const allTags = useMemo(() => {
    const tagSet = new Set<string>();
    posts.forEach((p) => {
      if (p.tags) {
        p.tags.split(",").forEach((t) => {
          const clean = t.trim();
          if (clean) tagSet.add(clean);
        });
      }
    });
    return ["All", ...Array.from(tagSet).slice(0, 8)];
  }, [posts]);

  const filteredPosts = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return posts.filter((p) => {
      const matchesTag =
        selectedTag === "All" ||
        (p.tags &&
          p.tags
            .split(",")
            .map((t) => t.trim().toLowerCase())
            .includes(selectedTag.toLowerCase()));
      const matchesSearch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.excerpt.toLowerCase().includes(q) ||
        (p.tags && p.tags.toLowerCase().includes(q));
      return matchesTag && matchesSearch;
    });
  }, [posts, searchTerm, selectedTag]);

  const featuredPost = filteredPosts[0];
  const standardPosts = filteredPosts.slice(1);

  return (
    <AppShell
      title="Career Blog"
      subtitle="Playbooks, interview strategy, and compensation research from GoJobWise"
      searchTerm={searchTerm}
      onSearchChange={setSearchTerm}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* Search & Tag Filters */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search articles, guides, or topics..."
                className="pl-10 h-10 bg-slate-50 border-slate-200 text-sm"
              />
            </div>
            <p className="text-xs font-medium text-slate-500 tabular-nums">
              {loading
                ? "Loading articles..."
                : loadError
                  ? "Unable to fetch articles"
                  : `${filteredPosts.length} ${filteredPosts.length === 1 ? "article" : "articles"} published`}
            </p>
          </div>

          {allTags.length > 1 && (
            <div className="flex items-center gap-2 flex-wrap pt-1">
              <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-400 mr-1">
                <Tag className="h-3.5 w-3.5" /> Topics:
              </span>
              {allTags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setSelectedTag(tag)}
                  className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                    selectedTag === tag
                      ? "bg-indigo-600 text-white border-indigo-600"
                      : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="space-y-6">
            {wakingUp && (
              <div className="bg-indigo-50 border border-indigo-200 rounded-xl px-4 py-3 text-xs sm:text-sm text-indigo-800 flex items-center gap-2.5">
                <RefreshCw className="h-4 w-4 animate-spin shrink-0 text-indigo-600" />
                <span>Waking up the editorial server — loading your articles automatically...</span>
              </div>
            )}
            <div className="bg-white border border-slate-200 rounded-xl h-72 animate-pulse" />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div
                  key={idx}
                  className="bg-white border border-slate-200 rounded-xl h-80 animate-pulse"
                />
              ))}
            </div>
          </div>
        ) : loadError ? (
          <div className="bg-white border border-dashed border-slate-300 rounded-xl py-16 px-4 text-center space-y-3">
            <BookOpen className="h-10 w-10 text-slate-300 mx-auto" />
            <h2 className="text-base font-semibold text-slate-900">
              Editorial server is temporarily unavailable
            </h2>
            <p className="text-sm text-slate-500 max-w-md mx-auto">
              The backend may still be starting up. Please click Retry to load published articles.
            </p>
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5"
              onClick={() => setReloadToken((n) => n + 1)}
            >
              <RefreshCw className="h-3.5 w-3.5" /> Retry loading articles
            </Button>
          </div>
        ) : filteredPosts.length === 0 ? (
          <div className="bg-white border border-dashed border-slate-300 rounded-xl py-16 px-4 text-center">
            <BookOpen className="h-10 w-10 text-slate-300 mx-auto mb-3" />
            <h2 className="text-base font-semibold text-slate-900">
              {posts.length === 0 ? "Articles coming soon" : "No matching articles found"}
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              {posts.length === 0
                ? "New career guides and interview playbooks are published weekly."
                : "Try adjusting your topic tag or search query."}
            </p>
            {(searchTerm || selectedTag !== "All") && (
              <Button
                variant="outline"
                size="sm"
                className="mt-4"
                onClick={() => {
                  setSearchTerm("");
                  setSelectedTag("All");
                }}
              >
                Reset filters
              </Button>
            )}
          </div>
        ) : (
          <div className="space-y-8">
            {/* Featured Lead Story */}
            {featuredPost && (
              <Link to={`/blog/${featuredPost.slug}`} className="block group">
                <article className="bg-white border border-slate-200 hover:border-indigo-300 rounded-xl overflow-hidden transition-colors grid grid-cols-1 lg:grid-cols-12">
                  <div className="lg:col-span-6 relative bg-slate-100 min-h-[240px] lg:min-h-[340px] overflow-hidden">
                    {featuredPost.coverImage ? (
                      <img
                        src={featuredPost.coverImage}
                        alt={featuredPost.title}
                        className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-indigo-50 to-slate-100">
                        <BookOpen className="h-14 w-14 text-indigo-300" />
                      </div>
                    )}
                    <div className="absolute top-3.5 left-3.5">
                      <Badge className="bg-white/95 text-indigo-700 border border-indigo-200 shadow-xs text-[11px] font-semibold">
                        <Sparkles className="h-3 w-3 mr-1" /> Featured Guide
                      </Badge>
                    </div>
                  </div>

                  <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between">
                    <div className="space-y-3">
                      {featuredPost.tags && (
                        <div className="flex flex-wrap gap-1.5">
                          {featuredPost.tags
                            .split(",")
                            .slice(0, 3)
                            .map((tag) => (
                              <Badge
                                key={tag}
                                variant="secondary"
                                className="bg-slate-100 text-slate-700 border-slate-200 text-[11px] font-medium"
                              >
                                {tag.trim()}
                              </Badge>
                            ))}
                        </div>
                      )}
                      <h2 className="text-xl sm:text-2xl font-bold text-slate-900 group-hover:text-indigo-600 transition-colors leading-snug">
                        {featuredPost.title}
                      </h2>
                      <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">
                        {featuredPost.excerpt}
                      </p>
                    </div>

                    <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-indigo-50 border border-indigo-200 flex items-center justify-center text-xs font-semibold text-indigo-700">
                          {(featuredPost.authorName || "GoJobWise Team").charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-slate-900">
                            {featuredPost.authorName || "GoJobWise Team"}
                          </p>
                          <p className="text-[11px] text-slate-500 flex items-center gap-1.5">
                            <span>{featuredPost.createdAt}</span>
                            <span>·</span>
                            <span className="inline-flex items-center gap-1">
                              <Clock className="h-3 w-3" /> {readingTime(featuredPost.excerpt || "")}
                            </span>
                          </p>
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 group-hover:translate-x-0.5 transition-transform">
                        Read article <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </div>
                </article>
              </Link>
            )}

            {/* Grid of Standard Articles */}
            {standardPosts.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {standardPosts.map((post) => (
                  <Link key={post.id} to={`/blog/${post.slug}`} className="group block">
                    <article className="bg-white border border-slate-200 hover:border-indigo-300 rounded-xl overflow-hidden flex flex-col h-full transition-colors">
                      <div className="h-44 w-full bg-slate-100 overflow-hidden relative">
                        {post.coverImage ? (
                          <img
                            src={post.coverImage}
                            alt={post.title}
                            className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-100 to-indigo-50/60">
                            <BookOpen className="h-10 w-10 text-slate-300" />
                          </div>
                        )}
                      </div>

                      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                        <div className="space-y-2.5">
                          {post.tags && (
                            <div className="flex flex-wrap gap-1.5">
                              {post.tags
                                .split(",")
                                .slice(0, 2)
                                .map((tag) => (
                                  <Badge
                                    key={tag}
                                    variant="secondary"
                                    className="bg-slate-100 text-slate-700 border-slate-200 text-[11px] font-medium"
                                  >
                                    {tag.trim()}
                                  </Badge>
                                ))}
                            </div>
                          )}
                          <h3 className="text-base font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors leading-snug line-clamp-2">
                            {post.title}
                          </h3>
                          <p className="text-sm text-slate-600 line-clamp-2 leading-relaxed">
                            {post.excerpt}
                          </p>
                        </div>

                        <div className="pt-3.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                          <div className="flex items-center gap-2 min-w-0">
                            <div className="w-6 h-6 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-[10px] font-semibold text-slate-700 shrink-0">
                              {(post.authorName || "GoJobWise Team").charAt(0).toUpperCase()}
                            </div>
                            <span className="truncate font-medium text-slate-700">
                              {post.authorName || "GoJobWise Team"}
                            </span>
                          </div>
                          <span className="inline-flex items-center gap-1 shrink-0 text-[11px] text-slate-400">
                            <Clock className="h-3 w-3" /> {readingTime(post.excerpt || "")}
                          </span>
                        </div>
                      </div>
                    </article>
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
      <Footer />
    </AppShell>
  );
}
