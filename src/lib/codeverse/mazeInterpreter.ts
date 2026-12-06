import {
  Direction,
  MazeInstructionBlock,
  MazeLevelDefinition,
  MazeSimulationResult,
  MazeTraceStep,
} from "./types";

const DX = [0, 1, 0, -1];
const DY = [-1, 0, 1, 0];

/**
 * Generates readable Python code lines matching the visual block program.
 */
export function blocksToPythonLines(blocks: MazeInstructionBlock[], indent = 0): string[] {
  const pad = "    ".repeat(indent);
  const lines: string[] = [];

  for (const block of blocks) {
    switch (block.op) {
      case "move_forward":
        lines.push(`${pad}move_forward()`);
        break;
      case "turn_left":
        lines.push(`${pad}turn_left()`);
        break;
      case "turn_right":
        lines.push(`${pad}turn_right()`);
        break;
      case "collect_item":
        lines.push(`${pad}collect_item()`);
        break;
      case "if_obstacle_turn_right":
        lines.push(`${pad}if obstacle_ahead():`);
        lines.push(`${pad}    turn_right()`);
        break;
      case "if_obstacle_turn_left":
        lines.push(`${pad}if obstacle_ahead():`);
        lines.push(`${pad}    turn_left()`);
        break;
      case "repeat": {
        const count = Math.max(1, Math.min(12, block.count ?? 2));
        lines.push(`${pad}for _ in range(${count}):`);
        const children = block.children && block.children.length > 0
          ? blocksToPythonLines(block.children, indent + 1)
          : [`${pad}    pass`];
        lines.push(...children);
        break;
      }
    }
  }
  return lines;
}

/**
 * Safe deterministic interpreter for CodeVerse Logic Maze blocks.
 * Never uses eval() or dynamic code execution.
 */
export function simulateMazeProgram(
  level: MazeLevelDefinition,
  blocks: MazeInstructionBlock[]
): MazeSimulationResult {
  const pythonPreviewLines = blocksToPythonLines(blocks);

  if (blocks.length === 0) {
    return {
      success: false,
      error: "Add at least one instruction block before pressing Run Code.",
      stepsTaken: 0,
      trace: [],
      pythonPreviewLines,
    };
  }

  const map = level.grid.map((row) => row.split(""));
  let px = 1;
  let py = 1;
  for (let r = 0; r < map.length; r++) {
    for (let c = 0; c < map[r].length; c++) {
      if (map[r][c] === "S") {
        px = c;
        py = r;
      }
    }
  }

  const state = {
    x: px,
    y: py,
    dir: level.startDir as Direction,
    keys: 0,
    gems: 0,
    steps: 0,
  };

  const trace: MazeTraceStep[] = [];
  let runtimeError: string | undefined;

  const isTileBlocked = (nx: number, ny: number): boolean => {
    if (ny < 0 || ny >= map.length || nx < 0 || nx >= map[0].length) return true;
    const ch = map[ny][nx];
    return ch === "#" || ch === "T" || (ch === "D" && state.keys <= 0);
  };

  const runList = (list: MazeInstructionBlock[], depth: number): boolean => {
    if (depth > 3) {
      runtimeError = "Loop nesting too deep (max 3 levels).";
      return false;
    }

    for (const block of list) {
      if (state.steps >= 120) {
        runtimeError = "Exceeded 120 execution steps. Check your loop counts!";
        return false;
      }

      if (block.op === "repeat") {
        const count = Math.max(1, Math.min(12, block.count ?? 2));
        const inner = block.children || [];
        if (inner.length === 0) {
          runtimeError = "A Repeat block has no instructions inside it.";
          return false;
        }
        for (let i = 0; i < count; i++) {
          if (!runList(inner, depth + 1)) return false;
        }
        continue;
      }

      state.steps += 1;

      if (block.op === "turn_left") {
        state.dir = ((state.dir + 3) % 4) as Direction;
        trace.push({
          x: state.x,
          y: state.y,
          dir: state.dir,
          op: block.op,
          event: "turn",
          message: "Turned left 90°.",
        });
      } else if (block.op === "turn_right") {
        state.dir = ((state.dir + 1) % 4) as Direction;
        trace.push({
          x: state.x,
          y: state.y,
          dir: state.dir,
          op: block.op,
          event: "turn",
          message: "Turned right 90°.",
        });
      } else if (block.op === "if_obstacle_turn_right") {
        const nx = state.x + DX[state.dir];
        const ny = state.y + DY[state.dir];
        if (isTileBlocked(nx, ny)) {
          state.dir = ((state.dir + 1) % 4) as Direction;
          trace.push({
            x: state.x,
            y: state.y,
            dir: state.dir,
            op: block.op,
            event: "avoid_obstacle",
            message: "Obstacle detected ahead — turned right.",
          });
        } else {
          trace.push({
            x: state.x,
            y: state.y,
            dir: state.dir,
            op: block.op,
            event: "turn",
            message: "Path ahead is clear — kept heading.",
          });
        }
      } else if (block.op === "if_obstacle_turn_left") {
        const nx = state.x + DX[state.dir];
        const ny = state.y + DY[state.dir];
        if (isTileBlocked(nx, ny)) {
          state.dir = ((state.dir + 3) % 4) as Direction;
          trace.push({
            x: state.x,
            y: state.y,
            dir: state.dir,
            op: block.op,
            event: "avoid_obstacle",
            message: "Obstacle detected ahead — turned left.",
          });
        } else {
          trace.push({
            x: state.x,
            y: state.y,
            dir: state.dir,
            op: block.op,
            event: "turn",
            message: "Path ahead is clear — kept heading.",
          });
        }
      } else if (block.op === "collect_item") {
        const cur = map[state.y][state.x];
        if (cur === "K") {
          state.keys += 1;
          map[state.y][state.x] = ".";
          trace.push({ x: state.x, y: state.y, dir: state.dir, op: block.op, event: "pickup_key", message: "Collected Brass Key!" });
        } else if (cur === "G") {
          state.gems += 1;
          map[state.y][state.x] = ".";
          trace.push({ x: state.x, y: state.y, dir: state.dir, op: block.op, event: "pickup_gem", message: "Collected Crystal Gem!" });
        } else {
          trace.push({ x: state.x, y: state.y, dir: state.dir, op: block.op, message: "Checked tile (no item here)." });
        }
      } else if (block.op === "move_forward") {
        const nx = state.x + DX[state.dir];
        const ny = state.y + DY[state.dir];

        if (ny < 0 || ny >= map.length || nx < 0 || nx >= map[0].length || map[ny][nx] === "#") {
          trace.push({
            x: state.x,
            y: state.y,
            dir: state.dir,
            op: block.op,
            event: "hit_wall",
            message: "Bumped into a stone wall!",
          });
          runtimeError = "Your character ran into a stone wall. Check your turns or forward step count!";
          return false;
        }

        if (map[ny][nx] === "D") {
          if (state.keys <= 0) {
            trace.push({
              x: state.x,
              y: state.y,
              dir: state.dir,
              op: block.op,
              event: "locked_door",
              message: "Locked Door! You need the Brass Key first.",
            });
            runtimeError = "The Iron Door is locked! Guide your hero to the Brass Key first.";
            return false;
          }
          state.keys -= 1;
          map[ny][nx] = ".";
          state.x = nx;
          state.y = ny;
          trace.push({
            x: state.x,
            y: state.y,
            dir: state.dir,
            op: block.op,
            event: "unlock_door",
            message: "Unlocked the Iron Door with the Brass Key!",
          });
          continue;
        }

        state.x = nx;
        state.y = ny;
        const landed = map[ny][nx];

        if (landed === "T") {
          trace.push({
            x: state.x,
            y: state.y,
            dir: state.dir,
            op: block.op,
            event: "hit_trap",
            message: "Ouch! Stepped on a Spike Trap!",
          });
          runtimeError = "Stepped onto a Spike Trap! Route around hazards before heading to the portal.";
          return false;
        }

        if (landed === "K") {
          state.keys += 1;
          map[ny][nx] = ".";
          trace.push({
            x: state.x,
            y: state.y,
            dir: state.dir,
            op: block.op,
            event: "pickup_key",
            message: "Picked up the Brass Key!",
          });
        } else if (landed === "G") {
          state.gems += 1;
          map[ny][nx] = ".";
          trace.push({
            x: state.x,
            y: state.y,
            dir: state.dir,
            op: block.op,
            event: "pickup_gem",
            message: "Collected the Crystal Gem!",
          });
        } else if (landed === "E") {
          trace.push({
            x: state.x,
            y: state.y,
            dir: state.dir,
            op: block.op,
            event: "exit_reached",
            message: "Reached the Exit Portal!",
          });
        } else {
          trace.push({
            x: state.x,
            y: state.y,
            dir: state.dir,
            op: block.op,
            event: "move",
            message: `Moved to (${state.x}, ${state.y}).`,
          });
        }
      }
    }
    return true;
  };

  const completedTrace = runList(blocks, 0);
  if (!completedTrace) {
    return {
      success: false,
      error: runtimeError,
      stepsTaken: state.steps,
      trace,
      pythonPreviewLines,
    };
  }

  if (level.requireGem && state.gems === 0) {
    return {
      success: false,
      error: "Collect the glowing Crystal Gem before exiting the maze!",
      stepsTaken: state.steps,
      trace,
      pythonPreviewLines,
    };
  }

  if (map[state.y][state.x] !== "E") {
    return {
      success: false,
      error: "Your code finished before reaching the Exit Portal. Add more steps!",
      stepsTaken: state.steps,
      trace,
      pythonPreviewLines,
    };
  }

  return {
    success: true,
    stepsTaken: state.steps,
    trace,
    pythonPreviewLines,
  };
}
