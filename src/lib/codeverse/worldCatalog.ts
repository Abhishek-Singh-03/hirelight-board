import { GameType } from "./types";

export interface ChapterDefinition {
  id: number;
  title: string;
  theme: string;
  gameType: GameType;
  gameName: string;
  levelsRange: string;
  isPlayableNow: boolean;
  description: string;
}

export const PYTHON_FOREST_CHAPTERS: ChapterDefinition[] = [
  {
    id: 1,
    title: "The Awakening",
    theme: "Variables & Basic Output",
    gameType: "OUTPUT_ORACLE",
    gameName: "Output Oracle",
    levelsRange: "Levels 1–5",
    isPlayableNow: true,
    description: "Restore ancient forest energy machines by predicting Python print() and variable outputs.",
  },
  {
    id: 2,
    title: "The Broken Workshop",
    theme: "Debugging & Conditions",
    gameType: "DEBUG_MACHINE",
    gameName: "Debug the Machine",
    levelsRange: "Levels 6–10",
    isPlayableNow: true,
    description: "Partner with Byte the robot mechanic to spot and repair syntax and logic bugs.",
  },
  {
    id: 3,
    title: "The Bridge of Logic",
    theme: "Instruction Sequences & Loops",
    gameType: "CODE_BUILDER",
    gameName: "Code Builder",
    levelsRange: "Levels 11–15",
    isPlayableNow: true,
    description: "Arrange code blocks to rebuild bridges and open enchanted forest gates.",
  },
  {
    id: 4,
    title: "The Ancient Library",
    theme: "Completing Programs & Functions",
    gameType: "MISSING_CODE",
    gameName: "Missing Code",
    levelsRange: "Levels 16–20",
    isPlayableNow: true,
    description: "Fill in missing Python statements on ancient library scrolls with Pip.",
  },
  {
    id: 5,
    title: "The Guardian's Maze",
    theme: "Problem Solving & Combined Logic",
    gameType: "LOGIC_MAZE",
    gameName: "Logic Maze",
    levelsRange: "Levels 21–25",
    isPlayableNow: true,
    description: "Program your hero through walls, keys, traps, loops, and defeat the Maze Guardian!",
  },
];

export interface FutureRegionDefinition {
  id: string;
  name: string;
  language: string;
  tagline: string;
}

export const FUTURE_WORLDS: FutureRegionDefinition[] = [
  { id: "java-kingdom", name: "Java Kingdom", language: "Java", tagline: "Fortress of Classes & Objects" },
  { id: "cpp-mountains", name: "C++ Mountains", language: "C++", tagline: "Peaks of Pointers & Memory" },
  { id: "js-islands", name: "JavaScript Islands", language: "JavaScript", tagline: "Archipelago of Async & Events" },
];

export const SQL_CITY_CHAPTERS: Array<{
  id: number;
  title: string;
  theme: string;
  gameName: string;
  levelsRange: string;
  description: string;
}> = [
  {
    id: 6,
    title: "The Hall of Records",
    theme: "SELECT & DISTINCT Queries",
    gameName: "Table Seeker",
    levelsRange: "Levels 1–5",
    description: "Inspect citizen ledgers, pick specific columns, and remove duplicates with DISTINCT.",
  },
  {
    id: 7,
    title: "The Filter Gates",
    theme: "WHERE Conditions & Operators",
    gameName: "Clause Filter",
    levelsRange: "Levels 6–10",
    description: "Filter exact rows using equality, numeric comparisons, and AND conditions.",
  },
  {
    id: 8,
    title: "Order Plaza",
    theme: "ORDER BY & LIMIT Ranking",
    gameName: "Ledger Sorter",
    levelsRange: "Levels 11–15",
    description: "Sort vaults highest-to-lowest or alphabetically and isolate top records with LIMIT.",
  },
  {
    id: 9,
    title: "The Vault Counters",
    theme: "COUNT, SUM, AVG & GROUP BY",
    gameName: "Vault Aggregator",
    levelsRange: "Levels 16–20",
    description: "Summarize entire tables and audit guild metrics with aggregate functions.",
  },
  {
    id: 10,
    title: "The Relational Citadel",
    theme: "INNER JOIN Multi-Table Queries",
    gameName: "Citadel Joins",
    levelsRange: "Levels 21–25",
    description: "Link citizens, orders, and guild halls together and defeat the High Archivist!",
  },
];

export interface AchievementDefinition {
  id: string;
  title: string;
  description: string;
}

export const ACHIEVEMENTS_CATALOG: AchievementDefinition[] = [
  { id: "first_adventure", title: "First Adventure", description: "Complete your first coding mission in Python Forest." },
  { id: "maze_explorer", title: "Maze Explorer", description: "Navigate a Logic Maze puzzle using Python instruction blocks." },
  { id: "guardian_defeated", title: "Guardian Defeated", description: "Conquer Level 25 and defeat the Maze Guardian Boss." },
  { id: "output_oracle", title: "Output Oracle", description: "Master Output Oracle challenges in Chapter 1." },
  { id: "debugging_beginner", title: "Debugging Beginner", description: "Repair your first broken machine with Byte." },
  { id: "code_builder", title: "Code Builder", description: "Construct working code sequences across the river." },
  { id: "missing_code_master", title: "Missing Code Master", description: "Restore ancient Python scrolls in the Library." },
  { id: "python_forest_explorer", title: "Python Forest Explorer", description: "Complete all 25 missions in Python Forest." },
  { id: "sql_initiate", title: "Citadel Clerk", description: "Execute your first winning query inside SQL City." },
  { id: "clause_filter_pro", title: "Gatekeeper's Lens", description: "Master WHERE filtering across the Citadel gates." },
  { id: "vault_accountant", title: "Vault Accountant", description: "Complete SQL aggregation audits with GROUP BY." },
  { id: "citadel_architect", title: "Citadel Architect", description: "Master INNER JOIN & conquer Level 25 of SQL City." },
];

export interface CosmeticItem {
  id: string;
  category: "base" | "hair" | "outfit" | "accessory";
  name: string;
  price: number; // 0 = starter free item
}

export const COSMETICS_CATALOG: CosmeticItem[] = [
  { id: "forest-scout", category: "base", name: "Forest Scout", price: 0 },
  { id: "oak-guardian", category: "base", name: "Oak Apprentice", price: 0 },

  { id: "spiky-chestnut", category: "hair", name: "Chestnut Spikes", price: 0 },
  { id: "braided-willow", category: "hair", name: "Willow Braid", price: 0 },
  { id: "flame-hair", category: "hair", name: "Amber Crest", price: 20 },

  { id: "emerald-tunic", category: "outfit", name: "Emerald Tunic", price: 0 },
  { id: "sky-cloak", category: "outfit", name: "Sky Ranger Cloak", price: 0 },
  { id: "azure-hood", category: "outfit", name: "Azure Hood", price: 30 },
  { id: "arcane-robe", category: "outfit", name: "Arcane Sage Coat", price: 35 },

  { id: "none", category: "accessory", name: "No Accessory", price: 0 },
  { id: "oak-glasses", category: "accessory", name: "Scholar Spectacles", price: 0 },
  { id: "compass-satchel", category: "accessory", name: "Brass Compass", price: 25 },
  { id: "golden-crown", category: "accessory", name: "Guardian Circlet", price: 40 },
];
