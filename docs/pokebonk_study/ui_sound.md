# PokéBonk study: UI, menus, HUD, fonts, colour, transitions, sound

Scope: how PokéBonk builds its presentation layer, written as techniques and design
rules for Portion Control. Nothing here is copied code or assets. Pointers like
`dom.js:270` or `.mm-item` show where a finding came from. "(inferred)" marks a guess.

---

## 1. How it works

### 1.1 Architecture of the UI layer

- **All UI is DOM over one WebGL canvas.** `canvas#game` is fixed full-screen. A `#ui`
  layer sits on top with `pointer-events: none`, and only its direct children take
  input. The in-run HUD (`#hud`) has no pointer events at all
  (`css_main.css:929-938`). Nothing in the UI is drawn into the 3D scene, except
  damage numbers and world name tags.
- **One stylesheet design system** (`css_main.css`, about 39k prettified lines) with
  CSS custom properties for colour, radius, shadow and fonts. Every component is
  recoloured with one local variable (`--c` / `--cd` for buttons, `--rc` for rarity,
  `--tc` for type, `--bc` for biome). Variants are made with
  `color-mix(in srgb, var(--c) N%, white|black)`, which appears about 160 times, so
  nobody hand-picks highlight or shadow shades.
- **Light theme by default, dark theme opt-in.** The menus are white "paper" cards
  with dark purple-grey ink. Dark mode swaps the same token names (`:root[data-theme=dark]`).
  The page meta forces `color-scheme: only light` so phone browsers do not
  auto-invert it.
- **Screen transitions use the Web Animations API** (`main.js:47684`, `kM`). The old
  screen fades to 0 and scales to 0.985 over **160 ms ease-in**. The new screen
  rises from +10 px at scale 1.01 to rest over **300 ms**, starting 64 ms into the
  old one's fade (an overlap), with ease `cubic-bezier(.2,.8,.3,1)`. The old
  screen's pointer events are cut off at once. All of this is skipped under
  `prefers-reduced-motion`.
- **Modal input lock** (`main.js:43704`, constants at `41199`). When a modal (level-up,
  chest, pause) opens, clicks and taps are swallowed for **400-600 ms**, and keys
  that were already held are remembered and ignored. A player mashing attack or
  dash therefore never picks a card by accident. Re-opening a modal over an
  existing one uses a shorter 150 ms lock.
- `html.has-modal` is toggled by a MutationObserver. While a modal is open, CSS
  pauses the HUD banners (`animation-play-state: paused`), so a banner is not
  missed behind the card screen.

### 1.2 Fonts

- **Two rounded families, both from @fontsource** (self-hosted woff2 + woff,
  `font-display: swap`, split into unicode-range subsets):
  - **M PLUS Rounded 1c**, weights 700 / 800 / 900: `--font-title`. Used for every
    title, button, chip, number and HUD element. `#hud` and `button` default to it.
  - **Nunito**, weights 600 / 700 / 800 / 900: `--font`. Used for body text,
    descriptions and inputs.
- **Very heavy weights everywhere.** In the CSS, weight 900 appears 966 times,
  800 appears 375 times, 700 appears 221 times, and 400 is effectively never used.
  The body default is 700. The whole UI reads as chunky and toy-like.
- `font-variant-numeric: tabular-nums` is set globally, so timers and counters do
  not jitter.
- **Sizing:** almost all UI uses fixed px on a tight scale (most common: 11, 12,
  13, 14, 15, 17, 18, 21, 22 px). Only hero text uses `clamp()`: the logo at
  `clamp(56px, 8.5vw, 112px)`, banners at `clamp(28px, 4.2vw, 54px)`, and the
  main-menu gutter and column widths. Whole-UI scaling comes from elsewhere (see
  1.5), so no rem or vmin system is needed.
- **Text treatment:** titles on coloured fills get a hard, unblurred drop
  (`text-shadow: 0 2-3px` with about 15-20% black). The logo uses a thick
  `-webkit-text-stroke` (4 px, dark navy) with `paint-order: stroke fill`, so the
  stroke sits behind the fill, plus a 7 px solid drop and a soft long shadow. It is
  rotated -3 degrees. In-world "popup" text uses a white stroke.
- Damage numbers are a canvas glyph atlas (digits plus `! + - x k . M B T Q`) in
  weight 900 rounded type: white fill and a 12 px dark outline with round joins
  (`enemies.js:4454`).

### 1.3 Visual language

**Palette** (`css_main.css:437-461`). There is one saturated set, each colour
with a darker "-d" partner used for the bottom edge:

| token | value | dark partner |
|---|---|---|
| red | #ff5a5f | #e0303e |
| orange | #ff9a3a | n/a |
| yellow | #ffcc33 | #f2a516 |
| blue | #3a8cff | #2563d8 |
| green | #36c96a | #1fa04e |
| purple | #8a5cff | #5a2fc8 |
| ink (text) | #2a2440 | ink-2 #5a5478, muted #7a7494 |
| paper | #fff | paper-2 #f3f1fa, paper-3 #e6e2f2, line #e4e0f0 |
| app background / theme | #1a1630 (deep indigo) | overlay tint #140e32 |

The neutrals are all **tinted toward violet**: shadows use `#1a1246` at low alpha,
never pure black. This one detail makes the whole UI feel colour-graded.

**Rarity ramp** (`--r0..--r4`): grey #9aa4b8, green #36c96a, blue #3a8cff,
purple #a35cff, gold #ffb21a. These are the classic loot colours, reused for
cards, item slots (as a 3 px bottom border), tooltips and loot sounds.

**Shapes and depth:**
- `--radius: 22px` for panels and cards. Smaller parts use 18, 16, 14 and 12 px.
  Pills use 999 px, the most common radius in the file (about 450 uses).
- **The "physical key" bottom edge:** buttons, menu tiles, slots and boss plates
  sit on a hard, unblurred shadow 3-6 px below them in the darker shade
  (`0 4px 0 <c-d mixed with black>`), plus a soft ambient shadow. Pressing removes
  the edge and moves the element down 2 px. Inset `0 -3px` shadows give small
  pieces a bottom lip.
- **Diagonal stripes texture** `--stripes` (white at 14% alpha, a 10 px band every
  20 px, at -45 degrees) is overlaid on every coloured fill: buttons, ribbons,
  titles, card tops, the play tile, banners. It is used about 170 times. This is
  the main "branded" texture.
- **Skew as motion language:** screen titles, modal `h1`s, banners, boss plates
  and main-menu tiles are skewed -6 to -8 degrees, and their children are
  counter-skewed so the text stays straight. This gives a sporty, forward-leaning
  feel.
- **Gradients are always short and vertical:** a lighter top
  (`color-mix 82% white`) blends to the base by 60% and to the dark shade at 100%.
  Headers use 100-degree two-hue sweeps (red to orange, orange to red).

**Buttons** (`.btn`, `css_main.css:540`): pill shape, padding 12 x 26, 17 px at
weight 800. The stripes are an `:after` overlay. Hover raises the button 2 px and
brightens it to 1.06. Active presses it down 2 px and shrinks the edge to 1 px.
Disabled is 85% grayscale at 0.7 opacity with no motion. An "armed" (confirm)
state pulses at 1.15 brightness and 1.04 scale every 0.6 s. Colour variants only
change `--c` / `--cd` / `--tc`. Under `@media (hover:none)` hover effects are
removed so touch devices do not get stuck in the hover state.

**Iconography:** **pixel-art icons inside clean vector UI.** Icons are 64 or 48 px
PNGs (some 128) with dark outlines and bright shading, always drawn with
`image-rendering: pixelated`, often with a `drop-shadow(0 2-4px)`. They come in
families: coins, items, relics (32 px, file names prefixed by rarity: c-, u-, r-,
e-, l-), type badges, ranks, avatar frames (160-200 px ornate rings), map
thumbnails (pixel-art landscape paintings, 640 x 320 webp) and event banners
(600 x 300, often with a separate "-glow" layer). Icons sit in tinted rounded
squares (`color-mix(var(--c) 16%, paper)`).

### 1.4 The main menu

- **A live 3D scene behind the menu** (`main.js:47849`, class `qM`). It shows the
  last-played biome's terrain and sky, with about 22 random wild creatures
  wandering, and the chosen partner big at the centre. The partner "cheers" (a hop
  plus its attack animation for 0.9 s) when you change it. The camera eases
  between **presets per screen**: `main` (radius 12, height 4.6, side offset 4.6,
  creature scale 2), `select` (radius 15, centred) and `maps` (radius 30, wide).
  The menus therefore feel like a camera move through the same world, not
  separate pages. There are seasonal "title scenes" (event variants), and the
  menu music matches the season.
- **A left-side vignette** (`.mm:before`): a horizontal gradient from 60% indigo to
  0 by 58% of the width, plus a slight bottom fade. The left column of buttons
  always reads over a busy 3D scene, and the right side stays bright.
- **Layout:** left column (`.mm-left`, vertically centred at 52%, width clamped
  about 520-660 px, gutter `clamp(22px, 5vw, 84px)`) holds the logo, then a
  **big red PLAY tile** (striped red gradient, white inner ring, 70 px round icon
  with a bobbing ball, a sweeping shine bar every 4 s, the partner portrait
  floating). Next to it is a **purple ENDLESS tile** with orbiting star particles,
  then a row of "today" tiles (events, daily), then smaller tiles. A profile pill
  with currency sits top-right, and a season panel slides in from the right.
- **Menu tile anatomy** (`.mm-item`): white card, radius 18, skewed -6 degrees, a
  7 px coloured strip on the left edge, a 48 px tinted icon square, a bold title
  (19 px / 900) and a one-line grey subtitle that is cut off with an ellipsis.
  **Focus** (mouse, keyboard or gamepad): a 3 px ring in the tile colour, a deeper
  7 px bottom edge, a 4 px lift, a **bouncing triangle cursor** above the tile, and
  the icon starts to wobble. Notification badges (red circles with a white ring)
  pulse.
- **Entry choreography:** tiles enter with `mmIn` (from +16 px, scale 0.94, fade)
  on an overshoot ease, each delayed by `--d` = index x 50 ms. The trainer pill
  slides down. The season panel slides in from the right after 250 ms. The logo
  floats (3.4 s), its ball wobbles, a glint sweeps across it, and twinkles pop.

### 1.5 The HUD

- **Layout by corner** (`css_main.css:929-1800`):
  - **Top-left:** a 108 px "medal". The portrait sits in a **conic-gradient XP
    ring** that flashes on gain, with a level lozenge underneath (a split dark
    gradient that pops on level-up). A name plate beside it shows the typing,
    lives and evolution preview.
  - **Top-centre:** a white plate with a striped biome-coloured top edge. It shows
    the biome name and zone, **stage pips** (done = green, now = red and pulsing),
    a tier pill and weather. In the middle is a **big pill timer**: 30 px / 900,
    white on a split dark gradient, with a little ball icon. In the final stretch
    it turns red and pulses. On the right is the run clock "ahead/behind" in
    green or red. It has `compact` and `slim` variants for narrow screens.
  - **Top-right:** a circular minimap, 212 px x `--mm`, with a white ring and a
    red outer ring. Counters sit under it.
  - **Bottom-left:** move slots, 64 px white rounded squares (radius 18). Each has
    a dark **cooldown curtain** that scales down from the top, a level number in
    the corner and the name in tiny 9 px text.
  - **Bottom-right:** passive items, 40 px tiles with a **rarity-coloured 3 px
    bottom border** and a count bubble. A `dense` mode shrinks them to 29 px when
    there are many.
  - **XP bar:** blue to cyan with a constantly sliding sheen (1.6 s). On gain it
    flashes a glow and bumps (scaleY 1.6 back to 1 over 0.22 s). Big gains glow
    purple.
  - **HP:** green / yellow / red gradient bands. The red band pulses. The HP bar
    can follow the character or be a fixed bar.
  - **Toasts** are white pills that stack under the top plate. **Banners** are
    big skewed striped titles that slide in from the left and out to the right
    (3.2 s), with a dark pill subtitle. **The boss bar** has a round portrait
    overlapping a white plate with a colour bottom border, plus a "RAGE" pill
    that pulses red.
- **Scaling:** every HUD group reads `scale: var(--hs)` with a sensible
  transform-origin (corner-anchored). `--hs` is a user setting clamped to 0.5-1.3
  (1.0 max on phones). `--ho` (HUD opacity) and `--bo` (boss bar opacity) work the
  same way. Safe areas are exposed as `--sl/--sr/--sb/--st`.
- **Phones:** in landscape, if the short side is under 480 px, the page is laid
  out at a **virtual 480 px-tall viewport** and zoomed out by rewriting the
  viewport meta (`sprites.js:1343`). The desktop HUD is the design resolution,
  and the phone gets a scaled copy. Portrait phones get a "rotate your device"
  card. Touch mode hides key hints (`kbd`, `.card .key`) and adds touch buttons.
- **HUD editor** (`hudedit.js`, `hudlayout.js`): about 30 named blocks, each
  flagged for PC and/or touch. Each block is anchored to one of **9 points**
  (tl, t, tr, l, c, r, bl, b, br) with an x/y offset, a scale of 0.5-2 and an
  opacity of 0.2-1, and can be hidden. Essential touch controls cannot be hidden.
  There are **separate layouts for PC and touch**. While editing, the HUD is
  filled with sample data. It has an 8 px snap grid, **magnetic snapping to edges
  and other blocks** (hold Alt to turn it off), undo/redo, per-block reset, an
  "anchored to" read-out, and an unsaved-changes guard. Enemy bars can be shown
  for all enemies, only after a hit, only for bosses, or never.
- **Damage numbers:** one instanced mesh with a glyph atlas, tinted per number.
  The size grows with camera distance (clamped 0.6-2.4), so the numbers read the
  same at any zoom. Each number starts at **1.7x and settles to 1x in the first
  12% of its 0.85 s life**, rises at 3.2 units/s with exponential slowdown, fades
  over the last 30%, and gets ±0.4 random spread. There is a 400-item cap, and
  small numbers are dropped first when it is full. Big values are shortened
  (1.2k, 3M).

### 1.6 Level-up and reward screens

- **Level-up** (`showLevelUp`, `main.js:43875`): a full-screen modal with a radial
  indigo scrim (`#1e14464d` to `#140e32bf`, 0.2 s fade). The header is a skewed,
  striped orange-red ribbon "Level N!" (40 px / 900). Under it:
  "N more level-ups left" if more are queued, then **3-4 cards in a row**, the
  action buttons (reroll = blue, skip = ghost, banish = red), and a chip row of
  your current moves, each chip in its type colour.
- **Card anatomy** (`.card`): 236 x 300+, radius 22, white. The top is a 110 px
  band filled with the rarity colour (stripes plus a 135-degree light-to-rarity
  gradient) holding a 64 px pixel icon. On the band are a rarity pill (top-left)
  and a NEW / UPGRADE pill (top-right). The body has a 21 px / 900 title, a
  subtitle, and bullet lines whose **markers are in the rarity colour**. A
  key-hint badge "[1]" sits bottom-right (hidden on touch). Rarity 2 and above
  gets a **moving shine sweep** across the top band (2.4 s loop).
- **Card entry:** each card rises from +36 px at scale 0.88 on an overshoot ease
  (`cubic-bezier(.2,1.5,.4,1)`, 0.3 s), staggered **50 ms per card**. Each card
  also gets a **white flash overlay** that fades from 0.7 alpha 120 ms after its
  entry. Hover lifts the card 4 px, scales it to 1.05 and adds a 4 px rarity ring.
  Banish mode hue-shifts the whole row toward red.
- **Slot machine** (their "chest"-like reward, `main.js:44560`): a lever sound,
  then **tick sounds every 70 ms** while the reels blur. The reels stop one at a
  time (motion blur removed 220 ms before each stop). If two match, the third
  reel gets a **"two alike...!" tease**: a rising arpeggio across the extra wait.
  A win plays the chest arpeggio and confetti whose amount scales with the
  prizes. The jackpot plays a long fanfare and 56 confetti pieces. A summary
  lists the prizes.
- **Boss intro** (`.bossintro`): cinema letterbox bars (12 vh) slide in over
  0.4 s. A skewed name plate flies in from the right (`plateIn`, overshoot ease,
  0.25 s delay) with a 10 px colour border on the left edge. It fades out at the
  end. The sound layers the boss's cry with a boss sting, a screen shake and a
  hit-stop.

### 1.7 Sound

**Effects are 100% synthesized live, not files.** The build ships **no SFX
files**. The audio folder holds only music and creature cries. Every effect is a
small recipe of oscillators and filtered noise, scheduled on the Web Audio clock
the moment it plays (`dom.js:136-850`, a singleton audio engine). There are about
90 named UI and game sounds (`hit`, `xp`, `coin`, `levelUp`, `chest`, `gearLoot`,
`evolve`, `jackpot`, `bossStart`, `click`, `hover`, `deny`, and so on). Separately,
**about 311 attack recipes** (`moves.js:10055`, each with `cast` / `impact` /
`warn` hooks) are built from a vocabulary of about 30 shared **sound atoms**
(thump, chirp, whoosh, crackle, sparkle and similar, `moves.js:16555-16940`).

- **Two primitives:** `tone(freq, dur, wave, vol, pitchMul, delay, bus, attack)`
  (an exponential attack to the peak, an exponential decay to silence, and an
  optional exponential pitch slide to freq x pitchMul) and
  `noise(dur, vol, filterFreq, filterType, delay, filterSweepMul)` (1 s of white
  noise read from a random offset, through a swept biquad). A "kit" version adds
  vibrato and a lowpass on bright waves. Almost every sound is 1-6 of these calls
  with small delays: **arpeggios are just staggered tones**.
- **Musical vocabulary:** pickups and rewards are major-chord and pentatonic
  arpeggios (C5 E5 G5 C6...). Bad news uses descending minor or chromatic steps
  on sawtooth. Impacts are a low sine drop (110 Hz to 0.3x) plus lowpassed noise.
  UI clicks are tiny: a 900 Hz square for 40 ms. Hover is a 1300 Hz sine for
  25 ms. Deny is two low square blips (200 then 150 Hz).
- **Escalation by meaning:**
  - The XP pickup pitch **climbs a pentatonic scale** with the pickup chain (up
    to 15 steps, about 3 octaves).
  - The kill-streak tick climbs **semitones**.
  - Charge sounds rise with the charge level.
  - Loot sounds have **5 tiers that match rarity**: a dull tick, a 2-note, a
    3-note with sparkle, a 6-note arpeggio with a held chord and shimmer, then a
    sub boom with a long chord and a high sparkle cascade.
  - **Evolve** is an arpeggio that **accelerates** (note gap shrinks from 0.2 to
    0.05 s) and **swells** over 3.5 s under a rising noise sweep and a sawtooth
    drone, then resolves into a big chord burst.
- **Spam control (the key part):**
  - **Per-sound cooldown:** `ok(name, sec)`. For example hit 35 ms, xp 35 ms,
    pop 30 ms, coin 50 ms, hurt 100 ms, boom 60 ms, hover 40 ms, slot tick 50 ms,
    and 250 ms for high-tier loot.
  - **Per-move density:** the same attack sound within 45 ms is dropped.
    Otherwise its volume is scaled by **1/√n**, where n is a leaky counter that
    drains at 3 per second. Fast repeats get quieter instead of louder.
  - **Pitch jitter** of ±5% on attack sounds and ±10% on hits.
  - **Voice cap:** a list of voice end-times, max **26 voices on touch devices and
    56 on desktop**. Short sounds (0.25 s or less) get 16 extra slots so
    important blips still play when the cap is reached. No voice is tracked for
    more than 6 s.
  - The hit pitch also **encodes effectiveness**: 520 Hz super effective,
    360 Hz neutral, 220 Hz resisted.
- **Mix and buses** (`dom.js:270-283`): sfx, music and cries feed `master`, then a
  glue compressor (−14 dB, 4:1, 3 ms / 200 ms), then a brick-wall limiter (−4 dB,
  20:1, 1 ms / 80 ms), then the output. Bus gains are **sfx x0.55, music x0.32,
  cries x0.45** on top of the user volumes (defaults: master 0.8, music 0.5,
  sfx 0.7, cries 0.6). The **cries bus and the move-kit bus are tamed with a
  high-shelf cut (−6/−7 dB at about 2.7 kHz) and a 5-6 kHz lowpass**, so harsh
  8-bit-style sources sit under the music instead of cutting through it.
- **Cries** are 386 short OGGs (about 1 s), fetched and decoded on first use and
  cached. Each one is **loudness-normalized on load**: the RMS of its loudest
  50 ms window is set to 0.18, with the gain clamped to 0.3-1.6. Cries are used
  as **punctuation**: every boss arrival, boss phase change and big event layers
  a cry with shake, hit-stop, a banner and a synth sting.
- **Music:** 12 tracks, OGG with MP3 fallback (48 kHz, 112 kbps, 75-175 s each):
  menu (with seasonal variants such as halloween / johto / hoenn / dynamax /
  versus), ingame1-5, and boss. Each track has a **measured loop point**: an
  intro plays once, then the loop runs from `loopStart` to the end, with sample
  accuracy. The run picks one in-game track **at random, weighted**. A **music
  director** polls every 0.5 s: if a boss is alive, it plays `boss` (which loops
  after an 8.96 s intro), otherwise the run track. Switching **fades the old
  track out over 0.6 s and the new one in over 0.8 s** to 0.75 gain. On mobile it
  waits 800 ms before decoding the next track, and drops the compressed bytes
  after decoding to save memory. The menu track is preloaded at boot. Players
  can choose the menu track themselves (saved).
- **Ducking:** `duck(level, seconds)` ramps the music bus down over 0.3 s, holds,
  then recovers over 0.8 s. The ultimate move ducks to 0.35 for its whole
  duration, and big story moments duck to 0.2-0.3 for several seconds.
- **Robustness (worth copying):**
  - The context is woken on every pointer and key event and on focus /
    `pageshow`.
  - Sound fades out over 150 ms when the tab is hidden, and the context is
    suspended 300 ms later.
  - A watchdog analyser detects NaN or a stuck looping output and rebuilds the
    context. If the output device changes, the context is rebuilt and the music
    resumes at the same position.
  - On iOS the audio session switches between "ambient" (respects the silent
    switch) and "playback".
  - A **procedural chiptune sequencer** (`playSong`: mood chord progressions,
    kick / snare / hat, bass, arpeggio, pad, `intensity` adds hats and notes) is
    still in the engine as a fallback or legacy path (inferred: unused now that
    real tracks exist).
- **UI sound coverage:** `J.click()` is called about 500 times and `J.deny()`
  about 190 times. Every button clicks and **every refused action buzzes**. Hover
  sounds are rare (13 uses) and throttled.

---

## 2. Key values (cheat sheet)

- Fonts: title = rounded geometric at 800/900. Body = rounded humanist at 700.
  Numbers use tabular figures.
- Type scale (px): 10, 11, 12, 13, 14, 15, 17, 19, 21, 22, 28, 30, 40, 44. Hero
  text uses clamp.
- Radii: 999 (pills), 22 (panels / cards), 18 (tiles, slots), 16, 14, 12 (small).
- Gaps: 4, 6, 8, 10, 12, 14, 16 (6 / 8 / 10 cover most).
- Depth: a hard edge `0 3-6px 0 <dark>` plus a soft violet-tinted shadow
  `0 10px 28px #1a124638`. Press = move 2 px down and shrink the edge.
- Skew: −6 (tiles) and −8 (titles, plates, banners), with children counter-skewed.
- Easing: an overshoot `cubic-bezier(.3,1.6,.5,1)` for hover and focus (used 60
  times), `(.2,1.3,.4,1)` for entrances, `(.2,.8,.3,1)` for calm moves.
- Durations: hover 100-180 ms, modal fade 200 ms, card in 300-350 ms with a
  50-60 ms stagger, screen swap 160 ms out / 300 ms in, banner 3.2 s, idle loops
  1.2-4.5 s.
- Rarity colours: #9aa4b8, #36c96a, #3a8cff, #a35cff, #ffb21a. Shine on rarity 2
  and above.
- Audio: voices 26 (touch) / 56 (desktop). Cooldowns 30-100 ms on spammy sounds.
  Repeats scaled by 1/√n. Pitch jitter ±5-10%. Bus gains 0.55 sfx / 0.32 music /
  0.45 cries. Compressor −14 dB 4:1, limiter −4 dB 20:1. Music fades 0.6 s out /
  0.8 s in. Duck ramp 0.3 s down, 0.8 s up.

---

## 3. What makes it feel good (the rules behind "premium and structured")

1. **One small token set, used without exception.** About 7 hues, each with a
   dark partner. One radius family. One shadow recipe. One stripes texture. One
   overshoot ease. New components are made by changing `--c`, never by
   inventing colours. This is why every screen looks like the same game.
2. **Everything is a physical object.** Hard bottom edges, a press-down on click,
   a lift on focus, and wobble or float on idle icons. The UI behaves like
   plastic toy buttons, and it is consistent: every pressable thing has the same
   edge.
3. **Contrast by layering, not by darkness.** A bright white paper UI over a
   lit 3D world, with dark ink and violet-tinted shadows. Colour is saved for
   meaning (rarity, type, team) and for the one primary action (the red PLAY).
4. **Pixel art inside clean vector UI.** Crisp pixel icons in smooth rounded
   frames. Two languages, each kept pure.
5. **Motion has a grammar.** Entrances overshoot. Groups stagger 50 ms. Exits are
   fast (160 ms) and entrances slower (300 ms). Everything important has an idle
   loop (shine sweep, bob, pulse) so the screen never looks frozen, and all of it
   turns off with reduced motion.
6. **Sound follows the visuals' meaning.** Rarity colour and loot sound tier
   match. Pickup pitch climbs with the chain. Evolve accelerates. Effectiveness
   changes the hit pitch. Players learn the game by ear.
7. **Busy moments stay clean.** Cooldowns, 1/√n density, voice caps and filtered
   buses keep 300 hits a second from turning into noise. A compressor and a
   limiter glue everything together.
8. **Menus are a place, not a page.** A live scene behind the menus, camera
   presets per screen, the partner reacting when picked, and a vignette that
   keeps text readable.
9. **Respect for input.** The modal input lock, held-key memory, key hints that
   vanish on touch, hover removed on touch, a rebindable HUD with separate PC and
   touch layouts.

---

## 4. How we could do the same in Portion Control

Our base: the pixel "mad scientist console" (`src3d/ui3d.js`, our own 5x7 pixel
font, riveted panels, hazard headers, console keys) and a 64-sound bank
pre-rendered with OfflineAudioContext (`src3d/sfx3d.js`, already with pitch
jitter, pan, room reverb, limiter, a 26 / 14 voice cap and per-weapon gaps).
Their soft rounded look is NOT ours. We take the **rules**, not the style.

### UI and menus
- **Write down a token sheet and enforce it** (inferred to be the biggest win): about
  6 console hues, each with a dark "edge" partner (lab green, hazard yellow,
  warning red, plasma blue, goo purple, steel grey), one neutral ramp tinted
  toward our sky or lab colour (not pure black), a pixel-step radius set (0, 2,
  4 px corners), and one shadow recipe (a hard 2-4 px drop in the dark partner,
  in whole pixels). Every `ui-` / `cw-` class should take `--c` / `--cd` and
  derive the rest with `color-mix`. Add a suite check that no raw hex colour
  appears outside the token block.
- **Our "stripes":** pick one branded texture and put it on every coloured fill.
  The hazard diagonal already fits. A 2-pixel dither or a scanline would also
  work. Use it everywhere (buttons, headers, card tops, banners), as they do.
- **Console keys with a physical edge:** a hard bottom edge in the dark partner,
  pressed = move down 2 px and remove the edge, focus = lift 2-4 px plus a ring
  plus a blinking pixel cursor arrow above (our version of their triangle).
  Disabled = desaturated, no motion, and a deny buzz on tap.
- **Our pixel font as the "title" family, and only there.** Keep a crisp, heavy
  readable face for body lines (or the pixel font at 2x for short lines only).
  Use whole-number scales and set numbers in fixed-width cells (our tabular
  figures). Outline plus a 1-step hard drop, matching their stroke-behind-fill
  logo.
- **The menu as a place:** we already have Danny's Lab behind the menus. Add
  **camera presets per screen** (main / shop / lab / stage select) with an eased
  move between them, a **left-side darkening gradient** behind the button
  column, and a hero reaction when picked (a hop or the attack frame for
  about 0.9 s).
- **Entry and transition grammar:** buttons stagger in at 50 ms each with an
  overshoot (snapped to whole pixels for our look). Screen swap = old one out in
  160 ms, new one in from +10 px over 300 ms, overlapping. Honour reduced motion.
- **Modal input lock:** on level-up, chest and pause, ignore taps for 400-600 ms
  and ignore keys that were already held. This is cheap and prevents accidental
  picks. Add it to the suite.

### HUD
- Group the HUD into corner-anchored blocks, each with a CSS-variable scale and
  a transform-origin at its corner. Add a single **HUD size** setting (0.5-1.3)
  and one HUD opacity setting. Later: a simple editor (9 anchors, an 8 px grid,
  edge snapping) with separate touch and PC layouts (inferred: worth it on
  phones).
- Use **design resolution scaling** for small landscape phones (lay out at a
  480 px-tall virtual viewport and zoom), so one HUD layout works everywhere.
  This matches our 402x874 / 480x854 test sizes in portrait. Check that our
  portrait layout keeps the same corner rule.
- XP bar: a sliding sheen, plus a flash and a vertical bump on each gain, purple
  for big gains. Timer: a big fixed-width pill that turns red and pulses in the
  last minute. Item tiles: a rarity-coloured bottom edge.
- **Damage numbers:** a glyph atlas (our 5x7 digits) in one thin-instance set,
  pop from 1.7x to 1x in the first 12% of life, rise with exponential slowdown,
  fade over the last 30%, scale with camera distance, a hard cap that drops
  small numbers first, and 1.2k-style shortening. This fits PC3.Inst and Cull.

### Level-up and chests
- Cards: a rarity-coloured top band with our texture, a big pixel icon, a rarity
  pill and a NEW / UPGRADE pill, bullet markers in the rarity colour, and a shine
  sweep at rarity 2 and above. Entry stagger 50 ms with a white flash overlay.
  Chips of current weapons in their colours under the row.
- Our chest already has a charge, a roll and a reveal. Borrow the **tease beat**
  (when the result is rare, hold the roll a little longer over a rising
  arpeggio) and **confetti amount scaled by value**.

### Sound
- Keep our pre-rendered bank. It is the better choice for CPU on phones. But add
  their **mix rules**:
  1. **Per-sound cooldown map** for every high-rate sound, not only weapons: hit
     35 ms, gem / xp 35 ms, coin 50 ms, hurt 100 ms, explosion 60 ms, ui hover
     40 ms.
  2. **Density scaling:** keep a leaky counter per sound (drains about 3 per
     second) and play at gain/√n, so swarms get fuller, not louder.
  3. **Short sounds get overflow slots** past the voice cap (they are cheap and
     carry information).
  4. **Pentatonic pickup climb:** render the gem sound once and play it at
     `playbackRate = 2^(step/12)` over a pentatonic step list (0, 2, 4, 7, 9, 12,
     ...) that resets after a short pause. No new assets needed.
  5. **Rarity tiers in sound:** 5 reveal variants that match the 5 rarity colours
     (we have reveal and revealBig, so add 3 more).
  6. **The accelerating arpeggio** for evolutions and big charges.
  7. **Smooth ducks:** ramp down over 0.3 s, hold, recover over 0.8 s. Our
     current `duck()` drops instantly. Duck the music during hero abilities
     and evolutions.
  8. **A high-shelf and lowpass on the busiest buses** (enemy sounds, footsteps)
     so they sit under the music. A glue compressor (−14 dB, 4:1) before our
     limiter.
  9. **Click on every button and a deny buzz on every refused action.** Audit
     ui3d so each console key plays uiClick or uiDeny.
- Music: loop points per track (intro once, then loop), a **music director** that
  checks every 0.5 s (boss alive means the boss track) with a 0.6 s out / 0.8 s
  in crossfade, a different track per stage, and a menu track preloaded at boot.
  Mute fade on tab hide, and wake on every input. (We have no cries. The
  equivalent is a short **voice sting per boss and per snack rank**, synthesized
  in our bank, used as punctuation with shake and hit-stop.)
