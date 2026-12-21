// engine.js: bundled 2026-12-01T09:08:03.000Z from r3/battle with esbuild 0.28.2. Read-only copy; see SOURCES.md. Do not edit.

// ../../r3/battle/engine/src/roster.gen.ts
var RULES = {
  "ring": [
    "Infra",
    "Agent",
    "Data",
    "Game",
    "Shader",
    "Type",
    "Interface"
  ],
  "ringRule": "An attack is 1.5x against the next discipline on the ring and 0.67x against the previous one; every other pairing is 1x. Dual disciplines multiply.",
  "team": {
    "size": 3,
    "budget": 7
  },
  "costRule": "stat = floor + span x percentile rank of one fact within the roster (ties share the mean rank). HP 270 + 70 x rank(commits at the pinned SHA, on the card's own paths where it shares a repository); ATK 95 + 35 x rank(GitHub stars on the date its receipt gives); DEF 95 + 35 x rank(check files matching the proof glob at the pinned SHA); SPD 95 + 35 x rank(commits per active day). Cost from the stat total (HP / 2.5 + ATK + DEF + SPD): 500 or more costs 4, 475 to 499 costs 3, 445 to 474 costs 2, below 445 costs 1; a team of three spends at most 7.",
  "generated": "2026-11-01"
};
var FIGHTERS = [
  {
    "id": "turboslide",
    "title": "Turboslide",
    "year": 2026,
    "disciplines": [
      "Agent",
      "Interface"
    ],
    "stats": {
      "hp": 336,
      "atk": 111,
      "def": 128,
      "spd": 128
    },
    "total": 501.4,
    "cost": 4,
    "trait": {
      "name": "Preloaded",
      "rule": "Turboslide loads each page before you click, so its first move after entering goes first.",
      "hook": "priority +1 on the first move after switching in; resets on switch-out",
      "receipt": "Turboslide@3e22c8f54:apps/studio/src/router.tsx:84; README.md:69 (168 ms from click to a settled studio)"
    },
    "moves": [
      {
        "id": "live-pointers",
        "name": "Live Pointers",
        "feature": "People and AI agents edit one deck at once, each with a named pointer; changes appear within a second.",
        "discipline": "Agent",
        "power": 30,
        "accuracy": 0.95,
        "pp": 10,
        "hits": {
          "min": 2,
          "max": 2
        },
        "receipt": "Turboslide@3e22c8f54:AGENTS.md:104-107; README.md:40; apps/studio/src/components/site/pages-copy.ts:254,704; apps/studio/home-deck/recorded-chips/chips.json:2",
        "note": "Two hits, one per agent. The product page replays recorded CLI runs (argv, exit code and stdout kept per step); external writes reach an open editor within a second. Live pointers itself sits behind Tools > Advanced tools."
      },
      {
        "id": "perfect-export",
        "name": "Perfect Export",
        "feature": "PowerPoint pages export as screenshots, checked against the screen before saving, so the file matches the editor.",
        "discipline": "Interface",
        "power": 60,
        "accuracy": 1,
        "pp": 8,
        "receipt": "Turboslide@3e22c8f54:README.md:66; packages/theme/brand/facts.json:45-48",
        "note": "Never misses: the decoded page is compared with the shot before the file exists. Worst page 0.003 percent off over 170 pages."
      },
      {
        "id": "two-tone",
        "name": "Two Tone",
        "feature": "Pictures print in two colors through an 8 by 8 dot pattern, and the editor and the export match pixel for pixel.",
        "discipline": "Interface",
        "power": 50,
        "accuracy": 1,
        "pp": 10,
        "critChance": 0.25,
        "receipt": "Turboslide@3e22c8f54:README.md:65; docs/native.md:3-4, 16-22",
        "note": "Raised critical chance: three backends light the same cells, so the print never drifts (0 disagreements over 30 screens of 360,000 cells)."
      },
      {
        "id": "revision-check",
        "name": "Revision Check",
        "feature": "Every edit names the deck version it read. An edit made on an old version is refused, so nobody overwrites newer work.",
        "discipline": "Agent",
        "power": 0,
        "accuracy": 1,
        "pp": 10,
        "selfEffect": {
          "type": "barrier",
          "chance": 1,
          "amount": 0.5
        },
        "receipt": "Turboslide@3e22c8f54:packages/agent/src/generate/manifest.ts:80; README.md:117; AGENTS.md:68-78, 100-103",
        "note": "A stale write bounces, so half of the next hit is absorbed. Agents also meet a lease: a write to a slide another author holds is 409 unless forced."
      }
    ],
    "facts": {
      "build": {
        "value": 1232,
        "unit": "commits",
        "receipt": "git rev-list --count 3e22c8f54"
      },
      "reach": {
        "value": 5,
        "unit": "GitHub stars",
        "receipt": "gh api repos/Kevin-Liu-01/Turboslide --jq .stargazers_count (2026-10-30)"
      },
      "proof": {
        "value": 768,
        "unit": "check files",
        "receipt": "gh api repos/Kevin-Liu-01/Turboslide/git/trees/3e22c8f54?recursive=1 | grep -cE <glob>"
      },
      "pace": {
        "value": 33.3,
        "unit": "commits per active day",
        "receipt": "1232 commits over 37 distinct commit dates, 2026-09-10 to 2026-10-22"
      }
    },
    "url": "https://www.turboslide.com",
    "repo": "https://github.com/Kevin-Liu-01/Turboslide"
  },
  {
    "id": "glyphfield",
    "title": "Glyphfield",
    "year": 2026,
    "disciplines": [
      "Type",
      "Shader"
    ],
    "stats": {
      "hp": 319,
      "atk": 124,
      "def": 126,
      "spd": 118
    },
    "total": 495.6,
    "cost": 3,
    "trait": {
      "name": "Deterministic",
      "rule": "The same request always returns the same graphic, so its moves never miss.",
      "hook": "accuracy = 1 for this fighter",
      "receipt": "Glyphfield@0fb6cbd71:README.md:93"
    },
    "moves": [
      {
        "id": "material-lab",
        "name": "Material Lab",
        "feature": "Design Lab sets a brand's logo over any of 197 live shaders, animated textures from the graphics card.",
        "discipline": "Shader",
        "power": 70,
        "accuracy": 0.95,
        "pp": 8,
        "receipt": "Glyphfield@0fb6cbd71:README.md:41, 55-57; src/app/page.tsx:203-206"
      },
      {
        "id": "motion-study",
        "name": "Motion Study",
        "feature": "The Animation tool turns the brand's text, logo and images into timed scenes, exported as GIF or MP4.",
        "discipline": "Type",
        "power": 55,
        "accuracy": 1,
        "pp": 10,
        "selfEffect": {
          "type": "spdUp",
          "chance": 1,
          "amount": 1
        },
        "receipt": "Glyphfield@0fb6cbd71:README.md:39"
      },
      {
        "id": "editable-layers",
        "name": "Source View",
        "feature": "Every tool opens its state as editable code, and an edit there updates the same visual controls.",
        "discipline": "Type",
        "power": 0,
        "accuracy": 1,
        "pp": 10,
        "selfEffect": {
          "type": "barrier",
          "chance": 1,
          "amount": 0.4
        },
        "receipt": "Glyphfield@0fb6cbd71:README.md:51"
      },
      {
        "id": "agent-api",
        "name": "Agent API",
        "feature": "AI agents make templates and backgrounds with one web request and get a vector graphic back, no browser needed.",
        "discipline": "Shader",
        "power": 45,
        "accuracy": 1,
        "pp": 10,
        "priority": 1,
        "receipt": "Glyphfield@0fb6cbd71:README.md:93"
      }
    ],
    "facts": {
      "build": {
        "value": 409,
        "unit": "commits",
        "receipt": "git rev-list --count 0fb6cbd71"
      },
      "reach": {
        "value": 19,
        "unit": "GitHub stars",
        "receipt": "gh api repos/Kevin-Liu-01/Glyphfield --jq .stargazers_count (2026-10-30)"
      },
      "proof": {
        "value": 301,
        "unit": "check files",
        "receipt": "gh api repos/Kevin-Liu-01/Glyphfield/git/trees/0fb6cbd71?recursive=1 | grep -cE <glob>"
      },
      "pace": {
        "value": 9.3,
        "unit": "commits per active day",
        "receipt": "409 commits over 44 distinct commit dates, 2026-07-22 to 2026-10-28"
      }
    },
    "url": "https://www.glyphfield.com/studio",
    "repo": "https://github.com/Kevin-Liu-01/Glyphfield"
  },
  {
    "id": "jarhead",
    "title": "Jarhead",
    "year": 2026,
    "disciplines": [
      "Agent",
      "Interface"
    ],
    "stats": {
      "hp": 328,
      "atk": 127,
      "def": 122,
      "spd": 126
    },
    "total": 506.2,
    "cost": 4,
    "trait": {
      "name": "Relaunch",
      "rule": "Jarhead relaunches after a crash, so the first hit that would end it leaves 1 Health.",
      "hook": "survive the first knockout at 1 HP, once per battle",
      "receipt": "Jarhead@50d54e83c:README.md:86; README.md:396; apps/mac/Sources/Jarhead/Daemon/DaemonProcess.swift:245"
    },
    "moves": [
      {
        "id": "wake-word",
        "name": "Wake Word",
        "feature": "Asleep, it listens on the Mac only for its name. Touch ID or a password must pass before it takes a command.",
        "discipline": "Agent",
        "power": 0,
        "accuracy": 1,
        "pp": 5,
        "selfEffect": {
          "type": "barrier",
          "chance": 1,
          "amount": 0.4
        },
        "receipt": "Jarhead@50d54e83c:README.md:67, 406",
        "note": "A barrier because nothing reaches the session until the gate passes: Touch ID, Apple Watch, the Mac password or a passphrase."
      },
      {
        "id": "reflex",
        "name": "Reflex",
        "feature": 'Clear commands such as "scroll" or "click Save" skip the AI model and run in about 8 ms.',
        "discipline": "Agent",
        "power": 35,
        "accuracy": 1,
        "pp": 15,
        "priority": 1,
        "receipt": "Jarhead@50d54e83c:README.md:71; README.md:365",
        "note": "Priority because the ear dispatches in 8 ms median before the voice or the brain hears about it."
      },
      {
        "id": "threads",
        "name": "Threads",
        "feature": "Up to three extra Jarheads split a request, each working at once with its own AI model.",
        "discipline": "Agent",
        "power": 18,
        "accuracy": 0.95,
        "pp": 10,
        "hits": {
          "min": 1,
          "max": 4
        },
        "receipt": "Jarhead@50d54e83c:README.md:72; README.md:392",
        "note": "One hit per live lane: the main conversation plus up to three threads."
      },
      {
        "id": "swift-hands",
        "name": "Computer Use",
        "feature": "It takes a screenshot, finds a button by its label and clicks it, using 71 tools for the Mac.",
        "discipline": "Interface",
        "power": 55,
        "accuracy": 1,
        "pp": 10,
        "receipt": "Jarhead@50d54e83c:README.md:70; README.md:397",
        "note": "Accuracy 1 because the hands are AX-first: they find the control by its label, and a screenshot checks the work."
      }
    ],
    "facts": {
      "build": {
        "value": 708,
        "unit": "commits",
        "receipt": "git rev-list --count 50d54e83c"
      },
      "reach": {
        "value": 30,
        "unit": "GitHub stars",
        "receipt": "gh api repos/Kevin-Liu-01/Jarhead --jq .stargazers_count (2026-10-30)"
      },
      "proof": {
        "value": 226,
        "unit": "check files",
        "receipt": "gh api repos/Kevin-Liu-01/Jarhead/git/trees/50d54e83c?recursive=1 | grep -cE <glob>"
      },
      "pace": {
        "value": 26.22,
        "unit": "commits per active day",
        "receipt": "708 commits over 27 distinct commit dates, 2026-08-10 to 2026-10-23"
      }
    },
    "url": "https://jarhead.kevinliu.studio/",
    "repo": "https://github.com/Kevin-Liu-01/Jarhead"
  },
  {
    "id": "katagami",
    "title": "Katagami",
    "year": 2026,
    "disciplines": [
      "Type",
      "Interface"
    ],
    "stats": {
      "hp": 303,
      "atk": 104,
      "def": 100,
      "spd": 107
    },
    "total": 432.2,
    "cost": 1,
    "trait": {
      "name": "Variable",
      "rule": "Its weights run 100 to 900, so you set Weight Axis: heavier hits harder, misses more.",
      "hook": "move power and accuracy read a visitor-set wght",
      "receipt": "Katagami@3f3a0ea:README.md:36"
    },
    "moves": [
      {
        "id": "bezier-points",
        "name": "Bezier Points",
        "feature": "The site draws the word Katagami as outlines; drag any curve point and the letter reshapes.",
        "discipline": "Type",
        "power": 120,
        "accuracy": 0.95,
        "pp": 10,
        "receipt": "Katagami@3f3a0ea:README.md:20, 25"
      },
      {
        "id": "weight-axis",
        "name": "Weight Axis",
        "feature": "Each Katagami style is a variable font: one file holding every weight, plus a matching Italic.",
        "discipline": "Type",
        "power": 135,
        "accuracy": 0.75,
        "axis": {
          "tag": "wght",
          "min": 100,
          "max": 900,
          "step": 10,
          "default": 600,
          "power": [
            75,
            0.1
          ],
          "accuracy": [
            1.05,
            -5e-4
          ],
          "accuracyCap": 1
        },
        "pp": 10,
        "receipt": "Katagami@3f3a0ea:README.md:23, 36-40, 51"
      },
      {
        "id": "shared-skeleton",
        "name": "Shared Skeleton",
        "feature": "Sans, Round, Text, Serif and Mono are built on one shared skeleton, so the site's slider morphs a word through all five.",
        "discipline": "Interface",
        "power": 0,
        "accuracy": 1,
        "pp": 8,
        "selfEffect": {
          "type": "heal",
          "chance": 1,
          "amount": 60
        },
        "receipt": "Katagami@3f3a0ea:README.md:9, 25"
      },
      {
        "id": "confusables-apart",
        "name": "Confusables Apart",
        "feature": "Katagami Mono, the coding style, gives 0, O, 1, l and I clearly different shapes, so code reads without mix-ups.",
        "discipline": "Interface",
        "power": 100,
        "accuracy": 1,
        "pp": 12,
        "critChance": 0.2,
        "receipt": "Katagami@3f3a0ea:README.md:40, 57"
      }
    ],
    "facts": {
      "build": {
        "value": 116,
        "unit": "commits",
        "receipt": "git rev-list --count 3f3a0ea50"
      },
      "reach": {
        "value": 1,
        "unit": "GitHub stars",
        "receipt": "gh api repos/Kevin-Liu-01/Katagami --jq .stargazers_count (2026-10-30)"
      },
      "proof": {
        "value": 5,
        "unit": "check files",
        "receipt": "gh api repos/Kevin-Liu-01/Katagami/git/trees/3f3a0ea50?recursive=1 | grep -cE <glob>"
      },
      "pace": {
        "value": 6.82,
        "unit": "commits per active day",
        "receipt": "116 commits over 17 distinct commit dates, 2026-10-07 to 2026-10-29"
      }
    },
    "url": "https://katagami.kevinliu.studio/",
    "repo": "https://github.com/Kevin-Liu-01/Katagami"
  },
  {
    "id": "claude-of-tanks",
    "title": "Claude of Tanks",
    "year": 2026,
    "disciplines": [
      "Game",
      "Shader"
    ],
    "stats": {
      "hp": 340,
      "atk": 130,
      "def": 130,
      "spd": 130
    },
    "total": 526,
    "cost": 4,
    "trait": {
      "name": "Seeded",
      "rule": "The game's simulation is seeded, so this card's damage varies only on a critical hit.",
      "hook": "variance = 1 for this fighter",
      "receipt": "claude-of-tanks@ccb2041c4:AGENTS.md:122-124; docs/HOW-IT-WORKS.md:5; src/sim/damage.ts:10,14-15"
    },
    "moves": [
      {
        "id": "sabot-round",
        "name": "Sabot Round",
        "feature": "Fires an armor-piercing dart, one of five shell types, checked against the armor plate and angle it hits.",
        "discipline": "Game",
        "power": 80,
        "accuracy": 0.95,
        "pp": 8,
        "piercing": 0.5,
        "receipt": "claude-of-tanks@ccb2041c4:docs/HOW-IT-WORKS.md:257-262; README.md:155-157",
        "note": "Piercing models penetration against effective armor: the killcam ledger reads pen 792 mm against 671 mm effective."
      },
      {
        "id": "killcam",
        "name": "Killcam",
        "feature": "An X-ray replay shows why a tank died: the shell's path through its armor and the parts it wrecked.",
        "discipline": "Shader",
        "power": 65,
        "accuracy": 1,
        "pp": 10,
        "executeThreshold": 0.35,
        "receipt": "claude-of-tanks@ccb2041c4:docs/FEATURES.md:426-427; docs/HOW-IT-WORKS.md:344-345",
        "note": "A finisher: it hits harder below 35% HP because the killcam is how a destroyed tank is shown."
      },
      {
        "id": "one-spec",
        "name": "One Spec",
        "feature": "Each tank is one record of armor, gun, crew and look, so the garage, bots and battle always agree.",
        "discipline": "Game",
        "power": 0,
        "accuracy": 1,
        "pp": 10,
        "selfEffect": {
          "type": "defUp",
          "chance": 1,
          "amount": 2
        },
        "receipt": "claude-of-tanks@ccb2041c4:docs/HOW-IT-WORKS.md:176-181"
      },
      {
        "id": "column-fire",
        "name": "14 v 14",
        "feature": "Battles run 7 against 7 and one switch makes them 14 against 14, with bots or with friends in multiplayer rooms.",
        "discipline": "Game",
        "power": 25,
        "accuracy": 0.9,
        "pp": 10,
        "hits": {
          "min": 2,
          "max": 3
        },
        "receipt": "claude-of-tanks@ccb2041c4:src/sim/matchRuleset.ts:942-947; docs/GAME-MODES.md:418-423; docs/MULTIPLAYER-V2.md:788-789"
      }
    ],
    "facts": {
      "build": {
        "value": 18504,
        "unit": "commits",
        "receipt": "git rev-list --count ccb2041c4"
      },
      "reach": {
        "value": 519,
        "unit": "GitHub stars",
        "receipt": "gh api repos/Kevin-Liu-01/claude-of-tanks --jq .stargazers_count (2026-10-30)"
      },
      "proof": {
        "value": 2121,
        "unit": "check files",
        "receipt": "gh api repos/Kevin-Liu-01/claude-of-tanks/git/trees/ccb2041c4?recursive=1 | grep -cE <glob>"
      },
      "pace": {
        "value": 192.75,
        "unit": "commits per active day",
        "receipt": "18504 commits over 96 distinct commit dates, 2026-07-27 to 2026-10-30"
      }
    },
    "url": "https://cot.kevinliu.studio/",
    "repo": "https://github.com/Kevin-Liu-01/claude-of-tanks"
  },
  {
    "id": "mailroom",
    "title": "Mailroom",
    "year": 2026,
    "disciplines": [
      "Data",
      "Agent"
    ],
    "stats": {
      "hp": 286,
      "atk": 109,
      "def": 105,
      "spd": 105
    },
    "total": 433.4,
    "cost": 1,
    "trait": {
      "name": "Per-Rule Cap",
      "rule": "Trash rules past their cap refuse to run, so no hit takes over half its Health.",
      "hook": "damage per hit clamps to 50% of this fighter's max HP",
      "receipt": "mailroom@bc389e255:src/lib/engine/run.ts:125-126; src/lib/policy/schema.ts:69; README.md:58"
    },
    "moves": [
      {
        "id": "rules",
        "name": "Rules",
        "feature": "Rules you can read in one screen become Gmail filters, so new mail is labeled the moment it lands, at no cost.",
        "discipline": "Data",
        "power": 65,
        "accuracy": 1,
        "pp": 20,
        "priority": 1,
        "receipt": "mailroom@bc389e255:README.md:9-10, 23, 26",
        "note": "Priority because routes compile to Gmail filters that file new mail the moment it lands; deep PP because the rules cost nothing."
      },
      {
        "id": "five-questions",
        "name": "Five Questions",
        "feature": 'An AI model answers five questions about each email the rules miss, like "needs action", as probabilities.',
        "discipline": "Agent",
        "power": 21,
        "accuracy": 0.95,
        "pp": 10,
        "hits": {
          "min": 5,
          "max": 5
        },
        "receipt": "mailroom@bc389e255:src/lib/ai/triage.ts:43-67; README.md:9-12",
        "note": "Always five hits: category, automated, needs action, time-sensitive and disposable."
      },
      {
        "id": "ask-in-plain-words",
        "name": "Ask In Plain Words",
        "feature": `Ask in plain words, like "who hasn't replied to me", and get an editable Gmail search with ranked results.`,
        "discipline": "Data",
        "power": 105,
        "accuracy": 0.95,
        "pp": 10,
        "critChance": 0.2,
        "receipt": "mailroom@bc389e255:README.md:24; src/lib/search/compile.ts; src/lib/search/rerank.ts",
        "note": "Critical chance because Jev reranks the conversations by the signal asked for, so the top result lands hardest."
      },
      {
        "id": "undo",
        "name": "Undo",
        "feature": "Every run previews first and writes a receipt, and Undo puts labels, filters and policy back, whole or per message.",
        "discipline": "Data",
        "power": 0,
        "accuracy": 1,
        "pp": 5,
        "selfEffect": {
          "type": "heal",
          "chance": 1,
          "amount": 50
        },
        "receipt": "mailroom@bc389e255:README.md:56; README.md:46; src/app/api/runs/[id]/undo/route.ts",
        "note": "A heal because Undo puts the labels, filters and policy back."
      }
    ],
    "facts": {
      "build": {
        "value": 61,
        "unit": "commits",
        "receipt": "git rev-list --count bc389e255"
      },
      "reach": {
        "value": 2,
        "unit": "GitHub stars",
        "receipt": "gh api repos/Kevin-Liu-01/mailroom --jq .stargazers_count (2026-10-30)"
      },
      "proof": {
        "value": 16,
        "unit": "check files",
        "receipt": "gh api repos/Kevin-Liu-01/mailroom/git/trees/bc389e255?recursive=1 | grep -cE <glob>"
      },
      "pace": {
        "value": 4.69,
        "unit": "commits per active day",
        "receipt": "61 commits over 13 distinct commit dates, 2026-09-25 to 2026-10-24"
      }
    },
    "url": "https://mailroom.kevinliu.studio/",
    "repo": "https://github.com/Kevin-Liu-01/mailroom"
  },
  {
    "id": "local-search",
    "title": "Local Search",
    "year": 2026,
    "disciplines": [
      "Infra",
      "Agent"
    ],
    "stats": {
      "hp": 295,
      "atk": 120,
      "def": 107,
      "spd": 101
    },
    "total": 446,
    "cost": 2,
    "trait": {
      "name": "Cached",
      "rule": "Repeat searches return saved results in a median 6.5 ms, so a reused move goes first.",
      "hook": "move gains priority +1 after its first use",
      "receipt": "Local-Search@7047959:README.md:106-108 (384.5 ms cold, 6.5 ms cached)"
    },
    "moves": [
      {
        "id": "browser-query",
        "name": "Browser Query",
        "feature": "Your agent searches the web in the browser you already use, with no separate search service.",
        "discipline": "Infra",
        "power": 61,
        "accuracy": 0.95,
        "pp": 10,
        "receipt": "Local-Search@7047959:README.md:3-7"
      },
      {
        "id": "stable-json",
        "name": "Stable JSON",
        "feature": "Results arrive as JSON in one fixed shape, and failures carry an error code agents can act on.",
        "discipline": "Agent",
        "power": 57,
        "accuracy": 1,
        "pp": 15,
        "receipt": "Local-Search@7047959:README.md:99-100"
      },
      {
        "id": "148-7-ms",
        "name": "Fast Search",
        "feature": "Its July 2026 benchmark measured a 148.7 ms median search, mixing fresh searches with answers from saved results.",
        "discipline": "Infra",
        "power": 55,
        "accuracy": 1,
        "pp": 10,
        "selfEffect": {
          "type": "spdUp",
          "chance": 1,
          "amount": 1
        },
        "receipt": "Local-Search@7047959:README.md:104-108; benchmarks/hosted-search-2026-07-21.md"
      },
      {
        "id": "53-4-tokens",
        "name": "Compact Results",
        "feature": "Each result is short, a median 53.4 tokens (the word pieces AI models read), so agents can take in more results.",
        "discipline": "Agent",
        "power": 0,
        "accuracy": 1,
        "pp": 8,
        "selfEffect": {
          "type": "heal",
          "chance": 1,
          "amount": 45
        },
        "receipt": "Local-Search@7047959:README.md:112-114"
      }
    ],
    "facts": {
      "build": {
        "value": 76,
        "unit": "commits",
        "receipt": "git rev-list --count 46756a027"
      },
      "reach": {
        "value": 16,
        "unit": "GitHub stars",
        "receipt": "gh api repos/Kevin-Liu-01/Local-Search --jq .stargazers_count (2026-10-30)"
      },
      "proof": {
        "value": 17,
        "unit": "check files",
        "receipt": "gh api repos/Kevin-Liu-01/Local-Search/git/trees/46756a027?recursive=1 | grep -cE <glob>"
      },
      "pace": {
        "value": 3.62,
        "unit": "commits per active day",
        "receipt": "76 commits over 21 distinct commit dates, 2026-07-19 to 2026-10-16"
      }
    },
    "url": "https://lsearch.dev/",
    "repo": "https://github.com/Kevin-Liu-01/Local-Search"
  },
  {
    "id": "agent-pets",
    "title": "Agent Pets",
    "year": 2026,
    "disciplines": [
      "Game",
      "Agent"
    ],
    "stats": {
      "hp": 270,
      "atk": 104,
      "def": 114,
      "spd": 95
    },
    "total": 421,
    "cost": 1,
    "trait": {
      "name": "Three Repeats",
      "rule": "Pets play every action three times, so moves that hit more than once hit three times.",
      "hook": "hits = 3 for this fighter's multi-hit moves",
      "receipt": "Agent-Pets@a3f9fdd85:site/codex-pet-runtime.mjs:8,50-52"
    },
    "moves": [
      {
        "id": "sixteen-looks",
        "name": "Sixteen Looks",
        "feature": "An idle pet looks toward your pointer, using 16 drawn poses, one per direction.",
        "discipline": "Game",
        "power": 100,
        "accuracy": 1,
        "pp": 15,
        "priority": 1,
        "receipt": "Agent-Pets@a3f9fdd85:site/codex-pet-runtime.mjs:70-78; site/pet-gaze.mjs:1; README.md:102-111",
        "note": "Never misses: the gaze follows the pointer wherever it goes."
      },
      {
        "id": "run-cycle",
        "name": "Run Cycle",
        "feature": "The run animation plays eight pixel-art frames at 120 ms each, then holds the last one for 220 ms.",
        "discipline": "Game",
        "power": 40,
        "accuracy": 0.95,
        "pp": 10,
        "hits": {
          "min": 2,
          "max": 3
        },
        "receipt": "Agent-Pets@a3f9fdd85:site/codex-pet-runtime.mjs:26-27",
        "note": "With Three Repeats it always lands 3 hits."
      },
      {
        "id": "needs-attention",
        "name": "Needs Attention",
        "feature": "When your agent needs you, an optional local script makes the pet wait, and its badge stays until you read it.",
        "discipline": "Agent",
        "power": 70,
        "accuracy": 0.95,
        "pp": 10,
        "effect": {
          "type": "stun",
          "chance": 0.3
        },
        "receipt": "Agent-Pets@a3f9fdd85:site/companion-notifications.mjs:4-10; integrations/README.md:4, 12-14, 17-22",
        "note": "Stun models the persistent attention signal: the pet holds its Waiting row until the notification is marked read."
      },
      {
        "id": "safety-border",
        "name": "Safety Border",
        "feature": "Every frame keeps at least 16 clear pixels around the pet, and an audit rejects any frame that touches the edge.",
        "discipline": "Game",
        "power": 0,
        "accuracy": 1,
        "pp": 10,
        "selfEffect": {
          "type": "barrier",
          "chance": 1,
          "amount": 0.4
        },
        "receipt": "Agent-Pets@a3f9fdd85:AGENTS.md:15-17; README.md:127-131; scripts/audit_hi_bit_pet_library.py:2"
      }
    ],
    "facts": {
      "build": {
        "value": 4,
        "unit": "commits",
        "receipt": "git rev-list --count a3f9fdd85"
      },
      "reach": {
        "value": 1,
        "unit": "GitHub stars",
        "receipt": "gh api repos/Kevin-Liu-01/Agent-Pets --jq .stargazers_count (2026-10-30)"
      },
      "proof": {
        "value": 53,
        "unit": "check files",
        "receipt": "gh api repos/Kevin-Liu-01/Agent-Pets/git/trees/a3f9fdd85?recursive=1 | grep -cE <glob>"
      },
      "pace": {
        "value": 1,
        "unit": "commits per active day",
        "receipt": "4 commits over 4 distinct commit dates, 2026-07-20 to 2026-10-08"
      }
    },
    "url": "https://agentpets.kevinliu.studio/",
    "repo": "https://github.com/Kevin-Liu-01/Agent-Pets"
  },
  {
    "id": "loop",
    "title": "Loop",
    "year": 2026,
    "disciplines": [
      "Agent",
      "Data"
    ],
    "stats": {
      "hp": 307,
      "atk": 122,
      "def": 109,
      "spd": 111
    },
    "total": 464.8,
    "cost": 2,
    "trait": {
      "name": "Daily Refresh",
      "rule": "Skills improve with each refresh, so its Reach grows every third turn, up to 2 times.",
      "hook": "atk stage +1 at the end of every third turn while active, cap +2",
      "receipt": "Loop@b81262add:README.md:35"
    },
    "moves": [
      {
        "id": "source-scan",
        "name": "Source Scan",
        "feature": "Each skill lists the sources it depends on, like feeds, docs, blogs and GitHub, and each refresh scans them first.",
        "discipline": "Data",
        "power": 60,
        "accuracy": 1,
        "pp": 15,
        "selfEffect": {
          "type": "critUp",
          "chance": 1,
          "amount": 0.2
        },
        "receipt": "Loop@b81262add:README.md:70, 184"
      },
      {
        "id": "refresh-run",
        "name": "Refresh Run",
        "feature": "An AI agent reads what changed, searches the web and rewrites the skill as a new version.",
        "discipline": "Agent",
        "power": 85,
        "accuracy": 0.95,
        "pp": 10,
        "receipt": "Loop@b81262add:README.md:33, 185-187"
      },
      {
        "id": "full-diff",
        "name": "Full Diff",
        "feature": "Every refresh shows the skill before and after, with each removed and added line marked for review.",
        "discipline": "Data",
        "power": 75,
        "accuracy": 1,
        "pp": 10,
        "piercing": 0.5,
        "receipt": "Loop@b81262add:README.md:41, 62, 159; lib/text-diff.ts:8-80"
      },
      {
        "id": "queue-fan-out",
        "name": "Queue Fan-out",
        "feature": "A daily job queues a refresh for each skill that is due, and cloud workers run them unattended.",
        "discipline": "Agent",
        "power": 32,
        "accuracy": 0.95,
        "pp": 10,
        "hits": {
          "min": 2,
          "max": 3
        },
        "receipt": "Loop@b81262add:README.md:39, 49, 130-132"
      }
    ],
    "facts": {
      "build": {
        "value": 159,
        "unit": "commits",
        "receipt": "git rev-list --count b81262add"
      },
      "reach": {
        "value": 18,
        "unit": "GitHub stars",
        "receipt": "gh api repos/Kevin-Liu-01/Loop --jq .stargazers_count (2026-10-30)"
      },
      "proof": {
        "value": 37,
        "unit": "check files",
        "receipt": "gh api repos/Kevin-Liu-01/Loop/git/trees/b81262add?recursive=1 | grep -cE <glob>"
      },
      "pace": {
        "value": 7.57,
        "unit": "commits per active day",
        "receipt": "159 commits over 21 distinct commit dates, 2026-03-28 to 2026-10-16"
      }
    },
    "url": "https://loooop.dev/",
    "repo": "https://github.com/Kevin-Liu-01/Loop"
  },
  {
    "id": "agent-machines",
    "title": "Agent Machines",
    "year": 2026,
    "disciplines": [
      "Agent",
      "Infra"
    ],
    "stats": {
      "hp": 315,
      "atk": 127,
      "def": 124,
      "spd": 109
    },
    "total": 486,
    "cost": 3,
    "trait": {
      "name": "Persistent",
      "rule": "Stopped machines keep files. Out of play, it keeps stat changes but loses conditions.",
      "hook": "skip stage reset on switch; clear status on switch",
      "receipt": "Agent-Machines@49447b5:README.md:238-241, 248-253"
    },
    "moves": [
      {
        "id": "provision",
        "name": "Provision",
        "feature": "It starts a cloud machine for an agent, runs its work, shows its files and logs, then tears it down.",
        "discipline": "Infra",
        "power": 0,
        "accuracy": 1,
        "pp": 10,
        "selfEffect": {
          "type": "defUp",
          "chance": 1,
          "amount": 2
        },
        "receipt": "Agent-Machines@49447b5:README.md:27, 56-60"
      },
      {
        "id": "four-runtimes",
        "name": "Four Runtimes",
        "feature": "One shared interface runs Claude Code, Codex, Hermes or OpenClaw, so switching agents takes one change.",
        "discipline": "Agent",
        "power": 22,
        "accuracy": 0.95,
        "pp": 10,
        "hits": {
          "min": 1,
          "max": 4
        },
        "receipt": "Agent-Machines@49447b5:README.md:26, 90-95"
      },
      {
        "id": "provider-route",
        "name": "Compute Adapters",
        "feature": "Its cloud is one setting, so an agent runs on Daytona, E2B, Sprites or Vercel Sandbox.",
        "discipline": "Infra",
        "power": 60,
        "accuracy": 1,
        "pp": 10,
        "adapts": true,
        "receipt": "Agent-Machines@49447b5:README.md:27, 90-95, 245-246",
        "note": "adapts: the move takes whichever of its two disciplines hits harder (new engine field)"
      },
      {
        "id": "worker-library",
        "name": "Worker Library",
        "feature": "Agents can load any of 161 skills and 39 tool servers, and the dashboard shows which are verified.",
        "discipline": "Agent",
        "power": 55,
        "accuracy": 1,
        "pp": 15,
        "critChance": 0.2,
        "receipt": "Agent-Machines@49447b5:README.md:30, 34-37"
      }
    ],
    "facts": {
      "build": {
        "value": 313,
        "unit": "commits",
        "receipt": "git rev-list --count 24fe11ea3"
      },
      "reach": {
        "value": 30,
        "unit": "GitHub stars",
        "receipt": "gh api repos/Kevin-Liu-01/Agent-Machines --jq .stargazers_count (2026-10-30)"
      },
      "proof": {
        "value": 252,
        "unit": "check files",
        "receipt": "gh api repos/Kevin-Liu-01/Agent-Machines/git/trees/24fe11ea3?recursive=1 | grep -cE <glob>"
      },
      "pace": {
        "value": 7.28,
        "unit": "commits per active day",
        "receipt": "313 commits over 43 distinct commit dates, 2026-05-05 to 2026-10-16"
      }
    },
    "url": "https://www.agent-machines.dev/",
    "repo": "https://github.com/Kevin-Liu-01/Agent-Machines"
  },
  {
    "id": "prototemplate",
    "title": "Prototemplate",
    "year": 2026,
    "disciplines": [
      "Shader",
      "Type"
    ],
    "stats": {
      "hp": 332,
      "atk": 114,
      "def": 111,
      "spd": 124
    },
    "total": 481.8,
    "cost": 3,
    "trait": {
      "name": "Paused Offscreen",
      "rule": "Its animations pause off screen, so out of play it regains 6% Health a turn.",
      "hook": "end of turn: if benched, heal 6% of max HP",
      "receipt": "Prototemplate@d8ebecaa1:ARCHITECTURE.md:239-240 (sections/visibility.ts: loops pause off screen)"
    },
    "moves": [
      {
        "id": "horizon-field",
        "name": "Horizon Field",
        "feature": "A black hole drawn live bends the page's ruled lines into arcs, and your pointer can bend them too.",
        "discipline": "Shader",
        "power": 85,
        "accuracy": 0.9,
        "pp": 8,
        "receipt": "Prototemplate@d8ebecaa1:src/lib/horizon-field.ts:1-21, 38-40, 45-52",
        "note": "The heaviest hit. Light from the whole accretion field piles onto a photon ring at the rim."
      },
      {
        "id": "studio-field",
        "name": "Studio Field",
        "feature": "Ten animated patterns of square dots share one graphics canvas, so a page can run many at once.",
        "discipline": "Shader",
        "power": 28,
        "accuracy": 0.95,
        "pp": 10,
        "hits": {
          "min": 2,
          "max": 3
        },
        "receipt": "Prototemplate@d8ebecaa1:src/lib/studio-field.ts:44-49, 122-152; content/docs/components/(fields)/dither.mdx:100",
        "note": "Several hits, one per preset that lands."
      },
      {
        "id": "type-field",
        "name": "Glyph Rain",
        "feature": 'Glyphs from eight writing systems rain down and gather into the word "language" in one script after another.',
        "discipline": "Type",
        "power": 55,
        "accuracy": 1,
        "pp": 10,
        "selfEffect": {
          "type": "critUp",
          "chance": 1,
          "amount": 0.2
        },
        "receipt": "Prototemplate@d8ebecaa1:src/lib/glyph-field.ts:1-12; ARCHITECTURE.md:259",
        "note": "The caliper prints the word's measured advance, so the next hit is aimed. Nothing spawns mid-air and nothing vanishes mid-flight."
      },
      {
        "id": "every-sentence",
        "name": "Every Sentence",
        "feature": "A headline breaks into glyphs and regroups as the same sentence in the next language, right-to-left included.",
        "discipline": "Type",
        "power": 65,
        "accuracy": 1,
        "pp": 10,
        "effect": {
          "type": "stun",
          "chance": 0.2
        },
        "receipt": "Prototemplate@d8ebecaa1:src/components/shared/EverySentence.tsx:13-21; content/docs/components/(language-and-motion)/motion.mdx:59",
        "note": "May leave the defender Blocked while the sentence reassembles. The docs plate runs the dossier headline in seven languages."
      }
    ],
    "facts": {
      "build": {
        "value": 1025,
        "unit": "commits",
        "receipt": "git rev-list --count d8ebecaa1"
      },
      "reach": {
        "value": 6,
        "unit": "GitHub stars",
        "receipt": "gh api repos/Kevin-Liu-01/Prototemplate --jq .stargazers_count (2026-10-30)"
      },
      "proof": {
        "value": 44,
        "unit": "check files",
        "receipt": "gh api repos/Kevin-Liu-01/Prototemplate/git/trees/d8ebecaa1?recursive=1 | grep -cE <glob>"
      },
      "pace": {
        "value": 16.02,
        "unit": "commits per active day",
        "receipt": "1025 commits over 64 distinct commit dates, 2026-07-30 to 2026-10-30"
      }
    },
    "url": "https://www.prototemplate.com",
    "repo": "https://github.com/Kevin-Liu-01/Prototemplate"
  },
  {
    "id": "bday-land",
    "title": "bday.land",
    "year": 2026,
    "disciplines": [
      "Game",
      "Interface"
    ],
    "stats": {
      "hp": 299,
      "atk": 97,
      "def": 120,
      "spd": 103
    },
    "total": 439.6,
    "cost": 1,
    "trait": {
      "name": "Every Doodle Lands",
      "rule": "A friend's blob throws up to five doodles, so when +999 Love lands, all five hit.",
      "hook": "hits = max for this fighter",
      "receipt": "birthdayland@6ebac76e9:src/world/interaction/AttackSequence.tsx:74-75,134"
    },
    "moves": [
      {
        "id": "plus999-love",
        "name": "Doodle Barrage",
        "feature": "On the island, a friend's blob pelts you with the doodles they drew on their card, then says their message.",
        "discipline": "Game",
        "power": 27,
        "accuracy": 0.95,
        "pp": 10,
        "hits": {
          "min": 1,
          "max": 5
        },
        "receipt": "birthdayland@6ebac76e9:src/world/interaction/AttackSequence.tsx:74-75,134; src/world/interaction/attack/HitStickers.tsx:9; README.md:30-31",
        "note": "The hit count follows the card: one shot per doodle up to five, or three hearts when the card has none. The trait fixes it at five. +999 LOVE is the first of the five damage words the impact stickers cycle through."
      },
      {
        "id": "whack-a-gnome",
        "name": "Whack-a-Gnome",
        "feature": "The first of twelve festival games: bonk gnomes for 45 seconds, but never a llama.",
        "discipline": "Game",
        "power": 105,
        "accuracy": 0.9,
        "pp": 10,
        "critChance": 0.2,
        "receipt": "birthdayland@6ebac76e9:src/games/booths.ts:18-31; src/games/games/whack-a-gnome/meta.ts:7-13",
        "note": "Gold-hat gnomes (+15) and the snow bunny (+25) are the critical hits; llamas are friends."
      },
      {
        "id": "leave-a-card",
        "name": "Leave a Card",
        "feature": "Friends open one link, with no account, and build a card in seven steps, from a message to a selfie.",
        "discipline": "Interface",
        "power": 85,
        "accuracy": 1,
        "pp": 15,
        "priority": 1,
        "receipt": "birthdayland@6ebac76e9:src/features/contribute/types.ts:142-150; README.md:17-18, 24-26, 88",
        "note": "Priority because friends need nothing but the URL. The steps are who, say it, draw, snap, film, face and stick it."
      },
      {
        "id": "light-a-candle",
        "name": "Light a Candle",
        "feature": "The cake has one candle per friend, and each lights when you hug that friend's blob, showing who you found.",
        "discipline": "Game",
        "power": 0,
        "accuracy": 1,
        "pp": 8,
        "selfEffect": {
          "type": "heal",
          "chance": 1,
          "amount": 50
        },
        "receipt": "birthdayland@6ebac76e9:src/world/scene/props/Candles.tsx:110-115; README.md:32",
        "note": "One candle per friend stays unlit until that friend is hugged, then its flame pops in."
      }
    ],
    "facts": {
      "build": {
        "value": 94,
        "unit": "commits",
        "receipt": "git rev-list --count 6ebac76e9"
      },
      "reach": {
        "value": 0,
        "unit": "GitHub stars",
        "receipt": "gh api repos/Kevin-Liu-01/birthdayland --jq .stargazers_count (2026-10-30)"
      },
      "proof": {
        "value": 140,
        "unit": "check files",
        "receipt": "gh api repos/Kevin-Liu-01/birthdayland/git/trees/6ebac76e9?recursive=1 | grep -cE <glob>"
      },
      "pace": {
        "value": 4.48,
        "unit": "commits per active day",
        "receipt": "94 commits over 21 distinct commit dates, 2026-09-19 to 2026-10-28"
      }
    },
    "url": "https://bday.land/",
    "repo": "https://github.com/Kevin-Liu-01/birthdayland"
  },
  {
    "id": "powerlifting",
    "title": "Princeton Powerlifting",
    "year": 2026,
    "disciplines": [
      "Type",
      "Interface"
    ],
    "stats": {
      "hp": 274,
      "atk": 97,
      "def": 95,
      "spd": 97
    },
    "total": 398.6,
    "cost": 1,
    "trait": {
      "name": "No Flash",
      "rule": "Both kg and lb are on the page, so switching never flashes, and it cannot be stunned.",
      "hook": "stun chance against this fighter = 0",
      "receipt": "Princeton-Powerlifting@ca20b1059:components/Units.tsx:3-5; README.md:26"
    },
    "moves": [
      {
        "id": "primary-mark",
        "name": "Primary Mark",
        "feature": "The club's main logo, drawn in code: a tiger head over a loaded barbell above the club name.",
        "discipline": "Type",
        "power": 130,
        "accuracy": 1,
        "pp": 5,
        "receipt": "Princeton-Powerlifting@ca20b1059:lib/brand/marks.ts:235-245,549; lib/brand/tiger-front.ts:1-4",
        "note": "Tagged Needs TML. The tiger is the head-on carved head (lib/brand/tiger-front.ts), chosen 2026-10-18 and made primary on 2026-10-30; the three-quarter Apex Sharp head it replaced is archived. lib/brand holds 67 draft heads at the pin."
      },
      {
        "id": "chamfered-alphabet",
        "name": "Chamfered Alphabet",
        "feature": "A block alphabet with cut corners, drawn as shapes in code, so wordmarks need no font file.",
        "discipline": "Type",
        "power": 105,
        "accuracy": 1,
        "pp": 10,
        "priority": 1,
        "receipt": "Princeton-Powerlifting@ca20b1059:lib/brand/letters.ts:1-15; lib/brand/marks.ts:198-208; README.md:42"
      },
      {
        "id": "84-icons",
        "name": "Icon Set",
        "feature": "84 icons for lifting, meets and the club, drawn on one grid with one line weight, plus solid squat, bench and deadlift.",
        "discipline": "Interface",
        "power": 30,
        "accuracy": 0.95,
        "pp": 10,
        "hits": {
          "min": 2,
          "max": 5
        },
        "receipt": "Princeton-Powerlifting@ca20b1059:README.md:30,45; lib/brand/icons/index.ts:1-23"
      },
      {
        "id": "six-colorways",
        "name": "Six Colorways",
        "feature": "Every logo comes in six color versions for dark and light backgrounds, drawn by the same code so they always match.",
        "discipline": "Interface",
        "power": 0,
        "accuracy": 1,
        "pp": 10,
        "selfEffect": {
          "type": "defUp",
          "chance": 1,
          "amount": 2
        },
        "receipt": "Princeton-Powerlifting@ca20b1059:lib/brand/marks.ts:22-29,43; app/brand/BrandKit.tsx:163-180"
      }
    ],
    "facts": {
      "build": {
        "value": 5,
        "unit": "commits",
        "receipt": "git rev-list --count ca20b1059"
      },
      "reach": {
        "value": 0,
        "unit": "GitHub stars",
        "receipt": "gh api repos/Kevin-Liu-01/Princeton-Powerlifting --jq .stargazers_count (2026-10-30)"
      },
      "proof": {
        "value": 0,
        "unit": "check files",
        "receipt": "gh api repos/Kevin-Liu-01/Princeton-Powerlifting/git/trees/ca20b1059?recursive=1 | grep -cE <glob>"
      },
      "pace": {
        "value": 1.67,
        "unit": "commits per active day",
        "receipt": "5 commits over 3 distinct commit dates, 2026-10-17 to 2026-10-23"
      }
    },
    "url": "https://powerlifting.kevinliu.studio/",
    "repo": "https://github.com/Kevin-Liu-01/Princeton-Powerlifting"
  },
  {
    "id": "elo",
    "title": "Elo",
    "year": 2026,
    "disciplines": [
      "Data",
      "Agent"
    ],
    "stats": {
      "hp": 278,
      "atk": 97,
      "def": 97,
      "spd": 122
    },
    "total": 427.2,
    "cost": 1,
    "trait": {
      "name": "Upset",
      "rule": "Elo rewards upsets, so it hits cards with higher stat totals harder, lower ones softer.",
      "hook": "damage x 2 x (1 - E), where E = 1 / (1 + 10^((targetTotal - ownTotal) / 400)); equal totals give x1",
      "receipt": "Elo@a6a460a61:src/lib/elo.ts:79-81,106"
    },
    "moves": [
      {
        "id": "blind-pair",
        "name": "Blind Pair",
        "feature": "Each matchup shows two options under 12-character codes, so no name can sway the voter.",
        "discipline": "Data",
        "power": 85,
        "accuracy": 1,
        "pp": 15,
        "receipt": "Elo@a6a460a61:README.md:3; src/lib/identity.ts:138-145; src/ui/Ground.tsx:3-10"
      },
      {
        "id": "elo-replay",
        "name": "Elo Replay",
        "feature": "Ratings are rebuilt from the vote log: options start at 1000, and each counted vote moves up to 32 points.",
        "discipline": "Data",
        "power": 110,
        "accuracy": 0.95,
        "pp": 8,
        "receipt": "Elo@a6a460a61:src/lib/elo.ts:1-5,79-81,83-116; src/lib/config.ts:6-7"
      },
      {
        "id": "mcp-server",
        "name": "MCP Server",
        "feature": "All 16 admin actions are also tools AI agents can call, so an agent can do anything the admin can.",
        "discipline": "Agent",
        "power": 75,
        "accuracy": 1,
        "pp": 10,
        "priority": 1,
        "receipt": "Elo@a6a460a61:src/app/mcp/route.ts:1-5,20-26,50; src/lib/ops.ts:1-6,144-474",
        "note": "Priority because the agent skips the pages: decisions_create, options_add and results_get are direct calls."
      },
      {
        "id": "change-vote",
        "name": "Change Vote",
        "feature": "A voter can go back to any matchup and change the pick; the latest vote counts, up to 10 per pair.",
        "discipline": "Data",
        "power": 0,
        "accuracy": 1,
        "pp": 8,
        "selfEffect": {
          "type": "heal",
          "chance": 1,
          "amount": 50
        },
        "receipt": "Elo@a6a460a61:README.md:5; src/lib/change.ts:9-10; db/schema.sql:64"
      }
    ],
    "facts": {
      "build": {
        "value": 10,
        "unit": "commits",
        "receipt": "git rev-list --count a6a460a61"
      },
      "reach": {
        "value": 0,
        "unit": "GitHub stars",
        "receipt": "gh api repos/Kevin-Liu-01/Elo --jq .stargazers_count (2026-10-30)"
      },
      "proof": {
        "value": 2,
        "unit": "check files",
        "receipt": "gh api repos/Kevin-Liu-01/Elo/git/trees/a6a460a61?recursive=1 | grep -cE <glob>"
      },
      "pace": {
        "value": 10,
        "unit": "commits per active day",
        "receipt": "10 commits over 1 distinct commit dates, 2026-10-30 to 2026-10-30"
      }
    },
    "url": "https://elo.kevinliu.studio/",
    "repo": "https://github.com/Kevin-Liu-01/Elo"
  },
  {
    "id": "cotfly",
    "title": "CoTFly",
    "year": 2026,
    "disciplines": [
      "Agent",
      "Data"
    ],
    "stats": {
      "hp": 282,
      "atk": 116,
      "def": 100,
      "spd": 116
    },
    "total": 444.8,
    "cost": 1,
    "trait": {
      "name": "Driving Gain",
      "rule": "Firing neurons scale its throttle, so after two turns in play, its Pace rises to 1.5 times.",
      "hook": "end-of-turn stage: spd +1 every second turn while active, cap +1",
      "receipt": "CoTFly@72f5c8fab:src/fly/controller.ts:88-90; docs/FLY-OF-TANKS.md:23"
    },
    "moves": [
      {
        "id": "integrate-and-fire",
        "name": "Integrate and Fire",
        "feature": "Each of 124 neurons charges, leaks and fires past a voltage threshold, computed live every millisecond.",
        "discipline": "Data",
        "power": 120,
        "accuracy": 0.95,
        "pp": 10,
        "receipt": "CoTFly@72f5c8fab:src/fly/connectome.ts:27-74; src/fly/connectome.selftest.mjs:8; docs/FLY-OF-TANKS.md:19",
        "note": "Each cell integrates toward -50 mV, spikes, resets to -65 mV and rests 3 ms; the clip orbits the live cluster as it fires."
      },
      {
        "id": "inhibition",
        "name": "Inhibition",
        "feature": "75 inhibiting neurons quiet 49 driving neurons through 1,106 connections mapped in a real fly brain, slowing the throttle.",
        "discipline": "Data",
        "power": 75,
        "accuracy": 1,
        "pp": 10,
        "effect": {
          "type": "stun",
          "chance": 0.3
        },
        "receipt": "CoTFly@72f5c8fab:src/fly/connectome.ts:46-49,57-60; src/fly/connectome.selftest.mjs:8-14,23-26; src/fly/data/NOTICE.md:9,11; docs/FLY-OF-TANKS.md:19; src/fly/controller.ts:88-90",
        "note": "Stun models suppression: the selftest blocks the measured inhibitory edges and P1 output rises by more than 0.15. The inhibitory sign is a stated modeling assumption; the edge counts are measured."
      },
      {
        "id": "sugar-boost",
        "name": "Sugar Boost",
        "feature": "Pilot controls give the fly 15 seconds of sugar: its driving neurons fire faster and it drives closer to targets.",
        "discipline": "Agent",
        "power": 0,
        "accuracy": 1,
        "pp": 5,
        "selfEffect": {
          "type": "atkUp",
          "chance": 1,
          "amount": 2
        },
        "receipt": "CoTFly@72f5c8fab:README.md:32; src/fly/runtime.ts:374-375; src/fly/controller.ts:56; src/fly/connectome.ts:57-60; docs/FLY-OF-TANKS.md:15",
        "note": "Sugar adds drive to the P1 cells and cuts the engagement distance from 125 m to 70 m, so the fly closes in to fire. In the clip P1 output climbs to 100% and the raster turns amber."
      },
      {
        "id": "fire-button",
        "name": "Fire Button",
        "feature": "The tank fires only while one foreleg holds aim and the other holds fire, after 90 ms of travel.",
        "discipline": "Agent",
        "power": 145,
        "accuracy": 0.9,
        "pp": 8,
        "priority": -1,
        "receipt": "CoTFly@72f5c8fab:src/fly/actuators.ts:1,33-42; src/fly/runtime.ts:225-229,252-256; docs/FLY-OF-TANKS.md:11",
        "note": "Negative priority models the 90 ms of foreleg travel before a key makes contact; the shot leaves only with both forelegs down."
      }
    ],
    "facts": {
      "build": {
        "value": 18,
        "unit": "commits",
        "receipt": "git rev-list --count 72f5c8fab"
      },
      "reach": {
        "value": 11,
        "unit": "GitHub stars",
        "receipt": "gh api repos/Kevin-Liu-01/CoTFly --jq .stargazers_count (2026-10-30)"
      },
      "proof": {
        "value": 5,
        "unit": "check files",
        "receipt": "gh api repos/Kevin-Liu-01/CoTFly/git/trees/72f5c8fab?recursive=1 | grep -cE <glob>"
      },
      "pace": {
        "value": 9,
        "unit": "commits per active day",
        "receipt": "18 commits over 2 distinct commit dates, 2026-09-12 to 2026-10-16"
      }
    },
    "url": "https://fly.kevinliu.studio/",
    "repo": "https://github.com/Kevin-Liu-01/CoTFly"
  },
  {
    "id": "relay",
    "title": "Relay",
    "year": 2026,
    "disciplines": [
      "Agent",
      "Data"
    ],
    "stats": {
      "hp": 291,
      "atk": 104,
      "def": 118,
      "spd": 114
    },
    "total": 452.4,
    "cost": 2,
    "trait": {
      "name": "Hidden Grader",
      "rule": "A hidden check reads only the final state, so its hits ignore barriers and raised Proof.",
      "hook": "this fighter's attacks ignore the target's barrier and positive def stages",
      "receipt": "Relay@f50e9e097:README.md:63-64; README.md:220; scripts/check-workflow-graders.mjs"
    },
    "moves": [
      {
        "id": "live-browser",
        "name": "Live Browser",
        "feature": "Pick a model and a task, then watch every action it takes in a real browser.",
        "discipline": "Agent",
        "power": 100,
        "accuracy": 0.95,
        "pp": 10,
        "receipt": "Relay@f50e9e097:README.md:70-72"
      },
      {
        "id": "1v1",
        "name": "Head To Head",
        "feature": "Two models run the same task from the same starting data in fresh workspaces, side by side, each graded separately.",
        "discipline": "Agent",
        "power": 45,
        "accuracy": 0.95,
        "pp": 10,
        "hits": {
          "min": 2,
          "max": 2
        },
        "receipt": "Relay@f50e9e097:README.md:94-97; src/live/duel.jsx",
        "note": "Two hits, one per lane."
      },
      {
        "id": "jev-choice",
        "name": "Action Menu",
        "feature": "An AI model picks one action from a menu of visible actions, and the panel shows the probability it gave each.",
        "discipline": "Data",
        "power": 80,
        "accuracy": 1,
        "pp": 15,
        "receipt": "Relay@f50e9e097:README.md:165-169; docs/system-one.md:13-17,26",
        "note": "Accuracy 1 because Relay rejects an invented action and executes only the offered one Jev selected."
      },
      {
        "id": "watch-replay",
        "name": "Watch Replay",
        "feature": "Any recorded run plays back in the real interface, step by step, with its dialogs, typed text and targets.",
        "discipline": "Data",
        "power": 0,
        "accuracy": 1,
        "pp": 10,
        "selfEffect": {
          "type": "critUp",
          "chance": 1,
          "amount": 0.25
        },
        "receipt": "Relay@f50e9e097:README.md:82-92",
        "note": "Critical chance rises because the replay shows which requirements are met at each step."
      }
    ],
    "facts": {
      "build": {
        "value": 70,
        "unit": "commits",
        "receipt": "git rev-list --count f50e9e097"
      },
      "reach": {
        "value": 1,
        "unit": "GitHub stars",
        "receipt": "gh api repos/Kevin-Liu-01/Relay --jq .stargazers_count (2026-10-30)"
      },
      "proof": {
        "value": 70,
        "unit": "check files",
        "receipt": "gh api repos/Kevin-Liu-01/Relay/git/trees/f50e9e097?recursive=1 | grep -cE <glob>"
      },
      "pace": {
        "value": 8.75,
        "unit": "commits per active day",
        "receipt": "70 commits over 8 distinct commit dates, 2026-09-30 to 2026-10-17"
      }
    },
    "url": "https://relay.kevinliu.studio/",
    "repo": "https://github.com/Kevin-Liu-01/Relay"
  },
  {
    "id": "princeton-td",
    "title": "Princeton TD",
    "year": 2025,
    "disciplines": [
      "Game",
      "Data"
    ],
    "stats": {
      "hp": 311,
      "atk": 118,
      "def": 103,
      "spd": 99
    },
    "total": 444.4,
    "cost": 1,
    "trait": {
      "name": "Waves Are Data",
      "rule": "Enemy waves are fixed lists, so its moves that hit more than once land every hit.",
      "hook": "hits = max for this fighter",
      "receipt": "Princeton-Tower-Defense@e76bdf8:src/app/constants/waves.ts:1-15"
    },
    "moves": [
      {
        "id": "missile-battery",
        "name": "Missile Battery",
        "feature": "The Palmer Mortar's final upgrade can be a six-pod guided launcher that fires barrages, aimed automatically or by hand.",
        "discipline": "Game",
        "power": 100,
        "accuracy": 0.9,
        "pp": 8,
        "priority": 1,
        "receipt": "Princeton-Tower-Defense@e76bdf8:README.md:225; src/app/constants/towers.ts:175, 180-185"
      },
      {
        "id": "wave-schedule",
        "name": "Wave Schedule",
        "feature": "The first level, Poe Field, opens with three timed enemy groups, each with a set count and spacing.",
        "discipline": "Data",
        "power": 45,
        "accuracy": 1,
        "pp": 10,
        "hits": {
          "min": 3,
          "max": 3
        },
        "receipt": "Princeton-Tower-Defense@e76bdf8:src/app/constants/waves.ts:21-27; src/app/constants/maps.ts:972-979"
      },
      {
        "id": "offscreen-layers",
        "name": "Cached Map",
        "feature": "Terrain and paths are drawn once and kept until you zoom, so each frame redraws only towers, enemies and effects.",
        "discipline": "Data",
        "power": 0,
        "accuracy": 1,
        "pp": 10,
        "selfEffect": {
          "type": "barrier",
          "chance": 1,
          "amount": 0.4
        },
        "receipt": "Princeton-Tower-Defense@e76bdf8:README.md:28, 195-201"
      },
      {
        "id": "boss-wave",
        "name": "Boss Wave",
        "feature": "Sandbox mode is an endless arena for testing tower builds, and every fifth round sends a boss.",
        "discipline": "Game",
        "power": 145,
        "accuracy": 0.8,
        "pp": 5,
        "receipt": "Princeton-Tower-Defense@e76bdf8:README.md:255"
      }
    ],
    "facts": {
      "build": {
        "value": 291,
        "unit": "commits",
        "receipt": "git rev-list --count a109b8424"
      },
      "reach": {
        "value": 12,
        "unit": "GitHub stars",
        "receipt": "gh api repos/Kevin-Liu-01/Princeton-Tower-Defense --jq .stargazers_count (2026-10-30)"
      },
      "proof": {
        "value": 6,
        "unit": "check files",
        "receipt": "gh api repos/Kevin-Liu-01/Princeton-Tower-Defense/git/trees/a109b8424?recursive=1 | grep -cE <glob>"
      },
      "pace": {
        "value": 3.46,
        "unit": "commits per active day",
        "receipt": "291 commits over 84 distinct commit dates, 2025-12-31 to 2026-10-16"
      }
    },
    "url": "https://ptd.quest/",
    "repo": "https://github.com/Kevin-Liu-01/Princeton-Tower-Defense"
  },
  {
    "id": "kevin-wiki",
    "title": "Kevin Wiki",
    "year": 2026,
    "disciplines": [
      "Data",
      "Agent"
    ],
    "stats": {
      "hp": 324,
      "atk": 104,
      "def": 116,
      "spd": 120
    },
    "total": 469.6,
    "cost": 2,
    "trait": {
      "name": "Compounding",
      "rule": "Pages link earlier pages: each different move landed in play adds 10% damage, up to 30%.",
      "hook": "damage x (1 + 0.1 x distinct moves landed this battle), cap 1.3; resets on switch-out",
      "receipt": "Kevin-Wiki@c7f288149:README.md:9, 39"
    },
    "moves": [
      {
        "id": "knowledge-graph",
        "name": "Knowledge Graph",
        "feature": "A live 3D graph draws public pages as points and their links as lines.",
        "discipline": "Data",
        "power": 85,
        "accuracy": 0.9,
        "pp": 8,
        "receipt": "Kevin-Wiki@c7f288149:ui/src/components/wiki-graph.tsx:289-293, 410-411; ui/src/lib/wiki-graph.ts:80-90",
        "note": "The heaviest hit: 1,304 pages and 7,794 links in the public view."
      },
      {
        "id": "hybrid-search",
        "name": "Hybrid Search",
        "feature": "Search runs on the machine with no cloud: it merges keyword and meaning matches, then a local AI model re-ranks them.",
        "discipline": "Data",
        "power": 60,
        "accuracy": 1,
        "pp": 10,
        "priority": 1,
        "receipt": "Kevin-Wiki@c7f288149:README.md:15, 274-283",
        "note": "Goes first: the index lives on the machine and needs no API key."
      },
      {
        "id": "capture-ingest",
        "name": "Capture Ingest",
        "feature": "Paste a link and say add it; an AI agent writes its page, related pages, backlinks, citations and index entry.",
        "discipline": "Agent",
        "power": 25,
        "accuracy": 0.95,
        "pp": 10,
        "hits": {
          "min": 2,
          "max": 4
        },
        "receipt": "Kevin-Wiki@c7f288149:README.md:37",
        "note": "Several hits: one ingest lands as a page plus its entity pages and backlinks."
      },
      {
        "id": "self-heal",
        "name": "Self Heal",
        "feature": "Its doctor script scores the wiki's health from 0 to 100; self-heal applies the safe fixes and reruns it to verify.",
        "discipline": "Agent",
        "power": 0,
        "accuracy": 1,
        "pp": 8,
        "selfEffect": {
          "type": "heal",
          "chance": 1,
          "amount": 50
        },
        "receipt": "Kevin-Wiki@c7f288149:README.md:361-372"
      }
    ],
    "facts": {
      "build": {
        "value": 556,
        "unit": "commits",
        "receipt": "git rev-list --count c7f288149"
      },
      "reach": {
        "value": 1,
        "unit": "GitHub stars",
        "receipt": "gh api repos/Kevin-Liu-01/Kevin-Wiki --jq .stargazers_count (2026-10-30)"
      },
      "proof": {
        "value": 54,
        "unit": "check files",
        "receipt": "gh api repos/Kevin-Liu-01/Kevin-Wiki/git/trees/c7f288149?recursive=1 | grep -cE <glob>"
      },
      "pace": {
        "value": 9.59,
        "unit": "commits per active day",
        "receipt": "556 commits over 58 distinct commit dates, 2026-04-06 to 2026-09-25"
      }
    },
    "url": "https://kevin-wiki.vercel.app",
    "repo": "https://github.com/Kevin-Liu-01/Kevin-Wiki (private)"
  },
  {
    "id": "sandbox-arena",
    "title": "Sandbox Arena",
    "year": 2026,
    "disciplines": [
      "Infra",
      "Data"
    ],
    "stats": {
      "hp": 281,
      "atk": 103,
      "def": 105,
      "spd": 105
    },
    "total": 425.4,
    "cost": 1,
    "trait": {
      "name": "Fresh Sandbox",
      "rule": "Each run gets a fresh sandbox, deleted after, so its conditions clear every turn.",
      "hook": "end of each turn while active and alive: clear this fighter's status (burn, poison, sleep or stun) and its statusTurns; a new hook beside endActive, emitted as a status 'cleared' event",
      "receipt": "Sandbox-Arena@0dae422af:lib/arena/orchestrator.ts:37-38, 49-51, 78-80; components/arena/TrialStudio.tsx:266"
    },
    "moves": [
      {
        "id": "side-by-side",
        "name": "Side By Side",
        "feature": "Two sandboxes start the same task at once and stream their logs side by side, so you watch the race live.",
        "discipline": "Infra",
        "power": 40,
        "accuracy": 0.95,
        "pp": 10,
        "hits": {
          "min": 2,
          "max": 2
        },
        "receipt": "Sandbox-Arena@0dae422af:lib/arena/orchestrator.ts:91-93, 121-128; README.md:7-10",
        "note": "Always two hits, one per side: runMatch races side A and side B concurrently and tags every event by side."
      },
      {
        "id": "verified-finish",
        "name": "Verified Finish",
        "feature": "Every task ends by checking its output against a known answer, so a fast but broken run scores zero.",
        "discipline": "Data",
        "power": 80,
        "accuracy": 1,
        "pp": 10,
        "executeThreshold": 0.35,
        "receipt": "Sandbox-Arena@0dae422af:lib/arena/scoring.ts:100-101, 117-121; lib/arena/workloads.ts:30, 57, 99, 137, 169, 206, 247, 272, 306 (verifies); app/methodology/page.tsx:88-89",
        "note": "Finishes a weakened card hard, because a run that fails its verifier scores 0 and loses to any run that passes, whatever its time."
      },
      {
        "id": "tail-latency",
        "name": "Slowest Runs",
        "feature": "Rankings can sort providers by the time that 1 run in 20 exceeds, because averages hide rare long stalls.",
        "discipline": "Data",
        "power": 95,
        "accuracy": 0.9,
        "pp": 8,
        "receipt": "Sandbox-Arena@0dae422af:components/benchmarks/BenchmarkExplorer.tsx:13, 40-44, 93-94; app/benchmarks/page.tsx:45-47; README.md:26-28",
        "note": "Strong but less certain, the way a slow-run percentile needs a big sample: the site calls a rank under 30 runs directional."
      },
      {
        "id": "session-keys",
        "name": "Session Keys",
        "feature": "Your own account keys run one real trial, are read once, expire in ten minutes and never reach logs or the sandbox.",
        "discipline": "Infra",
        "power": 0,
        "accuracy": 1,
        "pp": 10,
        "selfEffect": {
          "type": "barrier",
          "chance": 1,
          "amount": 0.4
        },
        "receipt": "Sandbox-Arena@0dae422af:lib/arena/credentials.ts:5-6, 63-70; lib/arena/security.ts:113-120; README.md:36-38",
        "note": "A barrier, because the vault deletes each key before provisioning, so a replayed match can never charge an account twice."
      }
    ],
    "facts": {
      "build": {
        "value": 24,
        "unit": "commits",
        "receipt": "git rev-list --count 0dae422af"
      },
      "reach": {
        "value": 1,
        "unit": "GitHub stars",
        "receipt": "gh api repos/Kevin-Liu-01/Sandbox-Arena --jq .stargazers_count (2026-11-01)"
      },
      "proof": {
        "value": 3,
        "unit": "check files",
        "receipt": 'gh api repos/Kevin-Liu-01/Sandbox-Arena/git/trees/0dae422af4e9189d982e981746d2379f73a28d2e?recursive=1 --jq ".tree[].path" | grep -cE <glob> (tree not truncated, 220 entries)'
      },
      "pace": {
        "value": 4,
        "unit": "commits per active day",
        "receipt": "24 commits over 6 distinct commit dates, 2026-06-14 to 2026-07-27"
      }
    },
    "url": "https://sandboxarena.vercel.app",
    "repo": "https://github.com/Kevin-Liu-01/Sandbox-Arena"
  },
  {
    "id": "ariadne",
    "title": "Ariadne",
    "year": 2026,
    "disciplines": [
      "Agent",
      "Game"
    ],
    "stats": {
      "hp": 306,
      "atk": 110,
      "def": 116,
      "spd": 124
    },
    "total": 472.4,
    "cost": 2,
    "trait": {
      "name": "Exactly Once",
      "rule": "It ignores repeated messages, so a move that hits it more than once lands one hit.",
      "hook": "multi-hit moves against this fighter land 1 hit (applied after the attacker's hit-count traits: Three Repeats, Every Doodle Lands, Waves Are Data); new defender-side hook, e.g. TraitHooks.oneHit?: true, read in engine.ts right after hits is resolved (r3 engine.ts:335-341), keeping the roll so the random stream is unchanged",
      "receipt": "Ariadne@9118fb0db:src/app/api/webhooks/agentphone/route.ts:43-56; README.md:148-151; README.md:59"
    },
    "moves": [
      {
        "id": "check-in-by-text",
        "name": "Check In By Text",
        "feature": "Guests check in by texting a first name, with no app, and get back a color gem, secret word and quest.",
        "discipline": "Agent",
        "power": 65,
        "accuracy": 1,
        "pp": 15,
        "priority": 1,
        "receipt": "Ariadne@9118fb0db:src/server/agent/tools.ts:153-248; src/domain/assignment.ts:10-25; README.md:31",
        "note": "Priority +1: check-in is the first thing every guest does, and the webhook acknowledges within milliseconds and finishes the reply afterwards (route.ts:16, 75-79)."
      },
      {
        "id": "color-quest",
        "name": "Color Quest",
        "feature": "Find two guests whose gems form a color-wheel triangle with yours, then text their IDs for 100 points.",
        "discipline": "Game",
        "power": 30,
        "accuracy": 0.95,
        "pp": 10,
        "hits": {
          "min": 3,
          "max": 3
        },
        "receipt": "Ariadne@9118fb0db:src/domain/gem-wheel.ts:19-31; src/constants/missions.ts:187-200; src/constants/gems.ts:18-25",
        "note": "Three hits, one per gem in the triangle. Worth 100 points in the product."
      },
      {
        "id": "drink-order",
        "name": "Drink Order",
        "feature": "Text a drink in your own words; it is matched to the menu and queued, and you get a text when ready.",
        "discipline": "Agent",
        "power": 0,
        "accuracy": 1,
        "pp": 8,
        "selfEffect": {
          "type": "heal",
          "chance": 1,
          "amount": 50
        },
        "receipt": "Ariadne@9118fb0db:src/domain/drink-parse.ts:60-75; src/server/agent/tools.ts:251-283; README.md:128-130",
        "note": "Restores 50. On the night 47 drinks were picked up by 35 guests (README.md:54); beer, wine and zero-proof were unlimited."
      },
      {
        "id": "room-board",
        "name": "Room Board",
        "feature": "A big screen ranks every guest's tile by points, refreshing every 1.5 seconds and surviving a reload.",
        "discipline": "Game",
        "power": 85,
        "accuracy": 1,
        "pp": 8,
        "receipt": "Ariadne@9118fb0db:src/app/projection/page.tsx:191-193, 205; README.md:134-138",
        "note": "Accuracy 1 because a dropped poll recovers on the next tick and the board reloads the full snapshot every 15 seconds."
      }
    ],
    "facts": {
      "build": {
        "value": 115,
        "unit": "commits",
        "receipt": "git rev-list --count 9118fb0db"
      },
      "reach": {
        "value": 4,
        "unit": "GitHub stars",
        "receipt": "gh api repos/Kevin-Liu-01/Ariadne --jq .stargazers_count (2026-11-01)"
      },
      "proof": {
        "value": 40,
        "unit": "check files",
        "receipt": `gh api 'repos/Kevin-Liu-01/Ariadne/git/trees/9118fb0db?recursive=1' --jq '.tree[]|select(.type=="blob").path' | grep -cE <glob>`
      },
      "pace": {
        "value": 11.5,
        "unit": "commits per active day",
        "receipt": "115 commits over 10 distinct commit dates, 2026-05-29 to 2026-06-15"
      }
    },
    "url": "https://ariadne.dedaluslabs.ai",
    "repo": "https://github.com/Kevin-Liu-01/Ariadne"
  },
  {
    "id": "sigil-ui",
    "title": "Sigil UI",
    "year": 2026,
    "disciplines": [
      "Interface",
      "Agent"
    ],
    "stats": {
      "hp": 304,
      "atk": 117,
      "def": 113,
      "spd": 108
    },
    "total": 459.6,
    "cost": 2,
    "trait": {
      "name": "Validated",
      "rule": "Presets are checked on load and unsafe values refused, so it cannot be poisoned.",
      "hook": "immune: (status) => status === 'poison' (the existing immune hook, the way No Flash refuses stun); add 'Validated' to TraitName and TRAITS",
      "receipt": "Sigil-UI@966d8805b:packages/presets/src/index.ts:55-64; packages/tokens/src/validation.ts:26-28, 129-131, 411-436"
    },
    "moves": [
      {
        "id": "preset-swap",
        "name": "Preset Swap",
        "feature": "One command swaps in one of 44 complete looks, changing all 519 style values, and no component needs editing.",
        "discipline": "Interface",
        "power": 60,
        "accuracy": 1,
        "pp": 10,
        "adapts": true,
        "receipt": "Sigil-UI@966d8805b:packages/cli/src/commands/preset.ts:76-93; README.md:76, 81-83; apps/web/lib/product-stats.ts:24-25; packages/presets/src/catalog.ts:22-65",
        "note": "adapts: the move takes whichever of its two disciplines hits harder (the engine field Provider Route already uses), because one preset swap changes the whole identity."
      },
      {
        "id": "one-design-file",
        "name": "One Design File",
        "feature": "All 519 style values, from colors to motion, live in one markdown file, and one compile restyles every component.",
        "discipline": "Interface",
        "power": 85,
        "accuracy": 0.9,
        "pp": 8,
        "receipt": "Sigil-UI@966d8805b:README.md:6-9, 21-29; packages/cli/src/commands/design.ts:103-141"
      },
      {
        "id": "agent-skills",
        "name": "Agent Skills",
        "feature": "Setup installs ten skills, guide files that teach AI coding agents Sigil's style values, layouts and polish rules.",
        "discipline": "Agent",
        "power": 25,
        "accuracy": 0.95,
        "pp": 10,
        "hits": {
          "min": 2,
          "max": 4
        },
        "receipt": "Sigil-UI@966d8805b:packages/cli/src/utils/setup.ts:95-105; packages/cli/src/utils/skills.ts:13-84, 92-109"
      },
      {
        "id": "doctor",
        "name": "Doctor",
        "feature": "Doctor runs seven checks on a project's setup, from config to agent files, and marks each one pass, warn or fail.",
        "discipline": "Interface",
        "power": 0,
        "accuracy": 1,
        "pp": 8,
        "selfEffect": {
          "type": "heal",
          "chance": 1,
          "amount": 50
        },
        "receipt": "Sigil-UI@966d8805b:packages/cli/src/commands/doctor.ts:16-52"
      }
    ],
    "facts": {
      "build": {
        "value": 97,
        "unit": "commits",
        "receipt": "git rev-list --count 966d8805b"
      },
      "reach": {
        "value": 10,
        "unit": "GitHub stars",
        "receipt": "gh api repos/Kevin-Liu-01/Sigil-UI --jq .stargazers_count (2026-11-01)"
      },
      "proof": {
        "value": 30,
        "unit": "check files",
        "receipt": `gh api 'repos/Kevin-Liu-01/Sigil-UI/git/trees/966d8805ba2c6e48886b35ab658e6f40504039c1?recursive=1' --jq '.tree[]|select(.type=="blob").path' | grep -cE <glob> (tree not truncated; git ls-tree -r --name-only gives the same 30)`
      },
      "pace": {
        "value": 4.62,
        "unit": "commits per active day",
        "receipt": "97 commits over 21 distinct commit dates, 2026-04-22 to 2026-10-16"
      }
    },
    "url": "https://sigil.kevinliu.studio",
    "repo": "https://github.com/Kevin-Liu-01/Sigil-UI"
  },
  {
    "id": "dedalus-terminal",
    "title": "050525",
    "year": 2026,
    "disciplines": [
      "Interface",
      "Game"
    ],
    "stats": {
      "hp": 284,
      "atk": 103,
      "def": 98,
      "spd": 101
    },
    "total": 415.6,
    "cost": 1,
    "trait": {
      "name": "Any Spelling",
      "rule": "Passwords match in any case or spacing, so its accuracy rises 5 points, up to 100.",
      "hook": "accuracy: (_c, _move, a) => Math.min(1, a + 0.05)",
      "receipt": 'Dedalus-Terminal@2c6801ea8:components/bday/passwords.ts:8-10 ("happy birthday", "happy-birthday" and "HappyBirthday" hit the same entry); passwords.ts:1775-1788 (normalizePassword lowercases and strips spaces, dashes and underscores; 431 aliases index 143 passwords)'
    },
    "moves": [
      {
        "id": "password-hunt",
        "name": "Password Hunt",
        "feature": "Type any word: 143 passwords, most unlisted, set off confetti, music, candles or a new screen mode.",
        "discipline": "Game",
        "power": 90,
        "accuracy": 0.9,
        "pp": 8,
        "receipt": "Dedalus-Terminal@2c6801ea8:components/bday/bday-shell.ts:17-20; components/bday/passwords.ts:1747-1758",
        "note": "The big hit and the whole product: 95 of the 143 passwords are in categories ls never lists. Any Spelling lifts it to 0.95."
      },
      {
        "id": "tab-complete",
        "name": "Tab Complete",
        "feature": "Tab completes any of 432 known words and commands, so a password takes only a few keys.",
        "discipline": "Interface",
        "power": 60,
        "accuracy": 1,
        "pp": 15,
        "priority": 1,
        "receipt": "Dedalus-Terminal@2c6801ea8:components/bday/BdayTerminal.tsx:181-206; components/bday/passwords.ts:1789-1798 (432 completions: every alias plus ten commands); BdayTerminal.tsx:151-153 (history of 50)",
        "note": "Priority because one keystroke finishes the line. The shell also keeps 50 lines of history on the arrow keys."
      },
      {
        "id": "four-candles",
        "name": "Four Candles",
        "feature": "The cake starts with four lit candles; type or click to light or blow them out, and lit candles warm the screen.",
        "discipline": "Game",
        "power": 22,
        "accuracy": 0.95,
        "pp": 10,
        "hits": {
          "min": 1,
          "max": 4
        },
        "receipt": "Dedalus-Terminal@2c6801ea8:components/bday/reducer.ts:23-25 (four lit candles); reducer.ts:117-126 (toggle_candle); components/bday/CakeLayer.tsx:62-71; components/bday/passwords.ts:500-525 (typed candle, candles, blow and blowall); components/bday/ComputerLayer.tsx:15-22 (lit candles brighten and warm the CRT)",
        "note": "One hit per candle: blow puts out one, blowall puts out all four. Any Spelling makes it land every time."
      },
      {
        "id": "achievement-inbox",
        "name": "Achievement Inbox",
        "feature": "44 achievements arrive as mail on the screen as you play, and the inbox and rewards are saved for your next visit.",
        "discipline": "Interface",
        "power": 0,
        "accuracy": 1,
        "pp": 8,
        "selfEffect": {
          "type": "heal",
          "chance": 1,
          "amount": 50
        },
        "receipt": "Dedalus-Terminal@2c6801ea8:components/bday/notifications.ts:70-308 (44 triggers); components/bday/ComputerLayer.tsx:708, 722 (the mail button); git grep -n bday0505_state 2c6801ea8 (finds the provider: it adds each earned notice to the inbox at lines 390-411 and saves the inbox, codes and rewards under that key at lines 300-346 and 356)",
        "note": "A heal because the inbox, earned codes and claimed rewards come back after a reload from localStorage."
      }
    ],
    "facts": {
      "build": {
        "value": 25,
        "unit": "commits",
        "receipt": "git rev-list --count 2c6801ea8"
      },
      "reach": {
        "value": 1,
        "unit": "GitHub stars",
        "receipt": "gh api repos/Kevin-Liu-01/Dedalus-Terminal --jq .stargazers_count (2026-11-01)"
      },
      "proof": {
        "value": 0,
        "unit": "check files",
        "receipt": "gh api repos/Kevin-Liu-01/Dedalus-Terminal/git/trees/2c6801ea8?recursive=1 | grep -cE <glob> (194 tree entries, not truncated; also 0 under the powerlifting glob)"
      },
      "pace": {
        "value": 3.12,
        "unit": "commits per active day",
        "receipt": "25 commits over 8 distinct commit dates, 2026-05-06 to 2026-05-14"
      }
    },
    "url": "https://050525.vercel.app",
    "repo": "https://github.com/Kevin-Liu-01/Dedalus-Terminal"
  },
  {
    "id": "sevenfold",
    "title": "Sevenfold",
    "year": 2025,
    "disciplines": [
      "Interface",
      "Data"
    ],
    "stats": {
      "hp": 329,
      "atk": 103,
      "def": 98,
      "spd": 110
    },
    "total": 442.6,
    "cost": 1,
    "trait": {
      "name": "Fused Rank",
      "rule": "Three search lists only add to a paper's rank, so its hits are never resisted.",
      "hook": "the ring multiplier of its attacks is at least 1 (a resisted hit counts as 1x; a 1.5x hit stays 1.5x); a new hook beside grader, one Math.max(1, m) after matchup() in the damage step",
      "receipt": "sevenfold-research-app@d4725a5:schema/funcs/hybrid_search.sql:66-69 (COALESCE(1.0 / (rrf_k + rank_ix), 0.0) x weight for each list)"
    },
    "moves": [
      {
        "id": "hybrid-search",
        "name": "Hybrid Search",
        "feature": "Search ranks papers by keywords, meaning and fit with your project at once, then merges the three lists.",
        "discipline": "Data",
        "power": 30,
        "accuracy": 0.95,
        "pp": 10,
        "hits": {
          "min": 3,
          "max": 3
        },
        "receipt": "sevenfold-research-app@d4725a5:schema/funcs/hybrid_search.sql:1-70; api/routes/search_router.py:37-87, 126-142; webapp/src/viewers/SearchViewer.tsx:197-211, 276-278",
        "note": "Three hits, one per ranked list: keywords, meaning (SPECTER2 embeddings) and project context, fused by reciprocal rank (k 50) with an Off to High weight each."
      },
      {
        "id": "duplicate-check",
        "name": "Duplicate Check",
        "feature": "An AI model reads an uploaded PDF's title, authors and year, and offers to link a matching paper already in the library.",
        "discipline": "Data",
        "power": 0,
        "accuracy": 1,
        "pp": 10,
        "selfEffect": {
          "type": "barrier",
          "chance": 1,
          "amount": 0.4
        },
        "receipt": "sevenfold-research-app@d4725a5:webapp/src/sidebar/UploadPaperModal.tsx:185-190, 425-470; api/routes/papers_router.py:197-262; schema/funcs/fuzzy_title_search.sql:15-40",
        "note": "Barrier because a duplicate is caught before it lands: the Confirm step appears only on a title match (trigram similarity 0.5 or more), and Link Paper adds the existing copy to the project. Kevin wrote this step's interface (46 of 46 lines at d4725a5)."
      },
      {
        "id": "chat-with-papers",
        "name": "Chat With Papers",
        "feature": "Ask about attached papers: an AI model reads each PDF in full, compares them and typesets the math.",
        "discipline": "Interface",
        "power": 85,
        "accuracy": 0.95,
        "pp": 10,
        "receipt": "sevenfold-research-app@d4725a5:api/routes/chatbot_router.py:150-191, 286-328; webapp/src/viewers/ChatViewer.tsx:15-16, 23-64, 66-100, 240-282",
        "note": "Each question becomes a page with Response and Papers tabs, stepped through with the arrow keys; Kevin wrote the math rendering (33 of 35 lines at d4725a5)."
      },
      {
        "id": "saved-workbench",
        "name": "Saved Workbench",
        "feature": "Search, chat, sources and drafts are views of one project, and each keeps its results when you switch views or reload.",
        "discipline": "Interface",
        "power": 0,
        "accuracy": 1,
        "pp": 8,
        "selfEffect": {
          "type": "heal",
          "chance": 1,
          "amount": 50
        },
        "receipt": "sevenfold-research-app@d4725a5:webapp/src/hooks/usePersistentState.ts:7-31; webapp/src/context/WorkbenchContext.tsx:56-80, 172; webapp/src/viewers/SearchViewer.tsx:181-182; webapp/src/hooks/clearUserPersistentState.ts:3-9",
        "note": "Heal because nothing is lost on a switch. State is saved per signed-in user and cleared on sign-out; the hook is Kevin's (32 of 32 lines)."
      }
    ],
    "facts": {
      "build": {
        "value": 575,
        "unit": "commits",
        "receipt": "git rev-list --count a9713a908"
      },
      "reach": {
        "value": 1,
        "unit": "GitHub stars",
        "receipt": "gh api repos/Kevin-Liu-01/sevenfold-research-app --jq .stargazers_count (2026-11-01)"
      },
      "proof": {
        "value": 0,
        "unit": "check files",
        "receipt": 'gh api repos/Kevin-Liu-01/sevenfold-research-app/git/trees/a9713a908?recursive=1 --jq ".tree[].path" | grep -cE <glob> (300 entries, not truncated)'
      },
      "pace": {
        "value": 4.91,
        "unit": "commits per active day",
        "receipt": "575 commits over 117 distinct commit dates, 2025-05-19 to 2026-06-15"
      }
    },
    "url": "https://sevenfold-demo.vercel.app",
    "repo": "https://github.com/Kevin-Liu-01/sevenfold-research-app"
  },
  {
    "id": "podium",
    "title": "Podium",
    "year": 2025,
    "disciplines": [
      "Data",
      "Interface"
    ],
    "stats": {
      "hp": 287,
      "atk": 115,
      "def": 98,
      "spd": 98
    },
    "total": 425.8,
    "cost": 1,
    "trait": {
      "name": "Zero Idle Time",
      "rule": "A looser second pass always gives a judge work, so its misses still hit at half power.",
      "hook": "on a miss by this fighter: deal 0.5 x the damage the hit would have dealt, with no critical and no secondary effect; a new hook beside accuracy (for example graze?: () => 0.5), read where engine.ts resolves a miss",
      "receipt": "Podium@1181bde41:src/components/pages/AssignmentDashboard.tsx:616-640; README.md:15, 63-65"
    },
    "moves": [
      {
        "id": "fewest-reviews-first",
        "name": "Fewest Reviews First",
        "feature": "The least-reviewed teams get judges first, so all projects reach enough reviews at once.",
        "discipline": "Data",
        "power": 85,
        "accuracy": 1,
        "pp": 10,
        "receipt": "Podium@1181bde41:src/components/pages/AssignmentDashboard.tsx:512-514, 603-613; README.md:21, 55-61",
        "note": "Accuracy 1 because reviews count 1000 times more than distance, so the least reviewed block always wins."
      },
      {
        "id": "block-of-five",
        "name": "Block of Five",
        "feature": "A judge gets five neighboring teams on one floor, visited in a single trip, so walking stays short.",
        "discipline": "Data",
        "power": 16,
        "accuracy": 0.95,
        "pp": 10,
        "hits": {
          "min": 5,
          "max": 5
        },
        "receipt": "Podium@1181bde41:src/components/pages/AssignmentDashboard.tsx:567-584, 607; README.md:29, 33",
        "note": "Always five hits: the assigner only ever hands out blocks of exactly five consecutive teams."
      },
      {
        "id": "rank-top-three",
        "name": "Rank Top Three",
        "feature": "Each judge ranks a top three from five teams, for 3, 2 and 1 points, and teams are ordered by average.",
        "discipline": "Data",
        "power": 90,
        "accuracy": 0.9,
        "pp": 8,
        "receipt": "Podium@1181bde41:src/components/shared/ScoreEntryForm.tsx:101-125, 164-186; src/components/pages/ResultsView.tsx:199-207",
        "note": "Accuracy 0.9 because a judge may leave any team unranked, which scores 0 points."
      },
      {
        "id": "status-matrix",
        "name": "Status Matrix",
        "feature": "Every team is a dot that stays gray until judged and turns brighter orange with each review, so missed teams stand out.",
        "discipline": "Interface",
        "power": 60,
        "accuracy": 1,
        "pp": 15,
        "priority": 1,
        "receipt": "Podium@1181bde41:src/components/shared/TeamStatusMatrixModal.tsx:11-28, 59-66, 84-107; src/components/core/AppProvider.tsx:178-205; README.md:69-75, 115, 129",
        "note": "Priority because every coordinator's screen updates the moment a score lands, through live database listeners."
      }
    ],
    "facts": {
      "build": {
        "value": 39,
        "unit": "commits",
        "receipt": "git rev-list --count 1181bde41"
      },
      "reach": {
        "value": 6,
        "unit": "GitHub stars",
        "receipt": "gh api repos/Kevin-Liu-01/Podium --jq .stargazers_count (2026-11-01)"
      },
      "proof": {
        "value": 0,
        "unit": "check files",
        "receipt": 'gh api "repos/Kevin-Liu-01/Podium/git/trees/1181bde4110ea77505d131049b12ad616c370609?recursive=1" --jq ".tree[].path" | grep -cE <glob> (tree not truncated, 100 entries, 71 files)'
      },
      "pace": {
        "value": 2.29,
        "unit": "commits per active day",
        "receipt": "39 commits over 17 distinct commit dates, 2025-10-01 to 2026-06-15"
      }
    },
    "url": "https://podium-ashy.vercel.app",
    "repo": "https://github.com/Kevin-Liu-01/Podium"
  },
  {
    "id": "ommc",
    "title": "OMMC",
    "year": 2022,
    "disciplines": [
      "Game",
      "Data"
    ],
    "stats": {
      "hp": 315,
      "atk": 121,
      "def": 102,
      "spd": 99
    },
    "total": 448,
    "cost": 2,
    "trait": {
      "name": "Top Teams Advance",
      "rule": "Top teams advance to a proof round, so once at half Health, its Reach rises to 1.5 times.",
      "hook": "endActive: ({ f }) => (f.hp * 2 <= f.maxHp ? { stat: 'atk', cap: 1 } : null); the engine's existing endActive hook (r3 engine.ts:486-490) adds one step only while below the cap, so it fires once per stay unless lowered first; needs only a TRAITS entry and 'Top Teams Advance' in TraitName",
      "receipt": "OMMC-Website@91ae7740f:src/Pages/Main.tsx:199-203,230-241"
    },
    "moves": [
      {
        "id": "test-portal",
        "name": "Test Portal",
        "feature": "The test PDF opens beside 25 answer boxes, and Submit stays locked until all 25 are answered.",
        "discipline": "Game",
        "power": 90,
        "accuracy": 0.95,
        "pp": 8,
        "receipt": "OMMC-Test-Portal@f8c3b7eb2:src/portal/portal.tsx:8-11; src/portal/pdfViewer.tsx:24-33; src/portal/test.tsx:157-283,331-371",
        "note": "The main round of each year is taken here: one team account, 25 short answers, a page-by-page PDF viewer with Prev, Next and Download. Sign-in is Google or Discord (auth.ts:52-60)."
      },
      {
        "id": "team-of-four",
        "name": "Team of Four",
        "feature": "Up to four students enter as one team, each adding an age, grade and school, or the word anonymous.",
        "discipline": "Game",
        "power": 28,
        "accuracy": 0.95,
        "pp": 10,
        "hits": {
          "min": 1,
          "max": 4
        },
        "receipt": "OMMC-Test-Portal@f8c3b7eb2:src/portal/test.tsx:285-301,493-495,530-596; OMMC-Website@91ae7740f:src/Pages/Main.tsx:199-200",
        "note": "One hit per teammate. The add-member row disappears at four (test.tsx:530), and the rules say the maximum team size is 4 (test.tsx:449-451; Main.tsx:199-200)."
      },
      {
        "id": "problem-atlas",
        "name": "Problem Atlas",
        "feature": "Search past problems by text, topic and difficulty, then open each typeset solution when you want it.",
        "discipline": "Data",
        "power": 80,
        "accuracy": 1,
        "pp": 10,
        "receipt": "OMMC-Atlas@94847f913:src/Pages/Atlas/Atlas.tsx:23-44,68-105,126-220; src/Components/AtlasComponents/Question.tsx:9-34,42-67",
        "note": "35 Year 1 problems live on 2026-11-01 (atlas-server.vercel.app/question): Algebra 11, Combinatorics 9, Geometry 8, Number Theory 7; Elementary 14, Intermediate 12, Advanced 9. Search is fuzzy (Fuse.js over the statement)."
      },
      {
        "id": "saved-locally",
        "name": "Saved Locally",
        "feature": "Each answer saves in the browser as you type and reloads from the server when you sign in, so nothing is lost.",
        "discipline": "Data",
        "power": 0,
        "accuracy": 1,
        "pp": 8,
        "selfEffect": {
          "type": "heal",
          "chance": 1,
          "amount": 50
        },
        "receipt": "OMMC-Test-Portal@f8c3b7eb2:src/portal/question.tsx:19-24; src/utils/useLocalStorage.tsx:23-33; src/portal/test.tsx:79-103,109-155",
        "note": "Restores 50: a reload or a second device brings every saved answer back. The label and its green check are the product's own (question.tsx:19-24)."
      }
    ],
    "facts": {
      "build": {
        "value": 267,
        "unit": "commits",
        "receipt": "git rev-list --count 91ae7740f"
      },
      "reach": {
        "value": 12,
        "unit": "GitHub stars",
        "receipt": "gh api repos/Kevin-Liu-01/OMMC-Website --jq .stargazers_count (2026-11-01)"
      },
      "proof": {
        "value": 1,
        "unit": "check files",
        "receipt": `gh api 'repos/Kevin-Liu-01/OMMC-Website/git/trees/91ae7740f?recursive=1' --jq '.tree[]|select(.type=="blob").path' | grep -cE <glob>`
      },
      "pace": {
        "value": 2.3,
        "unit": "commits per active day",
        "receipt": "267 commits over 116 distinct commit dates, 2022-05-07 to 2026-10-14"
      }
    },
    "url": "https://www.ommcofficial.org/",
    "repo": "https://github.com/Kevin-Liu-01/OMMC-Website"
  },
  {
    "id": "atlas",
    "title": "Atlas",
    "year": 2026,
    "disciplines": [
      "Type",
      "Shader"
    ],
    "stats": {
      "hp": 290,
      "atk": 115,
      "def": 98,
      "spd": 112
    },
    "total": 441,
    "cost": 1,
    "trait": {
      "name": "Two-Page Spread",
      "rule": "A spread turns two pages, so its moves that hit more than once land at least twice.",
      "hook": "hits: (_c, move, rolled) => (move.hits ? Math.max(2, rolled) : 1)",
      "receipt": "Prototemplate@d32d1a830:src/app/atlas/(magazine)/_atlas/riffle/flip.ts:16-17 (from the breakpoint width two pages show at once), 74-88 (build(): two pages a leaf on a spread, one page and a blank back on a phone)"
    },
    "moves": [
      {
        "id": "fluid-cover",
        "name": "Fluid Cover",
        "feature": "Every issue's cover is a live fluid simulation in its own three colors, stirred by your pointer.",
        "discipline": "Shader",
        "power": 90,
        "accuracy": 0.95,
        "pp": 8,
        "receipt": "Prototemplate@d32d1a830:src/app/atlas/(magazine)/_atlas/gpu/fluid.ts:1-6 (one WebGPU device, a solver per cover, paused off screen); gpu/fluid-wgsl.ts:1-7 (Glyphfield's fluid material in WGSL, printed in three of the cover's inks through an 8x8 Bayer screen); gpu/covers.ts:34-67 (four covers, each with its own colors and seed); ui/Cover.tsx:29-32 (a pointer stirs it while it plays), 115-119 (pauses off screen)",
        "note": "The big hit and the headline feature: four covers, four palettes and four seeds on one WebGPU device. Without WebGPU a cover shows its still poster."
      },
      {
        "id": "magazine-pages",
        "name": "Magazine Pages",
        "feature": "Each story is laid out as magazine pages of two text columns, and a click turns each page over at the spine.",
        "discipline": "Type",
        "power": 28,
        "accuracy": 0.95,
        "pp": 10,
        "hits": {
          "min": 1,
          "max": 4
        },
        "receipt": "Prototemplate@d32d1a830:src/app/atlas/(magazine)/_atlas/riffle/paginate.ts:1-18 (two text columns a page on a Swiss grid, measured in a hidden page of the same size), 23-30 (MIN_REST: at least 8 words carry on, so no column opens on a lone word); riffle/flip.ts:1-9 (each leaf one rigid sheet, turned on the compositor), 74-88 (two pages a leaf on a spread, one on a phone); riffle/pages.ts:1-15",
        "note": "One hit per leaf; Two-Page Spread makes it land at least twice. No column opens on a lone word: a paragraph carries at least eight words on."
      },
      {
        "id": "translated-titles",
        "name": "Translated Titles",
        "feature": "Pick one of nine languages on the globe's dial, and every story title resets in that language.",
        "discipline": "Type",
        "power": 75,
        "accuracy": 1,
        "pp": 10,
        "receipt": "Prototemplate@d32d1a830:src/app/atlas/(magazine)/_atlas/stories.ts:152-224 (each story's title in nine languages); ui/LanguageRing.tsx:32-44 (the codes round the globe's dial); Landing.tsx:84-99, 221-227 (a pick sets the titles' language and moves the dateline to one of its cities); styles/front-page.css:48-50, 305 (Chinese, Japanese and Korean stand upright); live https://atlas.generaltranslation.com/ja/atlas, 2026-11-01 (front-row-ja.png)",
        "note": "The source carries every title in nine languages; the live picker carries the site's eight locales, and a pick also moves the dateline to that language's city (Tokyo for Japanese)."
      },
      {
        "id": "dot-globe",
        "name": "Dot Globe",
        "feature": "A globe printed in dots turns to the chosen language's city and pins its coordinates, then stops drawing until it turns again.",
        "discipline": "Shader",
        "power": 0,
        "accuracy": 1,
        "pp": 10,
        "selfEffect": {
          "type": "critUp",
          "chance": 1,
          "amount": 0.25
        },
        "receipt": "Prototemplate@d32d1a830:src/app/atlas/(magazine)/_atlas/globe.ts:1-7 (an orthographic Earth in 1-bit dots through a 4x4 Bayer screen; it draws once per camera and animates only while it turns); ui/Globe.tsx:27-28 (the pin and its coordinates); ui/Locator.tsx:16-19 (the coordinates flip like a split-flap board)",
        "note": "Raises its critical chance because the pin lands on exact coordinates. It costs nothing at rest: the globe draws once per view and animates only while it turns."
      }
    ],
    "facts": {
      "build": {
        "value": 56,
        "unit": "commits",
        "receipt": "git rev-list --count d32d1a830 -- src/app/atlas src/app/press public/atlas public/press public/shots/atlas scripts/check/capture-atlas.mjs scripts/build/press-assets.py"
      },
      "reach": {
        "value": 6,
        "unit": "GitHub stars",
        "receipt": "gh api repos/Kevin-Liu-01/Prototemplate --jq .stargazers_count (2026-11-01)"
      },
      "proof": {
        "value": 0,
        "unit": "check files",
        "receipt": "git ls-tree -r --name-only d32d1a830 -- src/app/atlas public/atlas public/shots/atlas scripts/check/capture-atlas.mjs scripts/build/press-assets.py | grep -cE <glob> = 0 of 206 files (Prototemplate's own proof glob; 42 repository-wide)"
      },
      "pace": {
        "value": 5.6,
        "unit": "commits per active day",
        "receipt": "56 commits over 10 distinct commit dates, 2026-10-19 to 2026-10-30"
      }
    },
    "url": "https://atlas.generaltranslation.com",
    "repo": "https://github.com/Kevin-Liu-01/Prototemplate"
  }
];

// ../../r3/battle/engine/src/rules.ts
var RING = ["Infra", "Agent", "Data", "Game", "Shader", "Type", "Interface"];
var STRONG = 1.5;
var WEAK = 0.67;
function matchup(attack, defenders) {
  const a = RING.indexOf(attack);
  if (a < 0) return 1;
  let m = 1;
  for (const d of defenders) {
    const i = RING.indexOf(d);
    if (i === (a + 1) % RING.length) m *= STRONG;
    else if (i === (a - 1 + RING.length) % RING.length) m *= WEAK;
  }
  return Math.round(m * 1e4) / 1e4;
}
var STAGE_MIN = -3;
var STAGE_MAX = 3;
var clampStage = (n) => Math.max(STAGE_MIN, Math.min(STAGE_MAX, n));
var stageMultiplier = (n) => {
  const s = clampStage(n);
  return s >= 0 ? (2 + s) / 2 : 2 / (2 - s);
};
function draw(state) {
  const a = state.rng + 1831565813 >>> 0;
  state.rng = a;
  let t = a;
  t = Math.imul(t ^ t >>> 15, t | 1);
  t ^= t + Math.imul(t ^ t >>> 7, t | 61);
  return ((t ^ t >>> 14) >>> 0) / 4294967296;
}
function stream(seed) {
  const s = { rng: seed >>> 0 };
  return () => draw(s);
}
function hash(...parts) {
  let h = 2166136261 >>> 0;
  for (const p of parts) for (const ch of String(p) + "|") h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  return h >>> 0;
}
var ITEMS = [
  { id: "code-snippet", code: "cs", name: "Code Snippet", short: "+20 HP", quantity: 1 },
  { id: "api-key", code: "ak", name: "API Key", short: "+50 HP", quantity: 1 },
  { id: "server-patch", code: "sp", name: "Server Patch", short: "+150 HP", quantity: 1 },
  { id: "system-restore", code: "sr", name: "System Restore", short: "Full HP", quantity: 1 },
  { id: "debugger", code: "db", name: "Debugger", short: "Cure", quantity: 1 },
  { id: "overclock", code: "oc", name: "Overclock", short: "Reach +2", quantity: 1 },
  { id: "firewall", code: "fw", name: "Firewall", short: "Proof +2", quantity: 1 },
  { id: "turbo-mode", code: "tm", name: "Turbo Mode", short: "Pace +2", quantity: 1 },
  { id: "rollback", code: "rb", name: "Rollback", short: "Revive 50%", quantity: 1 }
];
var itemById = (id) => ITEMS.find((i) => i.id === id);
var KIT_USES = 2;
var newKit = () => Object.fromEntries(ITEMS.map((i) => [i.id, i.quantity]));
var HEAL = { "code-snippet": 20, "api-key": 50, "server-patch": 150 };
var BOOST = { overclock: "atk", firewall: "def", "turbo-mode": "spd" };
function canUseItem(item, f) {
  if (item === "rollback") return f.hp <= 0;
  if (f.hp <= 0) return false;
  if (item === "debugger") return f.status !== null;
  const boost = BOOST[item];
  if (boost) return f.stages[boost] < STAGE_MAX;
  return f.hp < f.maxHp;
}

// ../../r3/battle/engine/src/traits.ts
var fullHits = (_c, move) => move.hits ? move.hits.max : 1;
var TRAITS = {
  // Turboslide: a route loads its code and data when the pointer reaches its link.
  Preloaded: { priority: ({ f }) => f.fresh ? 1 : 0 },
  // Glyphfield: its moves never miss.
  Deterministic: { accuracy: () => 1 },
  // Jarhead: the first knockout leaves it at 1 HP, once per battle.
  Relaunch: { relaunch: ({ f }) => f.relaunched ? false : f.relaunched = true },
  // Katagami: Weight Axis reads the weight the visitor sets on the live font.
  Variable: { axis: true },
  // Claude of Tanks: no random spread.
  Seeded: { spread: () => 1 },
  // Mailroom: no single hit takes more than half its max HP.
  "Per-Rule Cap": { hitCap: ({ f }) => Math.floor(f.maxHp / 2) },
  // Local Search: the second time it uses a move, that move goes first.
  Cached: { priority: ({ f }, index) => index >= 0 && f.used[index] > 0 ? 1 : 0 },
  // Agent Pets: each action plays three times, so multi-hit moves land three hits.
  "Three Repeats": { hits: (_c, move) => move.hits ? 3 : 1 },
  // Loop: every third turn it stays in, attack +1, up to +2.
  "Daily Refresh": { endActive: ({ f }) => f.turnsIn > 0 && f.turnsIn % 3 === 0 ? { stat: "atk", cap: 2 } : null },
  // Agent Machines: keeps its filesystem (stages), loses its RAM (status).
  Persistent: {
    switchOut: ({ f }) => {
      const kept = f.stages.atk || f.stages.def || f.stages.spd ? "Stats Kept" : null;
      const cleared = f.status ? `${f.status.charAt(0).toUpperCase()}${f.status.slice(1)} Cleared` : null;
      f.status = null;
      f.statusTurns = 0;
      return [kept, cleared].filter(Boolean).join(" \xB7 ") || null;
    }
  },
  // Prototemplate: loops pause off screen and cost nothing; 6% max HP back each turn on the bench.
  "Paused Offscreen": { endBench: ({ f }) => f.hp < f.maxHp ? Math.min(f.maxHp - f.hp, Math.round(f.maxHp * 0.06)) : 0 },
  // bday.land: a friend's attack throws every doodle on the card.
  "Every Doodle Lands": { hits: fullHits },
  // Princeton Powerlifting: both units are in the page already, so a switch never flashes; cannot be stunned.
  "No Flash": { immune: (status) => status === "stun" },
  // Elo: an Elo update over stat totals; a win over a stronger fighter is worth more.
  Upset: {
    attack: ({ def }, target) => {
      const E = 1 / (1 + Math.pow(10, (target.def.total - def.total) / 400));
      return { name: "upset", value: Math.round(2 * (1 - E) * 1e3) / 1e3 };
    }
  },
  // CoTFly: the P1 firing rate scales its throttle; speed +1 every second turn in, up to +1.
  "Driving Gain": { endActive: ({ f }) => f.turnsIn > 0 && f.turnsIn % 2 === 0 ? { stat: "spd", cap: 1 } : null },
  // Relay: graded on the final state; barrier and raised defense do not reduce its hits.
  "Hidden Grader": { grader: true },
  // Princeton TD: waves are data, so multi-hit moves land the scheduled count.
  "Waves Are Data": { hits: fullHits },
  // Kevin Wiki: each different move landed adds 10%, up to 30%; resets on switch-out.
  Compounding: { attack: ({ f }) => ({ name: "compound", value: Math.round(Math.min(1.3, 1 + 0.1 * f.landed.length) * 100) / 100 }) },
  // Sandbox Arena: each run gets a fresh sandbox, deleted after, so its conditions clear every turn.
  "Fresh Sandbox": { clearsStatus: true },
  // Ariadne: it ignores repeated messages, so a move that hits it more than once lands one hit.
  "Exactly Once": { oneHit: true },
  // Sigil UI: presets are checked on load and unsafe values refused, so it cannot be poisoned.
  Validated: { immune: (status) => status === "poison" },
  // 050525: passwords match in any case or spacing, so its accuracy rises 5 points, up to 100.
  "Any Spelling": { accuracy: (_c, _move, a) => Math.min(1, a + 0.05) },
  // Sevenfold: three search lists only add to a paper's rank, so its hits are never resisted.
  "Fused Rank": { floorRing: true },
  // Podium: a looser second pass always gives a judge work, so its misses still hit at half power.
  "Zero Idle Time": { graze: 0.5 },
  // OMMC: top teams advance to a proof round, so once at half Health, its Reach rises to 1.5 times.
  "Top Teams Advance": { endActive: ({ f }) => f.hp * 2 <= f.maxHp ? { stat: "atk", cap: 1 } : null },
  // Atlas: a spread turns two pages, so its moves that hit more than once land at least twice.
  "Two-Page Spread": { hits: (_c, move, rolled) => move.hits ? Math.max(2, rolled) : 1 }
};
var traitOf = (def) => TRAITS[def.trait.name] ?? {};

// ../../r3/battle/engine/src/engine.ts
var VERSION = "showdown-v2";
var K = 1.25;
var BASE_CRIT = 0.08;
var CRIT = 1.5;
var HOME = 1.2;
var FINISHER = 1.3;
var BURN_ATK = 0.82;
var STAT_WORD = { atk: "Reach", def: "Proof", spd: "Pace" };
var ROUND_LIMIT = 60;
var SIDES = ["player", "rival"];
var PRIORITY = { switch: 6, item: 6, guard: 4 };
var STRUGGLE = {
  id: "hard-reset",
  name: "Hard Reset",
  feature: "Every move is out of PP",
  discipline: "Infra",
  power: 50,
  accuracy: 1,
  pp: 1,
  selfEffect: { type: "recoil", chance: 1, amount: 0.25 }
};
var byId = new Map(FIGHTERS.map((f) => [f.id, f]));
var fighterDef = (id) => {
  const def = byId.get(id);
  if (!def) throw new Error(`Unknown fighter ${id}`);
  return def;
};
var other = (side) => side === "player" ? "rival" : "player";
var activeOf = (state, side) => state.sides[side].team[state.sides[side].active];
var ctx = (f) => ({ def: fighterDef(f.id), f });
var living = (s) => s.team.filter((f) => f.hp > 0);
function teamCost(ids) {
  return ids.reduce((sum, id) => sum + (byId.get(id)?.cost ?? Infinity), 0);
}
function validateTeam(ids) {
  if (!Array.isArray(ids)) return ["A team is a list of three card ids."];
  const errors = [];
  if (ids.length !== RULES.team.size) errors.push(`A team has exactly ${RULES.team.size} cards.`);
  for (const id of ids) if (typeof id !== "string" || !byId.has(id)) errors.push(`Unknown card: ${String(id)}.`);
  if (new Set(ids).size !== ids.length) errors.push("A team cannot hold the same card twice.");
  if (!errors.length && teamCost(ids) > RULES.team.budget) errors.push(`Team cost ${teamCost(ids)} is over the budget of ${RULES.team.budget}.`);
  return errors;
}
var blankStats = () => ({ damageDealt: 0, damageTaken: 0, crits: 0, misses: 0, superEffective: 0, statuses: 0, switches: 0, items: 0, guards: 0, kos: 0 });
function makeFighter(id, side, slot) {
  const def = fighterDef(id);
  return {
    uid: `${side}:${slot}`,
    id,
    side,
    slot,
    hp: def.stats.hp,
    maxHp: def.stats.hp,
    status: null,
    statusTurns: 0,
    stages: { atk: 0, def: 0, spd: 0 },
    barrier: 0,
    critBoost: 0,
    pp: def.moves.map((m) => m.pp),
    used: def.moves.map(() => 0),
    landed: [],
    turnsIn: 0,
    fresh: true,
    relaunched: false,
    down: false
  };
}
function snapshot(state) {
  const side = (s) => ({
    active: s.active,
    kit: { ...s.kit },
    team: s.team.map((f) => ({ uid: f.uid, id: f.id, hp: f.hp, maxHp: f.maxHp, status: f.status, stages: { ...f.stages }, barrier: f.barrier, critBoost: f.critBoost, pp: [...f.pp] }))
  });
  return { turn: state.turn, phase: state.phase, sides: { player: side(state.sides.player), rival: side(state.sides.rival) } };
}
var clone = (s) => JSON.parse(JSON.stringify(s));
function emit(em, ev) {
  const full = { ...ev, id: em.state.nextEventId++, turn: em.state.turn, act: em.act };
  if (em.snapshots) full.state = snapshot(em.state);
  em.events.push(full);
}
function createBattle(team, rival, options = {}) {
  for (const [label, ids] of [["team", team], ["rival", rival]]) {
    const errors = validateTeam(ids);
    if (errors.length) throw new Error(`${label}: ${errors.join(" ")}`);
  }
  const seed = (options.seed ?? 1) >>> 0;
  const state = {
    version: VERSION,
    seed,
    rng: seed,
    turn: 1,
    phase: "command",
    winner: null,
    sides: {
      player: { team: team.map((id, i) => makeFighter(id, "player", i)), active: 0, kit: newKit() },
      rival: { team: rival.map((id, i) => makeFighter(id, "rival", i)), active: 0, kit: newKit() }
    },
    pending: [],
    stats: { player: blankStats(), rival: blankStats() },
    nextEventId: 1,
    log: [],
    teams: { player: [...team], rival: [...rival] }
  };
  const em = { state, events: [], snapshots: options.snapshots !== false, act: 0 };
  for (const side of SIDES) {
    const f = activeOf(state, side);
    emit(em, { kind: "switch", side, from: null, to: f.uid, card: f.id, reason: "lead" });
  }
  return { state, events: em.events };
}
var moveOf = (f, index) => index === -1 ? f.pp.every((p) => p <= 0) ? STRUGGLE : void 0 : fighterDef(f.id).moves[index];
function legalActions(state, side) {
  if (state.phase !== "command") return [];
  const s = state.sides[side];
  const f = activeOf(state, side);
  if (f.hp <= 0) return [];
  const out = [];
  f.pp.forEach((pp, index) => {
    if (pp > 0) out.push({ kind: "move", index });
  });
  if (!out.length) out.push({ kind: "move", index: -1 });
  out.push({ kind: "guard" });
  s.team.forEach((r, i) => {
    if (r.hp > 0 && i !== s.active) out.push({ kind: "switch", to: i });
  });
  if (state.stats[side].items < KIT_USES) {
    for (const item of ITEMS) if (s.kit[item.id] > 0) s.team.forEach((t, i) => {
      if (canUseItem(item.id, t)) out.push({ kind: "item", item: item.id, target: i });
    });
  }
  return out;
}
function validateAction(state, side, action) {
  if (state.phase === "over") return ["The battle is over."];
  if (state.phase !== "command") return ["Choose a replacement first."];
  if (!action || typeof action !== "object") return ["A command is required."];
  const a = action;
  const f = activeOf(state, side);
  const s = state.sides[side];
  switch (a.kind) {
    case "move": {
      if (!Number.isInteger(a.index)) return ["Unknown move."];
      if (a.index === -1) return f.pp.every((p) => p <= 0) ? [] : ["Hard Reset is only available when every move is out of PP."];
      if (a.index < 0 || a.index > 3) return ["Unknown move."];
      if (f.pp[a.index] <= 0) return ["That move is out of PP."];
      if (a.wght !== void 0) {
        const axis = fighterDef(f.id).moves[a.index].axis;
        if (!axis || !Number.isFinite(a.wght) || a.wght < axis.min || a.wght > axis.max) return ["Weight must be between 100 and 900."];
      }
      return [];
    }
    case "guard":
      return [];
    case "switch": {
      const t = s.team[a.to];
      if (!Number.isInteger(a.to) || !t) return ["Unknown reserve."];
      if (a.to === s.active) return ["That card is already in play."];
      if (t.hp <= 0) return ["That card is offline."];
      return [];
    }
    case "item": {
      const def = ITEMS.find((i) => i.id === a.item);
      if (!def) return ["Unknown item."];
      if (s.kit[a.item] <= 0) return [`No ${def.name} left in the Kit.`];
      if (state.stats[side].items >= KIT_USES) return [`The Kit is spent: ${KIT_USES} items a battle.`];
      const t = s.team[a.target];
      if (!Number.isInteger(a.target) || !t) return ["Unknown item target."];
      if (!canUseItem(a.item, t)) return [`${def.name} has no effect on ${fighterDef(t.id).title}.`];
      return [];
    }
    default:
      return ["Unknown command."];
  }
}
function moveNumbers(f, move, wght) {
  const t = traitOf(fighterDef(f.id));
  let power = move.power;
  let accuracy = move.accuracy;
  let w;
  if (move.axis && t.axis) {
    w = Math.max(move.axis.min, Math.min(move.axis.max, Math.round(wght ?? move.axis.default)));
    power = Math.round(move.axis.power[0] + move.axis.power[1] * w);
    accuracy = Math.min(move.axis.accuracyCap, move.axis.accuracy[0] + move.axis.accuracy[1] * w);
  }
  if (t.accuracy) accuracy = t.accuracy(ctx(f), move, accuracy);
  accuracy = Math.round(accuracy * 1e3) / 1e3;
  return w === void 0 ? { power, accuracy } : { power, accuracy, wght: w };
}
function priorityOf(f, action) {
  if (action.kind === "switch") return PRIORITY.switch;
  if (action.kind === "item") return PRIORITY.item;
  if (action.kind === "guard") return PRIORITY.guard;
  const move = moveOf(f, action.index);
  const t = traitOf(fighterDef(f.id));
  return (move?.priority ?? 0) + (action.index >= 0 && t.priority ? t.priority(ctx(f), action.index) : 0);
}
var effectiveSpeed = (f) => fighterDef(f.id).stats.spd * stageMultiplier(f.stages.spd);
function ringOf(attId, defId, move) {
  const A = fighterDef(attId), D = fighterDef(defId);
  let discipline = move.discipline;
  if (move.id === STRUGGLE.id) return { ring: 1, discipline };
  let ring = matchup(discipline, D.disciplines);
  if (move.adapts) for (const d of A.disciplines) {
    const m = matchup(d, D.disciplines);
    if (m > ring) {
      ring = m;
      discipline = d;
    }
  }
  if (ring < 1 && traitOf(A).floorRing) return { ring: 1, discipline, fused: ring };
  return { ring, discipline };
}
function computeDamage(att, def, move, power, roll) {
  const A = fighterDef(att.id);
  const D = fighterDef(def.id);
  const at = traitOf(A);
  const dt = traitOf(D);
  const struggle = move.id === STRUGGLE.id;
  const { ring, discipline, fused } = ringOf(att.id, def.id, move);
  const grader = Boolean(at.grader);
  const burn = att.status === "burn" ? BURN_ATK : 1;
  const atk = Math.round(A.stats.atk * stageMultiplier(att.stages.atk) * burn);
  let defStage = def.stages.def;
  if (defStage > 0) defStage = grader ? 0 : defStage * (1 - (move.piercing ?? 0));
  const dfn = Math.round(D.stats.def * stageMultiplier(defStage));
  const spread = Math.round(roll.spread * 1e3) / 1e3;
  const home = !struggle && A.disciplines.includes(discipline) ? HOME : 1;
  const finisher = move.executeThreshold && def.hp / def.maxHp <= move.executeThreshold ? FINISHER : 1;
  const mod = at.attack ? at.attack(ctx(att), { def: D, f: def }) : null;
  const upset = mod?.name === "upset" ? mod.value : 1;
  const compound = mod?.name === "compound" ? mod.value : 1;
  const crit = roll.crit ? CRIT : 1;
  const graze = roll.graze ?? 1;
  let perHit = Math.max(1, Math.round(power * (atk / dfn) * K * home * ring * finisher * upset * compound * graze * spread * crit + 1e-9));
  let capped = false;
  if (dt.hitCap) {
    const cap = dt.hitCap(ctx(def));
    if (perHit > cap) {
      perHit = cap;
      capped = true;
    }
  }
  const raw = perHit * roll.hits;
  const barrier = grader ? 0 : Math.round(raw * def.barrier);
  const guard = roll.guarded ? Math.round((raw - barrier) * 0.5) : 0;
  const dealt = Math.max(0, raw - barrier - guard);
  const r = {
    power,
    atk,
    atkStat: A.stats.atk,
    atkStage: att.stages.atk,
    burn,
    def: dfn,
    defStat: D.stats.def,
    defStage: Math.round(defStage * 100) / 100,
    k: K,
    home,
    ring,
    discipline: struggle ? "Neutral" : discipline,
    finisher,
    upset,
    compound,
    spread,
    crit,
    perHit,
    hits: roll.hits,
    capped,
    raw,
    barrier,
    guard,
    relaunch: 0,
    dealt,
    line: ""
  };
  if (fused !== void 0) r.fused = fused;
  if (roll.graze !== void 0) r.graze = roll.graze;
  r.line = receiptLine(r);
  return r;
}
var fmt = (n) => String(Math.round(n * 1e3) / 1e3);
function receiptLine(r) {
  const parts = [fmt(r.power), `${r.atk}/${r.def}`, fmt(r.k)];
  if (r.home !== 1) parts.push(`${fmt(r.home)} home`);
  if (r.ring !== 1) parts.push(`${fmt(r.ring)} ring`);
  if (r.finisher !== 1) parts.push(`${fmt(r.finisher)} finisher`);
  if (r.upset !== 1) parts.push(`${fmt(r.upset)} upset`);
  if (r.compound !== 1) parts.push(`${fmt(r.compound)} compounding`);
  if (r.graze !== void 0) parts.push(`${fmt(r.graze)} miss`);
  if (r.spread !== 1) parts.push(`${fmt(r.spread)} spread`);
  if (r.crit !== 1) parts.push(`${fmt(r.crit)} critical`);
  let line = `${parts.join(" \xD7 ")} = ${r.perHit}`;
  if (r.capped) line += " capped at half HP";
  if (r.hits > 1) line += ` \xD7 ${r.hits} hits = ${r.raw}`;
  let v = r.raw;
  if (r.barrier) {
    line += `, barrier \u2212${r.barrier}`;
    v -= r.barrier;
  }
  if (r.guard) {
    line += `, guard \u2212${r.guard}`;
    v -= r.guard;
  }
  if (r.barrier || r.guard) line += ` \u2192 ${v}`;
  if (r.clip !== void 0 && r.clip < v) {
    v = r.clip;
    line += ` \u2192 ${v}`;
  }
  if (r.relaunch) {
    v -= r.relaunch;
    line += `, relaunch \u2212${r.relaunch} \u2192 ${v}`;
  }
  return line;
}
var moveRef = (move, index, discipline) => ({ index, id: move.id, name: move.name, discipline: move.id === STRUGGLE.id ? "Neutral" : discipline ?? move.discipline });
function knockouts(em) {
  for (const side of SIDES) for (const f of em.state.sides[side].team) {
    if (f.hp <= 0 && !f.down) {
      f.down = true;
      em.state.stats[other(side)].kos++;
      emit(em, { kind: "ko", side, fighter: f.uid, card: f.id });
    }
  }
}
function applyStage(f, stat, amount) {
  f.stages[stat] = clampStage(f.stages[stat] + amount);
  return f.stages[stat];
}
function useMove(em, side, action, guards) {
  const { state } = em;
  const att = activeOf(state, side);
  const foeSide = other(side);
  const def = activeOf(state, foeSide);
  if (att.hp <= 0 || def.hp <= 0) return;
  const A = fighterDef(att.id);
  const at = traitOf(A);
  const move = moveOf(att, action.index);
  if (!move) return;
  if (att.status === "sleep" || att.status === "stun") {
    const status = att.status;
    const remaining = Math.max(0, att.statusTurns - 1);
    const skip = status === "sleep" ? remaining > 0 : draw(state) < 0.25;
    att.statusTurns = remaining;
    if (remaining === 0) att.status = null;
    emit(em, { kind: "status", side, fighter: att.uid, status, change: skip ? "skip" : remaining === 0 ? "cleared" : "continue" });
    if (skip) return;
  }
  const struggle = action.index === -1;
  if (!struggle && att.pp[action.index] <= 0) return;
  const priority = priorityOf(att, action);
  const nums = moveNumbers(att, move, action.wght);
  const ppBefore = struggle ? 0 : att.pp[action.index];
  const first = !struggle && att.used[action.index] === 0;
  if (!struggle) {
    att.pp[action.index]--;
    att.used[action.index]++;
  }
  const wasFresh = att.fresh;
  att.fresh = false;
  const ref = moveRef(move, action.index);
  emit(em, { kind: "move", side, actor: att.uid, card: att.id, target: def.uid, move: ref, power: nums.power, accuracy: nums.accuracy, priority, ...nums.wght !== void 0 ? { wght: nums.wght } : {}, pp: [ppBefore, struggle ? 0 : att.pp[action.index]], struggle, first });
  if (A.trait.name === "Preloaded" && wasFresh) emit(em, { kind: "trait", side, fighter: att.uid, trait: "Preloaded", detail: "Priority +1", value: 1 });
  if (A.trait.name === "Cached" && !struggle && att.used[action.index] > 1) emit(em, { kind: "trait", side, fighter: att.uid, trait: "Cached", detail: "Priority +1", value: 1 });
  if (A.trait.name === "Variable" && nums.wght !== void 0) emit(em, { kind: "trait", side, fighter: att.uid, trait: "Variable", detail: `wght ${nums.wght}`, value: nums.wght });
  if (A.trait.name === "Deterministic" && move.accuracy < 1) emit(em, { kind: "trait", side, fighter: att.uid, trait: "Deterministic", detail: "100%", value: 1 });
  const roll = draw(state);
  const missed = roll > nums.accuracy;
  if (missed) {
    state.stats[side].misses++;
    emit(em, { kind: "miss", side, actor: att.uid, target: def.uid, move: ref, accuracy: nums.accuracy, roll: Math.round(roll * 1e3) / 1e3 });
    if (!at.graze || nums.power <= 0) return;
    emit(em, { kind: "trait", side, fighter: att.uid, trait: A.trait.name, detail: "Half", value: at.graze });
  }
  let dealt = 0;
  if (nums.power > 0) {
    const critChance = Math.min(0.8, (move.critChance ?? BASE_CRIT) + att.critBoost);
    const critRoll = missed ? 1 : draw(state);
    const crit = !missed && critRoll < critChance;
    const spreadRoll = 0.92 + draw(state) * 0.16;
    const spread = at.spread ? at.spread(spreadRoll) : spreadRoll;
    const dt = traitOf(fighterDef(def.id));
    let hits = 1;
    let once = false;
    if (move.hits) {
      const rolled = move.hits.min + Math.floor(draw(state) * (move.hits.max - move.hits.min + 1));
      hits = at.hits ? at.hits(ctx(att), move, rolled) : rolled;
      if (at.hits) emit(em, { kind: "trait", side, fighter: att.uid, trait: A.trait.name, detail: `${hits} Hits`, value: hits });
      if (dt.oneHit && hits > 1) {
        hits = 1;
        once = true;
      }
    }
    if (!missed) att.critBoost = 0;
    const r = computeDamage(att, def, move, nums.power, { crit, spread, hits, guarded: guards.has(def.uid), ...missed ? { graze: at.graze } : {} });
    if (at.spread && spread !== spreadRoll) emit(em, { kind: "trait", side, fighter: att.uid, trait: A.trait.name, detail: "\xD71", value: 1 });
    if (r.fused !== void 0) emit(em, { kind: "trait", side, fighter: att.uid, trait: A.trait.name, detail: "\xD71", value: 1 });
    if (r.upset !== 1) emit(em, { kind: "trait", side, fighter: att.uid, trait: "Upset", detail: `\xD7${r.upset}`, value: r.upset });
    if (r.compound !== 1) emit(em, { kind: "trait", side, fighter: att.uid, trait: "Compounding", detail: `\xD7${r.compound}`, value: r.compound });
    if (at.grader && (def.barrier > 0 || def.stages.def > 0)) emit(em, { kind: "trait", side, fighter: att.uid, trait: "Hidden Grader", detail: "" });
    if (crit) {
      state.stats[side].crits++;
      emit(em, { kind: "crit", side, actor: att.uid, target: def.uid, move: ref, chance: Math.round(critChance * 1e3) / 1e3, roll: Math.round(critRoll * 1e3) / 1e3 });
    }
    const before = def.hp;
    dealt = Math.min(def.hp, r.dealt);
    if (dealt < r.dealt) r.clip = dealt;
    let relaunched = false;
    if (dealt >= def.hp && dt.relaunch && dt.relaunch(ctx(def))) {
      relaunched = true;
      r.relaunch = dealt - (def.hp - 1);
      dealt = def.hp - 1;
    }
    if (r.dealt !== dealt) {
      r.dealt = dealt;
      r.line = receiptLine(r);
    }
    if (!at.grader) def.barrier = 0;
    def.hp -= dealt;
    if (!missed && !att.landed.includes(action.index) && action.index >= 0) att.landed.push(action.index);
    state.stats[side].damageDealt += dealt;
    state.stats[foeSide].damageTaken += dealt;
    if (!missed && r.ring > 1) state.stats[side].superEffective++;
    emit(em, { kind: "hit", side, actor: att.uid, target: def.uid, move: moveRef(move, action.index, r.discipline), damage: dealt, hits, crit, effectiveness: r.ring, discipline: r.discipline, hp: [before, def.hp], ko: def.hp <= 0, receipt: r, ...missed ? { graze: true } : {} });
    if (r.capped) emit(em, { kind: "trait", side: foeSide, fighter: def.uid, trait: "Per-Rule Cap", detail: `\u2264 ${r.perHit}`, value: r.perHit });
    if (relaunched) emit(em, { kind: "trait", side: foeSide, fighter: def.uid, trait: "Relaunch", detail: "1 HP", value: 1 });
    if (once) emit(em, { kind: "trait", side: foeSide, fighter: def.uid, trait: fighterDef(def.id).trait.name, detail: "1 Hit", value: 1 });
  }
  if (missed) return;
  const fx = move.selfEffect && draw(state) < move.selfEffect.chance ? move.selfEffect : void 0;
  if (move.effect && def.hp > 0 && !def.status && draw(state) < move.effect.chance) {
    const dt = traitOf(fighterDef(def.id));
    if (dt.immune?.(move.effect.type)) emit(em, { kind: "trait", side: foeSide, fighter: def.uid, trait: fighterDef(def.id).trait.name, detail: "" });
    else {
      def.status = move.effect.type;
      def.statusTurns = move.effect.type === "sleep" ? 2 : 3;
      state.stats[side].statuses++;
      emit(em, { kind: "status", side: foeSide, fighter: def.uid, status: move.effect.type, change: "applied" });
    }
  }
  if (fx) {
    const t = fx.type;
    if (t === "atkUp" || t === "defUp" || t === "spdUp") {
      const stat = t.slice(0, 3);
      emit(em, { kind: "effect", side, fighter: att.uid, effect: t, amount: fx.amount, stage: applyStage(att, stat, fx.amount) });
    } else if (t === "critUp") {
      att.critBoost = Math.max(att.critBoost, fx.amount);
      emit(em, { kind: "effect", side, fighter: att.uid, effect: t, amount: fx.amount });
    } else if (t === "barrier") {
      att.barrier = Math.max(att.barrier, fx.amount);
      emit(em, { kind: "effect", side, fighter: att.uid, effect: t, amount: fx.amount });
    } else if (t === "heal" || t === "drain") {
      const before = att.hp;
      const amount = t === "heal" ? fx.amount : Math.round(dealt * fx.amount);
      att.hp = Math.min(att.maxHp, att.hp + amount);
      emit(em, { kind: "effect", side, fighter: att.uid, effect: t, amount: att.hp - before, hp: [before, att.hp] });
    } else if (t === "recoil") {
      const before = att.hp;
      att.hp = Math.max(0, att.hp - Math.max(1, Math.round(dealt * fx.amount)));
      emit(em, { kind: "effect", side, fighter: att.uid, effect: t, amount: before - att.hp, hp: [before, att.hp] });
    }
  }
}
function useItem(em, side, action) {
  const s = em.state.sides[side];
  const actor = activeOf(em.state, side);
  const t = s.team[action.target];
  if (s.kit[action.item] <= 0 || em.state.stats[side].items >= KIT_USES || !canUseItem(action.item, t)) return;
  const item = itemById(action.item);
  const before = t.hp;
  let detail;
  if (action.item === "rollback") {
    t.hp = Math.max(1, Math.round(t.maxHp * 0.5));
    t.status = null;
    t.statusTurns = 0;
    t.down = false;
    detail = `+${t.hp - before} HP`;
  } else if (action.item === "debugger") {
    detail = "Cured";
    t.status = null;
    t.statusTurns = 0;
  } else if (BOOST[action.item]) {
    const stat = BOOST[action.item];
    const was = t.stages[stat];
    applyStage(t, stat, 2);
    detail = `${STAT_WORD[stat]} +${t.stages[stat] - was}`;
  } else {
    const amount = HEAL[action.item] ?? t.maxHp;
    t.hp = Math.min(t.maxHp, t.hp + amount);
    detail = `+${t.hp - before} HP`;
  }
  s.kit[action.item]--;
  em.state.stats[side].items++;
  emit(em, { kind: "item", side, actor: actor.uid, target: t.uid, item: action.item, name: item.name, detail, hp: [before, t.hp] });
}
function switchIn(em, side, to, reason) {
  const s = em.state.sides[side];
  const out = s.team[s.active];
  const into = s.team[to];
  const keep = traitOf(fighterDef(out.id)).switchOut;
  if (keep && out.hp > 0) {
    const note = keep(ctx(out));
    if (note) emit(em, { kind: "trait", side, fighter: out.uid, trait: "Persistent", detail: note });
  } else out.stages = { atk: 0, def: 0, spd: 0 };
  out.landed = [];
  out.turnsIn = 0;
  s.active = to;
  into.fresh = true;
  into.turnsIn = 0;
  if (reason === "choice") em.state.stats[side].switches++;
  emit(em, { kind: "switch", side, from: out.uid, to: into.uid, card: into.id, reason });
}
function finish(em, winner, reason) {
  em.state.winner = winner;
  em.state.phase = "over";
  em.state.pending = [];
  emit(em, { kind: "result", winner, reason, turns: em.state.turn });
}
function endOfTurn(em) {
  const { state } = em;
  em.act = 3;
  for (const side of SIDES) {
    const f = activeOf(state, side);
    if (f.hp <= 0 || f.status !== "burn" && f.status !== "poison") continue;
    const status = f.status;
    const before = f.hp;
    const damage = Math.min(f.hp, Math.max(1, Math.round(f.maxHp * (status === "burn" ? 0.06 : 0.085))));
    f.hp -= damage;
    f.statusTurns = Math.max(0, f.statusTurns - 1);
    if (f.statusTurns === 0) f.status = null;
    emit(em, { kind: "status", side, fighter: f.uid, status, change: "tick", damage, hp: [before, f.hp] });
    if (f.status === null && f.hp > 0) emit(em, { kind: "status", side, fighter: f.uid, status, change: "cleared" });
  }
  knockouts(em);
  for (const side of SIDES) {
    const s = state.sides[side];
    s.team.forEach((f, i) => {
      if (f.hp <= 0) return;
      const t = traitOf(fighterDef(f.id));
      if (t.clearsStatus && f.status) {
        const status = f.status;
        f.status = null;
        f.statusTurns = 0;
        emit(em, { kind: "trait", side, fighter: f.uid, trait: fighterDef(f.id).trait.name, detail: `${status.charAt(0).toUpperCase()}${status.slice(1)} Cleared` });
        emit(em, { kind: "status", side, fighter: f.uid, status, change: "cleared" });
      }
      if (i === s.active) {
        f.turnsIn++;
        const gain = t.endActive?.(ctx(f));
        if (gain && f.stages[gain.stat] < gain.cap) {
          f.stages[gain.stat] = Math.min(gain.cap, f.stages[gain.stat] + 1);
          emit(em, { kind: "trait", side, fighter: f.uid, trait: fighterDef(f.id).trait.name, detail: `${STAT_WORD[gain.stat]} +1`, value: f.stages[gain.stat] });
        }
      } else {
        const heal = t.endBench?.(ctx(f)) ?? 0;
        if (heal > 0) {
          f.hp += heal;
          emit(em, { kind: "trait", side, fighter: f.uid, trait: fighterDef(f.id).trait.name, detail: `+${heal} HP`, value: heal });
        }
      }
    });
  }
  const left = { player: living(state.sides.player).length, rival: living(state.sides.rival).length };
  if (!left.player || !left.rival) return finish(em, !left.player && !left.rival ? "draw" : left.player ? "player" : "rival", "defeat");
  if (state.turn >= ROUND_LIMIT) return finish(em, "draw", "limit");
  state.pending = SIDES.filter((side) => activeOf(state, side).hp <= 0);
  state.phase = state.pending.length ? "replace" : "command";
  state.turn++;
}
function resolution(em) {
  return { state: em.state, events: em.events, errors: [] };
}
var reject = (state, errors) => ({ state, events: [], errors });
function submitTurn(source, player, rival, options = {}) {
  const errors = [...validateAction(source, "player", player).map((e) => `Player: ${e}`), ...validateAction(source, "rival", rival).map((e) => `Rival: ${e}`)];
  if (errors.length) return reject(source, errors);
  const state = clone(source);
  const em = { state, events: [], snapshots: options.snapshots !== false, act: 0 };
  state.log.push({ kind: "turn", turn: state.turn, player, rival });
  const queue = SIDES.map((side) => {
    const action = side === "player" ? player : rival;
    const f = activeOf(state, side);
    return { side, action, uid: f.uid, priority: priorityOf(f, action), speed: effectiveSpeed(f), tie: draw(state) };
  }).sort((a, b) => b.priority - a.priority || b.speed - a.speed || a.tie - b.tie);
  emit(em, { kind: "turn", order: queue.map(({ side, uid, action, priority, speed }) => ({ side, uid, action: action.kind, priority, speed: Math.round(speed * 100) / 100 })) });
  const guards = /* @__PURE__ */ new Set();
  for (const [i, { side, action, uid }] of queue.entries()) {
    em.act = i + 1;
    const f = activeOf(state, side);
    if (f.uid !== uid || f.hp <= 0) continue;
    if (action.kind === "switch") switchIn(em, side, action.to, "choice");
    else if (action.kind === "item") useItem(em, side, action);
    else if (action.kind === "guard") {
      guards.add(f.uid);
      state.stats[side].guards++;
      emit(em, { kind: "guard", side, fighter: f.uid });
    } else useMove(em, side, action, guards);
    knockouts(em);
  }
  endOfTurn(em);
  return resolution(em);
}
function submitReplacement(source, side, to, options = {}) {
  if (source.phase !== "replace" || !source.pending.includes(side)) return reject(source, ["No replacement is needed."]);
  const t = source.sides[side].team[to];
  if (!Number.isInteger(to) || !t || t.hp <= 0 || to === source.sides[side].active) return reject(source, ["Choose a living reserve."]);
  const state = clone(source);
  const em = { state, events: [], snapshots: options.snapshots !== false, act: 0 };
  state.log.push({ kind: "replace", turn: state.turn, side, to });
  switchIn(em, side, to, "replace");
  state.pending = state.pending.filter((s) => s !== side);
  if (!state.pending.length) state.phase = "command";
  return resolution(em);
}
function leave(source, side, options = {}) {
  if (source.phase === "over") return reject(source, ["The battle is over."]);
  const state = clone(source);
  const em = { state, events: [], snapshots: options.snapshots !== false, act: 0 };
  state.log.push({ kind: "leave", turn: state.turn, side });
  finish(em, other(side), "leave");
  return resolution(em);
}
function reservesFor(state, side) {
  const s = state.sides[side];
  return s.team.map((f, i) => f.hp > 0 && i !== s.active ? i : -1).filter((i) => i >= 0);
}

// ../../r3/battle/engine/src/cpu.ts
var expectedHits = (f, d, move) => {
  if (!move.hits) return 1;
  if (traitOf(fighterDef(d.id)).oneHit) return 1;
  const t = traitOf(fighterDef(f.id));
  return t.hits ? t.hits({ def: fighterDef(f.id), f }, move, move.hits.max) : (move.hits.min + move.hits.max) / 2;
};
function expectedDamage(a, d, move, wght) {
  const nums = moveNumbers(a, move, wght);
  if (nums.power <= 0) return { damage: 0, accuracy: nums.accuracy, power: 0 };
  const r = computeDamage(a, d, move, nums.power, { crit: false, spread: 1, hits: 1, guarded: false });
  return { damage: r.dealt * expectedHits(a, d, move), accuracy: nums.accuracy, power: nums.power };
}
var relaunchReady = (f) => fighterDef(f.id).trait.name === "Relaunch" && !f.relaunched;
var immuneTo = (f, status) => Boolean(traitOf(fighterDef(f.id)).immune?.(status));
function streakOf(state, side, index) {
  let n = 0;
  for (let i = state.log.length - 1; i >= 0; i--) {
    const step = state.log[i];
    if (step.kind === "replace" && step.side === side) break;
    if (step.kind !== "turn") continue;
    const act = step[side];
    if (act.kind !== "move" || act.index !== index) break;
    n++;
  }
  return n;
}
var VARIETY = { perUse: 0.85, run: 2 };
function scoreMove(state, side, a, d, index, wght) {
  const move = moveOf(a, index);
  const { damage, accuracy } = expectedDamage(a, d, move, wght);
  const graze = traitOf(fighterDef(a.id)).graze ?? 0;
  const ratio = a.hp / a.maxHp;
  const priority = priorityOf(a, { kind: "move", index });
  const kills = damage >= d.hp && !relaunchReady(d);
  let score = Math.min(damage, d.hp) * accuracy + Math.min(damage * graze, d.hp) * (1 - accuracy);
  if (kills) score += (60 + priority * 20) * accuracy;
  score += priority * 14;
  const lasts = traitOf(fighterDef(d.id)).clearsStatus ? 1 / (move.effect?.type === "sleep" ? 2 : 3) : 1;
  if (move.effect && !d.status && !immuneTo(d, move.effect.type) && damage < d.hp) score += move.effect.chance * 30 * accuracy * lasts;
  const fx = move.selfEffect;
  if (fx) {
    if (fx.type === "heal") score += Math.min(fx.amount, a.maxHp - a.hp) * 0.9;
    else if (fx.type === "drain") score += Math.min(damage * fx.amount, a.maxHp - a.hp) * 0.6;
    else if (fx.type === "barrier") score += a.barrier ? 0 : ratio > 0.4 ? 28 : 8;
    else if (fx.type === "critUp") score += a.critBoost ? 0 : 20;
    else if (fx.type === "atkUp") score += a.stages.atk < 2 && ratio > 0.5 ? 30 * fx.amount : 0;
    else if (fx.type === "defUp") score += a.stages.def < 2 && ratio > 0.5 ? 22 * fx.amount : 0;
    else if (fx.type === "spdUp") score += a.stages.spd < 2 && effectiveSpeed(a) <= effectiveSpeed(d) ? 18 * fx.amount : 0;
  }
  if (index >= 0) {
    if (!kills && streakOf(state, side, index) >= VARIETY.run) return -1e3;
    score *= VARIETY.perUse ** (a.used[index] ?? 0);
  }
  return score;
}
function chooseWeight(state, side, index) {
  const a = activeOf(state, side);
  const move = moveOf(a, index);
  if (!move?.axis || !traitOf(fighterDef(a.id)).axis) return void 0;
  const d = activeOf(state, other(side));
  let best = move.axis.default, bestScore = -Infinity;
  for (let w = move.axis.min; w <= move.axis.max; w += 100) {
    const s = scoreMove(state, side, a, d, index, w);
    if (s > bestScore + 1e-9) {
      bestScore = s;
      best = w;
    }
  }
  return best;
}
function chooseAction(state, side) {
  const legal = legalActions(state, side);
  if (!legal.length) throw new Error(`No legal command for ${side}.`);
  const a = activeOf(state, side);
  const d = activeOf(state, other(side));
  const s = state.sides[side];
  const jitter = stream(hash(state.seed, state.turn, side));
  let best = legal[0], bestScore = -Infinity;
  for (const action of legal) {
    let score;
    let chosen = action;
    if (action.kind === "move") {
      const wght = chooseWeight(state, side, action.index);
      if (wght !== void 0) chosen = { ...action, wght };
      score = scoreMove(state, side, a, d, action.index, wght) * (0.94 + jitter() * 0.12);
    } else if (action.kind === "guard") score = -10;
    else if (action.kind === "switch") {
      const incoming = s.team[action.to];
      score = a.pp.every((p) => p <= 0) && incoming.pp.some((p) => p > 0) ? 120 : -15;
    } else {
      const t = s.team[action.target];
      const self = action.target === s.active;
      if (action.item === "debugger") score = t.status && self ? 145 : -20;
      else if (action.item === "rollback") score = 100;
      else if (self && t.hp / t.maxHp < 0.35 && (HEAL[action.item] || action.item === "system-restore")) score = Math.min(t.maxHp - t.hp, HEAL[action.item] ?? t.maxHp) / t.maxHp * 300;
      else score = -20;
    }
    if (score > bestScore) {
      bestScore = score;
      best = chosen;
    }
  }
  return best;
}
function chooseReplacement(state, side) {
  const s = state.sides[side];
  const foe = activeOf(state, other(side));
  let best = -1, bestScore = -Infinity;
  s.team.forEach((f, i) => {
    if (f.hp <= 0 || i === s.active) return;
    const dealt = Math.max(0, ...fighterDef(f.id).moves.map((m) => expectedDamage(f, foe, m).damage));
    const taken = Math.max(0, ...fighterDef(foe.id).moves.map((m) => expectedDamage(foe, f, m).damage));
    const ring = Math.max(...fighterDef(f.id).disciplines.map((dd) => matchup(dd, fighterDef(foe.id).disciplines)));
    const score = dealt - taken + f.hp / f.maxHp * 50 + ring * 5;
    if (score > bestScore) {
      bestScore = score;
      best = i;
    }
  });
  return best;
}

// ../../r3/battle/engine/src/replay.ts
function legalTeams() {
  const ids = FIGHTERS.map((f) => f.id);
  const out = [];
  for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) for (let k = j + 1; k < ids.length; k++) {
    const t = [ids[i], ids[j], ids[k]];
    if (teamCost(t) <= RULES.team.budget) out.push(t);
  }
  return out;
}
function rivalFor(team, seed) {
  const random = stream(hash("rival", seed, ...team));
  const cost = teamCost(team);
  const pool = legalTeams().filter((t) => t.every((id) => !team.includes(id)));
  const near = pool.filter((t) => Math.abs(teamCost(t) - cost) <= 1);
  const from = near.length ? near : pool;
  const pick = [...from[Math.floor(random() * from.length)]];
  for (let i = pick.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [pick[i], pick[j]] = [pick[j], pick[i]];
  }
  return pick;
}
var ITEM_CODE = Object.fromEntries(ITEMS.map((i) => [i.id, i.code]));
var CODE_ITEM = Object.fromEntries(ITEMS.map((i) => [i.code, i.id]));
function encodeAction(a) {
  switch (a.kind) {
    case "move":
      return `m${a.index + 1}${a.wght !== void 0 ? `@${a.wght}` : ""}`;
    case "switch":
      return `s${a.to + 1}`;
    case "guard":
      return "g";
    case "item":
      return `i${ITEM_CODE[a.item]}${a.target + 1}`;
  }
}
function decodeAction(t) {
  let m;
  if (m = t.match(/^m(\d)(?:@(\d+))?$/)) return m[2] ? { kind: "move", index: Number(m[1]) - 1, wght: Number(m[2]) } : { kind: "move", index: Number(m[1]) - 1 };
  if (m = t.match(/^s(\d)$/)) return { kind: "switch", to: Number(m[1]) - 1 };
  if (t === "g") return { kind: "guard" };
  if ((m = t.match(/^i([a-z]{2})(\d)$/)) && CODE_ITEM[m[1]]) return { kind: "item", item: CODE_ITEM[m[1]], target: Number(m[2]) - 1 };
  throw new Error(`Unreadable command "${t}".`);
}
function encodeLog(log) {
  return log.map((s) => s.kind === "turn" ? `${encodeAction(s.player)}/${encodeAction(s.rival)}` : s.kind === "replace" ? `r${s.side[0]}${s.to + 1}` : `x${s.side[0]}`).join("~");
}
function decodeLog(text) {
  return String(text || "").split("~").filter(Boolean).map((t) => {
    const side = (c) => {
      if (c === "p") return "player";
      if (c === "r") return "rival";
      throw new Error(`Unreadable side in "${t}".`);
    };
    if (/^r[pr]\d$/.test(t)) return { kind: "replace", side: side(t[1]), to: Number(t[2]) - 1 };
    if (/^x[pr]$/.test(t)) return { kind: "leave", side: side(t[1]) };
    const [p, r] = t.split("/");
    if (!p || !r) throw new Error(`Unreadable turn "${t}".`);
    return { kind: "turn", player: decodeAction(p), rival: decodeAction(r) };
  });
}
var recordOf = (state) => ({ v: VERSION, team: [...state.teams.player], rival: [...state.teams.rival], seed: state.seed, log: encodeLog(state.log) });
function replay(record, options = {}) {
  try {
    if (record.v !== VERSION) return { state: null, events: [], error: `Unsupported rules version ${String(record.v)}.` };
    for (const ids of [record.team, record.rival]) {
      const e = validateTeam(ids);
      if (e.length) return { state: null, events: [], error: e.join(" ") };
    }
    let { state, events } = createBattle(record.team, record.rival, { ...options, seed: record.seed });
    const all = [...events];
    for (const step of decodeLog(record.log)) {
      const r = step.kind === "turn" ? submitTurn(state, step.player, step.rival, options) : step.kind === "replace" ? submitReplacement(state, step.side, step.to, options) : leave(state, step.side, options);
      if (r.errors.length) return { state: null, events: [], error: `Illegal step: ${r.errors.join(" ")}` };
      state = r.state;
      all.push(...r.events);
    }
    return { state, events: all, error: null };
  } catch (e) {
    return { state: null, events: [], error: e instanceof Error ? e.message : String(e) };
  }
}
function simulate(team, rival, seed, options = {}) {
  const opts = { snapshots: options.snapshots ?? false };
  let { state, events } = createBattle(team, rival, { ...opts, seed });
  options.onEvents?.(events);
  for (let guard = 0; state.phase !== "over" && guard < 1e3; guard++) {
    let r;
    if (state.phase === "replace") {
      const side = state.pending[0];
      r = submitReplacement(state, side, chooseReplacement(state, side), opts);
    } else r = submitTurn(state, chooseAction(state, "player"), chooseAction(state, "rival"), opts);
    if (r.errors.length) throw new Error(r.errors.join(" "));
    state = r.state;
    options.onEvents?.(r.events);
  }
  return { state, record: recordOf(state) };
}

// ../../r3/battle/api/showdown.ts
var list = (v) => v === void 0 ? void 0 : Array.isArray(v) ? v.map(String) : String(v).split(",").map((s) => s.trim()).filter(Boolean);
var newSeed = () => {
  const c = globalThis.crypto;
  if (c?.getRandomValues) return c.getRandomValues(new Uint32Array(1))[0] >>> 0;
  return (Date.now() ^ 1540483477) >>> 0;
};
var globalListeners = /* @__PURE__ */ new Map();
var Match = class {
  state;
  /** Every event so far, in order. */
  events = [];
  listeners = /* @__PURE__ */ new Map();
  constructor(options) {
    const team = list(options.team) ?? [];
    const teamErrors = validateTeam(team);
    if (teamErrors.length) throw new Error(`Team: ${teamErrors.join(" ")}`);
    const seed = options.seed === void 0 || options.seed === "" ? newSeed() : Number(options.seed) >>> 0;
    const rival = list(options.rival) ?? rivalFor(team, seed);
    const rivalErrors = validateTeam(rival);
    if (rivalErrors.length) throw new Error(`Rival: ${rivalErrors.join(" ")}`);
    if (options.log) {
      const r = replay({ v: VERSION, team, rival, seed, log: options.log });
      if (r.error || !r.state) throw new Error(`Replay: ${r.error}`);
      this.state = r.state;
      this.events.push(...r.events);
    } else {
      const { state, events } = createBattle(team, rival, { seed });
      this.state = state;
      this.events.push(...events);
    }
  }
  get phase() {
    return this.state.phase;
  }
  get winner() {
    return this.state.winner;
  }
  get turn() {
    return this.state.turn;
  }
  get seed() {
    return this.state.seed;
  }
  get team() {
    return this.state.teams.player;
  }
  get rival() {
    return this.state.teams.rival;
  }
  /** The opening events (both leads entering); present them before the first command. */
  get opening() {
    return this.events.filter((e) => e.turn === 1 && e.act === 0 && e.kind === "switch");
  }
  active(side = "player") {
    return activeOf(this.state, side);
  }
  /** Roster id of the card behind a uid such as "rival:2". */
  cardOf = (uid) => {
    const [side, slot] = uid.split(":");
    return this.state.teams[side]?.[Number(slot)] ?? uid;
  };
  fighter(id) {
    return fighterDef(id);
  }
  /** The player's legal commands right now (empty while a replacement is pending or after the end). */
  legal() {
    return legalActions(this.state, "player");
  }
  validate(action) {
    return validateAction(this.state, "player", action);
  }
  /** Does the player need to choose a replacement? */
  get mustReplace() {
    return this.state.phase === "replace" && this.state.pending.includes("player");
  }
  reserves(side = "player") {
    return reservesFor(this.state, side);
  }
  /** The side's Kit: every item, how many are left (none once the battle's two uses are spent), and the team slots it
   * can be used on now. */
  kit(side = "player") {
    const s = this.state.sides[side];
    const open = this.state.stats[side].items < KIT_USES;
    return ITEMS.map((it) => {
      const left = open ? s.kit[it.id] : 0;
      return { id: it.id, name: it.name, short: it.short, left, targets: left > 0 ? s.team.flatMap((f, i) => canUseItem(it.id, f) ? [i] : []) : [] };
    });
  }
  /** One command from the player. The rival answers with the shared fair policy. Returns the events. */
  act(action) {
    const r = submitTurn(this.state, action, chooseAction(this.state, "rival"));
    if (r.errors.length) throw new Error(r.errors.join(" "));
    return this.commit(r.events, r.state);
  }
  /** Fill the player's knocked-out slot. */
  replace(to) {
    const r = submitReplacement(this.state, "player", to);
    if (r.errors.length) throw new Error(r.errors.join(" "));
    return this.commit(r.events, r.state);
  }
  leave() {
    const r = leave(this.state, "player");
    if (r.errors.length) throw new Error(r.errors.join(" "));
    return this.commit(r.events, r.state);
  }
  /** What Auto would do now: the same policy the rival uses. */
  autoAction() {
    if (this.state.phase === "over") return null;
    if (this.mustReplace) return { kind: "replace", to: chooseReplacement(this.state, "player") };
    if (this.state.phase !== "command") return null;
    return chooseAction(this.state, "player");
  }
  /** Take Auto's command. */
  step() {
    const a = this.autoAction();
    if (!a) return [];
    return a.kind === "replace" ? this.replace(a.to) : this.act(a);
  }
  commit(events, state) {
    this.state = state;
    if (state.phase === "replace" && state.pending.includes("rival")) {
      const r = submitReplacement(state, "rival", chooseReplacement(state, "rival"));
      if (!r.errors.length) {
        this.state = r.state;
        events = [...events, ...r.events];
      }
    }
    this.events.push(...events);
    this.dispatch(events);
    return events;
  }
  on(kind, fn) {
    if (!this.listeners.has(kind)) this.listeners.set(kind, /* @__PURE__ */ new Set());
    this.listeners.get(kind).add(fn);
    return () => this.listeners.get(kind)?.delete(fn);
  }
  dispatch(events) {
    for (const map of [this.listeners, globalListeners]) {
      for (const fn of map.get("batch") ?? []) fn(events, this);
      for (const e of events) {
        for (const fn of map.get(e.kind) ?? []) fn(e, this);
        for (const fn of map.get("*") ?? []) fn(e, this);
      }
    }
    if (typeof window !== "undefined" && typeof CustomEvent !== "undefined") window.dispatchEvent(new CustomEvent("showdown", { detail: { events, match: this } }));
  }
  record() {
    return recordOf(this.state);
  }
  /** The hash that replays this battle exactly to its current point. */
  hash() {
    const r = this.record();
    return toHash({ team: r.team, rival: r.rival, seed: r.seed, log: r.log || void 0 });
  }
};
function parseHash(hash2) {
  const raw = String(hash2 || "").replace(/^#/, "");
  const query = raw.includes("=") ? raw.slice(raw.search(/[?&]?[a-z]+=/i)).replace(/^[?&]/, "") : "";
  const p = new URLSearchParams(query);
  const out = {};
  const team = p.get("team");
  if (team) out.team = list(team);
  const rival = p.get("rival");
  if (rival) out.rival = list(rival);
  const seed = p.get("seed");
  if (seed && /^\d+$/.test(seed)) out.seed = Number(seed) >>> 0;
  const log = p.get("log");
  if (log) out.log = log;
  const cut = p.get("cut");
  if (cut === "auto" || cut === "full" || cut === "short" || cut === "off") out.cut = cut;
  return out;
}
function toHash(p) {
  const parts = [];
  if (p.team) parts.push(`team=${p.team.join(",")}`);
  if (p.rival) parts.push(`rival=${p.rival.join(",")}`);
  if (p.seed !== void 0) parts.push(`seed=${p.seed >>> 0}`);
  if (p.log) parts.push(`log=${p.log}`);
  if (p.cut) parts.push(`cut=${p.cut}`);
  return `#${parts.join("&")}`;
}
export {
  BASE_CRIT,
  CRIT,
  FIGHTERS,
  FINISHER,
  HOME,
  ITEMS,
  K,
  KIT_USES,
  Match,
  PRIORITY,
  RING,
  ROUND_LIMIT,
  RULES,
  SIDES,
  STAT_WORD,
  STRONG,
  STRUGGLE,
  TRAITS,
  VARIETY,
  VERSION,
  WEAK,
  activeOf,
  canUseItem,
  chooseAction,
  chooseReplacement,
  chooseWeight,
  computeDamage,
  createBattle,
  decodeAction,
  decodeLog,
  draw,
  effectiveSpeed,
  encodeAction,
  encodeLog,
  expectedDamage,
  fighterDef,
  hash,
  itemById,
  leave,
  legalActions,
  legalTeams,
  matchup,
  moveNumbers,
  moveOf,
  newKit,
  other,
  parseHash,
  priorityOf,
  receiptLine,
  recordOf,
  replay,
  reservesFor,
  ringOf,
  rivalFor,
  simulate,
  snapshot,
  stageMultiplier,
  streakOf,
  stream,
  submitReplacement,
  submitTurn,
  teamCost,
  toHash,
  traitOf,
  validateAction,
  validateTeam
};
