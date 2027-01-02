# VENTEC (2D, top-down) — genre: MMO raid HEALER (keep the party alive through a boss fight) — seed "Ventec Life Systems" (portable ventilators)
**Fun hypothesis:** MMO healers love the frantic triage: five health bars, spikes, "who do I save?". Usually it's clicking frames. Twist from a ventilator: healing is BREATH you pump through a physical hose. Click-drag from yourself to a party member to attach a HOSE (a visible line). While attached, holding LMB pumps breath: their HP rises, your own LUNGS bar drains. The hose is physical: boss telegraphs and walls that cross the line pinch it (no healing, and the hose snaps after 0.5s). So healing is POSITIONING: stand where your lines are clear, dodge, re-aim, all in real time.
**The moment we want:** the tank is at 10% and the boss drops a beam between you. You sprint around the beam, the hose swings clear, you pump a huge breath, the tank's bar shoots up just before the next smash. The raid cheers.

## Screen
- 960x540 letterboxed. Top-down arena (round, radius 240) with a few pillars. Boss in the center (big circle), 4 party members: Tank (blue, stands in front of the boss), Melee (red, behind the boss), Ranged x2 (green/yellow, at range). They auto-fight and move along simple scripts; they take damage.
- Each party member has a floating HP bar over their head AND party frames in the corner.

## Controls
- **WASD: move** (190 px/s).
- **LMB on a party member** (or drag from yourself to them): attach the HOSE (you have ONE hose). **Hold LMB anywhere: pump** (heals 28 HP/s, costs 20 lungs/s). Release = stop pumping, the hose stays attached.
- **RMB on a party member: BIG BREATH** (a 1.2s "inhale" channel where you can't move, then +60 HP instantly to the hose target; costs 35 lungs). 
- **Space: INHALE** (while held and not pumping: lungs regen 40/s, normal regen is 8/s; you move at 50% speed).
- **Q: detach hose.** The hose max length 320 px; beyond it, it snaps.
- Lungs 100. Your own HP 100 (you heal yourself only by lungs regen overflow: +1 HP per 5 lungs regenerated above full).

## Boss (damage patterns = triage puzzles)
- **Tank buster**: the tank takes huge hits every 6s (spike 40). Keep the hose on the tank.
- **Raid pulse**: everyone loses 25 over 2s → quickly hop the hose between members (attach is instant: click).
- **Beam**: a rotating beam (width 30) slowly sweeps the arena: it pinches hoses it crosses and damages anyone in it (1.0s tell).
- **Poison** on a random member (green tint): they take 5/s until healed to full.
- **Adds** (small imps) that target YOU: the party's ranged kill them in 4s; you must dodge.
- Pillars pinch hoses too.

## Stakes / objective
- HUD: boss HP bar (the party's damage drives it; a living party = faster kill), "Keep them breathing: 4/4 alive", lungs bar, timer. Each fight lasts 60–120s.
- Lose: 2 party members dead, or you dead → restart the fight (under 1s).
- Party DPS: each alive member does fixed damage; dead members stay dead for the fight.

## Session
- Title: "VENTEC — WASD move, CLICK a friend to attach your hose, HOLD to pump breath. Keep the line clear."
- Fight 1 "Warm-up": tank busters only.
- Fight 2: + raid pulses.
- Fight 3: + beam + pillars.
- Fight 4: + poison + adds.
- Finale "Two-headed boss": two bosses, two tanks (5 party members), everything; at 20% the arena fills with smoke that doubles hose pinches.
- Ending: HP healed, deaths prevented (members saved below 15%), overheal %, time.

## Must feel
- The hose: a curvy line (quadratic curve with slight sag/wobble) with visible pulses of light traveling along it while pumping, a rhythmic "whoosh-whoosh" ventilator sound.
- A save: when a member is rescued from below 15% HP, "CLUTCH!" popup + chime.

## Pitfalls
- The hose must be easy to attach: click within 30 px of a member. Show the pinch point with a red X and crackle sound before it snaps.
- Party AI must be simple and predictable (fixed positions relative to boss, scripted dodges).
- Balance for first-time players: damage intake ~70% of max healing output.


---
## House rules (all prototypes)
**What playtesting taught us:** the fun ones had ONE tactile verb that feels good within 3 seconds, a cost or risk attached to every use of it, readable threats, and outcomes that grow or chain. Failures were chores (upkeep loops), awkward controls, copies of a genre's standard template, arbitrary precision targets and low threat. Recent picks (Zid, Meter, Route 93, Bell, Frequency) each took ONE familiar physical feel and bent it with a twist the player feels in their hands or eyes.

**Round 7 lessons (the player's verdicts):** the best one (Tinea) had ONE verb that solved many situations (fold = dodge + drop + escape), so hard moments felt mastered and deaths felt fair. Others failed on: a concept that sounded great but whose moment-to-moment loop wasn't fun; an unclear objective/motivation (always show the goal and what's at stake on screen); a SOFTLOCK (an enemy out of reach of the core verb); a power fantasy that got shallow (give enemy types that each demand a different use of the verb).
- **No softlocks:** every enemy and objective must be reachable/beatable with the core verb from anywhere it can be. Enemies that get stuck or stranded walk back toward the player or are removed after 8s. If the stage hasn't progressed for 30s, help arrives (e.g. the last enemies come to you).
- **Objective always on screen:** a short HUD line saying what to do now and a progress bar/counter.

**Round 9 framing (genre + twist):** each prototype starts from a genre that Asmongold's community loves (MMO raids, ARPG loot hordes, soulslikes, Monster Hunter-style hunts, survival, extraction shooters, survivors-likes, arena PvP, co-op horde shooters). Deliver the genre's core FANTASY within 10 seconds (a raid boss with telegraphs feels like a raid; loot feels like loot). The seeded twist must change how the core verb FEELS in the hands, not just add a system on top. Never clone a specific game's names, characters, classes or look.

**Build priorities, in order:**
1. **The core verb's feel.** Tune it until it's satisfying on its own: acceleration curves, impact response, sound. Use the tuning numbers above as starting values.
2. **Readability.** Every danger telegraphs: a wind-up, a glow or a warning line. The player must always understand why they died.
3. **Juice that communicates:**
   - hit-stop of 40–80ms on big hits
   - screen shake scaled to impact
   - particles
   - popups for score, combos and "PERFECT"
   - WebAudio synthesized sounds for every important action: short envelopes, pitched by intensity
4. **Pacing:** a title card with one line of instructions (click/key to start), then a session with a clear beginning, escalation and finale, then an ending screen with stats and "R to replay".
   - Death restarts the current stage or wave instantly (under 1s).
   - Best score or time goes in localStorage, wrapped in try/catch.

**Technical:**
- Overlays (title, pause, ending) must be `position:fixed; inset:0; z-index:10` so they sit ABOVE the canvas (a round 6 build shipped with its title stuck behind the canvas). Start the game on a click anywhere OR Space/Enter. Never make starting depend on pointer lock succeeding.
- Test hooks (keep them): expose the main state object as `window.G`, and the backquote key (`) skips to the next stage/wave.
- The builder cannot playtest, so tune generously: every stage must be beatable by a first-time player within 2-3 tries. When unsure, make enemies slower, windows wider and hazards rarer.
- Single `index.html`, HARD LIMIT 700 lines (aim for 550). Cut content before exceeding it.
- The rAF loop is scheduled first, dt is clamped to 0.05, and every frame runs inside try/catch.
- 2D: vanilla JS + canvas, with the canvas scaled to fit the window (letterboxed).
- 3D: `<script type="importmap">{"imports":{"three":"https://unpkg.com/three@0.185.0/build/three.module.js"}}</script>` + `<script type="module">`, primitives only.
- First person: the start click both starts play AND calls requestPointerLock (wrap it, ignore failure). Once the lock has been acquired, releasing it pauses with a "click to resume" overlay. Mouse look uses movementX/Y while locked.

**Self-check before you finish:** re-read the "Must feel" list and "Pitfalls" above and confirm that each item is actually implemented (grep your own code). Fix any gaps, then syntax-check.
