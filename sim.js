const Sim = (() => {
  const INKS = {
    E: { name: 'Fire', verb: 'burns', beats: 'H' },
    H: { name: 'Life', verb: 'blocks', beats: 'W' },
    W: { name: 'Wind', verb: 'wears down', beats: 'G' },
    G: { name: 'Earth', verb: 'grounds', beats: 'Z' },
    Z: { name: 'Lightning', verb: 'shocks', beats: 'T' },
    T: { name: 'Water', verb: 'puts out', beats: 'E' },
    L: { name: 'Light', verb: 'lights up', beats: 'D' },
    D: { name: 'Dark', verb: 'swallows', beats: 'L' }
  };
  const factor = (a, b) => INKS[a].beats === b ? 2 : INKS[b].beats === a ? .5 : 1;
  const matchup = k => ({ strong: INKS[k].beats, weak: Object.keys(INKS).find(x => INKS[x].beats === k) });
  const RULES = { safe: 4, hp: 24, tough: 5, hand: 4, deck: 15, grow: 5, ink: 8, tearFrom: 14, copies: 3 };
  const STATUS = {
    daze: 'Dazed', slow: 'Slowed', quick: 'Quick', rally: 'Rallied',
    sag: 'Sagging', ward: 'Warded', bleed: 'Fraying', open: 'Seen'
  };

  const C = (id, creature, n, ink, z, p, s, ...fx) => ({ id, c: creature, n, ink, z, p, s, fx });
  const bite = (...a) => ({ t: 'bite', do: a });
  const guard = (...a) => ({ t: 'guard', do: a });
  const show = (...a) => ({ t: 'show', do: a });
  const miss = (...a) => ({ t: 'miss', do: a });
  const burst = (cost, ...a) => ({ t: 'burst', cost, do: a });
  const when = (cond, f) => ({ ...f, if: cond });

  const CARDS = [
    C('kiln1', 'kilnback', 'Slow Bake', 'E', 'GG.F', 3, 1, guard(['ink', 'E', 1])),
    C('kiln2', 'kilnback', 'Chimney Cough', 'E', 'F.GG', 3, 2, guard(['foe', 'bleed', 2])),
    C('kiln3', 'kilnback', 'Crack the Oven', 'E', 'GFGF', 4, 1, burst({ E: 1, B: 2 }, ['bite', 3])),
    C('kiln4', 'kilnback', 'Warm Bricks', 'E', 'G.GF', 3, 1, guard(['me', 'rally', 1])),
    C('kiln5', 'kilnback', 'Stoke Up', 'E', 'F.FG', 3, 1, show(['ink', 'E', 1])),
    C('moth1', 'singemoth', 'Wing Sparks', 'E', 'F.F.', 2, 5, bite(['foe', 'bleed', 2])),
    C('moth2', 'singemoth', 'Drawn to It', 'E', '.FF.', 3, 4, show(['hurt', 1])),
    C('moth3', 'singemoth', 'Lamp Swarm', 'E', 'FF.F', 2, 4, burst({ E: 1, B: 1 }, ['foe', 'bleed', 3])),
    C('moth4', 'singemoth', 'Dusty Wings', 'E', '..FF', 2, 5, bite(['foe', 'sag', 1])),
    C('moth5', 'singemoth', 'Into the Flame', 'E', 'FF.F', 3, 5, burst({ E: 1, B: 1 }, ['bite', 3], ['hurt', 2])),
    C('mant1', 'strikemantis', 'Struck Match', 'E', 'FF..', 3, 4, when('first', bite(['stagger', 1]))),
    C('mant2', 'strikemantis', 'Whole Matchbox', 'E', 'F..F', 2, 3, burst({ E: 1, B: 1 }, ['form', 'FFFF'])),
    C('mant3', 'strikemantis', 'Burnt Fingers', 'E', 'FF.F', 3, 3, miss(['hurt', 2])),
    C('mant4', 'strikemantis', 'Strike Anywhere', 'E', '.F.F', 3, 3, show(['first'])),
    C('mant5', 'strikemantis', 'Long Burn', 'E', 'F.FF', 3, 3, burst({ E: 2 }, ['foe', 'bleed', 4])),
    C('ram1', 'brazenhorn', 'Furnace Charge', 'E', 'FG.F', 3, 2, when('behind', show(['bite', 1]))),
    C('ram2', 'brazenhorn', 'Brass Forehead', 'E', 'GF.G', 3, 2, guard(['foe', 'slow', 1])),
    C('ram3', 'brazenhorn', 'Red Hot Stampede', 'E', 'FF.F', 4, 2, burst({ E: 2, B: 2 }, ['bite', 2], ['pierce'])),
    C('ram4', 'brazenhorn', 'Head Down', 'E', 'F.GF', 3, 2, miss(['me', 'ward', 1])),
    C('ram5', 'brazenhorn', 'Clang', 'E', 'GFG.', 3, 2, guard(['jab', 1], ['foe', 'sag', 1])),
    C('fox1', 'cinderfox', 'Tail Alight', 'E', 'F..F', 3, 4, bite(['foe', 'bleed', 1])),
    C('fox2', 'cinderfox', 'Snug as Coal', 'E', '.GF.', 3, 4, show(['ink', 'E', 1])),
    C('fox3', 'cinderfox', 'Quick Singe', 'E', 'FF..', 2, 5, when('ahead', show(['bite', 1]))),
    C('fox4', 'cinderfox', 'Smoke Trail', 'E', 'F.GF', 2, 4, miss(['me', 'ward', 2])),
    C('fox5', 'cinderfox', 'Nine Embers', 'E', 'FF.F', 3, 4, burst({ E: 1, B: 2 }, ['bite', 2], ['foe', 'bleed', 2])),

    C('frog1', 'puddlejack', 'Hop In', 'T', '.F.F', 3, 4, bite(['heal', 1])),
    C('frog2', 'puddlejack', 'Tea Break', 'T', 'G.GF', 2, 2, show(['heal', 1]), guard(['heal', 2])),
    C('frog3', 'puddlejack', 'Monsoon Leap', 'T', 'F.FG', 3, 4, burst({ T: 1, B: 1 }, ['heal', 4])),
    C('frog4', 'puddlejack', 'Lily Pad Nap', 'T', 'GF..', 3, 3, guard(['heal', 1])),
    C('frog5', 'puddlejack', 'Splash Landing', 'T', '.FFG', 3, 2, bite(['foe', 'slow', 1])),
    C('angl1', 'lanternjaw', 'Follow the Light', 'T', '.FF.', 3, 2, bite(['foe', 'slow', 1])),
    C('angl2', 'lanternjaw', 'Lamp in the Dark', 'T', 'G..F', 3, 3, show(['foe', 'open', 2])),
    C('angl3', 'lanternjaw', 'Swallow Whole', 'T', '.FFG', 4, 1, burst({ T: 1, B: 1 }, ['bite', 2], ['drain'])),
    C('angl4', 'lanternjaw', 'Bob and Wait', 'T', 'G.F.', 3, 3, when('last', bite(['heal', 2]))),
    C('angl5', 'lanternjaw', 'Deep Water Grin', 'T', 'F.FF', 3, 2, burst({ T: 1, B: 1 }, ['mirror'])),
    C('blot1', 'blotterpus', 'Spilled Well', 'T', 'F.GF', 2, 3, bite(['spill', 2])),
    C('blot2', 'blotterpus', 'Eight Pens', 'T', 'FFF.', 2, 3, bite(['ink', 'T', 1])),
    C('blot3', 'blotterpus', 'Black Cloud', 'T', 'GF.G', 2, 4, burst({ T: 1, B: 1 }, ['foe', 'daze', 1], ['foe', 'sag', 1])),
    C('blot4', 'blotterpus', 'Sticky Fingers', 'T', '..FF', 2, 4, bite(['steal', 1])),
    C('blot5', 'blotterpus', 'Ink Storm', 'T', 'FF.F', 2, 4, burst({ T: 1, B: 2 }, ['spill', 4], ['bite', 2])),
    C('tusk1', 'tuskberg', 'Cold Shoulder', 'T', 'GGF.', 3, 1, guard(['me', 'ward', 2])),
    C('tusk2', 'tuskberg', 'Calving Ice', 'T', '..FF', 4, 1),
    C('tusk3', 'tuskberg', 'Glacier Lean', 'T', 'GFGG', 4, 1, burst({ T: 1, B: 2 }, ['me', 'ward', 3], ['foe', 'slow', 1])),
    C('tusk4', 'tuskberg', 'Frozen Stiff', 'T', 'G.FG', 2, 1, show(['me', 'ward', 1])),
    C('tusk5', 'tuskberg', 'Ice Shelf', 'T', 'FG.G', 4, 1, guard(['foe', 'slow', 1])),
    C('para1', 'parasoljelly', 'Drift By', 'T', 'F.F.', 2, 4, bite(['foe', 'sag', 1])),
    C('para2', 'parasoljelly', 'Rain or Shine', 'T', '.GF.', 3, 3, show(['heal', 1])),
    C('para3', 'parasoljelly', 'Trailing Strings', 'T', 'F.FF', 2, 3, bite(['foe', 'bleed', 2])),
    C('para4', 'parasoljelly', 'Folded Shut', 'T', 'GG.F', 3, 2, show(['sturdy']), guard(['heal', 1])),
    C('para5', 'parasoljelly', 'Turn Inside Out', 'T', 'GF.F', 3, 3, burst({ T: 1, B: 1 }, ['form', 'GGGG'], ['jab', 3])),

    C('boar1', 'brambleboar', 'Hedge Rush', 'H', 'F.F.', 3, 3, bite(['ink', 'H', 1])),
    C('boar2', 'brambleboar', 'Prickly Mood', 'H', 'GG.F', 2, 2, guard(['jab', 2])),
    C('boar3', 'brambleboar', 'Overgrown', 'H', 'FF.G', 4, 3, burst({ H: 1, B: 2 }, ['bitePer', 'B'])),
    C('boar4', 'brambleboar', 'Burr Coat', 'H', 'G.FG', 2, 2, guard(['foe', 'bleed', 1])),
    C('boar5', 'brambleboar', 'Out of the Hedge', 'H', 'F.FF', 3, 3, burst({ H: 1, B: 1 }, ['pierce'], ['heal', 2])),
    C('snap1', 'snapdragonet', 'Pollen Sneeze', 'H', '.F.F', 2, 4, bite(['foe', 'daze', 1])),
    C('snap2', 'snapdragonet', 'Deep Roots', 'H', 'G.FG', 2, 2, show(['ink', 'H', 1])),
    C('snap3', 'snapdragonet', 'Full Bloom', 'H', 'F.FF', 2, 3, burst({ H: 1, B: 1 }, ['drain'])),
    C('snap4', 'snapdragonet', 'Sweet Scent', 'H', 'F..F', 3, 3, show(['foe', 'open', 1])),
    C('snap5', 'snapdragonet', 'Seed Burst', 'H', '.FFG', 2, 3, miss(['jab', 2])),
    C('stum1', 'oldstump', 'Knothole Stare', 'H', 'G.GF', 3, 1, guard(['heal', 2])),
    C('stum2', 'oldstump', 'Fallen Bough', 'H', 'FF..', 3, 1, bite(['stagger', 1], ['heal', 1])),
    C('stum3', 'oldstump', 'Hundred Rings', 'H', 'GFGF', 4, 1, burst({ H: 1, B: 2 }, ['heal', 3], ['me', 'ward', 2])),
    C('stum4', 'oldstump', 'Mossy Side', 'H', '.GGF', 3, 1, show(['heal', 1])),
    C('stum5', 'oldstump', 'Old Growth', 'H', 'GF.F', 4, 1, burst({ H: 1, B: 1 }, ['keep'], ['heal', 3])),
    C('stag1', 'sirstagbug', 'Tiny Joust', 'H', '.FG.', 4, 4),
    C('stag2', 'sirstagbug', 'Shell Salute', 'H', 'GFG.', 3, 3, guard(['me', 'rally', 1])),
    C('stag3', 'sirstagbug', 'Lift and Throw', 'H', 'FG.F', 4, 3, burst({ H: 1, B: 1 }, ['pierce'], ['bite', 1])),
    C('stag4', 'sirstagbug', 'Polished Horns', 'H', 'FF..', 3, 3, when('first', bite(['me', 'ward', 2]))),
    C('stag5', 'sirstagbug', 'Beetle Brace', 'H', 'G.GF', 4, 2, guard(['me', 'quick', 1])),
    C('bear1', 'mossbear', 'Big Yawn', 'H', '.FF.', 4, 1),
    C('bear2', 'mossbear', 'Berry Break', 'H', 'F.G.', 3, 2, bite(['heal', 2])),
    C('bear3', 'mossbear', 'Sore Head', 'H', 'F..F', 3, 2, when('behind', show(['bite', 1]))),
    C('bear4', 'mossbear', 'Winter Sleep', 'H', 'GG.F', 3, 1, show(['heal', 1]), guard(['heal', 1])),
    C('bear5', 'mossbear', 'Woken Too Soon', 'H', 'FF.F', 4, 2, burst({ H: 1, B: 2 }, ['fallen'], ['bite', 1])),

    C('owl1', 'hushowl', 'Silent Pass', 'D', 'F..F', 3, 5),
    C('owl2', 'hushowl', 'Wide Awake', 'D', 'GF..', 3, 4, show(['foe', 'open', 2])),
    C('owl3', 'hushowl', 'Midnight Hush', 'D', '.FGF', 4, 4, burst({ D: 1, B: 1 }, ['foe', 'daze', 2])),
    C('owl4', 'hushowl', 'Head Turn', 'D', 'G.F.', 3, 4, show(['foe', 'open', 1])),
    C('owl5', 'hushowl', 'Feather Fall', 'D', 'F.FF', 2, 4, miss(['foe', 'daze', 1])),
    C('spid1', 'weftspinner', 'Loose Thread', 'D', 'F.G.', 3, 3, bite(['spill', 1], ['foe', 'bleed', 1])),
    C('spid2', 'weftspinner', 'Caught in It', 'D', 'G.GF', 2, 2, guard(['foe', 'slow', 1], ['foe', 'sag', 1])),
    C('spid3', 'weftspinner', 'Parcel Up', 'D', '.F.F', 4, 3, burst({ D: 1, B: 1 }, ['first'], ['stagger', 9])),
    C('spid4', 'weftspinner', 'Dropped Stitch', 'D', '.FF.', 3, 3, bite(['foe', 'slow', 1])),
    C('spid5', 'weftspinner', 'Whole Cloth', 'D', 'FG.F', 3, 3, burst({ D: 1, B: 2 }, ['foe', 'sag', 2], ['drain'])),
    C('cat1', 'crescat', 'Nine to Go', 'D', 'FF..', 2, 5, when('low', show(['bite', 2]))),
    C('cat2', 'crescat', 'Pocket Theft', 'D', '.F.F', 2, 5, bite(['steal', 1])),
    C('cat3', 'crescat', 'Vanishing Grin', 'D', 'F.FF', 2, 5, burst({ D: 1, B: 1 }, ['me', 'ward', 3])),
    C('cat4', 'crescat', 'Soft Paws', 'D', 'F..F', 2, 5, bite(['me', 'quick', 1])),
    C('cat5', 'crescat', 'Always Lands Up', 'D', 'FF.F', 2, 5, burst({ D: 1, B: 1 }, ['keep'], ['bite', 1])),
    C('bell1', 'bellwraith', 'Toll Once', 'D', 'G.F.', 3, 2, bite(['foe', 'sag', 1])),
    C('bell2', 'bellwraith', 'Echo', 'D', 'F.GG', 2, 2, guard(['jab', 1], ['ink', 'D', 1])),
    C('bell3', 'bellwraith', 'Thirteenth Chime', 'D', '.FFG', 3, 2, burst({ D: 1, B: 2 }, ['jab', 6])),
    C('bell4', 'bellwraith', 'Cold Draft', 'D', '.FG.', 3, 3, when('last', bite(['jab', 2]))),
    C('bell5', 'bellwraith', 'Old Echo', 'D', 'GF.G', 3, 2, show(['foe', 'sag', 1])),
    C('bat1', 'moonbat', 'Upside Down', 'D', '..FF', 3, 4, bite(['spill', 1])),
    C('bat2', 'moonbat', 'Blind Luck', 'D', 'F..F', 4, 2, miss(['hurt', 1])),
    C('bat3', 'moonbat', 'Little Nip', 'D', '.FF.', 3, 4, show(['drain'])),
    C('bat4', 'moonbat', 'Wing Cloak', 'D', 'GG.F', 3, 3, guard(['steal', 1])),
    C('bat5', 'moonbat', 'Eclipse', 'D', 'F.FF', 3, 3, burst({ D: 1, B: 2 }, ['prism'])),

    C('cran1', 'thouscrane', 'First Fold', 'W', 'F.F.', 3, 4),
    C('cran2', 'thouscrane', 'Wish Upon', 'W', 'G..F', 3, 4, bite(['heal', 2])),
    C('cran3', 'thouscrane', 'Thousandth Fold', 'W', 'F.FG', 4, 5, burst({ W: 1, B: 3 }, ['bite', 2], ['heal', 4])),
    C('cran4', 'thouscrane', 'Crisp Crease', 'W', '.FF.', 3, 4, when('first', bite(['ink', 'W', 1]))),
    C('cran5', 'thouscrane', 'Unfold', 'W', 'FG.F', 3, 4, burst({ W: 1, B: 1 }, ['form', 'FFFF'])),
    C('crab1', 'scissorcrab', 'Snip', 'G', 'F..F', 3, 3, bite(['spill', 1])),
    C('crab2', 'scissorcrab', 'Along the Line', 'G', 'FG.G', 3, 2, guard(['me', 'rally', 1])),
    C('crab3', 'scissorcrab', 'Shears Wide', 'G', 'FF.F', 2, 3, burst({ G: 1, B: 2 }, ['pierce'], ['bite', 2])),
    C('crab4', 'scissorcrab', 'Sideways', 'G', '.F.F', 3, 3, show(['me', 'quick', 1])),
    C('crab5', 'scissorcrab', 'Rusty Hinge', 'G', 'GFF.', 3, 1, bite(['foe', 'bleed', 1])),
    C('snai1', 'weightsnail', 'Hold the Page', 'G', 'GGG.', 1, 1, guard(['heal', 1], ['me', 'rally', 1])),
    C('snai2', 'weightsnail', 'Glass Dome', 'G', 'GG.F', 2, 1, show(['me', 'ward', 1])),
    C('snai3', 'weightsnail', 'Slow and Heavy', 'G', '.F.F', 4, 1, miss(['me', 'rally', 1])),
    C('snai4', 'weightsnail', 'Take Your Time', 'G', 'G.GF', 3, 1, when('last', bite(['heal', 2]))),
    C('snai5', 'weightsnail', 'Full Weight', 'G', '.FFG', 4, 1, burst({ G: 1, B: 1 }, ['bite', 1], ['me', 'ward', 3])),
    C('wyrm1', 'bookwyrm', 'Chew the Margins', 'L', 'FG.F', 2, 3, bite(['spill', 1], ['heal', 1])),
    C('wyrm2', 'bookwyrm', 'Footnote', 'L', 'G.FG', 2, 2, guard(['foe', 'daze', 1])),
    C('wyrm3', 'bookwyrm', 'The Last Chapter', 'L', '.FFF', 3, 2, burst({ L: 1, B: 3 }, ['form', 'FFFF'], ['bite', 2])),
    C('wyrm4', 'bookwyrm', 'Dog-Eared', 'L', 'GF..', 3, 3, bite(['ink', 'L', 1])),
    C('wyrm5', 'bookwyrm', 'Read Aloud', 'L', 'FG.F', 3, 3, burst({ L: 1, B: 1 }, ['foe', 'open', 2], ['bite', 2])),

    C('mole1', 'spademole', 'Dig In', 'G', 'GF.G', 2, 2, guard(['ink', 'G', 1])),
    C('mole2', 'spademole', 'Mound Ambush', 'G', '.FF.', 3, 3, when('behind', show(['bite', 1]))),
    C('mole3', 'spademole', 'Cave In', 'G', 'F.FG', 4, 2, burst({ G: 1, B: 1 }, ['bite', 1], ['foe', 'daze', 1])),
    C('mole4', 'spademole', 'Loose Soil', 'G', 'F..F', 3, 2, bite(['foe', 'sag', 1])),
    C('mole5', 'spademole', 'Buried Treasure', 'G', 'GF.F', 3, 2, burst({ G: 1 }, ['ink', 'G', 2], ['heal', 2])),
    C('golm1', 'cobblegolem', 'Stand Fast', 'G', 'GG.F', 3, 1, show(['sturdy'])),
    C('golm2', 'cobblegolem', 'Loose Rubble', 'G', 'F.GF', 3, 1, guard(['jab', 2])),
    C('golm3', 'cobblegolem', 'Landslide', 'G', 'GFF.', 4, 1, burst({ G: 1, B: 2 }, ['form', 'FFFF'])),
    C('golm4', 'cobblegolem', 'Cornerstone', 'G', 'G.FG', 3, 1, guard(['me', 'ward', 1])),
    C('golm5', 'cobblegolem', 'Paving Stones', 'G', 'FGGF', 3, 1, guard(['foe', 'sag', 1])),
    C('dill1', 'bouldillo', 'Roll Up', 'G', 'GG.F', 3, 2),
    C('dill2', 'bouldillo', 'Downhill', 'G', 'F.F.', 3, 3, when('ahead', show(['bite', 1]))),
    C('dill3', 'bouldillo', 'Bounce Off', 'G', 'G.GF', 2, 3, guard(['jab', 1], ['me', 'quick', 1])),
    C('dill4', 'bouldillo', 'Thick Skin', 'G', 'FG.F', 3, 2, when('weak', show(['bite', 2]))),
    C('dill5', 'bouldillo', 'Boulder Season', 'G', 'FF.F', 4, 2, burst({ G: 1, B: 2 }, ['keep'], ['pierce'])),

    C('goos1', 'gustgoose', 'Honk', 'W', 'F.F.', 2, 5, bite(['foe', 'sag', 1])),
    C('goos2', 'gustgoose', 'Tailwind', 'W', '.F.F', 3, 4, bite(['me', 'quick', 1])),
    C('goos3', 'gustgoose', 'Skein Dive', 'W', 'FF.F', 3, 5, burst({ W: 1, B: 1 }, ['first'], ['bite', 1])),
    C('goos4', 'gustgoose', 'Hiss', 'W', 'FF..', 2, 5, show(['foe', 'sag', 1])),
    C('goos5', 'gustgoose', 'Follow My Lead', 'W', 'F.FG', 2, 4, bite(['me', 'rally', 1])),
    C('kite1', 'kitesprite', 'Loose String', 'W', '.FF.', 2, 5, bite(['ink', 'W', 1])),
    C('kite2', 'kitesprite', 'Slipstream', 'W', 'G.F.', 3, 4, guard(['me', 'quick', 1])),
    C('kite3', 'kitesprite', 'Updraft', 'W', 'F..F', 3, 5, burst({ W: 1, B: 1 }, ['pierce'], ['heal', 2])),
    C('kite4', 'kitesprite', 'Snagged', 'W', 'F..G', 3, 4, guard(['ink', 'W', 1])),
    C('kite5', 'kitesprite', 'Cut the String', 'W', 'F.FF', 2, 5, burst({ W: 1, B: 1 }, ['first'], ['bite', 1], ['foe', 'bleed', 2])),
    C('mill1', 'whirlimill', 'Slow Turn', 'W', 'G.GF', 3, 2, show(['ink', 'W', 1])),
    C('mill2', 'whirlimill', 'Four Blades', 'W', 'F.FG', 2, 3, when('edge', show(['bite', 2]))),
    C('mill3', 'whirlimill', 'Gale Warning', 'W', 'FG.F', 3, 3, burst({ W: 1, B: 1 }, ['spill', 4], ['bite', 2])),
    C('mill4', 'whirlimill', 'Creaky Door', 'W', 'GF.G', 3, 2, guard(['me', 'quick', 1])),
    C('mill5', 'whirlimill', 'Grindstone', 'W', '.FGF', 3, 2, bite(['foe', 'bleed', 1])),
    C('drak1', 'ribbondrake', 'Long Ribbon', 'W', 'F.F.', 3, 3, bite(['foe', 'slow', 1])),
    C('drak2', 'ribbondrake', 'Loop the Loop', 'W', '.F.F', 3, 4, miss(['me', 'rally', 1])),
    C('drak3', 'ribbondrake', 'Cloud Nap', 'W', 'G.F.', 3, 3, show(['me', 'ward', 1])),
    C('drak4', 'ribbondrake', 'Whip Crack', 'W', 'F.FF', 2, 4, when('first', bite(['stagger', 2]))),
    C('drak5', 'ribbondrake', 'Parade Day', 'W', 'FF.F', 3, 4, burst({ W: 1, B: 2 }, ['bitePer', 'B'], ['heal', 2])),

    C('hart1', 'candlehart', 'Soft Glow', 'L', 'F.G.', 3, 4, show(['heal', 1])),
    C('hart2', 'candlehart', 'Light the Way', 'L', '.F.F', 3, 4, show(['foe', 'open', 1])),
    C('hart3', 'candlehart', 'Every Candle Lit', 'L', 'F.FF', 2, 4, burst({ L: 1, B: 2 }, ['prism'])),
    C('hart4', 'candlehart', 'Candle Stub', 'L', 'F..F', 3, 3, miss(['heal', 2])),
    C('hart5', 'candlehart', 'Wax Seal', 'L', 'G.FG', 3, 3, guard(['me', 'ward', 1])),
    C('lion1', 'sunmane', 'Morning Stretch', 'L', 'FF..', 3, 3, bite(['me', 'rally', 1])),
    C('lion2', 'sunmane', 'Noon Glare', 'L', 'GF.F', 3, 2, show(['foe', 'sag', 1])),
    C('lion3', 'sunmane', 'Pride of the Sun', 'L', 'FG.F', 4, 3, burst({ L: 1, B: 1 }, ['bite', 1], ['heal', 3])),
    C('lion4', 'sunmane', 'Sun Nap', 'L', '.GF.', 3, 3, guard(['heal', 2])),
    C('lion5', 'sunmane', 'Golden Hour', 'L', 'F.FF', 3, 3, burst({ L: 2 }, ['heal', 5])),
    C('crow1', 'dawncrower', 'First Light', 'L', 'F..F', 2, 5, when('first', bite(['heal', 2]))),
    C('crow2', 'dawncrower', 'Early Riser', 'L', '.FG.', 3, 5),
    C('crow3', 'dawncrower', 'Wake-Up Call', 'L', 'G.FF', 2, 4, burst({ L: 1, B: 1 }, ['foe', 'daze', 1], ['bite', 1])),
    C('crow4', 'dawncrower', 'Peck', 'L', 'F.F.', 3, 4, when('first', bite(['jab', 1]))),
    C('crow5', 'dawncrower', 'Ruffled', 'L', 'F.FG', 2, 4, when('behind', show(['bite', 2]))),
    C('bee1', 'glowbee', 'Busy Day', 'L', 'F..F', 2, 5, bite(['ink', 'L', 1])),
    C('bee2', 'glowbee', 'Small Sting', 'L', '.FF.', 3, 5, bite(['hurt', 1])),
    C('bee3', 'glowbee', 'Honey Jar', 'L', 'G..F', 3, 3, show(['heal', 2])),
    C('bee4', 'glowbee', 'Hum Along', 'L', 'F.GF', 2, 4, show(['me', 'rally', 1])),
    C('bee5', 'glowbee', 'Whole Hive', 'L', 'FFF.', 2, 5, burst({ L: 1, B: 2 }, ['form', 'FFFF'], ['jab', 2])),

    C('hare1', 'jolthare', 'Static Fur', 'Z', 'F..F', 2, 5, show(['jab', 1])),
    C('hare2', 'jolthare', 'Quick as a Flash', 'Z', 'F.F.', 3, 5, miss(['me', 'quick', 1])),
    C('hare3', 'jolthare', 'Struck Twice', 'Z', 'FF.F', 3, 5, burst({ Z: 1, B: 1 }, ['jab', 3])),
    C('hare4', 'jolthare', 'Foot Tap', 'Z', '.F.F', 3, 4, show(['me', 'quick', 1])),
    C('hare5', 'jolthare', 'Zigzag', 'Z', 'F.F.', 3, 5, show(['pierce'])),
    C('jar1', 'stormjar', 'Loose Lid', 'Z', 'GG.F', 2, 2, guard(['jab', 1])),
    C('jar2', 'stormjar', 'Bottled Storm', 'Z', 'G.GF', 2, 2, show(['ink', 'Z', 1]), guard(['ink', 'Z', 1])),
    C('jar3', 'stormjar', 'Unscrew', 'Z', 'GF.F', 3, 2, burst({ Z: 1, B: 2 }, ['jab', 2], ['bitePer', 'B'])),
    C('jar4', 'stormjar', 'Cork Pop', 'Z', 'F..G', 4, 2, bite(['jab', 1])),
    C('jar5', 'stormjar', 'Eye of the Storm', 'Z', 'GF.F', 3, 2, burst({ Z: 1, B: 1 }, ['mirror'], ['first'])),
    C('drum1', 'drumulus', 'Low Rumble', 'Z', 'F.G.', 4, 2),
    C('drum2', 'drumulus', 'Drum Roll', 'Z', 'F.GF', 2, 3, bite(['me', 'rally', 1])),
    C('drum3', 'drumulus', 'Thunderclap', 'Z', 'FG.F', 3, 2, burst({ Z: 1, B: 1 }, ['foe', 'daze', 1], ['stagger', 2])),
    C('drum4', 'drumulus', 'Off Beat', 'Z', '.FF.', 3, 2, when('last', bite(['me', 'rally', 2]))),
    C('drum5', 'drumulus', 'Rolling Thunder', 'Z', 'F.FF', 3, 2, burst({ Z: 1, B: 2 }, ['jab', 3], ['me', 'rally', 2])),
    C('coil1', 'coilcobra', 'Live Wire', 'Z', 'F.F.', 2, 4, bite(['jab', 1])),
    C('coil2', 'coilcobra', 'Short Circuit', 'Z', 'G..F', 3, 4, bite(['spill', 2])),
    C('coil3', 'coilcobra', 'Full Charge', 'Z', '.FFG', 4, 3, burst({ Z: 1, B: 1 }, ['first'], ['pierce'])),
    C('coil4', 'coilcobra', 'Static Hiss', 'Z', 'FF..', 3, 3, show(['spill', 1])),
    C('coil5', 'coilcobra', 'Plugged In', 'Z', 'FG.F', 2, 4, bite(['ink', 'Z', 2])),
    C('tin1', 'tintoy', 'Wound Up', 'Z', 'F.F.', 3, 3, show(['ink', 'Z', 1])),
    C('tin2', 'tintoy', 'Stiff Walk', 'Z', 'GF.G', 3, 2, miss(['me', 'rally', 1])),
    C('tin3', 'tintoy', 'Loose Screw', 'Z', '..FF', 2, 3, bite(['foe', 'daze', 1])),
    C('tin4', 'tintoy', 'Spare Parts', 'Z', 'F.GF', 2, 3, show(['fallen'])),
    C('tin5', 'tintoy', 'Overwound', 'Z', 'FF.F', 3, 4, burst({ Z: 1, B: 1 }, ['bite', 4], ['hurt', 3]))
  ];
  const RARES = 'kiln3 ram3 angl3 tusk3 boar3 stum3 stag3 owl3 spid3 bell3 cran3 crab3 wyrm3 mole3 golm3 goos3 mill3 hart3 lion3 hare3 jar3 coil3 moth5 mant5 angl5 blot5 boar5 stum5 spid5 cat5 cran5 kite5 snai5 mole5 wyrm5 lion5 jar5 drum5 fox5 para5 bear5 bat5 drak5 dill5 bee5 tin5'.split(' ');
  const UNCOMMONS = 'kiln2 mant2 mant3 ram2 angl2 blot2 blot3 snap1 stag2 stum1 owl2 spid2 cat2 bell2 cran2 crab2 snai1 wyrm2 golm2 kite3 mill2 lion2 crow3 jar2 drum3 coil2 kiln5 ram5 frog5 tusk5 snap5 stag5 owl5 bell5 goos5 mill5 crab5 golm5 hart5 crow5 hare5 coil5 fox4 para3 para4 bear4 bat3 bat4 drak4 dill3 dill4 bee3 bee4 tin4'.split(' ');
  for (const c of CARDS) c.r = RARES.includes(c.id) ? 'R' : UNCOMMONS.includes(c.id) ? 'U' : 'C';
  const RARITY = { C: 'Common', U: 'Uncommon', R: 'Rare' };
  const ECON = { price: 10, sure: 5, scrap: { C: 1, U: 2, R: 3 }, stat: 3, skill: 5, ups: 3, box: 10, boxSize: 3, slot: 15, slotStep: 5, win: 40, step: 10, volume: 5, rare: .2, shiny: { three: .01, two: .1, one: .25 }, pity: 5, packsMidRun: false };
  const byId = Object.fromEntries(CARDS.map(c => [c.id, c]));
  const TOP = { p: 6, s: 6 };
  const SKILLS = {
    A: bite(['heal', 1]), B: bite(['foe', 'bleed', 2]), C: bite(['foe', 'slow', 1]), D: bite(['foe', 'sag', 1]),
    E: bite(['spill', 1]), F: bite(['stagger', 1]), G: guard(['heal', 2]), H: guard(['jab', 1]),
    I: guard(['me', 'rally', 1]), J: guard(['me', 'ward', 2]), K: show(['foe', 'open', 2]), L: show(['me', 'ward', 1]),
    M: show(['ink', 'own', 1]), N: miss(['me', 'rally', 1]), O: show(['sturdy'])
  };
  const SUFFIX = { A: 'Feeding', B: 'Fraying', C: 'Slowing', D: 'Weakness', E: 'Spilling', F: 'Stagger', G: 'Mending', H: 'Thorns', I: 'Rallying', J: 'Shelter', K: 'Sight', L: 'Warding', M: 'Ink', N: 'Grit', O: 'Resistance' };
  function epithet(u) {
    const a = [['Power', u.b], ['Speed', u.s], ['Guard', u.g.length], [SUFFIX[u.x], u.x ? 1 : 0]].filter(x => x[1]).sort((x, y) => y[1] - x[1]).map(([k, n]) => n > 1 ? `${k} ${n}` : k);
    return 'of ' + (a.length > 1 ? `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}` : a[0]);
  }
  const NO_STACK = ['slow', 'sag', 'rally', 'open'];
  const base = id => id.split('-')[0];
  const parts = id => {
    const m = /^([a-z]+\d)(?:-(z?)(b*)(s*)(\d*)([A-Z]?))?$/.exec(id);
    return m && Object.hasOwn(byId, m[1]) ? { id: m[1], z: m[2] || '', b: (m[3] || '').length, s: (m[4] || '').length, g: [...(m[5] || '')].map(Number), x: m[6] || '' } : null;
  };
  const join = u => { const t = u.z + 'b'.repeat(u.b) + 's'.repeat(u.s) + [...u.g].sort().join('') + u.x; return t ? `${u.id}-${t}` : u.id; };
  const total = u => u.b + u.s + u.g.length + (u.x ? 1 : 0);
  const shape = u => [...byId[u.id].z].map((k, i) => u.g.includes(i) ? 'G' : k).join('');
  const bites = c => c.z.includes('F') || c.fx.some(f => f.do.some(o => o[0] === 'form'));
  function fits(c, k) {
    const f = SKILLS[k], [op, x] = f.do[0], self = op === 'me' || op === 'foe';
    if ((f.t === 'bite' || f.t === 'miss') && !bites(c)) return false;
    if (f.t === 'guard' && !c.z.includes('G')) return false;
    if (k === 'F' && c.s < 3) return false;
    return !c.fx.some(e => e.do.some(o => o[0] === op && (self ? o[1] === x && (NO_STACK.includes(x) || e.t === f.t) : e.t === f.t || op === 'stagger')));
  }
  function choices(id, kind) {
    const u = parts(id), c = byId[id];
    if (!u || !c || total(u) >= ECON.ups) return [];
    if (kind === 'skill') return u.x ? [] : Object.keys(SKILLS).filter(k => fits(c, k)).map(k => join({ ...u, x: k }));
    const g = [...c.z].flatMap((k, i) => k === '.' ? [join({ ...u, g: [...u.g, i] })] : []);
    return [bites(c) && c.p < TOP.p ? [join({ ...u, b: u.b + 1 })] : [], bites(c) && c.s < TOP.s ? [join({ ...u, s: u.s + 1 })] : [], g].filter(a => a.length);
  }
  function known(id) {
    if (typeof id !== 'string') return false;
    if (Object.hasOwn(byId, id)) return true;
    const u = parts(id);
    if (!u || join(u) !== id || total(u) > ECON.ups) return false;
    const b = byId[u.id], z = shape(u);
    if (new Set(u.g).size !== u.g.length || u.g.some(i => b.z[i] !== '.') || b.p + u.b > TOP.p || b.s + u.s > TOP.s || ((u.b || u.s) && !bites(b))) return false;
    const c = { ...b, id, base: u.id, name: b.n, p: b.p + u.b, s: b.s + u.s, z };
    if (u.z) c.shiny = true;
    if (total(u)) Object.assign(c, { n: `${b.n} ${epithet(u)}`, of: epithet(u), up: { n: total(u), b: u.b, s: u.s, g: u.g, x: u.x } });
    if (u.x) {
      if (!Object.hasOwn(SKILLS, u.x) || !fits(c, u.x)) return false;
      const f = SKILLS[u.x];
      c.fx = [...b.fx, { t: f.t, added: true, do: f.do.map(o => o[1] === 'own' ? [o[0], b.ink, o[2]] : o) }];
    }
    byId[id] = c;
    return true;
  }
  function upgrade(id, kind, rnd) {
    if (!known(id)) return null;
    const pick = a => a[Math.floor(rnd() * a.length)], a = choices(id, kind);
    if (!a.length) return null;
    const to = kind === 'skill' ? pick(a) : pick(pick(a));
    return known(to) ? to : null;
  }

  const NAMES = {
    kilnback: 'Kilnback', singemoth: 'Singemoth', strikemantis: 'Strikemantis', brazenhorn: 'Brazenhorn',
    puddlejack: 'Puddlejack', lanternjaw: 'Lanternjaw', blotterpus: 'Blotterpus', tuskberg: 'Tuskberg',
    brambleboar: 'Brambleboar', snapdragonet: 'Snapdragonet', oldstump: 'Old Stump', sirstagbug: 'Sir Stagbug',
    hushowl: 'Hushowl', weftspinner: 'Weftspinner', crescat: 'Crescat', bellwraith: 'Bellwraith',
    thouscrane: 'Paper Crane', scissorcrab: 'Scissorcrab', weightsnail: 'Weightsnail', bookwyrm: 'Bookwyrm',
    spademole: 'Spademole', cobblegolem: 'Cobblegolem', gustgoose: 'Gustgoose', kitesprite: 'Kitesprite',
    whirlimill: 'Whirlimill', candlehart: 'Candlehart', sunmane: 'Sunmane', dawncrower: 'Dawncrower',
    jolthare: 'Jolthare', stormjar: 'Stormjar', drumulus: 'Drumulus', coilcobra: 'Coilcobra',
    cinderfox: 'Cinderfox', parasoljelly: 'Parasol Jelly', mossbear: 'Mossbear', moonbat: 'Moonbat',
    ribbondrake: 'Ribbondrake', bouldillo: 'Bouldillo', glowbee: 'Glowbee', tintoy: 'Tin Toy'
  };

  const ofRarity = k => CARDS.filter(c => c.r === k).map(c => c.id);
  function take(ids, n, rnd) {
    const a = ids.slice(), out = [];
    while (out.length < n) out.push(a.splice(Math.floor(rnd() * a.length), 1)[0]);
    return out;
  }
  const starter = rnd => take(ofRarity('C'), RULES.deck, rnd);
  const surely = (ink, n, rnd) => {
    const at = take([0, 1, 2], n, rnd), third = rnd() < ECON.rare ? 'R' : 'U', ids = [];
    for (let i = 0; i < 3; i++) ids.push(take(ofRarity(i < 2 ? 'C' : third).filter(id => !ids.includes(id) && (!at.includes(i) || byId[id].ink === ink)), 1, rnd)[0]);
    return ids;
  };
  const pack = (rnd, ink, n) => n ? surely(ink, n, rnd) : [...take(ofRarity('C'), 2, rnd), ...take(ofRarity(rnd() < ECON.rare ? 'R' : 'U'), 1, rnd)];
  const dice = id => ({ C: 1, U: 2, R: 3 })[byId[id].r] + (byId[id].shiny ? 1 : 0);
  const gloss = id => { const u = parts(id); if (!u) return null; const to = join({ ...u, z: 'z' }); return known(to) ? to : null; };
  function polish(ids, rnd) {
    const k = ECON.shiny, x = rnd(), n = x < k.three ? 3 : x < k.three + k.two ? 2 : x < k.three + k.two + k.one ? 1 : 0;
    const at = take(ids.map((_, i) => i), Math.min(n, ids.length), rnd);
    return ids.map((id, i) => at.includes(i) ? gloss(id) : id);
  }
  const life = lv => RULES.hp + RULES.tough * lv, wits = (r, volume = 0) => Math.min(.95, r.skill + .05 * volume);
  const need = stage => RULES.deck + RULES.grow * stage;
  const purse = (i, volume) => ECON.win + ECON.step * i + ECON.volume * volume;
  const owned = own => Object.entries(own).reduce((n, [i, x]) => { n[base(i)] = (n[base(i)] || 0) + x; return n; }, {});
  const usable = own => Object.values(owned(own)).reduce((n, x) => n + Math.min(RULES.copies, x), 0);

  const RIVALS = [
    { id: 'pim', lv: 0, name: 'Pim', title: 'learning to read', c: 'kitesprite', scene: 'meadow', skill: .05,
      say: 'I only know half the words. That still counts!', win: 'You read faster than me.', lose: 'I won? I won!',
      deck: ['goos1', 'owl4', 'kite1', 'kite2', 'mill1', 'cran1', 'goos1', 'kite1', 'mill1', 'moth4', 'snai2', 'tusk2', 'boar1', 'crab1', 'snap2'] },
    { id: 'dot', lv: 0, name: 'Dot Pebble', title: 'collects rocks', c: 'bouldillo', scene: 'meadow', skill: .05,
      say: 'This one is my best rock. You can look, but no touching.', win: 'You can have a rock, I suppose.', lose: 'Rocks win!',
      deck: ['dill1', 'dill2', 'snai2', 'dill2', 'mant4', 'mole4', 'tin3', 'golm4', 'crab1', 'crab4', 'dill1', 'mole2', 'cran4', 'bat1', 'bee2'] },
    { id: 'wick', lv: 0, name: 'Wick', title: 'up past bedtime', c: 'candlehart', scene: 'night', skill: .05,
      say: 'Five more minutes. And one more game.', win: 'All right. Bed.', lose: 'I am not even tired!',
      deck: ['hart1', 'hart4', 'bee1', 'bee2', 'crow1', 'crow4', 'lion1', 'lion4', 'wyrm1', 'wyrm4', 'hart1', 'bee1', 'moth2', 'goos4', 'coil1'] },
    { id: 'soot', lv: 1, name: 'Soot Harrow', title: 'candle maker', c: 'singemoth', scene: 'kiln', skill: .1,
      say: 'Careful. Paper and I have a history.', win: 'Snuffed out. Fair enough.', lose: 'Went up lovely, that did.',
      deck: ['moth1', 'moth2', 'moth3', 'mant1', 'frog4', 'stag4', 'goos1', 'tin1', 'ram1', 'ram4', 'kite4', 'crow1', 'snap3', 'moth3', 'snap4'] },
    { id: 'bram', lv: 1, name: 'Bram Kettle', title: 'sells tea by the pier', c: 'parasoljelly', scene: 'harbour', skill: .1,
      say: 'Sit, sip, and lose slowly. No rush.', win: 'That was not my cup of tea.', lose: 'Come back when it has cooled down.',
      deck: ['frog1', 'frog2', 'frog4', 'frog3', 'para1', 'para2', 'para1', 'lion4', 'jar1', 'coil1', 'para2', 'hare4', 'blot4', 'bell1', 'hart1'] },
    { id: 'tilly', lv: 1, name: 'Tilly Cog', title: 'mends broken toys', c: 'tintoy', scene: 'kiln', skill: .1,
      say: 'I built this one from spare parts. Mind your fingers.', win: 'Back to the workbench.', lose: 'Works better than new.',
      deck: ['tin1', 'frog3', 'tin3', 'tin2', 'tin1', 'coil1', 'coil4', 'drum1', 'drum2', 'hare1', 'jar1', 'jar4', 'golm1', 'crab1', 'mole1'] },
    { id: 'nettle', lv: 2, name: 'Aunt Nettle', title: 'keeper of the hedge maze', c: 'brambleboar', scene: 'meadow', skill: .15,
      say: 'Sit down, dear. This will only sting.', win: 'Pulled up by the roots. Good for you.', lose: 'You should have worn gloves.',
      deck: ['boar1', 'boar2', 'snap1', 'snap2', 'snap3', 'stum1', 'stum2', 'stag1', 'stag4', 'stag3', 'mole1', 'golm1', 'kite2', 'boar1', 'snap3'] },
    { id: 'gull', lv: 2, name: 'Gull Avery', title: 'races kites', c: 'ribbondrake', scene: 'harbour', skill: .15,
      say: 'Blink and you will miss it. Most people do.', win: 'You cut my string.', lose: 'Too slow!',
      deck: ['drak1', 'drak2', 'drak4', 'kite2', 'kite3', 'goos2', 'goos3', 'goos5', 'cran1', 'cran4', 'kite4', 'drak2', 'hare2', 'crow2', 'owl1'] },
    { id: 'murk', lv: 2, name: 'Old Murk', title: 'digs by lamplight', c: 'spademole', scene: 'night', skill: .15,
      say: 'There is something under this page. I can hear it.', win: 'Fill the hole in when you go.', lose: 'Down you go.',
      deck: ['mole1', 'mole2', 'mole3', 'mole4', 'mole1', 'golm1', 'bee2', 'crow1', 'crab1', 'crab4', 'dill1', 'snai3', 'bat1', 'bell1', 'mole2'] },
    { id: 'vesper', lv: 3, name: 'Vesper Lull', title: 'night watch', c: 'hushowl', scene: 'night', skill: .25,
      say: 'Speak quietly. The cards are listening.', win: 'Morning already?', lose: 'Good night.',
      deck: ['owl1', 'owl2', 'owl3', 'spid2', 'spid2', 'spid3', 'bat3', 'cat2', 'cat2', 'bell5', 'bell2', 'bell3', 'owl5', 'cat2', 'wyrm2'] },
    { id: 'fry', lv: 3, name: 'Captain Fry', title: 'starts most fires', c: 'cinderfox', scene: 'kiln', skill: .25,
      say: 'Stand back. Further. No, further than that.', win: 'That one got away from me.', lose: 'Under control. Mostly.',
      deck: ['fox1', 'fox2', 'fox3', 'fox4', 'fox5', 'mant1', 'mant4', 'mant1', 'moth1', 'moth3', 'moth2', 'kiln2', 'ram1', 'fox1', 'crab5'] },
    { id: 'dawn', lv: 3, name: 'Dawn Pascoe', title: 'opens the shutters', c: 'dawncrower', scene: 'meadow', skill: .25,
      say: 'Rise and shine. You are already late.', win: 'I will let you sleep in tomorrow.', lose: 'That is what mornings are for.',
      deck: ['crow1', 'crow3', 'crow3', 'crow5', 'crow5', 'bee3', 'bee4', 'bee5', 'lion2', 'lion2', 'hart5', 'hart5', 'wyrm5', 'crow3', 'cran2'] },
    { id: 'marl', lv: 4, name: 'Marl Ferry', title: 'harbour pilot', c: 'tuskberg', scene: 'harbour', skill: .35,
      say: 'Tide comes in, tide goes out. You go out.', win: 'Well, that has sunk me.', lose: 'Mind the current next time.',
      deck: ['frog1', 'frog3', 'angl1', 'angl2', 'angl3', 'blot1', 'blot2', 'blot3', 'tusk1', 'tusk2', 'tusk3', 'cran1', 'frog3', 'tusk1', 'goos2'] },
    { id: 'bo', lv: 4, name: 'Bo Thistle', title: 'honey thief', c: 'mossbear', scene: 'meadow', skill: .35,
      say: 'I was here first. So was my lunch.', win: 'Fine. Keep the honey.', lose: 'Sticky, but fair.',
      deck: ['bear1', 'bear2', 'bear3', 'bear4', 'bear5', 'stum1', 'stum3', 'stum2', 'boar2', 'boar1', 'stag1', 'stag5', 'boar4', 'bear3', 'bee3'] },
    { id: 'jack', lv: 4, name: 'Rattle Jack', title: 'plays for spare coins', c: 'drumulus', scene: 'harbour', skill: .35,
      say: 'You will feel this one before you hear it.', win: 'Tough crowd.', lose: 'Thank you, thank you. Tips in the hat.',
      deck: ['drum1', 'drum2', 'drum3', 'drum4', 'drum5', 'hare1', 'hare3', 'hare4', 'jar2', 'jar1', 'coil2', 'coil5', 'tin3', 'drum2', 'ram5'] },
    { id: 'hatch', lv: 5, name: 'Dr. Hatch', title: 'mender of torn books', c: 'stormjar', scene: 'kiln', skill: .42,
      say: 'Hold still. I have only lost two patients.', win: 'I will need more glue.', lose: 'Clean cut. No scar.',
      deck: ['jar1', 'jar2', 'jar3', 'coil1', 'coil2', 'coil3', 'hare1', 'hare2', 'drum3', 'mole1', 'mole3', 'golm1', 'golm3', 'crab2', 'crab1'] },
    { id: 'silk', lv: 5, name: 'Madam Silk', title: 'unpicks other people\'s work', c: 'weftspinner', scene: 'night', skill: .42,
      say: 'What a lovely deck. Which thread should I pull first?', win: 'I seem to be in a knot.', lose: 'It all came apart so nicely.',
      deck: ['spid1', 'spid2', 'spid3', 'spid4', 'spid5', 'bat3', 'bat4', 'bat5', 'bell3', 'bell5', 'cat2', 'cat1', 'owl5', 'blot3', 'spid2'] },
    { id: 'royce', lv: 5, name: 'Ember Royce', title: 'runs the forge', c: 'brazenhorn', scene: 'kiln', skill: .42,
      say: 'I do not fold. I bend things.', win: 'Good steel, that.', lose: 'Needed more time in the fire.',
      deck: ['ram1', 'ram2', 'ram3', 'ram4', 'ram5', 'kiln3', 'kiln1', 'kiln1', 'mant1', 'golm1', 'golm4', 'ram4', 'crab1', 'ram1', 'kiln4'] },
    { id: 'flint', lv: 6, name: 'Nan Flint', title: 'sells matches, no refunds', c: 'strikemantis', scene: 'kiln', skill: .48,
      say: 'One strike is all I ever need.', win: 'Damp. The whole box was damp.', lose: 'Mind the ashes on your way out.',
      deck: ['mant1', 'mant2', 'mant3', 'mant4', 'mant5', 'mant2', 'mant5', 'moth3', 'moth5', 'fox4', 'fox5', 'kiln2', 'kiln5', 'ram2', 'mant1'] },
    { id: 'quill', lv: 6, name: 'Quill Barrow', title: 'signs other people\'s letters', c: 'blotterpus', scene: 'harbour', skill: .48,
      say: 'Sign here. And here. You need not read it.', win: 'I shall deny I was ever here.', lose: 'It is all in the small print.',
      deck: ['blot1', 'blot2', 'blot3', 'blot4', 'blot5', 'blot2', 'blot3', 'cat2', 'coil2', 'spid1', 'bat1', 'bat4', 'wyrm1', 'wyrm2', 'angl5'] },
    { id: 'clapper', lv: 6, name: 'Sister Clapper', title: 'rings the last bell', c: 'bellwraith', scene: 'night', skill: .48,
      say: 'I ring it once for you, and once for your deck.', win: 'Quiet at last. How odd.', lose: 'That was your bell.',
      deck: ['bell1', 'bell2', 'bell3', 'bell4', 'bell5', 'bell3', 'bell2', 'owl2', 'owl5', 'cat3', 'golm2', 'hare1', 'jar4', 'boar2', 'bell5'] },
    { id: 'horace', lv: 7, name: 'Sir Horace', title: 'challenges everyone he meets', c: 'sirstagbug', scene: 'meadow', skill: .55,
      say: 'En garde! Unless you are busy?', win: 'A splendid defeat. My best yet.', lose: 'Up you get. Again tomorrow?',
      deck: ['stag1', 'stag2', 'stag3', 'stag4', 'stag5', 'stag3', 'stag5', 'golm2', 'golm3', 'golm5', 'crab2', 'dill4', 'dill5', 'boar4', 'stag2'] },
    { id: 'juniper', lv: 7, name: 'Juniper Vane', title: 'goes where the wind says', c: 'gustgoose', scene: 'harbour', skill: .55,
      say: 'The geese voted. We are fighting you.', win: 'The wind changed. It does that.', lose: 'Honk, as they say.',
      deck: ['goos1', 'goos2', 'goos3', 'goos4', 'goos5', 'goos3', 'goos5', 'mill2', 'mill3', 'drak4', 'drak5', 'kite3', 'kite5', 'cran2', 'goos2'] },
    { id: 'volta', lv: 7, name: 'Volta Spark', title: 'borrowed the lightning', c: 'coilcobra', scene: 'kiln', skill: .55,
      say: 'I meant to give it back. Hold this wire.', win: 'Blown a fuse. Several, in fact.', lose: 'Your hair looks better like that.',
      deck: ['coil1', 'coil2', 'coil3', 'coil4', 'coil5', 'coil3', 'coil5', 'hare1', 'hare3', 'hare5', 'drum3', 'jar2', 'jar5', 'tin4', 'tin5'] },
    { id: 'root', lv: 8, name: 'Granny Root', title: 'has outlived three forests', c: 'oldstump', scene: 'meadow', skill: .62,
      say: 'Take your time, sapling. I always do.', win: 'Hm. I will remember that for a century.', lose: 'You will grow back. Most things do.',
      deck: ['stum1', 'stum2', 'stum3', 'stum4', 'stum5', 'stum3', 'stum1', 'bear4', 'bear5', 'snap3', 'snap5', 'frog2', 'para4', 'snai1', 'stum4'] },
    { id: 'halfmoon', lv: 8, name: 'Count Halfmoon', title: 'only visits after dark', c: 'moonbat', scene: 'night', skill: .62,
      say: 'Do leave the window open.', win: 'Is that the sun? I must fly.', lose: 'Just a nip. You hardly felt it.',
      deck: ['bat1', 'bat2', 'bat3', 'bat4', 'bat5', 'bat3', 'bat5', 'owl2', 'owl3', 'cat2', 'cat5', 'spid2', 'spid5', 'angl3', 'bat4'] },
    { id: 'marigold', lv: 8, name: 'King Marigold', title: 'thinks the sun follows him', c: 'sunmane', scene: 'meadow', skill: .62,
      say: 'You may look at me, but only briefly.', win: 'A cloud. It was only a cloud.', lose: 'Naturally.',
      deck: ['lion1', 'lion2', 'lion3', 'lion4', 'lion5', 'lion3', 'lion5', 'crow3', 'crow5', 'hart3', 'hart5', 'bee3', 'bee5', 'wyrm5', 'lion2'] },
    { id: 'binder', lv: 9, name: 'The Binder', title: 'who sewed the book shut', c: 'bookwyrm', scene: 'night', skill: .72, boss: true,
      say: 'Every story in here ends the same way.', win: 'Then turn the page.', lose: 'The end.',
      deck: ['wyrm1', 'wyrm2', 'wyrm3', 'hart2', 'hart3', 'lion2', 'lion3', 'crow3', 'crow2', 'owl3', 'ram3', 'hare3', 'cran3', 'crab3', 'stum2'] },
    { id: 'drinker', lv: 9, name: 'The Inkdrinker', title: 'who empties every page', c: 'lanternjaw', scene: 'harbour', skill: .72, boss: true,
      say: 'I can taste every word you have ever read.', win: 'Dry. All dry.', lose: 'Delicious.',
      deck: ['angl1', 'angl2', 'angl3', 'angl5', 'blot2', 'blot3', 'blot5', 'frog5', 'tusk3', 'tusk5', 'para3', 'para5', 'bat3', 'coil3', 'cat5'] },
    { id: 'queen', lv: 9, name: 'The Paper Queen', title: 'who folds the world flat', c: 'thouscrane', scene: 'meadow', skill: .72, boss: true,
      say: 'Stand still. This will only crease a little.', win: 'You found the seam.', lose: 'Flat, neat and quiet. Perfect.',
      deck: ['cran2', 'cran3', 'cran4', 'cran5', 'goos3', 'goos5', 'kite3', 'kite5', 'mill3', 'mill5', 'drak4', 'drak5', 'fox5', 'moth5', 'cran1'] }
  ];

  const LEVELS = 10;
  const foes = lv => RIVALS.filter(r => r.lv === lv);
  const route = rnd => Array.from({ length: LEVELS }, (_, i) => { const a = foes(i); return a[Math.floor(rnd() * a.length)].id; });
  const DUN = {
    rows: 4, cols: 3, choose: 3,
    run: { chest: .3, trap: .17, fight: .15, pay: 1, mid: .5, c: [10, 4], s: [2, 4], g: [5, 2], h: [1, 2] },
    solo: { chest: .42, trap: .36, fight: .18, pay: .5, mid: .25, c: [6, 2], s: [1, 3], g: [8, 3], h: [1, 3] }
  };
  const DUNGEONS = [
    { name: 'Loose Pages', scene: 'meadow' }, { name: 'Candle Row', scene: 'kiln' }, { name: 'Hedge Maze', scene: 'meadow' },
    { name: 'Night Shelf', scene: 'night' }, { name: 'Paper Harbor', scene: 'harbour' }, { name: 'Mending Room', scene: 'kiln' },
    { name: 'Toy Attic', scene: 'night' }, { name: 'Sunken Shelves', scene: 'harbour' }, { name: 'Thorn Gate', scene: 'meadow' },
    { name: 'The Last Page', scene: 'night' }
  ];
  const roll = (w, rnd) => { let x = rnd() * Object.values(w).reduce((a, b) => a + b, 0); for (const k in w) if ((x -= w[k]) < 0) return k; return Object.keys(w)[0]; };
  const room = (m, rnd) => { const x = rnd(); return x < m.chest ? roll({ c: 40, s: 25, k: 35 }, rnd) : x < m.chest + m.trap ? roll({ g: 35, h: 25, x: 40 }, rnd) : x < m.chest + m.trap + m.fight ? 'f' : 'e'; };
  const dungeon = (mode, rnd) => ({
    rooms: Array.from({ length: DUN.rows }, () => Array.from({ length: DUN.cols }, () => room(DUN[mode], rnd)).join('')),
    links: Array.from({ length: DUN.rows - 1 }, () => { const cut = rnd(); return ['01', cut < .25 ? '01' : cut < .5 ? '12' : cut < .7 ? '02' : '012', '12']; })
  });
  const doors = d => d.at.length === 0 ? [0, 1, 2] : d.at.length >= DUN.rows ? [] : [...d.links[d.at.length - 1][d.at[d.at.length - 1]]].map(Number);
  const loot = (k, lv, mode, rnd) => {
    const [a, b] = DUN[mode][k];
    return 'cg'.includes(k) ? Math.round((a + b * lv) * (.8 + rnd() * .4)) : a + Math.floor(rnd() * (b - a + 1));
  };
  const reward = (lv, volume, mode, mid) => Math.round(purse(lv, volume) * DUN[mode][mid ? 'mid' : 'pay']);
  function rivalDeck(r, volume) {
    const d = r.deck.slice(), n = id => d.filter(x => x === id).length;
    const best = [...new Set(d)].filter(i => byId[i].r === 'R').concat([...new Set(d)].filter(i => byId[i].r === 'U'));
    for (let k = 0; k < volume * 3 && best.length; k++) {
      const at = d.findIndex(i => byId[i].r === 'C'), up = best.find(i => n(i) < RULES.copies);
      if (at < 0 || !up) break;
      d[at] = up;
    }
    return pad(d, need(r.lv));
  }
  function pad(d, n) {
    const own = d.map(i => byId[i]), copies = id => d.filter(x => x === id).length, near = c => own.some(o => o.c === c.c) ? 0 : own.some(o => o.ink === c.ink) ? 1 : 2;
    const pool = CARDS.filter(c => c.r === 'C').map((c, i) => [c.id, near(c), (i * 37) % 101]).sort((x, y) => x[1] - y[1] || x[2] - y[2]).map(x => x[0]);
    for (let k = 1; k <= RULES.copies && d.length < n; k++) for (const i of pool) if (d.length < n && copies(i) < k) d.push(i);
    return d;
  }

  function rand(s) {
    s.rng = (s.rng + 0x6D2B79F5) | 0;
    let t = Math.imul(s.rng ^ (s.rng >>> 15), 1 | s.rng);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  function shuffle(s, a) {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rand(s) * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function side(deck, hp) {
    return { hp, max: hp, size: deck.length, ink: [], st: {}, deck: deck.slice(), hand: [], used: [], torn: [], roll: 0, shown: [] };
  }
  function create({ seed = 1, a, b, hpA = RULES.hp, hpB = RULES.hp }) {
    const s = { rng: seed | 0, round: 1, over: null, p: [side(a, hpA), side(b, hpB)] };
    for (const p of s.p) { shuffle(s, p.deck); while (p.hand.length < RULES.hand && p.deck.length) draw(s, p); }
    reveal(s);
    return s;
  }
  function draw(s, p) {
    if (!p.deck.length) { p.deck = shuffle(s, p.used); p.used = []; }
    if (p.deck.length) p.hand.push(p.deck.pop());
  }

  function reveal(s) {
    for (const p of s.p) {
      p.roll = 1 + Math.floor(rand(s) * RULES.hand);
      p.shown = shuffle(s, p.hand.map((_, i) => i)).slice(0, p.st.open ? RULES.hand : p.roll).sort();
    }
  }
  const count = (p, i) => i === 'B' ? p.ink.length : p.ink.reduce((n, x) => n + (x === i), 0);
  function canPay(p, cost) {
    let any = 0, need = 0;
    for (const k in cost) {
      if (k === 'B') { any = cost[k]; continue; }
      if (count(p, k) < cost[k]) return false;
      need += cost[k];
    }
    return p.ink.length >= need + any;
  }
  function pay(p, cost) {
    for (const k in cost) {
      if (k === 'B') continue;
      for (let n = cost[k]; n > 0; n--) p.ink.splice(p.ink.indexOf(k), 1);
    }
    if (cost.B) p.ink.splice(0, cost.B);
  }
  const burstOf = c => c.fx.find(f => f.t === 'burst');
  function canBurst(p, id) {
    const b = burstOf(byId[id]);
    return !!b && !p.st.daze && canPay(p, b.cost);
  }

  function addStatus(p, k, n) {
    if (k === 'bleed' || k === 'ward') p.next[k] = (p.next[k] || 0) + n;
    else p.next[k] = Math.max(p.next[k] || 0, n);
  }

  function resolve(s, picks) {
    const log = [];
    const ev = (k, o) => log.push({ k, ...o, hp: [s.p[0].hp, s.p[1].hp], ink: [s.p[0].ink.slice(), s.p[1].ink.slice()] });
    const R = s.p.map((p, i) => {
      const card = byId[picks[i].id];
      p.next = {};
      const r = {
        i, p, card, z: card.z, bite: card.p + (p.st.rally || 0) - (p.st.sag || 0),
        speed: card.s, prio: 0, pierce: false, drain: false, ward: p.st.ward || 0,
        dazed: !!p.st.daze, burst: false, took: 0, staggered: 0, first: false, struck: false, sturdy: false, prism: false, keep: false
      };
      if (p.st.slow) r.prio -= 1;
      if (p.st.quick) r.prio += 1;
      return r;
    });
    R.forEach((r, i) => { r.foe = R[1 - i]; });
    R.forEach((r, i) => {
      const b = burstOf(r.card);
      if (picks[i].burst && b && !r.dazed && canPay(r.p, b.cost)) { pay(r.p, b.cost); r.burst = true; }
    });
    ev('reveal', { cards: R.map(r => r.card.id), burst: R.map(r => r.burst), dazed: R.map(r => r.dazed) });

    const hurt = (r, n, why) => {
      if (n <= 0) return;
      r.p.hp = Math.max(0, r.p.hp - n);
      if (why === 'self' || why === 'jab') r.took += n;
      ev('hurt', { who: r.i, n, why });
    };
    const test = (r, c) => c === 'behind' ? r.p.hp < r.foe.p.hp : c === 'low' ? r.p.hp <= 8 : c === 'ahead' ? r.p.hp > r.foe.p.hp : c === 'first' ? r.first : c === 'last' ? r.foe.first : c === 'weak' ? factor(r.card.ink, r.foe.card.ink) < 1 : c === 'edge' ? factor(r.card.ink, r.foe.card.ink) > 1 : true;
    const run = (r, f) => {
      if (r.dazed || (f.if && !test(r, f.if))) return;
      for (const [op, x, y] of f.do) {
        if (op === 'bite') { r.bite += x; ev('buff', { who: r.i, what: 'bite', n: x }); }
        else if (op === 'bitePer') { const n = Math.min(3, count(r.p, x)); if (n) { r.bite += n; ev('buff', { who: r.i, what: 'bite', n }); } }
        else if (op === 'fallen') { const n = Math.min(3, Math.floor(r.p.torn.length / 2)); if (n) { r.bite += n; ev('buff', { who: r.i, what: 'bite', n }); } }
        else if (op === 'mirror') { const n = r.foe.bite - r.bite; if (n > 0) { r.bite += n; ev('buff', { who: r.i, what: 'bite', n }); } }
        else if (op === 'pierce') { r.pierce = true; ev('buff', { who: r.i, what: 'pierce' }); }
        else if (op === 'drain') { r.drain = true; ev('buff', { who: r.i, what: 'drain' }); }
        else if (op === 'sturdy' || op === 'prism' || op === 'keep') { r[op] = true; ev('buff', { who: r.i, what: op }); }
        else if (op === 'form') { r.z = x; ev('form', { who: r.i, z: x }); }
        else if (op === 'first') { r.prio += 2; ev('buff', { who: r.i, what: 'first' }); }
        else if (op === 'hurt') hurt(r, x, 'self');
        else if (op === 'jab') hurt(r.foe, x, 'jab');
        else if (op === 'heal') {
          const n = Math.min(x, r.p.max - r.p.hp);
          if (n > 0 && r.p.hp > 0) { r.p.hp += n; ev('heal', { who: r.i, n }); }
        }
        else if (op === 'ink') { for (let k = 0; k < y; k++) gain(r, x); ev('ink', { who: r.i, c: x, n: y }); }
        else if (op === 'spill') { const n = Math.min(x, r.foe.p.ink.length); if (n) { r.foe.p.ink.splice(-n, n); ev('spill', { who: 1 - r.i, n }); } }
        else if (op === 'steal') { if (r.foe.p.ink.length) { const c = r.foe.p.ink.pop(); gain(r, c); ev('steal', { who: r.i, c }); } }
        else if (op === 'stagger') { if (!r.foe.struck) { r.foe.staggered += x; ev('stagger', { who: 1 - r.i, n: x }); } }
        else if (op === 'me' || op === 'foe') {
          const t = op === 'me' ? r : r.foe;
          if (op === 'me' && x === 'ward' && f.t === 'burst') { r.ward += y; ev('buff', { who: r.i, what: 'ward', n: y }); }
          else { addStatus(t.p, x, y); ev('status', { who: t.i, st: x, n: y }); }
        }
      }
    };
    const gain = (r, c) => { r.p.ink.push(c); if (r.p.ink.length > RULES.ink) r.p.ink.shift(); };

    for (const r of R) for (const f of r.card.fx) if (f.t === 'show') run(r, f);
    for (const r of R) if (r.burst) for (const f of r.card.fx) if (f.t === 'burst') run(r, f);

    const d = (R[0].prio - R[1].prio) || (R[0].speed - R[1].speed);
    const order = d > 0 ? [[R[0]], [R[1]]] : d < 0 ? [[R[1]], [R[0]]] : [[R[0], R[1]]];
    if (d) order[0][0].first = true;
    ev('order', { first: d > 0 ? 0 : d < 0 ? 1 : -1 });

    for (const group of order) {
      if (R.some(r => r.p.hp <= 0)) break;
      const out = group.map(r => {
        const eff = Math.max(0, r.bite - r.staggered);
        let dmg = 0, landed = 0, blocked = 0;
        const rows = [];
        for (let i = 0; i < 4; i++) {
          if (r.z[i] !== 'F') { rows.push(null); continue; }
          const o = r.foe.z[i];
          if (o === 'G' && !r.pierce) { rows.push({ r: 'guard', n: 0 }); blocked++; }
          else if (o === 'F') { const n = Math.ceil(eff / 2); rows.push({ r: 'clash', n }); dmg += n; landed++; }
          else { rows.push({ r: 'clean', n: eff }); dmg += eff; landed++; }
        }
        let x = r.prism ? 2 : factor(r.card.ink, r.foe.card.ink);
        if (x > 1 && r.foe.sturdy) x = 1;
        return { r, rows, raw: Math.ceil(dmg * x), x, landed, blocked, eff };
      });
      for (const o of out) {
        const w = Math.min(o.raw, o.r.foe.ward);
        o.r.foe.ward -= w;
        o.dmg = o.raw - w;
        o.warded = w;
        o.r.struck = true;
        o.r.foe.p.hp = Math.max(0, o.r.foe.p.hp - o.dmg);
        o.r.foe.took += o.dmg;
        ev('strike', { who: o.r.i, rows: o.rows, dmg: o.dmg, x: o.x, warded: w, eff: o.eff, z: [R[0].z, R[1].z] });
      }
      for (const o of out) {
        if (o.dmg > 0) {
          if (o.r.drain) { const n = Math.min(Math.ceil(o.dmg / 2), o.r.p.max - o.r.p.hp); if (n > 0 && o.r.p.hp > 0) { o.r.p.hp += n; ev('heal', { who: o.r.i, n }); } }
          for (const f of o.r.card.fx) if (f.t === 'bite') run(o.r, f);
        } else for (const f of o.r.card.fx) if (f.t === 'miss') run(o.r, f);
        if (o.blocked > 0) for (const f of o.r.foe.card.fx) if (f.t === 'guard') run(o.r.foe, f);
      }
    }

    const worse = R[0].took - R[1].took, lost = worse > 0 ? [0] : worse < 0 ? [1] : [];
    if (!worse && !s.lite) {
      const rolls = R.map(r => Array.from({ length: dice(r.card.id) }, () => 1 + Math.floor(rand(s) * 6)));
      rolls.forEach((a, i) => { if (!a.some(n => n >= RULES.safe)) lost.push(i); });
      ev('dice', { rolls, ids: R.map(r => r.card.id), took: R[0].took });
    }
    for (const i of lost.slice()) if (R[i].keep) { lost.splice(lost.indexOf(i), 1); ev('kept', { who: i, id: R[i].card.id }); }
    for (const i of lost) { s.p[i].torn.push(R[i].card.id); ev('shred', { who: i, id: R[i].card.id, took: R.map(r => r.took) }); }
    if (s.p.every(p => p.hp > 0)) {
      for (const r of R) if (r.p.st.bleed) hurt(r, 1, 'bleed');
      const tear = s.round - RULES.tearFrom + 1;
      if (tear > 0) for (const r of R) hurt(r, tear, 'tear');
    }
    for (const r of R) {
      gain(r, r.card.ink); ev('ink', { who: r.i, c: r.card.ink, n: 1, own: true });
      const st = r.p.st, nx = r.p.next, keep = {};
      if (st.bleed > 1) keep.bleed = st.bleed - 1;
      if (st.daze > 1) keep.daze = st.daze - 1;
      if (st.open > 1) keep.open = st.open - 1;
      for (const k in nx) keep[k] = k === 'bleed' ? Math.min(4, (keep.bleed || 0) + nx[k]) : Math.max(keep[k] || 0, nx[k]);
      r.p.st = keep;
      delete r.p.next;
      const w = picks[r.i].at, at = r.p.hand[w] === r.card.id ? w : r.p.hand.indexOf(r.card.id);
      if (at >= 0) { r.p.hand.splice(at, 1); if (!lost.includes(r.i)) r.p.used.push(r.card.id); }
    }
    const [x, y] = s.p.map(p => p.hp > 0 && (s.lite || p.hand.length + p.deck.length + p.used.length > 0));
    if (!x || !y) { s.over = x ? 'a' : y ? 'b' : 'draw'; s.why = s.p.every(p => p.hp > 0) ? 'cards' : 'hp'; }
    ev('end', { over: s.over });
    return log;
  }

  function step(s, picks) {
    const log = resolve(s, picks);
    if (!s.over) {
      s.round++;
      for (const p of s.p) while (p.hand.length < RULES.hand && p.deck.length + p.used.length) draw(s, p);
      reveal(s);
    }
    return log;
  }

  const lite = s => ({ lite: true, rng: s.rng, round: s.round, over: null, p: s.p.map(p => ({ hp: p.hp, max: p.max, ink: p.ink.slice(), st: { ...p.st }, deck: [], hand: [], used: [], torn: [] })) });
  const HARM = { daze: 1.6, slow: .6, sag: 1.3, bleed: .9, open: .5 }, HELP = { quick: .6, rally: 1.5, ward: .8 };
  function worth(p) {
    let v = p.hp + Math.min(p.ink.length, 5) * .45 - p.torn.length * .6;
    for (const k in p.st) v += p.st[k] * ((HELP[k] || 0) - (HARM[k] || 0));
    return v;
  }
  function score(s, me) {
    if (s.over === 'draw') return -6;
    if (s.over) return (s.over === 'a') === (me === 0) ? 60 : -60;
    const a = s.p[me], b = s.p[1 - me];
    return worth(a) - worth(b);
  }
  const options = (p, hand) => hand.flatMap(id => canBurst(p, id) ? [{ id, burst: false }, { id, burst: true }] : [{ id, burst: false }]);
  const soft = (v, t) => { const m = Math.max(...v), e = v.map(x => Math.exp((x - m) / t)), n = e.reduce((a, b) => a + b, 0); return e.map(x => x / n); };

  function think(s, me, skill, rnd) {
    const p = s.p[me], foe = s.p[1 - me];
    const mine = options(p, p.hand);
    if (rnd() > .25 + skill * 1.2) return mine[Math.floor(rnd() * mine.length)];
    const seen = {}, shown = foe.shown.map(i => foe.hand[i]).filter(Boolean), hidden = foe.hand.length - shown.length;
    for (const id of [...foe.used, ...foe.torn, ...shown]) seen[base(id)] = (seen[base(id)] || 0) + 1;
    const pool = CARDS.filter(c => (seen[c.id] || 0) < RULES.copies).flatMap(c => Array({ C: 3, U: 2, R: 1 }[c.r]).fill(c.id));
    const guess = [...shown, ...shown, ...Array.from({ length: hidden * 2 }, () => pool.splice(Math.floor(rnd() * pool.length), 1)[0])];
    const theirs = options(foe, guess);
    const M = mine.map(a => theirs.map(b => {
      const c = lite(s);
      resolve(c, me === 0 ? [a, b] : [b, a]);
      return score(c, me);
    }));
    const avg = M.map(r => r.reduce((x, y) => x + y, 0) / r.length);
    const mix = soft(avg, 1.5);
    const reply = theirs.map((_, j) => -M.reduce((x, r, i) => x + r[j] * mix[i], 0));
    const w = soft(reply, 3);
    const lvl = skill * .6;
    const val = M.map((r, i) => (1 - lvl) * avg[i] + lvl * r.reduce((x, y, j) => x + y * w[j], 0));
    const q = soft(val, 3.2 - 2.4 * skill);
    let roll = rnd();
    for (let i = 0; i < q.length; i++) { roll -= q[i]; if (roll <= 0) return mine[i]; }
    return mine[mine.length - 1];
  }

  function invariants(s) {
    const bad = [];
    for (const p of s.p) {
      if (!Number.isFinite(p.hp) || p.hp < 0 || p.hp > p.max) bad.push('hp ' + p.hp);
      if (p.ink.length > RULES.ink) bad.push('ink overflow');
      const all = [...p.deck, ...p.hand, ...p.used, ...p.torn];
      const size = p.size || RULES.deck;
      if (all.length !== size || all.some(x => all.filter(y => base(y) === base(x)).length > RULES.copies)) bad.push('cards lost ' + all.length);
      if (!s.over && p.hand.length !== Math.min(RULES.hand, size - p.torn.length)) bad.push('hand ' + p.hand.length);
      if (!s.over && (p.roll < 1 || p.roll > RULES.hand || p.shown.length !== Math.min(p.hand.length, p.st.open ? RULES.hand : p.roll) || new Set(p.shown).size !== p.shown.length || p.shown.some(i => !p.hand[i]))) bad.push('shown ' + p.shown);
      for (const k in p.st) if (!STATUS[k] || !(p.st[k] > 0)) bad.push('status ' + k);
    }
    return bad;
  }

  const INK = k => `{${k}}`;
  function opText([op, x, y], t) {
    const turns = n => n > 1 ? ` for ${n} rounds` : ' next round';
    switch (op) {
      case 'bite': return `+${x} Bite`;
      case 'bitePer': return `+1 Bite per ink drop you still hold (max 3)`;
      case 'fallen': return '+1 Bite for every 2 cards you have lost (max 3)';
      case 'mirror': return 'raise your Bite to match the rival\'s';
      case 'keep': return 'this card can\'t be shredded this round';
      case 'pierce': return 'fangs go through guards';
      case 'sturdy': return 'no element deals double to you';
      case 'prism': return 'deal double, whatever the rival\'s element';
      case 'drain': return 'heal half the damage dealt';
      case 'form': return x === 'GGGG' ? 'turn every row into a guard' : 'grow a fang in every row';
      case 'first': return 'strike first';
      case 'hurt': return `lose ${x} HP`;
      case 'jab': return `rival loses ${x} HP`;
      case 'heal': return `heal ${x}`;
      case 'ink': return `gain ${y > 1 ? y + ' ' : ''}${INK(x)}`;
      case 'spill': return `rival spills ${x} ink`;
      case 'steal': return 'steal 1 ink';
      case 'stagger': return x > 5 ? 'if the rival has yet to strike, their Bite is 0' : `if the rival has yet to strike, their Bite is -${x}`;
      case 'me': return x === 'ward' ? (t === 'burst' ? `block ${y} damage this round` : `block ${y} damage next round`)
        : x === 'rally' ? `+${y} Bite next round` : 'strike first next round';
      case 'foe': return x === 'daze' ? `rival's card text is blank${turns(y)}`
        : x === 'slow' ? 'rival strikes last next round'
        : x === 'sag' ? `rival has -${y} Bite next round`
        : x === 'bleed' ? `rival frays 1 HP a round for ${y} round${y > 1 ? 's' : ''}`
        : `see the rival's whole hand${turns(y)}`;
    }
  }
  const LEAD = { bite: 'On bite', guard: 'On guard', show: 'On reveal', miss: 'On miss', burst: 'Burst' };
  const COND = { behind: ', if you have less HP', low: ', at 8 HP or less', ahead: ', if you have more HP', first: ', if you struck first', last: ', if the rival struck first', weak: ', if your element is weak here', edge: ', if your element is strong here' };
  function text(c) {
    return c.fx.map(f => {
      let lead = LEAD[f.t] + (f.if ? COND[f.if] : '');
      const body = f.do.map(o => opText(o, f.t)).join(', then ');
      return { t: f.t, added: !!f.added, lead, cost: f.cost ? Object.entries(f.cost).flatMap(([k, n]) => Array(n).fill(k)) : null, body: body[0].toUpperCase() + body.slice(1) + '.' };
    });
  }

  return { INKS, factor, matchup, RULES, STATUS, CARDS, byId, NAMES, RARITY, ECON, starter, pack, purse, need, life, wits, base, owned, usable, known, choices, upgrade, gloss, polish, dice, reveal, rivalDeck, pad, RIVALS, LEVELS, foes, route, DUN, DUNGEONS, dungeon, doors, loot, reward, create, step, resolve, think, canBurst, burstOf, invariants, text, rand, shuffle, count };
})();
if (typeof module !== 'undefined') module.exports = Sim;
