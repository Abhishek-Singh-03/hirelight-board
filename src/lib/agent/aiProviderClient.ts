import { Job } from "@/components/JobCard";
import { CandidateProfile, AgentSearchPreferences, JobMatchEvaluation, UserAiConfiguration, AiProvider } from "./types";
import { evaluateRuleMatch, isOverSeniorForCandidate } from "./ruleMatcher";

/**
 * Client-Side BYOK AI Evaluator.
 * Users can safely execute evaluations using their personal API keys:
 * - Groq (Llama 3.3)
 * - Google Gemini (Gemini 1.5 Flash / Pro)
 * - OpenAI (GPT-4o, GPT-4o-mini)
 * - Anthropic Claude (Claude 3.5 Sonnet / Haiku)
 * - DeepSeek (DeepSeek V3 / R1)
 * - Custom / OpenRouter / Ollama endpoints
 */
export async function testAiKeyConnection(
  provider: AiProvider,
  apiKey: string,
  customBaseUrl?: string
): Promise<{ valid: boolean; message: string; selectedModel?: string }> {
  const cleanKey = apiKey.trim();
  if (!cleanKey) return { valid: false, message: "API key cannot be empty." };

  try {
    if (provider === "groq") {
      const res = await fetch("https://api.groq.com/openai/v1/models", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${cleanKey}`,
          "Content-Type": "application/json",
        },
      });
      if (res.ok) {
        const data = await res.json().catch(() => ({}));
        const modelsList: string[] = Array.isArray(data?.data) ? data.data.map((m: any) => m.id) : [];
        const preferred = [
          "llama-3.3-70b-versatile",
          "llama-3.1-70b-versatile",
          "llama3-70b-8192",
          "llama3-8b-8192",
          "gemma2-9b-it",
          "mixtral-8x7b-32768",
        ];
        const selectedModel = preferred.find((p) => modelsList.includes(p)) || modelsList[0] || "llama3-8b-8192";
        return {
          valid: true,
          message: `Groq key verified successfully! (${selectedModel} ready)`,
          selectedModel,
        };
      }
      const err = await res.json().catch(() => ({}));
      return { valid: false, message: err?.error?.message || `Groq error (HTTP ${res.status})` };
    }

    if (provider === "openai") {
      const res = await fetch("https://api.openai.com/v1/models", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${cleanKey}`,
          "Content-Type": "application/json",
        },
      });
      if (res.ok) return { valid: true, message: "OpenAI key verified successfully! (GPT-4o-mini ready)" };
      const err = await res.json().catch(() => ({}));
      return { valid: false, message: err?.error?.message || `OpenAI error (HTTP ${res.status})` };
    }

    if (provider === "gemini") {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models?key=${cleanKey}`,
        { method: "GET" }
      );
      if (res.ok) return { valid: true, message: "Google Gemini key verified successfully! (Gemini Flash ready)" };
      const err = await res.json().catch(() => ({}));
      return { valid: false, message: err?.error?.message || `Gemini error (HTTP ${res.status})` };
    }

    if (provider === "claude") {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "x-api-key": cleanKey,
          "anthropic-version": "2023-06-01",
          "anthropic-dangerous-direct-browser-access": "true",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "claude-3-5-haiku-20241022",
          max_tokens: 1,
          messages: [{ role: "user", content: "hi" }],
        }),
      });
      if (res.ok) return { valid: true, message: "Anthropic Claude key verified! (Claude 3.5 Haiku/Sonnet ready)" };
      const err = await res.json().catch(() => ({}));
      return { valid: false, message: err?.error?.message || `Claude error (HTTP ${res.status})` };
    }

    if (provider === "deepseek") {
      const res = await fetch("https://api.deepseek.com/models", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${cleanKey}`,
          "Content-Type": "application/json",
        },
      });
      if (res.ok) return { valid: true, message: "DeepSeek key verified successfully! (DeepSeek V3/R1 ready)" };
      const err = await res.json().catch(() => ({}));
      return { valid: false, message: err?.error?.message || `DeepSeek error (HTTP ${res.status})` };
    }

    if (provider === "custom") {
      const baseUrl = (customBaseUrl || "https://openrouter.ai/api/v1").replace(/\/+$/, "");
      const res = await fetch(`${baseUrl}/models`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${cleanKey}`,
          "Content-Type": "application/json",
        },
      });
      if (res.ok) return { valid: true, message: `Custom endpoint verified successfully! (${baseUrl})` };
      const err = await res.json().catch(() => ({}));
      return { valid: false, message: err?.error?.message || `Custom endpoint error (HTTP ${res.status})` };
    }

    return { valid: false, message: "Unsupported provider." };
  } catch (err: any) {
    return { valid: false, message: `Network test failed: ${err.message || String(err)}` };
  }
}

/**
 * Runs a deep LLM match evaluation for a single job against candidate profile.
 */
export async function evaluateJobWithBYOK(
  profile: CandidateProfile,
  preferences: AgentSearchPreferences | null,
  job: Job,
  aiConfig: UserAiConfiguration
): Promise<JobMatchEvaluation> {
  if (!aiConfig.apiKey || !aiConfig.isValid) {
    return evaluateRuleMatch(profile, preferences, job);
  }

  const prompt = `You are a senior tech recruiter and hiring manager. Evaluate this candidate for this job posting objectively.
Never invent candidate skills. Never fabricate salary data.
Important seniority rule: Candidate has ${profile.experienceYears} years of experience. If candidate has <= 1 year of experience and the job title/requirements ask for Senior, Lead, Staff, Principal, Manager, Architect, or 3+ years of experience, score matchScore <= 25 and state the experience level gap clearly.

Candidate Profile:
- Headline: ${profile.headline || "Software Engineer"}
- Experience: ${profile.experienceYears} years
- Verified Skills: ${profile.skills.join(", ") || "General software skills"}
- Current Company: ${profile.currentCompany || "Not specified"}
- Education: ${profile.education || "Not specified"}
- Resume Context: ${(profile.resumeText || "").slice(0, 1000)}

Job Opportunity:
- Title: ${job.title}
- Company: ${job.company}
- Location: ${job.location}
- Description Excerpt: ${(job.description || "").slice(0, 1500)}

Respond strictly in valid JSON format:
{
  "matchScore": number (0-100),
  "whyMatched": ["3 concise specific bullet points explaining why this job fits the candidate"],
  "skillsMatched": ["skills the candidate clearly has that the job requires"],
  "skillsGap": ["skills in the job description the candidate may need to learn or improve"],
  "interviewPrepTips": ["2 actionable interview preparation tips specific to this company and role"]
}`;

  try {
    let rawText = "";

    if (aiConfig.provider === "groq") {
      const candidateModels = [
        aiConfig.model,
        "llama-3.3-70b-versatile",
        "llama-3.1-70b-versatile",
        "llama3-70b-8192",
        "llama3-8b-8192",
        "mixtral-8x7b-32768",
      ].filter(Boolean) as string[];

      let lastError = "";
      for (const model of candidateModels) {
        try {
          const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
            method: "POST",
            headers: {
              Authorization: `Bearer ${aiConfig.apiKey.trim()}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              model,
              messages: [
                { role: "system", content: "You are an AI job matcher. Output JSON only." },
                { role: "user", content: prompt },
              ],
              response_format: { type: "json_object" },
              temperature: 0.2,
            }),
          });
          if (res.ok) {
            const data = await res.json();
            rawText = data?.choices?.[0]?.message?.content || "";
            if (rawText) break;
          } else {
            const err = await res.json().catch(() => ({}));
            lastError = err?.error?.message || `HTTP ${res.status}`;
          }
        } catch (e: any) {
          lastError = e.message;
        }
      }
      if (!rawText) throw new Error(`Groq failed: ${lastError}`);
    } else if (aiConfig.provider === "openai") {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${aiConfig.apiKey.trim()}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: aiConfig.model || "gpt-4o-mini",
          messages: [
            { role: "system", content: "You are an AI job matcher. Output JSON only." },
            { role: "user", content: prompt },
          ],
          response_format: { type: "json_object" },
          temperature: 0.2,
        }),
      });
      if (!res.ok) throw new Error(`OpenAI HTTP ${res.status}`);
      const data = await res.json();
      rawText = data?.choices?.[0]?.message?.content || "";
    } else if (aiConfig.provider === "gemini") {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${aiConfig.apiKey.trim()}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: `${prompt}\nOutput raw JSON without markdown code fences.` }] }],
            generationConfig: { responseMimeType: "application/json" },
          }),
        }
      );
      if (!res.ok) throw new Error(`Gemini HTTP ${res.status}`);
      const data = await res.json();
      rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
    } else if (aiConfig.provider === "claude") {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "x-api-key": aiConfig.apiKey.trim(),
          "anthropic-version": "2023-06-01",
          "anthropic-dangerous-direct-browser-access": "true",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: aiConfig.model || "claude-3-5-haiku-20241022",
          max_tokens: 1000,
          system: "You are an AI job evaluation engine. You must output raw JSON only.",
          messages: [{ role: "user", content: prompt }],
        }),
      });
      if (!res.ok) throw new Error(`Claude HTTP ${res.status}`);
      const data = await res.json();
      rawText = data?.content?.[0]?.text || "";
    } else if (aiConfig.provider === "deepseek") {
      const res = await fetch("https://api.deepseek.com/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${aiConfig.apiKey.trim()}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "deepseek-chat",
          messages: [
            { role: "system", content: "You are an AI job matcher. Output JSON only." },
            { role: "user", content: prompt },
          ],
          response_format: { type: "json_object" },
          temperature: 0.2,
        }),
      });
      if (!res.ok) throw new Error(`DeepSeek HTTP ${res.status}`);
      const data = await res.json();
      rawText = data?.choices?.[0]?.message?.content || "";
    } else if (aiConfig.provider === "custom") {
      const baseUrl = (aiConfig.customBaseUrl || "https://openrouter.ai/api/v1").replace(/\/+$/, "");
      const res = await fetch(`${baseUrl}/chat/completions`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${aiConfig.apiKey.trim()}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: aiConfig.model || "mistralai/mistral-7b-instruct",
          messages: [
            { role: "system", content: "You are an AI job matcher. Output JSON only." },
            { role: "user", content: prompt },
          ],
          temperature: 0.2,
        }),
      });
      if (!res.ok) throw new Error(`Custom endpoint HTTP ${res.status}`);
      const data = await res.json();
      rawText = data?.choices?.[0]?.message?.content || "";
    }

    // Parse output JSON safely
    const cleanJson = rawText.replace(/```json/g, "").replace(/```/g, "").trim();
    const parsed = JSON.parse(cleanJson);
    let score = typeof parsed.matchScore === "number" ? Math.min(100, Math.max(10, parsed.matchScore)) : 80;
    if (isOverSeniorForCandidate(job, profile.experienceYears ?? 0, preferences?.maxExperience)) {
      score = Math.min(score, 24);
    }

    return {
      jobId: job.id,
      matchScore: score,
      whyMatched: Array.isArray(parsed.whyMatched) ? parsed.whyMatched : ["Strong skill overlap with requirements"],
      skillsMatched: Array.isArray(parsed.skillsMatched) ? parsed.skillsMatched : profile.skills.slice(0, 5),
      skillsGap: Array.isArray(parsed.skillsGap) ? parsed.skillsGap : [],
      interviewPrepTips: Array.isArray(parsed.interviewPrepTips) ? parsed.interviewPrepTips : [
        "Review key technical concepts for this role",
      ],
      tier: "AI_BYOK",
      createdAt: new Date().toISOString(),
    };
  } catch (err) {
    console.warn("BYOK evaluation failed, falling back to rule matching:", err);
    return evaluateRuleMatch(profile, preferences, job);
  }
}
