package com.hirelight.resources;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.hirelight.api.CodeVerseModels.*;
import com.hirelight.core.User;
import com.hirelight.db.CodeVerseDao;
import io.dropwizard.auth.Auth;
import jakarta.annotation.security.RolesAllowed;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;

import java.time.LocalDate;
import java.util.*;

@Path("/api/codeverse")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class CodeVerseResource {

    private final CodeVerseDao dao;
    private final ObjectMapper mapper = new ObjectMapper();

    private static final String DEFAULT_UNLOCKED_COSMETICS =
        "[\"forest-scout\",\"oak-guardian\",\"spiky-chestnut\",\"braided-willow\",\"emerald-tunic\",\"sky-cloak\",\"none\",\"oak-glasses\"]";

    private static final Map<String, Integer> COSMETIC_PRICES = Map.of(
        "golden-crown", 40,
        "arcane-robe", 35,
        "compass-satchel", 25,
        "flame-hair", 20,
        "azure-hood", 30
    );

    private record MissionMeta(int chapterId, String gameType, int xpReward, int coinReward) {}

    private static final Map<Integer, MissionMeta> MISSION_CATALOG = Map.ofEntries(
        // Chapter 1: Output Oracle (Levels 1-5)
        Map.entry(1, new MissionMeta(1, "OUTPUT_ORACLE", 15, 8)),
        Map.entry(2, new MissionMeta(1, "OUTPUT_ORACLE", 15, 8)),
        Map.entry(3, new MissionMeta(1, "OUTPUT_ORACLE", 20, 10)),
        Map.entry(4, new MissionMeta(1, "OUTPUT_ORACLE", 20, 10)),
        Map.entry(5, new MissionMeta(1, "OUTPUT_ORACLE", 60, 25)),
        // Chapter 2: Debug the Machine (Levels 6-10)
        Map.entry(6, new MissionMeta(2, "DEBUG_MACHINE", 20, 10)),
        Map.entry(7, new MissionMeta(2, "DEBUG_MACHINE", 20, 10)),
        Map.entry(8, new MissionMeta(2, "DEBUG_MACHINE", 25, 12)),
        Map.entry(9, new MissionMeta(2, "DEBUG_MACHINE", 25, 12)),
        Map.entry(10, new MissionMeta(2, "DEBUG_MACHINE", 80, 30)),
        // Chapter 3: Code Builder (Levels 11-15)
        Map.entry(11, new MissionMeta(3, "CODE_BUILDER", 20, 10)),
        Map.entry(12, new MissionMeta(3, "CODE_BUILDER", 25, 12)),
        Map.entry(13, new MissionMeta(3, "CODE_BUILDER", 25, 12)),
        Map.entry(14, new MissionMeta(3, "CODE_BUILDER", 30, 15)),
        Map.entry(15, new MissionMeta(3, "CODE_BUILDER", 100, 35)),
        // Chapter 4: Missing Code (Levels 16-20)
        Map.entry(16, new MissionMeta(4, "MISSING_CODE", 20, 10)),
        Map.entry(17, new MissionMeta(4, "MISSING_CODE", 25, 12)),
        Map.entry(18, new MissionMeta(4, "MISSING_CODE", 25, 12)),
        Map.entry(19, new MissionMeta(4, "MISSING_CODE", 30, 15)),
        Map.entry(20, new MissionMeta(4, "MISSING_CODE", 120, 40)),
        // Chapter 5: Logic Maze (Levels 21-25)
        Map.entry(21, new MissionMeta(5, "LOGIC_MAZE", 20, 10)),
        Map.entry(22, new MissionMeta(5, "LOGIC_MAZE", 20, 10)),
        Map.entry(23, new MissionMeta(5, "LOGIC_MAZE", 30, 15)),
        Map.entry(24, new MissionMeta(5, "LOGIC_MAZE", 30, 15)),
        Map.entry(25, new MissionMeta(5, "LOGIC_MAZE", 200, 50)),
        // Chapter 6-10: SQL City (Levels 26-50)
        Map.entry(26, new MissionMeta(6, "SQL_CITY", 20, 10)),
        Map.entry(27, new MissionMeta(6, "SQL_CITY", 20, 10)),
        Map.entry(28, new MissionMeta(6, "SQL_CITY", 20, 10)),
        Map.entry(29, new MissionMeta(6, "SQL_CITY", 25, 12)),
        Map.entry(30, new MissionMeta(6, "SQL_CITY", 60, 25)),
        Map.entry(31, new MissionMeta(7, "SQL_CITY", 25, 12)),
        Map.entry(32, new MissionMeta(7, "SQL_CITY", 25, 12)),
        Map.entry(33, new MissionMeta(7, "SQL_CITY", 25, 12)),
        Map.entry(34, new MissionMeta(7, "SQL_CITY", 30, 15)),
        Map.entry(35, new MissionMeta(7, "SQL_CITY", 80, 30)),
        Map.entry(36, new MissionMeta(8, "SQL_CITY", 25, 12)),
        Map.entry(37, new MissionMeta(8, "SQL_CITY", 30, 15)),
        Map.entry(38, new MissionMeta(8, "SQL_CITY", 25, 12)),
        Map.entry(39, new MissionMeta(8, "SQL_CITY", 30, 15)),
        Map.entry(40, new MissionMeta(8, "SQL_CITY", 90, 35)),
        Map.entry(41, new MissionMeta(9, "SQL_CITY", 25, 12)),
        Map.entry(42, new MissionMeta(9, "SQL_CITY", 25, 12)),
        Map.entry(43, new MissionMeta(9, "SQL_CITY", 30, 15)),
        Map.entry(44, new MissionMeta(9, "SQL_CITY", 30, 15)),
        Map.entry(45, new MissionMeta(9, "SQL_CITY", 110, 40)),
        Map.entry(46, new MissionMeta(10, "SQL_CITY", 35, 15)),
        Map.entry(47, new MissionMeta(10, "SQL_CITY", 35, 15)),
        Map.entry(48, new MissionMeta(10, "SQL_CITY", 40, 20)),
        Map.entry(49, new MissionMeta(10, "SQL_CITY", 40, 20)),
        Map.entry(50, new MissionMeta(10, "SQL_CITY", 200, 60))
    );

    public CodeVerseResource(CodeVerseDao dao) {
        this.dao = dao;
    }

    @GET
    @Path("/profile")
    @RolesAllowed({"CANDIDATE", "RECRUITER"})
    public Response getProfile(@Auth User user) {
        CodeVerseProfile profile = ensureProfile(user);
        List<MissionProgressRow> completed = dao.getCompletedMissions(user.getId());
        List<String> achievements = dao.getAchievements(user.getId());
        List<ActivityRow> activity = dao.getRecentActivity(user.getId());

        List<String> unlockedList = parseJsonList(profile.getUnlockedCosmetics());

        return Response.ok(Map.of(
            "profile", profile,
            "unlockedCosmetics", unlockedList,
            "completedMissions", completed,
            "achievements", achievements,
            "recentActivity", activity
        )).build();
    }

    @POST
    @Path("/character")
    @RolesAllowed({"CANDIDATE", "RECRUITER"})
    public Response saveCharacter(@Auth User user, CharacterRequest req) {
        if (req == null || req.getCharacterName() == null || req.getCharacterName().trim().length() < 2) {
            return Response.status(400).entity(Map.of("error", "Character name must be at least 2 characters.")).build();
        }
        String name = req.getCharacterName().trim();
        if (name.length() > 30) name = name.substring(0, 30);

        String base = safeChoice(req.getBaseStyle(), "forest-scout");
        String hair = safeChoice(req.getHairStyle(), "spiky-chestnut");
        String outfit = safeChoice(req.getOutfitStyle(), "emerald-tunic");
        String accessory = safeChoice(req.getAccessoryStyle(), "none");

        dao.upsertCharacter(
            user.getId(),
            name,
            base,
            hair,
            outfit,
            accessory,
            DEFAULT_UNLOCKED_COSMETICS,
            LocalDate.now().toString()
        );

        CodeVerseProfile updated = ensureProfile(user);
        return Response.ok(Map.of(
            "message", "Character saved successfully.",
            "profile", updated
        )).build();
    }

    @POST
    @Path("/missions/{missionId}/complete")
    @RolesAllowed({"CANDIDATE", "RECRUITER"})
    public Response completeMission(
        @Auth User user,
        @PathParam("missionId") int missionId,
        MissionCompleteRequest req
    ) {
        MissionMeta meta = MISSION_CATALOG.get(missionId);
        if (meta == null) {
            return Response.status(404).entity(Map.of("error", "Unknown mission ID: " + missionId)).build();
        }

        if (req == null || req.getSolutionBlocks() == null || req.getSolutionBlocks().isEmpty()) {
            return Response.status(400).entity(Map.of("error", "Solution instructions are required.")).build();
        }

        // Deterministic server-side verification across all 5 games (Levels 1-25)
        String validationErr = "LOGIC_MAZE".equals(meta.gameType())
            ? validateLogicMazeOnServer(missionId, req.getSolutionBlocks())
            : validateChapterMissionOnServer(missionId, meta.gameType(), req.getSolutionBlocks());
        if (validationErr != null) {
            return Response.status(400).entity(Map.of("error", validationErr)).build();
        }

        CodeVerseProfile profile = ensureProfile(user);

        // Enforce sequential unlocking within each chapter (chapter starts 1,6,11,16,21 open)
        if ((missionId % 5) != 1 && dao.countMissionCompleted(user.getId(), missionId - 1) == 0) {
            return Response.status(403).entity(Map.of("error", "Complete Level " + (missionId - 1) + " first to unlock this challenge.")).build();
        }

        String snapshotJson = "{}";
        try {
            snapshotJson = mapper.writeValueAsString(req.getSolutionBlocks());
        } catch (Exception ignored) {}

        int inserted = dao.insertMissionCompletion(
            user.getId(),
            missionId,
            meta.chapterId(),
            meta.gameType(),
            Math.max(1, req.getAttempts()),
            Math.max(1, req.getStepsTaken()),
            snapshotJson
        );

        if (inserted == 0) {
            return Response.ok(Map.of(
                "alreadyCompleted", true,
                "xpAwarded", 0,
                "coinsAwarded", 0,
                "newlyUnlockedAchievements", List.of(),
                "profile", profile
            )).build();
        }

        int xpAwarded = meta.xpReward();
        int coinsAwarded = meta.coinReward();
        String today = LocalDate.now().toString();

        dao.insertXpTx(user.getId(), xpAwarded, "MISSION_COMPLETE", "mission:" + missionId);
        dao.insertCoinTx(user.getId(), coinsAwarded, "MISSION_COMPLETE", "mission:" + missionId);

        List<String> newAchievements = new ArrayList<>();
        if (dao.unlockAchievement(user.getId(), "first_adventure") > 0) {
            newAchievements.add("first_adventure");
        }
        if ("OUTPUT_ORACLE".equals(meta.gameType()) && missionId == 5 && dao.unlockAchievement(user.getId(), "output_oracle") > 0) {
            newAchievements.add("output_oracle");
        }
        if ("DEBUG_MACHINE".equals(meta.gameType()) && dao.unlockAchievement(user.getId(), "debugging_beginner") > 0) {
            newAchievements.add("debugging_beginner");
        }
        if ("CODE_BUILDER".equals(meta.gameType()) && missionId == 15 && dao.unlockAchievement(user.getId(), "code_builder") > 0) {
            newAchievements.add("code_builder");
        }
        if ("MISSING_CODE".equals(meta.gameType()) && missionId == 20 && dao.unlockAchievement(user.getId(), "missing_code_master") > 0) {
            newAchievements.add("missing_code_master");
        }
        if ("LOGIC_MAZE".equals(meta.gameType()) && dao.unlockAchievement(user.getId(), "maze_explorer") > 0) {
            newAchievements.add("maze_explorer");
        }
        if (missionId == 25 && dao.unlockAchievement(user.getId(), "guardian_defeated") > 0) {
            newAchievements.add("guardian_defeated");
        }
        if ("SQL_CITY".equals(meta.gameType()) && dao.unlockAchievement(user.getId(), "sql_initiate") > 0) {
            newAchievements.add("sql_initiate");
        }
        if (missionId == 35 && dao.unlockAchievement(user.getId(), "clause_filter_pro") > 0) {
            newAchievements.add("clause_filter_pro");
        }
        if (missionId == 45 && dao.unlockAchievement(user.getId(), "vault_accountant") > 0) {
            newAchievements.add("vault_accountant");
        }
        if (missionId == 50 && dao.unlockAchievement(user.getId(), "citadel_architect") > 0) {
            newAchievements.add("citadel_architect");
        }
        if ((missionId % 5) == 0) {
            xpAwarded += 100;
            coinsAwarded += 50;
            dao.insertXpTx(user.getId(), 100, "CHAPTER_COMPLETE", "chapter:" + meta.chapterId());
            dao.insertCoinTx(user.getId(), 50, "CHAPTER_COMPLETE", "chapter:" + meta.chapterId());
        }
        long pfCleared = dao.getCompletedMissions(user.getId()).stream().filter(m -> m.getMissionId() <= 25).count();
        if (pfCleared >= 25 && dao.unlockAchievement(user.getId(), "python_forest_explorer") > 0) {
            newAchievements.add("python_forest_explorer");
        }

        int totalXp = profile.getXp() + xpAwarded;
        int newLevel = 1 + (totalXp / 100);
        int totalCoins = profile.getCoins() + coinsAwarded;
        int nextStreak = computeNextStreak(profile.getLastActiveDate(), profile.getStreakDays(), today);

        dao.updateProgressStats(user.getId(), totalXp, newLevel, totalCoins, nextStreak, today);
        dao.recordDailyActivity(user.getId(), today, xpAwarded);

        CodeVerseProfile updated = ensureProfile(user);
        return Response.ok(Map.of(
            "alreadyCompleted", false,
            "xpAwarded", xpAwarded,
            "coinsAwarded", coinsAwarded,
            "newlyUnlockedAchievements", newAchievements,
            "profile", updated,
            "completedMissions", dao.getCompletedMissions(user.getId()),
            "achievements", dao.getAchievements(user.getId())
        )).build();
    }

    @POST
    @Path("/cosmetics/unlock")
    @RolesAllowed({"CANDIDATE", "RECRUITER"})
    public Response unlockCosmetic(@Auth User user, CosmeticUnlockRequest req) {
        if (req == null || req.getCosmeticId() == null) {
            return Response.status(400).entity(Map.of("error", "Cosmetic ID is required.")).build();
        }
        String cosmeticId = req.getCosmeticId().trim();
        Integer price = COSMETIC_PRICES.get(cosmeticId);
        if (price == null) {
            return Response.status(404).entity(Map.of("error", "Unknown cosmetic item.")).build();
        }

        CodeVerseProfile profile = ensureProfile(user);
        List<String> unlocked = new ArrayList<>(parseJsonList(profile.getUnlockedCosmetics()));
        if (unlocked.contains(cosmeticId)) {
            return Response.ok(Map.of("message", "Already unlocked.", "profile", profile, "unlockedCosmetics", unlocked)).build();
        }
        if (profile.getCoins() < price) {
            return Response.status(400).entity(Map.of("error", "Not enough coins. Earn more by completing missions!")).build();
        }

        int newCoins = profile.getCoins() - price;
        unlocked.add(cosmeticId);
        try {
            dao.updateCosmetics(user.getId(), newCoins, mapper.writeValueAsString(unlocked));
            dao.insertCoinTx(user.getId(), -price, "COSMETIC_PURCHASE", cosmeticId);
        } catch (Exception e) {
            return Response.status(500).entity(Map.of("error", "Failed to save purchase.")).build();
        }

        return Response.ok(Map.of(
            "message", "Cosmetic unlocked!",
            "profile", ensureProfile(user),
            "unlockedCosmetics", unlocked
        )).build();
    }

    @PUT
    @Path("/settings")
    @RolesAllowed({"CANDIDATE", "RECRUITER"})
    public Response updateSettings(@Auth User user, SettingsRequest req) {
        ensureProfile(user);
        dao.updateSoundSetting(user.getId(), req != null && req.isSoundEnabled());
        return Response.ok(Map.of("soundEnabled", req != null && req.isSoundEnabled())).build();
    }

    private CodeVerseProfile ensureProfile(User user) {
        Optional<CodeVerseProfile> existing = dao.getProfile(user.getId());
        if (existing.isPresent()) {
            return existing.get();
        }
        String fallbackName = user.getName() != null && !user.getName().isBlank() ? user.getName() : "Ranger";
        dao.upsertCharacter(
            user.getId(),
            fallbackName,
            "forest-scout",
            "spiky-chestnut",
            "emerald-tunic",
            "none",
            DEFAULT_UNLOCKED_COSMETICS,
            LocalDate.now().toString()
        );
        return dao.getProfile(user.getId()).orElseThrow();
    }

    private String safeChoice(String val, String fallback) {
        if (val == null || val.isBlank() || val.length() > 40) return fallback;
        return val.trim();
    }

    private List<String> parseJsonList(String json) {
        if (json == null || json.isBlank()) return List.of();
        try {
            return mapper.readValue(json, new TypeReference<List<String>>() {});
        } catch (Exception e) {
            return List.of();
        }
    }

    private int computeNextStreak(String lastDate, int currentStreak, String today) {
        if (lastDate == null || lastDate.isBlank()) return 1;
        if (lastDate.equals(today)) return Math.max(1, currentStreak);
        try {
            LocalDate prev = LocalDate.parse(lastDate);
            LocalDate now = LocalDate.parse(today);
            if (prev.plusDays(1).equals(now)) {
                return currentStreak + 1;
            }
        } catch (Exception ignored) {}
        return 1;
    }

    private String validateChapterMissionOnServer(
        int missionId,
        String gameType,
        List<Map<String, Object>> payloadBlocks
    ) {
        if (payloadBlocks == null || payloadBlocks.isEmpty()) {
            return "Solution payload is required.";
        }
        Map<String, Object> entry = payloadBlocks.get(0);

        switch (gameType) {
            case "OUTPUT_ORACLE" -> {
                String expected = switch (missionId) {
                    case 1 -> "Hello Forest";
                    case 2 -> "20";
                    case 3 -> "Go Oak";
                    case 4 -> "16";
                    case 5 -> "15";
                    default -> null;
                };
                String submitted = String.valueOf(entry.getOrDefault("value", ""));
                return expected != null && expected.equals(submitted) ? null : "Predicted output does not match console result.";
            }
            case "DEBUG_MACHINE" -> {
                Object lineObj = entry.get("lineIndex");
                int lineIdx = lineObj instanceof Number n ? n.intValue() : -1;
                String patchId = String.valueOf(entry.getOrDefault("patchId", ""));
                String expectedPatch = (missionId == 6) ? "p2" : "p1";
                if (lineIdx != 1 || !expectedPatch.equals(patchId)) {
                    return "Machine patch did not resolve the active fault.";
                }
                return null;
            }
            case "CODE_BUILDER" -> {
                List<String> expectedIds = switch (missionId) {
                    case 11 -> List.of("plank1", "plank2", "cross");
                    case 12 -> List.of("decl", "build", "cross");
                    case 13 -> List.of("gate", "plank", "cross");
                    case 14 -> List.of("loop", "body", "cross");
                    case 15 -> List.of("vars", "loop", "body", "cross");
                    default -> List.of();
                };
                Object idsObj = entry.get("ids");
                if (!(idsObj instanceof List<?> rawList)) return "Missing sequence ids.";
                List<String> submittedIds = rawList.stream().map(String::valueOf).toList();
                return expectedIds.equals(submittedIds) ? null : "Bridge instruction sequence is out of order.";
            }
            case "MISSING_CODE" -> {
                List<String> expectedTokens = switch (missionId) {
                    case 16 -> List.of("name");
                    case 17 -> List.of("range");
                    case 18 -> List.of("<=");
                    case 19 -> List.of("+=", "return");
                    case 20 -> List.of("def", "and", "True");
                    default -> List.of();
                };
                Object slotsObj = entry.get("slots");
                if (!(slotsObj instanceof List<?> rawList)) return "Missing scroll tokens.";
                List<String> submitted = rawList.stream().map(String::valueOf).toList();
                return expectedTokens.equals(submitted) ? null : "Filled tokens do not satisfy scroll spell.";
            }
            case "SQL_CITY" -> {
                String expectedSql = switch (missionId) {
                    case 26 -> "SELECT * FROM citizens";
                    case 27 -> "SELECT name, guild FROM citizens";
                    case 28 -> "SELECT item_name, price FROM market";
                    case 29 -> "SELECT DISTINCT guild FROM citizens";
                    case 30 -> "SELECT name, rank_tier FROM guards";
                    case 31 -> "SELECT * FROM citizens WHERE guild = 'Rangers'";
                    case 32 -> "SELECT name, coins FROM citizens WHERE coins >= 100";
                    case 33 -> "SELECT title, reward FROM quests WHERE status = 'OPEN'";
                    case 34 -> "SELECT name FROM guards WHERE level > 5 AND city = 'Citadel'";
                    case 35 -> "SELECT id, suspect FROM logs WHERE risk > 8 AND flagged = 1";
                    case 36 -> "SELECT name, coins FROM citizens ORDER BY coins DESC";
                    case 37 -> "SELECT name, xp FROM citizens ORDER BY xp DESC LIMIT 3";
                    case 38 -> "SELECT name, guild FROM citizens ORDER BY name ASC";
                    case 39 -> "SELECT item_name, price FROM market ORDER BY price ASC LIMIT 2";
                    case 40 -> "SELECT name, xp FROM citizens WHERE guild = 'Rangers' ORDER BY xp DESC LIMIT 2";
                    case 41 -> "SELECT COUNT(*) FROM citizens";
                    case 42 -> "SELECT SUM(coins) FROM citizens";
                    case 43 -> "SELECT guild, COUNT(*) FROM citizens GROUP BY guild";
                    case 44 -> "SELECT category, SUM(price) FROM market GROUP BY category";
                    case 45 -> "SELECT guild, AVG(xp) FROM citizens GROUP BY guild";
                    case 46 -> "SELECT citizens.name, orders.item FROM citizens INNER JOIN orders ON citizens.id = orders.citizen_id";
                    case 47 -> "SELECT citizens.name, guilds.hall FROM citizens INNER JOIN guilds ON citizens.guild = guilds.name";
                    case 48 -> "SELECT citizens.name, orders.amount FROM citizens INNER JOIN orders ON citizens.id = orders.citizen_id WHERE orders.amount >= 50";
                    case 49 -> "SELECT citizens.name, orders.item FROM citizens INNER JOIN orders ON citizens.id = orders.citizen_id ORDER BY orders.amount DESC LIMIT 2";
                    case 50 -> "SELECT guilds.hall, COUNT(*) FROM citizens INNER JOIN guilds ON citizens.guild = guilds.name GROUP BY guilds.hall";
                    default -> null;
                };
                if (expectedSql == null) return "Unsupported SQL mission.";
                String rawSql = String.valueOf(entry.getOrDefault("sql", ""));
                String normActual = rawSql.replaceAll(";+\\s*$", "").replaceAll("\\s+", " ").trim().toLowerCase();
                String normExpected = expectedSql.replaceAll("\\s+", " ").trim().toLowerCase();
                return normExpected.equals(normActual) ? null : "Submitted SQL query does not match Citadel expectations.";
            }
            default -> {
                return "Unsupported game type.";
            }
        }
    }

    /**
     * Authoritative deterministic server-side maze simulator for Levels 21-25.
     * Grid characters:
     * '#' = Wall, '.' = Path, 'S' = Start, 'E' = Exit Portal,
     * 'K' = Key, 'D' = Locked Door, 'T' = Spike Trap, 'G' = Gem
     */
    private String validateLogicMazeOnServer(int missionId, List<Map<String, Object>> blocks) {
        String[] grid;
        int startDir; // 0=N, 1=E, 2=S, 3=W
        boolean requireGem = false;

        switch (missionId) {
            case 21 -> { // First Steps: 6x5
                grid = new String[]{
                    "######",
                    "#S..E#",
                    "#.##.#",
                    "#....#",
                    "######"
                };
                startDir = 1;
            }
            case 22 -> { // The Key Hunt: collect K, open D, reach E
                grid = new String[]{
                    "#######",
                    "#S.K#.#",
                    "###.#.#",
                    "#..D.E#",
                    "#######"
                };
                startDir = 1;
            }
            case 23 -> { // Trap Escape: dodge T spikes + collect G
                grid = new String[]{
                    "#######",
                    "#S.T.E#",
                    "#.#.#.#",
                    "#..G..#",
                    "#######"
                };
                startDir = 1;
                requireGem = true;
            }
            case 24 -> { // Endless Corridor: long L-corridor loop challenge
                grid = new String[]{
                    "#########",
                    "#S......#",
                    "#######.#",
                    "#.......#",
                    "#.#######",
                    "#......E#",
                    "#########"
                };
                startDir = 1;
            }
            case 25 -> { // Guardian's Challenge Boss: collect K, dodge T, unlock D, reach E
                grid = new String[]{
                    "#########",
                    "#S..T.K.#",
                    "#.#.#.###",
                    "#..G..D.#",
                    "#####.#.#",
                    "#T....#E#",
                    "#########"
                };
                startDir = 1;
                requireGem = true;
            }
            default -> {
                return "Unsupported maze level.";
            }
        }

        int rows = grid.length;
        int cols = grid[0].length();
        char[][] map = new char[rows][cols];
        int px = 1, py = 1;
        for (int r = 0; r < rows; r++) {
            for (int c = 0; c < cols; c++) {
                map[r][c] = grid[r].charAt(c);
                if (map[r][c] == 'S') {
                    px = c;
                    py = r;
                }
            }
        }

        // Flatten instruction blocks (supports repeat & if_obstacle_turn_right)
        int[] state = new int[]{px, py, startDir, 0, 0}; // x, y, dir, keys, gems
        int[] steps = new int[]{0};
        String err = executeServerBlocks(blocks, map, state, steps, 0);
        if (err != null) return err;

        if (requireGem && state[4] == 0) {
            return "Collect the glowing crystal gem before exiting!";
        }
        if (map[state[1]][state[0]] != 'E') {
            return "Your code finished before reaching the Exit Portal.";
        }
        return null;
    }

    private String executeServerBlocks(
        List<Map<String, Object>> blocks,
        char[][] map,
        int[] state,
        int[] steps,
        int depth
    ) {
        if (depth > 3) return "Nesting depth exceeded.";
        int[] dx = {0, 1, 0, -1};
        int[] dy = {-1, 0, 1, 0};

        for (Map<String, Object> block : blocks) {
            String op = String.valueOf(block.getOrDefault("op", ""));
            if (steps[0]++ > 120) return "Instruction limit reached (possible infinite loop).";

            switch (op) {
                case "move_forward" -> {
                    int nx = state[0] + dx[state[2]];
                    int ny = state[1] + dy[state[2]];
                    if (ny < 0 || ny >= map.length || nx < 0 || nx >= map[0].length || map[ny][nx] == '#') {
                        return "Ran into a stone wall!";
                    }
                    if (map[ny][nx] == 'D') {
                        if (state[3] <= 0) return "Hit a locked door without a key!";
                        state[3]--;
                        map[ny][nx] = '.';
                    }
                    state[0] = nx;
                    state[1] = ny;
                    if (map[ny][nx] == 'T') {
                        return "Stepped onto a spike trap!";
                    }
                    if (map[ny][nx] == 'K') {
                        state[3]++;
                        map[ny][nx] = '.';
                    } else if (map[ny][nx] == 'G') {
                        state[4]++;
                        map[ny][nx] = '.';
                    }
                }
                case "turn_left" -> state[2] = (state[2] + 3) % 4;
                case "turn_right" -> state[2] = (state[2] + 1) % 4;
                case "collect_item" -> {
                    char tile = map[state[1]][state[0]];
                    if (tile == 'K') {
                        state[3]++;
                        map[state[1]][state[0]] = '.';
                    } else if (tile == 'G') {
                        state[4]++;
                        map[state[1]][state[0]] = '.';
                    }
                }
                case "if_obstacle_turn_right" -> {
                    int nx = state[0] + dx[state[2]];
                    int ny = state[1] + dy[state[2]];
                    boolean blocked = ny < 0 || ny >= map.length || nx < 0 || nx >= map[0].length
                        || map[ny][nx] == '#' || map[ny][nx] == 'T' || (map[ny][nx] == 'D' && state[3] <= 0);
                    if (blocked) {
                        state[2] = (state[2] + 1) % 4;
                    }
                }
                case "if_obstacle_turn_left" -> {
                    int nx = state[0] + dx[state[2]];
                    int ny = state[1] + dy[state[2]];
                    boolean blocked = ny < 0 || ny >= map.length || nx < 0 || nx >= map[0].length
                        || map[ny][nx] == '#' || map[ny][nx] == 'T' || (map[ny][nx] == 'D' && state[3] <= 0);
                    if (blocked) {
                        state[2] = (state[2] + 3) % 4;
                    }
                }
                case "repeat" -> {
                    int count = 2;
                    Object cntObj = block.get("count");
                    if (cntObj instanceof Number n) count = Math.max(1, Math.min(12, n.intValue()));
                    @SuppressWarnings("unchecked")
                    List<Map<String, Object>> children = (List<Map<String, Object>>) block.get("children");
                    if (children != null) {
                        for (int i = 0; i < count; i++) {
                            String err = executeServerBlocks(children, map, state, steps, depth + 1);
                            if (err != null) return err;
                        }
                    }
                }
                default -> {
                    return "Unknown instruction: " + op;
                }
            }
        }
        return null;
    }
}
