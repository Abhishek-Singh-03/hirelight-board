import Phaser from "phaser";
import { CharacterAppearance, Direction, MazeLevelDefinition, MazeSimulationResult } from "@/lib/codeverse/types";
import { cvSound } from "@/lib/codeverse/sound";
import { ensureCodeVerseTextures } from "./spriteFactory";

export class LogicMazeScene extends Phaser.Scene {
  private levelDef: MazeLevelDefinition;
  private appearance: CharacterAppearance;
  private hero!: Phaser.GameObjects.Sprite;
  private dirArrow!: Phaser.GameObjects.Triangle;
  private itemSprites = new Map<string, Phaser.GameObjects.Sprite>();
  private offsetX = 0;
  private offsetY = 0;
  private tileSize = 48;
  private isAnimating = false;
  private hasDirtyBoard = false;
  private pendingReadyCb?: () => void;

  constructor(levelDef: MazeLevelDefinition, appearance: CharacterAppearance) {
    super({ key: `LogicMazeScene_${levelDef.missionId}` });
    this.levelDef = levelDef;
    this.appearance = appearance;
  }

  public updateLevel(levelDef: MazeLevelDefinition) {
    this.levelDef = levelDef;
    this.scene.restart();
  }

  create() {
    ensureCodeVerseTextures(this, this.appearance);
    this.itemSprites.clear();
    this.isAnimating = false;

    const rows = this.levelDef.grid.length;
    const cols = this.levelDef.grid[0].length;
    const canvasW = this.scale.width;
    const canvasH = this.scale.height;

    this.tileSize = Math.min(54, Math.floor(Math.min((canvasW - 40) / cols, (canvasH - 40) / rows)));
    this.offsetX = Math.floor((canvasW - cols * this.tileSize) / 2);
    this.offsetY = Math.floor((canvasH - rows * this.tileSize) / 2);

    // Rich deep forest background around the maze
    this.add.rectangle(canvasW / 2, canvasH / 2, canvasW, canvasH, 0x163d29);

    let startX = 1;
    let startY = 1;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const ch = this.levelDef.grid[r][c];
        const cx = this.offsetX + c * this.tileSize + this.tileSize / 2;
        const cy = this.offsetY + r * this.tileSize + this.tileSize / 2;

        if (ch === "#") {
          this.add.image(cx, cy, "tile-wall").setDisplaySize(this.tileSize, this.tileSize);
        } else {
          this.add.image(cx, cy, "tile-stone-floor").setDisplaySize(this.tileSize, this.tileSize);

          if (ch === "S") {
            startX = c;
            startY = r;
          } else if (ch === "E") {
            const portal = this.add.sprite(cx, cy, "obj-portal").setDisplaySize(this.tileSize * 0.86, this.tileSize * 0.86);
            this.tweens.add({
              targets: portal,
              angle: 360,
              duration: 5000,
              repeat: -1,
            });
            if (this.levelDef.isBoss) {
              const guardian = this.add.sprite(cx, cy - this.tileSize * 0.35, "npc-guardian").setDisplaySize(this.tileSize * 0.72, this.tileSize * 0.72);
              this.tweens.add({
                targets: guardian,
                y: guardian.y - 4,
                duration: 700,
                yoyo: true,
                repeat: -1,
              });
              this.itemSprites.set("boss-guardian", guardian);
            }
          } else if (ch === "K") {
            const key = this.add.sprite(cx, cy, "obj-key").setDisplaySize(this.tileSize * 0.78, this.tileSize * 0.78);
            this.tweens.add({
              targets: key,
              y: cy - 3,
              duration: 600,
              yoyo: true,
              repeat: -1,
            });
            this.itemSprites.set(`${c},${r}`, key);
          } else if (ch === "G") {
            const gem = this.add.sprite(cx, cy, "obj-gem").setDisplaySize(this.tileSize * 0.76, this.tileSize * 0.76);
            this.tweens.add({
              targets: gem,
              scale: { from: 0.9, to: 1.08 },
              duration: 650,
              yoyo: true,
              repeat: -1,
            });
            this.itemSprites.set(`${c},${r}`, gem);
          } else if (ch === "D") {
            const door = this.add.sprite(cx, cy, "obj-door").setDisplaySize(this.tileSize * 0.95, this.tileSize * 0.95);
            this.itemSprites.set(`${c},${r}`, door);
          } else if (ch === "T") {
            this.add.image(cx, cy, "obj-trap").setDisplaySize(this.tileSize, this.tileSize);
          }
        }
      }
    }

    const hx = this.offsetX + startX * this.tileSize + this.tileSize / 2;
    const hy = this.offsetY + startY * this.tileSize + this.tileSize / 2;
    this.hero = this.add.sprite(hx, hy, "hero-idle-0").setDisplaySize(this.tileSize * 0.85, this.tileSize * 0.85).setDepth(10);
    this.hero.play("hero-idle");

    this.dirArrow = this.add.triangle(hx, hy, 0, -6, 10, 0, 0, 6, 0xfacc15).setDepth(11);
    this.dirArrow.setStrokeStyle(1.5, 0x1b2e22);
    this.positionDirArrow(hx, hy, this.levelDef.startDir);
    this.hasDirtyBoard = false;

    if (this.pendingReadyCb) {
      const cb = this.pendingReadyCb;
      this.pendingReadyCb = undefined;
      cb();
    }
  }

  private positionDirArrow(hx: number, hy: number, dir: Direction) {
    const dist = this.tileSize * 0.42;
    const angles = [-90, 0, 90, 180];
    const offsets: [number, number][] = [
      [0, -dist],
      [dist, 0],
      [0, dist],
      [-dist, 0],
    ];
    this.dirArrow.setPosition(hx + offsets[dir][0], hy + offsets[dir][1]);
    this.dirArrow.setAngle(angles[dir]);
  }

  public resetHero(onReady?: () => void) {
    if (this.isAnimating) return;
    if (onReady && !this.hasDirtyBoard) {
      onReady();
      return;
    }
    this.pendingReadyCb = onReady;
    this.scene.restart();
  }

  public playSimulation(
    sim: MazeSimulationResult,
    onStepLog: (msg: string) => void,
    onFinished: (sim: MazeSimulationResult) => void
  ) {
    if (this.isAnimating) return;
    this.isAnimating = true;
    this.hasDirtyBoard = true;

    const steps = sim.trace;
    if (steps.length === 0) {
      cvSound.playError();
      this.isAnimating = false;
      onFinished(sim);
      return;
    }

    let idx = 0;
    const runNext = () => {
      if (idx >= steps.length) {
        this.isAnimating = false;
        if (sim.success) {
          this.hero.anims?.stop();
          this.hero.setTexture("hero-celebrate");
          cvSound.playSuccess();
        } else {
          this.hero.anims?.stop();
          this.hero.setTexture("hero-hurt");
          this.cameras.main.shake(180, 0.008);
          cvSound.playError();
        }
        onFinished(sim);
        return;
      }

      const step = steps[idx++];
      onStepLog(step.message);

      const tx = this.offsetX + step.x * this.tileSize + this.tileSize / 2;
      const ty = this.offsetY + step.y * this.tileSize + this.tileSize / 2;

      this.positionDirArrow(tx, ty, step.dir);
      if (step.dir === 3) this.hero.setFlipX(true);
      if (step.dir === 1) this.hero.setFlipX(false);

      if (step.event === "turn" || step.event === "avoid_obstacle") {
        cvSound.playTurn();
        this.time.delayedCall(220, runNext);
        return;
      }

      if (step.event === "hit_wall" || step.event === "locked_door") {
        cvSound.playError();
        this.cameras.main.shake(160, 0.009);
        this.time.delayedCall(280, runNext);
        return;
      }

      if (this.hero.anims?.currentAnim?.key !== "hero-walk") {
        this.hero.play("hero-walk");
      }
      cvSound.playStep();

      this.tweens.add({
        targets: this.hero,
        x: tx,
        y: ty,
        duration: 240,
        ease: "Sine.easeInOut",
        onUpdate: () => this.positionDirArrow(this.hero.x, this.hero.y, step.dir),
        onComplete: () => {
          const itemKey = `${step.x},${step.y}`;
          const objSprite = this.itemSprites.get(itemKey);
          if (objSprite && (step.event === "pickup_key" || step.event === "pickup_gem" || step.event === "unlock_door")) {
            if (step.event === "unlock_door") cvSound.playUnlock();
            else cvSound.playPickup();
            this.tweens.add({
              targets: objSprite,
              scale: 1.4,
              alpha: 0,
              duration: 200,
              onComplete: () => objSprite.destroy(),
            });
            this.itemSprites.delete(itemKey);
          }

          if (step.event === "exit_reached" && sim.success) {
            const boss = this.itemSprites.get("boss-guardian");
            if (boss) {
              this.tweens.add({
                targets: boss,
                y: boss.y - 24,
                alpha: 0,
                duration: 380,
                onComplete: () => boss.destroy(),
              });
            }
          }

          this.time.delayedCall(70, runNext);
        },
      });
    };

    runNext();
  }
}
