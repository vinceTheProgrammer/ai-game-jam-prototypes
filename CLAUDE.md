# AI Game Jam — prototype factory

Goal: many cheap playable prototypes; user playtests and picks one to lock in.

## Workflow per idea
1. Folder `NN-short-name/` (next number).
2. Orchestrator (smart model) writes `BRIEF.md` (~30 lines): core loop, controls, win/lose, the one thing that makes it fun, tech constraints. Planning by the smart model is cheap and saves Haiku rework.
3. Haiku subagent builds a single `index.html` (vanilla JS + canvas, no libs/assets, < ~500 lines) from the brief, syntax-checks it, reports path + deviations only.
4. Orchestrator does a quick headless/browser smoke test. Only pull in Sonnet/Opus for specific broken areas, with narrow prompts.
5. No polish, menus, art, or docs beyond gameplay needs.

## Design rules (from playtesting)
- Intuitive at a glance: playable with at most one line of instructions. Direct, physical controls (drag, fling, steer, aim) beat abstract rules.
- Real-time and active: no turn-based games, no idle/waiting phases (no tower defense). The player should act every second.
- Haiku builds everything (Opus was tested: ~25% fewer tokens but not a meaningfully better prototype, and it weighs more on usage).
- 3D prototypes may load three.js from a CDN via importmap (the only allowed lib).
- Playtest verdicts (round 3): Salt Herd = chore; Hurdle Hurl = fast-paced chore; Valley Line = generic endless-runner copy; Lantern Fling = awkward controls; Signal Surfer = strongest (music+flow) but too precise for an arbitrary target. Round 1-2: only Oak Fling fun (fling + visible growth); Murex intuitive but boring.
- Playtest picks (rounds 5-6): Bell, Frequency, Zid, Meter, Route 93 (plus earlier Oak Fling, Signal Surfer, Foundry Blade, Bounce Duel). Common thread: one strong physical/perceptual verb with a twist on an established feel (time-freeze radius, tuning what's solid, launching with a wall, rhythm-as-combat, mirror-only threat).
- Lessons: avoid pure maintenance/upkeep loops (chores); avoid copying a genre's template; precision demands must feel fair and meaningful (clear, readable targets); give the player choices with depth (risk/reward, positioning, combos) while keeping the entry instant.
- Playtest picks (round 7): Tinea (best: one multipurpose verb — fold = dodge + drop + escape — so complex situations feel mastered and deaths feel fair), Splat (paint feel satisfying, loop underwhelming), Coupling (great set piece, unclear objective/motivation), Polarity (cool verb, softlock: lone enemy on a ledge unreachable), Tuba (feels powerful but shallow).
- Round 7 lessons: one verb that solves many situations > one verb with one use; the concept must pay off in the moment-to-moment loop, not just on paper; always show the objective + stakes on screen; no softlocks — every enemy reachable/beatable with the core verb, plus a fallback (enemies come to you, stage timer); power fantasy needs depth: enemy types that each demand a different use of the verb.
- Round 9 (user request): genres popular with Asmongold's community (research: MMOs WoW/FFXIV/Lost Ark/New World dominate his stream time, then ARPGs PoE/Diablo, soulslikes, Monster Hunter, survival, extraction, horde shooters), each bent by a seeded twist that changes how the core verb feels.
- Mature/combat/violent themes are welcome. Three.js CDN pinned to 0.185.0 (matches local copy used for testing).

- Round 5 brief style (user request): prototypes show an ORIGINAL core mechanic that could carry a full game, structured as a mini-campaign with a clear beginning and end (title, 4-5 stages each adding a twist, finale, ending screen).

- Round 6 (user request: more planning effort): richer briefs with a fun hypothesis, a target moment, tuning numbers, must-feel and pitfall lists, and a builder self-check; orchestrator reviews builds more carefully.

## Random theme seeding (when no idea given)
Random Wikipedia titles: `curl -s -A game-jam-seed "https://en.wikipedia.org/w/api.php?action=query&list=random&rnnamespace=0&rnlimit=3&format=json"` + a random mechanic pick. Don't use real people as characters — use their field/topic.

## Prototypes
- 01-route-548 — turn-based road tiles on Jupiter's shifting wind bands.
- 02-degree-duel — turn-based edge-claiming duel on a two-kind graph; completing a node = extra turn.
- 03-circular-economy — merge recyclables on a rotating conveyor ring before landfill fills.
- 04-murex — stealth predatory sea snail; vision cones, seaweed, slime trails crabs follow.
- 05-quiet-zone — tower defense for a radio telescope where your own towers add noise.
- 06-oak-fling — slingshot acorns to grow an oak forest; new oaks become launch points.
- 07-valley-line (3D) — mine-cart lane-switching runner down a Welsh valley.
- 08-salt-herd (3D) — sheepdog herding goats into a pen before a sandstorm.
- 09-signal-surfer — ride a beat-synced radio waveform with the mouse.
- 10-hurdle-hurl — grab and throw junk into rival lanes during a sprint.
- 11-lantern-fling — fling lanterns to keep village windows lit; chain relights.
- 12-potter-wasp (3D) — wasp vs giant spider boss; cut web strands to reshape the arena.
- 13-flail-island — momentum flail melee on a raft; ring-outs, shield flanking.
- 14-low-signal (3D FPS) — green LCD low-res shooter; captured masts raise your resolution.
- 15-foundry-blade (3D FP) — 4-direction parry/slash vs foundry automatons.
- 16-derby-odds (3D) — car derby where kill payouts follow live betting odds.
- 17-sabotage — top-down stealth-action: takedowns, bodies, loud pistol, plant charges.
- 18-cavalry-charge (3D) — lead a cavalry wedge; momentum charges, avoid bayonet squares.
- 19-bounce-duel — one ricocheting bolt each vs AI; pick up dropped bolts.
- 20-bid-war — real-time auction of leaked files; read AI tells, pump your own lots.
- 21-barricade — drag furniture to block doors + shotgun, horror film set.
- 22-bleed — you are a dye drop; staining converts creatures, costs your size.
- 23-dune-sculptor (3D) — be the wind; reshape dunes to guide an auto-walking pilgrim.
- 24-karma-trail — your 2s-delayed shadow replays your path and kills enemies.
- 25-bell (3D FP) — ringing a bell freezes time in its radius; loud rings attract.
- 26-black-rot — NOT BUILT: build was stopped by safety filters (bio). Avoid pathogen/infection-spreading framings.
- 27-shadow-self — lantern position controls your shadow-self on the back wall.
- 28-swing-vote — real-time opinion contagion in a crowd; seed cascades.
- 29-pukara (3D) — defeated enemies become stone blocks for your fortress.
- 30-frequency — a radio dial sets what's solid; tune walls/enemies in and out.
- 31-evergreen (3D) — throw seeds that grow into platforms, then age and crumble.
- 32-verbum — every letter key is a different physical projectile; real words turn gold.
- 33-fakir — one button morphs a heavy ball into a spike-safe gliding mat.
- 34-stitch — needle trailing thread; cross your thread to loop and cinch enemies.
- 35-route-93 (3D FP) — night drive; the pursuer exists only in the rear-view mirror.
- 36-meter — rhythm combat: tap each enemy's displayed pattern; taps make the melody.
- 37-keeper (3D FP) — goalkeeper reading strikers' body tells, slow-mo saves.
- 38-luna-23 (3D) — low-gravity tether swinging; right the tipped probe.
- 39-zid (3D FP) — one earth-wall: raise to launch enemies, shove them off the arena.
- 40-tripwire — two drones (WASD + mouse) with a beam whose power depends on distance.
- 41-strata — falling-sand excavation; guide relics down with collapses.
- 42-polarity (3D FP) — magnet gun tags red/blue; opposites slam together.
- 43-spoof — steer enemy homing missiles with a decoy signal.
- 44-rift — drag to split the ground; rifts open (fall) then slam shut (crush).
- 45-tinea — moth folds wings to drop through bat sonar rings.
- 46-strung — pluck guitar strings to fling critters; notes make melody.
- 47-longship (3D) — two-button rowing on the drum beat; ram and rake oars.
- 48-splat (3D FP) — darkness; paint reveals the arena and invisible stalkers.
- 49-coupling (3D FP) — train roof defense; pull pins to detach cars with raiders.
- 50-floe — slingshot leaps across tilting ice floes; carry survivors (heavier).
- 51-tuba (3D FP) — charged sound blasts with wall echoes vs clockwork marchers.
- 52-kuzushi — judo: grab charging attackers and redirect their momentum.
- 53-whaleline — harpoon tow-line; swing the boat as a wrecking ball.
- 54-gutter — drag comic-panel borders to crush goons, escort the hero.
- 55-caecilia — burrow through soil, breach to snatch prey.
- 56-diquis (3D) — push/kick/ride a giant stone sphere into raiders.
- 57-slipstream (3D) — bike race: draft to charge attacks that barge rivals.
- 58-doorman (3D FP) — slam or blast open any door you look at.
- 59-slick (3D FP) — spray oil slicks, surf them, ignite them.
- 60-pit — mosh pit: dash on the beat through the crowd.
- 61-gasp — lobe-finned fish lunging between pools as the tide moves.
- 62-imitans — MMO raid: step into boss telegraphs to steal and recast them.
- 63-near-money — ARPG: orbiting gold is armor and ammo.
- 64-proteus (3D) — soulslike amoeba boss: sever pseudopods, stomp lumps.
- 65-gurez (3D) — monster hunt: slams trigger avalanches that bury the beast.
- 66-sol — survival: shovel-only island vs storm tides; digging = resources + weakness.
- 67-ganymede — extraction shooter: air = HP + ammo + thrust + loot.
- 68-burnsland — survivors-like: kills leave gravestone walls to smash.
- 69-ventec — raid healer: physical breathing hose pinched by telegraphs.
- 70-faller — arena PvP on a model railway; flip switches to run enemies over.
- 71-babbler — horde shooter: call-ins are whistled birdcalls that attract bugs.
- 72-last-round (3D, multi-file, CC0 assets, built by Opus) — Contra 3 × Sekiro/Wukong: third-person gunplay, deflect bolts back, posture and deathblows, beacons, shard drops, 2 bosses.
