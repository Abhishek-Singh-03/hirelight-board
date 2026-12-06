package com.hirelight.db;

import com.hirelight.api.CodeVerseModels.*;
import org.jdbi.v3.core.Jdbi;
import org.jdbi.v3.sqlobject.config.RegisterBeanMapper;
import org.jdbi.v3.sqlobject.customizer.Bind;
import org.jdbi.v3.sqlobject.statement.SqlQuery;
import org.jdbi.v3.sqlobject.statement.SqlUpdate;

import java.util.List;
import java.util.Optional;

public interface CodeVerseDao {

    static void ensureTables(Jdbi jdbi) {
        jdbi.useHandle(handle -> {
            handle.execute(
                "CREATE TABLE IF NOT EXISTS codeverse_profiles (" +
                "id INT AUTO_INCREMENT PRIMARY KEY," +
                "user_id INT NOT NULL UNIQUE," +
                "character_name VARCHAR(100) NOT NULL DEFAULT 'Ranger'," +
                "base_style VARCHAR(50) NOT NULL DEFAULT 'forest-scout'," +
                "hair_style VARCHAR(50) NOT NULL DEFAULT 'spiky-chestnut'," +
                "outfit_style VARCHAR(50) NOT NULL DEFAULT 'emerald-tunic'," +
                "accessory_style VARCHAR(50) NOT NULL DEFAULT 'none'," +
                "xp INT NOT NULL DEFAULT 0," +
                "level INT NOT NULL DEFAULT 1," +
                "coins INT NOT NULL DEFAULT 25," +
                "current_world VARCHAR(64) NOT NULL DEFAULT 'python-forest'," +
                "current_chapter INT NOT NULL DEFAULT 5," +
                "streak_days INT NOT NULL DEFAULT 1," +
                "last_active_date VARCHAR(20)," +
                "sound_enabled BOOLEAN NOT NULL DEFAULT TRUE," +
                "unlocked_cosmetics JSON," +
                "created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP," +
                "updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP," +
                "FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE)"
            );
            handle.execute(
                "CREATE TABLE IF NOT EXISTS codeverse_mission_progress (" +
                "id INT AUTO_INCREMENT PRIMARY KEY," +
                "user_id INT NOT NULL," +
                "mission_id INT NOT NULL," +
                "chapter_id INT NOT NULL," +
                "game_type VARCHAR(50) NOT NULL," +
                "status VARCHAR(30) NOT NULL DEFAULT 'COMPLETED'," +
                "attempts INT NOT NULL DEFAULT 1," +
                "best_steps INT DEFAULT 0," +
                "solution_snapshot JSON," +
                "completed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP," +
                "UNIQUE KEY unique_cv_user_mission (user_id, mission_id)," +
                "FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE)"
            );
            handle.execute(
                "CREATE TABLE IF NOT EXISTS codeverse_xp_transactions (" +
                "id INT AUTO_INCREMENT PRIMARY KEY," +
                "user_id INT NOT NULL," +
                "amount INT NOT NULL," +
                "source VARCHAR(80) NOT NULL," +
                "reference_id VARCHAR(80)," +
                "created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP," +
                "FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE)"
            );
            handle.execute(
                "CREATE TABLE IF NOT EXISTS codeverse_coin_transactions (" +
                "id INT AUTO_INCREMENT PRIMARY KEY," +
                "user_id INT NOT NULL," +
                "amount INT NOT NULL," +
                "source VARCHAR(80) NOT NULL," +
                "reference_id VARCHAR(80)," +
                "created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP," +
                "FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE)"
            );
            handle.execute(
                "CREATE TABLE IF NOT EXISTS codeverse_player_achievements (" +
                "id INT AUTO_INCREMENT PRIMARY KEY," +
                "user_id INT NOT NULL," +
                "achievement_id VARCHAR(64) NOT NULL," +
                "unlocked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP," +
                "UNIQUE KEY unique_cv_user_achievement (user_id, achievement_id)," +
                "FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE)"
            );
            handle.execute(
                "CREATE TABLE IF NOT EXISTS codeverse_daily_activity (" +
                "id INT AUTO_INCREMENT PRIMARY KEY," +
                "user_id INT NOT NULL," +
                "activity_date VARCHAR(20) NOT NULL," +
                "missions_completed INT NOT NULL DEFAULT 0," +
                "xp_earned INT NOT NULL DEFAULT 0," +
                "UNIQUE KEY unique_cv_user_date (user_id, activity_date)," +
                "FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE)"
            );
        });
    }

    @SqlQuery("SELECT user_id AS userId, character_name AS characterName, base_style AS baseStyle, " +
              "hair_style AS hairStyle, outfit_style AS outfitStyle, accessory_style AS accessoryStyle, " +
              "xp, level, coins, current_world AS currentWorld, current_chapter AS currentChapter, " +
              "streak_days AS streakDays, last_active_date AS lastActiveDate, sound_enabled AS soundEnabled, " +
              "CAST(unlocked_cosmetics AS CHAR) AS unlockedCosmetics, " +
              "CAST(updated_at AS CHAR) AS updatedAt " +
              "FROM codeverse_profiles WHERE user_id = :userId")
    @RegisterBeanMapper(CodeVerseProfile.class)
    Optional<CodeVerseProfile> getProfile(@Bind("userId") int userId);

    @SqlUpdate("INSERT INTO codeverse_profiles " +
               "(user_id, character_name, base_style, hair_style, outfit_style, accessory_style, unlocked_cosmetics, last_active_date) " +
               "VALUES (:userId, :characterName, :baseStyle, :hairStyle, :outfitStyle, :accessoryStyle, :unlockedCosmetics, :today) " +
               "ON DUPLICATE KEY UPDATE " +
               "character_name = VALUES(character_name), base_style = VALUES(base_style), " +
               "hair_style = VALUES(hair_style), outfit_style = VALUES(outfit_style), " +
               "accessory_style = VALUES(accessory_style)")
    void upsertCharacter(
        @Bind("userId") int userId,
        @Bind("characterName") String characterName,
        @Bind("baseStyle") String baseStyle,
        @Bind("hairStyle") String hairStyle,
        @Bind("outfitStyle") String outfitStyle,
        @Bind("accessoryStyle") String accessoryStyle,
        @Bind("unlockedCosmetics") String unlockedCosmetics,
        @Bind("today") String today
    );

    @SqlUpdate("UPDATE codeverse_profiles SET xp = :xp, level = :level, coins = :coins, streak_days = :streakDays, " +
               "last_active_date = :lastActiveDate WHERE user_id = :userId")
    void updateProgressStats(
        @Bind("userId") int userId,
        @Bind("xp") int xp,
        @Bind("level") int level,
        @Bind("coins") int coins,
        @Bind("streakDays") int streakDays,
        @Bind("lastActiveDate") String lastActiveDate
    );

    @SqlUpdate("UPDATE codeverse_profiles SET coins = :coins, unlocked_cosmetics = :unlockedCosmetics WHERE user_id = :userId")
    void updateCosmetics(
        @Bind("userId") int userId,
        @Bind("coins") int coins,
        @Bind("unlockedCosmetics") String unlockedCosmetics
    );

    @SqlUpdate("UPDATE codeverse_profiles SET sound_enabled = :soundEnabled WHERE user_id = :userId")
    void updateSoundSetting(@Bind("userId") int userId, @Bind("soundEnabled") boolean soundEnabled);

    @SqlQuery("SELECT mission_id AS missionId, chapter_id AS chapterId, game_type AS gameType, " +
              "status, attempts, best_steps AS bestSteps, CAST(completed_at AS CHAR) AS completedAt " +
              "FROM codeverse_mission_progress WHERE user_id = :userId ORDER BY mission_id ASC")
    @RegisterBeanMapper(MissionProgressRow.class)
    List<MissionProgressRow> getCompletedMissions(@Bind("userId") int userId);

    @SqlQuery("SELECT COUNT(*) FROM codeverse_mission_progress WHERE user_id = :userId AND mission_id = :missionId AND status = 'COMPLETED'")
    int countMissionCompleted(@Bind("userId") int userId, @Bind("missionId") int missionId);

    @SqlUpdate("INSERT IGNORE INTO codeverse_mission_progress " +
               "(user_id, mission_id, chapter_id, game_type, status, attempts, best_steps, solution_snapshot) " +
               "VALUES (:userId, :missionId, :chapterId, :gameType, 'COMPLETED', :attempts, :bestSteps, :solutionSnapshot)")
    int insertMissionCompletion(
        @Bind("userId") int userId,
        @Bind("missionId") int missionId,
        @Bind("chapterId") int chapterId,
        @Bind("gameType") String gameType,
        @Bind("attempts") int attempts,
        @Bind("bestSteps") int bestSteps,
        @Bind("solutionSnapshot") String solutionSnapshot
    );

    @SqlUpdate("INSERT INTO codeverse_xp_transactions (user_id, amount, source, reference_id) VALUES (:userId, :amount, :source, :referenceId)")
    void insertXpTx(@Bind("userId") int userId, @Bind("amount") int amount, @Bind("source") String source, @Bind("referenceId") String referenceId);

    @SqlUpdate("INSERT INTO codeverse_coin_transactions (user_id, amount, source, reference_id) VALUES (:userId, :amount, :source, :referenceId)")
    void insertCoinTx(@Bind("userId") int userId, @Bind("amount") int amount, @Bind("source") String source, @Bind("referenceId") String referenceId);

    @SqlQuery("SELECT achievement_id FROM codeverse_player_achievements WHERE user_id = :userId ORDER BY unlocked_at ASC")
    List<String> getAchievements(@Bind("userId") int userId);

    @SqlUpdate("INSERT IGNORE INTO codeverse_player_achievements (user_id, achievement_id) VALUES (:userId, :achievementId)")
    int unlockAchievement(@Bind("userId") int userId, @Bind("achievementId") String achievementId);

    @SqlUpdate("INSERT INTO codeverse_daily_activity (user_id, activity_date, missions_completed, xp_earned) " +
               "VALUES (:userId, :activityDate, 1, :xpEarned) " +
               "ON DUPLICATE KEY UPDATE missions_completed = missions_completed + 1, xp_earned = xp_earned + :xpEarned")
    void recordDailyActivity(@Bind("userId") int userId, @Bind("activityDate") String activityDate, @Bind("xpEarned") int xpEarned);

    @SqlQuery("SELECT activity_date AS activityDate, missions_completed AS missionsCompleted, xp_earned AS xpEarned " +
              "FROM codeverse_daily_activity WHERE user_id = :userId ORDER BY activity_date DESC LIMIT 7")
    @RegisterBeanMapper(ActivityRow.class)
    List<ActivityRow> getRecentActivity(@Bind("userId") int userId);
}
