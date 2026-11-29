package com.hirelight.api;

import com.fasterxml.jackson.annotation.JsonProperty;

public class JobMatchEvaluation {
    private int id;
    private int userId;
    private int jobId;
    private int matchScore;
    private String whyMatched;        // JSON array string
    private String skillsMatched;     // JSON array string
    private String skillsGap;         // JSON array string
    private String interviewPrepTips; // JSON array string
    private String tier = "RULE";      // RULE or AI_BYOK
    private String createdAt;

    public JobMatchEvaluation() {}

    @JsonProperty public int getId() { return id; }
    public void setId(int id) { this.id = id; }

    @JsonProperty public int getUserId() { return userId; }
    public void setUserId(int userId) { this.userId = userId; }

    @JsonProperty public int getJobId() { return jobId; }
    public void setJobId(int jobId) { this.jobId = jobId; }

    @JsonProperty public int getMatchScore() { return matchScore; }
    public void setMatchScore(int matchScore) { this.matchScore = matchScore; }

    @JsonProperty public String getWhyMatched() { return whyMatched; }
    public void setWhyMatched(String whyMatched) { this.whyMatched = whyMatched; }

    @JsonProperty public String getSkillsMatched() { return skillsMatched; }
    public void setSkillsMatched(String skillsMatched) { this.skillsMatched = skillsMatched; }

    @JsonProperty public String getSkillsGap() { return skillsGap; }
    public void setSkillsGap(String skillsGap) { this.skillsGap = skillsGap; }

    @JsonProperty public String getInterviewPrepTips() { return interviewPrepTips; }
    public void setInterviewPrepTips(String interviewPrepTips) { this.interviewPrepTips = interviewPrepTips; }

    @JsonProperty public String getTier() { return tier; }
    public void setTier(String tier) { this.tier = tier; }

    @JsonProperty public String getCreatedAt() { return createdAt; }
    public void setCreatedAt(String createdAt) { this.createdAt = createdAt; }
}
