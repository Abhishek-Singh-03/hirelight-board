package com.hirelight.db;

import com.hirelight.api.CandidateProfile;
import com.hirelight.api.AgentSearchPreferences;
import com.hirelight.api.UserAiConfiguration;
import com.hirelight.api.JobMatchEvaluation;
import org.jdbi.v3.sqlobject.config.RegisterBeanMapper;
import org.jdbi.v3.sqlobject.customizer.Bind;
import org.jdbi.v3.sqlobject.customizer.BindBean;
import org.jdbi.v3.sqlobject.statement.SqlQuery;
import org.jdbi.v3.sqlobject.statement.SqlUpdate;

import java.util.List;
import java.util.Optional;

public interface AgentDao {

    // ── Candidate Profile ──────────────────────────────────────────
    @SqlQuery("SELECT id, user_id as userId, headline, experience_years as experienceYears, skills, " +
              "resume_text as resumeText, education, current_company as currentCompany, " +
              "notice_period_days as noticePeriodDays, DATE_FORMAT(updated_at, '%Y-%m-%d %H:%i') as updatedAt " +
              "FROM candidate_profiles WHERE user_id = :userId")
    @RegisterBeanMapper(CandidateProfile.class)
    Optional<CandidateProfile> getProfileByUserId(@Bind("userId") int userId);

    @SqlUpdate("INSERT INTO candidate_profiles (user_id, headline, experience_years, skills, resume_text, education, current_company, notice_period_days) " +
               "VALUES (:userId, :headline, :experienceYears, :skills, :resumeText, :education, :currentCompany, :noticePeriodDays) " +
               "ON DUPLICATE KEY UPDATE headline = :headline, experience_years = :experienceYears, skills = :skills, " +
               "resume_text = :resumeText, education = :education, current_company = :currentCompany, notice_period_days = :noticePeriodDays")
    int upsertProfile(@BindBean CandidateProfile profile);

    // ── Search Preferences ─────────────────────────────────────────
    @SqlQuery("SELECT id, user_id as userId, desired_titles as desiredTitles, preferred_locations as preferredLocations, " +
              "work_modes as workModes, min_salary as minSalary, min_experience as minExperience, max_experience as maxExperience, " +
              "industries, is_active as active, DATE_FORMAT(last_run_at, '%Y-%m-%d %H:%i') as lastRunAt, " +
              "DATE_FORMAT(updated_at, '%Y-%m-%d %H:%i') as updatedAt " +
              "FROM agent_search_preferences WHERE user_id = :userId")
    @RegisterBeanMapper(AgentSearchPreferences.class)
    Optional<AgentSearchPreferences> getPreferencesByUserId(@Bind("userId") int userId);

    @SqlUpdate("INSERT INTO agent_search_preferences (user_id, desired_titles, preferred_locations, work_modes, min_salary, min_experience, max_experience, industries, is_active) " +
               "VALUES (:userId, :desiredTitles, :preferredLocations, :workModes, :minSalary, :minExperience, :maxExperience, :industries, :active) " +
               "ON DUPLICATE KEY UPDATE desired_titles = :desiredTitles, preferred_locations = :preferredLocations, " +
               "work_modes = :workModes, min_salary = :minSalary, min_experience = :minExperience, max_experience = :maxExperience, " +
               "industries = :industries, is_active = :active")
    int upsertPreferences(@BindBean AgentSearchPreferences prefs);

    @SqlUpdate("UPDATE agent_search_preferences SET last_run_at = CURRENT_TIMESTAMP WHERE user_id = :userId")
    int touchLastRun(@Bind("userId") int userId);

    // ── AI Configuration (BYOK) ────────────────────────────────────
    @SqlQuery("SELECT id, user_id as userId, provider, api_key_encrypted as apiKey, model, is_valid as valid, " +
              "DATE_FORMAT(last_tested_at, '%Y-%m-%d %H:%i') as lastTestedAt, " +
              "DATE_FORMAT(updated_at, '%Y-%m-%d %H:%i') as updatedAt " +
              "FROM user_ai_configurations WHERE user_id = :userId")
    @RegisterBeanMapper(UserAiConfiguration.class)
    Optional<UserAiConfiguration> getAiConfigByUserId(@Bind("userId") int userId);

    @SqlUpdate("INSERT INTO user_ai_configurations (user_id, provider, api_key_encrypted, model, is_valid, last_tested_at) " +
               "VALUES (:userId, :provider, :apiKey, :model, :valid, CURRENT_TIMESTAMP) " +
               "ON DUPLICATE KEY UPDATE provider = :provider, api_key_encrypted = :apiKey, model = :model, is_valid = :valid, last_tested_at = CURRENT_TIMESTAMP")
    int upsertAiConfig(@BindBean UserAiConfiguration config);

    @SqlUpdate("DELETE FROM user_ai_configurations WHERE user_id = :userId")
    int deleteAiConfig(@Bind("userId") int userId);

    // ── Match Evaluations ──────────────────────────────────────────
    @SqlQuery("SELECT id, user_id as userId, job_id as jobId, match_score as matchScore, why_matched as whyMatched, " +
              "skills_matched as skillsMatched, skills_gap as skillsGap, interview_prep_tips as interviewPrepTips, " +
              "tier, DATE_FORMAT(created_at, '%Y-%m-%d %H:%i') as createdAt " +
              "FROM job_match_evaluations WHERE user_id = :userId AND job_id = :jobId")
    @RegisterBeanMapper(JobMatchEvaluation.class)
    Optional<JobMatchEvaluation> getEvaluation(@Bind("userId") int userId, @Bind("jobId") int jobId);

    @SqlQuery("SELECT id, user_id as userId, job_id as jobId, match_score as matchScore, why_matched as whyMatched, " +
              "skills_matched as skillsMatched, skills_gap as skillsGap, interview_prep_tips as interviewPrepTips, " +
              "tier, DATE_FORMAT(created_at, '%Y-%m-%d %H:%i') as createdAt " +
              "FROM job_match_evaluations WHERE user_id = :userId ORDER BY match_score DESC, created_at DESC LIMIT :limit")
    @RegisterBeanMapper(JobMatchEvaluation.class)
    List<JobMatchEvaluation> getTopEvaluationsForUser(@Bind("userId") int userId, @Bind("limit") int limit);

    @SqlUpdate("INSERT INTO job_match_evaluations (user_id, job_id, match_score, why_matched, skills_matched, skills_gap, interview_prep_tips, tier) " +
               "VALUES (:userId, :jobId, :matchScore, :whyMatched, :skillsMatched, :skillsGap, :interviewPrepTips, :tier) " +
               "ON DUPLICATE KEY UPDATE match_score = :matchScore, why_matched = :whyMatched, skills_matched = :skillsMatched, " +
               "skills_gap = :skillsGap, interview_prep_tips = :interviewPrepTips, tier = :tier")
    int upsertEvaluation(@BindBean JobMatchEvaluation eval);
}
