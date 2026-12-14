# Restore points

Known-good versions of the game to return to if a direction does not work out. Each one is a
commit on `claude/portion-control-standalone`, so it stays in the history for good. Never rewrite
or force-push this branch.

## pre-pokebonk-v0.99.64 (Mark, 2026-12-15: "mark our last process before we brought in pokebonk, in case we need to go back")

- **Commit:** `cd6e59a`, "v0.99.64: HOTPLATE joins the game as a miniboss; the Labs snacks are
  pixel-painted".
- **Build:** `version.json` 0.99.64. The claude.ai page was at Version 80.
- **What the game was:**
  - 6 stages of 7:00, with Jungle Island as stage 2;
  - HOTPLATE as a miniboss, and the painted Labs snacks;
  - the console UI and Danny's Lab;
  - 139/139 in `tests/snack3d_acceptance.js`.
- **Everything after it, up to the PokéBonk comparison (`78e33c4`), is documents and tools only.**
  `git diff cd6e59a 78e33c4 -- src3d src play3d.html index.html version.json` is empty. The
  first homage code change comes after that.
- A local git tag `pre-pokebonk-v0.99.64` points at it. GitHub refuses tag pushes from these
  sessions, so this file is the durable record.

### How to go back

- **To look or play:**
  1. Run `git checkout cd6e59a` (a detached HEAD).
  2. Serve the repo and open `play3d.html`.
  3. Return with `git checkout claude/portion-control-standalone`.
- **To bring the game code back but keep the newer documents:** run
  `git checkout cd6e59a -- src3d src play3d.html index.html version.json mech.html tests tools/build_itch.sh`
  and commit it as a new version. Bump `PC_BUILD` past the current one, because the version
  number only goes up.
- **To undo particular homage changes:** run `git revert <commit>` for each one, newest first.
- **The claude.ai page:**
  1. Rebuild from the restored code with `bash tools/build_itch.sh`.
  2. Republish every file to https://claude.ai/artifact/6qeCV5Bjz9KDm5vU8kLSNp. The page's own
     version history also still holds Version 80.
