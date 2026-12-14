# UI, menus, HUD and sound: Portion Control vs PokéBonk

Critique of build v0.99.64 (`play3d.html`) against PokéBonk 0.11.5 (the local offline build).
Rule for every proposal: **take their rules, keep our look.** We keep the pixel mad-scientist
console (DECISIONS F5, F7, F8). Nothing below copies their code, fonts, art or sounds.

## 0. The short version

Our *moments* already match theirs and sometimes beat them: the chest roll, the drop-in intro,
the boss WARNING card and the walk-in lab are rich, loud and well scored. Our *everyday*
surfaces fall behind: the menus swap instantly with no motion, the HUD is a strip of small
system-font labels, the level-up cards look like settings rows, the menus and results screen
are silent, and nothing protects a player from a mashed key or a stray tap. Underneath all of
that, we have no design tokens: **167 distinct hex colours** across the UI CSS and JS, where they
build every screen from about 7 hues.

The five changes Mark would notice most, in order: (1) the first screen fits and has music,
(2) no more accidental picks or one-tap run losses, (3) one clean sound per action plus sounds
on pause, map and results, (4) level-up cards as rarity "cartridges" that animate in, (5) a
token sheet plus a motion grammar so every menu feels like the same machine.

## 1. Evidence

Screenshots: `/tmp/claude-0/-home-user-SuperDude-Rescue-/6281a7b6-f7b9-5aac-8e97-ab7a949bf36c/scratchpad/pbcrit/shots/`

| Screen | Ours (1280x720) | Ours (402x874) | Theirs |
|---|---|---|---|
| Main menu | `ui_ours_menu_1280.png` | `ui_ours_menu_402.png` | `ui_pb_menu.png`, `ui_pb_menu_402.png` |
| Hero select | `ui_ours_hero_1280.png` | `ui_ours_hero_402.png` | `ui_pb_map.png` (their partner screen) |
| Stage select | `ui_ours_stage_1280.png` | `ui_ours_stage_402.png` | `ui_pb_mapsel.png` |
| Shop / lab | `ui_ours_shop_1280.png`, `ui_ours_lab_1280.png`, `ui_ours_lab_card_1280.png` | `ui_ours_shop_402.png`, `ui_ours_lab_card_402.png` | `ui_pb_shop.png`, `ui_pb_settings.png`, `ui_pb_sheet_menus.png` |
| HUD in a fight | `ui_ours_hud_boss_1280.png` | `ui_ours_hud_402.png` | `ui_pb_pause.png` (EN, clean HUD), `pb/run1_sheet.png` |
| Level-up | `ui_ours_levelup_1280.png` | `ui_ours_levelup_402.png` | `pb/run1_sheet.png`, `ui_pb_run2_cards_sheet.png` (20 level-ups) |
| Chest | `ui_ours_chest_idle/roll/reveal_1280.png` | `ui_ours_chest_reveal_402.png` | (study notes: their slot machine) |
| Pause / results | `ui_ours_pause_1280.png`, `ui_ours_results_1280.png` | `ui_ours_pause_402.png`, `ui_ours_results_402.png` | `ui_pb_pause.png` |
| Contact sheets | `ui_ours_sheet_1280.png` | `ui_ours_sheet_402.png` | `ui_pb_sheet_menus.png` |

Drivers (not in the repo): `.../pbcrit/uiwork/ours_ui.js` (captures every screen and logs every
sound each UI action plays), `pb_run.js`, `pb_ui3.js`, `logo.js`, and `.../pbcrit/count.js`
(the token counts). Their run under SwiftShader stalls in the first-run tutorial, so their chest
and results screens come from the study notes (`docs/pokebonk_study/ui_sound.md` 1.6), not new shots.

## 2. Scorecard

Gap: 0 = we match or beat them, 1 = small, 2 = clear, 3 = big.

| Aspect | Theirs | Ours | Gap |
|---|---|---|---|
| First impression (boot, logo, menu) | Live scene, floating logo, staggered tile entry, menu music from boot | Lab scene, glinting logo, bubbling beakers; **silent**; menu **overflows** at 1280x720 and 1920x1080 | 2 |
| Menu structure, navigation | Hub of tiles; every screen has the same header (Esc Back pill + title ribbon); key hints on primary buttons | 5-key column; BACK at the bottom; linear PLAY > HERO > STAGE; no key hints | 1 |
| Hero select | Big pixel sprite on a stage, tabs, stat radar, grid of 213 tiles, "I choose you! [Enter]" | Clean card + 3 tiles; lab hero hidden behind the panel; "SKINS: CLASSIC" does nothing | 2 |
| Stage select | Picture strip of every map, live preview, guardians, prepare panel | Text list with coloured borders; tiers as small text keys | 2 |
| Shop / lab | Tabbed shop, showcase cards | **Walk-in lab that builds up** (ours is unique and stronger); shop list is plain | 1 |
| HUD layout | Corner blocks: medal + XP ring, plate + pill timer, round minimap, slot rows | Top strip of 15 px text, 120 px HP bar, one mixed gear row | 2 |
| HUD at phone size | Landscape only (their portrait menu is broken: `ui_pb_menu_402.png`) | Portrait fits, but toasts run under the minimap and the boss bar runs under SLIDE | 2 |
| Level-up cards | Rarity band, pixel icon, NEW/UPGRADE pill, shine, stagger + flash, "N more", reroll/skip/banish | Settings-style rows, rarity only as an inline glow, no entry motion | 2 |
| Chest | Slot reels, two-alike tease, confetti by value | Charge, lid, roll, reveal, flash, rays, coins, fly-home | 0 |
| Pause | Build and items view | Camera tips and 5 keys; no sound; 36 x 32 px pause key | 2 |
| Results | Prize summary, staged | One static readout; silence; PLAY AGAIN reloads the page | 2 |
| Transitions, motion | 160 ms out / 300 ms in, 50 ms stagger, idle loops, reduced-motion | Menus swap instantly; moments are rich; no reduced-motion | 2 |
| Consistency (tokens) | ~7 hues + dark partners, 1 radius family, 1 shadow, 1 texture | 167 hex values, 46 box-shadows, 20 font sizes, no `:root` tokens | 3 |
| Typography | 2 self-hosted fonts, tabular numbers | Our 5x7 pixel font for titles (great); **Courier New** for everything else | 2 |
| Input safety | 400-600 ms modal lock, held keys ignored, armed confirm | No lock, key auto-repeat drives menus, one-tap REFUND ALL / START OVER | 3 |
| UI sound coverage | Click on every key, deny on every refusal | Most keys covered; stacked doubles; pause, map, results silent | 1 |
| Mix and spam control | Cooldowns, 1/√n, voice cap by device, compressor + limiter, filtered buses | Weapon gaps, pop 8/s, hit 50 ms, one cap, limiter only | 2 |
| Music per screen | Menu track, run tracks, boss track, crossfades, smooth ducks | Menu and results silent; Jungle borrows the city song; hard switches; instant ducks | 3 |
| Meaning in sound | Pentatonic gem climb, 5 loot tiers, accelerating evolve | Gem climbs in quarter tones; 2 reveal tiers for 4-5 rarities | 2 |

## 3. Critique per screen

### 3.1 First impression: boot, logo, main menu

**What works.** The boot card already says PORTION CONTROL (`play3d.html:508`), the logo has a
masked glint and bubbling beakers (`ui3d.js:147-184`), and the lab behind the menu is a real
place with the hero on his teleport pad. This is our version of their "menu is a place" rule
and it is good.

**What does not.**
- **The menu does not fit a laptop screen.** Measured with `logo.js`: at 1280x720 the
  readout (GOLD / LAB / RANK) ends at y = 794 and the page scrolls 92 px; at 1920x1080 it
  scrolls 99 px. In `ui_ours_menu_1280.png` HOW TO PLAY sits on the bottom edge and the readout
  is gone. The logo height budget (`ui3d.js:151`, 30% of the height) plus the 5-key panel do
  not fit once the UI zoom (`engine3d.js:187`, 1.2 at 720p, 1.8 at 1080p) is applied. Phones
  are fine (402x874: no scroll).
- **Silence.** No music plays on the menu: `front3d.js` never calls `startMusic`, and the score
  starts only on the drop-in landing (`run3d.js:2744`). PokéBonk preloads a menu track at boot
  and its settings even let you pick the menu song (`ui_pb_settings.png`). Mark said "I love the
  sound effects ... from the very first experience"; our first experience is a quiet room.
- **No entry choreography.** The panel and five keys appear at once. Their tiles rise in 50 ms
  apart on an overshoot, the trainer pill slides down, the season panel slides in at 250 ms.
- No hero reaction on the pad; the camera only orbits.

### 3.2 Menu structure and navigation

Ours is a strict linear path (PLAY > CHOOSE YOUR HERO > CHOOSE A STAGE > GO), which suits a
kids' game better than their 15-tile hub. Keep it. What to borrow is their **header grammar**:
every one of their screens starts with the same "[Esc] Back" pill top-left and a coloured title
plate (`ui_pb_sheet_menus.png`: Shop, Settings, Choose map, The League all identical). Ours puts
BACK at the bottom, sometimes as the gold primary key (SHOP, SETTINGS, HOW TO PLAY all make BACK
the main key, `front3d.js:275, 369, 387`), so the "main" colour means "leave" on half the
screens and "go" on the other half. Their primary buttons carry key hints ("I choose you!
[Enter]", "Start! [Enter]") that vanish on touch; ours have none.

Small bugs found on the way:
- `front3d.js:41` resets the saved stage to MAIN STREET unless it is park, suburbs, labs or
  under: **JUNGLE ISLAND is missing from that list**, so a Jungle pick is forgotten on reload.
- A hero tile tap rebuilds the whole page (`front3d.js:302`) and so plays `uiToggle` **and**
  `uiOpen` and drops focus.

### 3.3 Hero select (`ui_ours_hero_1280.png` vs `ui_pb_map.png`)

Theirs: the creature stands big on a lit podium inside a coloured hero plate, with tabs
(Summary, Moves, Stats), a stat radar and one huge red "I choose you! [Enter]". Ours: a tidy
console card (portrait, START / ABILITY / PASSIVE kits) and three tiles. The information is
right and simply worded. Gaps: the lab's live hero sprite is behind the panel the whole time
(`lab.setHero` is called, `front3d.js:302`, but you never see it), the portrait does not react
when picked, "SKINS: CLASSIC" is a dead row, and the three tiles are 58 px with only a yellow
border for "selected".

### 3.4 Stage select (`ui_ours_stage_1280.png` vs `ui_pb_mapsel.png`)

Theirs leads with pictures: a strip of map thumbnails, a big live preview, the guardians, and a
"Prepare run" panel with the difficulty list and the primary START. Ours is six text bars with
coloured borders; the open stage shows its line, records and three tier keys in 12 px text.
Locked tiers are 45% opacity grey on grey (`play3d.html:236`), hard to read. We already paint a
whole-map picture for the MAP window (`map3d.js` paintBase), so thumbnails are cheap for us.

### 3.5 Shop and lab

The walk-in lab (F15, F16) is ours alone and beats their shop for feel: a station is a
hologram until bought, then a BUILD MOMENT. Keep investing here. Issues:
- **REFUND ALL is one tap, no confirm**, the same size as BACK and right beside it
  (`front3d.js:276`, `ui_ours_shop_402.png`). Their destructive actions use an "armed" state:
  the key pulses and asks "Are you sure? Tap again" (seen in their run text).
- Lab card: "BUILD (150 GOLD)" wraps to two lines at 1280 and 402 (`ui_ours_lab_card_*.png`)
  and stays gold (the "go" colour) with 0 gold; tapping it plays `uiClick` and then `uiDeny`.
- Shop rows: price in grey 14 px, pips 12 x 5 px. Fine on desktop, tiny on a phone.

### 3.6 In-run HUD (`ui_ours_hud_402.png`, `ui_ours_hud_boss_1280.png` vs `ui_pb_pause.png`)

Their HUD is four anchored blocks (top-left medal with portrait and XP ring, top-centre plate
with a 30 px pill timer, top-right round minimap, bottom rows for moves and items), all white
plates that read over any ground. Ours (`hud3d.js:21-42`, `play3d.html:17-41`):
- **Everything is small system text with a drop shadow**, directly on the 3D scene: LV and
  gold at 15 px, KO at 12 px, HP numbers at 10 px, the timer at 20 px. Over bright Main Street
  daylight the HP numbers are hard to read.
- **Overlaps at 402x874:** the toast line ("ROLLING MEATBALLS! HOP O...") runs under the 112 px
  minimap (`.h-toasts` top 22% vs `.m-mini` top 96 px, `play3d.html:47, 249`); the boss name
  runs under the SLIDE button (`.h-boss` bottom 18 px vs `.h-slide` bottom 40 px,
  `play3d.html:42, 158`).
- HP is a 120 x 12 px red bar with no low-health pulse; XP is a 9 px bar with no flash or bump
  on gain; the timer has no "last minute" state (only overtime purple).
- Gear is one wrapping row of 26 px tiles mixing weapons, passives and items
  (`hud3d.js:274-288`); items get a rarity border (good, that is their rule) but weapons have no
  cooldown curtain.
- Pause and CAM keys are 36 x 32 px and 32 px tall (`play3d.html:151-154`), under the 44 px
  touch minimum, and sit right above the minimap.
- Damage numbers already follow their pop rule (1.7x settling in 0.12 s, `hud3d.js:110`): keep.
- No HUD size or opacity setting.

### 3.7 Level-up (`ui_ours_levelup_*.png` vs `ui_pb_run2_cards_sheet.png`)

Ours is a console panel with "LEVEL 2!" in cyan pixel letters and three full-width rows: a
74 px icon well, name, tag, one-line description, a BONUS line, and a key badge. The words are
right (F9). What is missing is everything that makes a card feel like loot:
- Rarity shows only as an inline glow (`hud3d.js:445`) and a coloured word. Theirs gives each
  card a 110 px band filled with the rarity colour, striped, with the icon on it, a rarity pill
  and a NEW / UPGRADE pill, and a moving shine from rare upward.
- **No entry motion at all**: the panel and cards appear in one frame. Theirs rise 50 ms apart
  with a white flash (you can see the washed-out frames in their sheet).
- No "2 more level-ups" line; pending level-ups reopen back to back (`run3d.js:394`), each with
  its own fanfare.
- No current-gear chips under the cards.
- Common cards have no rarity word at all, so a player cannot learn the ramp.

### 3.8 Chest (`ui_ours_chest_*`)

This is our best screen and matches F8: drop-in, rattle, charge, lid, coin fountain, rise,
roll with slowing ticks and a riser, darken and zoom, reveal with flash, rays, ring and
confetti, then the prize flies into the gear bar. Two gaps only: the **tease beat** (when the
result is rare, hold the last ticks longer over a rising arpeggio) and **sound tiers**: items
have 4 rarities (`items3d.js:11-16`) and cards 5 (`tuning.js:375-381`), but the reveal has 2
sounds (`hud3d.js:232`: `reveal` or `revealBig`). A COMMON and an EPIC reveal sound the same.

### 3.9 Pause and results

- **Pause** (`main3d.js:70-84`): camera tips and five keys. No sound on open or close (logged:
  "pause => (none)"). START OVER and MAIN MENU each throw the run away in one tap
  (`location.reload()`), no confirm. Theirs uses pause as the build screen ("In the pause menu
  you can see what each one does", `ui_pb_pause.png`).
- **Results** (`hud3d.js:470-488`): one static readout. Losing plays no sting and the music
  stops (`run3d.js:2848` sets 'gameover', which the rock score maps to 'off',
  `sound3d.js:131`). No count-up, no "NEW BEST" moment, no gold flying to the wallet. PLAY
  AGAIN reloads the page (`hud3d.js:485`): a full reload and boot card between runs.

### 3.10 Transitions and motion

Two different games: the moments (intro, chest, boss card, lab build) use slams, overshoots and
flashes; the menus have none. `F.page` (`front3d.js:135-152`) empties the root and builds the
next page in the same frame. Counted in `play3d.html`: 8 different easing curves and 35
different durations, but no shared ones, and no `prefers-reduced-motion` rule anywhere. The one
grammar rule we do follow well is the physical key: `.f-btn:active` drops 4 px and loses its
edge (`play3d.html:371`). There is no `@media (hover: none)` guard, so on phones a tapped key
can keep its hover glow.

### 3.11 Consistency: what we actually use

Measured by `count.js` over the `<style>` block of `play3d.html` plus the UI JS (`ui3d`,
`hud3d`, `front3d`, `map3d`, `lab3d`):

| Token | Ours | Theirs |
|---|---|---|
| Distinct hex colours (CSS) | 77 (383 uses) | ~7 hues + dark partners + 1 neutral ramp |
| Distinct rgba() values (CSS) | 60 | derived with color-mix |
| Distinct 6-digit hex, CSS + UI JS | 167 | |
| Font sizes | 20 (10 to 84 px plus 2 clamps) | ~14 on a scale |
| Box-shadow declarations | 46 distinct out of 55 | 1 recipe (hard edge + soft ambient) |
| Text-shadows | 17 | 2 |
| Easing curves / durations | 8 / 35 | 3 / ~8 |
| Radii | 2 (0, 50%) | 1 family |
| Border widths | 9 | |
| `:root` tokens, `var()` uses | none, 22 | everything |

Two "ink blacks" are used side by side (`#000` 63 times, `#0b0d18` 37 times). Two neutral
families clash: the older HUD and front-end pieces use violet greys (`#191627`, `#2c2840`,
`#45356e`), the console uses steel blues (`#252b40`, `#2c3350`, `#20253a`). The radius story is
already right for a pixel look (square everything, round only the touch stick and HOP).

### 3.12 Typography

Our 5x7 pixel font (`ui3d.js:20-39`) is our strongest brand asset and works the way their logo
rule says (outline behind fill, hard extrude, whole-number scale). But only titles use it.
Everything else, including every button label, card name, HUD number and description, is
`"Courier New", Courier, monospace` at bold or 900 (`play3d.html:11`). Courier has no real 900,
and Android has no Courier New, so phones get whatever monospace the device has. The console
look is pixel; the text a kid reads most is a typewriter.

### 3.13 Input handling

Measured with `ours_ui.js`:
- **No modal input lock.** Opening a level-up and pressing 1 in the same frame picked a card:
  `{"before":"cards","afterImmediateKey":"play"}`. A tap is picked on the first click
  (`hud3d.js:446`). On phones, the thumb is already busy on the stick or the camera when the
  cards appear.
- **Key auto-repeat drives the menus.** `engine3d.js:18` passes every keydown, repeats
  included, to `F.key` (`front3d.js:159-164`). Holding Enter for three repeats went
  main > heroes > stages > **GO** (the log shows the teleport's `chestCharge` firing).
- One-tap destructive keys: REFUND ALL, START OVER, MAIN MENU.

### 3.14 Sound: every UI trigger, measured

What each action played (sound log from `ours_ui.js`; "A:" is a PC.audio call routed to the bank):

| Action | Plays | Verdict |
|---|---|---|
| Boot to main menu | nothing (no music) | gap |
| Any menu key that opens a page | `uiClick` + `uiOpen`, same frame | stacked |
| Hero tile | `uiToggle` + `uiOpen` (page rebuild) | stacked |
| Lab BUILD with no gold | `uiClick` + `uiDeny` | stacked; should be deny only |
| Shop row, can't afford / can afford | `uiDeny` / `uiBuy` | good |
| REFUND ALL | `uiClick` | needs its own sound + confirm |
| Settings toggles | `uiClick` (not `uiToggle`); sliders silent | small |
| Locked tier | `uiDeny` | good |
| GO | `chestCharge` + `uiOpen` | ok |
| Level-up opens | `levelup` + `uiOpen` | stacked |
| Card pick | `uiClick` + `cardSelect` | stacked; rarity-blind |
| Chest | `chestShake` x2, `chestCharge`, `chestOpen`, `chestRiser`, 20x `rollTick`, `reveal` | great; 2 tiers only |
| TAKE IT | `uiClick` + `uiBuy` (fly-home) | ok |
| Toasts | `notify` / `alert`, 600 ms apart (`hud3d.js:328`) | good |
| Pause open / close, MAP open / close | nothing | gap |
| Results (loss) | nothing; music off | gap |

**Mix rules** (`sfx3d.js`): one voice cap of 26 (14 for "low" sounds) on every device
(`:806`); a limiter at -9 dB 10:1 (`:741`) with no glue compressor; pitch jitter ±3% (`:810`);
per-weapon gaps (`:591, :863`); pops capped at 8 a second (`:853`); hits 50 ms (`:889`); boss
shots 70 ms (`:881`). **No cooldown** on coins, gems (`:857` path), snack attack sounds
(`run3d.js:3903-3908`, 46 of them in 9 s in our log) or UI clicks, and **no density scaling**
(repeats stay full volume until the cap cuts them). The gem streak climbs by
`2^(streak/24)` (`sfx3d.js:898`), quarter-tone steps up to one octave: it smears rather than
plays a tune. `duck()` drops the music to 55% in one step and ramps back (`:821-826`), and
only reveals and chest bursts call it (`:828`).

**Music** (`sound3d.js`): a good procedural rock score with intensity (U1), per-stage songs and
a boss song. But: no menu song, results and game over are mapped to silence (`:131`), JUNGLE
ISLAND falls through to the city song (`:131` has no jungle branch), and a song change is a
hard cut (`:133-138`, step reset, no crossfade).

## 4. Ranked proposals

Impact is what Mark would notice in a 10-minute play. Cost: S = under a day, M = 1 to 3 days,
L = more. Each one gets a suite test, as CLAUDE.md asks.

| # | Proposal | Impact | Cost | Files |
|---|---|---|---|---|
| 1 | First screen fits + menu music + boot sting | High | S/M | ui3d, front3d, sound3d, play3d.html |
| 2 | Input safety: modal lock, no key repeat, armed confirms | High | S | engine3d, front3d, hud3d, main3d |
| 3 | One sound per action, and sound on every silent screen | High | S | front3d, hud3d, run3d, main3d, map3d |
| 4 | Level-up cards as rarity cartridges + rarity sounds | High | M | hud3d, play3d.html, sfx3d |
| 5 | Token sheet in `:root` + one key recipe | High (long-term) | M | play3d.html, ui3d, hud3d, front3d |
| 6 | Menu motion grammar (page swap, stagger, panel power-on) | Med-High | M | front3d, hud3d, play3d.html |
| 7 | HUD rebuild into corner blocks + phone fixes | High | M/L | hud3d, play3d.html, map3d |
| 8 | Music director: crossfades, smooth ducks, jungle, results stings | Med-High | M | sound3d, sfx3d, run3d |
| 9 | Mix rules: cooldown table, 1/√n, device cap, glue, gem scale | Medium | S/M | sfx3d, run3d |
| 10 | Pixel lettering on every key and HUD number | Medium | M | ui3d, play3d.html, hud3d, front3d |
| 11 | Lab camera presets per screen + hero reacts | Medium | M | lab3d, front3d |
| 12 | Results as a staged report; PLAY AGAIN without reload | Medium | M | hud3d, run3d, main3d |
| 13 | Stage thumbnails + header grammar + key hints | Medium | M | front3d, map3d |
| 14 | Chest tease beat + reveal tiers | Low-Med | S | hud3d, sfx3d |

### 1. First screen fits, and it has music (S/M)

- Budget the main page by the zoomed viewport: logo plus panel plus readout must fit
  `innerHeight / uiZ`; drop the logo a scale step (whole numbers only) until it does, and in
  landscape let the docked column use the full height. Suite: at 1280x720, 1920x1080, 402x874
  and 480x854 the main menu has no scroll and the readout is visible.
- Add a **LAB theme** to the rock score (calm, bleepy, intensity 0) that starts on the first
  tap anywhere on the menu (audio unlock on the first pointerdown, not only on GO), and a short
  **boot sting** when the logo lands. Fade it out as the drop-in starts.
- Keys rise in 50 ms apart on first open (see 6).

*Mark sees* the whole menu on his laptop; *hears* the lab hum and a console power-up sting the
moment he touches the game.

### 2. Input safety (S)

- `engine3d.js` keydown: ignore `e.repeat` for menu, card and pause actions (movement keeps
  reading the held state as today).
- A **modal lock**: when level-up, shrine, chest or pause opens, ignore picks for 450 ms, and
  ignore any key that was already down when it opened until it is released. Their 150 ms short
  lock when one modal replaces another covers back-to-back level-ups. Show the lock: the cards'
  key badges light up when picking is allowed.
- **Armed confirm** (our version of their pulse): REFUND ALL, START OVER and MAIN MENU in pause
  turn red, blink their LED and read "TAP AGAIN TO REFUND" for 2 s; a second tap does it.
- Suite: open level-up and press 1 at once: still 'cards'; hold Enter on the main menu: still
  on 'main' after repeats.

*Mark notices* nothing, which is the point: no more surprise picks while dodging, no lost run
from a stray tap.

### 3. One sound per action, and no silent screens (S)

- `F.page` plays `uiOpen` only when the screen name changes; the key that caused it plays its
  own sound, so a page change is click then (60 ms later) open, not both on one frame.
  Re-rendering the same page (hero tiles, tiers) plays only the toggle.
- Refusal = `uiDeny` alone (lab BUILD with no gold today plays click + deny).
- Settings toggles use `uiToggle`; sliders play a sample of the bus they set on release (a
  `uiHover` for SOUNDS, a note for MUSIC).
- Level-up: `levelup` alone on open (drop the extra `uiOpen`); pick plays one rarity-tiered
  confirm (see 4), not `uiClick` + `cardSelect`.
- New sounds in the bank: `uiPause` (a console powering down a notch) and its reverse for
  resume, `mapOpen` / `mapClose` (a radar sweep), `uiArm` for the armed state, `defeat` (a
  sad-but-cute descending sting for LUNCH IS OVER), `newBest`.
- Suite: walk every console key and assert exactly one UI sound per press.

*Mark hears* a crisp single click on every key, a buzz on every "no", and a sound for pause,
map and results, the three places that are silent today.

### 4. Level-up cards as rarity cartridges (M)

Keep our square console look, borrow their card anatomy:
- Each card gets a **rarity band** on its left (landscape: top) filled with the rarity colour
  and our **hazard-stripe texture** at low contrast, the pixel icon sitting on it, a **rarity
  plate** (COMMON shown too, so kids learn the ramp) and a **NEW / LV UP / EVOLVES** plate.
- Rare and up: a stepped shine sweeps the band (a 2-step pixel band, not a smooth gradient).
- Entry: cards drop in 50 ms apart from +24 px, snapped to whole pixels, each with a white
  flash frame; the key badge lights up when the lock (2) ends.
- A line under the title: "2 MORE LEVEL-UPS!" and a row of your current gear chips.
- Sound: five pick confirms matching the five colours (a tick, a two-note, a three-note with
  sparkle, an arpeggio with a held chord, a big chord with a sparkle cascade), rendered once
  in the bank like the rest. Same five reused by the chest (14).

*Mark sees* the rarity before he reads, and *hears* an EPIC pick sound bigger than a COMMON one.

### 5. A token sheet (M)

- A `:root` block in `play3d.html`: about 6 console hues, each with a dark edge partner (gold
  `#f2c33c`, cyan `#35d0ff`, lime `#a8e04a`, red `#ff6b6b`, purple `#b45ce8`, pink `#ff9ecb`,
  which already appear most often), **one** steel neutral ramp of about 6 steps (retire the
  violet greys), **one** ink (`#0b0d18`; retire `#000`), the 5 rarity colours as `--r0..--r4`
  (shared by cards, items, chests and sounds), one hard-edge shadow, one glow, a type scale of
  about 7 sizes, 3 easings and 4 durations.
- Every `ui-`, `f-`, `h-`, `cw-` class takes `--c` / `--cd`; variants come from `color-mix`.
- Suite check: no raw hex in the CSS outside the token block (allow a short list for art).

*Mark sees* the HUD, menus and cards finally look like one console instead of two eras.

### 6. Menu motion grammar (M)

- Page swap: the old panel "powers down" (a 2-frame scanline squash, 120 ms), the new one
  powers on (a CRT line that opens to full height, 240 ms, stepped easing so it stays pixel),
  with the keys staggering in 50 ms apart.
- Overlay panels (level-up, pause, results) use the same power-on.
- Idle life on every screen: the primary key's LED already blinks; add a slow 1-px bob to the
  selected hero tile and a scanline drift on readouts.
- `@media (prefers-reduced-motion)` turns it all into fades; `@media (hover: none)` removes
  hover glows on touch.

*Mark sees* menus that feel like one machine switching screens.

### 7. HUD rebuild (M/L)

- **Top-left medal:** the hero's HD portrait in a square console frame with the XP bar as a
  frame that fills around it (our pixel version of their XP ring) and a level plate under it;
  HP as a chunky segmented bar beside it with the number in pixel digits; red pulse under 30%.
- **Top-centre:** a timer plate in pixel digits (whole-number scale) with STAGE pips; it turns
  red and blinks in the last 60 s; a slim XP bar under it that flashes and bumps on each gain.
- **Top-right:** the minimap plus gold and KO under it; pause and CAM keys at 44 px.
- **Bottom:** weapons row with a dark cooldown curtain, passives and items row with rarity
  edges.
- **Toasts** move under the top-centre plate, full width minus the minimap column; the **boss
  bar** moves to the top under the timer (their placement) so it never meets HOP / SLIDE.
- Each block anchored to its corner with `scale: var(--hs)`; a HUD SIZE setting (0.8 to 1.3)
  in SETTINGS.
- Suite: at 402x874 and 480x854 no HUD block overlaps another or a touch key.

*Mark sees* a HUD he can read in daylight on his phone, with the boss bar and warnings in
clear spots.

### 8. Music director (M)

- One function decides the song every 0.5 s: menu = lab theme, run = stage song, boss alive =
  boss song, results = a short win or lose loop. Song changes **crossfade** (old out over 0.6 s,
  new in over 0.8 s, on two gain nodes) instead of a hard cut.
- Give JUNGLE ISLAND its own song (a marimba-and-drums take in the same engine).
- **Smooth ducks:** ramp down over 0.3 s, hold, recover over 0.8 s; duck for level-up, boss
  arrival, evolution and the hero ability.
- Mute fade when the tab hides (we suspend today; add a 150 ms fade first).

*Mark hears* the music never stop between screens, a jungle sound on the jungle, and big moments
that breathe.

### 9. Mix rules (S/M)

- A cooldown table for every busy name (coin 50 ms, gem 35 ms, eaim / eshot / ewarn 60 ms
  each, uiHover 40 ms, hurt 100 ms, boom 60 ms).
- **Density scaling:** a leaky counter per name (drains 3 a second), play at `gain / sqrt(n)`,
  so swarms sound fuller, not louder.
- Voice cap by device (lower on touch) with 12 spare slots for sounds under 0.25 s.
- A glue compressor (about -14 dB, 4:1) before the limiter; a high shelf cut on snack attack
  and footstep sounds so they sit under the music.
- **Gem climb on a pentatonic scale** (0, 2, 4, 7, 9, 12 semitones ... up to two octaves),
  resetting after 0.45 s, instead of quarter tones.

*Mark hears* a 300-snack fight that stays clear, and a pickup chain that plays a little tune.

### 10. Pixel lettering on every key and HUD number (M)

Use our 5x7 font for every button label, card name, tag, HUD number and readout value
(short strings, whole-number scales, cached canvases like `UI.text`). For long descriptions,
add a lowercase set and a taller 5x9 body cut of the same hand-made font, or pick one readable
body family and set it on purpose (no more Courier fallback roulette). Numbers in fixed-width
cells so timers never jitter.

*Mark sees* the console's own lettering everywhere, not a typewriter.

### 11. The lab as a set with camera marks (M)

Camera presets per screen in `lab3d.js`: main (wide, docked aside), hero select (close on the
teleport pad, panel docked to one side so the hero is visible), stage select (turned to a big
lab screen that shows the chosen map), shop (the station row). Eased moves between them. When a
hero is picked, the lab sprite does a hop plus its attack frame (their "cheer"). Drop the dead
SKINS row until skins exist.

*Mark sees* the menus as moves through Danny's lab, and his hero reacting when chosen.

### 12. Results as a staged mission report (M)

Lines type in one by one with a tick each, numbers count up, a NEW BEST plate slams in with
`newBest`, the gold flies to a wallet readout, a win or lose sting plays, and the results music
loops. PLAY AGAIN restarts the run in place (no page reload); the boot card stays for real boots.

*Mark sees and hears* the run end like a reward, not a form, and gets back into play faster.

### 13. Stage pictures, header grammar, key hints (M)

- Stage select: a thumbnail per stage painted from its map (the MAP window already paints one),
  the king's portrait, and tier keys at full size.
- Every console page: BACK as a small key top-left with an `[ESC]` badge, the title plate,
  and the primary key bottom-right with `[ENTER]`; badges hidden on touch.
- Fix `front3d.js:41` so JUNGLE ISLAND is remembered.

### 14. Chest tease and reveal tiers (S)

When the prize is EPIC or LEGENDARY, the last three ticks slow further over a rising arpeggio,
then the reveal. Reuse the five rarity sounds from (4) so the chest and the cards speak the
same language.

## 5. What not to take

Their white paper look, rounded fonts, skewed tiles, pill shapes, stripes on white, the hub of
15 tiles, seasonal events and leaderboards. Our console stays square, dark steel, riveted and
pixel; our path stays linear and kid-simple. Their portrait phone layout is broken
(`ui_pb_menu_402.png`); ours already works in portrait, so keep the portrait-first HUD and only
take their corner-anchoring and size-setting rules.

## 6. Suggested order

2 and 3 first (cheap, they remove real annoyances), then 1, then 5 (the tokens make 4, 6, 7 and
10 cheaper), then 4 and 6 together, 7, 8 and 9 together, and 10 to 14 as polish. This is the
T6 phase of `docs/PB_MASTER_TEMPLATE.md` split into ship-sized pieces.
