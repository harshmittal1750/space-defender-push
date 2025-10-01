// 🌊 Infinite Wave Manager - Endless Alien Assault
// Creates spectacular alien formations for endless gameplay

class InfiniteWaveManager {
  constructor(gameEngine) {
    this.gameEngine = gameEngine;
    this.enabled = false;
    this.currentWave = 0;
    this.waveIntensity = 1.0;
    this.timeSinceLastWave = 0;
    this.waveDelay = 8000; // 8 seconds between waves
    this.formationQueue = [];
    this.activeFormations = [];

    // Wave composition
    this.alienMix = {
      basic: 0.4,
      fast: 0.2,
      tank: 0.15,
      swarm: 0.15,
      boss: 0.05,
      special: 0.05,
    };

    // Formation patterns library
    this.formations = this.initializeFormations();

    console.log("🌊 Infinite Wave Manager initialized");
  }

  initializeFormations() {
    return {
      // Classic formations
      V_FORMATION: {
        name: "V Formation",
        pattern: "v_shape",
        alienCount: 7,
        spacing: 50,
        speed: 0.1,
        scare: 2,
      },

      WALL: {
        name: "Alien Wall",
        pattern: "wall",
        alienCount: 10,
        spacing: 60,
        speed: 0.8,
        scare: 3,
      },

      CIRCLE: {
        name: "Death Circle",
        pattern: "circle",
        alienCount: 12,
        radius: 100,
        speed: 0.9,
        scare: 4,
      },

      SPIRAL: {
        name: "Spiral Attack",
        pattern: "spiral",
        alienCount: 15,
        spacing: 40,
        speed: 1.2,
        scare: 5,
      },

      DIAMOND: {
        name: "Diamond Formation",
        pattern: "diamond",
        alienCount: 9,
        spacing: 55,
        speed: 0.11,
        scare: 3,
      },

      SWARM: {
        name: "Chaotic Swarm",
        pattern: "swarm",
        alienCount: 20,
        spread: 150,
        speed: 0.13,
        scare: 6,
      },

      PINCER: {
        name: "Pincer Attack",
        pattern: "pincer",
        alienCount: 12,
        spacing: 70,
        speed: 0.1,
        scare: 4,
      },

      CASCADE: {
        name: "Cascading Waves",
        pattern: "cascade",
        alienCount: 18,
        layers: 3,
        spacing: 80,
        speed: 0.9,
        scare: 5,
      },

      ARROW: {
        name: "Arrow Formation",
        pattern: "arrow",
        alienCount: 8,
        spacing: 45,
        speed: 0.12,
        scare: 3,
      },

      CROSS: {
        name: "Cross Attack",
        pattern: "cross",
        alienCount: 13,
        spacing: 50,
        speed: 0.1,
        scare: 4,
      },

      HELIX: {
        name: "DNA Helix",
        pattern: "helix",
        alienCount: 16,
        spacing: 35,
        speed: 0.11,
        scare: 6,
      },

      BOSS_ESCORT: {
        name: "Boss Escort",
        pattern: "boss_escort",
        alienCount: 11, // 1 boss + 10 guards
        spacing: 60,
        speed: 0.8,
        scare: 7,
      },

      SCATTER: {
        name: "Scatter Formation",
        pattern: "scatter",
        alienCount: 25,
        spread: 200,
        speed: 0.14,
        scare: 5,
      },

      ZIGZAG: {
        name: "Zigzag Attack",
        pattern: "zigzag",
        alienCount: 14,
        spacing: 50,
        speed: 0.11,
        scare: 4,
      },

      DOUBLE_V: {
        name: "Double V",
        pattern: "double_v",
        alienCount: 14,
        spacing: 50,
        speed: 0.1,
        scare: 5,
      },
    };
  }

  enable() {
    this.enabled = true;
    this.currentWave = 0;
    this.waveIntensity = 1.0;
    this.timeSinceLastWave = this.waveDelay; // Start first wave immediately
    this.formationQueue = [];
    this.activeFormations = [];
    console.log(
      "🌊 Infinite Wave Mode: ENABLED - First wave will spawn immediately"
    );
  }

  disable() {
    this.enabled = false;
    this.activeFormations = [];
    console.log("🌊 Infinite Wave Mode: DISABLED");
  }

  update(deltaTime) {
    if (!this.enabled) return;

    this.timeSinceLastWave += deltaTime;

    // Update active formations
    this.updateActiveFormations(deltaTime);

    // Check if it's time to spawn a new wave
    if (this.timeSinceLastWave >= this.waveDelay) {
      this.spawnNextWave();
      this.timeSinceLastWave = 0;
    }

    // Gradually increase intensity
    this.waveIntensity += deltaTime * 0.00005; // Slow ramp up
  }

  spawnNextWave() {
    this.currentWave++;

    // Announce wave
    this.gameEngine.showNotification(
      `🌊 Wave ${this.currentWave} incoming!`,
      "info",
      2000
    );

    // Choose formation(s) based on wave number
    const formations = this.selectFormations();

    formations.forEach((formation, index) => {
      setTimeout(() => {
        this.spawnFormation(formation);
      }, index * 1500); // Stagger multiple formations
    });

    // Adjust wave delay based on intensity
    this.waveDelay = Math.max(5000, 8000 - this.waveIntensity * 100);
  }

  selectFormations() {
    const formations = [];
    const formationKeys = Object.keys(this.formations);

    // Wave 1-5: Single simple formation
    if (this.currentWave <= 5) {
      const simpleFormations = ["V_FORMATION", "WALL", "ARROW"];
      const selected =
        simpleFormations[Math.floor(Math.random() * simpleFormations.length)];
      formations.push(this.formations[selected]);
    }
    // Wave 6-15: Single medium formation
    else if (this.currentWave <= 15) {
      const mediumFormations = ["CIRCLE", "DIAMOND", "PINCER", "ZIGZAG"];
      const selected =
        mediumFormations[Math.floor(Math.random() * mediumFormations.length)];
      formations.push(this.formations[selected]);
    }
    // Wave 16-30: Complex formations or double formations
    else if (this.currentWave <= 30) {
      if (Math.random() < 0.3) {
        // Double formation
        const form1 =
          formationKeys[Math.floor(Math.random() * formationKeys.length)];
        formations.push(this.formations[form1]);
        formations.push(this.formations["SWARM"]);
      } else {
        const complexFormations = [
          "SPIRAL",
          "CASCADE",
          "HELIX",
          "CROSS",
          "DOUBLE_V",
        ];
        const selected =
          complexFormations[
            Math.floor(Math.random() * complexFormations.length)
          ];
        formations.push(this.formations[selected]);
      }
    }
    // Wave 31+: Chaos! Multiple formations, boss escorts
    else {
      const numFormations = Math.min(1 + Math.floor(this.currentWave / 20), 3);
      for (let i = 0; i < numFormations; i++) {
        const selected =
          formationKeys[Math.floor(Math.random() * formationKeys.length)];
        formations.push(this.formations[selected]);
      }

      // Occasional boss escort
      if (this.currentWave % 10 === 0) {
        formations.push(this.formations["BOSS_ESCORT"]);
      }
    }

    return formations;
  }

  spawnFormation(formationConfig) {
    const formation = {
      config: formationConfig,
      aliens: [],
      spawnTime: Date.now(),
      completed: false,
    };

    // Generate alien positions based on pattern
    const positions = this.generateFormationPositions(formationConfig);

    // Select alien types for this formation
    const alienTypes = this.selectAlienTypes(formationConfig);

    // Create aliens at each position
    positions.forEach((pos, index) => {
      const alienType = alienTypes[index % alienTypes.length];
      const alien = this.createAlienAtPosition(
        pos.x,
        pos.y,
        alienType,
        formationConfig
      );

      if (alien) {
        formation.aliens.push(alien);
        this.gameEngine.aliens.push(alien);
      }
    });

    this.activeFormations.push(formation);

    console.log(
      `🛸 Spawned ${formationConfig.name} with ${positions.length} aliens`
    );
  }

  generateFormationPositions(config) {
    const positions = [];
    const centerX = CONFIG.GAME.CANVAS_WIDTH / 2;
    const startY = -100;

    // Debug: Uncomment to see formation positions
    // console.log(`📐 Canvas: ${CONFIG.GAME.CANVAS_WIDTH}x${CONFIG.GAME.CANVAS_HEIGHT}, Center: ${centerX}, StartY: ${startY}`);

    switch (config.pattern) {
      case "v_shape":
        // V formation
        for (let i = 0; i < config.alienCount; i++) {
          const side = i % 2 === 0 ? 1 : -1;
          const row = Math.floor(i / 2);
          positions.push({
            x: centerX + side * row * config.spacing,
            y: startY - row * config.spacing,
          });
        }
        break;

      case "wall":
        // Horizontal wall
        const wallSpacing = CONFIG.GAME.CANVAS_WIDTH / (config.alienCount + 1);
        for (let i = 0; i < config.alienCount; i++) {
          positions.push({
            x: wallSpacing * (i + 1),
            y: startY,
          });
        }
        break;

      case "circle":
        // Circular formation
        const angleStep = (Math.PI * 2) / config.alienCount;
        for (let i = 0; i < config.alienCount; i++) {
          const angle = i * angleStep;
          positions.push({
            x: centerX + Math.cos(angle) * config.radius,
            y: startY + Math.sin(angle) * config.radius - config.radius,
          });
        }
        break;

      case "spiral":
        // Spiral pattern
        for (let i = 0; i < config.alienCount; i++) {
          const angle = i * 0.8;
          const radius = i * 10;
          positions.push({
            x: centerX + Math.cos(angle) * radius,
            y: startY - i * config.spacing * 0.5,
          });
        }
        break;

      case "diamond":
        // Diamond shape
        const diamondHalf = Math.floor(config.alienCount / 2);
        for (let i = 0; i < config.alienCount; i++) {
          const row = i < diamondHalf ? i : config.alienCount - 1 - i;
          positions.push({
            x:
              centerX +
              ((i < diamondHalf ? i : config.alienCount - 1 - i) -
                diamondHalf / 2) *
                config.spacing,
            y: startY - i * config.spacing * 0.6,
          });
        }
        break;

      case "swarm":
        // Random swarm
        for (let i = 0; i < config.alienCount; i++) {
          positions.push({
            x: centerX + (Math.random() - 0.5) * config.spread,
            y: startY - Math.random() * 200,
          });
        }
        break;

      case "pincer":
        // Two converging lines
        const pincerHalf = Math.floor(config.alienCount / 2);
        for (let i = 0; i < config.alienCount; i++) {
          const isLeft = i < pincerHalf;
          const offset = (i % pincerHalf) * config.spacing;
          positions.push({
            x: isLeft ? 50 + offset : CONFIG.GAME.CANVAS_WIDTH - 50 - offset,
            y: startY - i * 30,
          });
        }
        break;

      case "cascade":
        // Multiple waves
        for (let i = 0; i < config.alienCount; i++) {
          const layer = i % config.layers;
          const posInLayer = Math.floor(i / config.layers);
          positions.push({
            x: 50 + posInLayer * config.spacing,
            y: startY - layer * 80,
          });
        }
        break;

      case "arrow":
        // Arrow pointing down
        const arrowTip = Math.floor(config.alienCount / 3);
        for (let i = 0; i < config.alienCount; i++) {
          if (i < arrowTip) {
            // Tip
            positions.push({
              x: centerX,
              y: startY - i * config.spacing,
            });
          } else {
            // Sides
            const side = (i - arrowTip) % 2 === 0 ? 1 : -1;
            const row = Math.floor((i - arrowTip) / 2);
            positions.push({
              x: centerX + side * (row + 1) * config.spacing,
              y:
                startY - arrowTip * config.spacing + row * config.spacing * 0.5,
            });
          }
        }
        break;

      case "cross":
        // Cross formation
        const crossHalf = Math.floor(config.alienCount / 2);
        for (let i = 0; i < config.alienCount; i++) {
          if (i < crossHalf) {
            // Horizontal line
            positions.push({
              x: centerX + (i - crossHalf / 2) * config.spacing,
              y: startY,
            });
          } else {
            // Vertical line
            positions.push({
              x: centerX,
              y: startY - (i - crossHalf) * config.spacing,
            });
          }
        }
        break;

      case "helix":
        // DNA double helix
        for (let i = 0; i < config.alienCount; i++) {
          const isStrand1 = i % 2 === 0;
          const phase = i * 0.5;
          const offset = Math.sin(phase) * 80;
          positions.push({
            x: centerX + (isStrand1 ? offset : -offset),
            y: startY - i * config.spacing,
          });
        }
        break;

      case "boss_escort":
        // Boss in center with guards
        positions.push({ x: centerX, y: startY }); // Boss

        // Circle of guards
        const guardCount = config.alienCount - 1;
        const guardAngle = (Math.PI * 2) / guardCount;
        for (let i = 0; i < guardCount; i++) {
          const angle = i * guardAngle;
          positions.push({
            x: centerX + Math.cos(angle) * 100,
            y: startY + Math.sin(angle) * 60,
          });
        }
        break;

      case "scatter":
        // Completely random
        for (let i = 0; i < config.alienCount; i++) {
          positions.push({
            x: Math.random() * CONFIG.GAME.CANVAS_WIDTH,
            y: startY - Math.random() * 300,
          });
        }
        break;

      case "zigzag":
        // Zigzag pattern
        for (let i = 0; i < config.alienCount; i++) {
          const zigzag = i % 2 === 0 ? 1 : -1;
          positions.push({
            x: centerX + zigzag * (Math.floor(i / 2) * config.spacing),
            y: startY - i * config.spacing * 0.5,
          });
        }
        break;

      case "double_v":
        // Two V formations
        for (let i = 0; i < config.alienCount; i++) {
          const isSecondV = i >= config.alienCount / 2;
          const localIndex = i % (config.alienCount / 2);
          const side = localIndex % 2 === 0 ? 1 : -1;
          const row = Math.floor(localIndex / 2);
          positions.push({
            x: centerX + side * row * config.spacing + (isSecondV ? 100 : -100),
            y: startY - row * config.spacing - (isSecondV ? 100 : 0),
          });
        }
        break;
    }

    return positions;
  }

  selectAlienTypes(formationConfig) {
    const types = [];

    // Boss escort special handling
    if (formationConfig.pattern === "boss_escort") {
      types.push("BOSS"); // First alien is boss
      for (let i = 1; i < formationConfig.alienCount; i++) {
        types.push(Math.random() < 0.5 ? "TANK" : "SHIELDED");
      }
      return types;
    }

    // Select types based on wave intensity and formation
    const intensity = Math.min(this.waveIntensity, 3.0);

    for (let i = 0; i < formationConfig.alienCount; i++) {
      const rand = Math.random();

      if (rand < this.alienMix.basic / intensity) {
        types.push("BASIC");
      } else if (
        rand <
        (this.alienMix.basic + this.alienMix.fast) / intensity
      ) {
        types.push("FAST");
      } else if (
        rand <
        (this.alienMix.basic + this.alienMix.fast + this.alienMix.tank) /
          intensity
      ) {
        types.push("TANK");
      } else if (
        rand <
        (this.alienMix.basic +
          this.alienMix.fast +
          this.alienMix.tank +
          this.alienMix.swarm) /
          intensity
      ) {
        types.push("SWARM");
      } else if (rand < 0.95) {
        // Special aliens
        const specials = ["STEALTH", "BERSERKER", "SHIELDED", "SPLITTER"];
        types.push(specials[Math.floor(Math.random() * specials.length)]);
      } else {
        types.push("BOSS");
      }
    }

    return types;
  }

  createAlienAtPosition(x, y, type, formationConfig) {
    // Check if we're at max aliens
    if (this.gameEngine.aliens.length >= CONFIG.GAME.PERFORMANCE.MAX_ALIENS) {
      console.warn(
        "⚠️ Max alien limit reached:",
        CONFIG.GAME.PERFORMANCE.MAX_ALIENS
      );
      return null;
    }

    const alien = new Alien(x, y, type);

    // Ensure alien is active
    alien.active = true;

    // Apply formation speed modifier
    alien.baseSpeed *= formationConfig.speed;

    // IMPORTANT: Re-initialize movement with new speed!
    alien.initializeMovement();

    // Apply intensity scaling
    alien.health = Math.ceil(alien.health * (1 + this.waveIntensity * 0.1));
    alien.maxHealth = alien.health;

    // Debug: Uncomment to see alien creation details
    // console.log(`👾 Created ${type} at (${Math.round(x)}, ${Math.round(y)}) - Speed: ${alien.baseSpeed.toFixed(2)}, VY: ${alien.vy.toFixed(2)}`);

    return alien;
  }

  updateActiveFormations(deltaTime) {
    // Remove completed formations
    this.activeFormations = this.activeFormations.filter((formation) => {
      const aliensAlive = formation.aliens.filter(
        (alien) => alien.active
      ).length;
      return aliensAlive > 0;
    });
  }

  getStats() {
    return {
      enabled: this.enabled,
      currentWave: this.currentWave,
      intensity: this.waveIntensity.toFixed(2),
      activeFormations: this.activeFormations.length,
      nextWaveIn: Math.ceil((this.waveDelay - this.timeSinceLastWave) / 1000),
    };
  }
}

// Export for use in game engine
if (typeof module !== "undefined" && module.exports) {
  module.exports = InfiniteWaveManager;
}
