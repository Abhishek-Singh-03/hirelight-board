package com.hirelight.api;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Handles Bring-Your-Own-Key (BYOK) interactions for Groq, Google Gemini, and OpenAI.
 * Keys are passed per-request or retrieved from user session/database.
 */
public class AiProviderService {

    private static final Logger LOG = LoggerFactory.getLogger(AiProviderService.class);
    private final HttpClient http;
    private final ObjectMapper mapper;

    public AiProviderService() {
        this.http = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(12))
                .build();
        this.mapper = new ObjectMapper();
    }

    /**
     * Validates if a user's API key is functional by calling a cheap test endpoint.
     */
    public boolean testConnection(String provider, String apiKey) {
        if (provider == null || apiKey == null || apiKey.trim().isEmpty()) {
            return false;
        }
        String p = provider.trim().toLowerCase();
        try {
            switch (p) {
                case "groq":
                    return testGroqKey(apiKey.trim());
                case "gemini":
                    return testGeminiKey(apiKey.trim());
                case "openai":
                    return testOpenAiKey(apiKey.trim());
                default:
                    return false;
            }
        } catch (Exception e) {
            LOG.warn("Failed connection test for provider {}: {}", provider, e.getMessage());
            return false;
        }
    }

    private boolean testGroqKey(String apiKey) throws Exception {
        HttpRequest req = HttpRequest.newBuilder()
                .uri(URI.create("https://api.groq.com/openai/v1/models"))
                .header("Authorization", "Bearer " + apiKey)
                .header("Content-Type", "application/json")
                .timeout(Duration.ofSeconds(10))
                .GET()
                .build();
        HttpResponse<String> resp = http.send(req, HttpResponse.BodyHandlers.ofString());
        return resp.statusCode() == 200;
    }

    private boolean testGeminiKey(String apiKey) throws Exception {
        String url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=" + apiKey;
        String payload = mapper.writeValueAsString(Map.of(
            "contents", List.of(Map.of("parts", List.of(Map.of("text", "hi"))))
        ));
        HttpRequest req = HttpRequest.newBuilder()
                .uri(URI.create(url))
                .header("Content-Type", "application/json")
                .timeout(Duration.ofSeconds(10))
                .POST(HttpRequest.BodyPublishers.ofString(payload))
                .build();
        HttpResponse<String> resp = http.send(req, HttpResponse.BodyHandlers.ofString());
        return resp.statusCode() == 200;
    }

    private boolean testOpenAiKey(String apiKey) throws Exception {
        String payload = mapper.writeValueAsString(Map.of(
            "model", "gpt-4o-mini",
            "messages", List.of(Map.of("role", "user", "content", "hi")),
            "max_tokens", 2
        ));
        HttpRequest req = HttpRequest.newBuilder()
                .uri(URI.create("https://api.openai.com/v1/chat/completions"))
                .header("Authorization", "Bearer " + apiKey)
                .header("Content-Type", "application/json")
                .timeout(Duration.ofSeconds(10))
                .POST(HttpRequest.BodyPublishers.ofString(payload))
                .build();
        HttpResponse<String> resp = http.send(req, HttpResponse.BodyHandlers.ofString());
        return resp.statusCode() == 200;
    }

    /**
     * Evaluates a job against a candidate profile using BYOK LLM reasoning.
     */
    public JobMatchEvaluation evaluateMatch(String provider, String apiKey, CandidateProfile profile, Job job) {
        JobMatchEvaluation eval = new JobMatchEvaluation();
        eval.setJobId(Integer.parseInt(job.getId()));
        eval.setTier("AI_BYOK");

        String prompt = buildEvaluationPrompt(profile, job);

        try {
            String rawJsonResult = callLlm(provider, apiKey, prompt);
            JsonNode root = mapper.readTree(rawJsonResult);

            eval.setMatchScore(root.path("matchScore").asInt(75));
            eval.setWhyMatched(mapper.writeValueAsString(root.path("whyMatched")));
            eval.setSkillsMatched(mapper.writeValueAsString(root.path("skillsMatched")));
            eval.setSkillsGap(mapper.writeValueAsString(root.path("skillsGap")));
            eval.setInterviewPrepTips(mapper.writeValueAsString(root.path("interviewPrepTips")));
            return eval;
        } catch (Exception e) {
            LOG.warn("LLM evaluation failed, falling back to rule matching: {}", e.getMessage());
            return fallbackRuleEvaluation(profile, job);
        }
    }

    private String buildEvaluationPrompt(CandidateProfile profile, Job job) {
        return "You are an objective hiring manager and technical recruiter evaluating a candidate for a role.\n" +
                "Evaluate the candidate strictly based on provided facts without inventing skills or fabricating salary.\n\n" +
                "Candidate Headline: " + (profile.getHeadline() != null ? profile.getHeadline() : "Not specified") + "\n" +
                "Candidate Experience (Years): " + profile.getExperienceYears() + "\n" +
                "Candidate Skills: " + (profile.getSkills() != null ? profile.getSkills() : "[]") + "\n" +
                "Candidate Resume Excerpt: " + (profile.getResumeText() != null ? profile.getResumeText().substring(0, Math.min(profile.getResumeText().length(), 1500)) : "") + "\n\n" +
                "Job Title: " + job.getTitle() + "\n" +
                "Company: " + job.getCompany() + "\n" +
                "Job Location: " + job.getLocation() + "\n" +
                "Job Description: " + (job.getDescription() != null ? job.getDescription().substring(0, Math.min(job.getDescription().length(), 1500)) : "") + "\n\n" +
                "Respond ONLY with a valid JSON object matching this schema:\n" +
                "{\n" +
                "  \"matchScore\": (integer 0-100),\n" +
                "  \"whyMatched\": [\"3-4 bullet points explaining reasons\"],\n" +
                "  \"skillsMatched\": [\"Skills the candidate already possesses for this role\"],\n" +
                "  \"skillsGap\": [\"Skills mentioned in job description that candidate should improve\"],\n" +
                "  \"interviewPrepTips\": [\"2-3 high-impact interview preparation recommendations\"]\n" +
                "}";
    }

    private String callLlm(String provider, String apiKey, String prompt) throws Exception {
        String p = provider.trim().toLowerCase();
        if ("groq".equals(p)) {
            String payload = mapper.writeValueAsString(Map.of(
                "model", "llama-3.3-70b-versatile",
                "messages", List.of(
                    Map.of("role", "system", "content", "Return only valid JSON. No markdown backticks."),
                    Map.of("role", "user", "content", prompt)
                ),
                "temperature", 0.2,
                "response_format", Map.of("type", "json_object")
            ));
            HttpRequest req = HttpRequest.newBuilder()
                    .uri(URI.create("https://api.groq.com/openai/v1/chat/completions"))
                    .header("Authorization", "Bearer " + apiKey)
                    .header("Content-Type", "application/json")
                    .timeout(Duration.ofSeconds(20))
                    .POST(HttpRequest.BodyPublishers.ofString(payload))
                    .build();
            HttpResponse<String> resp = http.send(req, HttpResponse.BodyHandlers.ofString());
            JsonNode res = mapper.readTree(resp.body());
            return res.path("choices").get(0).path("message").path("content").asText();
        } else if ("openai".equals(p)) {
            String payload = mapper.writeValueAsString(Map.of(
                "model", "gpt-4o-mini",
                "messages", List.of(
                    Map.of("role", "system", "content", "Return only valid JSON. No markdown backticks."),
                    Map.of("role", "user", "content", prompt)
                ),
                "temperature", 0.2,
                "response_format", Map.of("type", "json_object")
            ));
            HttpRequest req = HttpRequest.newBuilder()
                    .uri(URI.create("https://api.openai.com/v1/chat/completions"))
                    .header("Authorization", "Bearer " + apiKey)
                    .header("Content-Type", "application/json")
                    .timeout(Duration.ofSeconds(20))
                    .POST(HttpRequest.BodyPublishers.ofString(payload))
                    .build();
            HttpResponse<String> resp = http.send(req, HttpResponse.BodyHandlers.ofString());
            JsonNode res = mapper.readTree(resp.body());
            return res.path("choices").get(0).path("message").path("content").asText();
        } else {
            // Google Gemini
            String url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=" + apiKey;
            String payload = mapper.writeValueAsString(Map.of(
                "contents", List.of(Map.of("parts", List.of(Map.of("text", prompt + "\nRespond with raw JSON only without markdown code fences.")))),
                "generationConfig", Map.of("responseMimeType", "application/json")
            ));
            HttpRequest req = HttpRequest.newBuilder()
                    .uri(URI.create(url))
                    .header("Content-Type", "application/json")
                    .timeout(Duration.ofSeconds(20))
                    .POST(HttpRequest.BodyPublishers.ofString(payload))
                    .build();
            HttpResponse<String> resp = http.send(req, HttpResponse.BodyHandlers.ofString());
            JsonNode res = mapper.readTree(resp.body());
            return res.path("candidates").get(0).path("content").path("parts").get(0).path("text").asText();
        }
    }

    /**
     * Fast deterministic heuristic matching when AI key is missing or fails.
     */
    public JobMatchEvaluation fallbackRuleEvaluation(CandidateProfile profile, Job job) {
        JobMatchEvaluation eval = new JobMatchEvaluation();
        eval.setJobId(Integer.parseInt(job.getId()));
        eval.setTier("RULE");

        String jobText = ((job.getTitle() != null ? job.getTitle() : "") + " " +
                          (job.getDescription() != null ? job.getDescription() : "")).toLowerCase();

        List<String> userSkills = List.of();
        try {
            if (profile.getSkills() != null && !profile.getSkills().isEmpty()) {
                userSkills = mapper.readValue(profile.getSkills(), List.class);
            }
        } catch (Exception ignored) {}

        List<String> matched = new java.util.ArrayList<>();
        List<String> gaps = new java.util.ArrayList<>();

        for (String skill : userSkills) {
            if (jobText.contains(skill.toLowerCase())) {
                matched.add(skill);
            } else {
                gaps.add(skill);
            }
        }

        int score = 50;
        if (!userSkills.isEmpty()) {
            double ratio = (double) matched.size() / userSkills.size();
            score = (int) Math.round(40 + (ratio * 55));
        }
        if (score > 98) score = 98;
        if (score < 40) score = 45;

        eval.setMatchScore(score);

        try {
            List<String> reasons = List.of(
                matched.size() + " of your verified skills align with this job posting",
                "Matches criteria for " + (job.getLocation() != null ? job.getLocation() : "target location"),
                "Employment role matches " + (job.getType() != null ? job.getType() : "desired job type")
            );
            eval.setWhyMatched(mapper.writeValueAsString(reasons));
            eval.setSkillsMatched(mapper.writeValueAsString(matched));
            eval.setSkillsGap(mapper.writeValueAsString(gaps.subList(0, Math.min(gaps.size(), 4))));
            eval.setInterviewPrepTips(mapper.writeValueAsString(List.of(
                "Review core concepts related to " + job.getTitle(),
                "Prepare 2-3 STAR stories highlighting hands-on experience with: " + String.join(", ", matched.subList(0, Math.min(matched.size(), 3)))
            )));
        } catch (Exception ignored) {}

        return eval;
    }
}
