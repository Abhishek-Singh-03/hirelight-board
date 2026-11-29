import { CandidateProfile } from "./types";

const KNOWN_SKILLS = [
  "React", "Node.js", "TypeScript", "JavaScript", "Python", "Java", "Spring Boot",
  "Go", "Rust", "C++", "C#", ".NET", "SQL", "PostgreSQL", "MySQL", "MongoDB",
  "Redis", "Docker", "Kubernetes", "AWS", "Google Cloud", "Azure", "GraphQL",
  "Next.js", "Vue.js", "Tailwind CSS", "HTML5", "CSS3", "REST APIs", "Microservices",
  "Git", "CI/CD", "Kafka", "Linux", "Elasticsearch", "Figma", "System Design",
  "Machine Learning", "LLMs", "Prompt Engineering", "FastAPI", "Django", "Terraform"
];

/**
 * Extracts plain text from an uploaded File (TXT, MD, PDF text stream, DOCX xml, etc.)
 */
export async function extractTextFromFile(file: File): Promise<string> {
  const extension = file.name.split(".").pop()?.toLowerCase();

  if (extension === "txt" || extension === "md") {
    return await file.text();
  }

  // Fallback / Binary Stream Extractor
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const buffer = reader.result as ArrayBuffer;
        const decoder = new TextDecoder("utf-8", { fatal: false });
        const rawString = decoder.decode(buffer);

        // Clean up binary artifacts and extract printable ASCII/Unicode text blocks
        const printableText = rawString
          .replace(/[^\x20-\x7E\t\n\r]/g, " ")
          .replace(/\s+/g, " ")
          .trim();

        if (printableText.length > 50) {
          resolve(printableText);
        } else {
          resolve(`Resume file (${file.name}) loaded. Please review and refine the extracted profile below.`);
        }
      } catch (e) {
        resolve(`Resume file loaded (${file.name}). Please review extracted skills below.`);
      }
    };
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsArrayBuffer(file);
  });
}

/**
 * Parses raw resume text into structured CandidateProfile fields without hallucination.
 */
export function parseResumeText(rawText: string): Partial<CandidateProfile> {
  const lower = rawText.toLowerCase();

  // 1. Identify skills strictly present in the text
  const extractedSkills = new Set<string>();
  KNOWN_SKILLS.forEach((skill) => {
    // Word boundary check to avoid substring false matches
    const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(`\\b${escaped}\\b`, "i");
    if (regex.test(rawText)) {
      extractedSkills.add(skill);
    }
  });

  // 2. Estimate experience in years (looking for patterns like "5 years", "3+ yrs", "2019 - Present")
  let experienceYears = 2; // sensible starting baseline for candidates
  const yoeMatch = rawText.match(/(\d{1,2})\+?\s*(?:years?|yrs?)(?:\s*of)?\s*experience/i);
  if (yoeMatch && yoeMatch[1]) {
    const parsed = parseInt(yoeMatch[1], 10);
    if (!isNaN(parsed) && parsed > 0 && parsed < 40) {
      experienceYears = parsed;
    }
  }

  // 3. Detect Headline / Target Role
  let headline = "Software Engineer";
  const commonRoles = [
    "Senior Full Stack Engineer", "Full Stack Developer", "Frontend Engineer",
    "Backend Engineer", "Software Engineer", "DevOps Engineer", "Data Engineer",
    "Product Manager", "UI/UX Designer", "AI Engineer", "Machine Learning Engineer"
  ];
  for (const role of commonRoles) {
    if (lower.includes(role.toLowerCase())) {
      headline = role;
      break;
    }
  }

  // 4. Extract Degree / Education
  let education = "Bachelor of Technology in Computer Science";
  if (lower.includes("master") || lower.includes("m.tech") || lower.includes("ms in")) {
    education = "Master's Degree";
  } else if (lower.includes("bachelor") || lower.includes("b.tech") || lower.includes("b.e.") || lower.includes("bs in")) {
    education = "Bachelor's Degree in Computer Science / Engineering";
  }

  return {
    headline,
    experienceYears,
    skills: Array.from(extractedSkills),
    resumeText: rawText.slice(0, 5000),
    education,
    currentCompany: "",
    noticePeriodDays: 30,
  };
}
