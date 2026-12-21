// edition3d.js - WHICH GAME THIS BUILD IS (v0.99.71, Mark: "Removing all the maps except for the
// jungle and all the players except for Super Dude Danny, and put it on itch").
// The full game leaves PC3.EDITION null. tools/build_itch.sh with EDITION=jungle rewrites this
// file inside its zip to the JUNGLE EDITION: only Jungle Island in the stage picker and only
// Danny in the hero picker (front3d filters both; everything else stays in the code, unused).
// ?dev=1&edition=jungle shows the edition in a dev build.
window.PC3 = window.PC3 || {};
PC3.EDITIONS = {
  jungle: { id: 'jungle', name: 'JUNGLE ISLAND EDITION', stages: ['jungle'], heroes: ['danny'],
    // the stage cards' lines for this edition (the full game's compare it to Main Street)
    lines: { jungle: 'A chocolate island! Base camp, the treetop village, the idol plaza, the fudge volcano and the lost temple. Beat the TEMPLE GUARDIAN.' } },
};
PC3.EDITION = null;
(function () {
  var m = /[?&]dev=1\b/.test(location.search) && /[?&]edition=(\w+)/.exec(location.search);
  if (m && PC3.EDITIONS[m[1]]) PC3.EDITION = PC3.EDITIONS[m[1]];
})();
