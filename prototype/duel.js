/* Turn-based duels (Gid, 28 Nov 2026). The real-time arena didn't play well with the phone held like a controller, so this
   mode runs the same fighters, moves, damage and animations in turns. Both sides pick one thing in secret each turn: step
   forward, step back, wait, or use a move. Steps resolve first in Speed order, then moves check the distance they ended at.
   The line has six squares between two walls, so the distance between the two is Close, Near, Mid or Far.
   A move reaches one to four of those ranges: a narrow one hits harder, a wide one is safer and weaker. Waiting restores the
   most focus, a step a little, and a move spends it. Each side has a Speed gauge, and whoever fills theirs first gets a turn
   on their own while the other stands still. Needs arena.js. */
const DU={CELLS:6,X0:15,S:14,ROUND:2,GAUGE:20,WAIT:14,STEP:5,HIT:0.08,REGEN:0.5,PLACE:0.35,DMG:1.2};
/* each family's damage in duels, tuned by the duel balance sim so every family wins about half its fights */
const DU_FAM={"Chomp":1.135,"Pinch":1.0,"Stilt":1.342,"Skit":0.95,"Antik":1.156,"Squib":1.129,"Moko":0.5,"Booly":0.88,"Plod":1.16,"Bipped":1.013,"Fizz":0.925,"Teep":1.187,"Lern":0.797,"Puff":0.987,"Flit":0.893,"Glop":1.296,"Tock":0.856,"Mitt":1.278,"Brolly":1.141,"Spine":1.239,"Burr":1.076,"Wick":1.174,"Lumo":0.923,"Snooze":0.968,"Inky":0.856,"Cobble":1.134,"Nimbo":1.003,"Dango":1.121,"Oaklet":0.935,"Roly":0.909,"Trundle":1.075,"Clank":1.11,"Crease":0.825,"Twiglet":1.213,"Swirl":0.886,"Ditty":0.987,"Sizzle":0.884,"Aero":0.818,"Nesta":0.902,"Magna":1.159,"Helm":1.176,"Bloop":1.091,"Sox":1.151,"Cuppy":1.167,"Suds":1.066,"Scoop":1.161,"Tome":1.003,"Gumball":1.099,"Pina":1.095,"Jingle":0.986,"Presto":1.004,"Vroom":0.983,"Shutter":0.974,"Yoyo":1.091,"Lava":1.073,"Pogo":0.889,"Eagle":0.963,"Vampire":1.031,"Phoenix":1.049,"Kitsune":0.67,"Naga":1.067,"Yeti":1.305,"Kraken":1.446,"Golem":1.345,"Unicorn":0.785,"Jack":1.152,"Tengu":0.893,"Tanuki":1.041,"Mermaid":1.045,"Diwata":0.95,"Sphinx":0.966,"Garuda":0.95,"Werewolf":1.125,"Minotaur":1.276,"Dragon":1.026,"Thunderbird":0.922,"Hydra":0.946,"Griffin":0.985,"Kirin":0.78,"Salamander":0.895,"Bakunawa":0.931,"Cerberus":1.035,"Djinn":0.81,"Troll":1.125,"Mummy":0.983,"Sarimanok":0.925,"Ghoul":1.149,"Nightgaunt":0.93,"Migo":0.764,"Dagon":1.108,"Shub":1.137,"Gug":1.342,"Shoggoth":1.16,"Hastur":0.929,"Yog":0.996,"Cthulhu":0.997};
const DU_BANDS=["Close","Near","Mid","Far"];
const duBand=k=>DU_BANDS[Math.max(0,Math.min(3,k-1))];
/* the ranges a move reaches: Heavy, Sharp and Special moves are narrow, Basic, Hit and Withering moves cover their range
   and the next one out, a Cast reaches one range more, and moves for any range reach all four. A lunge (dash) is used from
   its own range, steps in, and lands at that range or the one closer, so it catches a foe that backs off */
function duBands(m){
  if(m.bands) return m.bands;
  if(m.range==="Any"||!DU_BANDS.includes(m.range)) return m.bands=DU_BANDS.slice();
  const i=DU_BANDS.indexOf(m.range);
  if(m.dash) return m.bands=[DU_BANDS[Math.max(0,i-1)],m.range].filter((b,j,a)=>a.indexOf(b)===j);
  const c=m.cat||(typeof arCat==="function"?arCat(m):null);
  let w=c==="Heavy"||c==="Sharp"||c==="Special"?1:2; if(m.cast) w++; if(m.swap||m.hold) w=1;
  const order=[i,i+1,i-1,i+2,i-2,i+3,i-3].filter(j=>j>=0&&j<4).slice(0,Math.min(4,w));
  return m.bands=order.sort((a,b)=>a-b).map(j=>DU_BANDS[j]);
}
/* where a move can be picked from: its bands, or only its own range for a lunge */
const duUse=m=>m.dash&&m.range!=="Any"?[m.range]:duBands(m);
/* narrow moves hit harder and wide ones softer */
const DU_WIDTH=[0,1.2,1,0.85,0.7];

class Duel extends Arena{
  constructor(a,b,rand,ai){
    super(a,b,rand,ai); this.duel=true; this.cell=[1,4]; this.gauge=[0,0]; this.solo=null; this.pick=[null,null]; this.phase="pick"; this.queue=[]; this.round=1; this.pause=0;
    for(const q of this.p){ q.x=this.cx(this.cell[q.i]); for(const m of q.f.moves) duBands(m); }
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
    if(!stuck){ out.push({k:"fwd"}); out.push({k:"back"}); }
    out.push({k:"wait"});
    for(const m of p.f.moves) if(duUse(m).includes(b)&&!m.shove&&this.allowed(p,m)&&p.focus>=this.cost(p,m)&&!(m.dash&&stuck)) out.push({k:"act",m});
    return out;
  }
  can(p,o){ return this.options(p).some(x=>x.k===o.k&&(o.k!=="act"||x.m===o.m)); }
  /* the player's pick; false if it isn't one it can make now */
  choose(i,o){ if(this.over||this.phase!=="pick"||this.pick[i]||(this.solo!=null&&this.solo!==i)) return false; const p=this.p[i]; if(!this.can(p,o)) return false; this.pick[i]=o; return true; }
  needs(i){ return this.phase==="pick"&&!this.over&&!this.pick[i]&&(this.solo==null||this.solo===i); }
  step(){
    if(this.over||this.turn) return;
    if(this.pause>0){ this.pause--; return; }
    if(this.phase==="pick"){
      for(const p of this.p) if(this.needs(p.i)&&(p.ai!=="human"||!this.canAct(p))) this.decide(p);
      if(this.p.some(p=>this.needs(p.i))) return;
      this.moves(); this.phase="act"; if(this.live) this.pause=3; return; }
    if(this.phase==="act"){
      while(this.queue.length&&!this.turn&&!this.over){ const p=this.queue.shift(); this.launch(p,this.pick[p.i].m); }
      if(!this.queue.length&&!this.turn&&!this.over) this.endRound(); }
  }
  /* who goes first: the faster one, a coin toss on a tie */
  order(ids){ return ids.slice().sort((a,b)=>{ const d=this.speed(this.p[b])-this.speed(this.p[a]); return Math.abs(d)>0.01?d:this.rand()<0.5?-1:1; }); }
  /* steps resolve first. Forward at Close pushes the other one back a square if it has room behind it */
  moves(){
    const ids=this.solo!=null?[this.solo]:[0,1], ord=this.order(ids), moved={};
    for(const i of ord){ const p=this.p[i], o=this.p[1-i], c=this.pick[i]; if(!c) continue;
      const toward=Math.sign(this.cell[1-i]-this.cell[i]);
      if(c.k==="wait"){ p.focus=Math.min(99,p.focus+DU.WAIT); this.ev.push({t:"wait",i}); }
      if(c.k==="fwd"){ p.focus=Math.min(99,p.focus+DU.STEP);
        if(this.k()>1){ this.cell[i]+=toward; moved[i]=1; this.ev.push({t:"step",i}); }
        else if(!moved[1-i]){ const back=this.cell[1-i]+toward; if(back>=0&&back<DU.CELLS&&!(o.hold>0)&&!this.has(o,"Root")){ this.cell[1-i]=back; this.cell[i]+=toward; moved[i]=1; this.ev.push({t:"step",i}); this.ev.push({t:"pushed",i:1-i}); } } }
      if(c.k==="back"){ p.focus=Math.min(99,p.focus+DU.STEP); const to=this.cell[i]-toward; if(to>=0&&to<DU.CELLS){ this.cell[i]=to; moved[i]=1; this.ev.push({t:"step",i}); } }
      p.x=this.cx(this.cell[i]); o.x=this.cx(this.cell[1-i]); }
    this.queue=ord.filter(i=>this.pick[i]&&this.pick[i].k==="act").map(i=>this.p[i]);
  }
  /* a move from the queue: a lunge steps in first, then the move plays through the arena's own start, strike and animation */
  launch(p,m){
    if(!this.canAct(p)) return;
    if(m.dash&&this.k()>1&&!(p.hold>0)){ this.cell[p.i]+=Math.sign(this.cell[1-p.i]-this.cell[p.i]); p.x=this.cx(this.cell[p.i]); }
    const w=duBands(m).length, mm={...m,dash:undefined,dmg:m.dmg?Math.round(m.dmg*DU_WIDTH[w]*DU.DMG*(DU_FAM[p.f.family]||1)):m.dmg,bands:duBands(m)};
    p.cool=0; p.think=0;
    if(this.start(p,mm)&&!this.live) this.snap();
  }
  endTurn(){ super.endTurn(); this.snap(); }
  /* after a move has pushed, pulled, swapped or stepped someone, put both back on squares */
  snap(){
    const c=this.p.map(q=>Math.max(0,Math.min(DU.CELLS-1,Math.round((q.x-DU.X0)/DU.S))));
    if(c[0]===c[1]){ const r=this.p[0].x>this.p[1].x?0:1; if(c[r]<DU.CELLS-1) c[r]++; else c[1-r]--; }
    this.cell=c; for(const q of this.p) q.x=this.cx(c[q.i]);
  }
  /* the time between turns: focus comes back, statuses tick and wear off, then the Speed gauges fill */
  endRound(){
    this.ticking=true; const n=Math.round((this.solo!=null?DU.ROUND/2:DU.ROUND)/AR.DT), f0=this.p.map(q=>q.focus);
    for(let j=0;j<n&&!this.over;j++) Arena.prototype.step.call(this);
    for(const q of this.p) if(q.focus>f0[q.i]) q.focus=f0[q.i]+(q.focus-f0[q.i])*DU.REGEN;   // between turns focus comes back at half the real-time rate, so waiting matters
    this.ticking=false; this.snap(); if(this.over) return;
    if(this.solo==null){ for(const p of this.p) this.gauge[p.i]+=DU.GAUGE*this.speed(p)/12;
      const full=[0,1].filter(i=>this.gauge[i]>=100);
      if(full.length===2){ this.gauge=[0,0]; this.solo=null; }
      else if(full.length===1){ this.solo=full[0]; this.gauge[full[0]]=0; this.ev.push({t:"ability",i:full[0],name:"Extra turn"}); }
      else this.solo=null; }
    else this.solo=null;
    this.pick=[null,null]; this.phase="pick"; this.round++;
  }
  /* where the two would stand after both picks, without changing anything */
  after(pi,po){
    const cell=this.cell.slice(), ids=this.solo!=null?[this.solo]:[0,1], picks=[]; picks[pi.i]=pi.o; picks[1-pi.i]=po;
    const moved={}; for(const i of this.order(ids)){ const c=picks[i]; if(!c) continue; const t=Math.sign(cell[1-i]-cell[i]);
      if(c.k==="fwd"){ if(Math.abs(cell[0]-cell[1])>1){ cell[i]+=t; moved[i]=1; } else if(!moved[1-i]){ const b=cell[1-i]+t; if(b>=0&&b<DU.CELLS){ cell[1-i]=b; cell[i]+=t; moved[i]=1; } } }
      if(c.k==="back"){ const to=cell[i]-t; if(to>=0&&to<DU.CELLS){ cell[i]=to; moved[i]=1; } } }
    return Math.abs(cell[0]-cell[1]);
  }
  /* does a move land at distance k (in squares), counting a lunge's step in */
  lands(m,k){ if(m.support||m.buff) return true; const kk=m.dash&&k>1?k-1:k; return duBands(m).includes(duBand(kk)); }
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
      for(const [y,pr] of dist){ if(!pr) continue; const k=this.after({i:p.i,o:x},y);
        let v=0; if(x.k==="act") v+=this.lands(x.m,k)?val(p,x.m)*(x.m.dmg?DU_WIDTH[duBands(x.m).length]:1):0;
        if(y.k==="act") v-=this.lands(y.m,k)?val(o,y.m)*(y.m.dmg?DU_WIDTH[duBands(y.m).length]:1)*(x.k==="act"&&x.m.buff?0.5:1):0;
        v+=DU.PLACE*(bp[duBand(k)]-bo[duBand(k)]);
        s+=pr*v; }
      if(x.k==="wait") s+=DU.WAIT*fw; if(x.k==="fwd"||x.k==="back") s+=DU.STEP*fw;
      return s; });
    const top=Math.max(...score), T=Math.max(2,Math.abs(top)*0.15), wts=score.map(s=>Math.exp((s-top)/T)), tot=wts.reduce((a,b)=>a+b,0);
    let r=this.rand()*tot, k=0; for(;k<wts.length-1;k++){ r-=wts[k]; if(r<=0) break; }
    this.pick[p.i]=mine[k];
  }
  run(){ let guard=0; while(!this.over&&guard++<5000) this.step(); return this; }
}
