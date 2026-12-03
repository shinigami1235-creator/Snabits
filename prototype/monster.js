/* Snabits Bit monster generator: label grid, photo colours, stats from the design doc. */
const FAMILY = {
  Squib:{body:[3,[3,5,6,6,7,7,7,7]], legs:"tentacles", base:[55,40,45,65,50,45], ability:["Wobble","The first hit it takes each fight deals 30% less"]},
  Antik:  {body:[4,[3,5,6,6,6,6,6,5,3]], legs:"twolegs", top:1, base:[45,65,60,35,45,50], ability:["Heavy Lifter","Held item bonuses +50%"]},
  Chomp:  {body:[3,[4,5,6,6,6,6,6,6,6,6,5]], legs:"stubby", mouth:3, base:[60,60,55,35,35,55], ability:["Big Bite","Strikes of 50 power or less, its basic attack included, hit 20% harder"]},
  Moko:  {body:[3,[3,5,6,7,7,7,7,6,5,3]], legs:"tentacles", eyes:"cyclops", base:[50,35,40,70,60,45], ability:["Keen Eye","Its accuracy can't be lowered and dodging and Blind don't work against it"]},
  Pinch:  {body:[5,[5,6,6,6,6,6,6,5]], legs:"twolegs", arms:3, base:[45,55,70,35,50,45], ability:["Shell","Crits can't land on it"]},
  Stilt:  {body:[2,[2,3,3,3,3,3,3,3,2]], legs:"longlegs", base:[60,50,35,45,45,65], ability:["Long Stride","Acts first at the start of a fight and on the turn it switches in"]},
  Skit: {body:[7,[3,5,6,6,6,6,5]], legs:"spider", eyes:"spider", arms:0, base:[45,55,40,45,55,60], ability:["Web","Its basic attack has a 30% chance to drop the target's Speed 1 step"]},
  Booly:  {body:[3,[2,3,4,4,5,5,6,6,6,7,7,7]], legs:"ghost", base:[55,35,40,70,60,40], ability:["Slippery","10% chance to dodge any Strike"]},
  /* the five families added 14 Nov 2026 */
  Plod:  {body:[4,[4,6,7,7,7,7,7,7,6]], legs:"stubby", base:[60,55,75,30,40,40], ability:["Steady","Knockback and pushes on it are halved"]},
  Bipped:{body:[2,[3,4,4,4,4,3,3,3,3,3]], legs:"twolegs", base:[50,60,45,45,45,55], ability:["Counterpunch","After it dodges a hit, its next Strike hits 20% harder"]},
  Fizz:  {body:[3,[2,2,2,4,6,7,7,7,6,4]], legs:"twolegs", base:[45,30,45,75,55,50], ability:["Volatile","Statuses it lands last 30% longer"]},
  Teep:  {body:[5,[4,6,7,7,7,7,6,5]], legs:"stubby", base:[55,35,60,65,50,35], ability:["Steeping","Focus fills 10% faster while it stands still"]},
  Lern:  {body:[3,[2,4,5,6,6,6,6,6,5,4,2]], legs:"twolegs", base:[45,35,40,65,65,50], ability:["Bright","Blind can't land on it and its hit chance can't be lowered"]},
  /* the twelve families added 15 Nov 2026: four common, four registered, and four specials below */
  Puff:  {body:[3,[3,5,6,7,7,7,4,4,4,4]], legs:"stubby", base:[50,30,45,65,65,45], ability:["Spores","A Close Strike that hits it has a 20% chance to Daze the attacker"]},
  Flit:  {body:[4,[3,5,6,6,6,6,5,3]], legs:"ghost", base:[45,55,35,40,55,70], ability:["Hit and Run","After it lands a Close hit, it hops back out of reach"]},
  Glop:  {body:[7,[3,5,6,7,7,7,7,7]], legs:"ghost", base:[62,35,58,45,50,40], ability:["Regrow","Heals 2% of its HP every 3 seconds"]},
  Tock:  {body:[3,[3,5,6,6,6,6,6,5,3]], legs:"twolegs", base:[52,48,48,52,55,60], ability:["Wind Up","Focus fills 15% faster"]},
  Mitt:  {body:[3,[4,6,7,7,7,7,6,5,5]], legs:"stubby", base:[55,75,50,25,40,55], ability:["Heavy Hands","Its Strikes push 50% harder"]},
  Brolly:{body:[3,[2,4,6,7,7,1,1,1,1]], legs:"longlegs", base:[50,40,60,45,55,50], ability:["Parasol","Cast moves hit it 20% softer"]},
  Spine: {body:[2,[2,3,3,4,4,4,4,4,4,5,5]], legs:"stubby", base:[55,55,63,30,45,35], ability:["Prickly","A Close Strike that hits it costs the attacker 1/16 of its HP"]},
  Burr:  {body:[5,[3,5,6,7,7,7,6,4]], legs:"stubby", base:[55,60,55,35,45,50], ability:["Dirt Kick","Its Close Strikes have a 15% chance to Blind"]},
  /* batch 3, 16 Nov 2026 (docs/BATCH-PLAN.md): the commons from dark photos */
  Wick:  {body:[3,[4,5,5,5,5,5,5,5,5,5]], legs:"stubby", base:[45,62,40,50,45,58], ability:["Short Fuse","Its Power goes up 1 step the first time it drops under half HP"]},
  Lumo:  {body:[4,[3,5,6,6,6,6,5,3]], legs:"ghost", base:[45,35,40,62,65,58], ability:["Flicker","1 hit in 10 on it misses"]},
  Snooze:{body:[5,[7,7,7,7,7,7,7,7]], legs:"stubby", base:[66,35,60,50,50,39], ability:["Nap","Heals 3% for every 2 seconds it stays put"]},
  Inky:  {body:[4,[4,6,7,7,7,7,6,5]], legs:"stubby", base:[52,42,48,68,58,48], ability:["Smudge","Its Casts have a 15% chance to Blind"]},
  Nimbo: {body:[5,[5,7,7,7,7,7,6]], legs:"ghost", base:[50,35,45,62,58,55], ability:["Drizzle","Its Casts have a 15% chance to Soak"]},
  Dango: {body:[3,[4,5,5,4,5,5,4,5,5,4]], legs:"stubby", base:[60,48,52,45,45,48], ability:["Stack","Each hit it takes makes the next ones 3% softer, up to 9%"]},
  Oaklet:{body:[3,[5,7,7,6,6,6,5,4,3]], legs:"stubby", base:[60,45,58,45,52,40], ability:["Sprout","Once a fight, dropping under 30% HP heals it 20%"]},
  Roly:  {body:[6,[5,6,7,7,7,7]], legs:"stubby", base:[55,48,66,30,45,52], ability:["Roll Up","Under half HP, Close Strikes hit it 25% softer"]},
  Trundle:{body:[4,[4,5,6,6,6,6,6,7]], legs:"ghost", base:[62,40,62,50,52,30], ability:["Slow and Sure","Its hit chance can't be lowered and Root can't land on it"]},
  /* batch 3 uncommons: the ranch registers each one its own way, and busy, colourful photos find them */
  Clank: {body:[4,[5,6,6,6,6,6,6,6]], legs:"twolegs", base:[55,58,58,40,45,50], ability:["Wind-Up Key","Its Speed goes up 1 step every 10 seconds"]},
  Crease:{body:[5,[2,4,6,7,6,4,2]], legs:"ghost", base:[45,50,40,58,60,62], ability:["Paper Fold","Close Strikes hit it 15% softer"]},
  Twiglet:{body:[6,[6,6,5,5,5,4]], legs:"stubby", base:[62,45,62,52,55,30], ability:["Deep Roots","It can't be pushed back"]},
  Swirl: {body:[4,[3,5,6,7,7,7,6,5,4]], legs:"stubby", base:[55,40,55,62,55,45], ability:["Shaken","Its Casts have a 15% chance to Daze"]},
  Ditty: {body:[5,[6,7,7,7,7,7,7]], legs:"stubby", base:[50,42,50,60,62,48], ability:["Lullaby","The opponent's focus fills 10% slower"]},
  Sizzle:{body:[4,[6,7,7,7,7,7,7,7]], legs:"stubby", base:[52,62,48,40,45,58], ability:["Pop Up","Its first hit each fight can't miss"]},
  Aero:  {body:[3,[2,4,6,7,6,4,2]], legs:"ghost", base:[50,48,46,60,58,70], ability:["Tailwind","It moves 20% faster"]},
  Nesta: {body:[3,[4,5,5,4,6,7,7,7,6]], legs:"stubby", base:[62,42,58,52,58,40], ability:["Inner Doll","Once a fight, a hit that would knock it out leaves it at 1 HP"]},
  Magna: {body:[4,[7,7,7,3,3,3,3,3]], legs:"stubby", base:[55,55,60,55,45,40], ability:["Pull","Its Strikes pull the target closer"]},
  Helm:  {body:[3,[4,6,7,7,7,7,7,7,6]], legs:"twolegs", base:[62,52,65,40,48,36], ability:["Pressure","Tide moves hit it 25% softer"]},
  /* batch 4, wired 16 Nov 2026: eight commons from vivid photos, seven uncommons the ranch registers its own way */
  Bloop: {body:[4,[3,5,6,7,7,7,5,3]], legs:"ghost", base:[52,40,45,62,58,52], ability:["Sting","A Close Strike that hits it has a 20% chance to Shock the attacker"]},
  Sox:   {body:[3,[4,5,5,5,5,5,5,5,6,6]], legs:"stubby", base:[56,52,50,42,48,55], ability:["Cosy","Freeze can't land on it and Frost moves hit it 15% softer"]},
  Cuppy: {body:[4,[5,6,7,7,6,6,5,5]], legs:"stubby", base:[56,46,52,52,52,48], ability:["Sugar Rush","Its Speed goes up 1 step the first time it drops under half HP"]},
  Suds:  {body:[4,[4,6,7,7,7,7,6,4]], legs:"stubby", base:[54,40,50,60,58,48], ability:["Bubble Up","Once a fight, dropping under half HP wraps it in a bubble that stops the next Mid or Far hit"]},
  Scoop: {body:[3,[4,6,7,7,7,5,3,2]], legs:"stubby", base:[52,55,46,48,50,54], ability:["Chill Touch","Its Close Strikes have a 10% chance to Freeze"]},
  Tome:  {body:[4,[6,7,7,7,7,7,7,7]], legs:"stubby", base:[50,38,48,68,62,44], ability:["Study","Its Mind goes up 1 step every 12 seconds"]},
  Gumball:{body:[3,[4,6,7,7,7,7,6,4]], legs:"stubby", base:[58,50,56,46,46,44], ability:["Bouncy","A Close Strike that hits it bounces the attacker back"]},
  Pina:  {body:[3,[3,5,6,6,6,6,6,5,3]], legs:"stubby", base:[56,56,52,42,46,48], ability:["Tropical","Heals 2% every time it lands a hit"]},
  Jingle:{body:[4,[4,6,7,7,7,7,6,4]], legs:"stubby", base:[55,55,52,48,50,46], ability:["Lucky Coin","Its hits crit 12% more often"]},
  Presto:{body:[3,[3,3,3,3,3,3,3,7]], legs:"stubby", base:[48,42,46,66,62,52], ability:["Misdirect","Its Casts have a 20% chance to lower the opponent's Insight 1 step"]},
  Vroom: {body:[6,[7,7,7,7,7,7]], legs:"stubby", base:[55,52,55,40,46,60], ability:["Clean Sweep","Shakes off a status after a moment, once every 10 seconds"]},
  Shutter:{body:[4,[6,7,7,7,7,7,7,6]], legs:"stubby", base:[50,44,48,62,64,48], ability:["Flash Bulb","The first Cast it lands each fight Blinds the target"]},
  Yoyo:  {body:[4,[3,5,6,6,6,5,3]], legs:"ghost", base:[48,56,44,44,52,66], ability:["Spin Up","Its Speed goes up 1 step for every 3 hits it lands"]},
  Lava:  {body:[4,[3,5,6,7,7,7,7,7]], legs:"stubby", base:[56,52,55,58,45,40], ability:["Molten","A Close Strike that hits it has a 20% chance to Burn the attacker"]},
  Pogo:  {body:[4,[4,6,7,7,7,7,6,4]], legs:"stubby", base:[50,52,46,44,50,62], ability:["Spring Step","After a Close Strike hits it, it bounces back out of reach"]},
  Cobble:{body:[4,[3,5,6,7,7,7,7,7,6]], legs:"stubby", base:[60,56,68,30,42,34], ability:["Rock Shed","Its Constitution goes up 2 steps the first time it drops under half HP"]},
  /* special Snabits: only a colour easter egg finds them (EGGS below), they always have their own ability, and only fusion changes their element */
  Eagle:  {special:1, body:[3,[3,5,6,7,7,7,7,6,5]], legs:"twolegs", base:[50,62,45,35,55,73], ability:["Sky High","The first hit it lands in a fight is always a critical"]},
  Vampire:{special:1, body:[3,[3,5,6,6,6,6,6,6,6,5]], legs:"stubby", base:[55,55,50,60,55,45], ability:["Bloodsuck","Its Strikes heal it for 15% of the damage they deal"]},
  Phoenix:{special:1, body:[3,[2,4,6,7,7,7,7,6,4]], legs:"twolegs", base:[50,45,45,75,55,50], ability:["Rebirth","The first time it would faint in a fight, it rises again with a quarter of its HP"]},
  Kitsune:{special:1, body:[3,[3,5,6,6,6,6,6,6,5]], legs:"stubby", base:[45,40,45,70,65,55], ability:["Illusion","The first attack aimed at it in a fight hits a fox-fire copy and misses"]},
  Naga:   {special:1, body:[3,[3,5,6,6,6,6,5,4]], legs:"tentacles", base:[55,60,55,50,50,50], ability:["Coil","A Close Strike that hits it has a 25% chance to Root the attacker"]},
  Yeti:   {special:1, body:[4,[4,6,7,7,7,7,7,7,6]], legs:"stubby", base:[70,65,75,30,45,35], ability:["Thick Fur","Blaze and Frost hit it 25% softer and it can't be Frozen"]},
  Kraken: {special:1, body:[2,[1,2,3,4,5,5,6,6,6]], legs:"tentacles", base:[60,60,55,55,45,45], ability:["Grapple","Its Close Strikes have a 25% chance to Root the target"]},
  Golem:  {special:1, body:[3,[5,6,7,7,7,7,7,7,6]], legs:"stubby", base:[64,62,70,25,40,25], ability:["Stone Skin","Every hit on it deals 10% less and crits can't land on it"]},
  Unicorn:{special:1, body:[4,[4,6,7,7,7,7,6]], legs:"stubby", base:[55,40,50,70,60,55], ability:["Healing Horn","Once a fight, dropping under 40% HP heals it 30%"]},
  Jack:   {special:1, body:[5,[4,6,7,7,7,7,7,6,4]], legs:"stubby", base:[50,45,45,70,55,50], ability:["Fright","Drops the opponent's Speed 1 step when a fight starts"]},
  /* the specials of 16 Nov 2026 */
  Tengu:  {special:1, body:[3,[3,5,6,7,7,7,7,6,5]], legs:"stubby", base:[50,50,45,65,55,55], ability:["Gust","Its Casts push 30% harder"]},
  Tanuki: {special:1, body:[3,[4,6,7,7,7,7,7,6,4]], legs:"stubby", base:[62,55,60,45,50,40], ability:["Trick Leaf","The first hit on it each fight misses"]},
  Mermaid:{special:1, body:[3,[3,5,6,6,6,6,5,4,3]], legs:"tentacles", base:[55,40,50,70,60,45], ability:["Siren","Its Casts have a 20% chance to Daze"]},
  Diwata: {special:1, body:[3,[3,5,6,6,6,6,5,3]], legs:"ghost", base:[55,35,50,70,65,50], ability:["Blessing","Heals 1% of its HP every 2 seconds"]},
  Sphinx: {special:1, body:[4,[4,6,7,7,7,7,7,6]], legs:"stubby", base:[60,60,55,50,55,40], ability:["Riddle","Casts hit it 20% softer"]},
  Garuda: {special:1, body:[3,[3,5,6,7,7,7,7,6,5]], legs:"twolegs", base:[50,60,45,50,55,65], ability:["Sky King","Root can't land on it and its Dash moves are harder to dodge"]},
  Werewolf:{special:1, body:[3,[3,5,6,7,7,7,7,6,5]], legs:"stubby", base:[60,65,50,35,50,55], ability:["Full Moon","Once a fight, under 40% HP, its Power goes up 2 steps"]},
  Minotaur:{special:1, body:[4,[4,6,7,7,7,7,7,6]], legs:"stubby", base:[65,70,60,25,40,35], ability:["Headlong","Its Dash moves hit 20% harder"]},
  Dragon: {special:1, body:[3,[3,5,6,7,7,7,7,6,5]], legs:"stubby", base:[62,58,58,58,45,40], ability:["Dragon Scale","Blaze and Frost hit it 20% softer"]},
  Thunderbird:{special:1, body:[3,[3,5,6,7,7,7,6,5]], legs:"twolegs", base:[50,45,45,70,55,60], ability:["Stormborn","Its hits have a 15% chance to Shock"]},
  Hydra:  {special:1, body:[3,[3,5,6,7,7,7,7,6,5]], legs:"stubby", base:[65,58,55,52,50,40], ability:["Regrowth","Once a fight, dropping under half its HP heals it 25%"]},
  Griffin:{special:1, body:[3,[3,5,6,7,7,7,7,6,5]], legs:"stubby", base:[52,62,48,40,50,68], ability:["Long Sight","Its Mid and Far moves hit 15% harder"]},
  Kirin:  {special:1, body:[4,[4,6,7,7,7,7,6]], legs:"stubby", base:[55,45,50,68,62,45], ability:["Pure Step","It can't be Poisoned, Burned or Cursed"]},
  Salamander:{special:1, body:[2,[2,4,6,7,7,7,6,4]], legs:"stubby", base:[52,58,50,55,45,60], ability:["Heat Up","Each Blaze hit on it raises its Power 1 step"]},
  Bakunawa:{special:1, body:[2,[1,2,3,4,5,5,6,6,6]], legs:"tentacles", base:[60,55,50,62,50,43], ability:["Moon Eater","Light hits it 30% softer"]},
  Cerberus:{special:1, body:[4,[4,6,7,7,7,7,7,6]], legs:"stubby", base:[60,66,55,35,45,59], ability:["Three Bites","Its single Close Strikes bite twice for 60% each"]},
  Djinn:  {special:1, body:[3,[3,5,6,6,6,6,5,4,3]], legs:"tentacles", base:[50,35,45,75,65,50], ability:["Three Wishes","The first three Casts that hit it do half damage"]},
  Troll:  {special:1, body:[4,[4,6,7,7,7,7,7,7,6]], legs:"stubby", base:[72,68,65,25,45,35], ability:["Hard Hide","Crits can't land on it"]},
  Mummy:  {special:1, body:[3,[3,5,6,6,6,6,6,6,5]], legs:"stubby", base:[58,52,58,58,60,34], ability:["Undying","The first time it would faint in a fight, it gets up with 10% of its HP"]},
  Sarimanok:{special:1, body:[3,[2,4,6,7,7,7,7,6,4]], legs:"twolegs", base:[50,55,45,55,55,65], ability:["Good Omen","Its crit chance is 10% higher"]},
  // the horror series: special, but no colour calls them until their stone is on the ranch, and only between 9pm and 3am (HORROR_EGG)
  Cthulhu:{special:1, horror:1, body:[3,[3,5,6,7,7,7,7,6,5]], legs:"stubby", base:[66,64,58,62,50,34], ability:["Dreamer","Its hits have a 15% chance to Dread and its Dread lasts twice as long"]},
  Hastur: {special:1, horror:1, body:[3,[2,3,4,5,6,6,7,7,7]], legs:"tentacles", base:[52,40,48,74,72,48], ability:["Yellow Sign","Its foe starts every fight Cursed"]},
  Shoggoth:{special:1, horror:1, body:[2,[3,5,6,7,7,7,7,7]], legs:"tentacles", base:[78,56,64,50,52,34], ability:["Mimic","It takes its foe's ability for the rest of the fight"]},
  Dagon:  {special:1, horror:1, body:[3,[3,5,6,6,6,6,6,5,4]], legs:"stubby", base:[60,62,52,54,48,58], ability:["Deep Song","Tide hits 20% harder and a Soak heals it instead of landing"]},
  Migo:   {special:1, horror:1, body:[3,[3,5,6,6,6,5,4,4,3]], legs:"stubby", base:[50,44,46,72,58,64], ability:["Brain Jar","Each Cast that hits it raises its Mind 1 step, up to three times a fight"]},
  Nightgaunt:{special:1, horror:1, body:[3,[3,4,5,5,4,3,3,3,3]], legs:"twolegs", base:[50,58,44,52,54,76], ability:["Tickle","Its hits have a 20% chance to Daze"]},
  Ghoul:  {special:1, horror:1, body:[3,[4,5,5,5,4,3,3,3,3]], legs:"twolegs", base:[62,70,54,40,50,58], ability:["Gnaw","Its Close Strikes heal it for 10% of the damage they do"]},
  Gug:    {special:1, horror:1, body:[2,[3,5,6,7,7,7,7,7]], legs:"stubby", base:[84,76,70,30,48,26], ability:["Mountain","Knockback can't move it"]},
  Yog:    {special:1, horror:1, body:[3,[3,5,6,7,7,7,6,5,3]], legs:"tentacles", base:[56,40,52,78,66,42], ability:["All Doors","Its swaps cost nothing and it can't be Rooted"]},
  Shub:   {special:1, horror:1, body:[3,[3,5,6,7,7,7,7,6,5]], legs:"stubby", base:[72,62,62,46,54,40], ability:["Thousand Young","The first time it would faint, a kid takes its place with 25% of its HP"]},
};
/* Stamina: energy each turn and less fatigue. Power: Strike damage and crits. Constitution: HP and cutting all damage.
   Mind: Cast damage and landing statuses. Insight: hit rate and shrugging off statuses. Speed: going first, dodging and follow-up attacks. */
const STATS = ["Stamina","Power","Constitution","Mind","Insight","Speed"];
const LEAN = {Blaze:[1,2],Brawl:[0,3],Spark:[5,0],Wild:[0,5],Frost:[2,0],Tide:[4,1],Venom:[3,4],Charm:[3,1],Stone:[2,3],Light:[4,2],Steel:[1,5],Shade:[5,4]};
const EL_ABILITY = {
  Blaze:[["Hothead","Strike hits on it have a 10% chance to Burn the attacker"],["Wildfire","Burns it causes take 1/8 HP a turn instead of 1/16"]],
  Brawl:[["Defiant","Each stat drop on it raises its Power 1 step"],["Last Stand","Once a fight, dropping under 25% HP heals it 20%"]],
  Spark:[["Static Skin","Strike hits on it have a 20% chance to Shock the attacker"],["Lightning Rod","Spark skills aimed at it heal it 25% instead"]],
  Wild:[["Sunbather","Heals 1/16 HP a turn under Sunlit and 1% every 4 seconds in the arena"],["Bloom","Wild skills +50% under a third of its HP"]],
  Frost:[["Insulated","Blaze hits on it count as neutral"],["Permafrost","Frozen targets take 20% more and its Freeze chances double"]],
  Tide:[["Rain Dancer","Speed +50% under Rain and +15% in the arena"],["Undertow","While it's above half HP, the opponent can't switch out and backs away from it a quarter slower"]],
  Venom:[["Toxic Touch","Its Strike hits have a 10% chance to Poison"],["Corrosion","Its Venom skills hit Steel for normal damage and can Poison it"]],
  Charm:[["Beguile","Drops the opponent's Power 1 step when a fight starts or it switches in"],["Mirror Mind","Copies any stat raise the opponent gets"]],
  Stone:[["Bedrock","Can't be knocked out in one hit from full HP"],["Unbreakable","Its Guard can't be lowered and Crack doesn't affect it"]],
  Light:[["Halo","Heals 1/8 HP when it guards, braces or switches out"],["Sanctuary","No status can land on it while its HP is full"]],
  Steel:[["Plated","Takes 10% less from Strike skills"],["Reflect","A Cast skill it resists bounces 30% of the damage back"]],
  Shade:[["Night-born","Mind +20% under Moonlit and +10% in the arena, with glowing eyes"],["Haunt","When it's knocked out, the attacker loses a quarter of its max HP"]],
};
const PERSONALITY = [["Bold",1,2],["Calm",4,1],["Hasty",5,4],["Careful",2,5],["Cheerful",3,2],["Gloomy",4,5],["Proud",1,4],["Timid",5,1]];
/* each personality also changes how it acts (Gid, 29 Nov 2026): STORY/CAST.md has the list */
const persOf = s => s && s.m && s.m.pers ? s.m.pers[0] : null, calmK = s => persOf(s) === "Calm" ? 0.8 : 1;

/* Dark or light text for a coloured chip. */
function textOn(hex){ const h=String(hex).replace("#",""); if(h.length<6) return "#fff"; const r=parseInt(h.slice(0,2),16),g=parseInt(h.slice(2,4),16),b=parseInt(h.slice(4,6),16); return (0.299*r+0.587*g+0.114*b)>150?"#10131c":"#fff"; }
function chipStyle(hex){ const dark=(0.299*parseInt(String(hex).slice(1,3),16)+0.587*parseInt(String(hex).slice(3,5),16)+0.114*parseInt(String(hex).slice(5,7),16))<45; return dark?"--c:#5b4a7e;color:#fff":`--c:${hex};color:${textOn(hex)}`; }
function rng(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function hashStr(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}

/* Family from where the main colour sits in the 3x3 grid. */
function pickFamily(cells,res){
  let t=0,cx=0,cy=0; cells.forEach((v,i)=>{t+=v;cx+=v*((i%3)+0.5)/3;cy+=v*(Math.floor(i/3)+0.5)/3;});
  if(t<=0) return {family:"Antik",band:"middle",shape:"compact"};
  cx/=t; cy/=t; let vx=0,vy=0;
  cells.forEach((v,i)=>{vx+=v*(((i%3)+0.5)/3-cx)**2; vy+=v*((Math.floor(i/3)+0.5)/3-cy)**2;});
  vx/=t; vy/=t;
  const band = cy<0.45?"top":cy>0.53?"bottom":"middle";
  const lr=Math.log((vx+1e-6)/(vy+1e-6));
  const shape = lr>0.42?"wide":lr<0.02?"tall":"compact";
  const map = {top:{wide:"Squib",tall:"Booly",compact:"Moko"},middle:{wide:"Skit",tall:"Stilt",compact:"Antik"},bottom:{wide:"Pinch",tall:"Chomp",compact:cx<0.5?"Chomp":"Skit"}};
  /* when the main colour gathers in one spot, like a single object in the middle of the shot, the five newer families
     (most of them everyday objects) take that place in the grid instead */
  const near = {top:{wide:"Teep",tall:"Lern",compact:"Fizz"},middle:{wide:"Plod",tall:"Bipped",compact:"Fizz"},bottom:{wide:"Plod",tall:"Bipped",compact:cx<0.5?"Teep":"Lern"}};
  /* when the main colour hugs the edges of the shot and leaves the middle to something else, the twelve families of 15 Nov 2026 take
     the place (under 8% of it in the middle ninth of the shot): the four common ones always, and the four registered ones on the right half once the ranch can register them */
  const ring = {top:{wide:"Flit",tall:"Puff",compact:"Flit"},middle:{wide:"Glop",tall:"Tock",compact:"Tock"},bottom:{wide:"Glop",tall:"Puff",compact:"Puff"}};
  const ringR = {top:{wide:"Brolly",tall:"Brolly",compact:"Mitt"},middle:{wide:"Burr",tall:"Spine",compact:"Mitt"},bottom:{wide:"Burr",tall:"Spine",compact:"Burr"}};
  /* a dark photo (a night shot, a dim room) gives the five commons of batch 3 that live in the dark */
  /* a dark or pale photo is mostly one flat colour, so the family comes from its second colour and where the main one sits */
  const G=["red","orange","yellow","green","cyan","blue","violet","pink","brown","white","silver","black"], pick5=L=>{ const s=res.second||res.ranked&&res.ranked[1], k=s?G.indexOf(s.g):Math.floor(rgbToHsv(res.main.rgb)[0]/72);   // with no second colour, the faint tint of the main one
    return L[(Math.max(0,k)+["top","middle","bottom"].indexOf(band)*2+(shape==="wide"?1:0))%5]; };
  if(res&&res.bright<0.28) return {family:pick5(["Wick","Lumo","Snooze","Inky","Cobble"]), band, shape};
  /* a pale photo (snow, a white wall, a washed-out sky, pastels) gives the other five */
  if(res&&res.bright>0.8&&res.sat<0.2) return {family:pick5(["Nimbo","Dango","Oaklet","Roly","Trundle"]), band, shape};
  /* a busy photo with four or more colours can find one of the batch 3 uncommons, once the ranch can register it */
  if(res&&res.colours>=4){ const s=res.second||res.ranked&&res.ranked[1], k=Math.max(0,s?G.indexOf(s.g):0), U=["Clank","Crease","Twiglet","Swirl","Ditty","Sizzle","Aero","Nesta","Magna","Helm","Jingle","Presto","Vroom","Shutter","Yoyo","Lava","Pogo"], f=U[(k+["top","middle","bottom"].indexOf(band)*5+(shape==="wide"?1:0))%17];
    if(FAMILY[f]&&(typeof famOpen!=="function"||famOpen(f))) return {family:f, band, shape}; }
  /* a vivid photo, bright and strongly coloured, gives one of the eight commons of batch 4 */
  if(res&&res.sat>0.78&&res.bright>0.45){ const s=res.second||res.ranked&&res.ranked[1], k=Math.max(0,s?G.indexOf(s.g):Math.floor(rgbToHsv(res.main.rgb)[0]/45)); return {family:["Bloop","Sox","Cuppy","Suds","Scoop","Tome","Gumball","Pina"][(k+["top","middle","bottom"].indexOf(band)*3+(shape==="wide"?1:0))%8], band, shape}; }
  if(cells[4]/t<0.08&&vx+vy>0.125){ const rf=ringR[band][shape], ro=cx>0.5&&(typeof famOpen!=="function"||famOpen(rf)); return {family:ro?rf:ring[band][shape], band, shape}; }
  const solid = vx+vy<0.137;   // an evenly spread colour sits near 0.148 and one spot near 0, so about 5 in 13 random photos land here
  const nf=near[band][shape], open=typeof famOpen!=="function"||famOpen(nf);   // a family still waiting on its Licence Cup falls back to the first eight
  return {family:solid&&open?nf:map[band][shape], band, shape};
}

/* Build the 20x20 label grid. Labels: 1 body, 2 parts, 3 eye white, 4 dark (mouth, brow), 5 accent tip, 6 pupil, 7 teeth. */
function buildGrid(famName, parts){
  const F=FAMILY[famName], N=20, G=Array.from({length:N},()=>Array(N).fill(0));
  const [yt,hws]=F.body, yb=yt+hws.length-1, hw=y=>(y>=yt&&y<=yb)?hws[y-yt]:0;
  const set=(x,y,l)=>{if(x>=0&&x<10&&y>=0&&y<N&&(l!==2&&l!==5||G[y][x]===0||G[y][x]===2))G[y][x]=l;};
  const put=(x,y,l)=>{if(x>=0&&x<10&&y>=0&&y<N)G[y][x]=l;};
  for(let y=yt;y<=yb;y++) for(let x=10-hw(y);x<10;x++) G[y][x]=1;
  // legs: each leg is a list of points drawn in parts colour with an accent tip, on the left half only, then mirrored
  const legLine=pts=>pts.forEach(([x,y],i)=>set(x,y,i===pts.length-1?5:2));
  const L=F.legs;
  if(L==="tentacles"){ for(let k=0;k<3;k++){const x0=10-hw(yb)+1+k*2; if(x0>9)break; for(let r=1;r<=5-k%2;r++){const x=x0+((Math.floor(r/2)+k)%2?-1:0); set(x,yb+r,r===5-k%2?5:2);} } }
  if(L==="twolegs"){ for(let r=1;r<=2;r++){set(6,yb+r,2);set(7,yb+r,2);} set(5,yb+3,2);set(6,yb+3,2);set(7,yb+3,2); }
  if(L==="stubby"){ set(5,yb+1,2);set(6,yb+1,2);set(7,yb+1,2);set(5,yb+2,2);set(6,yb+2,2); }
  if(L==="longlegs"){ for(let y=yb+1;y<=18;y++)set(8,y,2); set(7,18,2);set(6,18,5); }
  if(L==="spider"){ // three jointed legs a side: one arching off the shoulder, one off the flank, one under the body
    const rA=yt+2, eA=10-hw(rA), rB=yb-2, eB=10-hw(rB), eC=10-hw(yb);
    legLine([[eA-1,rA],[eA-2,rA-1],[eA-3,rA-1],[eA-4,rA],[eA-4,rA+1]]);
    legLine([[eB-1,rB],[eB-2,rB],[eB-3,rB+1],[eB-3,rB+2],[eB-3,rB+3]]);
    legLine([[eC+1,yb+1],[eC,yb+2],[eC,yb+3],[eC-1,yb+4]]);
  }
  if(L==="ghost"){ const w=hw(yb); for(let x=10-w;x<10;x++){ if((x+1)%3!==0) put(x,yb+1,1); if((x+1)%3===1) put(x,yb+2,1); } }
  // eyes
  const tall=yb-yt>=9, ey=Math.min(yb-3,yt+Math.max(2,Math.floor((yb-yt)*0.32)));
  if(F.eyes==="spider"){ const x=9-Math.min(3,hw(ey)-2); put(x-1,ey,3);put(x,ey,6);put(x-1,ey-1,3);put(x,ey-1,3); put(x-2,ey-2,6); put(x,ey-2,6); }
  else if(F.eyes==="cyclops"){ for(let y=ey-1;y<=ey+1;y++)for(let x=8;x<10;x++)put(x,y,3); put(7,ey,3); put(9,ey,6); put(9,ey+1,6); }
  else{
    const room=Math.min(hw(ey),hw(ey-1)||hw(ey))-2, ex=Math.max(1,Math.min(room,parts.eyes===5?4:3)), x=9-ex;
    switch(parts.eyes){
      case 0: put(x,ey-1,3);put(x,ey,6); break;
      case 1: case 5: put(x-1,ey-1,3);put(x,ey-1,3);put(x-1,ey,3);put(x,ey,6); break;
      case 2: put(x-1,ey,3);put(x,ey,6); break;
      case 3: put(x-1,ey,3);put(x,ey,6);put(x-1,ey-1,6);put(x,ey-1,1); break;
      case 4: put(x,ey-1,3);put(x,ey,6); put(x-1,ey,3); break;
      case 6: put(x-1,ey,3);put(x,ey,6); put(9,ey-2,3); put(9,ey-1,6); break;
    }
  }
  // mouth
  const my=Math.min(yb-1,ey+(tall?3:2)), mouth=F.mouth??parts.mouth;
  switch(mouth){
    case 0: put(9,my,4);put(8,my-1,4); break;
    case 1: put(8,my,4);put(9,my,4);put(8,my+1,7); break;
    case 2: put(9,my,4);put(9,my+1,4); break;
    case 3: { const x0=Math.max(10-hw(my)+1,4); for(let x=x0;x<10;x++){put(x,my,(x-x0)%2?4:7);put(x,my+1,4);} put(x0,my+2,7); break; }
    case 4: put(9,my,4); break;
  }
  // top piece
  const top=F.top??parts.top;
  if(top===1){ const x=Math.min(9,10-Math.max(2,hw(yt)-1)); set(x,yt-1,2);set(x-1,yt-2,2);set(x-1,yt-3,5); }
  if(top===2){ const x=10-hw(yt); set(x,yt-1,2);set(x-1,yt-2,5); }
  if(top===3){ for(let x=10-hw(yt);x<10;x+=2) set(x,yt-1,5); }
  if(top===4){ set(9,yt-1,2);set(9,yt-2,2);set(8,yt-3,5); }
  // arms
  const arms=F.arms??parts.arms, ay=Math.min(yb-1,Math.floor((yt+yb)/2)+1), ax=10-hw(ay)-1;
  const armPts=[], under={};
  const arm=(x,y,l)=>{ if(x<0||x>=10||y<0||y>=N) return; under[x+","+y]=G[y][x]; set(x,y,l); if(G[y][x]===l) armPts.push([x,y]); };
  if(arms===1||arms===4){ arm(ax,ay,2);arm(ax-1,ay-1,2);arm(ax-1,ay-2,5); }
  if(arms===2){ arm(ax,ay,2);arm(ax-1,ay+1,2);arm(ax-1,ay+2,5); }
  if(arms===3){ arm(ax,ay,2);arm(ax-1,ay-1,2);arm(ax-2,ay-2,5);arm(ax-1,ay-3,5); }
  // mirror
  for(let y=0;y<N;y++) for(let x=0;x<10;x++) G[y][19-x]=G[y][x];
  if(arms===4){ // wave: only the right arm's own pixels go, then it hangs down instead, so legs and top pieces are never touched
    for(const [x,y] of armPts) G[y][19-x]=under[x+","+y]||0;
    const bx=19-ax, put2=(x,y,l)=>{ if(x<N&&y<N&&(G[y][x]===0||G[y][x]===2)) G[y][x]=l; };
    put2(bx,ay,2); put2(bx+1,ay+1,2); put2(bx+1,ay+2,5);
  }
  return G;
}

/* Scale2x on the label grid, used for the Byte preview. */
function scale2x(G){
  const H=G.length,W=G[0].length,O=Array.from({length:H*2},()=>Array(W*2).fill(0));
  const at=(x,y)=>G[Math.max(0,Math.min(H-1,y))][Math.max(0,Math.min(W-1,x))];
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const P=at(x,y),A=at(x,y-1),B=at(x+1,y),C=at(x-1,y),D=at(x,y+1);
    let e0=P,e1=P,e2=P,e3=P;
    const eye=l=>l===3||l===6;
    if(eye(P)||eye(A)||eye(B)||eye(C)||eye(D)){O[2*y][2*x]=O[2*y][2*x+1]=O[2*y+1][2*x]=O[2*y+1][2*x+1]=P;continue;}
    if(C===A&&C!==D&&A!==B)e0=A; if(A===B&&A!==C&&B!==D)e1=B; if(D===C&&D!==B&&C!==A)e2=C; if(B===D&&B!==A&&D!==C)e3=D;
    O[2*y][2*x]=e0;O[2*y][2*x+1]=e1;O[2*y+1][2*x]=e2;O[2*y+1][2*x+1]=e3;
  }
  return O;
}

function rgbToHsv([r,g,b]){r/=255;g/=255;b/=255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;let h=0;
  if(d){if(mx===r)h=((g-b)/d+6)%6;else if(mx===g)h=(b-r)/d+2;else h=(r-g)/d+4;} return [h*60,mx?d/mx:0,mx];}
function hsvToRgb([h,s,v]){const f=n=>{const k=(n+h/60)%6;return Math.round(255*(v-v*s*Math.max(0,Math.min(k,4-k,1))));};return [f(5),f(3),f(1)];}
function tone(rgb,dv,ds=0){const [h,s,v]=rgbToHsv(rgb);return hsvToRgb([h,Math.max(0,Math.min(1,s+ds)),Math.max(0,Math.min(1,v+dv))]);}
function vivid(rgb,group){
  let [h,s,v]=rgbToHsv(rgb);
  if(group==="white"){s=Math.min(s,0.08);v=Math.max(v,0.9);}
  else if(group==="silver"){s=Math.min(s,0.1);v=Math.min(Math.max(v,0.62),0.78);}
  else if(group==="black"){s=Math.min(s,0.25);v=0.22;}
  else {s=Math.max(s,0.45);v=Math.min(Math.max(v,0.55),0.95);}
  return hsvToRgb([h,s,v]);
}
const css=c=>`rgb(${c[0]},${c[1]},${c[2]})`;

function paint(canvas,G,pal,scale){
  const H=G.length,W=G[0].length; canvas.width=W*scale; canvas.height=H*scale;
  const x=canvas.getContext("2d"); x.imageSmoothingEnabled=false; x.clearRect(0,0,canvas.width,canvas.height);
  const filled=(i,j)=>j>=0&&j<H&&i>=0&&i<W&&G[j][i]!==0;
  const dot=(i,j,c)=>{x.fillStyle=css(c);x.fillRect(i*scale,j*scale,scale,scale);};
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){
    const l=G[j][i];
    if(!l){ if(filled(i-1,j)||filled(i+1,j)||filled(i,j-1)||filled(i,j+1)) dot(i,j,pal.outline); continue; }
    let c={1:pal.body,2:pal.parts,3:pal.eye,4:pal.dark,5:pal.accent,6:pal.pupil,7:pal.eye,8:tone(pal.body,0.22,-0.15),10:[240,228,196],11:[255,214,74],12:tone(pal.body,0.32,-0.2)}[l]||pal.body;
    if(l===1||l===2||l===12){ if(!filled(i,j-1)) c=tone(c,0.12,-0.05); else if(!filled(i,j+1)||(W>20&&!filled(i,j+2))) c=tone(c,-0.16,0.05); }
    dot(i,j,c);
    if(W>20&&l===6&&G[j-1]&&G[j-1][i]!==6&&G[j][i-1]!==6) dot(i,j,pal.glint);
  }
}


/* Names: a mono monster is its element prefix + family; a dual monster is the pair's combo word + family. */
const PREFIX={Blaze:"Pyro",Brawl:"Kara",Spark:"Volt",Wild:"Fern",Frost:"Cryo",Tide:"Aqua",Venom:"Toxi",Charm:"Pixi",Stone:"Geo",Light:"Lumi",Steel:"Iron",Shade:"Dusk",Void:"Nyx"};
const COMBO={"Blaze|Brawl":"Fury","Blaze|Spark":"Flash","Blaze|Wild":"Ash","Blaze|Frost":"Thaw","Blaze|Tide":"Steam","Blaze|Venom":"Smog","Blaze|Charm":"Blush","Blaze|Stone":"Lava","Blaze|Light":"Sol","Blaze|Steel":"Forge","Blaze|Shade":"Coal","Brawl|Spark":"Jolt","Brawl|Wild":"Feral","Brawl|Frost":"Yeti","Brawl|Tide":"Rip","Brawl|Venom":"Sting","Brawl|Charm":"Hero","Brawl|Stone":"Brick","Brawl|Light":"Valor","Brawl|Steel":"Brass","Brawl|Shade":"Ninja","Spark|Wild":"Buzz","Frost|Spark":"Sleet","Spark|Tide":"Storm","Spark|Venom":"Acid","Charm|Spark":"Crush","Spark|Stone":"Flint","Light|Spark":"Neon","Spark|Steel":"Robo","Shade|Spark":"Glitch","Frost|Wild":"Pine","Tide|Wild":"Bog","Venom|Wild":"Thorn","Charm|Wild":"Bloom","Stone|Wild":"Moss","Light|Wild":"Glade","Steel|Wild":"Shear","Shade|Wild":"Shroom","Frost|Tide":"Floe","Frost|Venom":"Bite","Charm|Frost":"Flurry","Frost|Stone":"Berg","Frost|Light":"Aura","Frost|Steel":"Skate","Frost|Shade":"Chill","Tide|Venom":"Jelly","Charm|Tide":"Siren","Stone|Tide":"Reef","Light|Tide":"Pearl","Steel|Tide":"Rust","Shade|Tide":"Deep","Charm|Venom":"Potion","Stone|Venom":"Tar","Light|Venom":"Rad","Steel|Venom":"Lead","Shade|Venom":"Blight","Charm|Stone":"Gem","Charm|Light":"Fae","Charm|Steel":"Locket","Charm|Shade":"Vamp","Light|Stone":"Opal","Steel|Stone":"Ore","Shade|Stone":"Crypt","Light|Steel":"Chrome","Light|Shade":"Moon","Shade|Steel":"Grim"};
function speciesName(family,el1,el2){
  let pre=el2?COMBO[[el1,el2].sort().join("|")]:PREFIX[el1], body=family.toLowerCase();
  if(/^[aeiou]/.test(body)&&/[aeiou]$/.test(pre)){pre=pre.slice(0,-1); if(pre.slice(-1)===body[0]) pre=pre.slice(0,-1);}
  return pre+body;
}

/* Main entry: res is the scan result with colours, cells and photo numbers. */
/* ---------- colour easter eggs ----------
   A photo with the right mix of colours, in the right places, finds a special Snabit or puts a costume on the one it makes.
   res.raw gives each colour's share of the picture in percent, and res.g12 gives where each colour sits on a 12 by 12 grid
   (the share of each cell that colour fills). Specials are checked first since their mixes are the stricter ones. */
const EGG_SPECIAL=["Eagle","Vampire","Phoenix","Kitsune","Naga","Yeti","Kraken","Golem","Unicorn","Jack","Tengu","Tanuki","Mermaid","Diwata","Sphinx","Garuda","Werewolf","Minotaur","Dragon","Thunderbird","Hydra","Griffin","Kirin","Salamander","Bakunawa","Cerberus","Djinn","Troll","Mummy","Sarimanok"];
const COSTUMES=["Panda","Bee","Ladybug","Watermelon","Candy cane","Tiger","Zebra","Cow","Penguin","Strawberry","Rubber duck","Clownfish"];
function eggStats(res,g){ const G=res.g12&&res.g12[g]; if(!G) return null; let t=0,cx=0,cy=0;
  for(let i=0;i<144;i++){ const v=G[i]; t+=v; cx+=v*((i%12)+0.5)/12; cy+=v*(Math.floor(i/12)+0.5)/12; }
  if(t<=0) return null; cx/=t; cy/=t; let vv=0; for(let i=0;i<144;i++){ const v=G[i]; vv+=v*((((i%12)+0.5)/12-cx)**2+((Math.floor(i/12)+0.5)/12-cy)**2); }
  const rows=Array.from({length:12},(_,r)=>{ let a=0; for(let c=0;c<12;c++) a+=G[r*12+c]; return a/12; }), cols=Array.from({length:12},(_,c)=>{ let a=0; for(let r=0;r<12;r++) a+=G[r*12+c]; return a/12; });
  return {cx,cy,spread:Math.sqrt(vv/t),rows,cols}; }
/* how many times a colour's band profile crosses its own average: stripes cross often, one block crosses once or twice */
const eggCross=a=>{ const m=a.reduce((x,y)=>x+y,0)/a.length; let n=0; for(let i=1;i<a.length;i++) if((a[i-1]-m)*(a[i]-m)<0) n++; return n; };
function eggOf(res){
  if(!res||!res.raw||!res.g12) return null;
  const R=g=>res.raw[g]||0, S=g=>eggStats(res,g), sum=(...g)=>g.reduce((a,k)=>a+R(k),0);
  const striped=g=>{ const s=S(g); return !!s&&(eggCross(s.rows)>=3||eggCross(s.cols)>=3); };
  // specials
  { const bl=R("blue")>=R("violet")?"blue":"violet";   // navy reads as blue or violet depending on the light
    if(R("red")>=14&&R("white")>=14&&R(bl)>=7&&sum("red","white",bl)>=65){ const b=S(bl); if(b&&(Math.abs(b.cx-0.5)>0.1||Math.abs(b.cy-0.5)>0.1)&&b.spread<0.3&&striped("red")) return {special:"Eagle"}; } }   // the blue corner can be in any corner, whichever way the phone is held
  if(R("black")>=45&&R("white")>=10&&R("red")>=3&&R("red")<=20&&sum("black","white","red")>=85) return {special:"Vampire"};
  if(R("red")>=10&&R("orange")>=10&&R("yellow")>=10&&sum("red","orange","yellow")>=65){ const r=S("red"),y=S("yellow"); if(r&&y&&r.cy>y.cy+0.12) return {special:"Phoenix"}; }
  if(R("white")>=55&&R("red")>=6&&R("red")<=35&&sum("white","red")>=85){ const r=S("red"); if(r&&Math.abs(r.cx-0.5)<0.12&&Math.abs(r.cy-0.5)<0.12&&r.spread<0.2) return {special:"Kitsune"}; }
  if(R("green")>=40&&R("yellow")>=8&&sum("green","yellow")>=65){ const g=S("green"); if(g&&(Math.max(...g.rows)>0.55||Math.max(...g.cols)>0.55)) return {special:"Naga"}; }
  if(sum("white","silver")>=72&&sum("cyan","blue")>=3&&sum("cyan","blue")<=22){ const w=S("white"); if(w&&w.spread>0.2) return {special:"Yeti"}; }
  // the four of 15 Nov 2026: a deep-sea spiral, a grey block with a moss line, a pale horn over pastel bands, and three cuts in an orange round
  if(R("blue")>=35&&R("violet")>=6&&sum("blue","violet","black")>=72){ const b=S("blue"); if(b&&b.spread>0.18) return {special:"Kraken"}; }
  if(R("silver")>=35&&R("green")>=3&&R("green")<=20&&sum("silver","brown","green","black")>=75&&R("brown")+R("black")>=4) return {special:"Golem"};
  if(R("white")>=35&&R("pink")>=6&&sum("violet","cyan","yellow")>=4&&sum("white","pink","violet","cyan","yellow")>=78) return {special:"Unicorn"};
  if(R("orange")>=40&&R("black")>=4&&R("black")<14&&R("green")>=1){ const o=S("orange"), k=S("black"); if(o&&k&&Math.abs(o.cx-0.5)<0.15&&Math.abs(o.cy-0.5)<0.15&&Math.abs(k.cx-0.5)<0.12) return {special:"Jack"}; }   // under the Tiger's 15% black, so the two never overlap
  // the specials of 16 Nov 2026
  if(R("red")>=40&&R("white")>=6&&R("white")<=30&&R("green")>=2&&R("green")<=20&&R("black")<8&&R("yellow")<3){ const g=S("green"), w=S("white"), r=S("red"); if(g&&w&&r&&g.cy>r.cy+0.05&&g.cx<0.5&&w.cy<g.cy) return {special:"Tengu"}; }   // green below the red, so a Strawberry (green on top) never reads as one
  if(R("brown")>=40&&R("black")>=10&&R("black")<=32&&R("green")>=1.5&&R("green")<=15&&R("silver")<20){ const k=S("black"); if(k&&Math.max(...k.rows)>0.6&&Math.abs(k.cy-0.5)<0.15) return {special:"Tanuki"}; }   // a dark band across the middle
  if(R("cyan")>=50&&R("cyan")>R("blue")*2&&R("pink")>=5&&R("pink")<=25&&R("white")>=1&&sum("white","silver")<20){ const p=S("pink"), cy=S("cyan"), w=S("white"); if(p&&cy&&w&&p.cy<0.35&&p.spread<0.22&&cy.spread>0.35&&w.cy>p.cy+0.2) return {special:"Mermaid"}; }   // a tight pink fin at the top of a teal field, pale scales below it
  if(R("pink")>=40&&R("green")>=10&&R("green")<=38&&R("yellow")>=1&&R("yellow")<=12&&R("black")<3){ const p=S("pink"), g=S("green"), y=S("yellow");
    if(p&&g&&y&&p.spread>=g.spread&&Math.abs(g.cx-0.5)<0.08&&Math.abs(y.cx-0.5)<0.1&&Math.abs(y.cy-0.5)<0.12&&y.spread<0.12) return {special:"Diwata"}; }   // green either side of a small yellow middle; a Watermelon's rind spreads wider than its pink
  if(R("yellow")>=35&&R("blue")>=10&&R("blue")<=35&&R("black")<8&&striped("blue")){ const b=S("blue"); if(b&&b.cy<0.5) return {special:"Sphinx"}; }   // blue stripes across the top half
  if(R("yellow")>=45&&R("red")>=15&&R("red")<=40&&R("orange")<10&&R("blue")<=10&&R("black")<5){ const r=S("red"), y=S("yellow"); if(r&&y&&r.cy<y.cy-0.08&&Math.abs(r.cx-0.5)<0.1) return {special:"Garuda"}; }   // red wings rising over gold; a Phoenix has orange and its red at the bottom
  if(R("silver")>=50&&R("white")>=5&&R("white")<=25&&R("black")>=3&&R("black")<=18&&R("green")<3){ const w=S("white"), k=S("black"); if(w&&k&&w.cy<0.45&&k.cy>0.5) return {special:"Werewolf"}; }   // a moon above, dark slashes below
  if(R("brown")>=55&&R("white")>=8&&R("white")<=30&&R("black")<6){ const w=S("white"); if(w&&Math.abs(w.cx-0.5)<0.08&&w.cy<0.55&&eggCross(w.rows)>=3) return {special:"Minotaur"}; }   // pale horns and a pale ring, two bands down the middle of brown
  if(R("green")>=55&&R("orange")>=4&&R("orange")<=25&&R("yellow")<6&&R("red")<6){ const o=S("orange"); if(o&&o.cy<0.4&&o.spread<0.2) return {special:"Dragon"}; }   // one orange flame near the top of green
  if(R("blue")>=50&&R("yellow")>=10&&R("yellow")<=35&&R("violet")<5&&R("red")<5&&R("white")<10){ const y=S("yellow"); if(y&&Math.max(...y.rows)>0.5&&Math.max(...y.cols)<0.45&&Math.abs(y.cx-0.5)<0.1&&y.cy<0.6) return {special:"Thunderbird"}; }   // a yellow bolt right across blue
  // the specials of 17 Nov 2026
  if(R("violet")>=45&&R("green")>=15&&R("green")<=45&&R("yellow")<5&&R("black")<8){ const g=S("green"); if(g&&eggCross(g.cols)>=5) return {special:"Hydra"}; }   // three green necks up a violet field
  if(R("orange")>=55&&R("white")>=10&&R("white")<=35&&R("yellow")>=1&&R("black")<5){ const w=S("white"), o=S("orange"); if(w&&o&&w.cy<0.3&&Math.max(...w.rows)>0.85&&o.cy>0.5) return {special:"Griffin"}; }   // a white band right across the top of orange
  if(R("cyan")>=55&&R("orange")>=10&&R("orange")<=35&&R("pink")<3&&R("black")<5){ const o=S("orange"); if(o&&o.cy>0.7&&eggCross(o.cols)>=5) return {special:"Kirin"}; }   // a row of orange flames under teal
  if(R("black")>=60&&R("orange")>=6&&R("orange")<=25&&R("white")<4&&R("red")<6){ const o=S("orange"); if(o&&o.spread>0.28&&eggCross(o.rows)>=3&&eggCross(o.cols)>=3) return {special:"Salamander"}; }   // orange spots all over black
  if(R("blue")>=60&&R("cyan")>=5&&R("cyan")<=25&&R("white")>=3&&R("white")<=18&&R("yellow")<3&&R("violet")<6){ const w=S("white"), c=S("cyan"); if(w&&c&&w.cy<0.4&&w.spread<0.18&&c.cy>w.cy+0.2) return {special:"Bakunawa"}; }   // a small moon above a teal serpent
  if(R("black")>=45&&R("red")>=15&&R("red")<=40&&R("white")>=3&&R("white")<=15&&R("yellow")<3){ const r=S("red"), w=S("white"); if(r&&w&&Math.max(...r.rows)>0.8&&Math.max(...r.cols)<0.4&&eggCross(w.cols)>=5) return {special:"Cerberus"}; }   // a red collar across black with three white spikes
  if(R("blue")>=65&&R("yellow")>=4&&R("yellow")<=20&&R("white")>=2&&R("white")<=15&&R("cyan")<5&&R("violet")<6){ const y=S("yellow"), w=S("white"); if(y&&w&&y.cy>0.7&&w.cy<y.cy-0.2) return {special:"Djinn"}; }   // a gold lamp at the bottom of blue with pale smoke above
  if(R("green")>=55&&R("brown")>=10&&R("brown")<=35&&R("orange")<4&&R("yellow")<5&&R("white")>=1&&R("white")<8){ const b=S("brown"), w=S("white"); if(b&&w&&b.spread>0.22&&Math.max(...b.rows)<0.45&&Math.max(...b.cols)<0.45&&w.cy>0.6) return {special:"Troll"}; }   // a brown club across green, white tusks low down
  if(R("white")>=30&&R("silver")>=20&&sum("white","silver")>=88&&R("yellow")>=1&&R("yellow")<6){ const w=S("white"), g=S("silver"); if(w&&g&&eggCross(w.rows)>=4&&eggCross(g.rows)>=4) return {special:"Mummy"}; }   // grey and white wraps with one gold eye
  if(R("white")>=35&&["red","orange","yellow","green","blue","violet"].filter(g=>R(g)>=3).length>=5){ const y=S("yellow"), g=S("green"), b=S("blue"); if(y&&g&&b&&(y.cx-g.cx)*(g.cx-b.cx)>0&&Math.abs(y.cx-b.cx)>0.25) return {special:"Sarimanok"}; }   // a rainbow fan on white, in rainbow order
  // costumes. The second set goes first where it could be read as one of the first five: Penguin and Zebra before Panda,
  // Clownfish and Tiger before Bee, Rubber duck before Bee
  if(R("black")>=28&&R("white")>=12&&R("orange")>=2&&R("orange")<=14&&sum("black","white","orange")>=82) return {costume:"Penguin"};
  if(R("black")>=25&&R("white")>=25&&sum("black","white")>=82&&striped("black")&&striped("white")) return {costume:"Zebra"};
  if(R("white")>=45&&R("black")>=10&&R("black")<28&&sum("white","black")>=80){ const k=S("black"); if(k&&k.spread>0.22) return {costume:"Cow"}; }
  if(R("orange")>=30&&R("white")>=15&&R("black")<=18&&sum("orange","white","black")>=72&&striped("white")) return {costume:"Clownfish"};
  if(R("orange")>=30&&R("black")>=15&&sum("orange","black")>=70&&striped("black")) return {costume:"Tiger"};
  if(R("yellow")>=55&&R("orange")>=1.5&&R("orange")<=20&&R("black")<=10&&sum("yellow","orange")>=72) return {costume:"Rubber duck"};
  if(R("red")>=40&&R("green")>=4&&R("green")<=22&&R("yellow")>=2&&R("black")<=8){ const r=S("red"),g=S("green"); if(r&&g&&g.cy<r.cy-0.15) return {costume:"Strawberry"}; }
  if(R("black")>=28&&R("white")>=28&&sum("black","white")>=82) return {costume:"Panda"};
  if(R("yellow")>=25&&R("black")>=18&&sum("yellow","black")>=65&&striped("black")) return {costume:"Bee"};
  if(R("red")>=40&&R("black")>=8&&R("black")<=35&&sum("red","black")>=72){ const k=S("black"); if(k&&k.spread>0.22) return {costume:"Ladybug"}; }
  if(R("green")>=12&&sum("red","pink")>=25&&R("black")>=0.3&&R("black")<=15){ const g=S("green"),r=S(R("red")>=R("pink")?"red":"pink");
    if(g&&r&&g.spread>r.spread+0.04&&Math.abs(r.cx-0.5)<0.15&&Math.abs(r.cy-0.5)<0.15) return {costume:"Watermelon"}; }
  if(R("red")>=25&&R("white")>=25&&sum("red","white")>=72&&(striped("red")||striped("white"))) return {costume:"Candy cane"};
  return null;
}

/* ---------- the horrors' stones ----------
   A horror that leaves the ranch leaves its Pattern Stone, drawn in its three colours. A scan with those three colours filling
   the middle of the shot calls it back at Bit, but only between 9pm and 3am on the phone's own clock, with its stone on the
   ranch and no other horror there or in the Freezer (Gid, 16 Nov 2026). Any other time the same scan makes a regular Snabit. */
const HORROR_EGG={Cthulhu:["green","brown","yellow"],Hastur:["yellow","black","orange"],Shoggoth:["black","white","red"],Dagon:["cyan","green","white"],
  Migo:["pink","silver","brown"],Nightgaunt:["black","violet","white"],Ghoul:["silver","brown","red"],Gug:["pink","brown","white"],Yog:["violet","cyan","pink"],Shub:["black","brown","green"]};
// the horror whose three colours lead the middle of the shot (the middle half each way), with 80% of it between them and the
// least of the three at least a third of the most. The colour round the edges is the table or wall the stone sits on when it
// isn't one of the three, so it's left out of the count
function horrorEgg(res){
  if(!res||!res.g12) return null;
  const mid={}, rim={};
  for(const g in res.g12) for(let i=0;i<144;i++){ const x=i%12, y=Math.floor(i/12), v=res.g12[g][i]||0;
    if(x>=3&&x<9&&y>=3&&y<9) mid[g]=(mid[g]||0)+v/36; else if(x<2||x>9||y<2||y>9) rim[g]=(rim[g]||0)+v; }
  const bg=Object.keys(rim).sort((a,b)=>rim[b]-rim[a])[0];
  return Object.keys(HORROR_EGG).find(f=>{ const K=HORROR_EGG[f], v=K.map(g=>mid[g]||0), lo=Math.min(...v), out=K.includes(bg)?0:(mid[bg]||0);
    return lo>=0.08&&lo>=0.3*Math.max(...v)&&v[0]+v[1]+v[2]>=0.8*(1-out)&&Object.keys(mid).every(g=>K.includes(g)||g===bg&&!K.includes(bg)||mid[g]<lo); })||null;
}
const horrorHour=now=>{ const h=now.getHours(); return h>=21||h<3; };
const horrorOwned=()=>typeof PLAYER!=="undefined"&&!!PLAYER&&(PLAYER.roster||[]).some(e=>e.m&&FAMILY[e.m.family]&&FAMILY[e.m.family].horror);
// the horror this scan calls, or null: its stone on the ranch, the witching hour, and no horror already on the ranch
function horrorCall(res,now=new Date()){
  const f=horrorEgg(res); if(!f||!horrorHour(now)||horrorOwned()) return null;
  return typeof PLAYER!=="undefined"&&PLAYER&&(PLAYER.stones||[]).includes(f)?f:null;
}

function hatch(res,now=new Date(),ov={}){
  const el1=EL[res.main.g], el2=res.second?EL[res.second.g]:null;
  const hc=ov.family?null:horrorCall(res,now);
  let egg0=ov.family?null:hc?{special:hc}:eggOf(res); if(egg0&&egg0.costume&&!ov.costume&&typeof cosOpen==="function"&&!cosOpen(egg0.costume)) egg0=null;
  if(egg0&&egg0.special&&typeof stoneOpen==="function"&&!stoneOpen(egg0.special)) egg0=null;   // a special needs its Pattern Stone found on an expedition first   // a costume still waiting to be opened makes a plain Snabit
  const pf=pickFamily(res.cells,res), egg=egg0, family=ov.family||(egg&&egg.special)||pf.family, band=pf.band, shape=pf.shape;
  const F=FAMILY[family];
  const sat=res.sat, con=res.contrast, bri=res.bright;
  const parts={
    eyes: Math.floor(((rgbToHsv((res.second||res.ranked[1]||res.main).rgb)[0])/360)*7)%7,
    mouth: Math.max(0,Math.min(4,Math.floor((con-0.08)/0.05))),
    top: Math.floor(sat*10)%5,
    arms: Math.floor(bri*10)%5,
  };
  if(ov.parts) Object.assign(parts,ov.parts(parts));
  const seed=hashStr(res.photoKey+"|"+Math.floor(now.getTime()/60000));
  const R=rng(seed);
  // colours
  const third=res.ranked.find(r=>r!==res.main&&r!==res.second&&r!==(res.mono?res.ranked[1]:null));
  const body=vivid(res.main.rgb,res.main.g);
  const parts2=res.second?vivid(res.second.rgb,res.second.g):tone(body,-0.22,0.05);
  const accent=third?vivid(third.rgb,third.g):tone(body,0.25,-0.1);
  const dark=res.main.g==="black";
  const pal={body,parts:parts2,accent,eye:[244,244,240],pupil:dark?[255,214,74]:[22,20,28],dark:dark?[8,8,12]:tone(body,-0.45),outline:dark?[2,2,6]:(()=>{const [h,s2,v]=rgbToHsv(body);return hsvToRgb([h,Math.min(1,s2+0.2),Math.min(0.2,v*0.3)]);})(),glint:[255,255,255]};
  const grid=buildGrid(family,parts);
  // stats
  const lean=(F.base).slice();
  const mag=res.mono?15:10;
  lean[LEAN[el1][0]]+=mag; lean[LEAN[el1][1]]-=mag;
  if(el2){lean[LEAN[el2][0]]+=5; lean[LEAN[el2][1]]-=5;}
  const talent=STATS.map(()=>Math.floor(R()*16));
  const pers=PERSONALITY[Math.floor(R()*PERSONALITY.length)];
  const mult=STATS.map(()=>1);
  if(sat>0.4){mult[1]*=1.1;mult[2]*=0.9;}else{mult[2]*=1.1;mult[1]*=0.9;}
  if(con>0.2){mult[5]*=1.1;mult[0]*=0.9;}else{mult[0]*=1.1;mult[5]*=0.9;}
  mult[pers[1]]*=1.1; mult[pers[2]]*=0.9;
  const stats=lean.map((b,i)=>Math.round((b+talent[i])*mult[i]));
  // ability
  let hiddenChance=(res.mono?0.12:0.03)*(bri<0.3?2:1);
  const hidden=R()<hiddenChance&&!F.special;   // a special has no hidden ability to roll
  const ability=F.special?F.ability:hidden?EL_ABILITY[el1][1]:(R()<0.5?F.ability:EL_ABILITY[el1][0]);
  const costume=ov.costume||(egg&&egg.costume)||null;
  const base0=buildPool(el1,el2,res.pool), cs=costume&&typeof COSTUME_SKILLS!=="undefined"?Object.keys(COSTUME_SKILLS).filter(n=>COSTUME_SKILLS[n].costume===costume):[];
  const pool=cs.length?[base0[0],cs[0],...base0.slice(1),...cs.slice(1)]:base0, skills=pool.slice(0,2);   // a costume's first skill comes with it
  const lifespan=Math.round(36+12*bri); // months: 3 to 4 years, so a well-raised Snabit reaches S around the middle of its life, the way MR2's do
  return {pool,name:speciesName(family,el1,el2),family,costume,special:!!F.special,band,shape,el1,el2,mono:res.mono,parts,grid,pal,stats,talent,pers,ability,hidden,hiddenChance,skills,lifespan};
}
