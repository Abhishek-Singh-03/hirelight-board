-- CodeVerse Adventure Game Tables

CREATE TABLE IF NOT EXISTS codeverse_profiles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL UNIQUE,
    character_name VARCHAR(100) NOT NULL DEFAULT 'Ranger',
    base_style VARCHAR(50) NOT NULL DEFAULT 'forest-scout',
    hair_style VARCHAR(50) NOT NULL DEFAULT 'spiky-chestnut',
    outfit_style VARCHAR(50) NOT NULL DEFAULT 'emerald-tunic',
    accessory_style VARCHAR(50) NOT NULL DEFAULT 'none',
    xp INT NOT NULL DEFAULT 0,
    level INT NOT NULL DEFAULT 1,
    coins INT NOT NULL DEFAULT 25,
    current_world VARCHAR(64) NOT NULL DEFAULT 'python-forest',
    current_chapter INT NOT NULL DEFAULT 5,
    streak_days INT NOT NULL DEFAULT 1,
    last_active_date VARCHAR(20),
    sound_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    unlocked_cosmetics JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS codeverse_mission_progress (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    mission_id INT NOT NULL,
    chapter_id INT NOT NULL,
    game_type VARCHAR(50) NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'COMPLETED',
    attempts INT NOT NULL DEFAULT 1,
    best_steps INT DEFAULT 0,
    solution_snapshot JSON,
    completed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY unique_cv_user_mission (user_id, mission_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS codeverse_xp_transactions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    amount INT NOT NULL,
    source VARCHAR(80) NOT NULL,
    reference_id VARCHAR(80),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS codeverse_coin_transactions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    amount INT NOT NULL,
    source VARCHAR(80) NOT NULL,
    reference_id VARCHAR(80),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS codeverse_player_achievements (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    achievement_id VARCHAR(64) NOT NULL,
    unlocked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY unique_cv_user_achievement (user_id, achievement_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS codeverse_daily_activity (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    activity_date VARCHAR(20) NOT NULL,
    missions_completed INT NOT NULL DEFAULT 0,
    xp_earned INT NOT NULL DEFAULT 0,
    UNIQUE KEY unique_cv_user_date (user_id, activity_date),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
