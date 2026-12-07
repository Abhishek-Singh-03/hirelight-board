import * as pdfjsLib from "pdfjs-dist";
import pdfWorkerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import JSZip from "jszip";
import { AgentSearchPreferences, CandidateProfile } from "./types";

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

export const KNOWN_SKILLS: string[] = [
  // Frontend & Web
  "React", "Next.js", "Vue.js", "Angular", "Svelte", "TypeScript", "JavaScript",
  "HTML5", "CSS3", "Tailwind CSS", "Redux", "GraphQL", "Webpack", "Vite",
  // Backend & Languages
  "Node.js", "Express", "NestJS", "Python", "Django", "Flask", "FastAPI",
  "Java", "Spring Boot", "Spring", "Hibernate", "Go", "Golang", "Rust",
  "C++", "C#", ".NET", "ASP.NET", "PHP", "Laravel", "Ruby", "Ruby on Rails",
  "Scala", "Kotlin", "Swift",
  // Mobile
  "React Native", "Flutter", "Android", "iOS", "Jetpack Compose", "SwiftUI",
  // Databases & Messaging
  "SQL", "PostgreSQL", "MySQL", "MongoDB", "Redis", "Elasticsearch",
  "DynamoDB", "Cassandra", "Oracle", "SQLite", "Firebase", "Supabase", "Kafka", "RabbitMQ",
  // Cloud, DevOps & Infra
  "AWS", "Google Cloud", "GCP", "Azure", "Docker", "Kubernetes", "Terraform",
  "Ansible", "Jenkins", "GitHub Actions", "CI/CD", "Linux", "Nginx", "Microservices",
  "REST APIs", "gRPC", "System Design", "Serverless", "Prometheus", "Grafana",
  // Data, AI & ML
  "Machine Learning", "Deep Learning", "LLMs", "Generative AI", "RAG", "LangChain",
  "Prompt Engineering", "PyTorch", "TensorFlow", "Scikit-learn", "NLP", "Computer Vision",
  "Pandas", "NumPy", "Spark", "PySpark", "Hadoop", "Snowflake", "dbt", "Airflow",
  "Tableau", "Power BI", "Data Analysis", "ETL", "Looker",
  // QA & Testing
  "Playwright", "Selenium", "Cypress", "Jest", "JUnit", "Test Automation", "QA",
  // Product & Design
  "Figma", "UI/UX", "Product Management", "Agile", "Scrum", "Jira", "Git",
  // Security & Enterprise
  "Cybersecurity", "OAuth", "JWT", "Salesforce", "SAP", "Solidity", "Web3",
];

// Skills whose names require careful matching (symbols like C++, C#, .NET or very short words)
const SPECIAL_SKILL_PATTERNS: Record<string, RegExp> = {
  "C++": /(?:^|[\s,;/|(])C\+\+(?:$|[\s,;/)])/i,
  "C#": /(?:^|[\s,;/|(])C#(?:$|[\s,;/)])/i,
  ".NET": /(?:^|[\s,;/|(])\.NET(?:$|[\s,;/)])/i,
  "Go": /\b(?:Golang|Go\s+programming|Go\s+developer|Go\s+backend)\b|(?:\bGo\b(?=\s*[,/|&]))/i,
  "QA": /\b(?:QA|Quality Assurance)\b/i,
  "UI/UX": /\b(?:UI\/UX|UX\/UI|User Experience|User Interface)\b/i,
  "REST APIs": /\b(?:REST(?:ful)?\s*APIs?|REST)\b/i,
  "CI/CD": /\b(?:CI\/CD|CI\s*\/\s*CD|Continuous Integration)\b/i,
  "Node.js": /\bNode(?:\.js|js)?\b/i,
  "Next.js": /\bNext(?:\.js|js)\b/i,
  "Vue.js": /\bVue(?:\.js|js)?\b/i,
  "Tailwind CSS": /\bTailwind(?:\s*CSS)?\b/i,
  "Google Cloud": /\b(?:Google Cloud|GCP)\b/i,
  "LLMs": /\b(?:LLMs?|Large Language Models?)\b/i,
};

interface RolePattern {
  title: string;
  patterns: RegExp[];
  relatedTitles: string[];
}

const ROLE_TAXONOMY: RolePattern[] = [
  {
    title: "Machine Learning Engineer",
    patterns: [/\bmachine learning engineer\b/i, /\bml engineer\b/i, /\bai\/ml engineer\b/i],
    relatedTitles: ["Machine Learning Engineer", "AI Engineer", "Data Scientist"],
  },
  {
    title: "AI Engineer",
    patterns: [/\bai engineer\b/i, /\bgenerative ai\b/i, /\bllm engineer\b/i],
    relatedTitles: ["AI Engineer", "Machine Learning Engineer", "Software Engineer"],
  },
  {
    title: "Data Scientist",
    patterns: [/\bdata scientist\b/i],
    relatedTitles: ["Data Scientist", "Machine Learning Engineer", "Data Analyst"],
  },
  {
    title: "Data Engineer",
    patterns: [/\bdata engineer\b/i, /\betl developer\b/i, /\bbig data engineer\b/i],
    relatedTitles: ["Data Engineer", "Analytics Engineer", "Backend Engineer"],
  },
  {
    title: "Data Analyst",
    patterns: [/\bdata analyst\b/i, /\bbusiness intelligence\b/i, /\bbi analyst\b/i],
    relatedTitles: ["Data Analyst", "Business Analyst", "Analytics Engineer"],
  },
  {
    title: "DevOps Engineer",
    patterns: [/\bdevops engineer\b/i, /\bsite reliability engineer\b/i, /\bsre\b/i, /\bplatform engineer\b/i, /\bcloud engineer\b/i],
    relatedTitles: ["DevOps Engineer", "Site Reliability Engineer", "Cloud Engineer"],
  },
  {
    title: "Full Stack Engineer",
    patterns: [/\bfull[\s-]?stack\s*(?:engineer|developer)\b/i],
    relatedTitles: ["Full Stack Engineer", "Software Engineer", "Frontend Engineer"],
  },
  {
    title: "Frontend Engineer",
    patterns: [/\bfront[\s-]?end\s*(?:engineer|developer)\b/i, /\breact\s*(?:engineer|developer)\b/i, /\bui engineer\b/i],
    relatedTitles: ["Frontend Engineer", "React Developer", "Full Stack Engineer"],
  },
  {
    title: "Backend Engineer",
    patterns: [/\bback[\s-]?end\s*(?:engineer|developer)\b/i, /\bjava developer\b/i, /\bpython developer\b/i, /\bnode(?:\.js)? developer\b/i, /\bgo developer\b/i],
    relatedTitles: ["Backend Engineer", "Software Engineer", "API Engineer"],
  },
  {
    title: "Mobile Engineer",
    patterns: [/\bmobile\s*(?:engineer|developer)\b/i, /\bandroid\s*(?:engineer|developer)\b/i, /\bios\s*(?:engineer|developer)\b/i, /\bflutter developer\b/i, /\breact native developer\b/i],
    relatedTitles: ["Mobile Engineer", "Android Developer", "iOS Developer"],
  },
  {
    title: "QA / SDET Engineer",
    patterns: [/\bsdet\b/i, /\bqa engineer\b/i, /\btest automation engineer\b/i, /\bquality assurance\b/i],
    relatedTitles: ["SDET", "QA Automation Engineer", "Quality Engineer"],
  },
  {
    title: "UI/UX Designer",
    patterns: [/\bui\/ux designer\b/i, /\bproduct designer\b/i, /\bux designer\b/i, /\bux researcher\b/i],
    relatedTitles: ["Product Designer", "UI/UX Designer", "UX Researcher"],
  },
  {
    title: "Product Manager",
    patterns: [/\bproduct manager\b/i, /\btechnical product manager\b/i, /\bassociate product manager\b/i],
    relatedTitles: ["Product Manager", "Technical Product Manager", "Product Owner"],
  },
  {
    title: "Cybersecurity Engineer",
    patterns: [/\bsecurity engineer\b/i, /\bcybersecurity\b/i, /\bappsec\b/i, /\binfosec\b/i],
    relatedTitles: ["Security Engineer", "Cybersecurity Analyst", "Cloud Security Engineer"],
  },
  {
    title: "Software Engineer",
    patterns: [/\bsoftware\s*(?:engineer|developer)\b/i, /\bsde\b/i, /\bprogrammer\b/i],
    relatedTitles: ["Software Engineer", "Software Developer", "Backend Engineer"],
  },
];

const KNOWN_CITIES = [
  "Remote", "Bengaluru", "Bangalore", "Mumbai", "Hyderabad", "Pune",
  "Chennai", "Delhi", "New Delhi", "Gurgaon", "Gurugram", "Noida", "Kolkata",
  "San Francisco", "New York", "Seattle", "Austin", "Boston", "Los Angeles",
  "Chicago", "London", "Berlin", "Toronto", "Vancouver", "Singapore", "Dubai",
];

/**
 * Detects raw binary file headers/streams (e.g. legacy %PDF- dumps or ZIP headers) so they never pollute UI state.
 */
export function isCorruptedBinaryText(text: string): boolean {
  if (!text) return false;
  const trimmed = text.trimStart();
  return (
    trimmed.startsWith("%PDF-") ||
    (trimmed.includes("/FlateDecode") && trimmed.includes("endobj")) ||
    (trimmed.startsWith("PK") && trimmed.includes("word/document.xml"))
  );
}

/**
 * Cleans stored resume text, stripping corrupted binary blobs if present.
 */
export function sanitizeResumeText(text: string): string {
  return isCorruptedBinaryText(text) ? "" : text;
}

/**
 * Extracts readable text lines from a PDF using pdfjs-dist, preserving visual lines.
 */
async function extractPdfText(buffer: ArrayBuffer): Promise<string> {
  const dataCopy = new Uint8Array(buffer.slice(0));
  const loadingTask = pdfjsLib.getDocument({
    data: dataCopy,
    verbosity: 0,
  });
  const pdf = await loadingTask.promise;
  const pageTexts: string[] = [];

  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
    const page = await pdf.getPage(pageNum);
    const textContent = await page.getTextContent();
    let lastY: number | null = null;
    let currentLine = "";
    const lines: string[] = [];

    for (const item of textContent.items as any[]) {
      const str: string = item.str ?? "";
      const y: number | undefined = item.transform?.[5];

      if (lastY !== null && y !== undefined && Math.abs(y - lastY) > 4) {
        if (currentLine.trim()) lines.push(currentLine.trim());
        currentLine = str;
      } else {
        if (currentLine && str && !currentLine.endsWith(" ") && !str.startsWith(" ")) {
          currentLine += " ";
        }
        currentLine += str;
      }

      if (item.hasEOL) {
        if (currentLine.trim()) lines.push(currentLine.trim());
        currentLine = "";
        lastY = null;
      } else if (y !== undefined) {
        lastY = y;
      }
    }

    if (currentLine.trim()) lines.push(currentLine.trim());
    pageTexts.push(lines.join("\n"));
  }

  return pageTexts.join("\n\n").trim();
}

/**
 * Extracts readable text from a DOCX ZIP archive (headers + document.xml).
 */
async function extractDocxText(buffer: ArrayBuffer): Promise<string> {
  const zip = await JSZip.loadAsync(buffer);
  const xmlFiles = Object.keys(zip.files)
    .filter((name) => /^word\/(header\d*|document)\.xml$/i.test(name))
    .sort((a, b) => (a.includes("header") && !b.includes("header") ? -1 : a.localeCompare(b)));

  const paragraphs: string[] = [];
  const parser = new DOMParser();

  for (const fileName of xmlFiles) {
    const xmlStr = await zip.files[fileName].async("string");
    const doc = parser.parseFromString(xmlStr, "application/xml");
    const pNodes = doc.getElementsByTagName("w:p");

    for (let i = 0; i < pNodes.length; i++) {
      const tNodes = pNodes[i].getElementsByTagName("w:t");
      let line = "";
      for (let j = 0; j < tNodes.length; j++) {
        line += tNodes[j].textContent || "";
      }
      if (line.trim()) {
        paragraphs.push(line.trim());
      }
    }
  }

  return paragraphs.join("\n").trim();
}

/**
 * Extracts plain text from an uploaded resume File (PDF, DOCX, TXT, MD, etc.).
 */
export async function extractTextFromFile(file: File): Promise<string> {
  const extension = file.name.split(".").pop()?.toLowerCase() || "";

  if (extension === "txt" || extension === "md" || extension === "rtf") {
    const raw = await file.text();
    if (extension === "rtf") {
      return raw.replace(/\\[a-z]+\d*\s?|[{}]/g, " ").replace(/\s+/g, " ").trim();
    }
    return raw.trim();
  }

  const buffer = await file.arrayBuffer();

  if (extension === "pdf" || file.type === "application/pdf") {
    try {
      const pdfText = await extractPdfText(buffer);
      if (pdfText.length > 20 && !isCorruptedBinaryText(pdfText)) {
        return pdfText;
      }
    } catch (err) {
      console.warn("pdfjs extraction failed:", err);
    }
    throw new Error(`Could not extract readable text from ${file.name}. If it is a scanned image PDF or password-protected, please paste your resume text below.`);
  }

  if (
    extension === "docx" ||
    file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  ) {
    try {
      const docxText = await extractDocxText(buffer);
      if (docxText.length > 20 && !isCorruptedBinaryText(docxText)) {
        return docxText;
      }
    } catch (err) {
      console.warn("docx extraction failed:", err);
    }
    throw new Error(`Could not extract text from ${file.name}. Please paste your resume text below.`);
  }

  // Fallback printable ASCII text extraction for legacy .doc or plain text files
  const decoder = new TextDecoder("utf-8", { fatal: false });
  const rawString = decoder.decode(buffer);
  const printableText = rawString
    .replace(/[^\x20-\x7E\t\n\r]/g, " ")
    .replace(/[ \t]+/g, " ")
    .replace(/\n\s*\n+/g, "\n")
    .trim();

  if (printableText.length > 50 && !isCorruptedBinaryText(printableText)) {
    return printableText;
  }

  throw new Error(`Could not read text from ${file.name}. Please try pasting your resume text below.`);
}

/**
 * Matches a single skill strictly within resume text.
 */
function hasSkillInText(rawText: string, skill: string): boolean {
  if (SPECIAL_SKILL_PATTERNS[skill]) {
    return SPECIAL_SKILL_PATTERNS[skill].test(rawText);
  }
  const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(`(?:^|[^a-zA-Z0-9])${escaped}(?:$|[^a-zA-Z0-9])`, "i");
  return regex.test(rawText);
}

/**
 * Estimates total years of experience from explicit statements or employment date ranges.
 */
function estimateExperienceYears(rawText: string): number {
  // 1. Explicit mention like "5+ years of experience" or "Experience: 4.5 yrs"
  const explicitMatches = [
    ...rawText.matchAll(/(\d{1,2}(?:\.\d)?)\+?\s*(?:years?|yrs?)(?:\s+of)?(?:\s+\w+){0,2}\s+experience/gi),
    ...rawText.matchAll(/experience\s*[:\-–]\s*(\d{1,2}(?:\.\d)?)\+?\s*(?:years?|yrs?)/gi),
  ];
  for (const m of explicitMatches) {
    const val = parseFloat(m[1]);
    if (!isNaN(val) && val >= 0 && val <= 40) {
      return Math.round(val);
    }
  }

  // 2. Date ranges inside Experience section (e.g. "Jan 2021 - Present", "2020 - 2023", "05/2021 – Current")
  const expSectionMatch = rawText.match(/(?:work\s+experience|experience|employment)([\s\S]*?)(?:education|projects|skills|certifications|$)/i);
  const searchArea = expSectionMatch ? expSectionMatch[1] : rawText;

  const monthMap: Record<string, number> = {
    jan: 0, january: 0, feb: 1, february: 1, mar: 2, march: 2, apr: 3, april: 3,
    may: 4, jun: 5, june: 5, jul: 6, july: 6, aug: 7, august: 7,
    sep: 8, sept: 8, september: 8, oct: 9, october: 9, nov: 10, november: 10, dec: 11, december: 11,
  };

  const now = new Date();
  const currentTotalMonths = now.getFullYear() * 12 + now.getMonth();
  const intervals: [number, number][] = [];

  const rangeRegex =
    /(?:(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t|tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\s*['’]?\s*|(\d{1,2})\s*\/\s*)?(20\d{2}|19\d{2})\s*(?:-|–|—|to)\s*(?:(present|current|now|till\s*date)|(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t|tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\s*['’]?\s*(20\d{2}|19\d{2})|(\d{1,2})\s*\/\s*(20\d{2}|19\d{2})|(20\d{2}|19\d{2}))/gi;

  for (const m of searchArea.matchAll(rangeRegex)) {
    const startMonthStr = m[1]?.toLowerCase();
    const startMonthNum = m[2] ? Math.max(0, Math.min(11, parseInt(m[2], 10) - 1)) : (startMonthStr ? monthMap[startMonthStr] ?? 0 : 0);
    const startYear = parseInt(m[3], 10);
    const startTotal = startYear * 12 + startMonthNum;

    let endTotal = currentTotalMonths;
    if (!m[4]) {
      if (m[5] && m[6]) {
        const endMonth = monthMap[m[5].toLowerCase()] ?? 6;
        endTotal = parseInt(m[6], 10) * 12 + endMonth;
      } else if (m[7] && m[8]) {
        const endMonth = Math.max(0, Math.min(11, parseInt(m[7], 10) - 1));
        endTotal = parseInt(m[8], 10) * 12 + endMonth;
      } else if (m[9]) {
        endTotal = parseInt(m[9], 10) * 12 + 11;
      }
    }

    if (endTotal >= startTotal && endTotal - startTotal <= 30 * 12) {
      intervals.push([startTotal, endTotal]);
    }
  }

  if (intervals.length > 0) {
    // Merge overlapping intervals
    intervals.sort((a, b) => a[0] - b[0]);
    const merged: [number, number][] = [intervals[0]];
    for (let i = 1; i < intervals.length; i++) {
      const last = merged[merged.length - 1];
      if (intervals[i][0] <= last[1]) {
        last[1] = Math.max(last[1], intervals[i][1]);
      } else {
        merged.push(intervals[i]);
      }
    }
    const totalMonths = merged.reduce((sum, [s, e]) => sum + Math.max(1, e - s + 1), 0);
    return Math.min(40, Math.round(totalMonths / 12));
  }

  // 3. Fresher / Intern signal
  if (/\b(?:fresher|graduate|intern(?:ship)?|student)\b/i.test(rawText)) {
    return 0;
  }

  return 1;
}

/**
 * Infers candidate headline/role based on resume title/summary first, then dominant skill cluster.
 */
function detectHeadline(rawText: string, skills: string[]): string {
  const lines = rawText.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const topAndExp = lines.slice(0, 18).join("\n");

  // Search header/top summary first, then full text
  for (const area of [topAndExp, rawText]) {
    for (const role of ROLE_TAXONOMY) {
      if (role.patterns.some((p) => p.test(area))) {
        return role.title;
      }
    }
  }

  // Infer from dominant extracted skills
  const skillSet = new Set(skills.map((s) => s.toLowerCase()));
  if (skillSet.has("pytorch") || skillSet.has("tensorflow") || skillSet.has("machine learning")) {
    return "Machine Learning Engineer";
  }
  if (skillSet.has("pandas") || skillSet.has("tableau") || skillSet.has("power bi")) {
    return "Data Analyst";
  }
  if (skillSet.has("spark") || skillSet.has("airflow") || skillSet.has("dbt")) {
    return "Data Engineer";
  }
  if (skillSet.has("kubernetes") || skillSet.has("terraform") || skillSet.has("ansible")) {
    return "DevOps Engineer";
  }
  if (skillSet.has("figma") || skillSet.has("ui/ux")) {
    return "UI/UX Designer";
  }
  if (skillSet.has("flutter") || skillSet.has("android") || skillSet.has("ios") || skillSet.has("swift")) {
    return "Mobile Engineer";
  }
  if (skillSet.has("selenium") || skillSet.has("playwright") || skillSet.has("cypress")) {
    return "QA / SDET Engineer";
  }
  if ((skillSet.has("java") || skillSet.has("spring boot") || skillSet.has("go") || skillSet.has("django")) && !skillSet.has("react")) {
    return "Backend Engineer";
  }
  if ((skillSet.has("react") || skillSet.has("angular") || skillSet.has("vue.js")) && !(skillSet.has("java") || skillSet.has("spring boot") || skillSet.has("django"))) {
    return "Frontend Engineer";
  }
  if (skillSet.has("react") && (skillSet.has("node.js") || skillSet.has("python") || skillSet.has("java"))) {
    return "Full Stack Engineer";
  }

  return "Software Engineer";
}

/**
 * Extracts most recent company if clearly structured near "Present" / "Current" or Experience header.
 */
function extractRecentCompany(rawText: string): string {
  const lines = rawText.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (/\b(?:present|current)\b/i.test(line) && line.length < 120) {
      // Check patterns like "Software Engineer at Razorpay (2022 - Present)" or "Stripe | 2022 - Present"
      const atMatch = line.match(/\b(?:at|@)\s+([A-Z][A-Za-z0-9&.\- ]{1,35}?)(?:\s*[\|,(\[]|\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec|20\d{2}))/i);
      if (atMatch?.[1]) return atMatch[1].trim();

      const pipeMatch = line.match(/^([A-Z][A-Za-z0-9&.\- ]{1,35}?)\s*[\|–\-]/);
      if (pipeMatch?.[1] && !/present|current|engineer|developer|manager|analyst/i.test(pipeMatch[1])) {
        return pipeMatch[1].trim();
      }
    }
  }
  return "";
}

/**
 * Extracts degree / education summary from resume text.
 */
function extractEducation(rawText: string): string {
  const lines = rawText.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const degreeRegex = /\b(?:Ph\.?D\.?|Master(?:'s)?|M\.?Tech|M\.?S\.?|MBA|MCA|Bachelor(?:'s)?|B\.?Tech|B\.?E\.?|B\.?S\.?|B\.?Sc\.?|BCA)\b/i;

  for (const line of lines) {
    if (degreeRegex.test(line) && line.length <= 110) {
      return line.replace(/\s*\d{4}\s*[-–]\s*(?:\d{4}|present).*/i, "").trim();
    }
  }

  const lower = rawText.toLowerCase();
  if (lower.includes("master") || lower.includes("m.tech") || lower.includes("mba")) return "Master's Degree";
  if (lower.includes("bachelor") || lower.includes("b.tech") || lower.includes("b.e.")) return "Bachelor's Degree";
  return "";
}

/**
 * Parses raw resume text into structured CandidateProfile fields without fabricating skills.
 */
export function parseResumeText(rawText: string): Partial<CandidateProfile> {
  const extractedSkills = KNOWN_SKILLS.filter((skill) => hasSkillInText(rawText, skill));
  const experienceYears = estimateExperienceYears(rawText);
  const headline = detectHeadline(rawText, extractedSkills);
  const education = extractEducation(rawText);
  const currentCompany = extractRecentCompany(rawText);

  return {
    headline,
    experienceYears,
    skills: Array.from(new Set(extractedSkills)),
    resumeText: rawText.slice(0, 8000),
    education,
    currentCompany,
    noticePeriodDays: 30,
  };
}

/**
 * Builds tailored AgentSearchPreferences directly from the uploaded resume & extracted profile.
 */
export function inferPreferencesFromResume(
  rawText: string,
  parsed: Partial<CandidateProfile>
): Partial<AgentSearchPreferences> {
  const headline = parsed.headline || "Software Engineer";
  const matchedRole = ROLE_TAXONOMY.find((r) => r.title.toLowerCase() === headline.toLowerCase());

  const desiredTitles = matchedRole
    ? [...matchedRole.relatedTitles]
    : [headline, "Software Engineer"];

  // Also add specific stack role if dominant skill stands out (e.g., Java Developer, Python Developer)
  const skillsLower = new Set((parsed.skills || []).map((s) => s.toLowerCase()));
  if (skillsLower.has("java") && !desiredTitles.some((t) => t.toLowerCase().includes("java"))) {
    desiredTitles.push("Java Developer");
  } else if (skillsLower.has("python") && headline.includes("Backend") && !desiredTitles.some((t) => t.toLowerCase().includes("python"))) {
    desiredTitles.push("Python Developer");
  }

  // Detect preferred locations from top header lines of resume
  const topLines = rawText.split(/\r?\n/).slice(0, 15).join(" ");
  const detectedLocations = KNOWN_CITIES.filter((city) => {
    const escaped = city.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp(`\\b${escaped}\\b`, "i").test(topLines);
  });

  const preferredLocations = Array.from(
    new Set(detectedLocations.length > 0 ? ["Remote", ...detectedLocations.slice(0, 3)] : ["Remote"])
  );

  const yrs = parsed.experienceYears !== undefined ? parsed.experienceYears : 1;
  const maxExp = yrs === 0 ? 1 : yrs === 1 ? 2 : yrs + 3;
  return {
    desiredTitles: Array.from(new Set(desiredTitles)).slice(0, 5),
    preferredLocations,
    minExperience: yrs <= 1 ? 0 : Math.max(0, yrs - 1),
    maxExperience: maxExp,
  };
}
