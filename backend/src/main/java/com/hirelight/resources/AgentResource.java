package com.hirelight.resources;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.hirelight.api.*;
import com.hirelight.core.User;
import com.hirelight.db.AgentDao;
import com.hirelight.db.JobDao;
import io.dropwizard.auth.Auth;
import jakarta.annotation.security.RolesAllowed;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.util.*;

@Path("/api/agent")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class AgentResource {

    private static final Logger LOG = LoggerFactory.getLogger(AgentResource.class);
    private final AgentDao agentDao;
    private final JobDao jobDao;
    private final AiProviderService aiService;
    private final ObjectMapper mapper;

    public AgentResource(AgentDao agentDao, JobDao jobDao) {
        this.agentDao = agentDao;
        this.jobDao = jobDao;
        this.aiService = new AiProviderService();
        this.mapper = new ObjectMapper();
    }

    // ── Profile ─────────────────────────────────────────────────────────────
    @GET
    @Path("/profile")
    @RolesAllowed("CANDIDATE")
    public Response getProfile(@Auth User user) {
        Optional<CandidateProfile> profile = agentDao.getProfileByUserId(user.getId());
        return profile.map(p -> Response.ok(p).build())
                      .orElseGet(() -> Response.status(Response.Status.NOT_FOUND).entity(Map.of("message", "Profile not set")).build());
    }

    @POST
    @Path("/profile")
    @RolesAllowed("CANDIDATE")
    public Response saveProfile(@Auth User user, CandidateProfile profile) {
        profile.setUserId(user.getId());
        agentDao.upsertProfile(profile);
        return Response.ok(Map.of("message", "Profile updated successfully")).build();
    }

    // ── Search Preferences ──────────────────────────────────────────────────
    @GET
    @Path("/preferences")
    @RolesAllowed("CANDIDATE")
    public Response getPreferences(@Auth User user) {
        Optional<AgentSearchPreferences> prefs = agentDao.getPreferencesByUserId(user.getId());
        return prefs.map(p -> Response.ok(p).build())
                    .orElseGet(() -> Response.status(Response.Status.NOT_FOUND).entity(Map.of("message", "Preferences not set")).build());
    }

    @POST
    @Path("/preferences")
    @RolesAllowed("CANDIDATE")
    public Response savePreferences(@Auth User user, AgentSearchPreferences prefs) {
        prefs.setUserId(user.getId());
        agentDao.upsertPreferences(prefs);
        return Response.ok(Map.of("message", "Search preferences updated successfully")).build();
    }

    // ── BYOK AI Configuration ───────────────────────────────────────────────
    @GET
    @Path("/ai-config")
    @RolesAllowed("CANDIDATE")
    public Response getAiConfig(@Auth User user) {
        Optional<UserAiConfiguration> config = agentDao.getAiConfigByUserId(user.getId());
        return config.map(c -> Response.ok(c).build())
                     .orElseGet(() -> Response.ok(Map.of("configured", false)).build());
    }

    @POST
    @Path("/ai-config")
    @RolesAllowed("CANDIDATE")
    public Response saveAiConfig(@Auth User user, UserAiConfiguration config) {
        config.setUserId(user.getId());
        boolean isValid = aiService.testConnection(config.getProvider(), config.getApiKey());
        config.setValid(isValid);
        agentDao.upsertAiConfig(config);

        return Response.ok(Map.of(
            "configured", true,
            "provider", config.getProvider(),
            "valid", isValid,
            "message", isValid ? "AI Provider verified and connected successfully" : "Connection test failed. Please verify API key."
        )).build();
    }

    @POST
    @Path("/ai-config/test")
    public Response testKey(Map<String, String> body) {
        String provider = body.get("provider");
        String apiKey = body.get("apiKey");
        boolean valid = aiService.testConnection(provider, apiKey);
        return Response.ok(Map.of(
            "valid", valid,
            "message", valid ? "API key verified successfully!" : "Invalid API key or quota exceeded on provider."
        )).build();
    }

    @DELETE
    @Path("/ai-config")
    @RolesAllowed("CANDIDATE")
    public Response deleteAiConfig(@Auth User user) {
        agentDao.deleteAiConfig(user.getId());
        return Response.ok(Map.of("message", "API key removed safely.")).build();
    }

    // ── Discover & Matches ──────────────────────────────────────────────────
    @GET
    @Path("/matches")
    @RolesAllowed("CANDIDATE")
    public Response getMatches(@Auth User user, @QueryParam("limit") @DefaultValue("30") int limit) {
        List<JobMatchEvaluation> matches = agentDao.getTopEvaluationsForUser(user.getId(), limit);
        return Response.ok(matches).build();
    }

    @POST
    @Path("/discover")
    @RolesAllowed("CANDIDATE")
    public Response runDiscovery(@Auth User user) {
        Optional<CandidateProfile> profileOpt = agentDao.getProfileByUserId(user.getId());
        if (profileOpt.isEmpty()) {
            return Response.status(Response.Status.BAD_REQUEST)
                           .entity(Map.of("error", "Please complete candidate profile onboarding first.")).build();
        }
        CandidateProfile profile = profileOpt.get();
        Optional<AgentSearchPreferences> prefsOpt = agentDao.getPreferencesByUserId(user.getId());
        Optional<UserAiConfiguration> aiConfigOpt = agentDao.getAiConfigByUserId(user.getId());

        agentDao.touchLastRun(user.getId());

        // Fetch candidate matching jobs from DB
        List<Job> candidateJobs = jobDao.getAllJobs();
        if (candidateJobs.size() > 50) {
            candidateJobs = candidateJobs.subList(0, 50); // prioritize recent 50
        }

        List<Map<String, Object>> results = new ArrayList<>();
        boolean hasAiKey = aiConfigOpt.isPresent() && aiConfigOpt.get().isValid() && aiConfigOpt.get().getApiKey() != null;
        String provider = hasAiKey ? aiConfigOpt.get().getProvider() : null;
        String apiKey = hasAiKey ? aiConfigOpt.get().getApiKey() : null;

        for (Job job : candidateJobs) {
            try {
                int jId = Integer.parseInt(job.getId());
                // Check cache first
                Optional<JobMatchEvaluation> cached = agentDao.getEvaluation(user.getId(), jId);
                JobMatchEvaluation eval;

                if (cached.isPresent() && (!hasAiKey || "AI_BYOK".equals(cached.get().getTier()))) {
                    eval = cached.get();
                } else if (hasAiKey) {
                    eval = aiService.evaluateMatch(provider, apiKey, profile, job);
                    eval.setUserId(user.getId());
                    agentDao.upsertEvaluation(eval);
                } else {
                    eval = aiService.fallbackRuleEvaluation(profile, job);
                    eval.setUserId(user.getId());
                    agentDao.upsertEvaluation(eval);
                }

                Map<String, Object> item = new HashMap<>();
                item.put("job", job);
                item.put("evaluation", eval);
                results.add(item);
            } catch (Exception e) {
                LOG.debug("Error matching job {}: {}", job.getId(), e.getMessage());
            }
        }

        // Sort by match score descending
        results.sort((a, b) -> {
            JobMatchEvaluation eA = (JobMatchEvaluation) a.get("evaluation");
            JobMatchEvaluation eB = (JobMatchEvaluation) b.get("evaluation");
            return Integer.compare(eB.getMatchScore(), eA.getMatchScore());
        });

        return Response.ok(Map.of(
            "totalEvaluated", candidateJobs.size(),
            "matchesFound", results.size(),
            "tierUsed", hasAiKey ? "AI_BYOK (" + provider + ")" : "RULE (Free Heuristic)",
            "matches", results
        )).build();
    }
}
