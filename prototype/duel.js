/* Turn-based duels (Gid, 28 Nov 2026). The real-time arena didn't play well with the phone held like a controller, so this
   mode runs the same fighters, moves, damage and animations in turns. Both sides pick one thing in secret each turn: step
   forward, step back, wait, or use a move. Steps resolve first in Speed order, then moves check the distance they ended at.
   The line has six squares between two walls, so the distance between the two is Close, Near, Mid or Far.
   A move only lands at its own range, so a step decides whether it hits. Each Snabit's basic move is quick and lands before
   anyone steps. Guard halves the damage taken that turn. Waiting restores the most focus, a step or a guard a little, and a
   move spends it. Each side has a Speed gauge, and whoever fills theirs first gets a turn
   on their own while the other stands still. Needs arena.js. */
const DU={CELLS:6,X0:15,S:14,ROUND:2,GAUGE:20,WAIT:14,STEP:5,HIT:0.08,REGEN:0.5,PLACE:0.35,DMG:2.0,TEAM:2.6,GUARD:6,CAP:0.4};
/* each family's damage in duels, tuned by the duel balance sim so every family wins about half its fights */
const DU_FAM={"Chomp":1.531,"Pinch":1.071,"Stilt":1.226,"Skit":0.934,"Antik":1.231,"Squib":0.869,"Moko":0.574,"Booly":1.209,"Plod":1.128,"Bipped":0.855,"Fizz":1.353,"Teep":1.423,"Lern":0.743,"Puff":0.983,"Flit":0.838,"Glop":1.174,"Tock":0.878,"Mitt":1.119,"Brolly":1.231,"Spine":1.515,"Burr":1.132,"Wick":1.53,"Lumo":1.193,"Snooze":1.671,"Inky":0.893,"Cobble":1.112,"Nimbo":0.885,"Dango":1.159,"Oaklet":1.209,"Roly":0.74,"Trundle":1.228,"Clank":1.218,"Crease":0.823,"Twiglet":1.276,"Swirl":0.888,"Ditty":0.974,"Sizzle":0.726,"Aero":0.699,"Nesta":1.142,"Magna":1.432,"Helm":1.405,"Bloop":1.133,"Sox":1.182,"Cuppy":1.304,"Suds":0.942,"Scoop":1.105,"Tome":1.723,"Gumball":1.188,"Pina":0.925,"Jingle":0.927,"Presto":1.21,"Vroom":0.741,"Shutter":1.126,"Yoyo":0.942,"Lava":1.118,"Pogo":0.723,"Eagle":0.732,"Vampire":0.822,"Phoenix":1.033,"Kitsune":0.853,"Naga":1.215,"Yeti":1.225,"Kraken":1.342,"Golem":1.285,"Unicorn":0.763,"Jack":1.616,"Tengu":0.874,"Tanuki":1.288,"Mermaid":1.452,"Diwata":0.965,"Sphinx":1.099,"Garuda":0.681,"Werewolf":1.008,"Minotaur":1.49,"Dragon":1.195,"Thunderbird":0.825,"Hydra":0.768,"Griffin":0.883,"Kirin":1.05,"Salamander":0.764,"Bakunawa":1.147,"Cerberus":0.93,"Djinn":0.83,"Troll":1.011,"Mummy":1.321,"Sarimanok":0.931,"Ghoul":0.993,"Nightgaunt":0.839,"Migo":0.96,"Dagon":1.146,"Shub":1.088,"Gug":1.407,"Shoggoth":1.334,"Hastur":1.141,"Yog":1.47,"Cthulhu":1.014};
const DU_BANDS=["Close","Near","Mid","Far"];
const duBand=k=>DU_BANDS[Math.max(0,Math.min(3,k-1))];
/* the ranges a move reaches (Gid, 4 Dec 2026): only its own range, so a single step decides whether it lands. Moves for any
   range reach all four and hit softer. A lunge (dash) is used from its own range, steps in, and lands at that range or the one
   closer, so it catches a foe that backs off */
/* each family's moves have their own duel spec (duel-spec.js, tagged 4 Dec 2026): the ranges a move reaches, its role
   (damage, movement or support) and its motion: a lunge steps in a square when the foe is just out of reach, a hop hits and
   hops back, push and pull move the foe, flee and close step two squares without hitting. Moves without a spec reach their
   own range, and moves for any range reach all four */
const DU_CODE={C:"Close",N:"Near",M:"Mid",F:"Far"};
function duSpec(fam,name){ const S=typeof DU_SPEC!=="undefined"?DU_SPEC:null; if(!S) return null; const own=S[fam]&&S[fam].moves[name]; if(own) return own;
  for(const k in S) if(S[k].moves[name]) return S[k].moves[name]; return null; }
/* put the spec onto a fighter's move: reach, role and motion, with the push, pull or step the motion needs */
function duApply(fam,m){
  if(m._duApplied) return m; m._duApplied=true; const sp=duSpec(fam,m.name);
  if(sp){ m.bands=sp[0].split("").map(c=>DU_CODE[c]); m.role=sp[1]; m.motion=sp[2]||null; }
  else { m.bands=null; m.role=m.dmg?"dmg":"support"; m.motion=m.dash?"lunge":m.step<0&&m.dmg?"hop":m.step<0?"flee":m.push>=10?"push":m.push<0?"pull":null; }
  if(m.motion==="lunge") m.dash=m.dash||"in";
  if(m.motion!=="lunge"&&m.dash) delete m.dash;
  if(m.motion==="hop") m.step=-14;
  if(m.motion==="flee") m.step=-28;
  if(m.motion==="close") m.step=28;
  if(m.motion==="push"&&!(m.push>0)) m.push=12;
  if(m.motion==="pull"&&!(m.push<0)) m.push=-12;
  if(m.motion!=="push"&&m.motion!=="pull"&&m.motion!=="lunge"&&m.push) m.push=0;   // only moves tagged to push or pull move the foe in a duel
  if(m.role==="move"&&m.dmg) m.role="dmg";
  return m;
}
function duBands(m){
  if(m.bands) return m.bands;
  if(m.range==="Any"||!DU_BANDS.includes(m.range)) return m.bands=DU_BANDS.slice();
  return m.bands=[m.range];
}
/* where a move can be picked from: its reach, and for a lunge one range further out too, since it steps in */
const duUse=m=>{ const b=duBands(m); if(!m.dash||b.length===4) return b; const far=DU_BANDS[Math.min(3,DU_BANDS.indexOf(b[b.length-1])+1)]; return b.includes(far)?b:b.concat(far); };
/* narrow moves hit harder and wide ones softer (Gid, 3 Dec 2026); a quick move goes before anyone steps and hits softer too */
const DU_WIDTH=[0,1.15,1,0.85,0.7], DU_QUICK=0.8;
/* the six moves a Snabit takes into a duel: its basic move, which is quick; a move that fits its style (a gap closer for a
   brawler or tank, a push, hop or flee for a ranged fighter or caster); the strongest attack at each home range; an attack
   for another range; one support move; then more attacks */
function duKit(moves,fam){
  if(moves._du) return moves;
  for(const m of moves) duApply(fam,m);
  const st=typeof DU_SPEC!=="undefined"&&DU_SPEC[fam]?DU_SPEC[fam]:{style:"skirmisher",home:null};
  const val=m=>m.dmg*(m.hits||1)*(m.acc||90)/100*DU_WIDTH[duBands(m).length], atk=moves.filter(m=>m.dmg), sup=moves.filter(m=>!m.dmg&&m.role==="support"), mv=moves.filter(m=>m.motion);
  const kit=[], add=m=>{ if(m&&!kit.includes(m)&&kit.length<6) kit.push(m); };
  const basic=atk.find(m=>m.basic)||atk.slice().sort((a,b)=>a.cost-b.cost)[0];
  if(basic) kit.push({...basic,quick:true});
  const want=st.style==="brawler"||st.style==="tank"?["lunge","close"]:st.style==="ranged"||st.style==="caster"?["push","hop","flee"]:["lunge","push","hop","pull"];
  add(mv.filter(m=>want.includes(m.motion)&&m!==basic).sort((x,y)=>(y.dmg?val(y):1)-(x.dmg?val(x):1))[0]);
  const home=String(st.home||"").split("").map(c=>DU_CODE[c]).filter(Boolean), rest=atk.filter(m=>m!==basic).sort((x,y)=>val(y)-val(x));
  for(const b of home) add(rest.find(m=>!kit.includes(m)&&duBands(m).includes(b)));
  const covered=new Set(kit.flatMap(m=>m.dmg?duBands(m):[]));
  add(rest.find(m=>!kit.includes(m)&&duBands(m).some(b=>!covered.has(b))));
  add(sup.slice().sort((a,b)=>(b.buff?1:0)-(a.buff?1:0))[0]);
  for(const m of rest) add(m);
  kit._du=true; return kit;
}
class Duel extends Arena{
  constructor(a,b,rand,ai){
    super(a,b,rand,ai); this.duel=true; this.seat=[0,1]; this.cell=[1,4]; this.gauge=[0,0]; this.solo=null; this.pick=[null,null]; this.phase="pick"; this.queue=[]; this.round=1; this.pause=0;
    for(const q of this.p){ q.x=this.cx(this.cell[q.i]); q.f.moves=duKit(q.f.moves,q.f.family); for(const m of q.f.moves) duBands(m); }
  }
  cx(c){ return DU.X0+DU.S*c; }
  k(){ return Math.abs(this.cell[0]-this.cell[1]); }
  inRange(m){ return duBands(m).includes(this.band()); }
  hitChance(p,m){ return Math.min(0.97,super.hitChance(p,m)+DU.HIT); }
  /* in a duel the computer only thinks when it's its turn to pick; the ticking between turns must not walk or act */
  smart(p){ if(!this.ticking) this.decide(p); }
  naive(p){ if(!this.ticking) this.decide(p); }
  /* the options a side has right now */
  options(p){
    const out=[]; if(!this.canAct(p)) return [{k:"none"}];
    const stuck=p.hold>0||this.has(p,"Root"), b=this.band();
    if(!stuck){ out.push({k:"fwd"}); out.push({k:"back"}); out.push({k:"fwd",n:2}); out.push({k:"back",n:2}); }
    out.push({k:"wait"}); out.push({k:"guard"});
    if(this.teams&&!this.undertow(p)) for(const x of this.bench(p.i)) out.push({k:"swap",j:x.j});
    for(const m of p.f.moves) if(duUse(m).includes(b)&&!m.shove&&this.allowed(p,m)&&p.focus>=this.cost(p,m)&&!(m.dash&&stuck)) out.push({k:"act",m});
    return out;
  }
  can(p,o){ return this.options(p).some(x=>x.k===o.k&&(x.n||1)===(o.n||1)&&(o.k!=="act"||x.m===o.m)&&(o.k!=="swap"||x.j===o.j)); }
  /* the player's pick; false if it isn't one it can make now */
  choose(i,o){ if(this.over||this.phase!=="pick"||this.pick[i]||(this.solo!=null&&this.solo!==i)) return false; const p=this.p[i]; if(!this.can(p,o)) return false; this.pick[i]=o; return true; }
  needs(i){ return this.phase==="pick"&&!this.over&&!this.pick[i]&&(this.solo==null||this.solo===i); }
  step(){
    if(this.over||this.turn) return;
    if(this.pause>0){ this.pause--; return; }
    if(this.phase==="pick"){
      for(const p of this.p) if(this.needs(p.i)&&(p.ai!=="human"&&p.ai!=="net"||!this.canAct(p))) this.decide(p);
      if(this.p.some(p=>this.needs(p.i))) return;
      this.begin(); return; }
    if(this.phase==="quick"){
      while(this.queue.length&&!this.turn&&!this.over){ const p=this.queue.shift(); this.launch(p,this.pick[p.i].m); }
      if(!this.queue.length&&!this.turn&&!this.over){ this.moves(); this.phase="act"; if(this.live) this.pause=3; } return; }
    if(this.phase==="act"){
      while(this.queue.length&&!this.turn&&!this.over){ const p=this.queue.shift(); this.launch(p,this.pick[p.i].m); }
      if(!this.queue.length&&!this.turn&&!this.over) this.endRound(); }
  }
  /* who goes first: the faster one, a coin toss on a tie */
  order(ids){ const ls=i=>{ const q=this.p[i]; return q.f.ability==="Long Stride"&&(this.round===1||q.freshIn)?1:0; };   // Stilt's Long Stride goes first on the first turn and the turn it switches in
    // a tie in Speed is a coin toss, read by seat so both phones in a friend fight agree on who goes first
    let coin=null; const tie=()=>{ if(coin==null) coin=this.rand()<0.5?0:1; return coin; };
    return ids.slice().sort((a,b)=>{ const l=ls(b)-ls(a); if(l) return l; const d=this.speed(this.p[b])-this.speed(this.p[a]); if(Math.abs(d)>0.01) return d; return this.seat[a]===tie()?-1:1; }); }
  canAct(p){ return super.canAct(p)&&!(p.skip>0); }
  /* focus a wait or a step gives back: Tock's Wind Up 15% more, Teep's Steeping 10% more on a turn it doesn't step, 10% less against Ditty's Lullaby */
  gain(p,n,stepped){ const o=this.p[1-p.i]; return n*(1+edge(this.eff(p,"sta"),this.eff(o,"sta"),0.5,-0.3,0.4))*(p.f.ability==="Wind Up"?1.15:1)*(p.f.ability==="Steeping"&&!stepped?1.1:1)*(o.f.ability==="Lullaby"?0.9:1); }
  /* once both have picked: guards go up, then quick moves land at the distance the turn started at, before anyone steps */
  begin(){
    const ids=this.solo!=null?[this.solo]:[0,1], ord=this.order(ids); this.prevCell=this.cell.slice();
    this.pushAim=[0,1].map(i=>this.pick[i]&&this.pick[i].aim===2?2:1);
    for(const i of ord){ const c=this.pick[i], p=this.p[i]; if(c&&c.k==="guard"){ p.duGuard=true; p.focus=Math.min(99,p.focus+this.gain(p,DU.GUARD)); this.ev.push({t:"guard",i}); } }
    this.swaps(ord);
    // first strike: a faster Snabit's move can go off before a slower one's step, more likely the bigger the Speed gap
    for(const i of ord){ const c=this.pick[i], oc=this.pick[1-i]; if(!c||c.k!=="act"||c.m.quick||!c.m.dmg||!oc||(oc.k!=="fwd"&&oc.k!=="back")) continue;
      const ch=this.firstChance(i); if(ch>0&&this.rand()<ch){ c.first=true; this.ev.push({t:"ability",i,name:"First strike"}); } }
    this.queue=ord.filter(i=>{ const c=this.pick[i]; return c&&c.k==="act"&&(c.m.quick||c.first); }).map(i=>this.p[i]);
    this.phase="quick";
  }
  swaps(){}
  /* steps resolve first. Forward at Close pushes the other one back a square if it has room behind it */
  moves(){
    const ids=this.solo!=null?[this.solo]:[0,1], ord=this.order(ids), moved={};
    const ls=i=>{ const q=this.p[i]; return q.f.ability==="Long Stride"&&(this.round===1||q.freshIn)?1:0; };
    for(const i of ord){ const p=this.p[i], o=this.p[1-i], c=this.pick[i]; if(!c) continue;
      const toward=Math.sign(this.cell[1-i]-this.cell[i]);
      if(ls(i)) this.ab(p,"Long Stride",true);
      if(c.k==="wait"){ p.focus=Math.min(99,p.focus+this.gain(p,DU.WAIT)); this.ev.push({t:"wait",i}); }
      // a leap (two squares) works on Speed against the other one's Speed, gives no focus back, and falls back to one square
      const leap=c.n===2&&(c.k==="fwd"||c.k==="back"), far=leap&&this.rand()<this.leapChance(i);
      if(leap) this.ev.push({t:"leap",i,ok:far});
      if(c.k==="fwd"){ if(!leap) p.focus=Math.min(99,p.focus+this.gain(p,DU.STEP,1)); p.walkT=this.t;
        if(this.k()>1){ this.cell[i]+=toward; if(far&&this.k()>1) this.cell[i]+=toward; moved[i]=1; this.ev.push({t:"step",i}); }
        else if(!moved[1-i]){ const back=this.cell[1-i]+toward; if(back>=0&&back<DU.CELLS&&!(o.hold>0)&&!this.has(o,"Root")){ this.cell[1-i]=back; this.cell[i]+=toward; moved[i]=1; this.ev.push({t:"step",i}); this.ev.push({t:"pushed",i:1-i}); } } }
      if(c.k==="back"){ if(!leap) p.focus=Math.min(99,p.focus+this.gain(p,DU.STEP,1)); p.walkT=this.t; let to=this.cell[i]-toward; if(far&&to-toward>=0&&to-toward<DU.CELLS) to-=toward;
        if(this.undertow(p)&&this.rand()<0.25){ this.ab(o,"Undertow"); continue; }   // Tide's Undertow: a step back away from it fails one time in four
        if(to>=0&&to<DU.CELLS){ this.cell[i]=to; moved[i]=1; this.ev.push({t:"step",i}); } }
      p.x=this.cx(this.cell[i]); o.x=this.cx(this.cell[1-i]); }
    this.queue=ord.filter(i=>this.pick[i]&&this.pick[i].k==="act"&&!this.pick[i].m.quick&&!this.pick[i].first).map(i=>this.p[i]);
  }
  /* a move from the queue: a lunge steps in first, then the move plays through the arena's own start, strike and animation */
  launch(p,m){
    if(!this.canAct(p)||p.hp<=0||this.p[p.i]!==p) return;
    // pushed out of reach this turn: the move doesn't go off and its focus isn't spent, so a push lock costs the pusher
    if(p.pushedRound===this.round&&m.dmg&&!this.lands(m,this.k())){ this.ev.push({t:"miss",i:p.i,m,why:"pushed"}); return; }
    if(m.dash&&this.k()>1&&!(p.hold>0)&&!duBands(m).includes(this.band())){ this.cell[p.i]+=Math.sign(this.cell[1-p.i]-this.cell[p.i]); p.x=this.cx(this.cell[p.i]); }   // a lunge steps in only when the foe is just out of reach
    const w=duBands(m).length, mm={...m,dmg:m.dmg?Math.round(m.dmg*DU_WIDTH[w]*(m.quick?DU_QUICK:1)*DU.DMG*(this.teams?DU.TEAM:1)*(DU_FAM[p.f.family]||1)):m.dmg,bands:duBands(m)};
    p.cool=0; p.think=0;
    if(this.start(p,mm)&&!this.live) this.snap();
  }
  endTurn(){ super.endTurn(); this.snap(); }
  /* after a move has pushed, pulled, swapped or stepped someone, put both back on squares */
  bySeat(){ return this.p.slice().sort((a,b)=>this.seat[a.i]-this.seat[b.i]); }
  /* rounded the same way from either end of the line, so a friend fight seen from the other side lands on the same squares */
  snap(){
    const mid=(DU.CELLS-1)/2, rd=v=>{ const fl=Math.floor(v); return Math.abs(v-fl-0.5)<1e-6?(v<mid?fl:fl+1):Math.round(v); };
    const c=this.p.map(q=>Math.max(0,Math.min(DU.CELLS-1,rd((q.x-DU.X0)/DU.S))));
    if(c[0]===c[1]){ const [a,b]=this.bySeat().reverse(); for(const q of [a,b]){ const o=this.p[1-q.i], away=q.x>=o.x?1:-1, to=c[q.i]+away; if(to>=0&&to<DU.CELLS){ c[q.i]=to; break; } } }
    this.cell=c; for(const q of this.p) q.x=this.cx(c[q.i]);
  }
  /* the time between turns: focus comes back, statuses tick and wear off, then the Speed gauges fill */
  endRound(){
    this.ticking=true; const n=Math.round((this.solo!=null?DU.ROUND/2:DU.ROUND)/AR.DT), f0=this.p.map(q=>q.focus), T=["hold","slow","sleep","stun"], t0=this.p.map(q=>T.map(k=>q[k]));
    for(let j=0;j<n&&!this.over;j++) Arena.prototype.step.call(this);
    // holds, slows and sleep count down a second a turn, so a 2-second hold keeps the target from stepping for two turns
    for(const q of this.p) T.forEach((k,j)=>{ q[k]=Math.max(0,t0[q.i][j]-1); });
    this.perTurn();
    for(const q of this.p) if(q.focus>f0[q.i]) q.focus=f0[q.i]+(q.focus-f0[q.i])*DU.REGEN;   // between turns focus comes back at half the real-time rate, so waiting matters
    this.ticking=false; this.snap(); for(const q of this.p) q.duGuard=false; if(this.mem) for(const t of this.mem) for(const q of t) if(q) q.duGuard=false; if(this.over) return;
    if(this.solo==null){ for(const p of this.p) this.gauge[p.i]+=DU.GAUGE*this.speed(p)/12;
      const full=[0,1].filter(i=>this.gauge[i]>=100);
      if(full.length===2){ this.gauge=[0,0]; this.solo=null; }
      else if(full.length===1){ this.solo=full[0]; this.gauge[full[0]]=0; this.ev.push({t:"ability",i:full[0],name:"Extra turn"}); }
      else this.solo=null; }
    else this.solo=null;
    this.lastPick=this.pick.slice(); this.pick=[null,null]; this.phase="pick"; this.round++;
  }
  /* the abilities and statuses that worked on a clock in the real-time arena work per turn here */
  perTurn(){
    for(const p of this.bySeat()){ if(p.hp<=0) continue; const ab=p.f.ability, c=this.pick[p.i]; p.skip=0;
      if(ab==="Regrow"&&p.hp<p.maxhp){ this.ab(p,"Regrow",true); this.heal(p,p.maxhp*0.02,"heal"); }   // Glop
      if(ab==="Blessing"&&p.hp<p.maxhp){ this.ab(p,"Blessing",true); this.heal(p,p.maxhp*0.01,"heal"); }   // Diwata
      if(ab==="Nap"&&c&&c.k==="wait"&&p.hp<p.maxhp){ this.ab(p,"Nap",true); this.heal(p,p.maxhp*0.03,"heal"); }   // Snooze heals on the turns it waits
      if(ab==="Sunbather"&&this.round%2===0&&p.hp<p.maxhp){ this.ab(p,"Sunbather",true); this.heal(p,p.maxhp*0.01,"sun"); }
      if(ab==="Wind-Up Key"&&this.round%5===0){ this.ab(p,"Wind-Up Key"); this.stage(p,{spd:1},1,p); }   // Clank
      if(ab==="Study"&&this.round%6===0){ this.ab(p,"Study"); this.stage(p,{mnd:1},1,p); }   // Tome
      if(ab==="Clean Sweep"&&p.st&&!(p.sweepRound>this.round-5)){ this.ev.push({t:"cure",i:p.i,name:p.st.name}); p.st=null; p.sweepRound=this.round; this.ab(p,"Clean Sweep"); }   // Vroom
      if(this.has(p,"Shock")&&this.rand()<AR_STATUS.Shock.jolt){ p.skip=1; this.ev.push({t:"jolt",i:p.i}); }   // a Shock jolt costs it the next turn
      p.freshIn=false; }
    this.checkEnd();
  }
  /* first strike: the Speed gap, cut by the other one's Insight reading it coming. 0 at even Speed, up to 60% */
  firstChance(i){ const p=this.p[i], o=this.p[1-i], a=this.speed(p), b=this.speed(o); if(a<=b) return 0;
    const raw=Math.min(0.6,(a/b-1)*1.5), read=Math.max(0,edge(this.eff(o,"spr"),this.eff(p,"spd"),0.5,0,0.5)); return Math.max(0,raw*(1-read)); }
  /* a leap of two squares: Speed against Speed, 30% at even, 5% to 75% */
  leapChance(i){ const p=this.p[i], o=this.p[1-i]; return Math.max(0.05,Math.min(0.75,0.3+edge(this.eff(p,"spd"),this.eff(o,"spd"),1,-0.25,0.45))); }
  /* a push of one or two squares: Power (Mind for a cast) against Constitution. 80% and 35% at even, 20 points either way */
  pushChance(p,o,m,n){ const d=edge(this.eff(p,m.cast?"mnd":"pow"),this.eff(o,"grd"),0.5,-0.2,0.2)+(p.f.ability==="Heavy Hands"&&!m.cast||p.f.ability==="Gust"&&m.cast?0.15:0);
    const c=n===2?0.35+d:0.8+d; return Math.max(0.05,Math.min(0.97,c*(this.has(o,"Root")?0.5:1)*(o.f.ability==="Steady"?0.5:1))); }
  /* a push in a duel moves the foe whole squares. Guard braces against it, a Snabit pushed last turn stands steady, and the
     squares that don't fit before the wall come back as slam damage */
  duPush(p,o,m){
    if(m.push<0){ if(this.k()>1&&!(o.hold>0)){ this.cell[o.i]+=Math.sign(this.cell[p.i]-this.cell[o.i]); o.x=this.cx(this.cell[o.i]); this.ev.push({t:"pulled",i:o.i}); } return; }
    if(o.duGuard){ this.ev.push({t:"braced",i:o.i}); return; }
    if(o.steadyRound===this.round||o.buff.brace||o.buff.bunker||o.f.ability==="Mountain"||o.f.ability==="Deep Roots"){ this.ev.push({t:"steady",i:o.i}); if(o.f.ability==="Mountain"||o.f.ability==="Deep Roots") this.ab(o,o.f.ability,true); return; }
    const want=this.pushAim&&this.pushAim[p.i]===2?2:1, r=this.rand(), n=r<this.pushChance(p,o,m,want)?want:want===2&&r<this.pushChance(p,o,m,1)?1:0;
    if(!n){ this.ev.push({t:"steady",i:o.i}); return; }
    const away=Math.sign(this.cell[o.i]-this.cell[p.i]); let moved=0;
    for(let j=0;j<n;j++){ const to=this.cell[o.i]+away; if(to<0||to>=DU.CELLS) break; this.cell[o.i]=to; moved++; }
    o.x=this.cx(this.cell[o.i]); o.pushedRound=this.round; o.steadyRound=this.round+1; this.ev.push({t:"knock",i:o.i,n:moved});
    if(moved<n){ const slam=Math.round(o.maxhp*0.03*(n-moved)); o.hp=Math.max(0,o.hp-slam); p.dealt+=slam; this.ev.push({t:"slam",i:o.i,dmg:slam}); }
    if(p.f.ability==="Heavy Hands"&&!m.cast) this.ab(p,"Heavy Hands",true); if(p.f.ability==="Gust"&&m.cast) this.ab(p,"Gust",true);
  }
  /* turns until a side's Speed gauge is full */
  extraIn(i){ const r=DU.GAUGE*this.speed(this.p[i])/12; return Math.max(1,Math.ceil((100-this.gauge[i])/Math.max(1,r))); }
  /* where the two would stand after both picks, without changing anything */
  after(pi,po,ok=true){
    const cell=this.cell.slice(), ids=this.solo!=null?[this.solo]:[0,1], picks=[]; picks[pi.i]=pi.o; picks[1-pi.i]=po;
    const moved={}; for(const i of this.order(ids)){ const c=picks[i]; if(!c) continue; const t=Math.sign(cell[1-i]-cell[i]);
      const two=c.n===2&&(i===pi.i?ok:true);
      if(c.k==="fwd"){ if(Math.abs(cell[0]-cell[1])>1){ cell[i]+=t; if(two&&Math.abs(cell[0]-cell[1])>1) cell[i]+=t; moved[i]=1; } else if(!moved[1-i]){ const b=cell[1-i]+t; if(b>=0&&b<DU.CELLS){ cell[1-i]=b; cell[i]+=t; moved[i]=1; } } }
      if(c.k==="back"){ let to=cell[i]-t; if(two&&to-t>=0&&to-t<DU.CELLS) to-=t; if(to>=0&&to<DU.CELLS){ cell[i]=to; moved[i]=1; } } }
    return Math.abs(cell[0]-cell[1]);
  }
  /* does a move land at distance k (in squares), counting a lunge's step in */
  lands(m,k){ if(m.support||m.buff||!m.dmg) return true; const b=duBands(m); return b.includes(duBand(k))||!!m.dash&&k>1&&b.includes(duBand(k-1)); }
  /* the computer's pick: every option scored against what the other side is likely to do, then picked at random with the
     better ones far more likely, so it can't be read every time */
  decide(p){
    const o=this.p[1-p.i], mine=this.options(p);
    if(mine.length===1){ this.pick[p.i]=mine[0]; return; }
    const theirs=this.solo===p.i?[{k:"none"}]:this.options(o);
    const val=(q,m)=>Math.max(0,this.value(q,m));
    // what the other one is likely to pick: a move it can afford here about half the time, weighted by how good it is
    const acts=theirs.filter(x=>x.k==="act"), aw=acts.map(x=>val(o,x.m)+1), as=aw.reduce((a,b)=>a+b,0);
    const pAct=acts.length?(o.focus>=40?0.55:0.35):0, rest=theirs.filter(x=>x.k!=="act");
    const dist=[...acts.map((x,j)=>[x,pAct*aw[j]/as]),...rest.map(x=>[x,(1-pAct)*(x.k==="wait"&&o.focus<35?2:1)/rest.reduce((a,y)=>a+(y.k==="wait"&&o.focus<35?2:1),0)])];
    const fw=p.focus<35?0.9:0.3;
    // how good each range is for each side: its best move there, so it heads for ranges where it hits hard and the other doesn't
    const best=q=>{ const r={}; for(const b of DU_BANDS) r[b]=Math.max(0,...q.f.moves.filter(m=>m.dmg&&duUse(m).includes(b)).map(m=>val(q,m)*DU_WIDTH[duBands(m).length])); return r; }, bp=best(p), bo=best(o);
    const score=mine.map(x=>{ let s=0;
      const k0=this.k(), mul=m=>m.dmg?DU_WIDTH[duBands(m).length]*(m.quick?DU_QUICK:1):1;
      const pl=x.n===2?this.leapChance(p.i):1;
      for(const [y,pr] of dist){ if(!pr) continue;
        const at=k=>{ let v=0; if(x.k==="act") v+=this.lands(x.m,x.m.quick?k0:k)?val(p,x.m)*mul(x.m)*(y.k==="guard"?0.5:1):0;
          if(y.k==="act") v-=this.lands(y.m,y.m.quick?k0:k)?val(o,y.m)*mul(y.m)*(x.k==="act"&&x.m.buff||x.k==="guard"?0.5:1):0;
          return v+DU.PLACE*(bp[duBand(k)]-bo[duBand(k)]); };
        s+=pr*(x.n===2?pl*at(this.after({i:p.i,o:x},y,true))+(1-pl)*at(this.after({i:p.i,o:x},y,false)):at(this.after({i:p.i,o:x},y))); }
      if(x.k==="wait") s+=DU.WAIT*fw; if(x.k==="guard") s+=DU.GUARD*fw; if((x.k==="fwd"||x.k==="back")&&x.n!==2) s+=DU.STEP*fw;
      if(x.k==="swap"){ const n=this.teams[p.i][x.j]&&this.member(p.i,x.j); s+=n?30*(n.hp/n.maxhp-p.hp/p.maxhp)-18:-99; }
      return s; });
    const top=Math.max(...score), T=Math.max(2,Math.abs(top)*0.15), wts=score.map(s=>Math.exp((s-top)/T)), tot=wts.reduce((a,b)=>a+b,0);
    let r=this.rand()*tot, k=0; for(;k<wts.length-1;k++){ r-=wts[k]; if(r<=0) break; }
    const pk=mine[k];
    // a push aims for two squares when that's likely or the foe is one square off the wall
    if(pk.k==="act"&&pk.m.push>0){ const away=Math.sign(this.cell[o.i]-this.cell[p.i]), room=away>0?DU.CELLS-1-this.cell[o.i]:this.cell[o.i]; pk.aim=this.pushChance(p,o,pk.m,2)>=0.5||room<=1?2:1; }
    this.pick[p.i]=pk;
  }
  run(){ let guard=0; while(!this.over&&guard++<5000) this.step(); return this; }
}
/* ability text for the turn-based duels, where the real-time wording talks about seconds, walking or dodging */
const DU_ABTEXT={
  "Counterpunch":"After an attack misses it or falls short, its next Strike hits 20% harder",
  "Steeping":"Focus fills 10% faster on turns it doesn't step",
  "Regrow":"Heals 2% of its HP every turn",
  "Nap":"Heals 3% of its HP every turn it waits",
  "Wind-Up Key":"Its Speed goes up 1 step every 5 turns",
  "Tailwind":"Its Speed gauge fills 20% faster",
  "Study":"Its Mind goes up 1 step every 6 turns",
  "Clean Sweep":"Shakes off a status at the end of a turn, once every 5 turns",
  "Blessing":"Heals 1% of its HP every turn",
  "Hit and Run":"After it lands a Close hit, it hops back a square",
  "Spring Step":"After a Close Strike hits it, it bounces back a square",
  "Bouncy":"A Close Strike that hits it bounces the attacker back a square",
  "Sunbather":"Heals 1/16 HP a turn under Sunlit and 1% every other turn in the arena",
  "Undertow":"While it's above half HP, the opponent can't switch out and a step back away from it fails one time in four",
};
function abilityText(a){ return a&&(typeof duelOn==="function"&&duelOn()&&DU_ABTEXT[a[0]]||a[1]); }

/* Team battle as a duel (Gid, 28 Nov 2026): 6 on 6, a swap takes your turn, and a knocked-out Snabit is replaced for free.
   HP and status stay with each Snabit when it goes back to the bench, while its stat steps and guards reset */
class TeamDuel extends Duel{
  constructor(ta,tb,rand,ai){
    super(ta[0],tb[0],rand,ai); this.teams=[ta,tb]; this.mem=[ta.map((f,j)=>j?null:this.p[0]),tb.map((f,j)=>j?null:this.p[1])]; this.on=[0,0]; this.need=[]; this.timeLimit=1e9; }
  member(i,j){ if(!this.mem[i][j]){ const q=new Arena(this.teams[i][j],this.teams[i][j],this.rand).p[0]; q.i=i; q.ai=this.p[i].ai; q.f.moves=duKit(q.f.moves,q.f.family); for(const m of q.f.moves) duBands(m); this.mem[i][j]=q; } return this.mem[i][j]; }
  bench(i){ return this.teams[i].map((f,j)=>({j,q:this.member(i,j)})).filter(x=>x.j!==this.on[i]&&x.q.hp>0); }
  left(i){ return this.teams[i].filter((f,j)=>this.member(i,j).hp>0).length; }
  swapIn(i,j){
    const out=this.p[i], inn=this.member(i,j), o=this.p[1-i];
    if(out.hp>0){ for(const k of AR_STATS) out.stg[k]=0; out.stgT={}; out.buff={};
      if(out.f.ability==="Halo"&&out.hp<out.maxhp){ this.ab(out,"Halo"); this.heal(out,out.maxhp/8,"halo"); } }
    inn.x=out.x; inn.ai=out.ai; this.p[i]=inn; this.on[i]=j; inn.freshIn=true; inn.focus=Math.max(inn.focus,30);
    this.ev.push({t:"swapin",i,j});
    if(inn.f.ability==="Beguile"&&o.hp>0){ this.ab(inn,"Beguile"); this.stage(o,{pow:1},-1,inn); }
    if(inn.f.ability==="Fright"&&o.hp>0){ this.ab(inn,"Fright"); this.stage(o,{spd:1},-1,inn); }
  }
  /* swaps go first, before quick moves and steps */
  swaps(ord){ for(const i of ord){ const c=this.pick[i]; if(c&&c.k==="swap") this.swapIn(i,c.j); } }
  /* a knockout only ends the fight when that side has nobody left */
  checkEnd(){ super.checkEnd(); if(!this.over||this.judged) return;
    const down=[0,1].filter(k=>this.p[k].hp<=0), out=down.filter(k=>!this.bench(k).length);
    if(out.length){ this.winner=out.length===2?null:1-out[0]; return; }
    this.over=false; this.winner=null; for(const k of down) if(!this.need.includes(k)) this.need.push(k); }
  /* the computer sends in whoever has the most HP left */
  aiNext(i){ return this.bench(i).sort((a,b)=>b.q.hp/b.q.maxhp-a.q.hp/a.q.maxhp)[0].j; }
  replace(i,j){ if(!this.need.includes(i)||!this.bench(i).some(x=>x.j===j)) return false; this.swapIn(i,j); this.need=this.need.filter(k=>k!==i); return true; }
  step(){
    if(this.over||this.turn) return;
    if(this.phase==="pick"&&this.need.length){ for(const i of this.need.slice()) if(this.p[i].ai!=="human") this.replace(i,this.aiNext(i)); if(this.need.length) return; }
    super.step(); }
  endRound(){ super.endRound(); if(!this.over&&this.round>200){ this.over=true; this.judged=true; const r=[0,1].map(i=>this.teams[i].reduce((a,f,j)=>a+this.member(i,j).hp/this.member(i,j).maxhp,0)); this.winner=r[0]===r[1]?null:r[0]>r[1]?0:1; } }
}

/* friend fights in duel form: both phones run the same turn from the same seed, so the version includes the duel rules */
if(typeof NET_VER!=="undefined"){ let h=2166136261; const t=NET_VER+String(Duel)+String(TeamDuel)+JSON.stringify(DU)+JSON.stringify(DU_FAM); for(let i=0;i<t.length;i+=3) h=Math.imul(h^t.charCodeAt(i),16777619); NET_VER=(h>>>0).toString(36).slice(0,5).toUpperCase(); }
