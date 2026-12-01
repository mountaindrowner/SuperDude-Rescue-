// items3d.js - ITEMS (v0.99.2, the Megabonk layer: "stacking passive
// relics found in chests, each with a visible effect"). Megabonk's rules,
// from public guides: items come mainly from chests, luck improves their
// quality, most STACK (each buffing mostly one stat), a few are capped.
// 21 ORIGINAL food / city items in four rarities. Treasure chests (gold)
// and challenge chests now give an ITEM (golden + elite chests keep giving
// weapon ranks and evolutions). Icons: PixelLab pixflux 48 px
// (assets/art/item_<id>.png). Rarity odds: S.ITEMS3D in tuning.js.
window.PC3 = window.PC3 || {};
(function () {
  var RAR = {
    common:    { name: 'COMMON',    col: '#cfd4e8' },
    rare:      { name: 'RARE',      col: '#35d0ff' },
    epic:      { name: 'EPIC',      col: '#b45ce8' },
    legendary: { name: 'LEGENDARY', col: '#f2c33c' },
  };
  PC3.ITEM_RAR = RAR;
  // stat helpers that survive the passives' recomputes (the shrine BOOSTS way)
  function dmg(st, f) { st.heroDmg *= f; st.dmgMult *= f; }
  function spd(st, f) { st.heroSpd *= f; st.spdMult *= f; }
  function cd(st, f) { st.heroCd *= f; st.cdMult *= f; }
  function area(st, f) { st.metaArea = (st.metaArea || 1) * f; st.areaMult *= f; }
  function pick(st, f) { st.metaPickup = (st.metaPickup || 1) * f; st.pickupMult *= f; }
  function hp(R, n) { var st = R.stats; st.metaHp = (st.metaHp || 0) + n; st.bonusHp += n; R.maxHp += n; R.hp += n; }
  // chance helpers: stacks add up with diminishing returns (1 - (1-p)^n)
  PC3.itemChance = function (R, id, p) { var n = R.items ? R.items[id] || 0 : 0; return n ? 1 - Math.pow(1 - p, n) : 0; };

  PC3.ITEMS = {
    // COMMON: one stat each
    penny:     { name: 'LUCKY PENNY',     rar: 'common', desc: 'Luck +10% (better cards and loot)', apply: function (R, st) { st.luck = (st.luck || 0) + 0.1; } },
    socks:     { name: 'SPEEDY SOCKS',    rar: 'common', desc: 'Move 7% faster',                    apply: function (R, st) { spd(st, 1.07); } },
    hotsauce:  { name: 'HOT SAUCE',       rar: 'common', desc: 'Everything hits 7% harder',          apply: function (R, st) { dmg(st, 1.07); } },
    oatmeal:   { name: 'OATMEAL BOWL',    rar: 'common', desc: '+15 max health',                     apply: function (R) { hp(R, 15); } },
    keychain:  { name: 'MAGNET KEYCHAIN', rar: 'common', desc: 'Pick up from 15% farther',           apply: function (R, st) { pick(st, 1.15); } },
    energybar: { name: 'ENERGY BAR',      rar: 'common', desc: 'Heal 0.25 health a second',          apply: function (R, st) { st.metaRegen = (st.metaRegen || 0) + 0.25; st.regen = (st.regen || 0) + 0.25; } },
    piggy:     { name: 'PIGGY BANK',      rar: 'common', desc: '+10% gold',                          apply: function (R, st) { st.greedMult = (st.greedMult || 1) * 1.1; } },
    mug:       { name: 'COFFEE MUG',      rar: 'common', desc: 'Weapons fire 5% sooner',             apply: function (R, st) { cd(st, 0.95); } },
    // RARE: a stat with a twist, or a proc
    icecube:   { name: 'ICE CUBE',        rar: 'rare', desc: '8% chance a hit FREEZES the snack',      apply: function () {} },
    cactus:    { name: 'CACTUS CUP',      rar: 'rare', desc: 'Snacks that bump you take 20 damage',  apply: function () {} },
    cookie:    { name: 'FORTUNE COOKIE',  rar: 'rare', desc: '+6% chance to CRIT (double damage)',    apply: function (R, st) { st.critChance = (st.critChance || 0) + 0.06; } },
    goldtooth: { name: 'GOLD TOOTH',      rar: 'rare', desc: '8% chance a KO drops a coin',           apply: function () {} },
    spoon:     { name: 'BIG SPOON',       rar: 'rare', desc: 'Blasts, rings and swings 12% bigger',   apply: function (R, st) { area(st, 1.12); } },
    bandage:   { name: 'BANDAGE ROLL',    rar: 'rare', desc: '15% chance a KO heals 2 health',        apply: function () {} },
    // EPIC: run-shaping
    ball:      { name: 'BOUNCY BALL',     rar: 'epic', desc: 'Every weapon fires +1 more',            apply: function (R, st) { st.extraProj = (st.extraProj || 0) + 1; } },
    pepper:    { name: 'GHOST PEPPER',    rar: 'epic', desc: '12% chance a KO EXPLODES',              apply: function () {} },
    key:       { name: 'SKELETON KEY',    rar: 'epic', desc: '20% chance a treasure chest is FREE',   apply: function () {} },
    cape:      { name: 'SUPER CAPE',      rar: 'epic', desc: '+12% damage and +8% speed',             apply: function (R, st) { dmg(st, 1.12); spd(st, 1.08); } },
    // LEGENDARY
    spatula:   { name: 'GOLDEN SPATULA',  rar: 'legendary', desc: '+25% damage and +10% crit chance', apply: function (R, st) { dmg(st, 1.25); st.critChance = (st.critChance || 0) + 0.1; } },
    propeller: { name: 'PROPELLER HAT',   rar: 'legendary', desc: 'One more hop in the air',          apply: function () {}, max: 2 },
    heart:     { name: 'CLOCKWORK HEART', rar: 'legendary', desc: 'Get back up once when you fall',    apply: function (R) { R.revives = (R.revives || 0) + 1; } },
  };
  PC3.itemIcon = function (id) { return 'item_' + id; };

  // roll a rarity (luck raises the rare side) then an item of it
  PC3.rollItem = function (R) {
    var W = PC.SNACK.ITEMS3D || { common: 60, rare: 28, epic: 10, legendary: 2, luckK: 1.5 }, luck = 1 + (R.stats.luck || 0) * (W.luckK || 1.5);
    var w = { common: W.common, rare: W.rare * luck, epic: W.epic * luck, legendary: W.legendary * luck }, tot = 0, r, k;
    for (k in w) tot += w[k];
    r = Math.random() * tot;
    var rar = 'common';
    for (k in w) { r -= w[k]; if (r <= 0) { rar = k; break; } }
    var pool = [];
    for (k in PC3.ITEMS) {
      var I = PC3.ITEMS[k];
      if (I.rar !== rar) continue;
      if (I.max && (R.items[k] || 0) >= I.max) continue;
      pool.push(k);
    }
    if (!pool.length) for (k in PC3.ITEMS) if (PC3.ITEMS[k].rar === 'common') pool.push(k);
    return pool[(Math.random() * pool.length) | 0];
  };
  PC3.giveItem = function (R, id) {
    var I = PC3.ITEMS[id];
    R.items[id] = (R.items[id] || 0) + 1;
    if (R.itemOrder.indexOf(id) < 0) R.itemOrder.push(id);
    I.apply(R, R.stats);
    R.hud.weapons(R, true);
    return I;
  };
})();
