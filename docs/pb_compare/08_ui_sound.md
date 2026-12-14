# UI, menus, HUD, fonts, motion, sound and music: PokéBonk vs Portion Control
Scope: every presentation layer from boot to results, plus all sound and music. Read: their `css_main.css` / `css_menus.css` (tokens, keys, cards, HUD, menu), `dom.js` (the whole audio engine L100-1030), `main.js` (transitions L47684, menu scene L47826-47990, modal lock L41199 + L43704, level-up L43800-44005, pause L45480-45830, music director L33562 + L36290, boot audio L48085-48175), `hudlayout.js`, `sprites.js` (UI scale), `moves.js` (sound atoms L16555, recipes L10055), `enemies.js` (damage numbers L4436-4545). Ours: `ui3d.js`, `hud3d.js`, `front3d.js`, `lab3d.js`, `main3d.js`, `engine3d.js`, `play3d.html`, `sfx3d.js`, `sound3d.js`, `src/systems/audio.js`, `run3d.js` call sites; build v0.99.64 (same build the critique measured, so its live numbers still hold).
Confidence: high on both codebases (read directly). Corrections to earlier notes are flagged "(corr.)": PB's "about 7 hues" is the core palette, not the stylesheet (css_main alone has 995 distinct hex, 41 font sizes, 25 radii); our `duck()` is called by 8 sounds, not only reveals; our bank is 101 recipes, not 64; our SOUNDS slider does tick while dragging.

## Sub-areas
1. UI architecture: DOM over canvas, layers, pointer rules, theming, scaling hooks.
2. Design tokens and visual language: palette, partners, neutrals, rarity ramp, radii, shadows, stripes, skew, gradients, counts.
3. Typography: families, weights, numbers, logo, in-world text.
4. Buttons, keys and focus: edge, hover, press, disabled, armed, variants, focus cursor, header grammar.
5. Motion grammar: screen swaps, overshoot, stagger, idle loops, reduced motion, flashes.
6. Main menu: live scene, camera presets, cheer, vignette, layout, tiles, entry, profile pill.
7. Other screens: hero select, stage select, shop / lab, settings, pause, results, loading, credits.
8. In-run HUD block by block: medal, XP, timer, pips, minimap, slots, items, HP, toasts, banners, boss bar, streak, damage numbers.
9. HUD scaling, safe areas, phone layout, HUD editor.
10. Level-up, chest / reward, boss intro, evolution screens.
11. Input safety: modal lock, held keys, repeats, key hints, gamepad, pause triggers.
12. Sound engine and mix: synthesis vs bank, atoms, buses, compressor, limiter, shelves, volumes.
13. Spam control: cooldowns, 1/√n, jitter, voice caps, overflow.
14. Meaning in sound: pentatonic climb, streak semitones, loot tiers, evolve arpeggio, effectiveness pitch, stings, cries.
15. UI sound coverage: click / deny everywhere, one sound per action, silent screens.
16. Music: tracks, loop points, director, boss track, crossfades, ducking, menu music, per-stage, results.
17. Audio robustness: wake on input, tab hide, watchdog, device change, iOS session.

## UIX.1 UI architecture
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| UIX-1.01 | All UI is DOM over one WebGL canvas; `#ui` has pointer-events none, its children auto; `#hud` takes no input | | css_main.css:504-528, 924-932 | `#hud` over `#c3d`, pointer-events none, only buttons and overlay take input | play3d.html:12-16 | MATCH | 0 | keep |
| UIX-1.02 | World-space text only for damage numbers and name tags, one instanced mesh | | enemies.js:4451-4495 | Damage numbers are DOM divs re-projected every frame | hud3d.js:61-70, 102-124 | PARTIAL | 2 | glyph atlas in PC3.Inst, T3 |
| UIX-1.03 | One stylesheet design system driven by custom properties (colour, radius, shadow, fonts) | | css_main.css:1-35, 437-461 | One `<style>` block, no `:root` tokens, 22 `var()` uses | play3d.html:7-504 | PARTIAL | 2 | `:root` token sheet, T6 |
| UIX-1.04 | Light "paper" theme default; dark theme swaps the same token names (128 `--k-*` twin tokens); auto from OS | | css_main.css:1-60, 176-207; main.js:914-943 | One dark steel console look | play3d.html:281-301 | DIFFERENT (F5) | 0 | keep |
| UIX-1.05 | `color-scheme: only light` + `theme-color` meta so phones never auto-invert | | main.js:929; css_main.css:440 | No color-scheme or theme-color meta | play3d.html:3-6 | MISSING | 1 | add `color-scheme: dark` + theme-color, T6 |
| UIX-1.06 | `html.has-modal` set by a MutationObserver; HUD banners pause while a modal is open | | main.js:47670-47681; css_main.css:1817 | Banners and toasts keep timing out behind level-up and chest windows | hud3d.js:324-334, 384-388 | MISSING | 1 | pause banner timers under overlays, T6 |
| UIX-1.07 | `#hud.cinematic` hides every HUD block except the cinematic layer during evolutions / boss intros | | css_main.css:3741 | `#hud.intro` hides the HUD only for the drop-in; evolveMoment keeps it | play3d.html:60-61; run3d.js:1715-1726 | PARTIAL | 1 | reuse `.intro` for big moments, T6 |
| UIX-1.08 | Localised: ~9 languages, per-language font stacks | | css_main.css:466-490 | English only | front3d.js (all strings) | MISSING | 0 | not planned; keep |
| UIX-1.09 | Global UI scale setting 0.6-1.3 saved (`pokebonk.uiscale`), separate from HUD scale | | sprites.js:1312-1330 | Automatic `uiZ = min(W/520, H/600)`, never below 1, no user setting | engine3d.js:185-188 | PARTIAL | 1 | UI SIZE setting, T6 |

## UIX.2 Design tokens and visual language
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| UIX-2.01 | Core palette: red, orange, yellow, blue, green, purple, each (bar orange) with a darker `-d` partner for edges | ★ | css_main.css:440-452 | 7 lettering FACES (gold, cyan, lime, white, pink, red, purple) each with a dark extrude partner, in JS only; CSS has no tokens | ui3d.js:53-61 | PARTIAL | 2 | lift FACES into `:root`, T6 |
| UIX-2.02 | Components recoloured by one local var (`--c/--cd/--tc/--rc/--bc`); shades via `color-mix` (187 in css_main, 749 overall) | ★ | css_main.css:544-560, 612-650 | Only `--tc` (tiers), `--rc` (chest), `--hc` (hero card); hover and edge shades hand-picked per class | play3d.html:95, 234, 428 | PARTIAL | 2 | `--c/--cd` on every key, card, plate, T6 |
| UIX-2.03 | Neutrals tinted violet (ink #2a2440, ink-2, muted, paper-2/3, line); shadows in #1a1246 alpha, never pure black | | css_main.css:1-22 | Two neutral families clash (violet #191627/#2c2840 HUD vs steel #252b40/#2c3350 console); two inks (#000 x63, #0b0d18 x37) | play3d.html:18-41, 281-288 | PARTIAL | 2 | one steel ramp + one ink, T6 |
| UIX-2.04 | Rarity ramp `--r0..--r4` grey / green / blue / purple / gold, shared by cards, item slots, tooltips and loot sounds | ★ | css_main.css:455-459; dom.js:653 | Same 5-colour ramp for cards; items use 4 (no uncommon); sounds only 2 tiers | tuning.js:375-381; items3d.js:11-16 | PARTIAL | 1 | one shared `--r0..--r4`, T6 |
| UIX-2.05 | Radius family: pills 999, panels 22, tiles 18, small 16/14/12 (25 values in use) | | css_main.css:455 | Square everything; round only the stick, knob and HOP (2 radii) | play3d.html:156, 166 | DIFFERENT (F5) | 0 | keep |
| UIX-2.06 | One depth recipe: hard edge `0 3-6px 0` in the dark partner + soft violet ambient (`--shadow`, `--shadow-sm`) | | css_main.css:21-22, 553 | 46 distinct box-shadows; the key edge `0 4px 0 #0b0d18` recurs but is not a token | play3d.html:367, 382 | PARTIAL | 2 | one edge + one glow token, T6 |
| UIX-2.07 | Stripe texture `--stripes` (white 14%, 10 px in 20, -45°) on every coloured fill: 105 uses in css_main, 203 overall | | css_main.css:460, 556-561 | Hazard stripes on panel headers, intro band and boss card only | play3d.html:289, 422, 475 | PARTIAL | 1 | hazard dither on keys, card bands, banners, T6 |
| UIX-2.08 | Skew as motion language: tiles -6°, titles / plates / banners -8°, children counter-skewed | | css_main.css:3238, 31257-31258 | Skew only on intro tag/band and boss tag; console stays square | play3d.html:72-76, 479 | DIFFERENT (F5) | 0 | keep |
| UIX-2.09 | Short vertical gradients: 82% white top, base by 60%, dark partner at 100% | | css_main.css:552 | Two-stop vertical gradients on keys, panels, tiles | play3d.html:285, 366, 396 | MATCH | 0 | keep |
| UIX-2.10 | Pixel-art icons (48-64 px, pixelated) in tinted rounded squares | | css_main.css:31321-31330 | Pixel icons in scanline "screen" wells | play3d.html:385-386, 403 | MATCH | 0 | keep |
| UIX-2.11 | (corr.) Discipline is in routing, not raw counts: css_main has 995 distinct hex, but ~400 uses of 11 palette vars carry every key, tile and card | | css_main.css (counted) | 77 hex in CSS, 167 with UI JS, 20 font sizes, 0 tokens: fewer colours, but nothing routed | play3d.html (count.js) | PARTIAL | 2 | suite check: no raw hex outside tokens, T6 |

## UIX.3 Typography
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| UIX-3.01 | Two self-hosted rounded families: M PLUS Rounded 1c (titles, buttons, HUD) + Nunito (body); woff2, swap, unicode subsets | ★ | css_fonts.css; css_main.css:453-454, 505-512 | Hand-made 5x7 pixel font for titles; every key, card, HUD number and body line is "Courier New" (absent on Android) | ui3d.js:20-39; play3d.html:11 | PARTIAL | 2 | readable body face + pixel cut for keys, T6 |
| UIX-3.02 | Very heavy weights: 900 x549, 800 x203, 700 x97; body default 700 | | css_main.css:497 | 900 x33, bold x25; Courier has no true 900 | play3d.html (count.js) | PARTIAL | 1 | follows 3.01, T6 |
| UIX-3.03 | `tabular-nums` globally so timers and counters never jitter | | css_main.css:495 | Courier is monospace; pixel digits all 5 wide | play3d.html:11; ui3d.js:46-47 | MATCH | 0 | keep fixed cells in a new face |
| UIX-3.04 | Fixed-px type scale (mostly 11-18 px); `clamp()` only for logo and banners | | css_main.css (41 sizes) | 20 sizes, 10-84 px + 2 clamps; HUD labels 10-15 px | play3d.html:21-33 | PARTIAL | 1 | ~7-step scale, bigger HUD numbers, T6 |
| UIX-3.05 | Logo: 4 px stroke behind fill, 7 px solid drop, -3° tilt, 3.4 s float, glint sweep, twinkles | ★ | css_main.css (logo); study 1.2 | Pixel logo: outline behind, 3 px extrude, gradient face, masked glint 3.4 s, 2.6 s bob, bubbling beakers | ui3d.js:147-184; play3d.html:266-277 | MATCH | 0 | keep |
| UIX-3.06 | In-world popup words (22 px / 900, white stroke, 0.9 s rise) | | css_main.css:2502-2511 | Float text goes to the toast line, not the world | run3d.js:410 | PARTIAL | 1 | world popups in pixel font, T3 |
| UIX-3.07 | Damage glyphs: canvas atlas of 64 px cells, 900 rounded, white fill, 12 px dark outline, round joins, tinted per number | | enemies.js:4455-4460 | DOM text, Courier 900 at 17 / 26 px, 4-way 2 px black text-shadow | play3d.html:55-57 | PARTIAL | 2 | 5x7 digit atlas, T3 |

## UIX.4 Buttons, keys and focus
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| UIX-4.01 | Physical key: hard `0 4px 0` edge (dark partner mixed with black) + soft shadow | ★ | css_main.css:553 | Console key: `0 4px 0 #0b0d18` edge + top / bottom bevel | play3d.html:365-367 | MATCH | 0 | keep |
| UIX-4.02 | Hover: lift 2 px, brightness 1.06, 100 ms transitions | | css_main.css:562, 576-579 | Hover brightens gradient, cyan glow, LED lights; no lift | play3d.html:369-370 | PARTIAL | 1 | 2 px lift, T6 |
| UIX-4.03 | Press: down 2 px, edge shrinks to 1 px | | css_main.css:581-584 | Down 4 px, edge removed, bevel inverted | play3d.html:371, 377 | MATCH | 0 | keep |
| UIX-4.04 | Disabled: 85% grayscale, 0.7 opacity, no motion, not-allowed cursor; its hotkey plays deny | | css_main.css:586-592; main.js:43974-43976 | `.off` 0.5 opacity, `.poor` 0.8; lab BUILD stays gold with 0 gold | play3d.html:189, 236, 354; front3d.js:235 | PARTIAL | 1 | grey "can't" state, T6 |
| UIX-4.05 | Armed confirm: key turns red, pulses (1.15 bright, 1.04 scale, 0.6 s) and says "press again" | | css_main.css:599-610; main.js:45810-45816 | REFUND ALL, START OVER, MAIN MENU act on one tap | front3d.js:276; main3d.js:79-80 | MISSING | 3 | armed keys + LED blink, F |
| UIX-4.06 | Primary colour means "go" on every screen | | css_main.css:612-650 | Gold main key is "go" on PLAY / NEXT / GO but "leave" (BACK) on SHOP, SETTINGS, HOW TO PLAY | front3d.js:275, 369, 387 | PARTIAL | 2 | BACK never gold, T6 |
| UIX-4.07 | Focus state (mouse, keys, pad): 3 px ring in tile colour, deeper 7 px edge, 4 px lift, icon wobble | | css_main.css:31290-31335 | No focus state; Enter fires the page's main key | front3d.js:159-164 | MISSING | 2 | focus ring on console keys, T6 |
| UIX-4.08 | Bouncing triangle cursor above the focused tile (0.45 s alternate) | | css_main.css:31300-31312 | Key LED lights on hover; main key LED blinks 0.8 s | play3d.html:368-375 | PARTIAL | 1 | blinking pixel arrow cursor, T6 |
| UIX-4.09 | Arrow / D-pad spatial focus in every menu and modal | | main.js:43725-43760 | Arrows only step lab machines | front3d.js:160, 203-207 | MISSING | 2 | arrow focus across keys, T6 |
| UIX-4.10 | Shared screen header: "[Esc] Back" pill top-left + coloured title plate | | css_main.css:5984-6014 | Hazard header label + pixel title; BACK is a full key at the bottom | front3d.js:134-152 | PARTIAL | 1 | small BACK key top-left with [ESC], T6 |
| UIX-4.11 | `@media (hover:none)` drops hover lifts so touch keys never stick lit | | css_main.css:22604, 27950 | No hover guard | play3d.html | MISSING | 1 | hover guard, T6 |
| UIX-4.12 | Notification badges (red dot, white ring) pulse on tiles with news | | css_main.css:6160-6178 | None (lab news only shows as a BUILD MOMENT on return) | lab3d.js:420-438 | MISSING | 1 | "NEW" LED on LAB / SHOP keys, T6 |

## UIX.5 Motion grammar
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| UIX-5.01 | Screen swap: old fades + scale .985 in 160 ms; new rises 10 px from 1.01 over 300 ms, 64 ms overlap; old loses input at once | ★ | main.js:47684-47716 | `F.page` empties the root and builds the next page in the same frame | front3d.js:135-152 | MISSING | 2 | power-down / power-on swap, T6 |
| UIX-5.02 | Overshoot eases: (.3,1.6,.5,1) x40 hover/focus, (.2,1.3,.4,1) entrances, (.2,.8,.3,1) calm | | css_main.css (counted) | Overshoot only in moments (hiSlam, cwDrop); 8 curves, 14 uses, none on menus | play3d.html:78, 432, 452 | PARTIAL | 2 | 3 shared eases, T6 |
| UIX-5.03 | Group stagger: menu tiles `--d` = index x 50 ms; cards 60 ms apart | | css_main.css:31263, 3393-3396 | Intro card parts stagger (0.15-0.8 s); menus, cards, results none | play3d.html:76-81 | PARTIAL | 2 | 50 ms stagger snapped to pixels, T6 |
| UIX-5.04 | Exits fast, entrances slower; modal scrim fades 200 ms | | css_main.css:3223-3230 | Overlays appear in one frame; boss card 0.25 s in / 0.45 s out | hud3d.js:433-469; play3d.html:483-484 | PARTIAL | 1 | 200 ms scrim, T6 |
| UIX-5.05 | Idle loops everywhere important: card shine 2.4 s, logo float, icon wobble 1.4 s, XP sheen 1.6 s, badge pulse | | css_main.css:3432-3437, 1022-1060 | LEDs 1.2 s, main LED 0.8 s, logo glint + bob, chest rattle; HUD has none | play3d.html:292-296, 439 | PARTIAL | 1 | idle life on HUD + cards, T6 |
| UIX-5.06 | `prefers-reduced-motion`: 15 rules in css_main, 30 in css_menus; JS transitions skipped | | css_menus.css:2543; main.js:47684 | None | play3d.html | MISSING | 2 | reduced-motion block, T6 |
| UIX-5.07 | "Reduce flashes" setting dims full-screen flashes | | main.js (settings.reduceFlashes x5) | Chest reveal flashes at 0.95 then 0.5, intro and evolve flashes; no setting | hud3d.js:229; play3d.html:92-93 | MISSING | 2 | REDUCE FLASHES toggle (kid safety), T6 |
| UIX-5.08 | Banner slides in from -60 px, holds, slides out to +40 px (3.2 s) | | css_main.css:2481-2490 | Banner slams in, vanishes at 2.6 s with no exit | hud3d.js:384-388; play3d.html:489 | PARTIAL | 1 | exit motion, T6 |

## UIX.6 Main menu
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| UIX-6.01 | Live 3D scene behind the menu: last biome, ~22 wild creatures wandering, partner big at centre | ★ | main.js:47849-47990 | Danny's Lab: a real room, hero on the teleport pad, stations built by upgrades | lab3d.js:1-40, 304-317 | MATCH | 0 | keep (F15) |
| UIX-6.02 | Camera presets per screen (main r12 h4.6 side 4.6; select r15; maps r30), eased by 1-exp(-2.6 dt) | ★ | main.js:47830-47848, 47962-47963 | Lab views: docked, undocked, station close-up, walk-in lift, teleport; eased dt x2.2-3.2; hero and stage select reuse the main view | lab3d.js:320-397, 449-452 | PARTIAL | 1 | hero-pad and big-screen presets, T6 |
| UIX-6.03 | Partner "cheers" when changed: hop + attack anim for 0.9 s | | main.js:47980-47984 | `setHero` swaps the sprite; 1.2% breathing only | lab3d.js:312-317, 364 | MISSING | 1 | hop + attack frame on pick, T6 |
| UIX-6.04 | Slow camera sway (±0.35 rad at 0.07 rad/s) and a lift so terrain never blocks the shot | | main.js:47911-47923, 47963-47968 | Side drift sin(0.12 t) x 1 unit; the lab never blocks | lab3d.js:324, 328 | MATCH | 0 | keep |
| UIX-6.05 | Left vignette: 60% → 30% at 34% → 0 at 58% of width, plus a bottom fade | | css_main.css:6066 | Docked menu: 0.7 → 0.35 at 36% → 0 at 52%; portrait top / bottom fades | play3d.html:324-335 | MATCH | 0 | keep |
| UIX-6.06 | Left column clamp ~520-660 px, gutter clamp(22px, 5vw, 84px); fits every screen | | css_main.css:6077-6080 | Docked column min(44vw, 520px); logo budget 30% of height; scrolls 92 px at 1280x720 (critique) | play3d.html:325-327; ui3d.js:151 | PARTIAL | 2 | fit the first screen, F |
| UIX-6.07 | Big PLAY tile: striped red gradient, inner ring, bobbing ball icon, shine every 4 s, partner portrait | | study 1.4; css_menus.css | PLAY is a 22 px gold key with a blinking LED | play3d.html:188, 372-375; front3d.js:173 | PARTIAL | 1 | PLAY plate with hero portrait, T6 |
| UIX-6.08 | Tile anatomy: 7 px colour strip, 48 px tinted icon square, 19 px / 900 title, one-line subtitle | | css_main.css:31257-31345 | Text-only keys, no icon or subtitle | front3d.js:173-177 | PARTIAL | 1 | icon + one-line sub per key, T6 |
| UIX-6.09 | Entry choreography: tiles rise from +16 px, scale .94, 0.5 s overshoot, 50 ms apart; profile pill slides down 0.4 s | ★ | css_main.css:31263, 31856, 6081-6090 | Logo, panel and keys appear at once | front3d.js:167-183 | MISSING | 2 | panel power-on + key stagger, T6 |
| UIX-6.10 | Profile pill top-right: avatar, currencies | | css_main.css:6081-6100 | GOLD / LAB / RANK / RUNS / version readout under the keys | front3d.js:181 | PARTIAL | 1 | readout pill top-right, T6 |
| UIX-6.11 | Seasonal title scenes, event tiles and a season panel | | main.js:47800-47810; css_main.css:6180 | None | front3d.js | N/A | 0 | no live events in an offline kids' game; keep |
| UIX-6.12 | Legal / credits footer with author links | | css_main.css:6718-6780 | Version blink in the readout; no credits | front3d.js:181 | MISSING | 1 | CREDITS page, T6 |

## UIX.7 Other screens
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| UIX-7.01 | Hero select: partner big on a lit podium in the live scene, hero plate, tabs (Summary, Moves, Stats), stat radar | | menus.js:30928-30948 | Console card: 120 px portrait, role, line, START / ABILITY / PASSIVE kits; lab hero hidden behind it; dead "SKINS: CLASSIC" row | front3d.js:281-309 | PARTIAL | 2 | dock the card, show the hero, drop SKINS, T6 |
| UIX-7.02 | Primary key with hint: "I choose you! [Enter]" | | menus.js:29026, 30928 | NEXT, no hint | front3d.js:305 | PARTIAL | 1 | [ENTER] badge, T6 |
| UIX-7.03 | Map select leads with pictures: 640x320 painted thumbnails, live preview, guardians, "prepare run" panel | | menus.js:9872; study 1.3 | Six text bars with coloured borders; picked one shows line, records, 3 tier keys in 12 px | front3d.js:312-343; play3d.html:227-237 | PARTIAL | 2 | thumbnails from map3d paintBase, T6 |
| UIX-7.04 | Camera "maps" preset (r30, wide) while choosing | | main.js:47844 | Lab view unchanged on stage select | lab3d.js:320-329 | MISSING | 1 | lab big-screen preset, T6 |
| UIX-7.05 | Shop: tabbed, showcase cards; orange→yellow level pips | | css_main.css:909-923 | Shop rows with pips + the walk-in lab where each upgrade is a station with a BUILD MOMENT | front3d.js:191-278; lab3d.js:420-447 | MATCH | 0 | keep (ours stronger, F15/F16) |
| UIX-7.06 | Settings: 4 volumes, menu-track picker, HUD size + opacity, theme, mute when hidden, damage numbers, shake, flashes, FPS cap, fast slots, hold level-ups | | main.js:48659-48661; menus.js:35806 | 2 sliders + 5 toggles (auto-turn, camera, snack skin, music style, graphics) | front3d.js:346-371 | PARTIAL | 2 | HUD SIZE, SHAKE, FLASHES, DAMAGE NUMBERS, T6 |
| UIX-7.07 | Pause is the build screen: hero card + KPIs, stats (green = better than base), moves, items, controls sheet with key chips (touch version) | | main.js:45480-45830 | PAUSED panel: camera tips + 5 keys | main3d.js:70-84 | PARTIAL | 2 | gear + stats page in pause, T6 |
| UIX-7.08 | Pause tools: map, fullscreen, "Stuck" (move to nearest free ground), settings, HUD editor | | main.js:45801-45816 | AUTO-TURN, RESET CAMERA only | main3d.js:76-80 | PARTIAL | 1 | STUCK + SETTINGS in pause, T6 |
| UIX-7.09 | Results: staged summary with "new record on this map" lines, victory / defeat stings | | main.js:46821-46830; dom.js:764, 862 | One static MISSION REPORT, BEST line, silent loss, PLAY AGAIN reloads the page | hud3d.js:470-488 | PARTIAL | 2 | no reload F; staged report T6 |
| UIX-7.10 | In-run clock shows ahead / behind your record in green / red | | main.js:46503 | BEST only on stage select and results | front3d.js:327; hud3d.js:479 | MISSING | 1 | record pace on the timer, T5 |
| UIX-7.11 | Leave-page guard: `beforeunload` warns while a run is live | | main.js:48151-48154 | None; MAIN MENU / START OVER reload at once | main3d.js:79-80 | MISSING | 1 | guard + armed keys, F |
| UIX-7.12 | Loading state while sprites load, then play | | main.js:33763 | Loading card: small logo, stage name, tier, TELEPORTING..., stepped bar, tip; hero beams off the pad | front3d.js:392-419; lab3d.js:449-452 | MATCH | 0 | keep |

## UIX.8 In-run HUD
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| UIX-8.01 | Corner blocks: TL medal, T plate, TR minimap, BL moves, BR items, each anchored to its corner | ★ | css_main.css:924-958 | One top strip (XP, LV, time, gold, KO, HP, gear) + minimap TR + boss bottom | hud3d.js:21-42; play3d.html:17-47 | PARTIAL | 2 | corner blocks, T6 |
| UIX-8.02 | 108 px portrait medal inside a conic XP ring that flashes on gain; level lozenge pops on level-up | | css_main.css:4442-4460 | No HUD portrait; "LV N" in 15 px text | hud3d.js:23, 75 | MISSING | 2 | portrait + XP frame, T6 |
| UIX-8.03 | XP bar: blue→cyan, 1.6 s sheen, flash + scaleY 1.6→1 bump in 0.22 s on gain, purple for big gains | | css_main.css:1022-1090 | 9 px cyan fill, gold at a level wall; no sheen, flash or bump | play3d.html:18-20; hud3d.js:73-74 | PARTIAL | 2 | gain flash + bump, T6 |
| UIX-8.04 | Timer pill: 30 px / 900, split dark gradient, ball icon; final stretch red + 0.4 s pulse | | css_main.css:1291-1320 | 20 px text "STAGE 2  03:10"; overtime purple "OT"; no last-minute state | hud3d.js:76-79; play3d.html:24-25 | PARTIAL | 2 | pixel timer plate, red last 60 s, T6 |
| UIX-8.05 | Stage pips (done green, now red pulsing), zone name, tier pill, weather | | css_main.css:1185-1200 | "STAGE N" prefix inside the timer text | hud3d.js:77 | PARTIAL | 1 | pips under the timer, T6 |
| UIX-8.06 | Round minimap 212 px x `--mm`, white + red rings, counters under it | | css_main.css:1408-1416 | Square 112 px canvas (256 backing), tap opens the full MAP | play3d.html:249-250; map3d.js:30-32 | PARTIAL | 1 | size setting; counters under it, T6 |
| UIX-8.07 | Move slots 64 px: dark cooldown curtain scaling from the top, level corner, 9 px name | | css_main.css:1559-1600 | 26 px tiles with level / MAX / EVO, no cooldown curtain | hud3d.js:274-288; play3d.html:34-41 | PARTIAL | 2 | weapon row + curtain, T6 |
| UIX-8.08 | Item tiles 40 px, rarity-coloured 3 px bottom edge, count bubble, `dense` 29 px mode | | css_main.css:944, 1662 | Items share the gear row; rarity border colour + stack count | hud3d.js:283-286 | PARTIAL | 1 | own row, dense mode, T6 |
| UIX-8.09 | HP: green / yellow / red bands, red band pulses 0.5 s, shield overlay, optional follow-the-hero bar | | css_main.css:982-1020 | 120 x 12 red bar, 10 px numbers; no bands or pulse (low-HP heartbeat + music sag instead) | play3d.html:29-33; run3d.js:3271-3273 | PARTIAL | 2 | segmented bar + low pulse, T6 |
| UIX-8.10 | Toasts: white pills with a 28 px icon, popIn 0.25 s, placed below the boss bar (`--bbb`) | | css_main.css:1748-1770 | Coloured text lines, max 3, 1.6 s + 0.5 s fade at top 22%; run under the minimap at 402 px | hud3d.js:324-334; play3d.html:47-49 | PARTIAL | 2 | move under timer F; icon plates T6 |
| UIX-8.11 | Banners: skewed striped title, dark pill subtitle, clamp(28-54 px), 3.2 s | | css_main.css:1791-1860 | Pixel-lettering banner slams in at scale 8, 2.6 s | hud3d.js:384-388 | MATCH | 0 | keep (exit motion in 5.08) |
| UIX-8.12 | Boss bar at the top: round 64 px portrait overlapping a plate, colour edge, RAGE pill, bbIn 0.45 s overshoot, own opacity | | css_main.css:2822-2860 | Bottom centre: 14 px name, 12 px bar, HP numbers; sits under SLIDE at 402 px | hud3d.js:303-310; play3d.html:42-46, 472 | PARTIAL | 2 | top under the timer, portrait, F/T6 |
| UIX-8.13 | Kill-streak combo: 46 px stroked number, 5 tier colours (white, yellow, orange, red, rainbow), draining bar | ★ | css_main.css:4250-4300 | None | run3d.js (no streak) | MISSING | 3 | kill streak, T4 |
| UIX-8.14 | Damage numbers pop 1.7x, settle in first 12% of 0.85 s, rise 3.2 u/s with exp slowdown, fade last 30%, ±0.4 spread; size grows with distance | ★ | enemies.js:4505-4540, 4472 | Pop 1.7x (1.8x crit) settling in 0.12 s, life 0.6 / 0.8 s, linear rise, fade last 0.33 s, ±9 px; DOM px already screen-constant | hud3d.js:102-124 | MATCH | 0 | keep |
| UIX-8.15 | Number cap 400 items / 3000 glyphs; when full, small numbers drop, big ones push the oldest out | | enemies.js:4452, 4497-4501 | Pool of 36 DOM divs; new numbers simply dropped (67-77% lost in crowds, HANDOVER 2026-12-14) | hud3d.js:33, 115-118 | PARTIAL | 3 | instanced atlas, priority drop, T3 |
| UIX-8.16 | Big values shortened: 1.2k, 3M, B, T, Q | | enemies.js:4436-4449 | Damage numbers rounded in full; boss bar uses K | hud3d.js:121, 302 | PARTIAL | 1 | shorten damage numbers, T3 |
| UIX-8.17 | Enemy bars: all / after a hit / bosses only / off | | hudlayout.js:10 | Only the boss bar | hud3d.js:303 | MISSING | 1 | miniboss bars at least, T6 |
| UIX-8.18 | Interact prompt with key chip (`.prompt kbd`) | | css_main.css:1716-1734 | Bottom status line in text | hud3d.js:295-300 | PARTIAL | 1 | key chip on touch-free devices, T6 |

## UIX.9 HUD scaling, safe areas, phone layout, editor
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| UIX-9.01 | Every HUD group scales by `--hs` (0.5-1.3, ≤1.0 on phones) from its own corner | | css_main.css:936-958 | One `zoom` on the whole `#hud` (auto `uiZ`) | play3d.html:14; engine3d.js:187 | PARTIAL | 2 | HUD SIZE per corner block, T6 |
| UIX-9.02 | HUD opacity `--ho` and boss-bar opacity `--bo` settings | | css_main.css:944-949 | None | play3d.html | MISSING | 1 | HUD opacity, T6 |
| UIX-9.03 | Toggles to hide minimap, toasts, streak, items | | css_main.css:959-963 | None | front3d.js:346-371 | MISSING | 1 | later, T6 |
| UIX-9.04 | Safe areas as `--sl/--sr/--sb/--st` | | css_main.css:24174 | `env(safe-area-inset-*)` on every edge block, `viewport-fit=cover` | play3d.html:5, 17, 42, 155 | MATCH | 0 | keep |
| UIX-9.05 | Landscape phones laid out at a virtual 480 px-tall viewport (meta zoom); portrait gets a rotate card | | sprites.js:1312-1350; css_main.css:27957 | Portrait-first; `uiZ` scales up on big screens | engine3d.js:185-188 | DIFFERENT (C3, C4) | 0 | keep |
| UIX-9.06 | Touch set: stick, jump, dash, lock, ult, form, act, pause; key hints hidden on touch | | hudlayout.js:110-140 | Floating stick, HOP 76 px, SLIDE 64 px, CAM, pause 36x32 (under 44 px) | play3d.html:151-168 | PARTIAL | 1 | 44 px pause / CAM, F |
| UIX-9.07 | HUD editor: ~30 blocks, 9 anchors, offset, scale 0.5-2, opacity 0.2-1, hide; PC and touch layouts; 8 px grid, magnetic snap, undo / redo | | hudlayout.js:8-140; hudedit.js | None | hud3d.js | MISSING | 1 | skip for now; keep |
| UIX-9.08 | Nothing overlaps on small screens (toasts and banners sit below the boss bar via `--bbb`) | | css_main.css:1748-1752, 1791-1795 | At 402x874 toasts run under the minimap, boss bar under SLIDE (critique 3.6) | play3d.html:42, 47, 158, 249 | PARTIAL | 2 | layout fix + suite overlap test, F |

## UIX.10 Level-up, chest / reward, boss intro, evolution
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| UIX-10.01 | Level-up modal: radial indigo scrim (#1e14464d→#140e32bf), 0.2 s fade | | css_main.css:3223-3230 | Radial steel scrim + scanlines, no fade | play3d.html:311, 361 | PARTIAL | 1 | 200 ms fade, T6 |
| UIX-10.02 | Skewed striped ribbon "Level N!" 40 px / 900 | | css_main.css:3238-3251 | "LEVEL N!" in cyan pixel letters in an UPGRADE MATRIX panel | hud3d.js:433-438 | MATCH | 0 | keep |
| UIX-10.03 | "N more level-ups left" line | | main.js:43941-43955 | Pending level-ups reopen back to back, each with a fanfare | run3d.js:383-395 | MISSING | 1 | "2 MORE!" line, one fanfare, T4 |
| UIX-10.04 | Card anatomy: 236x300, 110 px band in rarity colour + stripes + 135° light gradient, 64 px icon, rarity pill + NEW / UPGRADE pill, 21 px title, bullet lines | ★ | main.js:43800-43840; css_main.css:3380-3460 | Full-width row: 74 px icon well, name + tag (NEW! / LV N), one line, BONUS line; rarity only an inset glow + word | hud3d.js:442-447; run3d.js:349-358 | PARTIAL | 2 | rarity-band cartridges, T6 |
| UIX-10.05 | Rarity 2+ cards get a 2.4 s shine sweep across the band | | main.js:43806; css_main.css:3432-3437 | None | hud3d.js:445 | MISSING | 1 | stepped pixel shine, T6 |
| UIX-10.06 | Card entry: rise 40 px from scale .95 (0.35 s), 60 ms apart, white flash overlay | ★ | css_main.css:3393-3412 | Cards appear in one frame | hud3d.js:433-448 | MISSING | 2 | drop-in stagger + flash frame, T6 |
| UIX-10.07 | Hover: lift 4 px, scale 1.05, 4 px ring in the rarity colour | | css_main.css:3413 | Lift 2 px, gold ring whatever the rarity | play3d.html:383-384 | PARTIAL | 1 | ring in rarity colour, T6 |
| UIX-10.08 | Key badge "[1]" bottom-right, hidden on touch | | main.js:43836 | Key badge 1-4 always shown | hud3d.js:444; play3d.html:388 | PARTIAL | 1 | hide on touch, T6 |
| UIX-10.09 | Reroll (blue) / Skip (ghost) / Banish (red) with counts; banish arms then needs a second tap on the same card; hold-level-ups setting | | main.js:43850-43930, 35468 | None in 3D | DECISIONS 14.5; front3d.js:244 | MISSING | 2 | 2 / 2 / 1 per run (decision 7), T4 |
| UIX-10.10 | Card warning line: "won't level up again this run" | | main.js:43820-43826 | None | run3d.js:320-358 | MISSING | 1 | T4 |
| UIX-10.11 | Current-gear chips under the cards (type colours) | | main.js:43978-44005 | None; gear bar hidden behind the scrim | hud3d.js:433-448 | MISSING | 1 | gear chips row, T6 |
| UIX-10.12 | Stat cards say which of your attacks use them ("Affects: ...") | | main.js:43788-43795 | None | run3d.js:343 | MISSING | 1 | short "helps: ..." line within F9, T4 |
| UIX-10.13 | Slot machine: lever, ticks every 70 ms, reels stop one by one, confetti by value, jackpot fanfare, summary; fast-slot setting | ★ | main.js:44560-44650; dom.js:623-650 | Chest window: charge, lid, coin fountain, rise, 20 slowing ticks + riser, darken + zoom, flash, rays, ring, confetti, fly-home; tap skips | hud3d.js:146-272 | MATCH | 0 | keep (F8) |
| UIX-10.14 | Tease beat on a near-win: rising arpeggio (520→1220 Hz, 90 ms steps) over the extra wait | | dom.js:635-639 | Same 20 ticks whatever the prize | hud3d.js:211-218 | MISSING | 1 | slow last ticks on EPIC+, T6 |
| UIX-10.15 | Confetti amount scales with prize value (jackpot 56) | | main.js:44560-44650 | Fixed 18 + 36 + 26 sparks | hud3d.js:234-236 | PARTIAL | 1 | sparks by rarity, T6 |
| UIX-10.16 | Boss intro: 12 vh letterbox in 0.4 s, skewed name plate flies in from the right (overshoot), 10 px colour edge, out at 2.6 s; cry + sting + shake | ★ | css_main.css:4332-4420 | WARNING card: scrolling hazard bands, red tag, name slams in red pixel letters, red beam, rings, slow-mo, alert | hud3d.js:312-321; run3d.js:2505-2512 | MATCH | 0 | keep |
| UIX-10.17 | Evolution: HUD goes cinematic, evolve reveal, music ducked to 0.2 for 4.8 s | | main.js:35654; css_main.css:3741 | evolveMoment: 0.9 s slow-mo, 5 rings, beams, stars, banner; HUD stays; 600 ms instant duck | run3d.js:1715-1726; sfx3d.js:846 | PARTIAL | 1 | hide HUD, longer smooth duck, T6 |

## UIX.11 Input safety
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| UIX-11.01 | Modal input lock: clicks swallowed 400 ms, keys 600 ms, touch 600 ms (incl. a press begun before); 150 ms when a modal replaces a modal | ★ | main.js:41199-41203, 43704-43725 | None; level-up + key 1 in the same frame picked a card (critique 3.13) | hud3d.js:441-453 | MISSING | 3 | 450 ms lock, badges light when live, F |
| UIX-11.02 | Held-key memory: keys down when a modal opens are ignored until released | | main.js:43706-43708, 43768-43771 | None | hud3d.js:450-453 | MISSING | 2 | F |
| UIX-11.03 | Auto-repeat ignored for actions (Enter needs `!e.repeat`; arrows repeat only if first pressed inside) | | main.js:43750-43756, 43962 | Every keydown incl. repeats reaches `F.key`; holding Enter ran main → heroes → stages → GO | engine3d.js:18-25; front3d.js:159-164 | MISSING | 3 | ignore `e.repeat` in menus, F |
| UIX-11.04 | Key hints (`<kbd>`) on primary buttons and help, hidden in touch mode | | css_main.css:5443-5465 | Only level-up number badges; no [ENTER] / [ESC] | front3d.js:153-158 | MISSING | 1 | T6 |
| UIX-11.05 | Gamepad: D-pad / stick navigate menus, A picks, B backs; first-use notice | | main.js:48085-48092 | None (platforms / gamepad still open, DECISIONS 14.3) | engine3d.js:16-36 | MISSING | 1 | after 4.09, T6 |
| UIX-11.06 | Auto-pause when pointer lock or fullscreen is lost, with an 800 / 1500 ms resume grace | | main.js:48150-48165 | Auto-pause on tab hidden; keys and stick cleared on blur | main3d.js:97-100; engine3d.js:27 | MATCH | 0 | keep (no pointer lock here) |

## UIX.12 Sound engine and mix
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| UIX-12.01 | Effects synthesised live per play from `tone()` + `noise()`; no SFX files ship | | dom.js:385-414 | 101 layered recipes rendered once to samples (OfflineAudioContext, 32 kHz), played as buffers | sfx3d.js:16-20, 751-792 | DIFFERENT (U2) | 0 | keep (kinder to phones) |
| UIX-12.02 | ~31 shared sound atoms build ~1,100 move hooks (cast / impact / warn); kit voices get vibrato and auto lowpass | | moves.js:16555-16945, 10055; dom.js:426-475 | Kit atoms (click, thump, bell, brass, arp, boom, drive, echo) build every recipe + 23 weapon voices | sfx3d.js:24-115, 590-728 | MATCH | 0 | keep |
| UIX-12.03 | Buses → master → glue compressor (-14 dB, 4:1, 3 / 200 ms) → limiter (-4 dB, 20:1, 1 / 80 ms) | | dom.js:271-283 | Master → music / sfx gains; bank adds a -9 dB 10:1 limiter; no glue; music unlimited | audio.js:29-31; sfx3d.js:740-743 | PARTIAL | 2 | glue compressor on master, T6 |
| UIX-12.04 | Bus gains sfx x0.55, music x0.32, cries x0.45 on four user volumes (master .8, music .5, sfx .7, cries .6) | | dom.js:146-150, 287-289 | Music 0.10 default (x2.2 for the synth), sfx 0.85, bank x0.8; MUSIC + SOUNDS sliders, no master | audio.js:17; sound3d.js:19; sfx3d.js:811 | PARTIAL | 1 | master slider, T6 |
| UIX-12.05 | Harsh buses tamed: high-shelf -6 / -7 dB at 2.6-2.8 kHz, then lowpass 5.2-6 kHz | | dom.js:290-298 | Per-recipe lowpasses; MIX table trims step 0.45, gem 0.7, pop 0.75; no bus shelf for snack attacks | sfx3d.js:799 | PARTIAL | 1 | shelf on snack + step sounds, T6 |
| UIX-12.06 | Sample loudness normalised: RMS of loudest 50 ms window → 0.18, gain 0.3-1.6 | | dom.js:125-135 | Each render peak-normalised to 0.98, silent tail trimmed, 160-sample fade | sfx3d.js:771-779 | MATCH | 0 | keep |

## UIX.13 Spam control
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| UIX-13.01 | Per-sound cooldown `ok(name, s)`: hit 35 ms, xp 35, pop 30, coin 50, hurt 100, boom 60, hover 40, slot tick 50, top loot 250 | ★ | dom.js:381-385, 476-600, 653 | Weapon gaps (WGAP), pops ≤8/s, hit 50 ms, boss shot 70 ms, hover 45 ms, toast 600 ms; none on coin, gem, eaim / eshot / ewarn, hurt, clicks | sfx3d.js:591, 853, 881, 889; ui3d.js:221 | PARTIAL | 2 | one cooldown table, T6 |
| UIX-13.02 | Density: same move sound within 45 ms dropped, else gain x 1/√n (leaky counter, drains 3/s) | ★ | dom.js:415-425 | None; repeats stay full gain until the voice cap cuts them | sfx3d.js:801-819 | MISSING | 2 | leaky counter per name, T6 |
| UIX-13.03 | Pitch jitter ±5% on attacks, ±10% on hits | | dom.js:423, 479 | ±3% on every play, ±2.5% extra on weapons, 3-4 rendered variants on busy sounds | sfx3d.js:810, 866, 119-133 | MATCH | 0 | keep |
| UIX-13.04 | Voice cap by device: 26 on coarse pointers, 56 on desktop; voices tracked by end time (≤6 s) | | dom.js:143, 150-169 | 26 on every device (14 for "low" sounds); sound3d voices 14 | sfx3d.js:806, 816; sound3d.js:238 | PARTIAL | 1 | device cap, T6 |
| UIX-13.05 | Overflow: sounds ≤0.25 s get 16 extra slots past the cap | | dom.js:150-165 | Reverse policy: "low" sounds stop at 14 so key sounds keep 12 slots | sfx3d.js:806 | PARTIAL | 1 | spare slots for short blips, T6 |

## UIX.14 Meaning in sound
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| UIX-14.01 | XP chain climbs a pentatonic scale (0, 2, 4, 7, 9 per octave) up to 15 steps from 784 Hz | ★ | dom.js:484-490 | Gem rate 2^(streak/24): quarter tones up to one octave, resets after 0.45 s | sfx3d.js:894-899 | PARTIAL | 2 | pentatonic step table, T6 |
| UIX-14.02 | Kill-streak tick climbs semitones (440 x 2^(n/12), wraps at 25) + milestone jingle | | dom.js:745-750 | No streak | run3d.js | MISSING | 2 | with 8.13, T4 |
| UIX-14.03 | Charge sounds rise with charge level (330 x 2^(1.5 p)) | | dom.js:497-500 | Charge sample at rate 1 + 1.5 p | sfx3d.js:885 | MATCH | 0 | keep |
| UIX-14.04 | Loot in 5 tiers matching rarity: tick, 2-note, 3-note + sparkle, 6-note arp + held chord, sub boom + long chord + cascade | ★ | dom.js:653-655 | `reveal` or `revealBig` only; card pick one `cardSelect` whatever the rarity | hud3d.js:232; run3d.js:393; lab3d.js:433 | PARTIAL | 2 | 5 rendered tiers shared by cards + chest, T6 |
| UIX-14.05 | Evolve: arpeggio that accelerates (gap 0.2 → 0.05 s) and swells over 3.5 s on a noise sweep + saw drone, then a chord burst | | dom.js:708-728 | 0.82 s riser + saw sweep, then brass chord + fixed 0.06 s arp | sfx3d.js:193-202 | PARTIAL | 1 | speeding-up arp, T6 |
| UIX-14.06 | Hit pitch encodes effectiveness: 520 Hz super, 360 neutral, 220 resisted | | dom.js:476-483 | 4 hit variants, no meaning | sfx3d.js:128-133 | N/A | 0 | no type chart yet; revisit with flavours |
| UIX-14.07 | Bad news descends: deny 200 → 150 Hz; defeat 5 falling notes; curse falling saws | | dom.js:702, 862, 644 | uiDeny buzzer; no defeat sting | sfx3d.js:386; hud3d.js:484 | PARTIAL | 1 | `defeat` sting for LUNCH IS OVER, F |
| UIX-14.08 | Rewards speak major / pentatonic arpeggios (C5 E5 G5 C6) | | dom.js:620, 705 | levelup C-major arp, chest A-major, heal, pay cascade, stage jingle | sfx3d.js:156-192, 219-224 | MATCH | 0 | keep |
| UIX-14.09 | Creature cries as punctuation on boss arrival, phases, captures (386 OGGs, lazy-loaded) | | dom.js:865-890; main.js:35654 | roar + alert + boss music; no per-boss voice | run3d.js:1773, 2509 | PARTIAL | 1 | rendered voice sting per boss, PB1 |
| UIX-14.10 | Boss start sting (55 Hz saw + noise + 3 falling squares), alarm two-tone x3; victory 8-note jingle with a duck | | dom.js:589-596, 764; main.js:14142 | alert + roar on arrival; bossDie + fanfare (ducked 0.8 / 0.7 s) on defeat | run3d.js:2509; sfx3d.js:581, 846 | MATCH | 0 | keep |

## UIX.15 UI sound coverage
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| UIX-15.01 | `click()` on every button (~500 call sites), 900 Hz square 40 ms | ★ | dom.js:758 | uiClick on every console key; uiBack on BACK / MENU / QUIT | front3d.js:155; hud3d.js:467 | MATCH | 0 | keep |
| UIX-15.02 | `deny()` on every refusal (~190 sites), incl. disabled hotkeys | ★ | dom.js:702; main.js:43974 | uiDeny on can't-afford, locked tier, maxed; lab BUILD with no gold plays click + deny | front3d.js:232-234, 267, 334 | PARTIAL | 1 | deny alone, F |
| UIX-15.03 | Hover rare (13 uses), throttled 40 ms, 1300 Hz 25 ms | | dom.js:761 | uiHover on every key, mouse only, 45 ms throttle | ui3d.js:212-225 | MATCH | 0 | keep |
| UIX-15.04 | One sound per action; screen swaps silent | | dom.js:758 | Page change = uiClick + uiOpen same frame; level-up = levelup + uiOpen; pick = uiClick + cardSelect | front3d.js:149, 155; hud3d.js:440-441; run3d.js:393 | PARTIAL | 2 | one sound per action + suite test, F |
| UIX-15.05 | Every screen has its sounds: pause, map, results | | main.js:45801; dom.js:764, 862 | Pause, MAP and a lost run are silent | main3d.js:70-84; map3d.js | MISSING | 2 | uiPause, mapOpen, defeat, F |
| UIX-15.06 | Settings audition: menu-track picker previews; volume changes audible | | menus.js:35806 | (corr.) SOUNDS slider ticks while dragging; MUSIC slider silent; toggles play uiClick, not uiToggle | audio.js:329-334; front3d.js:351, 359-361 | PARTIAL | 1 | uiToggle; music preview, T6 |

## UIX.16 Music
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| UIX-16.01 | 12 recorded tracks (OGG, MP3 fallback, 48 kHz, 75-175 s): menu + 5 seasonal menus, ingame1-5, boss | | dom.js:62-100, 117-123 | Live rock / synth score (city, park, suburb, labs, under, boss) + CLASSIC TRACKS mp3 option | sound3d.js:84-125; audio.js:112-126 | DIFFERENT (U1) | 0 | keep |
| UIX-16.02 | Measured loop points: intro once, then a sample-accurate loop from `loopStart` | | dom.js:62-100, 955-962 | Synth score is an 8-bar loop with no intro; mp3s loop the whole file | sound3d.js:150; audio.js:286 | PARTIAL | 1 | 1-bar intro then loop, T6 |
| UIX-16.03 | Run track picked at random, weighted | | dom.js:103-113 | One song per stage; classic picks a random file of the set | audio.js:265-266 | MATCH | 0 | keep |
| UIX-16.04 | Music director polls every 0.5 s: boss alive → `boss`, else the run track | ★ | main.js:33562-33564, 36290 | Event switches: `startMusic('boss')` on arrival, `'city'` on death | run3d.js:1773, 1778, 2378, 2396 | PARTIAL | 1 | one 0.5 s director, T6 |
| UIX-16.05 | Crossfade: old out over 0.6 s, new in over 0.8 s to 0.75 | ★ | dom.js:955-962, 981-990 | Synth song change is a hard cut (step reset); classic 0.6 s fade-out, no fade-in | sound3d.js:133-138; audio.js:268-282 | PARTIAL | 2 | two-gain crossfade, T6 |
| UIX-16.06 | Smooth ducks: down over 0.3 s, hold, back over 0.8 s; ultimate 0.35, evolve 0.2 for 4.8 s, captures 0.2 for 4.4 s | | dom.js:751-757; main.js:30202, 34203, 35654 | (corr.) Drops to 55% instantly, back over ms + 0.3 s; called by reveal, revealBig, chestOpen, levelup, chest, evolve, revive, roar, bossDie, fanfare | sfx3d.js:821-828, 846 | PARTIAL | 1 | ramped ducks, deeper on evolve, T6 |
| UIX-16.07 | Menu music from boot: preloaded, starts on first input, seasonal, pickable and saved | ★ | main.js:47800-47820, 48093-48096; menus.js:35806 | Menu silent; music starts on the drop-in landing; `menu.mp3` exists unused | run3d.js:2744; audio.js:123 | MISSING | 3 | LAB theme from first tap, F |
| UIX-16.08 | (Seasonal menu tracks; in-run track random) | | main.js:47800-47820 | Per-stage songs, but JUNGLE falls to the city song and CLASSIC plays the city set on every stage | sound3d.js:131, 279-281 | PARTIAL | 1 | jungle song; classic per stage, F |
| UIX-16.09 | Results: victory / defeat sting, then the menu track | | dom.js:764, 862 | Rock score maps results / gameover to silence (classic has results.mp3 / gameover.mp3) | sound3d.js:131; run3d.js:2848 | PARTIAL | 2 | win / lose loops in the score, F |
| UIX-16.10 | Download robustness: OGG → MP3 fallback, retries 8 s x n (max 45 s), give up after 3 / 12, reject truncated files | | dom.js:117-123, 930-952 | Classic mp3 error falls back to the synth loop | audio.js:289-290 | PARTIAL | 0 | keep (synth needs no download) |

## UIX.17 Audio robustness
| ID | Marker (what PokéBonk does) | ★ | PB evidence | Ours (what we do) | Our evidence | Status | Gap | Next |
|---|---|---|---|---|---|---|---|---|
| UIX-17.01 | Wake on every pointerdown / up, keydown, touchend, click, focus, pageshow; 1-sample buffer unlock | | dom.js:188-205, 345-366 | `unlock()` only on GO / the READY tap; the bank renders after unlock | front3d.js:395; sfx3d.js:869-870 | PARTIAL | 2 | unlock on first menu tap, F |
| UIX-17.02 | Tab hidden: master fades over 150 ms, context suspends 300 ms later; mutes after 8 s unfocused (setting) | | dom.js:369-380; main.js:48170-48175 | Context suspends at once, mp3 pauses, the run auto-pauses | audio.js:308-319; main3d.js:97-100 | PARTIAL | 1 | 150 ms fade first, T6 |
| UIX-17.03 | Watchdog analyser: NaN or a stuck loop for 3 s rebuilds the context (≤6, 8 s apart), music resumes in place | | dom.js:274-343 | None | audio.js:24-40 | MISSING | 1 | T6 |
| UIX-17.04 | Clock watch: context "running" but time frozen 2 s → rebuild | | dom.js:153-160 | None | sfx3d.js:804 | MISSING | 1 | T6 |
| UIX-17.05 | Output device change (devicechange / sinkchange) rebuilds and resumes at the same position | | dom.js:199-204, 255-262 | None | audio.js | MISSING | 1 | T6 |
| UIX-17.06 | iOS audio session "ambient" (obeys silent switch) or "playback" by setting | | dom.js:141, 181-186 | None; classic music uses `<audio>` for iOS safety | audio.js:109-111 | PARTIAL | 1 | T6 |
| UIX-17.07 | Every play checks the context is running, waking it at most once a second | | dom.js:150-160 | Bank play returns early when not running | sfx3d.js:804 | MATCH | 0 | keep |

## Ours only
| ID | What we have | Evidence | Keep / note |
|---|---|---|---|
| UIX-O.01 | Hand-made 5x7 pixel font: outline, extrude, 7-row gradient face, whole-number scale, words kept in the DOM for tests and readers | ui3d.js:20-135 | Keep; our brand. Add a body cut, then use it on keys and HUD numbers |
| UIX-O.02 | Console kit: riveted panels, blinking LEDs, hazard headers, scanline "screens", CRT readouts, stepped loading bar | ui3d.js:187-198; play3d.html:281-307 | Keep (F5) |
| UIX-O.03 | FACES table: 7 named colours with dark extrude partners | ui3d.js:53-70 | The seed of the token sheet (2.01) |
| UIX-O.04 | DANNY'S LAB: stations are the upgrades; BUILD MOMENT (camera fly-over, spring-up, sparks, pixel label, reveal sound); walk-in LAB with tap-to-pick | lab3d.js:400-447; front3d.js:191-237 | Keep (F15, F16); PB has nothing like it |
| UIX-O.05 | Drop-in stage intro: cinema bars, swoop, stage name slam, beam, meteor, slow-mo impact, hero card, GO! speed lines | hud3d.js:339-383; play3d.html:59-111 | Keep (F2) |
| UIX-O.06 | Chest window: lid cut from the chest art, coin fountain, darken + zoom + riser, rainbow rays on evolution, prize flies into the gear bar | hud3d.js:146-272; play3d.html:426-503 | Keep (F8); add tease + tiers |
| UIX-O.07 | Boss WARNING card with scrolling hazard bands and a red pixel-letter slam | hud3d.js:312-321; play3d.html:474-485 | Keep |
| UIX-O.08 | Pre-rendered layered bank: 101 recipes, seeded, variants, busiest rendered first, 6 at a time; dev `SFX.board()` WAV | sfx3d.js:731-792, 905-924 | Keep (U2) |
| UIX-O.09 | Shared room reverb send per sound (1.1 s IR, 300 Hz highpass) | sfx3d.js:744-748, 815 | Keep |
| UIX-O.10 | Stereo pan by world position; snack attack sounds fade with distance, silent past 900 px | sfx3d.js:793-797; run3d.js:3903-3908 | Keep |
| UIX-O.11 | Priority mix: your weapons x1.45 over snacks; passive sounds trimmed by a MIX table | sfx3d.js:799, 866 | Keep |
| UIX-O.12 | Adaptive score: intensity 0-2 from crowd / swarm / boss; overtime x1.08 with the lead an octave up | sound3d.js:152-188 | Keep (U1); PB's tracks do not adapt |
| UIX-O.13 | Low health: music slows to 0.82 and muffles, a heartbeat every 0.85 s | run3d.js:3271-3274; sound3d.js:141-144 | Keep (U1) |
| UIX-O.14 | Seven console UI sounds (hover, click, back, open, toggle, buy, deny) + six chest sounds | sfx3d.js:342-418 | Keep (F7); fix stacking (15.04) |
| UIX-O.15 | Toast sound by meaning: chime vs alert by colour, 600 ms apart, silent during the intro | hud3d.js:324-328 | Keep |
| UIX-O.16 | Snack attack telegraph sounds (eaim / eshot / ewarn) | run3d.js:980, 3915; sfx3d.js:329 | Keep; add cooldowns (13.01) |
| UIX-O.17 | Stick released whenever play stops; touch keys gesture-proof (no double-tap zoom) | main3d.js:110-113; hud3d.js:48-55 | Keep (C5) |
| UIX-O.18 | Portrait-first menus and HUD that fit 402x874 (PB's portrait menu is broken) | play3d.html:330-335; engine3d.js:185-188 | Keep (C3, C4) |
| UIX-O.19 | Edge arrow to the nearest chest, then to the boss portal | hud3d.js:397-416 | Keep |
| UIX-O.20 | Loading card with tip; the hero beams off the lab pad on GO | front3d.js:392-425; lab3d.js:449-452 | Keep |
| UIX-O.21 | Power lines simply worded, checked by the suite (46 characters max) | tests/snack3d_acceptance.js ('ui') | Keep (F9) |
| UIX-O.22 | CLASSIC TRACKS: Mark's own soundtrack as a setting | sound3d.js:270-285; front3d.js:365-366 | Keep; route per stage (16.08) |

## Summary
- **Markers: 164** (by sub-area 9, 11, 7, 12, 8, 12, 12, 18, 8, 17, 6, 6, 5, 10, 6, 10, 7), plus 22 ours-only.
- **Status counts:** MATCH 29, PARTIAL 84, DIFFERENT 6, MISSING 43, N/A 2.
- **★ core essentials (27, 16%):** 2.01 palette with dark partners PARTIAL; 2.02 one-variable recolour PARTIAL; 2.04 shared rarity ramp PARTIAL; 3.01 heavy readable fonts PARTIAL; 3.05 logo treatment MATCH; 4.01 physical key MATCH; 5.01 screen-swap grammar MISSING; 6.01 menu is a live place MATCH; 6.02 camera presets per screen PARTIAL; 6.09 entry stagger MISSING; 8.01 corner-block HUD PARTIAL; 8.13 kill-streak combo MISSING; 8.14 damage-number pop MATCH; 10.04 rarity-band cards PARTIAL; 10.06 card entry stagger + flash MISSING; 10.13 slot-machine reward MATCH; 10.16 boss intro MATCH; 11.01 modal input lock MISSING; 13.01 cooldown map PARTIAL; 13.02 1/√n density MISSING; 14.01 pentatonic climb PARTIAL; 14.04 5 loot tiers PARTIAL; 15.01 click everywhere MATCH; 15.02 deny everywhere PARTIAL; 16.04 music director PARTIAL; 16.05 crossfades PARTIAL; 16.07 menu music from boot MISSING. Tally: 7 MATCH, 13 PARTIAL, 7 MISSING.
- **Top 10 gaps, by impact on feel:**
  1. UIX-11.01 / 11.03: no modal lock, key repeat drives menus (stray picks, held Enter starts a run). F
  2. UIX-16.07: the first screen is silent; music only at the landing. F
  3. UIX-4.05: one-tap REFUND ALL / START OVER / MAIN MENU (no armed confirm). F
  4. UIX-8.13 / 14.02: no kill-streak combo, number or semitone climb. T4
  5. UIX-10.04 / 10.06: level-up cards read as settings rows and appear in one frame. T6
  6. UIX-13.01 / 13.02: no cooldown table or 1/√n, so crowds get louder, not fuller. T6
  7. UIX-15.04 / 15.05: stacked doubles; pause, map and losing are silent. F
  8. UIX-5.01 / 6.09: menus swap instantly with no entry stagger. T6
  9. UIX-8.15: 36-number pool drops 67-77% of damage numbers in a crowd. T3
  10. UIX-14.04 / 16.05: 2 reveal sounds for 5 rarities; hard music cuts. T6
- **Our 5 biggest strengths here:** Danny's Lab with BUILD MOMENTS (O.04); the chest slot-machine window (O.06, 10.13); the drop-in intro and WARNING boss card (O.05, O.07, 10.16); the pixel font + console kit as a brand (O.01-O.03); the pre-rendered layered bank with pan, reverb and an adaptive score that sags at low health (O.08-O.13).
