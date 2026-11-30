/* =========================================================
   LUDO KINGDOM - BOARD COORDINATES & PATH DATA (15x15 Grid)
   ========================================================= */

window.BOARD_DATA = (() => {
  // Turn order runs clockwise around the board
  const COLORS = ["red", "green", "yellow", "blue"];

  // 52 outer track tiles in clockwise order [row, col] (0-indexed: 0..14)
  // Index 0 is Red's start tile (6, 1)
  const MAIN_TRACK = [
    // Left arm top row (moving right)
    [6, 1], [6, 2], [6, 3], [6, 4], [6, 5],
    // Top arm left column (moving up)
    [5, 6], [4, 6], [3, 6], [2, 6], [1, 6], [0, 6],
    // Top edge (moving right)
    [0, 7], [0, 8],
    // Top arm right column (moving down)
    [1, 8], [2, 8], [3, 8], [4, 8], [5, 8],
    // Right arm top row (moving right)
    [6, 9], [6, 10], [6, 11], [6, 12], [6, 13], [6, 14],
    // Right edge (moving down)
    [7, 14], [8, 14],
    // Right arm bottom row (moving left)
    [8, 13], [8, 12], [8, 11], [8, 10], [8, 9],
    // Bottom arm right column (moving down)
    [9, 8], [10, 8], [11, 8], [12, 8], [13, 8], [14, 8],
    // Bottom edge (moving left)
    [14, 7], [14, 6],
    // Bottom arm left column (moving up)
    [13, 6], [12, 6], [11, 6], [10, 6], [9, 6],
    // Left arm bottom row (moving left)
    [8, 5], [8, 4], [8, 3], [8, 2], [8, 1], [8, 0],
    // Left edge (moving up)
    [7, 0], [6, 0]
  ];

  // Starting index on MAIN_TRACK for each player color
  const START_INDEX = {
    red: 0,      // [6, 1]
    green: 13,   // [1, 8]
    yellow: 26,  // [8, 13]
    blue: 39     // [13, 6]
  };

  // Directional entry arrows pointing into each color's home lane (step 50)
  const HOME_ENTRY_ARROWS = {
    red:    [7, 0],   // Points right into [7, 1]
    green:  [0, 7],   // Points down into [1, 7]
    yellow: [7, 14],  // Points left into [7, 13]
    blue:   [14, 7]   // Points up into [13, 7]
  };

  // All 8 safe squares on MAIN_TRACK (4 colored starts + 4 star squares)
  const SAFE_TRACK_INDICES = new Set([0, 8, 13, 21, 26, 34, 39, 47]);

  // The 4 neutral star squares (for rendering the star icon)
  const STAR_ONLY_INDICES = new Set([8, 21, 34, 47]);

  // 5-tile colored home stretches (steps 51..55 for each color)
  const HOME_STRETCH = {
    red:    [[7, 1], [7, 2], [7, 3], [7, 4], [7, 5]],
    green:  [[1, 7], [2, 7], [3, 7], [4, 7], [5, 7]],
    yellow: [[7, 13], [7, 12], [7, 11], [7, 10], [7, 9]],
    blue:   [[13, 7], [12, 7], [11, 7], [10, 7], [9, 7]]
  };

  // Exact yard token centers in 0..15 grid units (aligned with .yard-spot circles)
  const YARD_SPOTS = {
    red:    [[1.92, 1.92], [1.92, 4.08], [4.08, 1.92], [4.08, 4.08]],
    green:  [[1.92, 10.92], [1.92, 13.08], [4.08, 10.92], [4.08, 13.08]],
    yellow: [[10.92, 10.92], [10.92, 13.08], [13.08, 10.92], [13.08, 13.08]],
    blue:   [[10.92, 1.92], [10.92, 4.08], [13.08, 1.92], [13.08, 4.08]]
  };

  // Finished token parking spots inside each color's center triangle (step 56)
  const HOME_FINISH_SPOTS = {
    red:    [[6.85, 6.42], [7.28, 6.42], [7.72, 6.42], [8.15, 6.42]],
    green:  [[6.42, 6.85], [6.42, 7.28], [6.42, 7.72], [6.42, 8.15]],
    yellow: [[6.85, 8.58], [7.28, 8.58], [7.72, 8.58], [8.15, 8.58]],
    blue:   [[8.58, 6.85], [8.58, 7.28], [8.58, 7.72], [8.58, 8.15]]
  };

  // Create starting token arrays for Classic (4 tokens in yard) or Quick (2 tokens, 1 pre-unlocked)
  function createInitialTokens(gameType = "classic") {
    const startState = gameType === "quick" ? [0, -1] : [-1, -1, -1, -1];
    return {
      red: [...startState],
      green: [...startState],
      yellow: [...startState],
      blue: [...startState]
    };
  }

  // Active color combinations based on player count
  // 2 players sit diagonally opposite each other (classic Ludo rule)
  function getActiveColors(playerCount, preferredColor = "red") {
    if (playerCount === 2) {
      const oppositeMap = {
        red: ["red", "yellow"],
        green: ["green", "blue"],
        yellow: ["yellow", "red"],
        blue: ["blue", "green"]
      };
      return oppositeMap[preferredColor] || ["red", "yellow"];
    }
    if (playerCount === 3) {
      const startIdx = COLORS.indexOf(preferredColor);
      const list = [];
      for (let i = 0; i < 3; i++) {
        list.push(COLORS[(startIdx + i) % 4]);
      }
      return list;
    }
    const startIdx = COLORS.indexOf(preferredColor);
    const list = [];
    for (let i = 0; i < 4; i++) {
      list.push(COLORS[(startIdx + i) % 4]);
    }
    return list;
  }

  // Convert a player's step (0..50) into a global MAIN_TRACK index (0..51)
  // Returns -1 if token is in yard (-1), home stretch (51..55), or finished (56)
  function getGlobalTrackIndex(color, step) {
    if (step < 0 || step > 50) return -1;
    return (START_INDEX[color] + step) % 52;
  }

  // Check if a step is on a safe square (captures are blocked here)
  function isSafeStep(color, step) {
    if (step < 0 || step >= 51) return true;
    const globalIdx = getGlobalTrackIndex(color, step);
    return SAFE_TRACK_INDICES.has(globalIdx);
  }

  // Get exact [top%, left%] CSS coordinates for a MAIN_TRACK index (used for capture bursts)
  function getTrackPercentPosition(globalIdx) {
    const tile = MAIN_TRACK[globalIdx];
    if (!tile) return { top: 50, left: 50 };
    const [r, c] = tile;
    return { top: ((r + 0.5) / 15) * 100, left: ((c + 0.5) / 15) * 100 };
  }

  // Get exact [top%, left%] CSS coordinates for any token
  function getTokenPercentPosition(color, tokenIndex, step) {
    let r, c;

    if (step === -1) {
      [r, c] = YARD_SPOTS[color][tokenIndex];
      return { top: (r / 15) * 100, left: (c / 15) * 100 };
    }

    if (step >= 0 && step <= 50) {
      const globalIdx = getGlobalTrackIndex(color, step);
      [r, c] = MAIN_TRACK[globalIdx];
      return { top: ((r + 0.5) / 15) * 100, left: ((c + 0.5) / 15) * 100 };
    }

    if (step >= 51 && step <= 55) {
      [r, c] = HOME_STRETCH[color][step - 51];
      return { top: ((r + 0.5) / 15) * 100, left: ((c + 0.5) / 15) * 100 };
    }

    // step === 56 (Finished inside center home triangle)
    [r, c] = HOME_FINISH_SPOTS[color][tokenIndex];
    return { top: (r / 15) * 100, left: (c / 15) * 100 };
  }

  // Identify CSS class for any non-yard, non-center cell on the 15x15 grid
  function getCellClass(row, col) {
    for (const color of COLORS) {
      const [sr, sc] = MAIN_TRACK[START_INDEX[color]];
      if (sr === row && sc === col) return `start-${color}`;

      const homeCells = HOME_STRETCH[color];
      for (const [hr, hc] of homeCells) {
        if (hr === row && hc === col) return `home-${color}`;
      }

      const [ar, ac] = HOME_ENTRY_ARROWS[color];
      if (ar === row && ac === col) return `arrow-${color}`;
    }

    for (const starIdx of STAR_ONLY_INDICES) {
      const [tr, tc] = MAIN_TRACK[starIdx];
      if (tr === row && tc === col) return "safe-star";
    }

    return "";
  }

  // Check whether a [row, col] lies inside the 4 corner yards or center 3x3 home
  function isReservedArea(row, col) {
    const inRedYard = row < 6 && col < 6;
    const inGreenYard = row < 6 && col > 8;
    const inYellowYard = row > 8 && col > 8;
    const inBlueYard = row > 8 && col < 6;
    const inCenter = row >= 6 && row <= 8 && col >= 6 && col <= 8;
    return inRedYard || inGreenYard || inYellowYard || inBlueYard || inCenter;
  }


  // ==================== CUSTOM PER-THEME ARTWORK BOARD MAPS ====================
  // Strictly scoped per theme. Currently ONLY Volcanic Inferno (40 real painted stones + 4 lava home steps)
  // uses a custom board map; all other themes remain on the standard 52-tile grid.
  const CUSTOM_THEME_PATHS = {
    inferno: {
      imgUrl: "./assets/inferno/bg.webp",
      imgAspect: 558 / 1000,
      // Exact 1:1 square board box (440x440px on 558x1000 artwork) so circular tokens never stretch
      box: {
        x0: 60 / 558,
        x1: 500 / 558,
        y0: 282 / 1000,
        y1: 722 / 1000
      },
      trackLength: 40,
      maxTrackStep: 38,
      homeStartStep: 39,
      homeLength: 4,
      finalStep: 43,
      startIndex: {
        red: 0,
        green: 10,
        yellow: 20,
        blue: 30
      },
      // 4 colored start stones + 4 opposite rune safe stones
      safeIndices: new Set([0, 6, 10, 16, 20, 26, 30, 36]),
      // Exact pixel-measured centers of all 40 painted stones in clockwise order
      track: [
        [14.09, 41.14], [22.27, 41.14], [29.32, 40.23], [35.23, 37.27], [39.55, 32.5],
        [41.14, 26.59], [41.14, 19.32], [41.14, 11.82], [50.23, 11.82], [59.32, 11.82],
        [59.32, 19.32], [59.32, 26.59], [60.91, 32.5], [65.0, 37.27], [70.91, 40.23],
        [77.95, 41.14], [86.14, 41.14], [94.09, 41.14], [94.09, 49.09], [94.09, 57.27],
        [86.14, 57.27], [77.95, 57.27], [70.91, 58.18], [64.77, 61.82], [60.91, 66.82],
        [59.32, 73.41], [59.32, 81.59], [59.32, 89.32], [50.23, 89.32], [41.14, 89.32],
        [41.14, 81.59], [41.14, 73.41], [39.55, 66.82], [35.23, 61.82], [29.09, 58.18],
        [22.27, 57.27], [14.09, 57.27], [6.14, 57.27], [6.14, 49.09], [6.14, 41.14]
      ],
      // 4 steps per color along the open glowing lava rivers leading into the magma swirl
      home: {
        red: [[14.55, 49.09], [22.73, 49.09], [30.91, 49.09], [39.09, 49.09]],
        green: [[50.23, 19.55], [50.23, 26.36], [50.23, 33.18], [50.23, 39.55]],
        yellow: [[85.91, 49.09], [77.73, 49.09], [69.55, 49.09], [61.36, 49.09]],
        blue: [[50.23, 80.91], [50.23, 73.64], [50.23, 66.36], [50.23, 59.09]]
      },
      // 4 corner base spots inside the Red furnace, Green toxic pit, Yellow forge, and Blue electric core
      yards: {
        red: [[11.82, 12.27], [23.64, 12.27], [11.82, 25.0], [23.64, 25.0]],
        green: [[75.45, 16.82], [87.73, 16.82], [75.45, 29.55], [87.73, 29.55]],
        yellow: [[76.82, 72.73], [89.09, 72.73], [76.82, 85.45], [89.09, 85.45]],
        blue: [[10.0, 73.18], [22.73, 73.18], [10.0, 85.91], [22.73, 85.91]]
      },
      center: [50.0, 48.64],
      // Center magma swirl finish spots (step 43)
      finish: {
        red: [[44.77, 46.36], [44.77, 50.91], [47.5, 46.36], [47.5, 50.91]],
        green: [[47.95, 43.64], [52.5, 43.64], [47.95, 46.36], [52.5, 46.36]],
        yellow: [[55.68, 46.36], [55.68, 50.91], [52.95, 46.36], [52.95, 50.91]],
        blue: [[47.95, 53.64], [52.5, 53.64], [47.95, 50.91], [52.5, 50.91]]
      }
    },
    atlantis: {
      imgUrl: "./assets/atlantis/bg.webp",
      imgAspect: 558 / 1000,
      // Exact 1:1 square board box (437x437px on 558x1000 artwork) aligned to glowing cyan frame
      box: {
        x0: 60 / 558,
        x1: 497 / 558,
        y0: 281 / 1000,
        y1: 718 / 1000
      },
      trackLength: 44,
      maxTrackStep: 42,
      homeStartStep: 43,
      homeLength: 4,
      finalStep: 47,
      startIndex: {
        red: 0,
        green: 11,
        yellow: 22,
        blue: 33
      },
      // 4 colored crescent start tiles + 4 symmetric opposite-arm safe rune tiles
      safeIndices: new Set([0, 7, 11, 18, 22, 29, 33, 40]),
      // Exact pixel-measured centers of all 44 outer underwater rune tiles in clockwise order
      track: [
        [11.1, 41.53], [18.65, 41.53], [26.2, 41.53], [33.75, 41.53],
        [41.65, 33.75], [41.65, 26.2], [41.65, 18.65], [41.65, 11.1],
        [41.65, 3.66], [50.0, 3.66], [58.35, 3.66], [58.35, 11.1],
        [58.35, 18.65], [58.35, 26.2], [58.35, 33.75], [66.25, 41.53],
        [73.8, 41.53], [81.35, 41.53], [88.9, 41.53], [96.34, 41.53],
        [96.34, 50.0], [96.34, 58.35], [88.9, 58.35], [81.35, 58.35],
        [73.8, 58.35], [66.25, 58.35], [58.35, 66.13], [58.35, 73.57],
        [58.35, 81.24], [58.35, 88.9], [58.35, 96.34], [50.0, 96.34],
        [41.65, 96.34], [41.65, 88.9], [41.65, 81.24], [41.65, 73.57],
        [41.65, 66.13], [33.75, 58.35], [26.2, 58.35], [18.65, 58.35],
        [11.1, 58.35], [3.66, 58.35], [3.66, 50.0], [3.66, 41.53]
      ],
      // 4 colored home-stretch rune tiles per color leading into the central blue whirlpool
      home: {
        red: [[11.1, 50.0], [18.65, 50.0], [26.2, 50.0], [33.75, 50.0]],
        green: [[50.0, 11.1], [50.0, 18.65], [50.0, 26.2], [50.0, 33.75]],
        yellow: [[88.9, 50.0], [81.35, 50.0], [73.8, 50.0], [66.25, 50.0]],
        blue: [[50.0, 88.9], [50.0, 81.24], [50.0, 73.57], [50.0, 66.13]]
      },
      // 4 corner base spots inside the Red coral, Green vortex, Yellow medallion, and Blue vortex
      yards: {
        red: [[11.21, 11.56], [21.74, 11.56], [11.21, 22.08], [21.74, 22.08]],
        green: [[78.15, 11.56], [88.67, 11.56], [78.15, 22.08], [88.67, 22.08]],
        yellow: [[78.15, 78.26], [88.67, 78.26], [78.15, 88.79], [88.67, 88.79]],
        blue: [[11.21, 78.26], [21.74, 78.26], [11.21, 88.79], [21.74, 88.79]]
      },
      center: [50.0, 49.89],
      // Center glowing whirlpool finish spots (step 47)
      finish: {
        red: [[43.25, 47.6], [43.25, 52.17], [46.91, 47.6], [46.91, 52.17]],
        green: [[47.71, 43.02], [52.29, 43.02], [47.71, 46.68], [52.29, 46.68]],
        yellow: [[56.75, 47.6], [56.75, 52.17], [53.09, 47.6], [53.09, 52.17]],
        blue: [[47.71, 56.75], [52.29, 56.75], [47.71, 53.09], [52.29, 53.09]]
      }
    },
    cyberpunk: {
      imgUrl: "./assets/cyberpunk/bg.webp",
      imgAspect: 558 / 1000,
      // 1:1 square board box (460x460px on 558x1000 artwork) so 3D tokens stay undistorted while mapping true perspective tiles
      box: {
        x0: 49 / 558,
        x1: 509 / 558,
        y0: 286 / 1000,
        y1: 746 / 1000
      },
      trackLength: 44,
      maxTrackStep: 42,
      homeStartStep: 43,
      homeLength: 4,
      finalStep: 47,
      startIndex: {
        red: 0,
        green: 11,
        yellow: 22,
        blue: 33
      },
      // 4 colored start tiles + 4 symmetric opposite-arm safe nodes
      safeIndices: new Set([0, 7, 11, 18, 22, 29, 33, 40]),
      // Pixel-measured true 3D perspective centers of all 44 neon grid tiles (clockwise)
      track: [
        [18.8, 42.5], [24.35, 42.5], [29.89, 42.5], [35.43, 42.5],
        [44.46, 36.63], [44.58, 33.59], [44.69, 30.65], [44.79, 28.04],
        [44.89, 25.43], [49.78, 25.43], [54.57, 25.43], [54.74, 28.04],
        [54.92, 30.65], [55.11, 33.59], [55.32, 36.63], [64.35, 42.5],
        [70.0, 42.5], [75.54, 42.5], [81.09, 42.5], [86.63, 42.5],
        [87.5, 46.09], [88.48, 49.89], [82.61, 49.89], [76.74, 49.89],
        [70.87, 49.89], [65.11, 49.89], [55.75, 56.85], [56.0, 60.98],
        [56.27, 65.43], [56.55, 70.11], [56.85, 75.0], [49.89, 75.0],
        [43.15, 75.0], [43.33, 70.11], [43.5, 65.43], [43.66, 60.98],
        [43.81, 56.85], [34.78, 49.78], [29.02, 49.78], [23.26, 49.78],
        [17.28, 49.78], [10.98, 49.78], [11.96, 45.98], [13.15, 42.5]
      ],
      // 4 colored home-stretch tiles per color leading into the central neon vortex
      home: {
        red: [[18.04, 45.98], [23.8, 45.98], [29.46, 45.98], [35.11, 45.98]],
        green: [[49.81, 28.04], [49.83, 30.65], [49.86, 33.59], [49.89, 36.63]],
        yellow: [[81.85, 46.09], [76.09, 46.09], [70.33, 46.09], [64.67, 46.09]],
        blue: [[49.83, 70.11], [49.78, 65.43], [49.72, 60.98], [49.67, 56.85]]
      },
      // 4 corner base spots centered directly on each glowing neon platform
      yards: {
        red: [[23.7, 26.74], [31.09, 26.74], [23.26, 32.61], [31.09, 32.61]],
        green: [[68.91, 26.74], [76.3, 26.74], [69.35, 32.61], [77.17, 32.61]],
        yellow: [[74.57, 63.48], [82.83, 63.48], [75.87, 70.0], [84.13, 70.0]],
        blue: [[17.17, 63.48], [25.43, 63.48], [15.87, 70.0], [24.13, 70.0]]
      },
      center: [50.22, 45.76],
      // Center neon vortex finish spots (step 47)
      finish: {
        red: [[45.22, 44.13], [45.22, 47.39], [47.61, 44.13], [47.61, 47.39]],
        green: [[48.48, 42.17], [51.96, 42.17], [48.48, 44.13], [51.96, 44.13]],
        yellow: [[55.22, 44.13], [55.22, 47.39], [52.83, 44.13], [52.83, 47.39]],
        blue: [[48.48, 49.35], [51.96, 49.35], [48.48, 47.39], [51.96, 47.39]]
      }
    },
    cosmic: {
      imgUrl: "./assets/cosmic/bg.webp",
      imgAspect: 1536 / 2752,
      // Exact 1:1 square board box (1332x1332px on 1536x2752 artwork) locked to the outer space frame
      box: {
        x0: 102 / 1536,
        x1: 1434 / 1536,
        y0: 709 / 2752,
        y1: 2041 / 2752
      },
      trackLength: 44,
      maxTrackStep: 42,
      homeStartStep: 43,
      homeLength: 4,
      finalStep: 47,
      startIndex: {
        red: 0,
        green: 11,
        yellow: 22,
        blue: 33
      },
      // 4 colored start tiles + 4 painted 8-point star safe tiles (*6, *17, *28, *39)
      safeIndices: new Set([0, 6, 11, 17, 22, 28, 33, 39]),
      // Pixel-measured centers of all 44 outer cosmic rune tiles in clockwise order
      track: [
        [12.16, 42.23], [19.56, 42.23], [27.03, 42.23], [34.46, 42.23],
        [42.15, 34.53], [42.15, 27.1], [42.15, 19.63], [42.15, 12.12],
        [42.15, 4.62], [49.96, 4.62], [57.81, 4.62], [57.81, 12.12],
        [57.81, 19.63], [57.81, 27.1], [57.81, 34.53], [65.5, 42.23],
        [72.94, 42.23], [80.33, 42.23], [87.8, 42.23], [95.16, 42.23],
        [95.16, 50.08], [95.16, 57.88], [87.8, 57.88], [80.33, 57.88],
        [72.94, 57.88], [65.5, 57.88], [57.81, 65.62], [57.81, 73.05],
        [57.81, 80.59], [57.81, 88.14], [57.81, 95.65], [49.96, 95.65],
        [42.15, 95.65], [42.15, 88.14], [42.15, 80.59], [42.15, 73.05],
        [42.15, 65.62], [34.46, 57.88], [27.03, 57.88], [19.56, 57.88],
        [12.16, 57.88], [4.77, 57.88], [4.77, 50.08], [4.77, 42.23]
      ],
      // 4 colored home-stretch tiles per color leading into the central black hole
      home: {
        red: [[12.16, 50.08], [19.56, 50.08], [27.03, 50.08], [34.46, 50.08]],
        green: [[49.96, 12.12], [49.96, 19.63], [49.96, 27.1], [49.96, 34.53]],
        yellow: [[87.8, 50.08], [80.33, 50.08], [72.94, 50.08], [65.5, 50.08]],
        blue: [[49.96, 88.14], [49.96, 80.59], [49.96, 73.05], [49.96, 65.62]]
      },
      // 4 corner base spots inside Red Sun, Green Galaxy, Yellow Sun, and Blue Galaxy
      yards: {
        red: [[11.97, 11.94], [27.29, 11.94], [11.97, 27.25], [27.29, 27.25]],
        green: [[72.64, 11.94], [87.95, 11.94], [72.64, 27.25], [87.95, 27.25]],
        yellow: [[72.71, 72.97], [88.03, 72.97], [72.71, 88.29], [88.03, 88.29]],
        blue: [[11.94, 72.97], [27.25, 72.97], [11.94, 88.29], [27.25, 88.29]]
      },
      center: [50.0, 50.04],
      // Center black hole finish spots (step 47)
      finish: {
        red: [[43.02, 47.75], [43.02, 52.25], [46.55, 47.75], [46.55, 52.25]],
        green: [[47.75, 43.09], [52.25, 43.09], [47.75, 46.62], [52.25, 46.62]],
        yellow: [[56.98, 47.75], [56.98, 52.25], [53.45, 47.75], [53.45, 52.25]],
        blue: [[47.75, 56.98], [52.25, 56.98], [47.75, 53.45], [52.25, 53.45]]
      }
    },
    forest: {
      imgUrl: "./assets/forest/bg.webp",
      imgAspect: 1536 / 2752,
      // Exact 1:1 square board box (1226x1226px on 1536x2752 artwork) locked to the carved stone arms
      box: {
        x0: 155 / 1536,
        x1: 1381 / 1536,
        y0: 842 / 2752,
        y1: 2068 / 2752
      },
      trackLength: 44,
      maxTrackStep: 42,
      homeStartStep: 43,
      homeLength: 4,
      finalStep: 47,
      startIndex: {
        red: 0,
        green: 11,
        yellow: 22,
        blue: 33
      },
      // 4 colored start stones + 4 symmetric opposite-arm safe rune stones
      safeIndices: new Set([0, 7, 11, 18, 22, 29, 33, 40]),
      // Pixel-measured centers of all 44 carved forest rune stones in clockwise order
      track: [
        [11.46, 41.56], [19.09, 41.56], [26.67, 41.56], [34.3, 41.56],
        [42.13, 33.69], [42.13, 26.22], [42.13, 18.8], [42.13, 11.38],
        [42.13, 3.92], [49.92, 3.92], [57.71, 3.92], [57.71, 11.38],
        [57.71, 18.8], [57.71, 26.22], [57.71, 33.69], [65.7, 41.56],
        [73.29, 41.56], [80.91, 41.56], [88.54, 41.56], [96.13, 41.56],
        [96.13, 49.31], [96.13, 57.1], [88.54, 57.1], [80.91, 57.1],
        [73.29, 57.1], [65.7, 57.1], [57.71, 65.82], [57.71, 73.33],
        [57.71, 80.83], [57.71, 88.46], [57.71, 96.08], [49.92, 96.08],
        [42.13, 96.08], [42.13, 88.46], [42.13, 80.83], [42.13, 73.33],
        [42.13, 65.82], [34.3, 57.1], [26.67, 57.1], [19.09, 57.1],
        [11.46, 57.1], [3.79, 57.1], [3.79, 49.31], [3.79, 41.56]
      ],
      // 4 colored blank home-stretch stones per color leading into the golden-green central swirl
      home: {
        red: [[11.46, 49.31], [19.09, 49.31], [26.67, 49.31], [34.3, 49.31]],
        green: [[49.92, 11.38], [49.92, 18.8], [49.92, 26.22], [49.92, 33.69]],
        yellow: [[88.54, 49.31], [80.91, 49.31], [73.29, 49.31], [65.7, 49.31]],
        blue: [[49.92, 88.46], [49.92, 80.83], [49.92, 73.33], [49.92, 65.82]]
      },
      // 4 corner base spots inside the Red rose shrine, Green vortex, Yellow sun, and Blue crystal ring
      yards: {
        red: [[9.87, 9.14], [22.27, 9.14], [9.87, 21.53], [22.27, 21.53]],
        green: [[78.06, 8.48], [90.46, 8.48], [78.06, 20.88], [90.46, 20.88]],
        yellow: [[78.38, 76.35], [90.78, 76.35], [78.38, 88.74], [90.78, 88.74]],
        blue: [[9.87, 76.67], [22.27, 76.67], [9.87, 89.07], [22.27, 89.07]]
      },
      center: [50.08, 49.27],
      // Center golden-green swirl finish spots (step 47)
      finish: {
        red: [[42.99, 46.98], [42.99, 51.55], [46.57, 46.98], [46.57, 51.55]],
        green: [[47.8, 42.25], [52.37, 42.25], [47.8, 45.84], [52.37, 45.84]],
        yellow: [[57.18, 46.98], [57.18, 51.55], [53.59, 46.98], [53.59, 51.55]],
        blue: [[47.8, 56.28], [52.37, 56.28], [47.8, 52.69], [52.37, 52.69]]
      }
    }
  };

  function getCustomThemeMap(themeId) {
    return CUSTOM_THEME_PATHS[themeId] || null;
  }

  function getThemeTrackLength(themeId) {
    const map = CUSTOM_THEME_PATHS[themeId];
    return map ? map.trackLength : 52;
  }

  function getThemeMaxTrackStep(themeId) {
    const map = CUSTOM_THEME_PATHS[themeId];
    return map ? map.maxTrackStep : 50;
  }

  function getThemeHomeStartStep(themeId) {
    const map = CUSTOM_THEME_PATHS[themeId];
    return map ? map.homeStartStep : 51;
  }

  function getThemeFinalStep(themeId) {
    const map = CUSTOM_THEME_PATHS[themeId];
    return map ? map.finalStep : 56;
  }

  function getThemeGlobalTrackIndex(themeId, color, step) {
    const map = CUSTOM_THEME_PATHS[themeId];
    if (!map) return getGlobalTrackIndex(color, step);
    if (step < 0 || step > map.maxTrackStep) return -1;
    return (map.startIndex[color] + step) % map.trackLength;
  }

  function isThemeSafeGlobalIndex(themeId, globalIdx) {
    const map = CUSTOM_THEME_PATHS[themeId];
    if (!map) return SAFE_TRACK_INDICES.has(globalIdx);
    return map.safeIndices.has(globalIdx);
  }

  function isThemeSafeStep(themeId, color, step) {
    const map = CUSTOM_THEME_PATHS[themeId];
    if (!map) return isSafeStep(color, step);
    if (step < 0 || step >= map.homeStartStep) return true;
    const gIdx = getThemeGlobalTrackIndex(themeId, color, step);
    return map.safeIndices.has(gIdx);
  }

  function getCustomTrackPercentPosition(themeId, globalTrackIdx) {
    const map = CUSTOM_THEME_PATHS[themeId];
    if (!map) return getTrackPercentPosition(globalTrackIdx);
    const len = map.trackLength || map.track.length;
    const pt = map.track[((globalTrackIdx % len) + len) % len];
    return { left: pt[0], top: pt[1] };
  }

  function getCustomTokenPercentPosition(themeId, color, tokenIdx, step) {
    const map = CUSTOM_THEME_PATHS[themeId];
    if (!map) return getTokenPercentPosition(color, tokenIdx, step);
    if (step < 0) {
      const pt = map.yards[color][tokenIdx % 4];
      return { left: pt[0], top: pt[1] };
    }
    if (step >= map.finalStep) {
      const pt = map.finish[color][tokenIdx % 4];
      return { left: pt[0], top: pt[1] };
    }
    if (step >= map.homeStartStep) {
      const hIdx = Math.min(step - map.homeStartStep, map.home[color].length - 1);
      const pt = map.home[color][hIdx];
      return { left: pt[0], top: pt[1] };
    }
    const gIdx = getThemeGlobalTrackIndex(themeId, color, step);
    return getCustomTrackPercentPosition(themeId, gIdx);
  }

  return {
    getCustomThemeMap,
    getThemeTrackLength,
    getThemeMaxTrackStep,
    getThemeHomeStartStep,
    getThemeFinalStep,
    getThemeGlobalTrackIndex,
    isThemeSafeGlobalIndex,
    isThemeSafeStep,
    getCustomTrackPercentPosition,
    getCustomTokenPercentPosition,
    COLORS,
    MAIN_TRACK,
    START_INDEX,
    HOME_ENTRY_ARROWS,
    SAFE_TRACK_INDICES,
    HOME_STRETCH,
    FINAL_STEP: 56,
    createInitialTokens,
    getActiveColors,
    getGlobalTrackIndex,
    isSafeStep,
    getTrackPercentPosition,
    getTokenPercentPosition,
    getCellClass,
    isReservedArea
  };
})();
