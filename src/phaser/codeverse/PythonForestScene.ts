import Phaser from "phaser";
import { CharacterAppearance } from "@/lib/codeverse/types";
import { ensureCodeVerseTextures } from "./spriteFactory";

export interface ForestInteractTarget {
  id: "elder-oak" | "pip" | "byte" | "bridge-logic" | "maze-gate";
  label: string;
}

export interface PythonForestCallbacks {
  onInteract: (target: ForestInteractTarget) => void;
  onNearTargetChange: (target: ForestInteractTarget | null) => void;
}

export class PythonForestScene extends Phaser.Scene {
  private appearance: CharacterAppearance;
  private callbacks: PythonForestCallbacks;
  private player!: Phaser.Physics.Arcade.Sprite;
  private cursors?: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd?: {
    W: Phaser.Input.Keyboard.Key;
    A: Phaser.Input.Keyboard.Key;
    S: Phaser.Input.Keyboard.Key;
    D: Phaser.Input.Keyboard.Key;
    E: Phaser.Input.Keyboard.Key;
  };
  private touchVec = { x: 0, y: 0 };
  private interactables: Array<{ sprite: Phaser.GameObjects.Sprite; target: ForestInteractTarget }> = [];
  private activeTarget: ForestInteractTarget | null = null;
  private promptText!: Phaser.GameObjects.Text;

  constructor(appearance: CharacterAppearance, callbacks: PythonForestCallbacks) {
    super({ key: "PythonForestScene" });
    this.appearance = appearance;
    this.callbacks = callbacks;
  }

  public setTouchDirection(x: number, y: number) {
    this.touchVec = { x, y };
  }

  public triggerInteract() {
    if (this.activeTarget) {
      this.callbacks.onInteract(this.activeTarget);
    }
  }

  create() {
    ensureCodeVerseTextures(this, this.appearance);

    const W = 800;
    const H = 520;
    const tileSize = 48;

    // 1. Grass & Dirt Path Ground
    for (let y = 0; y < H; y += tileSize) {
      for (let x = 0; x < W; x += tileSize) {
        this.add.image(x + 24, y + 24, "tile-grass");
      }
    }

    // Horizontal Village Path & Bridge Path
    for (let x = 96; x <= 672; x += tileSize) {
      this.add.image(x + 24, 240, "tile-path");
    }
    for (let y = 96; y <= 432; y += tileSize) {
      this.add.image(384, y + 24, "tile-path");
    }

    // 2. River with Collision + Wooden Bridge
    const colliders = this.physics.add.staticGroup();
    for (let x = 0; x < W; x += tileSize) {
      if (x >= 336 && x <= 408) {
        this.add.image(x + 24, 336, "tile-bridge");
      } else {
        const water = this.physics.add.staticImage(x + 24, 336, "tile-water");
        colliders.add(water);
      }
    }

    // 3. Border Forest Trees (Collision boundaries)
    const treePositions = [
      [40, 48], [110, 48], [690, 48], [755, 48],
      [40, 140], [755, 140], [40, 440], [115, 460],
      [690, 460], [755, 430], [220, 88], [560, 88],
    ];
    treePositions.forEach(([tx, ty]) => {
      const tree = this.physics.add.staticImage(tx, ty, "obj-tree");
      tree.setBodySize(32, 30);
      tree.setOffset(12, 26);
      colliders.add(tree);
    });

    // Workshop Building (Top Right)
    const workshopGfx = this.add.graphics();
    workshopGfx.fillStyle(0xf5e8c7, 1);
    workshopGfx.fillRoundedRect(580, 96, 128, 86, 8);
    workshopGfx.lineStyle(3, 0x2b4d37, 1);
    workshopGfx.strokeRoundedRect(580, 96, 128, 86, 8);
    workshopGfx.fillStyle(0xb45309, 1);
    workshopGfx.fillTriangle(570, 102, 644, 52, 718, 102);
    workshopGfx.lineStyle(2.5, 0x2b4d37, 1);
    workshopGfx.strokeTriangle(570, 102, 644, 52, 718, 102);
    this.add.text(644, 138, "WORKSHOP", {
      fontSize: "12px",
      color: "#1b2e22",
      fontStyle: "bold",
    }).setOrigin(0.5);
    const workshopWall = this.add.rectangle(644, 136, 128, 76, 0x000000, 0);
    this.physics.add.existing(workshopWall, true);
    colliders.add(workshopWall);

    // Training Hall (Top Left)
    const hallGfx = this.add.graphics();
    hallGfx.fillStyle(0xf3e8cf, 1);
    hallGfx.fillRoundedRect(92, 96, 124, 82, 8);
    hallGfx.lineStyle(3, 0x2b4d37, 1);
    hallGfx.strokeRoundedRect(92, 96, 124, 82, 8);
    hallGfx.fillStyle(0x1f5e3b, 1);
    hallGfx.fillTriangle(84, 100, 154, 56, 224, 100);
    this.add.text(154, 136, "TRAINING HALL", {
      fontSize: "11px",
      color: "#1b2e22",
      fontStyle: "bold",
    }).setOrigin(0.5);
    const hallWall = this.add.rectangle(154, 134, 124, 72, 0x000000, 0);
    this.physics.add.existing(hallWall, true);
    colliders.add(hallWall);

    // 4. Interactive NPCs & Playable Maze Gate
    const addInteractable = (
      x: number,
      y: number,
      texture: string,
      target: ForestInteractTarget,
      title: string
    ) => {
      const sprite = this.add.sprite(x, y, texture).setInteractive({ useHandCursor: true });
      this.add.text(x, y - 34, title, {
        fontSize: "11px",
        color: "#fbf5e6",
        backgroundColor: "#123524",
        padding: { x: 6, y: 2 },
      }).setOrigin(0.5);

      sprite.on("pointerdown", () => {
        this.callbacks.onInteract(target);
      });

      this.interactables.push({ sprite, target });
      return sprite;
    };

    addInteractable(320, 185, "npc-elder-oak", { id: "elder-oak", label: "Elder Oak (Ch.1 Output Oracle)" }, "Elder Oak");
    addInteractable(165, 225, "npc-pip", { id: "pip", label: "Pip's Library (Ch.4 Missing Code)" }, "Pip");
    addInteractable(590, 210, "npc-byte", { id: "byte", label: "Byte's Workshop (Ch.2 Debug)" }, "Byte");
    addInteractable(384, 336, "tile-bridge", { id: "bridge-logic", label: "Bridge of Logic (Ch.3 Code Builder)" }, "Bridge of Logic");

    // Maze Gate Portal (South across bridge!)
    const mazeGate = addInteractable(
      384,
      432,
      "obj-portal",
      { id: "maze-gate", label: "Enter Logic Maze (Chapter 5)" },
      "Logic Maze Portal"
    );
    this.tweens.add({
      targets: mazeGate,
      scale: { from: 1.0, to: 1.15 },
      duration: 900,
      yoyo: true,
      repeat: -1,
    });

    // 5. Player Character
    this.player = this.physics.add.sprite(384, 240, "hero-idle-0");
    this.player.setCollideWorldBounds(true);
    this.player.setBodySize(24, 24);
    this.player.setOffset(12, 20);
    this.player.play("hero-idle");

    this.physics.add.collider(this.player, colliders);

    // Floating interaction prompt inside world
    this.promptText = this.add.text(384, 200, "", {
      fontSize: "12px",
      color: "#1b2e22",
      backgroundColor: "#facc15",
      fontStyle: "bold",
      padding: { x: 8, y: 4 },
    }).setOrigin(0.5).setVisible(false).setDepth(20);

    // Keyboard Input
    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.wasd = {
        W: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
        A: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
        S: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
        D: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
        E: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E),
      };
      this.wasd.E.on("down", () => this.triggerInteract());
    }
  }

  update() {
    if (!this.player) return;

    let vx = this.touchVec.x;
    let vy = this.touchVec.y;

    if (this.cursors && this.wasd) {
      if (this.cursors.left.isDown || this.wasd.A.isDown) vx = -1;
      else if (this.cursors.right.isDown || this.wasd.D.isDown) vx = 1;

      if (this.cursors.up.isDown || this.wasd.W.isDown) vy = -1;
      else if (this.cursors.down.isDown || this.wasd.S.isDown) vy = 1;
    }

    const speed = 170;
    const len = Math.hypot(vx, vy);
    if (len > 0.05) {
      this.player.setVelocity((vx / len) * speed, (vy / len) * speed);
      this.player.setFlipX(vx < 0);
      if (this.player.anims.currentAnim?.key !== "hero-walk") {
        this.player.play("hero-walk");
      }
    } else {
      this.player.setVelocity(0, 0);
      if (this.player.anims.currentAnim?.key !== "hero-idle") {
        this.player.play("hero-idle");
      }
    }

    // Proximity Detection for NPCs & Maze Portal
    let nearest: ForestInteractTarget | null = null;
    let bestDist = 72;
    let targetY = 0;
    let targetX = 0;

    for (const item of this.interactables) {
      const dist = Phaser.Math.Distance.Between(this.player.x, this.player.y, item.sprite.x, item.sprite.y);
      if (dist < bestDist) {
        bestDist = dist;
        nearest = item.target;
        targetX = item.sprite.x;
        targetY = item.sprite.y;
      }
    }

    if (nearest?.id !== this.activeTarget?.id) {
      this.activeTarget = nearest;
      this.callbacks.onNearTargetChange(nearest);
    }

    if (nearest) {
      this.promptText.setText(`[E] ${nearest.label}`);
      this.promptText.setPosition(targetX, targetY + 34);
      this.promptText.setVisible(true);
    } else {
      this.promptText.setVisible(false);
    }
  }
}
