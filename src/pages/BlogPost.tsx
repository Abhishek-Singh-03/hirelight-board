import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeSlug from "rehype-slug";
import { AppShell } from "@/components/AppShell";
import { Footer } from "@/components/Footer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Calendar, Clock, Share2, BookOpen, RefreshCw } from "lucide-react";
import { API_BASE_URL, ApiHttpError, fetchJsonWithRetry } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { usePageSEO } from "@/lib/seo";
import { motion, useScroll, useSpring } from "framer-motion";

interface BlogPostData {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  coverImage?: string;
  tags?: string;
  authorName: string;
  createdAt: string;
}

function readingTime(text: string): string {
  const words = text.trim().split(/\s+/).length;
  return `${Math.max(1, Math.ceil(words / 200))} min read`;
}

export default function BlogPost() {
  const { slug } = useParams<{ slug: string }>();
  const { toast } = useToast();
  const [post, setPost] = useState<BlogPostData | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [wakingUp, setWakingUp] = useState(false);
  const [reloadToken, setReloadToken] = useState(0);
  const [headings, setHeadings] = useState<{ id: string; text: string; level: number }[]>([]);
  const [activeId, setActiveId] = useState<string>("");

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
    restDelta: 0.001,
  });

  usePageSEO({
    title: post ? `${post.title} — Career Blog` : "Career Guide — GoJobWise Blog",
    description: post?.excerpt
      ? post.excerpt.slice(0, 155)
      : "Read detailed interview strategies, tech career advice, and salary insights on GoJobWise.",
    ogType: "article",
  });

  useEffect(() => {
    const canonicalUrl = `https://gojobwise.com/blog/${slug}`;
    let link = document.querySelector<HTMLLinkElement>("link[rel='canonical']");
    if (!link) {
      link = document.createElement("link");
      link.rel = "canonical";
      document.head.appendChild(link);
    }
    link.href = canonicalUrl;
  }, [slug]);

  useEffect(() => {
    if (!post) return;
    document.getElementById("blog-jsonld")?.remove();
    const script = document.createElement("script");
    script.id = "blog-jsonld";
    script.type = "application/ld+json";
    script.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "Article",
      headline: post.title,
      description: post.excerpt,
      image: post.coverImage ? [post.coverImage] : [],
      author: { "@type": "Person", name: post.authorName },
      publisher: { "@type": "Organization", name: "GoJobWise", url: "https://gojobwise.com" },
      mainEntityOfPage: { "@type": "WebPage", "@id": window.location.href },
    });
    document.head.appendChild(script);
    return () => {
      document.getElementById("blog-jsonld")?.remove();
    };
  }, [post]);

  useEffect(() => {
    if (!slug) {
      setNotFound(true);
      setLoading(false);
      return;
    }
    const controller = new AbortController();
    setLoading(true);
    setNotFound(false);
    setLoadError(false);
    setWakingUp(false);

    fetchJsonWithRetry<BlogPostData>(`${API_BASE_URL}/blog/${slug}`, {
      signal: controller.signal,
      onRetry: () => setWakingUp(true),
    })
      .then((data) => {
        setPost(data);
        setLoading(false);
      })
      .catch((err) => {
        if ((err as Error)?.name === "AbortError") return;
        if (err instanceof ApiHttpError && err.status === 404) {
          setNotFound(true);
        } else {
          setLoadError(true);
        }
        setLoading(false);
      });

    return () => controller.abort();
  }, [slug, reloadToken]);

  useEffect(() => {
    if (!post) return;
    const extractedHeadings: { id: string; text: string; level: number }[] = [];
    const regex = /^(#{2,3})\s+(.+)$/gm;
    let match: RegExpExecArray | null;
    while ((match = regex.exec(post.content || "")) !== null) {
      let text = match[2].trim();
      text = text.replace(/[*_`~[\]()]/g, "");
      const id = text
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
      extractedHeadings.push({ id, text, level: match[1].length });
    }
    setHeadings(extractedHeadings);
  }, [post]);

  useEffect(() => {
    const handleScroll = () => {
      const headingElements = headings.map((h) => document.getElementById(h.id)).filter(Boolean);
      const scrollPosition = window.scrollY + 200;
      let currentId = activeId;
      for (const el of headingElements) {
        if (el && el.offsetTop <= scrollPosition) {
          currentId = el.id;
        }
      }
      setActiveId(currentId);
    };
    window.addEventListener("scroll", handleScroll);
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, [headings, activeId]);

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast({ title: "Link copied", description: "Article URL copied to clipboard." });
  };

  return (
    <AppShell
      title="Career Blog"
      headerActions={
        post ? (
          <Button variant="outline" size="sm" onClick={handleShare} className="h-9 gap-1.5 text-xs">
            <Share2 className="h-3.5 w-3.5" /> Share
          </Button>
        ) : undefined
      }
    >
      <motion.div
        className="fixed top-0 left-0 right-0 h-0.5 bg-indigo-600 z-50 origin-left"
        style={{ scaleX }}
      />

      {loading ? (
        <div className="max-w-4xl mx-auto px-4 py-16 space-y-4">
          {wakingUp && (
            <div className="bg-indigo-50 border border-indigo-200 rounded-xl px-4 py-3 text-xs sm:text-sm text-indigo-800 flex items-center gap-2.5">
              <RefreshCw className="h-4 w-4 animate-spin shrink-0 text-indigo-600" />
              <span>Waking up the editorial server — loading this article automatically...</span>
            </div>
          )}
          <div className="h-8 w-3/4 bg-slate-200 rounded animate-pulse" />
          <div className="h-64 w-full bg-slate-200 rounded-xl animate-pulse" />
        </div>
      ) : loadError ? (
        <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
          <BookOpen className="h-12 w-12 text-slate-300 mx-auto" />
          <h1 className="text-xl font-bold text-slate-900">Unable to load article</h1>
          <p className="text-sm text-slate-500">
            The editorial server may still be waking up. Please try again in a moment.
          </p>
          <div className="flex items-center justify-center gap-2">
            <Button
              size="sm"
              className="bg-indigo-600 hover:bg-indigo-700 text-white gap-1.5"
              onClick={() => setReloadToken((n) => n + 1)}
            >
              <RefreshCw className="h-3.5 w-3.5" /> Retry
            </Button>
            <Link to="/blog">
              <Button variant="outline" size="sm" className="gap-1.5">
                <ArrowLeft className="h-4 w-4" /> Back to Career Blog
              </Button>
            </Link>
          </div>
        </div>
      ) : notFound || !post ? (
        <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
          <BookOpen className="h-12 w-12 text-slate-300 mx-auto" />
          <h1 className="text-xl font-bold text-slate-900">Article not found</h1>
          <p className="text-sm text-slate-500">
            This guide may have been moved or removed from our editorial catalog.
          </p>
          <Link to="/blog">
            <Button variant="outline" size="sm" className="gap-1.5">
              <ArrowLeft className="h-4 w-4" /> Back to Career Blog
            </Button>
          </Link>
        </div>
      ) : (
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
          <div className="mb-6 flex items-center justify-between gap-4">
            <Link
              to="/blog"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back to all articles
            </Link>
          </div>

          {/* Article Header */}
          <header className="max-w-4xl space-y-4 mb-8">
            {post.tags && (
              <div className="flex flex-wrap gap-1.5">
                {post.tags.split(",").map((tag) => (
                  <Badge
                    key={tag}
                    variant="secondary"
                    className="bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs font-medium"
                  >
                    {tag.trim()}
                  </Badge>
                ))}
              </div>
            )}
            <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-slate-900 leading-tight">
              {post.title}
            </h1>
            <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-slate-500 pt-1">
              <span className="inline-flex items-center gap-2 font-medium text-slate-800">
                <span className="w-7 h-7 rounded-full bg-indigo-50 border border-indigo-200 flex items-center justify-center text-xs font-semibold text-indigo-700">
                  {(post.authorName || "GoJobWise Team").charAt(0).toUpperCase()}
                </span>
                {post.authorName || "GoJobWise Team"}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5" /> {post.createdAt}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5" /> {readingTime(post.content || "")}
              </span>
            </div>
          </header>

          {post.coverImage && (
            <div className="mb-8 rounded-xl overflow-hidden border border-slate-200 bg-slate-100 max-h-[460px]">
              <img src={post.coverImage} alt={post.title} className="w-full h-full object-cover" />
            </div>
          )}

          {/* Editorial Content + Sticky TOC */}
          <div className="flex flex-col lg:flex-row gap-10 items-start">
            <div className="flex-1 min-w-0 bg-white border border-slate-200 rounded-xl p-6 sm:p-10">
              <article className="prose prose-slate dark:prose-invert max-w-none prose-headings:font-bold prose-headings:tracking-tight prose-headings:scroll-mt-24 prose-a:text-indigo-600 dark:prose-a:text-indigo-400 prose-a:underline hover:prose-a:text-indigo-700 prose-pre:bg-slate-900 prose-pre:text-slate-100 prose-code:text-indigo-700 dark:prose-code:text-indigo-300 prose-code:bg-indigo-50 dark:prose-code:bg-indigo-950/60 prose-code:rounded prose-code:px-1.5 prose-code:py-0.5 prose-img:rounded-lg">
                <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeSlug]}>
                  {post.content || ""}
                </ReactMarkdown>
              </article>

              <div className="mt-12 rounded-xl border border-indigo-200 bg-indigo-50/60 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-base sm:text-lg font-bold text-slate-900">
                    Ready to put this guide to work?
                  </h2>
                  <p className="text-sm text-slate-600 mt-1">
                    Explore open engineering, product, and data roles curated on GoJobWise.
                  </p>
                </div>
                <Link to="/jobs" className="shrink-0">
                  <Button className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium">
                    Browse Open Roles
                  </Button>
                </Link>
              </div>
            </div>

            {headings.length > 0 && (
              <aside className="hidden lg:block w-64 shrink-0 sticky top-20">
                <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                    <BookOpen className="h-3.5 w-3.5 text-indigo-600" /> In this article
                  </h3>
                  <nav className="flex flex-col gap-2 text-xs">
                    {headings.map((h) => (
                      <a
                        key={h.id}
                        href={`#${h.id}`}
                        onClick={(e) => {
                          e.preventDefault();
                          document.getElementById(h.id)?.scrollIntoView({ behavior: "smooth" });
                        }}
                        className={`line-clamp-2 border-l-2 pl-3 py-0.5 transition-colors ${
                          activeId === h.id
                            ? "text-indigo-600 font-semibold border-indigo-600"
                            : "text-slate-500 hover:text-slate-900 border-transparent hover:border-slate-300"
                        } ${h.level === 3 ? "ml-2.5" : ""}`}
                      >
                        {h.text}
                      </a>
                    ))}
                  </nav>
                </div>
              </aside>
            )}
          </div>
        </div>
      )}

      <Footer />
    </AppShell>
  );
}
