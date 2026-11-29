package com.hirelight.api;

import com.fasterxml.jackson.annotation.JsonProperty;

public class CandidateProfile {
    private int id;
    private int userId;
    private String headline;
    private double experienceYears;
    private String skills; // JSON string
    private String resumeText;
    private String education;
    private String currentCompany;
    private int noticePeriodDays = 30;
    private String updatedAt;

    public CandidateProfile() {}

    @JsonProperty public int getId() { return id; }
    public void setId(int id) { this.id = id; }

    @JsonProperty public int getUserId() { return userId; }
    public void setUserId(int userId) { this.userId = userId; }

    @JsonProperty public String getHeadline() { return headline; }
    public void setHeadline(String headline) { this.headline = headline; }

    @JsonProperty public double getExperienceYears() { return experienceYears; }
    public void setExperienceYears(double experienceYears) { this.experienceYears = experienceYears; }

    @JsonProperty public String getSkills() { return skills; }
    public void setSkills(String skills) { this.skills = skills; }

    @JsonProperty public String getResumeText() { return resumeText; }
    public void setResumeText(String resumeText) { this.resumeText = resumeText; }

    @JsonProperty public String getEducation() { return education; }
    public void setEducation(String education) { this.education = education; }

    @JsonProperty public String getCurrentCompany() { return currentCompany; }
    public void setCurrentCompany(String currentCompany) { this.currentCompany = currentCompany; }

    @JsonProperty public int getNoticePeriodDays() { return noticePeriodDays; }
    public void setNoticePeriodDays(int noticePeriodDays) { this.noticePeriodDays = noticePeriodDays; }

    @JsonProperty public String getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(String updatedAt) { this.updatedAt = updatedAt; }
}
