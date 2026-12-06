package com.hirelight.api;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;
import java.util.Map;

public class CodeVerseModels {

    public static class CodeVerseProfile {
        private int userId;
        private String characterName;
        private String baseStyle;
        private String hairStyle;
        private String outfitStyle;
        private String accessoryStyle;
        private int xp;
        private int level;
        private int coins;
        private String currentWorld;
        private int currentChapter;
        private int streakDays;
        private String lastActiveDate;
        private boolean soundEnabled;
        private String unlockedCosmetics;
        private String updatedAt;

        @JsonProperty public int getUserId() { return userId; }
        public void setUserId(int userId) { this.userId = userId; }

        @JsonProperty public String getCharacterName() { return characterName; }
        public void setCharacterName(String characterName) { this.characterName = characterName; }

        @JsonProperty public String getBaseStyle() { return baseStyle; }
        public void setBaseStyle(String baseStyle) { this.baseStyle = baseStyle; }

        @JsonProperty public String getHairStyle() { return hairStyle; }
        public void setHairStyle(String hairStyle) { this.hairStyle = hairStyle; }

        @JsonProperty public String getOutfitStyle() { return outfitStyle; }
        public void setOutfitStyle(String outfitStyle) { this.outfitStyle = outfitStyle; }

        @JsonProperty public String getAccessoryStyle() { return accessoryStyle; }
        public void setAccessoryStyle(String accessoryStyle) { this.accessoryStyle = accessoryStyle; }

        @JsonProperty public int getXp() { return xp; }
        public void setXp(int xp) { this.xp = xp; }

        @JsonProperty public int getLevel() { return level; }
        public void setLevel(int level) { this.level = level; }

        @JsonProperty public int getCoins() { return coins; }
        public void setCoins(int coins) { this.coins = coins; }

        @JsonProperty public String getCurrentWorld() { return currentWorld; }
        public void setCurrentWorld(String currentWorld) { this.currentWorld = currentWorld; }

        @JsonProperty public int getCurrentChapter() { return currentChapter; }
        public void setCurrentChapter(int currentChapter) { this.currentChapter = currentChapter; }

        @JsonProperty public int getStreakDays() { return streakDays; }
        public void setStreakDays(int streakDays) { this.streakDays = streakDays; }

        @JsonProperty public String getLastActiveDate() { return lastActiveDate; }
        public void setLastActiveDate(String lastActiveDate) { this.lastActiveDate = lastActiveDate; }

        @JsonProperty public boolean isSoundEnabled() { return soundEnabled; }
        public void setSoundEnabled(boolean soundEnabled) { this.soundEnabled = soundEnabled; }

        @JsonProperty public String getUnlockedCosmetics() { return unlockedCosmetics; }
        public void setUnlockedCosmetics(String unlockedCosmetics) { this.unlockedCosmetics = unlockedCosmetics; }

        @JsonProperty public String getUpdatedAt() { return updatedAt; }
        public void setUpdatedAt(String updatedAt) { this.updatedAt = updatedAt; }
    }

    public static class CharacterRequest {
        private String characterName;
        private String baseStyle;
        private String hairStyle;
        private String outfitStyle;
        private String accessoryStyle;

        public String getCharacterName() { return characterName; }
        public void setCharacterName(String characterName) { this.characterName = characterName; }

        public String getBaseStyle() { return baseStyle; }
        public void setBaseStyle(String baseStyle) { this.baseStyle = baseStyle; }

        public String getHairStyle() { return hairStyle; }
        public void setHairStyle(String hairStyle) { this.hairStyle = hairStyle; }

        public String getOutfitStyle() { return outfitStyle; }
        public void setOutfitStyle(String outfitStyle) { this.outfitStyle = outfitStyle; }

        public String getAccessoryStyle() { return accessoryStyle; }
        public void setAccessoryStyle(String accessoryStyle) { this.accessoryStyle = accessoryStyle; }
    }

    public static class MissionProgressRow {
        private int missionId;
        private int chapterId;
        private String gameType;
        private String status;
        private int attempts;
        private int bestSteps;
        private String completedAt;

        @JsonProperty public int getMissionId() { return missionId; }
        public void setMissionId(int missionId) { this.missionId = missionId; }

        @JsonProperty public int getChapterId() { return chapterId; }
        public void setChapterId(int chapterId) { this.chapterId = chapterId; }

        @JsonProperty public String getGameType() { return gameType; }
        public void setGameType(String gameType) { this.gameType = gameType; }

        @JsonProperty public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }

        @JsonProperty public int getAttempts() { return attempts; }
        public void setAttempts(int attempts) { this.attempts = attempts; }

        @JsonProperty public int getBestSteps() { return bestSteps; }
        public void setBestSteps(int bestSteps) { this.bestSteps = bestSteps; }

        @JsonProperty public String getCompletedAt() { return completedAt; }
        public void setCompletedAt(String completedAt) { this.completedAt = completedAt; }
    }

    public static class MissionCompleteRequest {
        private int attempts;
        private int stepsTaken;
        private List<Map<String, Object>> solutionBlocks;

        public int getAttempts() { return attempts; }
        public void setAttempts(int attempts) { this.attempts = attempts; }

        public int getStepsTaken() { return stepsTaken; }
        public void setStepsTaken(int stepsTaken) { this.stepsTaken = stepsTaken; }

        public List<Map<String, Object>> getSolutionBlocks() { return solutionBlocks; }
        public void setSolutionBlocks(List<Map<String, Object>> solutionBlocks) { this.solutionBlocks = solutionBlocks; }
    }

    public static class CosmeticUnlockRequest {
        private String cosmeticId;

        public String getCosmeticId() { return cosmeticId; }
        public void setCosmeticId(String cosmeticId) { this.cosmeticId = cosmeticId; }
    }

    public static class SettingsRequest {
        private boolean soundEnabled;

        public boolean isSoundEnabled() { return soundEnabled; }
        public void setSoundEnabled(boolean soundEnabled) { this.soundEnabled = soundEnabled; }
    }

    public static class ActivityRow {
        private String activityDate;
        private int missionsCompleted;
        private int xpEarned;

        @JsonProperty public String getActivityDate() { return activityDate; }
        public void setActivityDate(String activityDate) { this.activityDate = activityDate; }

        @JsonProperty public int getMissionsCompleted() { return missionsCompleted; }
        public void setMissionsCompleted(int missionsCompleted) { this.missionsCompleted = missionsCompleted; }

        @JsonProperty public int getXpEarned() { return xpEarned; }
        public void setXpEarned(int xpEarned) { this.xpEarned = xpEarned; }
    }
}
