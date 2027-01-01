# VERBUM — seed "Verbum caro factum est" ("the Word became flesh")
**Fun hypothesis:** every key on the keyboard is a different physical weapon. Typing a word sends its letters flying out of a quill, and each letter's own physics wrecks the enemies. Players start mashing, then start *choosing words for their letters* ("BOX": heavy B, rolling O, exploding X).
**The moment we want:** a crowd of ink blots rushes in. You type F-O-O-L, hit Space, and two golden O's roll through the crowd while the F and L plant as barricades.

## Setup
- Side view, 960x540. The world is a parchment page with a floor line at y=470.
- The scribe stands on the left at x=80 holding a quill. Ink-blot monsters come from the right along the floor and through the air.
- The mouse aims the quill: launch angle from the quill toward the cursor. Pressing any A–Z key launches that letter, drawn as a big bold serif glyph with a rotating physics body (circle collider, radius 16).
- Launch speed is 700 px/s, gravity 1100 px/s². Letters spin visibly.

## Letter families
Color each family distinctly and draw a tiny color-coded keyboard strip at the bottom of the screen as the legend, with no words.

| Family | Letters | Color | Behavior |
|---|---|---|---|
| HEAVY | B D H M W | iron gray | speed x0.75, 3 damage, big knockback, crushes crawlers on landing |
| ROLL | O C G Q U | blue | on touching the floor it rolls along it at 420 px/s for 2.5s, hitting everything (1 damage each) |
| SPEAR | I J L | white | no gravity for 0.6s, speed x1.4, pierces up to 3 enemies (2 damage) |
| BOUNCE | S Z N | green | bounces elastically 4 times (1 damage per hit) |
| WALL | T F E | brown | sticks upright where it lands on the floor as a barricade with 6 HP that blocks ground enemies (they chew it) |
| BOOM | X K | red | explodes on impact, radius 70, 3 damage |
| SPLIT | V Y | purple | on impact splits into two smaller letters at ±35° |
| SEEK | A R P | gold-ish orange | gently homes toward the nearest enemy (turn rate 3 rad/s), 1 damage |

## Ink and words
- **Ink bar:** max 100. Each letter costs 7, and ink regenerates at 20/s. At 0 ink, keys splutter with a blot particle and a dud sound.
- **Words (the depth):** letters typed within 0.9s of each other form the current "draft", shown at the quill.
  - Pressing SPACE checks the draft against an embedded list of ~400 common English words (3–8 letters).
  - If it's a real word, every letter of it still in flight turns GOLD: x2 damage and +30% size. You also get a refund of 5 ink per letter, a chime arpeggio, and a "WORD!" popup that grows with length.
  - Words of 6+ letters also trigger an ink shockwave from the quill that pushes all enemies back 80px.
  - Invalid draft: short sad blip, draft cleared.

## Enemies (ink blots with googly eyes, drawn as wobbling circles)
- **crawler:** walks, 2 HP
- **hopper:** jumps in arcs, 2 HP
- **flyer:** sine-wave flight at mid height, 1 HP (spears and seekers shine here)
- **brute:** slow, 8 HP, immune to knockback from anything but HEAVY
- **smudge:** splits into 2 crawlers on death

Enemies that reach x<60 stain the page: you lose 1 of 5 lives, with a big ink splash on the margin.

## Session
- **Pages 1–5** (about 45s each, escalating): page 1 is crawlers only, and each later page introduces one new enemy type.
- **Page 6, finale "THE BLOT":** a giant blot (60 HP) that advances slowly, spits flyers and shields itself every 8s with a membrane only a gold word can pop.
- **Ending:** the page fills with illuminated-manuscript flourishes, then stats: letters fired, words sealed, longest word.

## Must feel
- Letter launch has a snappy ink-flick sound pitched by family.
- Impacts squash the blots.
- ROLL letters visibly rolling through a crowd.
- Gold words feel like a power spike.

## Pitfalls
- Letters stuck on the ground forever: letters other than WALL fade after landing or after 3s.
- Too many physics bodies: cap at 60 letters and recycle the oldest.
- Keys must never trigger browser shortcuts: preventDefault on keydown for letters and Space.

---
## House rules (all prototypes)
**What playtesting taught us:** the fun ones had ONE tactile verb that feels good within 3 seconds, a cost or risk attached to every use of it, readable threats, and outcomes that grow or chain. Failures were chores (upkeep loops), awkward controls, copies of a genre's standard template, arbitrary precision targets and low threat.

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
- Single `index.html`, under ~700 lines.
- The rAF loop is scheduled first, dt is clamped to 0.05, and every frame runs inside try/catch.
- 2D: vanilla JS + canvas, with the canvas scaled to fit the window (letterboxed).
- 3D: `<script type="importmap">{"imports":{"three":"https://unpkg.com/three@0.185.0/build/three.module.js"}}</script>` + `<script type="module">`, primitives only.
- First person: click to requestPointerLock. Show a "click to play" overlay and pause whenever the lock is released.

**Self-check before you finish:** re-read the "Must feel" list and "Pitfalls" above and confirm that each item is actually implemented (grep your own code). Fix any gaps, then syntax-check.
