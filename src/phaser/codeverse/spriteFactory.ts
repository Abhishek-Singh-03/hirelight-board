import Phaser from "phaser";
import { CharacterAppearance } from "@/lib/codeverse/types";

function parseHex(hex: string): number {
  return parseInt(hex.replace("#", ""), 16);
}

const SKIN_HEX = {
  "forest-scout": 0xf6c89f,
  "oak-guardian": 0xd49b6a,
};

const OUTFIT_HEX = {
  "emerald-tunic": 0x1f6f43,
  "sky-cloak": 0x2a72a5,
  "azure-hood": 0x386890,
  "arcane-robe": 0x6d3b8e,
};

const HAIR_HEX = {
  "spiky-chestnut": 0x5e3720,
  "braided-willow": 0x3d2b1f,
  "flame-hair": 0xd95d24,
};

/**
 * Generates customized animated hero frames + world/maze tile textures in Phaser.
 */
export function ensureCodeVerseTextures(scene: Phaser.Scene, appearance: CharacterAppearance) {
  const skin = SKIN_HEX[appearance.baseStyle] || 0xf6c89f;
  const outfit = OUTFIT_HEX[appearance.outfitStyle] || 0x1f6f43;
  const hair = HAIR_HEX[appearance.hairStyle] || 0x5e3720;

  const drawHeroFrame = (key: string, stepOffset: number, mood: "normal" | "celebrate" | "hurt") => {
    if (scene.textures.exists(key)) scene.textures.remove(key);
    const g = scene.make.graphics({ x: 0, y: 0 }, false);

    // Shadow
    g.fillStyle(0x123524, 0.25);
    g.fillEllipse(24, 44, 24, 7);

    const bounceY = mood === "celebrate" ? -4 : stepOffset !== 0 ? -1 : 0;

    // Legs / Boots
    g.fillStyle(0x4a2e1b, 1);
    g.fillRoundedRect(16, 34 + (stepOffset > 0 ? -2 : 0) + bounceY, 6, 9, 2);
    g.fillRoundedRect(26, 34 + (stepOffset < 0 ? -2 : 0) + bounceY, 6, 9, 2);

    // Tunic Body
    g.fillStyle(outfit, 1);
    g.lineStyle(2, 0x1b2e22, 1);
    g.fillRoundedRect(14, 21 + bounceY, 20, 16, 4);
    g.strokeRoundedRect(14, 21 + bounceY, 20, 16, 4);

    // Belt
    g.fillStyle(0xeab308, 1);
    g.fillRect(21, 30 + bounceY, 6, 3);

    // Arms
    g.fillStyle(outfit, 1);
    if (mood === "celebrate") {
      g.fillRoundedRect(7, 13 + bounceY, 7, 11, 3);
      g.fillRoundedRect(34, 13 + bounceY, 7, 11, 3);
    } else {
      g.fillRoundedRect(9, 22 + stepOffset + bounceY, 5, 11, 2);
      g.fillRoundedRect(34, 22 - stepOffset + bounceY, 5, 11, 2);
    }

    // Head
    g.fillStyle(skin, 1);
    g.lineStyle(2, 0x1b2e22, 1);
    g.fillCircle(24, 15 + bounceY, 10);
    g.strokeCircle(24, 15 + bounceY, 10);

    // Hair
    g.fillStyle(hair, 1);
    g.fillEllipse(24, 8 + bounceY, 18, 8);

    // Eyes
    if (mood === "hurt") {
      g.lineStyle(2, 0xc2410c, 1);
      g.lineBetween(18, 13 + bounceY, 22, 17 + bounceY);
      g.lineBetween(22, 13 + bounceY, 18, 17 + bounceY);
      g.lineBetween(26, 13 + bounceY, 30, 17 + bounceY);
      g.lineBetween(30, 13 + bounceY, 26, 17 + bounceY);
    } else {
      g.fillStyle(0x1b2e22, 1);
      g.fillCircle(20, 15 + bounceY, 1.8);
      g.fillCircle(28, 15 + bounceY, 1.8);
    }

    // Accessories
    if (appearance.accessoryStyle === "oak-glasses") {
      g.lineStyle(1.5, 0x1b2e22, 1);
      g.strokeCircle(20, 15 + bounceY, 3.2);
      g.strokeCircle(28, 15 + bounceY, 3.2);
      g.lineBetween(23, 15 + bounceY, 25, 15 + bounceY);
    } else if (appearance.accessoryStyle === "golden-crown") {
      g.fillStyle(0xfacc15, 1);
      g.fillTriangle(17, 6 + bounceY, 20, 1 + bounceY, 23, 6 + bounceY);
      g.fillTriangle(21, 6 + bounceY, 24, 0 + bounceY, 27, 6 + bounceY);
      g.fillTriangle(25, 6 + bounceY, 28, 1 + bounceY, 31, 6 + bounceY);
    } else if (appearance.accessoryStyle === "compass-satchel") {
      g.fillStyle(0xeab308, 1);
      g.fillCircle(32, 32 + bounceY, 3.5);
    }

    g.generateTexture(key, 48, 48);
    g.destroy();
  };

  drawHeroFrame("hero-idle-0", 0, "normal");
  drawHeroFrame("hero-idle-1", -1, "normal");
  drawHeroFrame("hero-walk-0", 2, "normal");
  drawHeroFrame("hero-walk-1", -2, "normal");
  drawHeroFrame("hero-celebrate", 0, "celebrate");
  drawHeroFrame("hero-hurt", 0, "hurt");

  if (!scene.anims.exists("hero-idle")) {
    scene.anims.create({
      key: "hero-idle",
      frames: [{ key: "hero-idle-0" }, { key: "hero-idle-1" }],
      frameRate: 3,
      repeat: -1,
    });
  }
  if (!scene.anims.exists("hero-walk")) {
    scene.anims.create({
      key: "hero-walk",
      frames: [{ key: "hero-walk-0" }, { key: "hero-idle-0" }, { key: "hero-walk-1" }, { key: "hero-idle-0" }],
      frameRate: 8,
      repeat: -1,
    });
  }

  // Static world & maze textures (created once per scene)
  const makeOnce = (key: string, w: number, h: number, draw: (g: Phaser.GameObjects.Graphics) => void) => {
    if (scene.textures.exists(key)) return;
    const g = scene.make.graphics({ x: 0, y: 0 }, false);
    draw(g);
    g.generateTexture(key, w, h);
    g.destroy();
  };

  makeOnce("tile-grass", 48, 48, (g) => {
    g.fillStyle(0x4fa85a, 1);
    g.fillRect(0, 0, 48, 48);
    g.fillStyle(0x3e9149, 1);
    g.fillRect(8, 10, 4, 4);
    g.fillRect(32, 34, 4, 4);
    g.fillStyle(0x6ac473, 1);
    g.fillRect(20, 22, 3, 3);
  });

  makeOnce("tile-path", 48, 48, (g) => {
    g.fillStyle(0xe5cfa0, 1);
    g.fillRect(0, 0, 48, 48);
    g.fillStyle(0xd3ba86, 1);
    g.fillRoundedRect(6, 8, 14, 10, 3);
    g.fillRoundedRect(26, 26, 16, 12, 3);
  });

  makeOnce("tile-stone-floor", 48, 48, (g) => {
    g.fillStyle(0xd9ceb2, 1);
    g.fillRect(0, 0, 48, 48);
    g.lineStyle(1.5, 0xbab095, 1);
    g.strokeRect(1, 1, 46, 46);
    g.fillStyle(0xc9be9f, 1);
    g.fillRect(8, 12, 8, 6);
    g.fillRect(30, 28, 10, 7);
  });

  makeOnce("tile-wall", 48, 48, (g) => {
    g.fillStyle(0x3a5a40, 1);
    g.fillRect(0, 0, 48, 48);
    g.fillStyle(0x4f7356, 1);
    g.fillRoundedRect(3, 3, 20, 18, 3);
    g.fillRoundedRect(25, 3, 20, 18, 3);
    g.fillRoundedRect(10, 24, 24, 20, 3);
    g.lineStyle(2, 0x1b2e22, 1);
    g.strokeRect(0, 0, 48, 48);
  });

  makeOnce("tile-water", 48, 48, (g) => {
    g.fillStyle(0x38bdf8, 1);
    g.fillRect(0, 0, 48, 48);
    g.fillStyle(0x7dd3fc, 0.8);
    g.fillRoundedRect(6, 14, 18, 4, 2);
    g.fillRoundedRect(22, 32, 20, 4, 2);
  });

  makeOnce("tile-bridge", 48, 48, (g) => {
    g.fillStyle(0x8b5a36, 1);
    g.fillRect(0, 0, 48, 48);
    g.lineStyle(2, 0x4a2e1b, 1);
    for (let y = 8; y < 48; y += 10) {
      g.lineBetween(0, y, 48, y);
    }
    g.strokeRect(0, 0, 48, 48);
  });

  makeOnce("obj-tree", 56, 64, (g) => {
    g.fillStyle(0x5c3a21, 1);
    g.fillRect(22, 38, 12, 22);
    g.fillStyle(0x1f5e3b, 1);
    g.fillCircle(28, 28, 22);
    g.fillStyle(0x2c7a4b, 1);
    g.fillCircle(24, 22, 16);
  });

  makeOnce("obj-trap", 48, 48, (g) => {
    g.fillStyle(0xd9ceb2, 1);
    g.fillRect(0, 0, 48, 48);
    g.fillStyle(0xf97316, 0.25);
    g.fillRect(4, 4, 40, 40);
    g.fillStyle(0x78716c, 1);
    g.lineStyle(1.5, 0x1b2e22, 1);
    const pts = [
      [12, 32, 16, 16, 20, 32],
      [28, 32, 32, 16, 36, 32],
    ];
    pts.forEach(([x1, y1, x2, y2, x3, y3]) => {
      g.fillTriangle(x1, y1, x2, y2, x3, y3);
      g.strokeTriangle(x1, y1, x2, y2, x3, y3);
    });
  });

  makeOnce("obj-key", 48, 48, (g) => {
    g.fillStyle(0xeab308, 1);
    g.lineStyle(2, 0x754806, 1);
    g.fillCircle(17, 24, 7);
    g.strokeCircle(17, 24, 7);
    g.fillStyle(0xfbf5e6, 1);
    g.fillCircle(17, 24, 2.5);
    g.fillStyle(0xeab308, 1);
    g.fillRect(23, 22, 14, 4);
    g.fillRect(30, 26, 3, 5);
    g.fillRect(34, 26, 3, 4);
  });

  makeOnce("obj-gem", 48, 48, (g) => {
    g.fillStyle(0x38bdf8, 1);
    g.lineStyle(2, 0x0369a1, 1);
    g.fillTriangle(24, 8, 12, 22, 36, 22);
    g.fillTriangle(24, 40, 12, 22, 36, 22);
    g.strokeTriangle(24, 8, 12, 22, 36, 22);
    g.strokeTriangle(24, 40, 12, 22, 36, 22);
  });

  makeOnce("obj-door", 48, 48, (g) => {
    g.fillStyle(0x64748b, 1);
    g.fillRoundedRect(4, 4, 40, 40, 4);
    g.lineStyle(2, 0x1e293b, 1);
    g.strokeRoundedRect(4, 4, 40, 40, 4);
    g.lineBetween(16, 4, 16, 44);
    g.lineBetween(32, 4, 32, 44);
    g.fillStyle(0xeab308, 1);
    g.fillCircle(24, 24, 5);
  });

  makeOnce("obj-portal", 48, 48, (g) => {
    g.fillStyle(0x1f5e3b, 1);
    g.fillCircle(24, 24, 20);
    g.fillStyle(0x38bdf8, 1);
    g.fillCircle(24, 24, 14);
    g.fillStyle(0xe0f2fe, 1);
    g.fillCircle(24, 24, 7);
  });

  makeOnce("npc-elder-oak", 48, 56, (g) => {
    g.fillStyle(0x6e472b, 1);
    g.fillRoundedRect(14, 22, 20, 30, 4);
    g.fillStyle(0x2c7a4b, 1);
    g.fillCircle(24, 18, 16);
    g.fillStyle(0xf4efe0, 1);
    g.fillTriangle(18, 30, 30, 30, 24, 44);
    g.fillStyle(0x1b2e22, 1);
    g.fillCircle(20, 25, 2);
    g.fillCircle(28, 25, 2);
  });

  makeOnce("npc-pip", 40, 40, (g) => {
    g.fillStyle(0xf59e0b, 1);
    g.fillCircle(20, 24, 12);
    g.fillTriangle(10, 16, 8, 6, 17, 13);
    g.fillTriangle(30, 16, 32, 6, 23, 13);
    g.fillStyle(0x1b2e22, 1);
    g.fillCircle(16, 22, 2);
    g.fillCircle(24, 22, 2);
  });

  makeOnce("npc-byte", 44, 48, (g) => {
    g.fillStyle(0x94a3b8, 1);
    g.fillRoundedRect(10, 10, 24, 18, 5);
    g.fillStyle(0x0f172a, 1);
    g.fillRect(14, 15, 16, 7);
    g.fillStyle(0x38bdf8, 1);
    g.fillCircle(18, 18, 2);
    g.fillCircle(26, 18, 2);
    g.fillStyle(0x64748b, 1);
    g.fillRoundedRect(12, 30, 20, 14, 4);
  });

  makeOnce("npc-guardian", 48, 48, (g) => {
    g.fillStyle(0x57534e, 1);
    g.fillRoundedRect(8, 10, 32, 34, 7);
    g.fillStyle(0xfacc15, 1);
    g.fillTriangle(14, 10, 20, 2, 24, 10);
    g.fillTriangle(24, 10, 28, 2, 34, 10);
    g.fillStyle(0xf97316, 1);
    g.fillRect(15, 20, 6, 4);
    g.fillRect(27, 20, 6, 4);
  });
}

// Keep unused import check clean if parseHex isn't needed directly elsewhere
export { parseHex };
