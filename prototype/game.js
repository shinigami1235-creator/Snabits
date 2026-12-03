/* Snabits shared game state: the save, the roster and Freezer, levels, grades, fight stats, items and fight habits.
   Needs monster.js, skills.js and battle.js. */
const SAVE_KEY="snabits.save.v1";
const GRADES=["E","D","C","B","A","S"];
/* The first eight families can be scanned from the start, and the other five each open a different way (STORY/WORLD.md):
   Plod and Teep through their Licence Cup at grade D and A, Bipped by winning a Strength contest, Fizz when Dr. Ines comes
   at grade B, and Lern at the Lantern Festival once the ranch is grade C. Until then a scan that would have made one of them
   makes one of the first eight. A save from before this keeps any family it already raised. */
const LICENCE={Plod:"D",Bipped:"C",Fizz:"B",Teep:"A",Lern:"C",Mitt:"C",Brolly:"D",Spine:"B",Burr:"C",Clank:"C",Crease:"D",Twiglet:"B",Swirl:"C",Ditty:"D",Sizzle:"C",Aero:"B",Nesta:"B",Magna:"A",Helm:"B",Jingle:"C",Presto:"B",Vroom:"D",Shutter:"C",Yoyo:"B",Lava:"C",Pogo:"A"};   // the grade each one's way in needs
const LICENCE_CUP={Plod:true,Teep:true};
function famOpenList(){ if(!PLAYER) return null;
  if(!PLAYER.famOpen){ PLAYER.famOpen=[]; for(const e of PLAYER.roster||[]){ const f=e.m&&(FAMILY[e.m.family]&&FAMILY[e.m.family].of?FAMILY[e.m.family].of:[e.m.family]); for(const x of f||[]) if(LICENCE[x]&&!PLAYER.famOpen.includes(x)) PLAYER.famOpen.push(x); } }
  return PLAYER.famOpen; }
function famOpen(f){ if(!LICENCE[f]) return true; const L=famOpenList(); if(L&&f==="Fizz"&&!L.includes(f)&&typeof story==="function"&&story().seen&&story().seen.gradeB) L.push(f);   // a save that met Dr. Ines at B before this
  return !L||L.includes(f); }
/* Costumes open one at a time too, each its own way (STORY/WORLD.md): contests, festivals, good trip weeks, the bestiary
   and a pattern card from Nora's shop. A costume's pattern scanned before then makes a plain Snabit. A save from before
   keeps any costume it already raised. Nothing in the game says how each one opens. */
function cosOpenList(){ if(!PLAYER) return null;
  if(!PLAYER.cosOpen){ PLAYER.cosOpen=[]; for(const e of PLAYER.roster||[]) if(e.m&&e.m.costume&&!PLAYER.cosOpen.includes(e.m.costume)) PLAYER.cosOpen.push(e.m.costume); }
  return PLAYER.cosOpen; }
function cosOpen(k){ const L=cosOpenList(); return !L||L.includes(k); }
/* opens a costume and hands back the line that says so, or null when it was already open */
function openCos(k,how){ const L=cosOpenList(); if(!L||L.includes(k)) return null; L.push(k);
  return `${how} The Snaboscope can find a Snabit in a ${k} costume now.`; }
function openFam(f){ const L=famOpenList(); if(L&&!L.includes(f)) L.push(f); }
const GRADE_INFO={E:{lv:[1,10],earned:[0,40],purse:200},D:{lv:[8,18],earned:[40,120],purse:500},C:{lv:[15,28],earned:[100,220],purse:1200},
  B:{lv:[25,38],earned:[200,320],purse:3000},A:{lv:[35,48],earned:[300,420],purse:5000},S:{lv:[45,60],earned:[400,520],purse:8000}};   // MR2 tops out at 5,000G, so the loan is paid over a career rather than by one cup
const expNeed=L=>10+6*L;
/* What the ranch earns as its best Snabit climbs the grades, the way MR2 opens new places and monsters as your breeder rank goes up */
const rankIdx=()=>PLAYER&&typeof bestGrade==="function"?GRADES.indexOf(bestGrade()):0;   // no save loaded yet (a scan from the practice arena): grade E
const PERKS=[
  ["E","Trips to 4 regions, 3 wild fights a week, a Freezer for 20"],
  ["D","Trips to 7 regions, 4 wild fights a week, rival matches with Rook, new scans start a little stronger"],
  ["C","Trips to 10 regions, 5 more Freezer spaces, Nora keeps a second held item, hidden abilities turn up more often in scans"],
  ["B","Trips to all 12 regions, 5 wild fights a week, Nora sells fusion catalysts, new scans start stronger again"],
  ["A","Trips to The Rift, 5 more Freezer spaces, hidden abilities turn up twice as often in scans"],
  ["S","Invites to the Majors and the Legend Cup, Nora sells Life seeds, new scans start at their strongest"]];
const tripRegionCount=()=>[4,7,10,12,12,12][rankIdx()];
const wildPerWeek=()=>3+(rankIdx()>=1?1:0)+(rankIdx()>=3?1:0);
/* new scans start with a little more in every stat as the ranch climbs, and hidden abilities come up more often */
function scanBoost(m){ const g=rankIdx(), add=[0,2,4,6,8,10][g]; if(add) m.stats=m.stats.map(v=>v+add);
  if(!m.hidden&&!m.special&&g>=2&&Math.random()<m.hiddenChance*(g>=4?1:0.5)&&typeof EL_ABILITY!=="undefined"){ m.hidden=true; m.ability=EL_ABILITY[m.el1][1]; } return m; }   // a special Snabit keeps its own ability
const freezerMax=()=>(PLAYER&&PLAYER.upgrades&&PLAYER.upgrades["Big Freezer"]?30:20)+(rankIdx()>=2?5:0)+(rankIdx()>=4?5:0);
const tierOf=n=>{ const l=SKILLS[n].lv; return l<=8?1:l<=20?2:3; };

/* Items the bag can hold. Snacks are in ranch.js; these are the finds. */
const ITEMS={
  "Medicine":{rarity:1,desc:"Cures a cold or an injury"},
  "Ball":{rarity:1,desc:"A toy. Play takes 5 more stress off that week"},
  "Stat seed":{rarity:2,desc:"Fusion catalyst: +20 to one start stat"},
  "Element stone":{rarity:2,desc:"Fusion catalyst: sets the child's element"},
  "Lucky bit":{rarity:2,desc:"Fusion catalyst: more part mutations"},
  "Life fruit":{rarity:3,desc:"+3 months of lifespan, once per monster"},
  "Rebirth seed":{rarity:3,desc:"Rebirths an old monster as a fresh Bit"},
};
/* What the bag and the shops say about each thing: a hint at what it does, never the numbers.
   The exact effect shows after it when Show hidden numbers is on. */
const DESC={
  "Rice ball":"Plain and filling. It won't thank you for it.","Milk":"Warm and gentle on the tummy.","Fish":"Fresh from the market. A solid meal.",
  "Jelly":"Light and wobbly. Good for trimming down.","Meat":"Rich and hearty. Fattening.","Vitamin pack":"Tastes like medicine but melts stress away.",
  "Cool leaf":"A minty leaf that relieves stress.","Energy nut":"A crunchy nut that perks up a tired body.","Berry":"Sweet and juicy. A small pick-me-up.",
  "Candy":"Sugary. Not something to have too often.","Honey cake":"Sweet and fattening. It'll love you for it.","Bitter root":"Tastes awful. It listens better afterwards.",
  "Slim tea":"A grassy tea for slimming down. Tiring, though.",
  "Medicine":"Bitter syrup for colds and sprains.","Duck pattern":"A League pattern card, printed in yellow.","Ball":"A bouncy toy for playtime.","Stat seed":"A seed packed with strength, for fusion.",
  "Element stone":"A stone that hums with one element. For fusion or to hold in battle.","Lucky bit":"A shiny charm. Luck seems to follow it.",
  "Life fruit":"A rare fruit said to add to a life.","Rebirth seed":"Lets an old Snabit start over.",
  "Energy cell":"A buzzing battery. More energy in a fight, a bit less body.","Life seed":"Sprouts when a fight starts going badly.",
  "Cap":"A sporty cap that lifts its spirits.","Top hat":"Very distinguished. Wise, if a little slow.","Crown":"Fit for a champion. It learns quicker but gets proud.",
  "Party hat":"Gets the fun started early in a fight.","Bow":"A cute bow. Cheerful rather than fierce.","Sunglasses":"Looks cool. Hits harder when it lands, misses a little more.",
  "Monocle":"For studying the opponent up close.","Mustache":"A strongman's mustache.","Bat wings":"Light and quick but flimsy. It might learn to fly.",
  "Angel wings":"Soft feathers that lift the spirit. It might learn to fly.","Boots":"Sturdy boots. Steady footing, heavy steps."
};
const itemDesc=k=>{ if(k.startsWith("Skill chip: ")) return "Teaches "+k.slice(12); const d=DESC[k]||"";
  if(!(typeof RS!=="undefined"&&RS&&RS.showNums)) return d;
  const exact=typeof SNACK_FX!=="undefined"&&SNACK_FX[k]||ITEMS[k]&&ITEMS[k].desc||typeof HELD!=="undefined"&&HELD[k]&&HELD[k].desc||typeof WORN!=="undefined"&&WORN[k]&&wornText(k)||"";
  return exact?`${d} (${exact})`:d; };
const COMMON_FINDS=["Berry","Cool leaf","Candy","Energy nut"];
const UNCOMMON_FINDS=["Medicine","Ball","Honey cake","Bitter root","Slim tea","chip1"];
const RARE_FINDS=["Stat seed","Element stone","Lucky bit","chip2"];
const VERY_RARE=["Life fruit","Rebirth seed"];

let PLAYER=null;
function newPlayer(){ return {bits:600,week:0,bag:{"Cool leaf":2,"Energy nut":2,"Berry":3,"Candy":2,"Honey cake":2,"Bitter root":2,"Slim tea":1,"Medicine":1},roster:[],active:null,nextId:1,archive:[]}; }
function loadGame(){
  try{ const t=localStorage.getItem(SAVE_KEY); PLAYER=t?JSON.parse(t):newPlayer(); }catch(e){ PLAYER=newPlayer(); }
  for(const e of PLAYER.roster) if(e.m.hybridOf) registerHybrid(...e.m.hybridOf);
  return PLAYER;
}
/* A hybrid family: the first family's body on the second family's legs. */
function registerHybrid(a,b){
  const name=a.slice(0,3)+b.slice(-3).toLowerCase(), A=FAMILY[a], Bf=FAMILY[b];
  if(!FAMILY[name]) FAMILY[name]={of:[a,b],body:A.body,legs:Bf.legs,eyes:A.eyes,mouth:A.mouth,top:A.top,arms:Bf.legs==="spider"?0:Bf.arms,base:A.base.map((v,i)=>Math.round((v+Bf.base[i])/2)),ability:A.ability};
  if(!EVO_TOTAL[name]) EVO_TOTAL[name]=EVO_TOTAL[a].map((v,i)=>Math.round((v+EVO_TOTAL[b][i])/2));
  return name;
}
function saveGame(){
  if(!PLAYER) return;
  if(RS&&RS.id){ const e=PLAYER.roster.find(r=>r.id===RS.id); if(e) e.st=packRanch(RS); }
  try{ localStorage.setItem(SAVE_KEY,JSON.stringify(PLAYER)); }catch(e){}
  askPersist();
}
const hasSave=()=>{ try{ return !!localStorage.getItem(SAVE_KEY); }catch(e){ return false; } };
/* The save file. The game lives in this browser's storage, which survives refreshes and closing the tab but not
   "Clear site data", so the player can keep a copy as a .json file and load it back on any phone or computer. */
let PERSIST_ASKED=false;
/* Installing it as an app: Chrome offers it once the page qualifies, and the Install buttons show only then. */
let INSTALL=null;
const installShow=()=>document.querySelectorAll(".install-btn").forEach(b=>b.hidden=!INSTALL);
addEventListener("beforeinstallprompt",e=>{ e.preventDefault(); INSTALL=e; installShow(); });
addEventListener("appinstalled",()=>{ INSTALL=null; installShow(); });
function installApp(){ if(!INSTALL) return; const p=INSTALL; INSTALL=null; p.prompt(); p.userChoice.finally(installShow); }
function askPersist(){ if(PERSIST_ASKED) return; PERSIST_ASKED=true; try{ if(navigator.storage&&navigator.storage.persist) navigator.storage.persist(); }catch(e){} }
/* the file is JSON with the save squeezed by gzip into one base64 line: about 4 KB for 20 Snabits */
const b64=buf=>{ let s=""; const u=new Uint8Array(buf); for(let i=0;i<u.length;i+=0x8000) s+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000)); return btoa(s); };
const unb64=t=>Uint8Array.from(atob(t),ch=>ch.charCodeAt(0));
const squeeze=async(txt,how)=>new Response(new Blob([txt]).stream().pipeThrough(how)).arrayBuffer();
async function exportSave(){
  saveGame(); const d=new Date(); PLAYER.lastExport=d.toISOString(); saveGame();
  const txt=JSON.stringify(PLAYER); let body;
  try{ body=JSON.stringify({game:"snabits",v:2,saved:d.toISOString(),gz:b64(await squeeze(txt,new CompressionStream("gzip")))}); }
  catch(e){ body=JSON.stringify({game:"snabits",v:1,saved:d.toISOString(),save:PLAYER}); }
  const a=document.createElement("a"); a.href=URL.createObjectURL(new Blob([body],{type:"application/json"})); a.download="snabits-save.json"; document.body.appendChild(a); a.click();
  setTimeout(()=>{ URL.revokeObjectURL(a.href); a.remove(); },2000);
}
async function readSaveFile(file){
  const bad=()=>new Error("That file isn't a Snabits save.");
  let o; try{ o=JSON.parse(await file.text()); }catch(e){ throw bad(); }
  let p=o;
  if(o&&o.game==="snabits"){ if(o.gz){ try{ p=JSON.parse(new TextDecoder().decode(await squeeze(unb64(o.gz),new DecompressionStream("gzip")))); }catch(e){ throw bad(); } } else p=o.save; }
  if(!p||!Array.isArray(p.roster)||typeof p.week!=="number") throw bad();
  return {p,saved:o.saved?new Date(o.saved):null};
}
function applySave(p){ localStorage.setItem(SAVE_KEY,JSON.stringify(p)); location.hash=location.hash.replace(/(^#|&)test(&|$)/,"$1"); location.reload(); }
const saveSummary=(p,saved)=>`${p.roster.length} Snabit${p.roster.length===1?"":"s"} and ${p.bits} bits${saved?`, saved ${saved.toLocaleDateString(undefined,{day:"numeric",month:"short",year:"numeric"})}`:""}`;

/* Ranch state fields that persist. Everything else (puppet, particles, props) is rebuilt. */
const KEEP=["worn","held","weather","weatherBonus","majorInvite","master","stage","mark","mark2","variant","wanderEl","stageRegions","stageCups","neglect","cleanRun","uses","book","grid","tp","lastTrained","used","spoil","fear","fatigue","stress","weight","like","dis","known","mess","messKind","messSpots",
  "learned","injured","sick","strainRun","petWeek","playWeek","snackWeek","mealMonth","mealDay","hungerDay","hinted","toldEvo","slackBonus","dead","level","exp","grade",
  "wins","losses","habits","fightNo","equip","skillsKnown","away","fruitUsed","cups","majors","born","likeT","disT","found","log",
  "arPresets","arPreset","arHabit","towerBest","read","exQual","wildWeek","wildCount","phaseSeen","amber","shards","proudNext","sulkWk"];   // amber and shards: how many treasures it has used, so the limits hold after a reload   // arena presets and habits, the paid growth reading, the Summer Exhibition place, this week's wild fights, the last age note
function packRanch(s){ const o={}; for(const k of KEEP) if(s[k]!==undefined) o[k]=s[k]; return o; }

function addToRoster(m){
  const have=PLAYER.roster.find(r=>r.m.name===m.name&&r.m.stats.join()===m.stats.join());
  if(have) return have;
  if(PLAYER.roster.length>=freezerMax()+1) return null;
  const e={id:"m"+(PLAYER.nextId++),m,st:null};
  PLAYER.roster.push(e); return e;
}
const activeEntry=()=>PLAYER.roster.find(r=>r.id===PLAYER.active);
const displayName=s=>s.stage==="Bit"?s.m.name:`${s.m.name}, ${s.variant&&s.variant!=="Scruffy"?s.variant+" ":""}${MARK[s.mark][0]} ${s.stage}`;
const slotsFor=()=>4;     // every stage fights with the 4 skills picked on its info page

/* Fight stats: the scan's stats plus 1 for every 4 earned points, and the mark's bonus. */
/* Fight stats: the scan's stats run through the level formula, then earned points add on top at 1 for every 3,
   so training counts the same at every level. The mark adds 5% (Mega: 10% and 5%). */
const EARN_DIV=3;
/* Stamina takes the edge off fatigue from drills, trips, missions, cups and wild fights: up to 30% less */
function tireMul(s){ const v=(s.m.stats[0]||0)+((s.tp&&s.tp[0])||0); return 1-Math.min(0.3,Math.max(0,(v-40)/500)); }
function fightMon(s){
  const bonus=i=>(s.stage!=="Bit"&&s.mark===i?(s.stage==="Mega"?1.10:1.05):1)*(s.stage==="Mega"&&s.mark2===i?1.05:1);
  const stats=s.m.stats.map((v,i)=>Math.round(v*bonus(i)));
  const flat=s.tp.map((v,i)=>Math.round(v/EARN_DIV*bonus(i)));
  if(s.variant==="Lean") stats[5]=Math.round(stats[5]*1.05);
  return {...s.m,name:displayName(s),stats,flat,grid:s.grid||s.m.grid,pal:s.pal||s.m.pal,stage:s.stage,mark:s.mark,mark2:s.mark2,worn:s.worn};
}
/* family moves a Snabit already had by level before they moved to errantries keep working: it learned them already */
const FAM_V=8;   // raise it when a new group of families moves level moves to errantries, so old saves keep them
const FAM_OLD_LV={Chomp:{"Body Slam":14,"Jaw Lock":20,"Charge":30,"Gnash":40},Antik:{"Signal Jam":12,"Scan Beam":18,"Short Circuit":30,"Broadcast":40},Bipped:{"Uppercut":14,"Haymaker":30,"Flurry Punch":40},Booly:{"Haunt":14,"Will-o'-Wisp":20,"Poltergeist":30,"Spirit Lance":40},Fizz:{"Beaker Splash":20,"Boil Over":30,"Explosive Brew":40},Moko:{"Mind Prick":12,"Dread":18,"Eye Beam":30,"Hypnotize":40},Pinch:{"Shell Ram":20,"Vice Grip":30,"Crab Hammer":40},Plod:{"Trumpet":14,"Quake Stomp":30,"Mammoth Charge":40},Skit:{"Leg Flurry":30,"Cocoon":40},Squib:{"Tentacle Lash":14,"Undertow":30,"Riptide":40},Stilt:{"Axe Kick":30,"Stampede":40},Brolly:{"Thunder Clap":30,"Downpour":40},Burr:{"Drill Claw":30,"Cave In":40},Flit:{"Leech Bite":30,"Screech":40},Glop:{"Body Splash":30,"Acid Flood":40},Lern:{"Spark Shower":20,"Beacon":30,"Sky Lantern":40},Mitt:{"Body Blow":20,"Knockout":30,"Combo Rush":40},Puff:{"Toxic Cloud":20,"Fairy Ring":30,"Bloom Burst":40},Spine:{"Saguaro Slam":40},Teep:{"Scald":20,"Whistle":30,"Boiling Point":40},Tock:{"Pendulum":20,"Time Stop":30,"Midnight":40},Clank:{"Rocket Fist":30,"Steam Blast":40},Cobble:{"Crystal Shard":30,"Geode Crash":40},Crease:{"Wing Slice":30,"Phoenix Fold":40},Dango:{"Mochi Smack":20,"Sakura Cut":30,"Skewer Thrust":40},Inky:{"Pen Stab":30,"Ink Flood":40},Nimbo:{"Thunderclap":30,"Cloudburst":40},Oaklet:{"Leaf Storm":20,"Branch Whip":30,"Old Growth":40},Roly:{"Pill Roll":20,"Wrecking Ball":40},Snooze:{"Yawn":3,"Big Snore":40},Trundle:{"House Slam":40},Aero:{"Dive Bomb":30,"Jet Stream":40},Bloop:{"Tentacle Flurry":20,"Bloom Pulse":40},Ditty:{"Crescendo":30,"Grand Finale":40},Helm:{"Lead Boots":20,"Sonar Ping":30,"Depth Charge":40},Magna:{"Scrap Storm":20,"Overcharge":30,"Field Crush":40},Nesta:{"Lid Clap":20,"Sister Parade":30,"Russian Roll":40},Sizzle:{"Kettle Steam":30,"Full Breakfast":40},Sox:{"Thread Whip":20,"Woolly Roar":40},Swirl:{"Blizzard Spin":20,"Whiteout":40},Twiglet:{"Trunk Twist":30,"Blossom Burst":40},Cuppy:{"Cherry Bomb":20,"Birthday Blaze":30,"Layer Cake":40},Gumball:{"Jawbreaker":30,"Candy Crash":40},Jingle:{"Gold Rush":20,"Treasure Trap":30,"Jackpot":40},Pina:{"Spiky Roll":20,"Tiki Torch":30,"Luau Blast":40},Presto:{"Saw in Half":30,"Grand Illusion":40},Scoop:{"Sundae Slam":30,"Gelato Glacier":40},Shutter:{"Zoom Lens":30,"Grand Exposure":40},Suds:{"Suds Slam":30,"Bath Flood":40},Tome:{"Spell Rune":30,"Grand Grimoire":40},Vroom:{"Brush Spin":20,"Full Power":30,"Deep Clean":40},Eagle:{"Feather Volley":30,"Sky Strike":40},Kitsune:{"Spirit Lantern":20,"Nine Tails":30,"Kitsunebi":40},Kraken:{"Whirlpool":20,"Eight Arms":30,"Deep Vortex":40},Lava:{"Magma Wave":30,"Volcano Blast":40},Naga:{"Hood Flare":14,"Acid Spit":30,"Serpent King":40},Phoenix:{"Fire Ring":20,"Ash Storm":30,"Supernova":40},Pogo:{"Jack Pop":20,"Spring Kick":30,"Mega Boing":40},Vampire:{"Hypnotic Gaze":14,"Blood Moon":30,"Crimson Feast":40},Yeti:{"Glacier Slam":30,"Blizzard Roar":40},Yoyo:{"Top Grind":30,"Tornado Spin":40},Bakunawa:{"Eclipse Wave":30,"Serpent Tide":40},Cerberus:{"Triple Bark":3,"Ember Howl":30,"Triple Maul":40},Diwata:{"Thorn Whip":20,"Fairy Lights":30,"Grove Bloom":40},Djinn:{"Genie Grip":30,"Third Wish":40},Dragon:{"Tail Smash":20,"Dragon Fury":40},Garuda:{"Feather Storm":20,"Serpent Snatch":30,"Heaven Dive":40},Golem:{"Tremor":20,"Rune Pulse":30,"Mountain Fall":40},Griffin:{"Lion Pounce":30,"Royal Dive":40},Hydra:{"Neck Lash":20,"Hydra Rage":40},Jack:{"Pip Spit":20,"Hollow Howl":30,"Pumpkin Bomb":40},Kirin:{"Horn Thrust":20,"Frost Mane":30,"Heaven Gallop":40},Lumo:{"Lamp Beam":30,"Swarm Light":40},Mermaid:{"Fin Slap":30,"Tidal Aria":40},Minotaur:{"Axe Swing":20,"Labyrinth Charge":30,"Great Axe":40},Mummy:{"Sand Tomb":40},Salamander:{"Ember Roll":20,"Lava Splash":30,"Inferno Tail":40},Sarimanok:{"Spur Kick":20,"Lucky Feathers":30,"Sunrise Strike":40},Sphinx:{"Desert Roar":20,"Sun Disc":30,"Great Pounce":40},Tanuki:{"Straw Hat Toss":20,"Big Belly Slam":40},Tengu:{"Mountain Wind":20,"Diving Kick":30,"Great Tempest":40},Thunderbird:{"Wing Clap":20,"Chain Bolt":30,"Storm Bringer":40},Troll:{"Troll Stomp":20,"Boulder Hurl":30,"Mountain Club":40},Unicorn:{"Starlight":20,"Rainbow Charge":30,"Wish":40},Werewolf:{"Moon Howl":3,"Lunar Leap":20,"Fang Frenzy":30,"Midnight Maul":40},Wick:{"Blowtorch":30,"Bonfire":40}};
function famKeep(s){ if(!s||!s.m||s.famV>=FAM_V) return; s.famV=FAM_V; const old=FAM_OLD_LV[s.m.family]; if(!old) return;
  s.famMoves=s.famMoves||[]; for(const [n,lv] of Object.entries(old)) if((s.level||1)>=lv&&!s.famMoves.includes(n)) s.famMoves.push(n); }
/* whether its family move is ready to use: by level, or learned on an errantry or in fights */
function hasFamMove(s,n){ if((s.famMoves||[]).includes(n)) return true; const r=(FAM_MOVES[s.m.family]||[]).find(q=>q[0]===n); return !!r&&!(r[10]&&r[10].err)&&r[1]<=(s.level||1); }
function knownSkills(s){
  famKeep(s);
  const k=new Set(s.skillsKnown||[]);
  for(const n of s.m.pool) if(SKILLS[n].lv<=s.level) k.add(n);
  for(const n of s.learned||[]) k.add(n);
  if(typeof sigSkills==="function") for(const n of sigSkills(s)) k.add(n);
  return [...k];
}
function fixEquip(s){
  const known=knownSkills(s), n=slotsFor(s);
  s.equip=(s.equip||s.m.skills).filter(x=>known.includes(x)).slice(0,n);
  for(const x of known){ if(s.equip.length>=n) break; if(!s.equip.includes(x)) s.equip.push(x); }
}
/* Exp and levels. Returns lines for the report. */
function giveExp(s,amt){
  const lines=[]; if(s.worn&&s.worn.head==="Crown") amt=Math.round(amt*1.1); s.exp=(s.exp||0)+amt;
  while(s.exp>=expNeed(s.level)){ s.exp-=expNeed(s.level); s.level++; lines.push(`It reached level ${s.level}.`);
    for(const n of s.m.pool) if(SKILLS[n].lv===s.level) lines.push(`It learned ${n}.`); }
  fixEquip(s); return lines;
}

/* A computer monster for a grade: a random scan, levelled and trained, and evolved if its training has reached its species' total. */
function gradedOpponent(grade,level,rand,wantEl,earned,base){
  let m=base||randomOpponent(rand);   // base: train up a given monster instead of a random one
  if(wantEl) for(let k=0;k<300&&m.el1!==wantEl;k++) m=randomOpponent(rand);
  // random photos give some families far more often than others (Squib and Pinch about 1 in 100), so pick the family evenly first
  else if(!base){ const fams=["Chomp","Pinch","Stilt","Skit","Antik","Squib","Moko","Booly","Plod","Bipped","Fizz","Teep","Lern","Puff","Flit","Glop","Tock","Mitt","Brolly","Spine","Burr","Wick","Lumo","Snooze","Inky","Cobble","Nimbo","Dango","Oaklet","Roly","Trundle","Clank","Crease","Twiglet","Swirl","Ditty","Sizzle","Aero","Nesta","Magna","Helm","Bloop","Sox","Cuppy","Suds","Scoop","Tome","Gumball","Pina","Jingle","Presto","Vroom","Shutter","Yoyo","Lava","Pogo"], want=fams[Math.floor(rand()*fams.length)];
    for(let k=0;k<1500&&m.family!==want;k++) m=randomOpponent(rand); }
  const G=GRADE_INFO[grade], roll=Math.round(G.earned[0]+rand()*(G.earned[1]-G.earned[0])), total=earned!=null?earned:roll;
  const focus=Math.floor(rand()*6), second=(focus+1+Math.floor(rand()*5))%6, tp=[0,0,0,0,0,0];
  for(let k=0;k<total;k++){ const r=rand(); tp[r<0.4?focus:r<0.6?second:Math.floor(rand()*6)]++; }
  const s={m,tp,stage:"Bit",mark:-1,level,grid:m.grid};
  const evo=(EVO_TOTAL[m.family]||[110,250]);
  if(total>=evo[0]){ s.stage="Byte"; s.mark=focus; s.grid=scale2x(addMark(m.grid,focus)); }
  const fm=fightMon(s), open=m.pool.filter(n=>SKILLS[n].lv<=level);
  const lo=aiLoadout(m,level,rand); while(lo.length<slotsFor(s)&&open.some(n=>!lo.includes(n))) lo.push(open.find(n=>!lo.includes(n)));
  // from level 5 a computer Snabit knows its family's signature skill too, and brings it in place of its last pick
  for(const n of (typeof sigSkills==="function"?sigSkills({m,level}):[])) if(SKILLS[n]&&!lo.includes(n)){ if(lo.length<slotsFor(s)) lo.push(n); else lo[lo.length-1]=n; }
  return {m,fm,level,skills:lo.filter(Boolean),stage:s.stage,mark:s.mark,earned:total};
}

/* Fight habits: the player's choices in tournament fights, saved with the situation. */
function sitKey(me,foe){ const h=me.hp/me.maxhp; return (h>0.6?"H":h>0.3?"M":"L")+(me.energy>=5?"+":"-")+(foe.status?"s":"")+(foe.charging?"c":""); }
function recordHabit(s,fight,id){
  const me=fight.p[0], foe=fight.p[1];
  const n=id===BASIC?"Attack":id===GUARD?"Guard":id>=0?me.skills[id].name:null; if(!n) return;
  s.habits=s.habits||[]; s.habits.push({k:sitKey(me,foe),n,o:fight.turn===0?1:0,f:s.fightNo||0});
  const cut=(s.fightNo||0)-50; s.habits=s.habits.filter(h=>h.f>cut);
}
/* how often a Snabit ignores what you tap in a fight: none from 2 hearts up, rising to about 1 in 3 at no hearts */
function wilfulness(s){ const tm=persOf(s)==="Timid"?1.5:1;   // a Timid one is slower to listen when it doesn't trust you yet
  if(RS===s&&typeof loyalty==="function"){ const L=loyalty(); return L>=40?0:(0.06+0.28*(40-L)/40)*tm; } return s&&s.lowLoyalty?0.18*tm:0; }
function habitPick(fight,i,s){
  const me=fight.p[i], foe=fight.p[1-i], R=fight.rand;
  if(me.charging) return RELEASE;
  const low=s.lowLoyalty!==undefined?s.lowLoyalty:(RS===s&&hearts()<2), r0=R();
  if(low&&r0<0.2) return fight.aiPick(me,foe);
  const H=s.habits||[], key=sitKey(me,foe);
  let pool=fight.turn===0?H.filter(h=>h.o):[];
  if(pool.length<3) pool=H.filter(h=>h.k===key);
  if(pool.length<3) pool=H.filter(h=>h.k.slice(0,2)===key.slice(0,2));
  if(pool.length<3) return fight.aiPick(me,foe);
  const ids={}; for(const o of fight.options(me)) ids[o.id===BASIC?"Attack":o.id===GUARD?"Guard":me.skills[o.id].name]=o.id;
  const cnt={}; for(const h of pool) if(h.n in ids) cnt[h.n]=(cnt[h.n]||0)+1;
  const names=Object.keys(cnt); if(!names.length) return fight.aiPick(me,foe);
  const w=names.map(n=>Math.pow(cnt[n],1.5)), tot=w.reduce((a,b)=>a+b,0); let r=R()*tot;
  for(let k=0;k<names.length;k++){ r-=w[k]; if(r<=0) return ids[names[k]]; }
  return ids[names[0]];
}
/* Its fight style, from the arena moves you've picked for it (what Auto copies), or the old turn battle's habits for a Snabit
   that has only fought there. */
function styleText(s){
  const A=s.arHabit||{}, tot=Object.values(A).reduce((a,b)=>a+b,0);
  if(tot>=12){ const top=Object.entries(A).sort((a,b)=>b[1]-a[1]), lines=[], pct=n=>Math.round(n/tot*100);
    lines.push(`Its favourite move is ${top[0][0]}, ${pct(top[0][1])}% of the moves you've picked.`);
    if(top[1]&&top[1][1]/tot>=0.15) lines.push(`It leans on ${top[1][0]} too.`);
    try{ const mv=typeof arMoves==="function"?arMoves(arFamily(s.m.family),s.level,typeof knownSkills==="function"?knownSkills(s):(s.skillsKnown||[]),s.m.el1,s.famMoves||[]):[], rg={};
      for(const [n,c] of top){ const m=mv.find(x=>x.name===n||x.base===n); if(m&&m.dmg&&m.range!=="Any") rg[m.range]=(rg[m.range]||0)+c; }
      const best=Object.entries(rg).sort((a,b)=>b[1]-a[1])[0], hit=Object.values(rg).reduce((a,b)=>a+b,0);
      if(best&&best[1]/hit>=0.5) lines.push(`It likes to fight ${{Close:"up close",Near:"at arm's length",Mid:"from mid range",Far:"from far off"}[best[0]]}.`); }catch(e){}
    return lines.join(" "); }
  const H=s.habits||[]; if(H.length<6) return "It hasn't fought enough matches under your control to have a style yet so on Auto it fights on the game's own sense.";
  const top=list=>{ const c={}; list.forEach(h=>c[h.n]=(c[h.n]||0)+1); const e=Object.entries(c).sort((a,b)=>b[1]-a[1])[0]; return e?[e[0],e[1]/list.length]:null; };
  const lines=[], op=top(H.filter(h=>h.o)), low=top(H.filter(h=>h.k[0]==="L")), all=top(H);
  if(op) lines.push(`Opens with ${op[0]} ${op[1]>0.7?"almost every time":op[1]>0.45?"most of the time":"now and then"}.`);
  if(low) lines.push(low[0]==="Guard"?"Guards when its HP is low.":`Goes for ${low[0]} when its HP is low.`);
  if(all&&(!op||all[0]!==op[0])) lines.push(`Its favourite move is ${all[0]}.`);
  return lines.join(" ");
}

/* Plays a whole fight with no animation. Side 0 uses habits when given a ranch state. */
function judge(f,noDraw){
  const a=f.p[0].hp/f.p[0].maxhp, b=f.p[1].hp/f.p[1].maxhp;
  f.over=true; f.judged=true;
  if(Math.abs(a-b)<0.05&&!noDraw) f.winner=null;
  else if(a!==b) f.winner=a>b?0:1;
  else f.winner=f.eff(f.p[0],"spd")>=f.eff(f.p[1],"spd")?0:1;
  f.say(`Time. The judges give it to ${f.winner===null?"nobody, it's a draw":f.p[f.winner].name}.`);
}
function simFight(a,b,rand,habitsOf,limit=15,noDraw=false){
  const f=new Fight(a,b,rand);
  while(!f.over&&f.turn<limit){ f.play(habitsOf?habitPick(f,0,habitsOf):f.aiPick(f.p[0],f.p[1]),f.aiPick(f.p[1],f.p[0])); }
  if(!f.over) judge(f,noDraw);
  return f;
}
function rollFind(rand,boost=1){
  const r=rand()*100;
  let pick;
  if(r<0.5*boost) pick=VERY_RARE[Math.floor(rand()*VERY_RARE.length)];
  else if(r<(0.5+4.5)*boost) pick=RARE_FINDS[Math.floor(rand()*RARE_FINDS.length)];
  else if(r<30) pick=UNCOMMON_FINDS[Math.floor(rand()*UNCOMMON_FINDS.length)];
  else return {bits:Math.round(10+rand()*40)};
  if(pick==="chip1"||pick==="chip2"){
    const tier=pick==="chip1"?[1,8]:[14,20];
    const all=Object.entries(SKILLS).filter(([n,s])=>s.el&&s.lv>=tier[0]&&s.lv<=tier[1]&&s.el!=="Void");
    const [n]=all[Math.floor(rand()*all.length)]; return {item:"Skill chip: "+n};
  }
  return {item:pick};
}
function addItem(name,n=1){ PLAYER.bag[name]=(PLAYER.bag[name]||0)+n; }

/* A frozen copy of a monster for fights that must replay exactly. */
function fightSnapshot(s){ return {worn:{...(s.worn||{})},held:s.held,m:s.m,variant:s.variant,pal:s.pal,mark2:s.mark2,uses:{...(s.uses||{})},tp:s.tp.slice(),stage:s.stage,mark:s.mark,grid:s.grid,level:s.level,equip:s.equip.slice(),habits:s.habits.slice(),lowLoyalty:RS===s&&hearts()<2,
  arPresets:s.arPresets,arPreset:s.arPreset,arHabit:{...(s.arHabit||{})},famMoves:(s.famMoves||[]).slice()}; }   // and its arena move preset and habits, so mission and trip fights go the way cup fights on Auto do

/* Skill use counts, mastery, the Skill book and learning a skill by being hit with it. */
const MASTERY=60, CHAIN_USES=30;
function playerFighter(s){
  const f=makeFighter(fightMon(s),s.equip,s.level), u=s.uses||{};
  if(s.variant==="Bulky"){ f.maxhp=Math.round(f.maxhp*1.1); f.hp=f.maxhp; }
  if(s.variant==="Feral") f.critBonus=0.05;
  if(typeof applyGear==="function") applyGear(s,f);
  if(s.fatigue!=null&&typeof fightCond==="function"){ const c=fightCond(s); if(c.mult!==1){ for(const k in f.base) f.base[k]=Math.max(1,Math.round(f.base[k]*c.mult)); f.cond=c.name; } }   // fight-day condition
  if(s.sick||s.injured) for(const k in f.base) f.base[k]=Math.max(1,Math.round(f.base[k]*0.9));   // a cold or a hurt fights 10% below
  f.skills=f.skills.map(k=>u[k.name]>=MASTERY&&k.power?{...k,power:Math.round(k.power*1.1),mastered:true}:k);
  f.pers=persOf(s);   // Hasty fills its Speed gauge a little faster and Bold steps in on its own when you take too long
  return f;
}
function bookMark(s,name,how){ s.book=s.book||{}; const rank={seen:1,hit:2,learned:3}; if(!s.book[name]||rank[how]>rank[s.book[name]]) s.book[name]=how; }
function canLearnOutside(s,n,route){ // route: "trip" | "chip" | "hit"
  const sk=SKILLS[n], own=!sk.el||sk.el===s.m.el1||sk.el===s.m.el2, t=tierOf(n);
  if(sk.fromStat!==undefined||sk.sig) return false;
  if(t===1) return true;
  if(own) return t===2||route==="trip";
  return t===2&&route==="trip";
}
function afterFight(s,fighter,learn){
  const lines=[];
  s.uses=s.uses||{};
  for(const [n,c] of Object.entries(fighter.used||{})) s.uses[n]=(s.uses[n]||0)+c;
  for(const n of Object.keys(fighter.seen||{})) bookMark(s,n,"seen");
  for(const n of Object.keys(fighter.hitBy||{})) bookMark(s,n,"hit");
  // a move used enough in fights can lead to the next one in its line before the level it would come at
  if(typeof FAM_MOVES!=="undefined"&&s.m) for(const r of FAM_MOVES[s.m.family]||[]){ const m=arMove(r);
    if(!m.from||m.err||hasFamMove(s,m.name)) continue; const used=Object.entries(s.uses).reduce((a,[n,c])=>a+(n===m.from||n.endsWith(" "+m.from)?c:0),0);   // a Flame Bite counts as Bite
    if(used<CHAIN_USES||Math.random()>=0.25) continue;
    s.famMoves=(s.famMoves||[]).concat(m.name); lines.push(`It learned ${m.name}.`); break; }
  if(learn){
    const known=knownSkills(s), chance=(RS===s&&hearts()>=4)?0.2:0.1;
    for(const n of Object.keys(fighter.hitBy||{})){
      if(known.includes(n)||!canLearnOutside(s,n,"hit")) continue;
      if(Math.random()<chance){ s.skillsKnown=(s.skillsKnown||[]).concat(n); bookMark(s,n,"learned"); fixEquip(s); lines.push(`It picked up ${n} from being hit by it.`); break; }
    }
  }
  for(const n of knownSkills(s)) bookMark(s,n,"learned");
  return lines;
}
