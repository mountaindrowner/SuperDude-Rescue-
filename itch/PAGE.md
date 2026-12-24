# Portion Control 1.0: itch.io launch kit

Everything needed to fill in the itch.io page for the full 3D game. (`PAGE_2D.md` = the old 2D game's kit, history.
`JUNGLE_EDITION.md` = the small Jungle Island demo.) Page copy has no em dashes on purpose (house rule).

---

## 1. Basics

| Field | Value |
| --- | --- |
| Title | Portion Control |
| Project URL | `portion-control` |
| Short description / tagline | The junk food is fighting back! Run, hop and blast through giant crowds of angry snacks, grow super powers and beat the Snack Kings. |
| Classification | Games |
| Kind of project | **HTML** |
| Release status | Released |
| Pricing | Mark's call: free, "Donate", or pay what you want |

If the Jungle Island demo already has a page at this URL, edit that page instead: upload the new zip, remove the old one, and
change the title, text and pictures. Players keep the same link.

## 2. Upload

1. `bash tools/build_itch.sh` makes `dist/portion-control-1.0.0-itch.zip` (or use the zip from the session).
2. Upload it under **Uploads** and tick **"This file will be played in the browser"**.

## 3. Embed options

| Option | Setting | Why |
| --- | --- | --- |
| Embed in page | Manually set size | |
| Viewport dimensions | **960 x 540** | Every menu and window is tested at this size. |
| Mobile friendly | **On** | Thumb stick; upright or sideways. |
| Orientation | Default | It handles both. |
| Automatically start on page load | Off | Sound needs a tap anyway. |
| Fullscreen button | **On** | The best way to play. |
| Enable scrollbars | Off | |
| SharedArrayBuffer support | Off | Not used. |

## 4. Pictures

- **Cover** (630 x 500, made at 1260 x 1000): `itch/v1/cover_a.png`, `cover_b.png` or `cover_c.png`. **Mark picks one.**
- **GIF**: `itch/v1/portion_control.gif` (480 x 270, Carlos drops the moon). Put it first in the screenshots, or in the text.
- **Screenshots** (1920 x 1080), in this order: `01_carlos_moon`, `02_main_street`, `03_jungle_island`, `04_king_broccolisk`,
  `05_the_underground`, `06_king_cake`, `07_pick_a_power`, `08_heroes` (all in `itch/v1/`).
- Theme colours: background `#14182c`, text `#eef2ff`, links and buttons `#ffc93c`.
- Taken from the real game with `tools/press3d.js` and `tools/cover3d.js`: run them again if the look changes.

## 5. Details

**Genre:** Action. **Made with:** Babylon.js. **Inputs:** Keyboard, Mouse, Touchscreen.
**Average session:** about 10 minutes. **Languages:** English. **Content:** nothing to flag. Snacks pop into gems; no blood.

**Tags** (10): `survivors-like`, `roguelite`, `3d`, `pixel-art`, `family-friendly`, `bullet-heaven`, `mobile`, `singleplayer`,
`funny`, `arcade`

## 6. Generative AI disclosure (on the edit page)

Answer **Yes** and tick:

- **Graphics**: hero and snack sprites, portraits and icons were made with PixelLab, directed by Mark. A 3D Danny model made
  with Tripo AI is in the files too. The cities, Kings and props are built in code.
- **Code**: much of the code was written with an AI coding assistant.
- **Text**: menu, tip and power text was drafted with an AI assistant and directed by Mark.

The music is Mark's own. The sound effects are made in code.

## 7. Description (paste into the main box)

> **The junk food is fighting back!**
>
> A mad science experiment went very wrong, and now Adventure City is buried in angry snacks. Fries, donuts, burgers and
> watermelons are marching down every street. Luckily, the city has Super Dudes.
>
> **Your weapons fire by themselves. You run, hop, slide and SLAM!**
>
> - **4 heroes.** Danny shrinks snacks, Mark grows them until they pop, Kevin calls in jets and Carlos throws the moon.
>   Their suits upgrade in the middle of a run!
> - **6 huge places.** Main Street, Jungle Island, Adventure Park, Sweet Suburbs, Super Dude Labs and the Underground.
> - **6 Snack Kings.** A hot dog wrestler, a broccoli monster, a cake as big as a house and more. Each one fights its own way.
> - **Build something ridiculous.** Pick a power at every level, evolve your weapons, and drop two into THE BLENDER to fuse
>   them into one. There are 31 fusions to find.
> - **The city goes crazy.** Soda rain, pie fights, jello quakes and a runaway piggy bank.
> - **Feeling brave?** Take DARES for extra treasure, or see how long you can last in ENDLESS LUNCH.
> - **Build up Danny's Lab** with the gold you bring home. No ads, nothing to buy.
>
> **HOW TO PLAY**
>
> - **Computer:** WASD to run, SPACE to hop (twice for a double hop), C to slide (in the air: SNACK SLAM), R for your BIG
>   MOVE, SHIFT to sprint, drag the mouse to look around.
> - **Phone or tablet:** left thumb to run, buttons for the rest.
> - New here? Danny shows you the ropes as you play.
>
> Your progress saves in your browser. Best in fullscreen, with the sound on!
>
> Made for kids and families. Nobody gets hurt. The food just pops.

## 8. First devlog post

> **Portion Control 1.0 is here!**
>
> The full game is out: 4 heroes, 6 places, 6 Snack Kings and 31 weapon fusions, right in your browser.
>
> If you played the Jungle Island demo, here is what is new: three more heroes with suits that upgrade as you play, five more
> places to explore, the BLENDER, big moves, city events, dares, daily jobs, medals and ENDLESS LUNCH.
>
> Tell us which hero you like best, and how far you got in Endless Lunch!

## 9. Before you press Publish

- [ ] Pick the cover.
- [ ] Set the page to **Draft** or **Restricted**, and play one run there on a computer and one on a phone.
- [ ] Fill in the AI disclosure (section 6).
- [ ] Read `CREDITS.txt`.
- [ ] VICTORIA's old art (the 2D game's files) has a NASA patch. She is hidden in the 3D game, but her 2D pictures are still inside
      the zip. Decide before charging money for the game (see HANDOVER, launch notes).
- [ ] Then set it to **Public**.
