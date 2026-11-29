package com.hirelight.api;

import com.fasterxml.jackson.annotation.JsonProperty;

public class UserAiConfiguration {
    private int id;
    private int userId;
    private String provider; // groq, gemini, openai
    private String apiKey;   // Raw key on input, masked on serialization
    private String model;
    private boolean valid;
    private String lastTestedAt;
    private String updatedAt;

    public UserAiConfiguration() {}

    @JsonProperty public int getId() { return id; }
    public void setId(int id) { this.id = id; }

    @JsonProperty public int getUserId() { return userId; }
    public void setUserId(int userId) { this.userId = userId; }

    @JsonProperty public String getProvider() { return provider; }
    public void setProvider(String provider) { this.provider = provider; }

    /**
     * Masks the API key when returned to client, e.g. gsk_••••••••••••3F4a
     */
    @JsonProperty("apiKeyMasked")
    public String getApiKeyMasked() {
        if (apiKey == null || apiKey.length() < 8) return "••••••••";
        return apiKey.substring(0, 4) + "••••••••" + apiKey.substring(apiKey.length() - 4);
    }

    public String getApiKey() { return apiKey; }
    public void setApiKey(String apiKey) { this.apiKey = apiKey; }

    @JsonProperty public String getModel() { return model; }
    public void setModel(String model) { this.model = model; }

    @JsonProperty public boolean isValid() { return valid; }
    public void setValid(boolean valid) { this.valid = valid; }

    @JsonProperty public String getLastTestedAt() { return lastTestedAt; }
    public void setLastTestedAt(String lastTestedAt) { this.lastTestedAt = lastTestedAt; }

    @JsonProperty public String getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(String updatedAt) { this.updatedAt = updatedAt; }
}
