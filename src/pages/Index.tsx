import { useState, useEffect } from "react";
import { AppShell } from "@/components/AppShell";
import { HeroSection } from "@/components/HeroSection";
import { WelcomeTour } from "@/components/WelcomeTour";
import { FilterSidebar } from "@/components/FilterSidebar";
import { JobList } from "@/components/JobList";
import { Footer } from "@/components/Footer";
import { Job } from "@/components/JobCard";
import { useAuth } from "@/context/AuthContext";
import { useNavigate, useSearchParams } from "react-router-dom";
import { API_BASE_URL } from "@/lib/api";
import { usePageSEO } from "@/lib/seo";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Sparkles, SlidersHorizontal, X, IndianRupee } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";

const TECH_DICTIONARY = [
  "react", "node", "node.js", "python", "java", "spring", "aws", "docker",
  "kubernetes", "typescript", "javascript", "sql", "mysql", "mongodb", "graphql",
  "html", "css", "tailwind", "go", "rust", "c++", "c#", "azure", "gcp", "linux",
  "git", "ci/cd", "figma", "excel", "leadership", "agile", "scrum", "rest api", "redux",
  "software", "developer", "cloud", "mobile", "web", "testing", "ui", "ux", "analytical",
  "programming", "troubleshooting", "frontend", "backend", "fullstack", "data", "analytics",
  "design", "architecture", "embedded", "systems", "portfolio", "management", "risk", "modules",
];

const Index = () => {
  usePageSEO({
    title: "GoJobWise — Find Your Next Tech Job",
    description:
      "Browse thousands of tech, remote, fresher and government jobs. AI resume matching, Kanban job tracker, salary insights — all in one place.",
  });

  const [searchParams] = useSearchParams();
  const initialSearch = searchParams.get("search") || "";
  const defaultSwipe = searchParams.get("view") === "swipe";

  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [debouncedSearch, setDebouncedSearch] = useState(initialSearch);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [resumeText, setResumeText] = useState("");
  const [minLPA, setMinLPA] = useState(0);
  const [extractedSkills, setExtractedSkills] = useState<string[]>([]);
  const [isAnalyzed, setIsAnalyzed] = useState(false);
  const [locationFilter, setLocationFilter] = useState("");
  const [debouncedLocation, setDebouncedLocation] = useState("");
  const [jobTypesFilter, setJobTypesFilter] = useState<string[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const { isAuthenticated, isRecruiter, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const q = searchParams.get("search");
    if (q !== null) {
      setSearchTerm(q);
      setDebouncedSearch(q);
      setPage(1);
    }
  }, [searchParams]);

  // Debounce search and location inputs so typing never triggers stale race conditions
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
    }, 220);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedLocation(locationFilter);
    }, 220);
    return () => clearTimeout(timer);
  }, [locationFilter]);

  // Reset pagination to page 1 whenever any query/filter changes (prevents empty OFFSET > count results)
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, selectedCategory, minLPA, debouncedLocation, jobTypesFilter, isAnalyzed, extractedSkills]);

  useEffect(() => {
    if (isAuthenticated && isRecruiter) {
      navigate("/talent", { replace: true });
    }
  }, [isAuthenticated, isRecruiter, navigate]);

  useEffect(() => {
    const controller = new AbortController();

    const matchesClientFallback = (job: Job, q: string, cat: string, loc: string, types: string[]) => {
      const hay = `${job.id || ""} ${job.title || ""} ${job.company || ""} ${job.location || ""} ${job.skills || ""} ${job.category || ""} ${job.description || ""}`.toLowerCase();
      if (q.trim()) {
        const tokens = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
        if (!tokens.every((t) => hay.includes(t))) return false;
      }
      if (cat && cat !== "all") {
        const jobCat = (job.category || "").toLowerCase();
        const jobLoc = (job.location || "").toLowerCase();
        if (cat === "remote") {
          if (!jobCat.includes("remote") && !jobLoc.includes("remote")) return false;
        } else if (cat === "it") {
          if (!["tech", "it", "software", "engineering", "developer"].some((k) => jobCat.includes(k))) return false;
        } else if (!jobCat.includes(cat.toLowerCase())) {
          return false;
        }
      }
      if (loc.trim() && !(job.location || "").toLowerCase().includes(loc.trim().toLowerCase())) {
        return false;
      }
      if (types.length > 0) {
        const jType = (job.type || "").toLowerCase();
        const jLoc = (job.location || "").toLowerCase();
        const hit = types.some((t) => jType.includes(t) || (t === "remote" && jLoc.includes("remote")));
        if (!hit) return false;
      }
      return true;
    };

    const fetchJobs = async () => {
      setLoading(true);
      try {
        const queryParams = new URLSearchParams();
        if (selectedCategory !== "all") queryParams.append("category", selectedCategory);
        if (debouncedSearch.trim()) queryParams.append("search", debouncedSearch.trim());
        if (minLPA > 0) queryParams.append("minLPA", minLPA.toString());
        if (debouncedLocation.trim()) queryParams.append("location", debouncedLocation.trim());
        if (jobTypesFilter.length > 0) queryParams.append("jobType", jobTypesFilter.join(","));
        if (isAnalyzed && extractedSkills.length > 0) queryParams.append("skills", extractedSkills.join(","));
        queryParams.append("page", page.toString());
        queryParams.append("pageSize", "20");

        const headers: HeadersInit = {};
        if (isAuthenticated && user?.token) {
          headers["Authorization"] = `Bearer ${user.token}`;
        }
        const response = await fetch(`${API_BASE_URL}/jobs?${queryParams.toString()}`, {
          headers,
          signal: controller.signal,
        });
        if (!response.ok) throw new Error(`Failed to fetch jobs: ${response.status}`);

        const data = await response.json();
        let formattedJobs: Job[] = data.jobs ?? data;
        let nextTotalCount: number = data.totalCount ?? formattedJobs.length;
        let nextTotalPages: number = data.totalPages ?? 1;

        // Defense-in-depth fallback if an upstream API uses strict single-phrase / single-type SQL
        const needsFallback =
          formattedJobs.length === 0 &&
          page === 1 &&
          (/\s+/.test(debouncedSearch.trim()) ||
            jobTypesFilter.length > 1 ||
            selectedCategory === "it" ||
            debouncedSearch.trim().length > 0);

        if (needsFallback) {
          const wideParams = new URLSearchParams({ page: "1", pageSize: "100" });
          const wideRes = await fetch(`${API_BASE_URL}/jobs?${wideParams.toString()}`, {
            headers,
            signal: controller.signal,
          });
          if (wideRes.ok) {
            const wideData = await wideRes.json();
            const pool: Job[] = wideData.jobs ?? wideData;
            const filteredPool = pool.filter((j) =>
              matchesClientFallback(j, debouncedSearch, selectedCategory, debouncedLocation, jobTypesFilter)
            );
            if (filteredPool.length > 0) {
              formattedJobs = filteredPool.slice(0, 20);
              nextTotalCount = filteredPool.length;
              nextTotalPages = Math.max(1, Math.ceil(filteredPool.length / 20));
            }
          }
        }

        if (!controller.signal.aborted) {
          setJobs(formattedJobs);
          setTotalCount(nextTotalCount);
          setTotalPages(nextTotalPages);
        }
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          console.error("Failed to load jobs", err);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchJobs();
    return () => controller.abort();
  }, [selectedCategory, debouncedSearch, minLPA, debouncedLocation, jobTypesFilter, isAnalyzed, extractedSkills, page, isAuthenticated, user?.token]);

  const handleClearAllFilters = () => {
    setSelectedCategory("all");
    setSearchTerm("");
    setDebouncedSearch("");
    setMinLPA(0);
    setLocationFilter("");
    setDebouncedLocation("");
    setJobTypesFilter([]);
    setPage(1);
  };

  const handleSearchSubmit = () => {
    setDebouncedSearch(searchTerm);
    setPage(1);
    const el = document.getElementById("jobs");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const handleJobClick = (job: Job) => {
    navigate(`/jobs/${job.id}`, { state: { job } });
  };

  const handleExtractSkills = () => {
    const found = new Set<string>();
    const lowerText = resumeText.toLowerCase();

    TECH_DICTIONARY.forEach((skill) => {
      if (lowerText.includes(skill)) found.add(skill);
    });

    const acronyms = resumeText.match(/\b[A-Z]{2,4}\b/g);
    if (acronyms) {
      acronyms.forEach((a) => {
        if (!["THE", "AND", "FOR", "WITH", "NEW"].includes(a)) {
          found.add(a.toLowerCase());
        }
      });
    }

    if (found.size < 3) {
      const properNouns = resumeText.match(/\b[A-Z][a-z]{4,}\b/g);
      if (properNouns) {
        const stopWords = new Set([
          "Master", "Bachelor", "Science", "Computer", "University", "College",
          "School", "September", "August", "October", "November", "December",
          "January", "February", "March", "April", "May", "June", "July",
          "Worked", "Developed", "Implemented", "Address", "Performed",
        ]);
        properNouns.forEach((noun) => {
          if (!stopWords.has(noun)) found.add(noun.toLowerCase());
        });
      }
    }

    setExtractedSkills(Array.from(found).slice(0, 12));
    setIsAnalyzed(true);
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    setExtractedSkills((prev) => prev.filter((s) => s !== skillToRemove));
  };

  const handleClearResume = () => {
    setResumeText("");
    setExtractedSkills([]);
    setIsAnalyzed(false);
  };

  const jobStats = {
    total: totalCount,
    remote: jobs.filter((job) => job.location.toLowerCase().includes("remote")).length,
    fresher: jobs.filter((job) => job.category === "fresher").length,
    government: jobs.filter((job) => job.category === "government").length,
  };

  return (
    <AppShell
      searchTerm={searchTerm}
      onSearchChange={setSearchTerm}
      onSearchSubmit={handleSearchSubmit}
    >
      {isAuthenticated && <WelcomeTour mode="user" />}

      <HeroSection
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        onSearchSubmit={handleSearchSubmit}
        totalJobs={jobStats.total}
        loading={loading}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Desktop Filter Sidebar */}
          <div className="hidden lg:block lg:col-span-3">
            <FilterSidebar
              selectedCategory={selectedCategory}
              onCategoryChange={setSelectedCategory}
              locationFilter={locationFilter}
              onLocationChange={setLocationFilter}
              jobTypesFilter={jobTypesFilter}
              onJobTypesChange={setJobTypesFilter}
              onClearAll={handleClearAllFilters}
              jobStats={jobStats}
            />
          </div>

          {/* Main Job Feed + Tools */}
          <div className="lg:col-span-9 space-y-5 min-w-0">
            {/* Mobile Filter Trigger */}
            <div className="lg:hidden flex items-center justify-between gap-2">
              <div className="relative flex-1">
                <Input
                  placeholder="Search jobs, companies..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="h-9 bg-white border-slate-200 text-sm"
                />
              </div>
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="outline" size="sm" className="h-9 bg-white border-slate-200 text-slate-700 shrink-0">
                    <SlidersHorizontal className="h-4 w-4 mr-1.5" />
                    Filters
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="bg-slate-50 border-r border-slate-200 p-4 pt-8 overflow-y-auto w-[300px]">
                  <SheetTitle className="sr-only">Job Filters</SheetTitle>
                  <FilterSidebar
                    selectedCategory={selectedCategory}
                    onCategoryChange={setSelectedCategory}
                    locationFilter={locationFilter}
                    onLocationChange={setLocationFilter}
                    jobTypesFilter={jobTypesFilter}
                    onJobTypesChange={setJobTypesFilter}
                    onClearAll={handleClearAllFilters}
                    jobStats={jobStats}
                  />
                </SheetContent>
              </Sheet>
            </div>

            {/* Smart Filter & Resume Matcher Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Minimum Salary Auto-Lock */}
              <div className="surface-card p-4 space-y-3 flex flex-col justify-between">
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <IndianRupee className="h-4 w-4 text-amber-600" />
                      <h3 className="text-sm font-semibold text-slate-900">Minimum Salary Filter</h3>
                    </div>
                    <Badge variant="outline" className="text-[11px] bg-slate-50 border-slate-200 text-slate-500">
                      Auto-Lock
                    </Badge>
                  </div>
                  <p className="text-xs text-slate-500">
                    Roles offering below your target minimum CTC are flagged and locked automatically.
                  </p>
                </div>

                <div className="flex items-center gap-2 bg-slate-50 rounded-lg px-3 border border-slate-200 focus-within:border-indigo-500">
                  <span className="text-slate-400 text-xs font-medium">&#8377;</span>
                  <Input
                    type="number"
                    placeholder="Minimum LPA (e.g. 12)"
                    className="h-9 border-0 bg-transparent text-sm text-slate-900 font-medium focus-visible:ring-0 px-0 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    value={minLPA || ""}
                    onChange={(e) => setMinLPA(Number(e.target.value) || 0)}
                  />
                  <span className="text-slate-400 text-xs font-medium">LPA</span>
                </div>
              </div>

              {/* Resume Skill Matcher */}
              <div className="surface-card p-4 space-y-3 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-indigo-600" />
                    <h3 className="text-sm font-semibold text-slate-900">Quick Resume Skill Match</h3>
                  </div>
                  <Badge variant="outline" className="text-[11px] bg-indigo-50 border-indigo-200 text-indigo-700">
                    Instant
                  </Badge>
                </div>

                {!isAnalyzed ? (
                  <div className="space-y-2">
                    <Textarea
                      placeholder="Paste skills or resume summary to score jobs instantly..."
                      className="resize-none min-h-[64px] bg-slate-50 border-slate-200 text-xs text-slate-800 placeholder:text-slate-400 rounded-lg p-2.5"
                      value={resumeText}
                      onChange={(e) => setResumeText(e.target.value)}
                    />
                    {resumeText.trim().length > 0 && (
                      <Button
                        size="sm"
                        onClick={handleExtractSkills}
                        className="w-full h-8 bg-slate-900 hover:bg-slate-800 text-white text-xs"
                      >
                        Match Extracted Skills
                      </Button>
                    )}
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="flex flex-wrap gap-1.5">
                      {extractedSkills.length === 0 && (
                        <span className="text-xs text-slate-500">No known technical keywords detected.</span>
                      )}
                      {extractedSkills.map((skill) => (
                        <Badge
                          key={skill}
                          variant="outline"
                          className="bg-indigo-50 border-indigo-200 text-indigo-700 flex items-center gap-1 px-2 py-0.5 text-xs"
                        >
                          <span className="capitalize">{skill}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveSkill(skill)}
                            className="hover:text-slate-900"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </Badge>
                      ))}
                    </div>
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span>Ranking roles by these skills</span>
                      <button type="button" onClick={handleClearResume} className="text-indigo-600 hover:underline font-medium">
                        Reset
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <JobList
              jobs={jobs}
              searchTerm={searchTerm}
              selectedCategory={selectedCategory}
              onJobClick={handleJobClick}
              loading={loading}
              resumeText={isAnalyzed ? extractedSkills.join(" ") : ""}
              minLPA={minLPA}
              page={page}
              totalPages={totalPages}
              onPageChange={setPage}
              onResetFilters={handleClearAllFilters}
              defaultSwipeMode={defaultSwipe}
            />
          </div>
        </div>
      </main>

      <Footer />
    </AppShell>
  );
};

export default Index;
