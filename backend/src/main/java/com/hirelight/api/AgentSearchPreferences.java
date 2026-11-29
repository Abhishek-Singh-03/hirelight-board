package com.hirelight.api;

import com.fasterxml.jackson.annotation.JsonProperty;

public class AgentSearchPreferences {
    private int id;
    private int userId;
    private String desiredTitles; // JSON array string
    private String preferredLocations; // JSON array string
    private String workModes; // JSON array string e.g. ["Remote", "Hybrid"]
    private int minSalary;
    private int minExperience;
    private int maxExperience = 30;
    private String industries; // JSON array string
    private boolean active = true;
    private String lastRunAt;
    private String updatedAt;

    public AgentSearchPreferences() {}

    @JsonProperty public int getId() { return id; }
    public void setId(int id) { this.id = id; }

    @JsonProperty public int getUserId() { return userId; }
    public void setUserId(int userId) { this.userId = userId; }

    @JsonProperty public String getDesiredTitles() { return desiredTitles; }
    public void setDesiredTitles(String desiredTitles) { this.desiredTitles = desiredTitles; }

    @JsonProperty public String getPreferredLocations() { return preferredLocations; }
    public void setPreferredLocations(String preferredLocations) { this.preferredLocations = preferredLocations; }

    @JsonProperty public String getWorkModes() { return workModes; }
    public void setWorkModes(String workModes) { this.workModes = workModes; }

    @JsonProperty public int getMinSalary() { return minSalary; }
    public void setMinSalary(int minSalary) { this.minSalary = minSalary; }

    @JsonProperty public int getMinExperience() { return minExperience; }
    public void setMinExperience(int minExperience) { this.minExperience = minExperience; }

    @JsonProperty public int getMaxExperience() { return maxExperience; }
    public void setMaxExperience(int maxExperience) { this.maxExperience = maxExperience; }

    @JsonProperty public String getIndustries() { return industries; }
    public void setIndustries(String industries) { this.industries = industries; }

    @JsonProperty public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }

    @JsonProperty public String getLastRunAt() { return lastRunAt; }
    public void setLastRunAt(String lastRunAt) { this.lastRunAt = lastRunAt; }

    @JsonProperty public String getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(String updatedAt) { this.updatedAt = updatedAt; }
}
