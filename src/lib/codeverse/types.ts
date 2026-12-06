export type GameType =
  | "OUTPUT_ORACLE"
  | "DEBUG_MACHINE"
  | "CODE_BUILDER"
  | "MISSING_CODE"
  | "LOGIC_MAZE";

export type CharacterBaseStyle = "forest-scout" | "oak-guardian";
export type HairStyle = "spiky-chestnut" | "braided-willow" | "flame-hair";
export type OutfitStyle = "emerald-tunic" | "sky-cloak" | "arcane-robe" | "azure-hood";
export type AccessoryStyle = "none" | "oak-glasses" | "compass-satchel" | "golden-crown";

export interface CharacterAppearance {
  characterName: string;
  baseStyle: CharacterBaseStyle;
  hairStyle: HairStyle;
  outfitStyle: OutfitStyle;
  accessoryStyle: AccessoryStyle;
}

export interface CodeVerseProfile {
  userId: number;
  characterName: string;
  baseStyle: CharacterBaseStyle;
  hairStyle: HairStyle;
  outfitStyle: OutfitStyle;
  accessoryStyle: AccessoryStyle;
  xp: number;
  level: number;
  coins: number;
  currentWorld: string;
  currentChapter: number;
  streakDays: number;
  lastActiveDate?: string;
  soundEnabled: boolean;
  unlockedCosmetics: string[];
  updatedAt?: string;
}

export interface MissionProgressItem {
  missionId: number;
  chapterId: number;
  gameType: GameType;
  status: "COMPLETED";
  attempts: number;
  bestSteps: number;
  completedAt?: string;
}

export interface ActivityItem {
  activityDate: string;
  missionsCompleted: number;
  xpEarned: number;
}

export interface CodeVerseDashboardData {
  profile: CodeVerseProfile;
  unlockedCosmetics: string[];
  completedMissions: MissionProgressItem[];
  achievements: string[];
  recentActivity: ActivityItem[];
}

export type Direction = 0 | 1 | 2 | 3; // 0=North, 1=East, 2=South, 3=West

export type MazeBlockOp =
  | "move_forward"
  | "turn_left"
  | "turn_right"
  | "collect_item"
  | "if_obstacle_turn_right"
  | "if_obstacle_turn_left"
  | "repeat";

export interface MazeInstructionBlock {
  id: string;
  op: MazeBlockOp;
  count?: number; // for repeat
  children?: MazeInstructionBlock[]; // for repeat
}

export interface MazeLevelDefinition {
  missionId: number;
  chapterId: number;
  levelNumber: number; // 21-25
  title: string;
  difficulty: "Intermediate" | "Boss Challenge";
  learningConcept: string;
  conceptSummary: string;
  practicalExample: string;
  missionIntro: string;
  objective: string;
  instructions: string;
  hint: string;
  successExplanation: string;
  commonMistakeNote: string;
  xpReward: number;
  coinReward: number;
  isBoss?: boolean;
  grid: string[];
  startDir: Direction;
  requireGem?: boolean;
  availableBlocks: MazeBlockOp[];
  maxBlocksRecommended: number;
}

export interface MazeTraceStep {
  x: number;
  y: number;
  dir: Direction;
  op: MazeBlockOp;
  event?: "move" | "turn" | "pickup_key" | "pickup_gem" | "unlock_door" | "hit_wall" | "hit_trap" | "locked_door" | "exit_reached" | "avoid_obstacle";
  message: string;
}

export interface MazeSimulationResult {
  success: boolean;
  error?: string;
  stepsTaken: number;
  trace: MazeTraceStep[];
  pythonPreviewLines: string[];
}

export type GenericSolutionBlock = Record<string, string | number | string[] | boolean>;

export interface BaseEducationalMission {
  missionId: number;
  chapterId: number;
  levelNumber: number;
  gameType: GameType;
  title: string;
  difficulty: "Beginner" | "Intermediate" | "Boss Challenge";
  learningConcept: string;
  conceptSummary: string;
  practicalExample: string;
  missionIntro: string;
  objective: string;
  hint: string;
  successExplanation: string;
  commonMistakeNote: string;
  xpReward: number;
  coinReward: number;
  isBoss?: boolean;
}

export interface OutputOracleLevel extends BaseEducationalMission {
  gameType: "OUTPUT_ORACLE";
  codeLines: string[];
  outputChoices: string[];
  expectedOutput: string;
}

export interface DebugPatchOption {
  id: string;
  label: string;
  fixedLine: string;
}

export interface DebugMachineLevel extends BaseEducationalMission {
  gameType: "DEBUG_MACHINE";
  machineName: string;
  codeLines: string[];
  bugLineIndex: number; // 0-based index
  patches: DebugPatchOption[];
  correctPatchId: string;
}

export interface CodeBuilderBlock {
  id: string;
  code: string;
  label: string;
}

export interface CodeBuilderLevel extends BaseEducationalMission {
  gameType: "CODE_BUILDER";
  bridgeGapCount: number;
  scenarioLabel: string;
  availableSnippets: CodeBuilderBlock[];
  expectedSequenceIds: string[];
}

export interface MissingCodeLevel extends BaseEducationalMission {
  gameType: "MISSING_CODE";
  scrollTitle: string;
  templateLines: string[]; // uses {{0}}, {{1}} placeholders
  slotChoices: string[][];
  expectedTokens: string[];
}
