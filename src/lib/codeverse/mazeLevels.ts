import { MazeLevelDefinition } from "./types";

export const LOGIC_MAZE_LEVELS: MazeLevelDefinition[] = [
  {
    missionId: 21,
    chapterId: 5,
    levelNumber: 21,
    title: "First Steps",
    difficulty: "Intermediate",
    learningConcept: "Sequential Execution",
    conceptSummary:
      "Programs execute instructions strictly in order from top to bottom. Every step and turn must match the exact layout of the path ahead.",
    practicalExample: `move_forward()\nmove_forward()\nturn_right()`,
    missionIntro:
      "Elder Oak opens the mossy stone archway to the Guardian's Maze. Start by walking straight across the sunlit corridor to the glowing portal.",
    objective: "Reach the Exit Portal without touching the stone walls.",
    instructions:
      "Arrange movement blocks in order. Your character starts facing East (right). Press Run Code to watch your ranger follow each instruction step-by-step.",
    hint: "Count the stone path tiles between your hero (S) and the Exit Portal (E): you need three forward moves!",
    successExplanation:
      "Sequential instructions run one after another in exact order. Getting the exact step count right is the foundation of every algorithm.",
    commonMistakeNote:
      "Adding an extra move_forward() crashes into the east wall, while stopping early leaves you one tile short of the portal.",
    xpReward: 20,
    coinReward: 10,
    grid: [
      "######",
      "#S..E#",
      "#.##.#",
      "#....#",
      "######",
    ],
    startDir: 1,
    availableBlocks: ["move_forward", "turn_left", "turn_right"],
    maxBlocksRecommended: 4,
  },
  {
    missionId: 22,
    chapterId: 5,
    levelNumber: 22,
    title: "The Key Hunt",
    difficulty: "Intermediate",
    learningConcept: "State & Preconditions",
    conceptSummary:
      "Some actions only succeed after a prerequisite state is met — just like a variable must hold a key before unlocking a gate.",
    practicalExample: `move_forward()\n# Collect brass key at tile K\nturn_right()\nmove_forward()  # Unlocks door D`,
    missionIntro:
      "Pip spots a heavy iron gate blocking the southern tunnel! Grab the brass key on the upper ledge before marching down to unlock the door.",
    objective: "Collect the Brass Key, unlock the Iron Door, and reach the Exit Portal.",
    instructions:
      "Move East to pick up the Brass Key automatically, turn South to pass through the Iron Door, then turn East to enter the Exit Portal.",
    hint: "Walk East twice to pick up the key, turn right (South), walk forward twice through the door, then turn left (East) and walk twice.",
    successExplanation:
      "State tracks what your program currently holds (keys = 1). Walking onto the key updates your inventory state so the locked door can open.",
    commonMistakeNote:
      "Walking directly south or trying to pass a locked door while keys == 0 causes your ranger to bounce off the gate.",
    xpReward: 20,
    coinReward: 10,
    grid: [
      "#######",
      "#S.K#.#",
      "###.#.#",
      "#..D.E#",
      "#######",
    ],
    startDir: 1,
    availableBlocks: ["move_forward", "turn_left", "turn_right", "collect_item"],
    maxBlocksRecommended: 9,
  },
  {
    missionId: 23,
    chapterId: 5,
    levelNumber: 23,
    title: "Trap Escape",
    difficulty: "Intermediate",
    learningConcept: "Conditional Decisions & Safety",
    conceptSummary:
      "Conditional logic lets programs inspect the environment and take a safer alternate branch instead of walking straight into danger.",
    practicalExample: `if obstacle_ahead():\n    turn_right()\nmove_forward()`,
    missionIntro:
      "Byte warns of ancient spike traps hidden along the direct upper bridge! Route through the lower chamber, claim the Crystal Gem, and rise safely to the exit.",
    objective: "Avoid all Spike Traps, collect the Crystal Gem, and reach the Exit Portal.",
    instructions:
      "Guide your ranger south around the spike trap, cross the lower chamber to collect the glowing Crystal Gem, and climb back up to the portal.",
    hint: "Turn right (South) immediately at the start! Walk 2 steps down, turn left (East), walk 4 steps across the gem, turn left (North), and walk 2 steps up.",
    successExplanation:
      "Smart routing and conditional checks prevent runtime failures (like spike traps) while ensuring side objectives like the Crystal Gem are completed.",
    commonMistakeNote:
      "Walking straight East on row 1 hits the spike trap. Always inspect hazards before choosing the shortest geometric path.",
    xpReward: 30,
    coinReward: 15,
    requireGem: true,
    grid: [
      "#######",
      "#S.T.E#",
      "#.#.#.#",
      "#..G..#",
      "#######",
    ],
    startDir: 1,
    availableBlocks: [
      "move_forward",
      "turn_left",
      "turn_right",
      "if_obstacle_turn_right",
      "if_obstacle_turn_left",
    ],
    maxBlocksRecommended: 12,
  },
  {
    missionId: 24,
    chapterId: 5,
    levelNumber: 24,
    title: "Endless Corridor",
    difficulty: "Intermediate",
    learningConcept: "For Loops (`for _ in range(N)`)",
    conceptSummary:
      "Instead of duplicating the same move_forward() block 18 times, a loop executes a group of instructions N times cleanly.",
    practicalExample: `for _ in range(6):\n    move_forward()`,
    missionIntro:
      "The serpentine stone corridor stretches deep beneath Python Forest. Use Repeat Loop blocks to traverse long hallways with minimal code!",
    objective: "Use Repeat blocks to navigate the winding S-corridor and reach the Exit Portal.",
    instructions:
      "Add a Repeat block, choose how many times it repeats (e.g. 6x), and place Move Forward inside it. Combine loops with turns at each corner.",
    hint: "Each horizontal corridor is 6 forward steps! Use Repeat(6) -> Move Forward, then Turn Right, 2 steps down, Turn Right, Repeat(6), Turn Left, 2 steps down, Turn Left, Repeat(6).",
    successExplanation:
      "Loops eliminate repetitive code (DRY — Don't Repeat Yourself). One loop block replaced 18 separate forward instructions!",
    commonMistakeNote:
      "Off-by-one errors happen when a loop runs 5 or 7 times instead of 6. Count the tiles from center to center carefully.",
    xpReward: 30,
    coinReward: 15,
    grid: [
      "#########",
      "#S......#",
      "#######.#",
      "#.......#",
      "#.#######",
      "#......E#",
      "#########",
    ],
    startDir: 1,
    availableBlocks: ["repeat", "move_forward", "turn_left", "turn_right"],
    maxBlocksRecommended: 12,
  },
  {
    missionId: 25,
    chapterId: 5,
    levelNumber: 25,
    title: "Guardian's Challenge",
    difficulty: "Boss Challenge",
    learningConcept: "Combined Loops, State & Hazard Logic",
    conceptSummary:
      "Master algorithms combine sequential moves, loops, state tracking (keys and gems), and obstacle avoidance into one cohesive solution.",
    practicalExample: `for _ in range(2):\n    move_forward()\n# Collect Gem, fetch Key, unlock Gate!`,
    missionIntro:
      "You stand before the Stone Maze Guardian! Collect the Crystal Gem in the central hall, weave north past the spike trap to claim the Brass Key, return to unlock the Guardian Gate, and escape through the portal.",
    objective:
      "Boss Encounter: Collect the Crystal Gem, fetch the Brass Key, unlock the Guardian Door, avoid Spike Traps, and reach the Exit Portal.",
    instructions:
      "Plan your full expedition carefully. You can backtrack through open corridors after picking up the key!",
    hint: "Start facing East: move 2 steps -> Turn Right -> move 2 steps South onto Gem (3,3) -> Turn Left -> move 2 steps East -> Turn Left -> move 2 steps North -> Turn Right -> move 1 step East onto Key (6,1) -> Turn 180° (2x Turn Left) -> move 1 West -> Turn Left -> move 2 South -> Turn Left -> move 2 East through Door -> Turn Right -> move 2 South to Exit!",
    successExplanation:
      "Victory! You defeated the Maze Guardian by combining navigation, state collection, backtracking, loops, and hazard avoidance into a single bug-free Python sequence.",
    commonMistakeNote:
      "Rushing straight to the key without grabbing the Crystal Gem first, or forgetting that there is a wall below the key forcing a quick West-South backtrack.",
    xpReward: 200,
    coinReward: 50,
    isBoss: true,
    requireGem: true,
    grid: [
      "#########",
      "#S..T.K.#",
      "#.#.#.###",
      "#..G..D.#",
      "#####.#.#",
      "#T....#E#",
      "#########",
    ],
    startDir: 1,
    availableBlocks: [
      "move_forward",
      "turn_left",
      "turn_right",
      "repeat",
      "if_obstacle_turn_right",
    ],
    maxBlocksRecommended: 24,
  },
];

export function getMazeLevelById(missionId: number): MazeLevelDefinition | undefined {
  return LOGIC_MAZE_LEVELS.find((lvl) => lvl.missionId === missionId);
}
