import { Job } from "@/components/JobCard";
import { API_BASE_URL } from "@/lib/api";
import { AgentSearchPreferences } from "./types";

interface LiveCompanySource {
  name: string;
  slug: string;
  type: "greenhouse" | "lever" | "ashby";
}

const PUBLIC_COMPANY_FEEDS: LiveCompanySource[] = [
  // Greenhouse public endpoints (CORS open)
  { name: "Stripe", slug: "stripe", type: "greenhouse" },
  { name: "Figma", slug: "figma", type: "greenhouse" },
  { name: "Vercel", slug: "vercel", type: "greenhouse" },
  { name: "GitLab", slug: "gitlab", type: "greenhouse" },
  { name: "Databricks", slug: "databricks", type: "greenhouse" },
  { name: "Postman", slug: "postman", type: "greenhouse" },
  { name: "Groww", slug: "groww", type: "greenhouse" },
  // Lever public endpoints (CORS open)
  { name: "Freshworks", slug: "freshworks", type: "lever" },
  { name: "Razorpay", slug: "razorpay-1", type: "lever" },
  { name: "Chargebee", slug: "chargebee-inc", type: "lever" },
  // Ashby public endpoints
  { name: "Linear", slug: "linear", type: "ashby" },
  { name: "Notion", slug: "notion", type: "ashby" },
  { name: "Ramp", slug: "ramp", type: "ashby" },
];

/**
 * Normalizes greenhouse job into standard GoJobWise Job format
 */
function normalizeGreenhouseJob(item: any, companyName: string): Job | null {
  if (!item.absolute_url || !item.title) return null;
  return {
    id: `gh_${item.id || Math.random().toString(36).substring(7)}`,
    title: item.title,
    company: companyName,
    location: item.location?.name || "Remote / Global",
    applyLink: item.absolute_url,
    description: (item.content || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim(),
    postedOn: item.updated_at ? new Date(item.updated_at).toLocaleDateString() : "Recent",
    type: "Full-time",
    category: "tech",
    salary: null,
  };
}

/**
 * Normalizes lever posting into standard GoJobWise Job format
 */
function normalizeLeverJob(item: any, companyName: string): Job | null {
  if (!item.hostedUrl || !item.text) return null;
  return {
    id: `lv_${item.id || Math.random().toString(36).substring(7)}`,
    title: item.text,
    company: companyName,
    location: item.categories?.location || "Remote / Global",
    applyLink: item.hostedUrl,
    description: (item.descriptionPlain || item.description || "").replace(/<[^>]*>/g, " ").trim(),
    postedOn: item.createdAt ? new Date(item.createdAt).toLocaleDateString() : "Recent",
    type: item.categories?.commitment || "Full-time",
    category: "tech",
    salary: null,
  };
}

/**
 * Normalizes ashby posting into standard GoJobWise Job format
 */
function normalizeAshbyJob(item: any, companyName: string): Job | null {
  if (!item.jobUrl || !item.title) return null;
  return {
    id: `ab_${item.id || Math.random().toString(36).substring(7)}`,
    title: item.title,
    company: companyName,
    location: item.location || "Remote",
    applyLink: item.jobUrl,
    description: (item.descriptionHtml || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim(),
    postedOn: item.publishedAt ? new Date(item.publishedAt).toLocaleDateString() : "Recent",
    type: item.employmentType || "Full-time",
    category: "tech",
    salary: null,
  };
}

/**
 * Queries a single live external company feed safely without throwing.
 */
async function fetchCompanyFeed(source: LiveCompanySource): Promise<Job[]> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 6000);

  try {
    if (source.type === "greenhouse") {
      const url = `https://boards-api.greenhouse.io/v1/boards/${source.slug}/jobs?content=true`;
      const res = await fetch(url, { signal: controller.signal });
      if (!res.ok) return [];
      const data = await res.json();
      const list = Array.isArray(data.jobs) ? data.jobs : [];
      return list.map((j: any) => normalizeGreenhouseJob(j, source.name)).filter(Boolean) as Job[];
    }

    if (source.type === "lever") {
      const url = `https://api.lever.co/v0/postings/${source.slug}?mode=json`;
      const res = await fetch(url, { signal: controller.signal });
      if (!res.ok) return [];
      const data = await res.json();
      const list = Array.isArray(data) ? data : [];
      return list.map((j: any) => normalizeLeverJob(j, source.name)).filter(Boolean) as Job[];
    }

    if (source.type === "ashby") {
      const url = `https://api.ashbyhq.com/posting-api/job-board/${source.slug}`;
      const res = await fetch(url, { signal: controller.signal });
      if (!res.ok) return [];
      const data = await res.json();
      const list = Array.isArray(data.jobs) ? data.jobs : [];
      return list.map((j: any) => normalizeAshbyJob(j, source.name)).filter(Boolean) as Job[];
    }

    return [];
  } catch (err) {
    return []; // Return empty on network / CORS failure without crashing
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Combined Multi-Source Discovery Engine.
 * 1. Pulls personalized + latest listings from GoJobWise TiDB Database (2,400+ jobs)
 * 2. Simultaneously queries live public external feeds (Greenhouse, Lever, Ashby)
 * 3. Normalizes, deduplicates by applyLink, and returns unified list
 */
export async function discoverJobsFromAllSources(
  preferences: AgentSearchPreferences | null,
  onProgress?: (msg: string) => void
): Promise<Job[]> {
  onProgress?.("1/3 Querying GoJobWise database tailored to your profile...");

  const allJobs: Job[] = [];
  const seenApplyLinks = new Set<string>();

  const addUniqueJobs = (list: Job[]) => {
    let added = 0;
    list.forEach((j) => {
      if (j.applyLink && !seenApplyLinks.has(j.applyLink)) {
        seenApplyLinks.add(j.applyLink);
        allJobs.push(j);
        added++;
      }
    });
    return added;
  };

  // 1. Fetch from GoJobWise Database: tailored queries for desired titles, entry-level roles when fresher, + recent pool
  try {
    const dbRequests: Promise<Response>[] = [
      fetch(`${API_BASE_URL}/jobs?pageSize=100`),
    ];

    if ((preferences?.maxExperience ?? 5) <= 2) {
      dbRequests.push(fetch(`${API_BASE_URL}/jobs?category=fresher&pageSize=60`));
      dbRequests.push(fetch(`${API_BASE_URL}/jobs?category=internship&pageSize=40`));
    }

    const primaryTitles = (preferences?.desiredTitles || []).slice(0, 2);
    for (const title of primaryTitles) {
      const q = encodeURIComponent(title.trim());
      if (q) {
        dbRequests.push(fetch(`${API_BASE_URL}/jobs?search=${q}&pageSize=60`));
      }
    }

    const dbResponses = await Promise.allSettled(dbRequests);
    for (const res of dbResponses) {
      if (res.status === "fulfilled" && res.value.ok) {
        const data = await res.value.json().catch(() => null);
        const dbJobs: Job[] = Array.isArray(data?.jobs) ? data.jobs : Array.isArray(data) ? data : [];
        addUniqueJobs(dbJobs);
      }
    }
  } catch (e) {
    console.warn("Could not query GoJobWise DB, relying on live feeds", e);
  }

  // 2. Fetch from Live External Company Career Feeds in Parallel
  onProgress?.("2/3 Connecting to live public career feeds (Greenhouse, Lever, Ashby)...");

  const feedPromises = PUBLIC_COMPANY_FEEDS.map((feed) => fetchCompanyFeed(feed));
  const feedResults = await Promise.allSettled(feedPromises);

  let externalCount = 0;
  feedResults.forEach((res) => {
    if (res.status === "fulfilled" && Array.isArray(res.value)) {
      externalCount += addUniqueJobs(res.value);
    }
  });

  onProgress?.(`3/3 Found ${allJobs.length} opportunities (${externalCount} fresh live postings). Evaluating matches...`);

  return allJobs;
}
