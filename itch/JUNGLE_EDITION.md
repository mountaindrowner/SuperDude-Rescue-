# Portion Control: Jungle Island Edition (itch.io kit)

The first public build of the 3D game (v0.99.71, Mark 2026-12-21: "Removing all the maps
except for the jungle and all the players except for Super Dude Danny, and put it on itch").
Only JUNGLE ISLAND and only DANNY are in it; everything else stays in the code, switched off
by `src3d/edition3d.js`. The older `PAGE.md` describes the 2D game and is kept for history.
Page copy avoids em dashes on purpose (house rule).

---

## 1. Build the upload

```
EDITION=jungle bash tools/build_itch.sh
```

It makes `dist/portion-control-<version>-jungle-itch.zip` (index.html at the zip root, as itch
requires; about 31 MB, 475 files, inside itch's HTML limits).

## 2. Create the page (itch.io > Dashboard > Create new project)

| Field | Value |
| --- | --- |
| Title | Portion Control: Jungle Island |
| Project URL | `portion-control` |
| Short description / tagline | Super Dude Danny lands on a chocolate island overrun by angry snacks. Blast the swarm, grab the chests and beat the Temple Guardian! |
| Classification | Games |
| Kind of project | **HTML** |
| Release status | In development (a demo of the full game) |
| Pricing | No payments (or "Donate") |

## 3. Upload

1. Under **Uploads**, upload the `-jungle-itch.zip`.
2. Tick **"This file will be played in the browser"**.
3. Save, then open the page and play it once in itch's own player (desktop and phone).

## 4. Embed options (shown once the HTML upload is set)

| Option | Setting | Why |
| --- | --- | --- |
| Embed in page | Manually set size | |
| Viewport dimensions | **960 x 540** | The 3D game plays wide on a computer; it scales to any size. |
| Mobile friendly | **On** | Touch stick to move; it plays upright or sideways. |
| Orientation | Default | It handles both. |
| Automatically start on page load | Off | Players tap anyway (sound needs a tap). |
| Fullscreen button | **On** | The best way to play. |
| Enable scrollbars | Off | |
| SharedArrayBuffer support | Off | Not used. |

## 5. Pictures

- **Cover image** (630 x 500): `itch/jungle/cover.png`
- **Screenshots** (1280 x 720, in this order): `itch/jungle/01_swarm.png`, `02_beach.png`,
  `03_temple_guardian.png`, `04_levelup.png`, `05_dropin.png`, `06_lab.png`
- Theme colours that suit it: background `#14101e`, text `#f2f2f2`, links `#a8e04a`.

## 6. Details

**Genre:** Action. **Made with:** Babylon.js.

**Tags** (itch allows 10): `survivors-like`, `roguelite`, `pixel-art`, `family-friendly`,
`3d`, `bullet-hell`, `mobile`, `singleplayer`, `funny`, `arcade`

**Inputs:** Keyboard, Mouse, Touchscreen. **Average session:** about 10 minutes a run.
**Languages:** English. **Content:** none to flag. Snacks pop into gems; no blood.

## 7. Generative AI disclosure (required on the edit page)

Answer **Yes** and tick:

- **Graphics**: the hero and snack sprites and the portraits were made with PixelLab
  (the props, bosses and the island are built in code).
- **Code**: much of the game code was written with an AI coding assistant.
- **Text**: menu and power text was drafted with an AI assistant and edited by Mark.

The music is Mark's own. The sound effects are made in code. Don't add the "AI Generated"
tag by hand; the form adds it.

## 8. Description (paste into the main description box)

> **Super Dude Danny has crash-landed on Jungle Island, and the snacks have taken over!**
>
> Apples, bananas, melons, tomatoes and spud buddies are marching out of the rainforest, and
> there are a LOT of them. Your gear fires on its own: you just move, dodge and grow stronger.
>
> - **Run through three zones** from morning to sunset, each one a fresh layout of cliffs,
>   ramps, rope bridges and treetop decks.
> - **Level up fast** and pick your powers: blasters, zappers, comets, grease trails and more.
>   Reroll, skip or banish the cards you don't want.
> - **Open chests** for new gear, and combine the right pair to EVOLVE a weapon.
> - **Beat the minibosses**, then climb the lost temple to face the **TEMPLE GUARDIAN**.
> - **Build up Danny's Lab** between runs with the gold you bring home.
>
> **How to play:** WASD (or the touch stick) to move, SPACE to hop (twice for a double hop),
> SHIFT to sprint, C to slide. Your weapons aim and fire by themselves.
>
> This is the Jungle Island Edition, a first look at the full game. More stages and heroes
> are on the way!

## 9. Before you hit Publish

- [ ] Play the uploaded build in itch's player on a computer and on a phone.
- [ ] Check the cover and screenshots show in the right order.
- [ ] Fill in the AI disclosure.
- [ ] Visibility: start as **Restricted** (only you) or **Draft**, play it there, then Public.
