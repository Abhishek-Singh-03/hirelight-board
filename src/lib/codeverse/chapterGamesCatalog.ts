import {
  CodeBuilderLevel,
  DebugMachineLevel,
  MissingCodeLevel,
  OutputOracleLevel,
} from "./types";

export const OUTPUT_ORACLE_LEVELS: OutputOracleLevel[] = [
  {
    missionId: 1,
    chapterId: 1,
    levelNumber: 1,
    gameType: "OUTPUT_ORACLE",
    title: "First Words",
    difficulty: "Beginner",
    learningConcept: "The print() Function",
    conceptSummary:
      "In Python, print(...) sends text or numbers to the output console. Strings inside quotes appear exactly as written.",
    practicalExample: `print("Awaken Forest")`,
    missionIntro:
      "Elder Oak leads you to the Mossy Energy Pillar. Speak its exact greeting by predicting what Python prints to awaken the crystal.",
    objective: "Predict the exact console output produced by the crystal script.",
    hint: "Look carefully inside the quotation marks of print(\"...\"). Quotes themselves are not printed.",
    successExplanation:
      "print(\"Hello Forest\") outputs the exact characters inside the quotes without displaying the quotation marks.",
    commonMistakeNote:
      "Including quotes around the output or changing capitalization causes a mismatch.",
    xpReward: 15,
    coinReward: 8,
    codeLines: [`print("Hello Forest")`],
    outputChoices: ["Hello Forest", "\"Hello Forest\"", "print(Hello Forest)", "hello forest"],
    expectedOutput: "Hello Forest",
  },
  {
    missionId: 2,
    chapterId: 1,
    levelNumber: 2,
    gameType: "OUTPUT_ORACLE",
    title: "Crystal Arithmetic",
    difficulty: "Beginner",
    learningConcept: "Variables & Addition",
    conceptSummary:
      "Variables store values under a friendly name so expressions like coins + 5 can compute updated totals.",
    practicalExample: `gems = 10\nprint(gems + 2)  # 12`,
    missionIntro:
      "The second energy pedestal tracks golden coins powering the village lantern. Calculate what the display terminal will output.",
    objective: "Trace the value stored in coins and predict the printed total.",
    hint: "coins starts at 15, and print(coins + 5) adds 5 before printing.",
    successExplanation:
      "Python evaluates coins + 5 first (15 + 5 = 20) and passes 20 to print().",
    commonMistakeNote:
      "Writing \"coins + 5\" literally only happens if quotes surround the expression.",
    xpReward: 15,
    coinReward: 8,
    codeLines: [`coins = 15`, `print(coins + 5)`],
    outputChoices: ["20", "15", "coins + 5", "155"],
    expectedOutput: "20",
  },
  {
    missionId: 3,
    chapterId: 1,
    levelNumber: 3,
    gameType: "OUTPUT_ORACLE",
    title: "Ranger Banner",
    difficulty: "Beginner",
    learningConcept: "String Variables & Concatenation",
    conceptSummary:
      "The + operator joins two strings end-to-end. Spaces inside quotes are preserved cleanly.",
    practicalExample: `name = "Pip"\nprint("Go " + name)`,
    missionIntro:
      "The Forest Banner Loom weaves ranger names onto glowing cloth. Predict what title shines on the loom!",
    objective: "Join the greeting string and variable value to match the printed output.",
    hint: "Notice the space inside \"Go \" before joining hero (\"Oak\").",
    successExplanation:
      "String concatenation joins \"Go \" + \"Oak\" directly into \"Go Oak\".",
    commonMistakeNote:
      "Forgetting the space between words or printing the variable name hero instead of \"Oak\".",
    xpReward: 20,
    coinReward: 10,
    codeLines: [`hero = "Oak"`, `print("Go " + hero)`],
    outputChoices: ["Go Oak", "Go hero", "GoOak", "\"Go Oak\""],
    expectedOutput: "Go Oak",
  },
  {
    missionId: 4,
    chapterId: 1,
    levelNumber: 4,
    gameType: "OUTPUT_ORACLE",
    title: "Dual Conduits",
    difficulty: "Beginner",
    learningConcept: "Multi-Variable Expressions",
    conceptSummary:
      "One variable can depend on another! Evaluate statements top-to-bottom so each variable holds the right value.",
    practicalExample: `a = 3\nb = a * 2\nprint(a + b)  # 9`,
    missionIntro:
      "Two parallel conduits feed the Solar Shrine: stream y triples the flow of stream x. Output the combined energy!",
    objective: "Follow each assignment top-to-bottom and predict the final print result.",
    hint: "x is 4. So y = 4 * 3 = 12. Finally compute x + y!",
    successExplanation:
      "With x = 4 and y = 12, x + y evaluates to 16 cleanly.",
    commonMistakeNote:
      "Multiplying 4 * 3 = 12 and forgetting to add x back at the final print(x + y) line.",
    xpReward: 20,
    coinReward: 10,
    codeLines: [`x = 4`, `y = x * 3`, `print(x + y)`],
    outputChoices: ["16", "12", "7", "43"],
    expectedOutput: "16",
  },
  {
    missionId: 5,
    chapterId: 1,
    levelNumber: 5,
    gameType: "OUTPUT_ORACLE",
    title: "Awakening Core",
    difficulty: "Boss Challenge",
    learningConcept: "Variable Reassignment (State Update)",
    conceptSummary:
      "Reassigning a variable (energy = energy + 10) overwrites its old value with the newly computed total.",
    practicalExample: `score = 5\nscore = score + 3\nscore = score * 2\nprint(score)  # 16`,
    missionIntro:
      "Chapter 1 Boss! Elder Oak activates the Great Awakening Core. Trace how the energy variable updates across four steps!",
    objective: "Predict the final charge of energy after every update executes.",
    hint: "Start with 10 -> multiply by 2 (20) -> subtract 5 (15) -> check print(energy)!",
    successExplanation:
      "10 -> 20 -> 15! Tracing state step-by-step awakens the entire Chapter 1 Forest Pillar.",
    commonMistakeNote:
      "Using the starting value (10) instead of updating energy line by line.",
    xpReward: 60,
    coinReward: 25,
    isBoss: true,
    codeLines: [`energy = 10`, `energy = energy * 2`, `energy = energy - 5`, `print(energy)`],
    outputChoices: ["15", "20", "10", "5"],
    expectedOutput: "15",
  },
];

export const DEBUG_MACHINE_LEVELS: DebugMachineLevel[] = [
  {
    missionId: 6,
    chapterId: 2,
    levelNumber: 6,
    gameType: "DEBUG_MACHINE",
    machineName: "Steam Boiler Terminal",
    title: "Broken Quotes",
    difficulty: "Beginner",
    learningConcept: "SyntaxError: Matching Quotes",
    conceptSummary:
      "Every string literal in Python must open AND close with matching quotation marks.",
    practicalExample: `# Buggy: print("Start)\n# Fixed:\nprint("Start")`,
    missionIntro:
      "Byte's Steam Boiler is sputtering smoke! One line is missing a closing quote mark. Click the buggy line and apply the proper patch.",
    objective: "Inspect the machine script, select line 2, and restore the closing quote.",
    hint: "Line 2 opens \"Boiler Active\" with a quote, but forgets the closing quote before ')'.",
    successExplanation:
      "Balancing opening and closing quotes fixes the SyntaxError so the Steam Boiler boots cleanly!",
    commonMistakeNote:
      "Editing line 1 (pressure = 100) leaves the actual SyntaxError on line 2 untouched.",
    xpReward: 20,
    coinReward: 10,
    codeLines: [`pressure = 100`, `print("Boiler Active)`, `status = "OK"`],
    bugLineIndex: 1,
    patches: [
      { id: "p1", label: `Add semicolon: print("Boiler Active);`, fixedLine: `print("Boiler Active);` },
      { id: "p2", label: `Close quote: print("Boiler Active")`, fixedLine: `print("Boiler Active")` },
      { id: "p3", label: `Remove print: "Boiler Active"`, fixedLine: `"Boiler Active"` },
    ],
    correctPatchId: "p2",
  },
  {
    missionId: 7,
    chapterId: 2,
    levelNumber: 7,
    gameType: "DEBUG_MACHINE",
    machineName: "Gearbox Speed Controller",
    title: "Name Mixup",
    difficulty: "Beginner",
    learningConcept: "NameError: Exact Spelling",
    conceptSummary:
      "Variable names are exact and case-sensitive. A single typo creates a NameError because Python cannot find that name.",
    practicalExample: `power = 8\nprint(power)  # not powre!`,
    missionIntro:
      "The Gearbox alarms are ringing! Python raised NameError because a variable name was misspelled on the output line.",
    objective: "Find the misspelled variable reference and repair the line.",
    hint: "Line 1 defines 'speed = 40', but look closely at line 2!",
    successExplanation:
      "Matching print(speed) to speed = 40 resolves the NameError immediately.",
    commonMistakeNote:
      "Changing line 1 to match a typo makes code harder to read instead of fixing the typo on line 2.",
    xpReward: 20,
    coinReward: 10,
    codeLines: [`speed = 40`, `print(spedd)`, `rpm = speed * 2`],
    bugLineIndex: 1,
    patches: [
      { id: "p1", label: `Fix spelling: print(speed)`, fixedLine: `print(speed)` },
      { id: "p2", label: `Print string: print("spedd")`, fixedLine: `print("spedd")` },
      { id: "p3", label: `Use uppercase: print(SPEED)`, fixedLine: `print(SPEED)` },
    ],
    correctPatchId: "p1",
  },
  {
    missionId: 8,
    chapterId: 2,
    levelNumber: 8,
    gameType: "DEBUG_MACHINE",
    machineName: "Coolant Valve Sensor",
    title: "Missing Colon",
    difficulty: "Intermediate",
    learningConcept: "Conditionals & Syntax Colons",
    conceptSummary:
      "Every Python block header (`if`, `else`, `for`, `def`) MUST end with a colon (`:`) before the indented block begins.",
    practicalExample: `if temp > 80:\n    cool_down()`,
    missionIntro:
      "Coolant pressure is rising! Byte suspects the conditional check is missing a critical punctuation symbol.",
    objective: "Spot the incomplete if-statement header and add the required colon.",
    hint: "Look at the end of `if energy >= 50` on line 2.",
    successExplanation:
      "Adding `:` at the end of `if energy >= 50:` starts the indented block cleanly.",
    commonMistakeNote:
      "Writing `=` instead of `:` or forgetting the colon triggers an immediate SyntaxError.",
    xpReward: 25,
    coinReward: 12,
    codeLines: [`energy = 75`, `if energy >= 50`, `    print("Valve Open")`],
    bugLineIndex: 1,
    patches: [
      { id: "p1", label: `Add colon: if energy >= 50:`, fixedLine: `if energy >= 50:` },
      { id: "p2", label: `Use assignment: if energy = 50`, fixedLine: `if energy = 50` },
      { id: "p3", label: `Add semicolon: if energy >= 50;`, fixedLine: `if energy >= 50;` },
    ],
    correctPatchId: "p1",
  },
  {
    missionId: 9,
    chapterId: 2,
    levelNumber: 9,
    gameType: "DEBUG_MACHINE",
    machineName: "Dynamo Turbine Loop",
    title: "Wrong Operator",
    difficulty: "Intermediate",
    learningConcept: "Comparison (==) vs Assignment (=)",
    conceptSummary:
      "Inside an `if` condition, `==` compares two values for equality, whereas single `=` tries to assign and causes a SyntaxError.",
    practicalExample: `if mode == 1:\n    start_turbine()`,
    missionIntro:
      "The Dynamo Turbine refuses to spin up! Somebody accidentally used assignment `=` instead of equality comparison `==`.",
    objective: "Select the faulty conditional line and switch `=` to `==`.",
    hint: "Look at line 2: `if gear = 3:` cannot compare values in Python.",
    successExplanation:
      "Using `if gear == 3:` properly tests whether `gear` equals 3!",
    commonMistakeNote:
      "Confusing `=` (store value) with `==` (check equality) is one of the top beginner Python bugs.",
    xpReward: 25,
    coinReward: 12,
    codeLines: [`gear = 3`, `if gear = 3:`, `    print("Turbine Ready")`],
    bugLineIndex: 1,
    patches: [
      { id: "p1", label: `Use comparison: if gear == 3:`, fixedLine: `if gear == 3:` },
      { id: "p2", label: `Remove colon: if gear = 3`, fixedLine: `if gear = 3` },
      { id: "p3", label: `Check less than: if gear < 3:`, fixedLine: `if gear < 3:` },
    ],
    correctPatchId: "p1",
  },
  {
    missionId: 10,
    chapterId: 2,
    levelNumber: 10,
    gameType: "DEBUG_MACHINE",
    machineName: "Clockwork Golem Core",
    title: "Golem Logic Fault",
    difficulty: "Boss Challenge",
    learningConcept: "Logical Condition Repair",
    conceptSummary:
      "Logic bugs don't crash Python — they make programs behave backwards! Always check `<` vs `>` carefully against requirements.",
    practicalExample: `# Only launch when fuel is at least 50\nif fuel >= 50:\n    launch()`,
    missionIntro:
      "Chapter 2 Boss! Byte's Clockwork Golem is draining emergency shields even though battery is FULL (90)! Find the inverted comparison bug!",
    objective: "Repair the inverted logic condition so shields charge ONLY when battery is below 25.",
    hint: "Line 2 triggers emergency recharge when `battery > 25` (which runs when battery is 90!). Flip it to `< 25`.",
    successExplanation:
      "Replacing `>` with `<` fixes the inverted logic bug so the Golem stays calm at 90% power!",
    commonMistakeNote:
      "Code can be 100% valid syntax and still fail requirements when `<` and `>` are reversed.",
    xpReward: 80,
    coinReward: 30,
    isBoss: true,
    codeLines: [`battery = 90`, `if battery > 25:`, `    print("WARNING: Recharge!")`],
    bugLineIndex: 1,
    patches: [
      { id: "p1", label: `Flip condition: if battery < 25:`, fixedLine: `if battery < 25:` },
      { id: "p2", label: `Raise threshold: if battery > 50:`, fixedLine: `if battery > 50:` },
      { id: "p3", label: `Always run: if battery >= 0:`, fixedLine: `if battery >= 0:` },
    ],
    correctPatchId: "p1",
  },
];

export const CODE_BUILDER_LEVELS: CodeBuilderLevel[] = [
  {
    missionId: 11,
    chapterId: 3,
    levelNumber: 11,
    gameType: "CODE_BUILDER",
    title: "Three River Planks",
    difficulty: "Beginner",
    learningConcept: "Ordered Program Construction",
    conceptSummary:
      "Real programs execute in sequence: declare materials, place planks first, and ONLY cross after the bridge is built.",
    practicalExample: `place_plank()\nplace_plank()\ncross_bridge()`,
    missionIntro:
      "The northern footbridge washed away! Assemble the Python sequence in the exact order needed to span the stream and step safely across.",
    objective: "Build the 3-step Python script: lay plank 1, lay plank 2, then cross.",
    hint: "You must call place_plank() twice BEFORE calling cross_bridge().",
    successExplanation:
      "Ordering actions safely guarantees the bridge exists before your ranger walks across!",
    commonMistakeNote:
      "Calling cross_bridge() first splashes straight into the icy river.",
    xpReward: 20,
    coinReward: 10,
    bridgeGapCount: 2,
    scenarioLabel: "Shallow Crossing (2 gaps)",
    availableSnippets: [
      { id: "cross", code: "cross_bridge()", label: "Cross Bridge" },
      { id: "plank1", code: "place_plank()", label: "Place Plank #1" },
      { id: "plank2", code: "place_plank()", label: "Place Plank #2" },
    ],
    expectedSequenceIds: ["plank1", "plank2", "cross"],
  },
  {
    missionId: 12,
    chapterId: 3,
    levelNumber: 12,
    gameType: "CODE_BUILDER",
    title: "Variable Span",
    difficulty: "Intermediate",
    learningConcept: "Initialize Variables Before Use",
    conceptSummary:
      "A variable must be assigned before any command reads it (`width = 3` before `build_span(width)`).",
    practicalExample: `width = 3\nbuild_span(width)\ncross_bridge()`,
    missionIntro:
      "The enchanted timber crane asks how wide the chasm is! Set the `width` variable BEFORE commanding the crane to build.",
    objective: "Arrange the blocks so `width = 3` comes first, then `build_span(width)`, then `cross_bridge()`.",
    hint: "Variables must be defined above the lines that read them.",
    successExplanation:
      "Initializing `width = 3` first lets `build_span(width)` construct a sturdy 3-plank span.",
    commonMistakeNote:
      "Putting `build_span(width)` above `width = 3` causes a NameError!",
    xpReward: 25,
    coinReward: 12,
    bridgeGapCount: 3,
    scenarioLabel: "Timber Crane Gap (3 planks)",
    availableSnippets: [
      { id: "build", code: "build_span(width)", label: "Build Span(width)" },
      { id: "cross", code: "cross_bridge()", label: "Cross Bridge" },
      { id: "decl", code: "width = 3", label: "Set width = 3" },
    ],
    expectedSequenceIds: ["decl", "build", "cross"],
  },
  {
    missionId: 13,
    chapterId: 3,
    levelNumber: 13,
    gameType: "CODE_BUILDER",
    title: "Gatekeeper Lock",
    difficulty: "Intermediate",
    learningConcept: "Guarded Execution Order",
    conceptSummary:
      "Unlock gates and activate switches before attempting traversal commands.",
    practicalExample: `if gate_locked():\n    unlock_rune()\nplace_plank()\ncross_bridge()`,
    missionIntro:
      "A glowing rune gate seals the far bank! Check the lock, lay the bridge plank, and cross safely.",
    objective: "Place the rune unlock check, build plank, and cross command in order.",
    hint: "Unlock the rune first -> place_plank() -> cross_bridge().",
    successExplanation:
      "Conditionals guard critical state transitions before moving forward.",
    commonMistakeNote:
      "Building the plank without checking `if gate_locked(): unlock_rune()` leaves the far gate shut.",
    xpReward: 25,
    coinReward: 12,
    bridgeGapCount: 3,
    scenarioLabel: "Rune Gate Riverbank",
    availableSnippets: [
      { id: "cross", code: "cross_bridge()", label: "Cross Bridge" },
      { id: "gate", code: "if gate_locked():\n    unlock_rune()", label: "Unlock Rune Gate" },
      { id: "plank", code: "place_plank()", label: "Place Bridge Plank" },
    ],
    expectedSequenceIds: ["gate", "plank", "cross"],
  },
  {
    missionId: 14,
    chapterId: 3,
    levelNumber: 14,
    gameType: "CODE_BUILDER",
    title: "Loop Bridge",
    difficulty: "Intermediate",
    learningConcept: "For Loop Repetition (`range`)",
    conceptSummary:
      "A `for` loop repeats an indented body (`place_plank()`) multiple times cleanly in just two lines.",
    practicalExample: `for _ in range(4):\n    place_plank()\ncross_bridge()`,
    missionIntro:
      "The Canyon River spans four wide gaps! Connect the loop header, its indented plank action, and the final crossing command.",
    objective: "Construct a valid Python loop that builds 4 planks before crossing.",
    hint: "Start with `for _ in range(4):`, followed immediately by indented `    place_plank()`, then `cross_bridge()`.",
    successExplanation:
      "The `for` header repeats the indented body 4 times, spanning all 4 gaps effortlessly!",
    commonMistakeNote:
      "Putting `cross_bridge()` before the indented plank action leaves no bridge to walk on.",
    xpReward: 30,
    coinReward: 15,
    bridgeGapCount: 4,
    scenarioLabel: "Wide Canyon Span (4 gaps)",
    availableSnippets: [
      { id: "body", code: "    place_plank()", label: "    place_plank()" },
      { id: "cross", code: "cross_bridge()", label: "cross_bridge()" },
      { id: "loop", code: "for _ in range(4):", label: "for _ in range(4):" },
    ],
    expectedSequenceIds: ["loop", "body", "cross"],
  },
  {
    missionId: 15,
    chapterId: 3,
    levelNumber: 15,
    gameType: "CODE_BUILDER",
    title: "Grand Waterfall Span",
    difficulty: "Boss Challenge",
    learningConcept: "Complete Multi-Stage Script",
    conceptSummary:
      "Full algorithms combine setup variables, loops, and final post-loop actions in clean top-to-bottom structure.",
    practicalExample: `spans = 4\nfor _ in range(spans):\n    place_plank()\nignite_beacon()\ncross_bridge()`,
    missionIntro:
      "Chapter 3 Boss! Assemble the Grand Waterfall Bridge script: configure `spans`, run the loop, ignite the river beacon, and lead the village across!",
    objective: "Build the 4-part Master Bridge script in exact Python execution order.",
    hint: "1) spans = 4 -> 2) for loop -> 3) indented place_plank() -> 4) cross_bridge().",
    successExplanation:
      "Masterful! You combined variables, `for` loops, and ordered post-loop execution to conquer the Bridge of Logic!",
    commonMistakeNote:
      "Placing `spans = 4` after `range(spans)` breaks the loop initialization.",
    xpReward: 100,
    coinReward: 35,
    isBoss: true,
    bridgeGapCount: 4,
    scenarioLabel: "Grand Waterfall Chasm (4 spans)",
    availableSnippets: [
      { id: "cross", code: "ignite_beacon()\ncross_bridge()", label: "Ignite Beacon & Cross" },
      { id: "loop", code: "for _ in range(spans):", label: "for _ in range(spans):" },
      { id: "vars", code: "spans = 4", label: "spans = 4" },
      { id: "body", code: "    place_plank()", label: "    place_plank()" },
    ],
    expectedSequenceIds: ["vars", "loop", "body", "cross"],
  },
];

export const MISSING_CODE_LEVELS: MissingCodeLevel[] = [
  {
    missionId: 16,
    chapterId: 4,
    levelNumber: 16,
    gameType: "MISSING_CODE",
    scrollTitle: "Scroll of Greetings",
    title: "Greeting Scroll",
    difficulty: "Beginner",
    learningConcept: "Function Parameters & Return",
    conceptSummary:
      "Functions accept inputs (parameters like `name`) and return a computed value using the `return` keyword.",
    practicalExample: `def welcome(hero):\n    return "Hello " + hero`,
    missionIntro:
      "Pip discovers a faded parchment in the Ancient Library! Restore the missing parameter name so the greeting spell returns the hero's name.",
    objective: "Fill the blank with the parameter that completes `return \"Hi \" + ____`.",
    hint: "Look at the parameter declared inside `def greet(name):`.",
    successExplanation:
      "Returning `\"Hi \" + name` uses the argument passed into `greet()` dynamically.",
    commonMistakeNote:
      "Using `" + '"name"' + "` in quotes would print the literal word name for everyone!",
    xpReward: 20,
    coinReward: 10,
    templateLines: [`def greet(name):`, `    return "Hi " + {{0}}`],
    slotChoices: [["name", `"name"`, "greet", "print"]],
    expectedTokens: ["name"],
  },
  {
    missionId: 17,
    chapterId: 4,
    levelNumber: 17,
    gameType: "MISSING_CODE",
    scrollTitle: "Scroll of Repetition",
    title: "Loop Rune",
    difficulty: "Intermediate",
    learningConcept: "Built-in `range()` Function",
    conceptSummary:
      "`for i in range(n):` iterates `n` times cleanly (`0, 1, ..., n - 1`).",
    practicalExample: `for step in range(5):\n    collect(step)`,
    missionIntro:
      "A time-worn astronomy scroll lost its loop generator keyword! Restore the Python function that counts from 0 up to 4.",
    objective: "Select the built-in Python function that generates 5 loop steps.",
    hint: "Which Python keyword creates an integer sequence `(0..4)` inside a `for` loop?",
    successExplanation:
      "`range(5)` supplies integers `0, 1, 2, 3, 4` one by one to `i`.",
    commonMistakeNote:
      "Using `len(5)` fails because integers don't have a length!",
    xpReward: 25,
    coinReward: 12,
    templateLines: [`for i in {{0}}(5):`, `    glow_star(i)`],
    slotChoices: [["range", "len", "count", "loop"]],
    expectedTokens: ["range"],
  },
  {
    missionId: 18,
    chapterId: 4,
    levelNumber: 18,
    gameType: "MISSING_CODE",
    scrollTitle: "Scroll of Vitality",
    title: "Safe Guard",
    difficulty: "Intermediate",
    learningConcept: "Comparison Operators & Defense",
    conceptSummary:
      "Compare numeric thresholds (`<=`, `<`, `>=`, `>`) carefully so defensive actions fire when health drops low.",
    practicalExample: `if hp <= 20:\n    drink_potion()`,
    missionIntro:
      "The Healing Tome lost its comparison operator! Restore the operator so `heal()` triggers whenever health drops to 20 or below.",
    objective: "Pick the comparison operator meaning 'less than or equal to'.",
    hint: "You want healing when hp is AT OR BELOW (`<=`) 20.",
    successExplanation:
      "`if hp <= 20:` reliably protects any ranger at 20 HP or less.",
    commonMistakeNote:
      "Using `>=` would waste healing potions when HP is already high (e.g. 95)!",
    xpReward: 25,
    coinReward: 12,
    templateLines: [`def check_health(hp):`, `    if hp {{0}} 20:`, `        heal()`],
    slotChoices: [["<=", ">=", "==", "!="]],
    expectedTokens: ["<="],
  },
  {
    missionId: 19,
    chapterId: 4,
    levelNumber: 19,
    gameType: "MISSING_CODE",
    scrollTitle: "Scroll of Counting",
    title: "Key Counter",
    difficulty: "Intermediate",
    learningConcept: "Accumulator (`+=` / `return`)",
    conceptSummary:
      "An accumulator adds onto an existing variable (`total += 1`) and returns the result after the loop completes.",
    practicalExample: `total = 0\nfor k in keys:\n    total += 1\nreturn total`,
    missionIntro:
      "Two runes faded from the Vault Inventory scroll! Complete BOTH blanks: increment `total` inside the loop and send back the final count.",
    objective: "Fill both blanks cleanly to add 1 per gem and return `total`.",
    hint: "Use `+=` to increment `total`, and `return` to output the final value.",
    successExplanation:
      "`total += 1` increments cleanly every iteration, and `return total` sends the count back!",
    commonMistakeNote:
      "Forgetting `return total` makes a Python function silently return `None`.",
    xpReward: 30,
    coinReward: 15,
    templateLines: [
      `def count_gems(gems):`,
      `    total = 0`,
      `    for g in gems:`,
      `        total {{0}} 1`,
      `    {{1}} total`,
    ],
    slotChoices: [
      ["+=", "==", "-=", "="],
      ["return", "print", "break", "pass"],
    ],
    expectedTokens: ["+=", "return"],
  },
  {
    missionId: 20,
    chapterId: 4,
    levelNumber: 20,
    gameType: "MISSING_CODE",
    scrollTitle: "Master Spellbook of the Vault",
    title: "Library Seal Boss",
    difficulty: "Boss Challenge",
    learningConcept: "Multi-Condition Functions (`and`, `return`)",
    conceptSummary:
      "Combining `and` checks both conditions are true simultaneously before returning `True` from a function.",
    practicalExample: `def can_open(keys, gems):\n    if keys >= 1 and gems >= 1:\n        return True\n    return False`,
    missionIntro:
      "Chapter 4 Boss! Restore all three sacred runes in the Library Vault Spellbook to unlock the tunnel toward Chapter 5's Guardian Maze!",
    objective: "Define `def`, combine conditions with `and`, and return `True` when unlocked.",
    hint: "Blank 1 starts a function (`def`), Blank 2 checks BOTH keys and gems (`and`), Blank 3 returns boolean `True`.",
    successExplanation:
      "Incredible! Completing `def ... and ... return True` restores the Ancient Library and opens the final Maze Chapter!",
    commonMistakeNote:
      "Using `or` instead of `and` would let a player open the vault with zero gems!",
    xpReward: 120,
    coinReward: 40,
    isBoss: true,
    templateLines: [
      `{{0}} open_vault(keys, gems):`,
      `    if keys >= 1 {{1}} gems >= 1:`,
      `        return {{2}}`,
      `    return False`,
    ],
    slotChoices: [
      ["def", "func", "function", "let"],
      ["and", "or", "not", "in"],
      ["True", `"True"`, "1", "False"],
    ],
    expectedTokens: ["def", "and", "True"],
  },
];

export interface MissionOverviewMeta {
  missionId: number;
  chapterId: number;
  levelNumber: number;
  title: string;
  gameType: "OUTPUT_ORACLE" | "DEBUG_MACHINE" | "CODE_BUILDER" | "MISSING_CODE" | "LOGIC_MAZE";
  route: string;
}

export function getMissionRoute(missionId: number): string {
  if (missionId >= 1 && missionId <= 5) return `/codeverse/oracle/${missionId}`;
  if (missionId >= 6 && missionId <= 10) return `/codeverse/debug/${missionId}`;
  if (missionId >= 11 && missionId <= 15) return `/codeverse/builder/${missionId}`;
  if (missionId >= 16 && missionId <= 20) return `/codeverse/scrolls/${missionId}`;
  if (missionId >= 21 && missionId <= 25) return `/codeverse/maze/${missionId}`;
  return `/codeverse/sql/${Math.max(26, Math.min(50, missionId))}`;
}

export const ALL_CHAPTER_MISSIONS_OVERVIEW: MissionOverviewMeta[] = [
  ...OUTPUT_ORACLE_LEVELS,
  ...DEBUG_MACHINE_LEVELS,
  ...CODE_BUILDER_LEVELS,
  ...MISSING_CODE_LEVELS,
].map((m) => ({
  missionId: m.missionId,
  chapterId: m.chapterId,
  levelNumber: m.levelNumber,
  title: m.title,
  gameType: m.gameType,
  route: getMissionRoute(m.missionId),
}));
