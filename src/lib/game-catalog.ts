import type { GameView } from "./games"

type CatalogEntry = Omit<GameView, "id" | "coverAlt" | "status" | "cover">

// Ratings, plays, difficulty and verdicts are sample editorial values, not live statistics.
// Years are full releases, except Hytale's explicitly noted Early Access release.
const entries: CatalogEntry[] = [
{
  "slug": "silksong",
  "title": "Hollow Knight: Silksong",
  "genre": "Platformer",
  "subgenre": "Metroidvania",
  "developer": "Team Cherry",
  "year": 2025,
  "difficulty": "Hard",
  "summary": "Climb through Pharloom as Hornet, a nimble hunter armed with a needle and silk.",
  "overview": "Climb through Pharloom as Hornet, a nimble hunter armed with a needle and silk. Use diagonal strikes to bounce off enemies and cross gaps.",
  "gameplay": "Use diagonal strikes to bounce off enemies and cross gaps. Map benches and shortcuts as you climb so a failed encounter costs less ground.\n\nSilk fuels both recovery and special attacks. Look for an opening before binding, and adjust your tools when a boss exposes a different weakness.",
  "features": [
    "Needle combat",
    "Silk skills",
    "Interconnected regions"
  ],
  "tips": [
    "Use diagonal strikes to bounce off enemies and cross gaps.",
    "Silk fuels both recovery and special attacks."
  ],
  "verdict": "For players who enjoy mastering movement and discovering shortcuts.",
  "rating": 5,
  "plays": 0,
  "hostingAllowed": false,
  "officialWebsite": "https://hollowknightsilksong.com/"
},
{
  "slug": "hades-ii",
  "title": "Hades II",
  "genre": "Action",
  "subgenre": "Roguelike",
  "developer": "Supergiant Games",
  "year": 2025,
  "difficulty": "Hard",
  "summary": "Lead Melino? through a changing Underworld on her quest to confront Chronos.",
  "overview": "Lead Melino? through a changing Underworld on her quest to confront Chronos. Your weapon shapes how you control a room.",
  "gameplay": "Your weapon shapes how you control a room. Hold an attack to charge its Omega form, then spend Magick when enemies cluster within reach.\n\nBetween nights, gather ingredients for incantations at the Crossroads. Try a new keepsake and build around the first boons you receive.",
  "features": [
    "Omega attacks",
    "Olympian boons",
    "Crossroads crafting"
  ],
  "tips": [
    "Your weapon shapes how you control a room.",
    "Between nights, gather ingredients for incantations at the Crossroads."
  ],
  "verdict": "A rewarding choice for players who like experimenting between runs.",
  "rating": 5,
  "plays": 0,
  "hostingAllowed": false,
  "officialWebsite": "https://www.supergiantgames.com/games/hades-ii/"
},
{
  "slug": "elden-ring",
  "title": "Elden Ring",
  "genre": "RPG",
  "subgenre": "Open-world action RPG",
  "developer": "FromSoftware",
  "year": 2022,
  "difficulty": "Hard",
  "summary": "Ride across the Lands Between, exploring ruined castles and shaping a Tarnished champion.",
  "overview": "Ride across the Lands Between, exploring ruined castles and shaping a Tarnished champion. Sites of Grace give you places to rest, level up and choose your spells.",
  "gameplay": "Sites of Grace give you places to rest, level up and choose your spells. Follow a promising landmark or ride away from a fight to explore another route.\n\nWatch how a foe finishes its attack before committing stamina. Experiment with weapon reach, shields and Spirit Ashes to make space for healing.",
  "features": [
    "Mounted exploration",
    "Legacy dungeons",
    "Flexible builds"
  ],
  "tips": [
    "Sites of Grace give you places to rest, level up and choose your spells.",
    "Watch how a foe finishes its attack before committing stamina."
  ],
  "verdict": "A good fit for players who enjoy finding their own route.",
  "rating": 5,
  "plays": 0,
  "hostingAllowed": false,
  "officialWebsite": "https://en.bandainamcoent.eu/elden-ring/elden-ring"
},
  {
    slug: "minecraft", title: "Minecraft",
    genre: "Survival", subgenre: "Open-world sandbox", difficulty: "Easy", developer: "Mojang Studios", year: 2011,
    summary: "Build a home, explore beyond the horizon and make a blocky world your own.",
    overview: "Minecraft is a sandbox built around placing and breaking blocks. Survival adds resources and danger, while Creative gives you room to build freely. You decide what your next project will be.",
    gameplay: "Gather materials, craft tools and establish shelter. From there, explore caves, grow food, build structures or start a shared world with friends.\n\nOn your first mining trip, leave torches on one side of each passage so you can follow them home. Smelt the ore you bring back and choose between a stronger pickaxe for deeper mining and armor for a safer return trip.",
    tips: ["Prepare shelter and lighting before your first night.", "Carry food and spare tools on longer trips.", "Record your base coordinates before exploring."],
    features: ["Survival and Creative modes", "Open-ended building", "Solo and multiplayer worlds"],
    verdict: "An approachable starting point for building and collaborative projects.", rating: 5, plays: 240000,
    officialWebsite: "https://www.minecraft.net/", hostingAllowed: true,
  },
  {
    slug: "terraria", title: "Terraria",
    genre: "Survival", subgenre: "2D sandbox", difficulty: "Medium", developer: "Re-Logic", year: 2011,
    summary: "Dig into a 2D world of building, exploration and boss battles.",
    overview: "Terraria lets you carve a home out of a sprawling 2D world. Gathering resources, discovering equipment and taking on bosses gradually opens new possibilities.",
    gameplay: "Build shelter, explore underground and improve your equipment. Prepare an arena and supplies before attempting a boss, then use what you earn to explore further.\n\nBuild platforms at different heights before challenging a boss. They give you room to dodge while attacking, and the materials you earn can open up a new tier of equipment.",
    tips: ["Build a safe shelter before exploring at night.", "Bring light sources and a way to return home.", "Prepare room to move before starting a boss fight."],
    features: ["Mining and crafting", "Boss progression", "Building and multiplayer"],
    verdict: "A rewarding mix of patient building and ambitious adventures.", rating: 5, plays: 158000,
    officialWebsite: "https://terraria.org/", hostingAllowed: true,
  },
  {
    slug: "hades", title: "Hades",
    genre: "Action", subgenre: "Roguelike dungeon crawler", difficulty: "Hard", developer: "Supergiant Games", year: 2020,
    summary: "Battle out of the Underworld and discover something new with every attempt.",
    overview: "Hades follows Zagreus through repeated attempts to escape the Underworld. Fast combat, changing upgrades and conversations make each return part of the journey.",
    gameplay: "Choose a weapon, fight through chambers and combine upgrades during a run. Between attempts, talk to residents and invest in lasting improvements.\n\nCheck the boons on offer against the moves you actually use. A bonus on your dash plays differently from one on your special, and choosing a room reward gives you a little control over how the build develops.",
    tips: ["Practice a weapon's moves before starting a run.", "Choose upgrades that support the attacks you use.", "Treat each attempt as practice rather than a pass-or-fail test."],
    features: ["Repeatable escape attempts", "Changing combat builds", "Ongoing character dialogue"],
    verdict: "A compelling cycle of practice, discovery and character-driven rewards.", rating: 5, plays: 132000,
    officialWebsite: "https://www.supergiantgames.com/games/hades/", hostingAllowed: false,
  },
  {
    slug: "hollow-knight", title: "Hollow Knight",
    genre: "Adventure", subgenre: "Metroidvania", difficulty: "Hard", developer: "Team Cherry", year: 2017,
    summary: "Find your way through the caverns of a fallen insect kingdom.",
    overview: "Hollow Knight is a hand-drawn action adventure through the interconnected kingdom of Hallownest. Exploration, new abilities and challenging encounters gradually reveal its world.",
    gameplay: "Explore branching areas, learn enemy patterns and return to earlier paths when you gain new abilities. Study your map and plan your next route.\n\nStriking enemies earns Soul. Find a gap to spend it on healing, or commit it to a spell during a short opening. Check your map at benches and revisit dead ends after learning a movement ability.",
    tips: ["Keep track of paths you cannot reach yet.", "Watch an unfamiliar enemy before attacking repeatedly.", "Return to a safe bench before an ambitious expedition."],
    features: ["Interconnected exploration", "Precision combat", "Hand-drawn environments"],
    verdict: "A rewarding adventure for players who enjoy finding their own way.", rating: 5, plays: 121000,
    officialWebsite: "https://www.hollowknight.com/", hostingAllowed: false,
  },
  {
    slug: "portal-2", title: "Portal 2",
    genre: "Puzzle", subgenre: "First-person puzzle", difficulty: "Medium", developer: "Valve", year: 2011,
    summary: "Think in portals as you work through inventive test chambers.",
    overview: "Portal 2 turns spatial reasoning into a first-person adventure. Its single-player campaign and separate cooperative puzzles encourage experimentation with connected spaces.",
    gameplay: "Place portals on suitable surfaces to move yourself and objects through a chamber. Observe the available tools and work backward from the exit when a solution is unclear.\n\nBefore stepping through a portal, look for a second surface that would give you a useful exit angle. In later chambers, falling through one portal can launch you out of the other with enough momentum to cross a gap.",
    tips: ["Look above and behind you for usable surfaces.", "Test one idea at a time to understand a chamber.", "In co-op, explain your plan before activating a mechanism."],
    features: ["Portal-based puzzles", "Single-player campaign", "Dedicated cooperative puzzles"],
    verdict: "A clever way to exercise spatial thinking with a friend.", rating: 5, plays: 114000,
    officialWebsite: "https://www.thinkwithportals.com/", hostingAllowed: false,
  },
  {
    slug: "undertale", title: "Undertale",
    genre: "RPG", subgenre: "Story-driven RPG", difficulty: "Medium", developer: "tobyfox", year: 2015,
    summary: "Meet the Underground's residents and choose how to resolve each encounter.",
    overview: "Undertale is a role-playing game in which combat does not have to end in violence. Dialogue and decisions are central to discovering its characters and story.",
    gameplay: "Explore, speak to characters and react to incoming attacks during encounters. Read the available actions carefully and consider alternatives to fighting.\n\nDuring an encounter, try ACT and read the response for clues about what the monster wants. Between choices you move a heart through patterns of attacks. Once a monster is willing to stop fighting, choose Spare to end the encounter.",
    tips: ["Go in with as few story spoilers as possible.", "Read encounter text rather than rushing through menus.", "Talk to characters again after important events."],
    features: ["Choice-driven encounters", "Character-focused storytelling", "Bullet-dodging battles"],
    verdict: "A memorable journey best experienced with curiosity and patience.", rating: 5, plays: 98000,
    officialWebsite: "https://undertale.com/", hostingAllowed: false,
  },
  {
    slug: "valheim", title: "Valheim",
    genre: "Survival", subgenre: "Co-op exploration", difficulty: "Hard", developer: "Iron Gate AB", year: 2026,
    summary: "Build a foothold in a Viking-inspired afterlife and explore with friends.",
    overview: "Valheim is an exploration and survival adventure in a procedurally generated world inspired by Viking culture. A secure home supports increasingly challenging expeditions.",
    gameplay: "Gather materials, craft gear and build shelter before entering unfamiliar biomes. Prepare together, establish routes and tackle the world's threats at your own pace.\n\nEat before heading into a new biome. Different meals favor health or stamina, which changes how much room you have to block, run or climb. Set up a sheltered outpost so the next expedition starts closer to your goal.",
    tips: ["Prepare food and a rested character before leaving camp.", "Mark useful locations on your map.", "Keep spare equipment at home for recovering from a defeat."],
    features: ["Procedural exploration", "Building and crafting", "Cooperative survival"],
    verdict: "A good fit for a group that turns small expeditions into shared stories.", rating: 4, plays: 87000,
    officialWebsite: "https://www.valheimgame.com/", hostingAllowed: true,
  },
  {
    slug: "doom-eternal", title: "Doom Eternal",
    genre: "Action", subgenre: "First-person shooter", difficulty: "Very Hard", developer: "id Software", year: 2020,
    summary: "Keep moving through demanding arenas as the Doom Slayer.",
    overview: "Doom Eternal builds its first-person combat around speed, movement and resource management. Understanding the tools available to you matters as much as aiming.",
    gameplay: "Move through combat arenas, switch weapons and use abilities to replenish resources. Learn enemy behavior and avoid staying in one position for too long.\n\nWatch your supplies while circling the arena. Glory kills restore health, the chainsaw replenishes ammunition and burning enemies can drop armor. Choose your next target according to the resource you need.",
    tips: ["Use the difficulty setting that lets you learn comfortably.", "Keep moving and watch your resource levels.", "Practice weapon switching before a crowded fight."],
    features: ["Fast arena combat", "Weapon and ability combinations", "Campaign exploration"],
    verdict: "An energetic challenge for players who enjoy mastering a demanding combat loop.", rating: 4, plays: 76000,
    officialWebsite: "https://bethesda.net/en/game/doom", hostingAllowed: false,
  },
  {
    slug: "celeste", title: "Celeste",
    genre: "Platformer", subgenre: "Precision platformer", difficulty: "Hard", developer: "Maddy Makes Games / Extremely OK Games", year: 2018,
    summary: "Help Madeline climb a mountain, one carefully timed jump at a time.",
    overview: "Celeste combines precise platforming with Madeline's journey up Celeste Mountain. Short challenges invite practice while the story gives the climb a personal meaning.",
    gameplay: "Jump, climb and dash through carefully arranged rooms. Learn the route in small steps, then combine those steps into a successful crossing.\n\nPlan where your dash will end before leaving a ledge. Landing on solid ground usually restores it, while green crystals can refresh it in midair. A longer crossing becomes a sequence of reachable landing and refill points.",
    tips: ["Practice the timing of a dash in a safe room.", "Break a difficult screen into smaller movements.", "Use Assist Mode if it makes the climb more enjoyable."],
    features: ["Precision movement", "Room-by-room challenges", "Optional Assist Mode"],
    verdict: "A thoughtful journey that makes each small improvement feel worthwhile.", rating: 5, plays: 65000,
    officialWebsite: "https://www.celestegame.com/", hostingAllowed: false,
  },
  {
    slug: "hytale", title: "Hytale",
    genre: "Adventure", subgenre: "Sandbox · Early Access", difficulty: "Medium", developer: "Hypixel Studios", year: 2026,
    summary: "Explore a block-built world and shape your own adventure in Early Access.",
    overview: "Hytale combines a block-based sandbox with exploration and adventure. This introductory guide is a starting point for Early Access, where features and balance can change.",
    gameplay: "Explore, collect materials, build a base and experiment with the tools in your installed version. Check official updates before following version-specific advice.\n\nPick a landmark before leaving camp and explore one direction at a time. Bring a small load of supplies, return with unfamiliar materials and check what they let you craft before setting out again.",
    tips: ["Learn the controls in a safe area before heading farther out.", "Keep a reserve of materials for crafting.", "Check official update notes when a guide no longer matches your game."],
    features: ["Block-based building", "Exploration and adventure", "Evolving Early Access experience"],
    verdict: "An inviting sandbox for players who enjoy experimenting with an evolving world.", rating: 4, plays: 42000,
    officialWebsite: "https://hytale.com/", hostingAllowed: false,
  },
  {
    "slug": "dave-the-diver",
    "title": "Dave the Diver",
    "genre": "Adventure",
    "subgenre": "Diving and restaurant management",
    "difficulty": "Medium",
    "developer": "MINTROCKET",
    "year": 2023,
    "summary": "Dive for ingredients by day and run a sushi bar at night.",
    "overview": "Dive for ingredients by day and run a sushi bar at night. Check your menu before you dive.",
    "gameplay": "Check your menu before you dive. A fish you need for a profitable dish is worth planning a whole route around. Watch the oxygen gauge as you descend, because taking damage costs air and a heavy haul slows your swim.\n\nAt the sushi bar, decide which dishes to serve from the day's catch. Pour drinks, clear tables and deliver plates while customers are still patient. Hiring staff changes which jobs you can leave to someone else on a busy night.",
    "tips": [
      "Locate an escape pod before hunting.",
      "Leave space for valuable catches.",
      "Stock a small menu before opening."
    ],
    "features": [
      "Oxygen management",
      "Harpoon fishing",
      "Sushi service"
    ],
    "verdict": "A good fit if planning tomorrow's menu sounds as fun as today's dive.",
    "rating": 4,
    "plays": 0,
    "officialWebsite": "https://mintrock.et/",
    "hostingAllowed": false
  },
  {
    "slug": "stardew-valley",
    "title": "Stardew Valley",
    "genre": "Simulation",
    "subgenre": "Farming and village life",
    "difficulty": "Easy",
    "developer": "ConcernedApe",
    "year": 2016,
    "summary": "Turn an overgrown farm into a home between fishing trips and village festivals.",
    "overview": "Turn an overgrown farm into a home between fishing trips and village festivals. Each morning starts with a choice about time and energy.",
    "gameplay": "Each morning starts with a choice about time and energy. Water the crops that need it, check which plants can mature before the season ends, then decide whether the afternoon belongs to fishing, mining or visiting town.\n\nRain can free up a day for the mines. Reach an elevator floor before heading home, then turn the ore into an upgrade or save it for sprinklers. Those sprinklers change the rhythm of the farm by giving you more mornings away from the watering can.",
    "tips": [
      "Check a seed's growth time.",
      "Bring food into the mines.",
      "Use rainy days for longer trips."
    ],
    "features": [
      "Seasonal crops",
      "Village friendships",
      "Mine exploration"
    ],
    "verdict": "A relaxed choice for players who enjoy setting their own goals.",
    "rating": 4,
    "plays": 0,
    "officialWebsite": "http://www.stardewvalley.net",
    "hostingAllowed": false
  },
  {
    "slug": "core-keeper",
    "title": "Core Keeper",
    "genre": "Survival",
    "subgenre": "Underground sandbox",
    "difficulty": "Medium",
    "developer": "Pugstorm",
    "year": 2024,
    "summary": "Build an underground settlement around a mysterious ancient Core.",
    "overview": "Build an underground settlement around a mysterious ancient Core. Dig tunnels out from the Core, lighting junctions as you go so the route home stays clear.",
    "gameplay": "Dig tunnels out from the Core, lighting junctions as you go so the route home stays clear. Ore becomes tools and crafting stations, while seeds and water let you establish a food supply near your base.\n\nBeyond the first tunnels, unfamiliar terrain changes what you need to carry. Scout a boss area, clear space to dodge and return with cooked food and repaired equipment. A safe route back can matter as much as your weapon.",
    "tips": [
      "Mark useful ore deposits.",
      "Cook before a long expedition.",
      "Repair gear before a boss."
    ],
    "features": [
      "Mining",
      "Base building",
      "Boss encounters"
    ],
    "verdict": "Especially rewarding if you enjoy building a home between expeditions.",
    "rating": 4,
    "plays": 0,
    "officialWebsite": "https://store.steampowered.com/app/1621690/",
    "hostingAllowed": false
  },
  {
    "slug": "dead-cells",
    "title": "Dead Cells",
    "genre": "Action",
    "subgenre": "Roguelite platformer",
    "difficulty": "Hard",
    "developer": "Motion Twin",
    "year": 2018,
    "summary": "Fight through a shifting island with weapons salvaged along the way.",
    "overview": "Fight through a shifting island with weapons salvaged along the way. Read the windup before an enemy swings.",
    "gameplay": "Read the windup before an enemy swings. Roll through the attack or parry it, then use the opening for a short combo. Pick weapons and scrolls that support the same damage color to make those openings count.\n\nBetween biomes, spend cells with the Collector to unlock equipment for future runs. Decide whether a risky side room offers enough reward to justify losing your current loadout. Permanent traversal runes open more routes on later attempts.",
    "tips": [
      "Test a weapon's timing in a quiet room.",
      "Focus scrolls on your main damage color.",
      "Spend cells when you can."
    ],
    "features": [
      "Dodge and parry",
      "Branching biomes",
      "Weapon builds"
    ],
    "verdict": "Worth trying if experimenting with a new loadout makes each restart exciting.",
    "rating": 4,
    "plays": 0,
    "officialWebsite": "https://dead-cells.com/",
    "hostingAllowed": false
  },
  {
    "slug": "slay-the-spire",
    "title": "Slay the Spire",
    "genre": "Strategy",
    "subgenre": "Deck-building roguelike",
    "difficulty": "Hard",
    "developer": "Mega Crit",
    "year": 2019,
    "summary": "Draft a deck that can survive a branching climb through the Spire.",
    "overview": "Draft a deck that can survive a branching climb through the Spire. Look at enemy intent before spending energy.",
    "gameplay": "Look at enemy intent before spending energy. A modest block card can be worth more than another attack when it saves health across several fights. After combat, consider skipping a reward if none of the cards help your deck.\n\nRead the map several rooms ahead. An elite can give you a powerful relic, but the route is safer if a campfire comes next. At the fire, weigh the immediate value of healing against an upgrade you could play dozens of times.",
    "tips": [
      "Inspect enemy intent first.",
      "Skip cards that dilute your deck.",
      "Plan a recovery stop after an elite."
    ],
    "features": [
      "Card drafting",
      "Enemy intents",
      "Route planning"
    ],
    "verdict": "A strong pick for players who like thinking several turns ahead.",
    "rating": 4,
    "plays": 0,
    "officialWebsite": "https://www.megacrit.com/",
    "hostingAllowed": false
  },
  {
    "slug": "balatro",
    "title": "Balatro",
    "genre": "Strategy",
    "subgenre": "Poker-inspired deck builder",
    "difficulty": "Medium",
    "developer": "LocalThunk",
    "year": 2024,
    "summary": "Build scoring combinations around poker hands and unruly Jokers.",
    "overview": "Build scoring combinations around poker hands and unruly Jokers. Each blind sets a score to beat with a limited number of hands.",
    "gameplay": "Each blind sets a score to beat with a limited number of hands. Use discards to shape a playable hand, then watch the chips and multiplier resolve. A familiar pair backed by the right Jokers can beat a rare hand.\n\nSpend shop money on effects that work together. A planet card strengthens a hand type, while a Joker may reward particular suits or ranks. Read the upcoming boss blind before committing your entire deck to one trick.",
    "tips": [
      "Check the boss restriction.",
      "Watch the scoring order.",
      "Keep money for interest when possible."
    ],
    "features": [
      "Poker hands",
      "Joker combinations",
      "Boss blinds"
    ],
    "verdict": "Ideal for anyone who enjoys discovering combinations and watching the score climb.",
    "rating": 4,
    "plays": 0,
    "officialWebsite": "https://www.playbalatro.com/",
    "hostingAllowed": false
  },
  {
    "slug": "cuphead",
    "title": "Cuphead",
    "genre": "Action",
    "subgenre": "Run-and-gun boss rush",
    "difficulty": "Very Hard",
    "developer": "Studio MDHR Entertainment Inc.",
    "year": 2017,
    "summary": "Learn expressive boss patterns one phase at a time.",
    "overview": "Learn expressive boss patterns one phase at a time. Keep firing while watching the boss's hands, face and position for clues to the next attack.",
    "gameplay": "Keep firing while watching the boss's hands, face and position for clues to the next attack. A jump solves some patterns while a short dash solves others. Pink targets can be parried for height and meter.\n\nBetween attempts, choose shots that fit the arena. A tracking shot frees your attention for dodging; a closer-range weapon rewards staying near a target. Learn one dangerous transition before trying to optimize the whole fight.",
    "tips": [
      "Watch the boss's animation.",
      "Practice parrying pink objects.",
      "Try a different shot for moving targets."
    ],
    "features": [
      "Boss phases",
      "Parries",
      "Weapon loadouts"
    ],
    "verdict": "A demanding choice for players who enjoy learning a boss fight by heart.",
    "rating": 4,
    "plays": 0,
    "officialWebsite": "http://www.cupheadgame.com",
    "hostingAllowed": false
  },
  {
    "slug": "shovel-knight",
    "title": "Shovel Knight: Treasure Trove",
    "genre": "Platformer",
    "subgenre": "Retro action platformer",
    "difficulty": "Hard",
    "developer": "Yacht Club Games",
    "year": 2014,
    "summary": "Bounce across hazards and duel rival knights in Shovel of Hope.",
    "overview": "Bounce across hazards and duel rival knights in Shovel of Hope. In the Shovel of Hope campaign, jump and point the shovel down to bounce on enemies and certain obstacles.",
    "gameplay": "In the Shovel of Hope campaign, jump and point the shovel down to bounce on enemies and certain obstacles. A well-placed bounce can cross spikes or reach treasure that a normal jump would miss.\n\nCollect gold for upgrades and use relics to solve awkward encounters. Falling drops some of your treasure into floating bags. On the return trip, decide whether those bags are within reach before risking the same jump again.",
    "tips": [
      "Practice bouncing on safe targets.",
      "Learn a relic before a boss.",
      "Leave risky gold bags behind."
    ],
    "features": [
      "Shovel bouncing",
      "Relics",
      "Treasure recovery"
    ],
    "verdict": "A good match for fans of deliberate jumps and secrets tucked into stages.",
    "rating": 4,
    "plays": 0,
    "officialWebsite": "https://shovelknight.com",
    "hostingAllowed": false
  },
  {
    "slug": "gris",
    "title": "GRIS",
    "genre": "Platformer",
    "subgenre": "Puzzle exploration",
    "difficulty": "Easy",
    "developer": "Nomada Studio",
    "year": 2018,
    "summary": "Cross a watercolor landscape that gains color and movement as you explore.",
    "overview": "Cross a watercolor landscape that gains color and movement as you explore. Follow shapes, sound and motion through each space.",
    "gameplay": "Follow shapes, sound and motion through each space. Collect lights to form routes across gaps, and look back at the architecture when a new ability changes how you can interact with it.\n\nOne ability gives Gris weight, letting her resist strong winds and break fragile surfaces. Later areas ask you to combine movement abilities with the timing of the environment. Take a moment to watch a puzzle move before committing to a jump.",
    "tips": [
      "Watch a full wind cycle.",
      "Look for fragile floors.",
      "Follow groups of lights."
    ],
    "features": [
      "Environmental puzzles",
      "Movement abilities",
      "Visual storytelling"
    ],
    "verdict": "A short journey for players who enjoy exploring through color and sound.",
    "rating": 4,
    "plays": 0,
    "officialWebsite": "http://www.nomada.studio",
    "hostingAllowed": false
  },
  {
    "slug": "tunic",
    "title": "TUNIC",
    "genre": "Adventure",
    "subgenre": "Isometric exploration",
    "difficulty": "Hard",
    "developer": "TUNIC Team",
    "year": 2022,
    "summary": "Piece together a fox's adventure from scattered manual pages.",
    "overview": "Piece together a fox's adventure from scattered manual pages. Move carefully around corners: the fixed viewpoint can hide stairs, ladders and shortcuts in plain sight.",
    "gameplay": "Move carefully around corners: the fixed viewpoint can hide stairs, ladders and shortcuts in plain sight. In combat, keep enough stamina to escape after blocking or attacking.\n\nManual pages are discoveries you can use. Compare a diagram with a familiar room, revisit a landmark on a newly found map and test the controls pictured in its margins. A new piece of knowledge can open a route you walked past hours ago.",
    "tips": [
      "Inspect corners from both approaches.",
      "Read newly collected pages.",
      "Save stamina for a retreat."
    ],
    "features": [
      "Manual puzzles",
      "Stamina combat",
      "Hidden paths"
    ],
    "verdict": "A rewarding mystery for players who love piecing together clues.",
    "rating": 4,
    "plays": 0,
    "officialWebsite": "https://www.tunicgame.com/",
    "hostingAllowed": false
  },
  {
    "slug": "vampire-survivors",
    "title": "Vampire Survivors",
    "genre": "Action",
    "subgenre": "Survival roguelite",
    "difficulty": "Easy",
    "developer": "poncle",
    "year": 2022,
    "summary": "Steer through growing crowds while your weapons fire automatically.",
    "overview": "Steer through growing crowds while your weapons fire automatically. Your main input is movement.",
    "gameplay": "Your main input is movement. Circle a group to gather experience gems, then slip through a gap before enemies encircle you. Choose a level-up that either strengthens your best weapon or covers a direction it misses.\n\nWeapons behave differently as their levels rise. Pair compatible weapons and passive items to pursue evolutions from eligible chests. The route to a valuable pickup is only worthwhile if the crowd leaves a way out.",
    "tips": [
      "Keep an escape lane open.",
      "Collect gems after circling back.",
      "Check combinations in the Grimoire."
    ],
    "features": [
      "Automatic attacks",
      "Weapon evolutions",
      "Crowd movement"
    ],
    "verdict": "A quick-start choice for players who enjoy shaping a build under pressure.",
    "rating": 4,
    "plays": 0,
    "officialWebsite": "https://store.steampowered.com/app/1794680/",
    "hostingAllowed": false
  },
  {
    "slug": "isaac-rebirth",
    "title": "The Binding of Isaac: Rebirth",
    "genre": "Action",
    "subgenre": "Twin-stick roguelike",
    "difficulty": "Hard",
    "developer": "Nicalis, Inc., Edmund McMillen",
    "year": 2014,
    "summary": "Explore a changing basement where item combinations reshape every run.",
    "overview": "Explore a changing basement where item combinations reshape every run. Move and fire independently while clearing rooms.",
    "gameplay": "Move and fire independently while clearing rooms. Read the enemies' movement first, especially when obstacles narrow your escape routes. Keys, bombs and hearts make each unopened door or cracked wall a resource decision.\n\nItem effects can interact in surprising ways. Try a new pickup in a cleared room to learn its range and firing pattern before the next fight. Check the map before descending because the next floor closes off the rooms you leave behind.",
    "tips": [
      "Test unfamiliar shots safely.",
      "Save a key for a treasure room.",
      "Check unexplored doors before descending."
    ],
    "features": [
      "Randomized floors",
      "Item synergies",
      "Resource decisions"
    ],
    "verdict": "Best suited to players who like surprising interactions between items.",
    "rating": 4,
    "plays": 0,
    "officialWebsite": "http://www.bindingofisaac.com",
    "hostingAllowed": false
  },
  {
    "slug": "risk-of-rain-2",
    "title": "Risk of Rain 2",
    "genre": "Action",
    "subgenre": "Third-person roguelike",
    "difficulty": "Hard",
    "developer": "Hopoo Games",
    "year": 2020,
    "summary": "Race the difficulty timer across alien stages and teleporter battles.",
    "overview": "Race the difficulty timer across alien stages and teleporter battles. Defeat enemies for gold and spend it on nearby chests.",
    "gameplay": "Defeat enemies for gold and spend it on nearby chests. Time keeps raising the difficulty, so route your looting toward the teleporter instead of circling a stage indefinitely.\n\nActivating the teleporter starts a boss encounter and a charge zone. Keep moving through that zone when safe and use terrain to break enemy sightlines. Different survivors turn the same items into very different builds.",
    "tips": [
      "Locate the teleporter early.",
      "Spend gold before leaving.",
      "Keep moving during the charge."
    ],
    "features": [
      "Timed difficulty",
      "Stacking items",
      "Teleporter events"
    ],
    "verdict": "A lively choice for groups who enjoy taking bigger risks as a run progresses.",
    "rating": 4,
    "plays": 0,
    "officialWebsite": "https://www.riskofrain.com/",
    "hostingAllowed": false
  },
  {
    "slug": "outer-wilds",
    "title": "Outer Wilds",
    "genre": "Adventure",
    "subgenre": "Space exploration mystery",
    "difficulty": "Medium",
    "developer": "Mobius Digital",
    "year": 2019,
    "summary": "Pilot a small ship through a solar system whose secrets unfold over time.",
    "overview": "Pilot a small ship through a solar system whose secrets unfold over time. Pick one rumor from the ship log and travel to the planet it points toward.",
    "gameplay": "Pick one rumor from the ship log and travel to the planet it points toward. Match velocity before landing, then use the signalscope and scout to investigate places your suit alone cannot reach safely.\n\nRevisiting a location at another time can reveal an entirely different path. Read the local writing, compare it with your log and leave with a specific question for the next expedition. Knowledge is your most valuable progress.",
    "tips": [
      "Match velocity when approaching.",
      "Use the scout before jumping.",
      "Follow one ship-log lead at a time."
    ],
    "features": [
      "Orbital flight",
      "Time-dependent puzzles",
      "Connected clues"
    ],
    "verdict": "Go in curious and give yourself room to follow a question across planets.",
    "rating": 4,
    "plays": 0,
    "officialWebsite": "https://store.steampowered.com/app/753640/",
    "hostingAllowed": false
  },
  {
    "slug": "subnautica",
    "title": "Subnautica",
    "genre": "Survival",
    "subgenre": "Underwater exploration",
    "difficulty": "Medium",
    "developer": "Unknown Worlds Entertainment",
    "year": 2018,
    "summary": "Explore an alien ocean and engineer the equipment to dive deeper.",
    "overview": "Explore an alien ocean and engineer the equipment to dive deeper. Begin in shallow water and make short trips for materials, leaving enough oxygen to surface.",
    "gameplay": "Begin in shallow water and make short trips for materials, leaving enough oxygen to surface. Scan fragments to learn blueprints, then use the fabricator to turn what you find into tools for longer dives.\n\nDeeper biomes provide new materials while increasing the cost of getting home. Mark entrances with beacons and stock your vehicle or base before exploring beyond familiar water. Radio messages give you destinations without prescribing every route.",
    "tips": [
      "Turn back before oxygen runs low.",
      "Scan fragments as you find them.",
      "Drop a beacon at important entrances."
    ],
    "features": [
      "Oxygen planning",
      "Blueprint scanning",
      "Underwater bases"
    ],
    "verdict": "A memorable exploration game for players drawn to the unknown beneath the surface.",
    "rating": 4,
    "plays": 0,
    "officialWebsite": "http://unknownworlds.com/subnautica",
    "hostingAllowed": false
  },
]

export const gameCatalog: GameView[] = entries.map((game) => ({
  ...game,
  cover: game.slug === "elden-ring" ? "/game-covers/official/enhanced/elden-ring-poster.webp"
    : ["silksong", "hades-ii"].includes(game.slug)
    ? `/game-covers/official/enhanced/${game.slug}-artwork-1.webp`
    : game.slug === "hytale" ? "/game-covers/official/enhanced/hytale-reference.webp" : `/game-covers/official/enhanced/${game.slug}.webp`,
  id: game.slug,
  coverAlt: `${game.title} cover artwork`,
  status: "Available",
}))
