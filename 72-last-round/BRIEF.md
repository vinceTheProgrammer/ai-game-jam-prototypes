# 72 — LAST ROUND (3D, third person)

**Pitch.** A fast soulslike (Sekiro and Wukong pace) where the weapon is a gun. Contra's run-and-gun excess (spread guns, bullet fans, screen-filling bosses, smart bombs, somersault jumps) is bolted onto soulslike structure: beacons, a currency you drop when you die, estus-style heals, posture, deathblows, shortcuts, fog gates and a mini-boss.

**Fun hypothesis.** Bullets are the swords. Every red shot can be *deflected* back at its owner with a well-timed guard (Sekiro's deflect, aimed at bullet hell). Purple shots and glowing sweeps can't be deflected, so they must be dodged or jumped. The player keeps switching between shooting (DPS), deflecting (posture and reflected damage), dodging (perfect dodges give focus) and detonating. Breaking posture opens a deathblow.

**Target moment.** The Colossus fans 12 red bolts. You tap-tap-tap guard, and the bolts scream back into its glowing core. The posture bar fills, it kneels, a red deathblow mark appears, and you press F for a slow-motion execution with sparks everywhere.

## Controls (pointer lock)
- **WASD:** move. **Mouse:** camera.
- **LMB:** fire. **RMB:** tap to deflect, hold to guard.
- **Space:** jump (somersault when moving). **Shift:** tap to dodge, hold to sprint.
- **F:** melee slash, or deathblow. **E:** interact (rest, open, pick up, read).
- **R:** stim (heal). **G:** grenade (clears nearby bullets). **Q:** Overdrive (spends focus pips).
- **MMB or Tab:** lock on. **1 / 2 or wheel:** swap gun.

## Systems (tuning)
- **Player:**
  - HP 100.
  - Stamina 100: dodge 22, sprint 14/s, melee 12; regen 40/s after 0.5 s.
  - Posture 100: guarded hits add posture; at full, a 1.1 s guard break.
- **Deflect:**
  - The window is 0.2 s after RMB press; spamming shrinks it to 0.08 s.
  - A deflected bolt flies back at its shooter with 2× damage and heavy posture.
  - Deflecting a melee hit adds attacker posture.
- **Perfect dodge:** dodging within 0.18 s of an incoming hit gives slow motion (0.3× for 0.4 s) and +1 focus.
- **Focus:** 3 pips. Q spends them all on a beam whose width and damage scale with pips.
- **Guns (two slots, heat instead of ammo; overheat = 1.4 s vent):**
  - PULSE CARBINE: auto 9/s, 9 dmg.
  - SPREAD: 5-way fan, 4/s.
  - LASER LANCE: hold to charge, piercing, high posture.
- **Stims:** 3 (+1 per Stim Cell found); heal 50 over the drink animation. Grenades start at 2.
- **Shards:** earned from kills. Dying drops them at the death spot; touch to recover, die first and they're lost. Spend at beacons: Vigor / Endurance / Firepower.
- **Beacons:**
  - Rest heals you and refills stims and grenades, and respawns all non-boss enemies.
  - Travel between lit beacons.
- **Bosses:** two deathblows each. Fog gates seal the arena. Dying in a boss fight resets it.

## Level: the Ember Reliquary (4 m tile grid, open red sky, abyss below)
1. **Landing Pad:**
   - Beacon 1.
   - Floor notes teach the controls.
   - Two riflemen.
2. **Cargo Hall:**
   - Catwalk ring.
   - Alien turret pod.
   - Riflemen, a cutter and a bulwark.
   - Chest with the SPREAD gun.
   - Locked shortcut door.
3. **Abyss Bridge:**
   - A narrow bridge with a gun mech at the far end firing purple orbs.
   - Side platform with grenades and an ambush.
4. **Warden's Court:**
   - Fog gate and the mini-boss, THE GATEWARDEN: a giant blade-and-pistol duelist.
   - Defeating it lights Beacon 2 and gives a lever that opens the shortcut to Beacon 1.
5. **Reactor Cloister:**
   - Two levels, with a blade mech and turret pods.
   - LASER LANCE and a Stim Cell.
6. **Crown Approach:**
   - Beacon 3 before the fog gate.
7. **Crown Furnace:**
   - THE FORGE COLOSSUS, a 6 m mech.
   - Phase 1: stomp rings (jump), sweeps (jump or back-dodge), slam, bolt fans (deflect into its core), leap.
   - Phase 2: burning, a laser sweep, homing rockets, faster attacks.

## Enemies (each needs a different use of the verbs)
- **Rifleman:** 3-round red bursts; deflect them back or shoot.
- **Cutter:** rushes with a 3-hit combo; deflect every hit to break posture. Its thrust is perilous, so dodge it.
- **Bulwark:** its shield eats bullets. Deflect the shield bash to stagger it, then flank, or use a grenade.
- **Turret pod:** stationary alien firing radial rings of red and purple; shoot its eye.
- **Gun mech:** purple orbs (dodge), red sprays (deflect), kick (deflect).
- **Blade mech:** long lunges; deflect-timing test.

## Must feel
- Fluid animation: the lower body plays locomotion while the upper body twists toward the aim. Actions blend with crossfades, and recoil is procedural.
- A Sekiro-style scarf.
- Hit-stop on deflects and deathblows. Screen shake, sparks, bloom, muzzle light.
- A readable threat code: **red = deflect, purple = dodge, orange glow plus a ⚠ mark = perilous (jump or dodge)**.
- The objective is always readable: the current area name and next goal (top left), and the boss bar.

## Pitfalls
- Soft locks: every enemy must come to you or be reachable.
- Unfair off-screen shots: enemies only fire when on screen or close, and each telegraphs for 0.4 s or more.
- Chore run-backs: beacons sit next to both bosses.

## Assets (all CC0)
- Quaternius:
  - Universal Animation Library 1+2 (mannequin and 66 clips, merged and retargeted by name).
  - Modular Sci-Fi MegaKit.
  - Animated Mech Pack, FPS gun pack.
- Kenney Sci-Fi Sounds; OpenGameArt CC0 SFX packs.
- CC0 "Boss Battle" metal tracks from OpenGameArt.
