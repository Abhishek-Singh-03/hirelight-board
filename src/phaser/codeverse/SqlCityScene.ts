import Phaser from "phaser";
import { CharacterAppearance } from "@/lib/codeverse/types";
import { ensureCodeVerseTextures } from "./spriteFactory";

export interface SqlCityTarget {
  id: "lyra" | "vex" | "sol" | "vera" | "citadel-gate";
  label: string;
}

export interface SqlCityCallbacks {
  onInteract: (target: SqlCityTarget) => void;
  onNearTargetChange: (target: SqlCityTarget | null) => void;
}

export class SqlCityScene extends Phaser.Scene {
  private appearance: CharacterAppearance;
  private callbacks: SqlCityCallbacks;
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
  private interactables: Array<{ sprite: Phaser.GameObjects.Sprite; target: SqlCityTarget }> = [];
  private activeTarget: SqlCityTarget | null = null;
  private promptText!: Phaser.GameObjects.Text;

  constructor(appearance: CharacterAppearance, callbacks: SqlCityCallbacks) {
    super({ key: "SqlCityScene" });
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

    // 1. Stone Citadel Courtyard Floor
    for (let y = 0; y < H; y += tileSize) {
      for (let x = 0; x < W; x += tileSize) {
        this.add.image(x + 24, y + 24, "tile-stone-floor");
      }
    }

    // Golden Promenade Cross-Paths
    for (let x = 96; x <= 672; x += tileSize) {
      this.add.image(x + 24, 240, "tile-path");
    }
    for (let y = 96; y <= 432; y += tileSize) {
      this.add.image(384, y + 24, "tile-path");
    }

    // 2. Azure Data Canal + Bridge
    const colliders = this.physics.add.staticGroup();
    for (let x = 0; x < W; x += tileSize) {
      if (x >= 336 && x <= 408) {
        this.add.image(x + 24, 336, "tile-bridge");
      } else {
        const water = this.physics.add.staticImage(x + 24, 336, "tile-water");
        colliders.add(water);
      }
    }

    // Citadel Perimeter Pillars
    const wallSpots = [
      [40, 48], [120, 48], [680, 48], [760, 48],
      [40, 140], [760, 140], [40, 450], [760, 450],
    ];
    wallSpots.forEach(([wx, wy]) => {
      const wall = this.physics.add.staticImage(wx, wy, "tile-wall");
      colliders.add(wall);
    });

    // 3. Hall of Records (Top Left)
    const hallGfx = this.add.graphics();
    hallGfx.fillStyle(0xfbf5e6, 1);
    hallGfx.fillRoundedRect(88, 90, 142, 82, 8);
    hallGfx.lineStyle(3, 0x0c4a6e, 1);
    hallGfx.strokeRoundedRect(88, 90, 142, 82, 8);
    hallGfx.fillStyle(0x0369a1, 1);
    hallGfx.fillTriangle(80, 96, 159, 48, 238, 96);
    this.add.text(159, 132, "HALL OF RECORDS", {
      fontSize: "11px",
      color: "#0c4a6e",
      fontStyle: "bold",
    }).setOrigin(0.5);
    const hallCol = this.add.rectangle(159, 130, 142, 74, 0x000000, 0);
    this.physics.add.existing(hallCol, true);
    colliders.add(hallCol);

    // 4. Treasury Ledger Vault (Top Right)
    const vaultGfx = this.add.graphics();
    vaultGfx.fillStyle(0xfef3c7, 1);
    vaultGfx.fillRoundedRect(570, 90, 142, 82, 8);
    vaultGfx.lineStyle(3, 0x754806, 1);
    vaultGfx.strokeRoundedRect(570, 90, 142, 82, 8);
    vaultGfx.fillStyle(0xb47b05, 1);
    vaultGfx.fillTriangle(562, 96, 641, 48, 720, 96);
    this.add.text(641, 132, "LEDGER VAULT", {
      fontSize: "11px",
      color: "#754806",
      fontStyle: "bold",
    }).setOrigin(0.5);
    const vaultCol = this.add.rectangle(641, 130, 142, 74, 0x000000, 0);
    this.physics.add.existing(vaultCol, true);
    colliders.add(vaultCol);

    // 5. Interactive Citadel NPCs & Portal
    const addInteractable = (
      x: number,
      y: number,
      texture: string,
      target: SqlCityTarget,
      title: string
    ) => {
      const sprite = this.add.sprite(x, y, texture).setInteractive({ useHandCursor: true });
      this.add.text(x, y - 34, title, {
        fontSize: "11px",
        color: "#fbf5e6",
        backgroundColor: "#0c4a6e",
        padding: { x: 6, y: 2 },
      }).setOrigin(0.5);
      sprite.on("pointerdown", () => this.callbacks.onInteract(target));
      this.interactables.push({ sprite, target });
      return sprite;
    };

    addInteractable(190, 212, "npc-pip", { id: "lyra", label: "Archivist Lyra (Ch.1 SELECT)" }, "Archivist Lyra");
    addInteractable(320, 182, "npc-elder-oak", { id: "vex", label: "Inspector Vex (Ch.2 WHERE)" }, "Inspector Vex");
    addInteractable(384, 336, "tile-bridge", { id: "sol", label: "Treasurer Sol (Ch.3 ORDER BY)" }, "Order Plaza");
    addInteractable(605, 212, "npc-byte", { id: "vera", label: "Guildmaster Vera (Ch.4 GROUP BY)" }, "Guildmaster Vera");

    const portal = addInteractable(
      384,
      436,
      "obj-portal",
      { id: "citadel-gate", label: "Relational Citadel (Ch.5 JOINs)" },
      "Citadel Gate"
    );
    this.tweens.add({
      targets: portal,
      scale: { from: 1.0, to: 1.15 },
      duration: 900,
      yoyo: true,
      repeat: -1,
    });

    // 6. Player Ranger
    this.player = this.physics.add.sprite(384, 240, "hero-idle-0");
    this.player.setCollideWorldBounds(true);
    this.player.setBodySize(24, 24);
    this.player.setOffset(12, 20);
    this.player.play("hero-idle");
    this.physics.add.collider(this.player, colliders);

    this.promptText = this.add.text(384, 200, "", {
      fontSize: "12px",
      color: "#1b2e22",
      backgroundColor: "#facc15",
      fontStyle: "bold",
      padding: { x: 8, y: 4 },
    }).setOrigin(0.5).setVisible(false).setDepth(20);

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

    let nearest: SqlCityTarget | null = null;
    let bestDist = 72;
    let tx = 0;
    let ty = 0;

    for (const item of this.interactables) {
      const dist = Phaser.Math.Distance.Between(this.player.x, this.player.y, item.sprite.x, item.sprite.y);
      if (dist < bestDist) {
        bestDist = dist;
        nearest = item.target;
        tx = item.sprite.x;
        ty = item.sprite.y;
      }
    }

    if (nearest?.id !== this.activeTarget?.id) {
      this.activeTarget = nearest;
      this.callbacks.onNearTargetChange(nearest);
    }

    if (nearest) {
      this.promptText.setText(`[E] ${nearest.label}`);
      this.promptText.setPosition(tx, ty + 34);
      this.promptText.setVisible(true);
    } else {
      this.promptText.setVisible(false);
    }
  }
}
