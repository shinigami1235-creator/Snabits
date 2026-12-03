/* Tournaments the Monster Rancher 2 way: grades E to S, a regular cup each month, official cups in months 3, 6, 9 and 12,
   round robin and elimination formats, a 15-turn limit with judges, and Fight, Auto, Forfeit or Drop out before each match.
   Needs game.js, ranch.js and battle-ui.js. */
const CUP_NAMES={E:["Sprout Cup","Pebble Cup","Puddle Cup"],D:["Ember Cup","Breeze Cup","Clover Cup"],C:["Thunder Cup","Coral Cup","Granite Cup"],
  B:["Iron Cup","Moonlit Cup","Glacier Cup"],A:["Queen's Cup","King's Cup","Sun Cup"],S:["Masters Cup","Monsters Cup","Star Cup"]};
let CUP=null;
const VISIT_FAMS=["Plod","Bipped","Fizz","Teep","Lern"], VISIT_BREEDERS=["Astrid Hale","Gunnar","Erling","Freya and Tove","Captain Ulla"];
/* a cup's house rule, applied to both fighters: at the Northreach Invitational nobody guards */
function arRule(f){ const r=CUP&&CUP.c&&CUP.c.rule; if(r==="noguard"&&f&&f.moves) f.moves=f.moves.filter(m=>!m.buff&&!m.protect); return f; }

/* The year's calendar, the same every year the way MR2's is: 48 weeks, a few cups most weeks.
   Official cups for every grade in the last week of each season, the Major 4 in each season's middle month,
   the Summer qualifier and the Summer exhibition, the Legend Cup, an open cup each month and regular prize cups. */
const PRIZE_POOL={E:["Berry","Candy","Cool leaf"],D:["Honey cake","Energy nut","Medicine"],C:["Ball","Slim tea","Medicine"],B:["Lucky bit","Element stone","Stat seed"],A:["Stat seed","Life seed","Element stone"],S:["Energy cell","Life seed","Life fruit"],F:["Berry","Candy","Energy nut"]};
const weekParts=w=>({mo:Math.floor(w/4)%12,wk:w%4,yr:Math.floor(w/48)});
/* Licence Cups grow with the grade: 4 entrants at E and D, 6 at C and B, 8 at A and S (a knockout, since a round robin of 8 runs 7 matches) */
const licenceSize=g=>({E:4,D:4,C:6,B:6,A:8,S:8})[g]||4;
function cupsOfWeek(w){
  const {mo,wk}=weekParts(w), out=[], season=SEASON[Math.floor(mo/3)], add=c=>out.push(c);
  const prize=(g,name)=>{ const P=PRIZE_POOL[g]; return P[hashStr(name)%P.length]; };
  if(mo%3===1&&wk===1) add({grade:"S",name:`${season} Major`,format:"bo3",size:8,major:true,season});
  if(mo===3&&wk===3) add({grade:"S",name:"Legend Cup",format:"robin",size:6,legend:true});
  if(mo%3===2&&wk===3){ for(const g of GRADES) add({grade:g,name:`Official ${g} Cup`,format:"robin",size:g==="B"?4:6,official:true}); return out; }   // grade-up cups: week 4 of every quarter, always round robin. The B one has 4 entrants, since the B to A step was the slowest in the game
  if(mo===3&&wk===3){ for(const g of GRADES.slice(1)) add({grade:g,name:`Summer Qualifier (${g})`,format:"elim",size:8,qualifier:true}); return out; }
  if(mo===4&&wk===3){ for(const g of GRADES.slice(1)) add({grade:g,name:`Summer Exhibition (${g})`,format:"team5",size:10,exhibition:true}); return out; }
  // Licence Cups: in week 4 of the first two months of each season (but not Summer's), one per family the ranch can't register yet
  if(wk===3&&mo%3!==2&&mo!==3&&mo!==4) for(const fam in LICENCE_CUP) if(typeof famOpen!=="function"||!famOpen(fam)){ const g=LICENCE[fam], n=licenceSize(g); add({grade:g,name:`${fam} Licence Cup`,format:n>6?"elim":"robin",size:n,licence:fam}); }
  if(wk===2&&mo%2===0) add({grade:"F",name:"Open Cup",format:"robin",size:4,open:true,prize:prize("F","Open"+mo)});
  if(mo===7&&wk===0) add({grade:"F",name:"Northreach Invitational",format:"robin",size:6,visit:true,rule:"noguard",prize:"Life fruit"});   // once a year the Northreach League sails in, with its own families and no guarding
  // one regular cup a month for each grade, on a fixed week, so a cup is something to plan the month around
  const grades=wk===0?["E","B"]:wk===1?["D","A"]:wk===2?["C","S"]:[];
  for(const g of grades){ const name=CUP_NAMES[g][(mo+wk)%3]+` (${g})`, elim=(mo+wk)%4===0; add({grade:g,name,format:elim?"elim":"robin",size:elim?8:4,official:false,prize:prize(g,name+mo)}); }
  return out;
}
/* who can enter what, as in MR2: its own grade, one grade up and everything below, the open cups, and the
   official cup and Summer qualifier of its own grade only. The Majors, the Legend Cup and the exhibition need an invite. */
function cupBlock(c,s){
  const gi=GRADES.indexOf(s.grade), ci=GRADES.indexOf(c.grade), yr=weekParts(PLAYER.week).yr;
  if(c.major) return s.majorInvite?null:"Needs an invite, which comes with winning the Official S Cup";
  if(c.legend) return s.master?null:"Needs all four Majors";
  if(c.exhibition) return s.exQual===`${yr}:${c.grade}`?null:`Needs a win in this year's Summer Qualifier (${c.grade})`;
  if(c.official||c.qualifier) return c.grade===s.grade?null:`Grade ${c.grade} only`;
  if(c.licence) return gi>=ci?null:`Needs grade ${c.grade}`;
  if(c.open||c.visit) return null;
  return ci<=gi+1?null:`Needs grade ${GRADES[ci-1]}`;
}
function cupsThisWeek(s){
  const out=cupsOfWeek(PLAYER.week).filter(c=>!cupBlock(c,s));
  const {mo,wk}=weekParts(PLAYER.week);
  if(wk===3&&mo%3===1) out.push({grade:s.grade,name:"Friendly match",format:"single",size:2,official:false,small:true});   // the friendly is on the last week of each season's middle month
  if(weekParts(PLAYER.week).wk===2&&typeof story==="function"&&story().seen.gradeD) out.push({grade:s.grade,name:"Rival match: Rook",format:"single",size:2,official:false,small:true,rival:true});
  return out;
}
/* how fit it is on fight day, from fatigue and stress: top shape fights a little above itself, worn out a good deal below */
function fightCond(s){
  const f=s.fatigue||0, st=s.stress||0;
  if(f<=15&&st<=15) return {name:"Top shape",mult:1.05,good:true};
  if(f<=35&&st<=30) return {name:"Good",mult:1};
  if(f<=60&&st<=50) return {name:"Worn",mult:0.95};
  return {name:"Exhausted",mult:0.88,bad:true};
}
function fightCondLine(s){ const c=fightCond(s), nm=displayName(s);
  return c.good?`${nm} is in top shape so it'll fight a little above itself.`:c.name==="Good"?`${nm} is in good shape.`:c.name==="Worn"?`${nm} is worn out and will fight a little below its best.`:`${nm} is exhausted and will fight well below its best. It needs a rest.`; }
/* the next cup this Snabit can enter, and how many weeks away */
function nextCupFor(s){
  for(let k=0;k<20;k++){ const x=PLAYER.week+k; const c=cupsOfWeek(x).find(c=>!cupBlock(c,s)&&!c.open&&(c.official||c.grade===s.grade||c.major||c.legend)); if(c) return {c,k}; }
  return null;
}
/* Josie's word about what's special this week or next */
function fightDayLine(s,ahead){
  const w=PLAYER.week+(ahead||0), {mo,wk}=weekParts(w), list=cupsOfWeek(w).filter(c=>!cupBlock(c,s)), nm=displayName(s), when=ahead?"next week":"this week";
  const off=list.find(c=>c.official&&c.grade===s.grade&&s.grade!=="S");
  if(off) return `The ${off.name.replace(/ \([A-S]\)$/,"")} is ${when}. If ${nm} wins it, it moves up to grade ${GRADES[GRADES.indexOf(s.grade)+1]}.`;
  const maj=list.find(c=>c.major||c.legend); if(maj) return `The ${maj.name} is ${when}, the biggest cup ${nm} can enter.`;
  if(wk===2&&typeof story==="function"&&story().seen.gradeD) return `Rook is at the stadium ${when} for a rival match.`;
  const mine=list.find(c=>!c.open&&!c.small&&c.grade===s.grade); if(mine) return `The ${mine.name.replace(/ \([A-S]\)$/,"")} is ${when}.`;
  return "";
}
/* Sign-ups (Gid, 15 Nov 2026): a cup or contest weeks away can be signed up for from the calendar or the contests screen,
   and Josie brings it up the week before so there's time to rest. She also brings up a grade-up cup or a Major when the
   Snabit looks ready for it, signed up or not. */
function signups(){ if(!PLAYER) return []; PLAYER.signups=(PLAYER.signups||[]).filter(x=>x.w>=PLAYER.week); return PLAYER.signups; }
const signedFor=(w,name)=>signups().some(x=>x.w===w&&x.name===name);
function dropSignup(w){ if(PLAYER&&PLAYER.signups) PLAYER.signups=PLAYER.signups.filter(x=>x.w!==w); }   // entered, so nothing left to remind about
const signedCupNow=()=>signups().find(x=>x.w===PLAYER.week&&cupsOfWeek(PLAYER.week).some(c=>c.name===x.name));
function toggleSignup(w,name){ const L=signups(), i=L.findIndex(x=>x.w===w&&x.name===name); if(i>=0) L.splice(i,1); else L.push({w,name}); if(typeof saveGame==="function") saveGame(); return i<0; }
/* what we signed up for this week, as Josie says it */
function signedNowLine(){ const cn=n=>n.replace(/ \([A-SF]\)$/,""), L=signups().filter(x=>x.w===PLAYER.week);
  return L.length?`The ${cn(L[0].name)} is this week and we're signed up for it.`:""; }
function aheadLines(s){
  const nm=displayName(s), cn=n=>n.replace(/ \([A-SF]\)$/,""), rest=/Top|Good/.test(fightCond(s).name)?"":` A rest this week would have ${nm} fresh for it.`, out=[];
  const w1=PLAYER.week+1, mine=signups().filter(x=>x.w===w1);
  if(mine.length) out.push(`The ${cn(mine[0].name)} is next week and we're signed up for it.${rest}`);
  else { const big=cupsOfWeek(w1).filter(c=>!cupBlock(c,s)).find(c=>(c.official&&c.grade===s.grade&&s.grade!=="S")||c.major||c.legend);
    const x=big&&cupChances(big,s); if(x&&x.cup>=0.25) out.push(`The ${cn(big.name)} is next week and I think ${nm}'s ready for it.${rest}`); }
  if(!out.length&&weekParts(w1).wk===2&&typeof story==="function"&&story().seen.gradeD) out.push("Rook is at the stadium next week for a rival match.");
  return out.join(" ");
}
function nextCupText(){
  const w=PLAYER.week; for(let k=1;k<16;k++){ const x=w+k, {mo,wk}=weekParts(x); if(wk===3&&mo%3===2) return `The next official cup is in ${k} week${k>1?"s":""}.`; }
  return "";
}
function cupPurse(c){ if(c.visit) return Math.round(GRADE_INFO[(RS&&RS.grade)||"E"].purse*2); if(c.rival) return Math.round(GRADE_INFO[c.grade].purse/4); return c.legend?30000:c.major?15000:c.open?150:c.official?Math.round(GRADE_INFO[c.grade].purse*1.5):c.small?Math.round(GRADE_INFO[c.grade].purse/10):c.exhibition?Math.round(GRADE_INFO[c.grade].purse*1.5):GRADE_INFO[c.grade].purse; }
function cupFee(c){ return c.exhibition?2000:c.grade!=="E"&&!c.small&&!c.open?Math.round(cupPurse(c)/10):0; }
function cupFormat(c){ return c.format==="team5"?"Team exhibition, 5 bouts":c.format==="robin"?`Round robin, ${c.size} monsters`:c.format==="elim"?"Knockout, 8 monsters":c.format==="bo3"?"Knockout of 8, best of 3":"One match"; }
/* Cups opens the calendar on the ranch. The stadium lobby (venueLobby) stays for the test drivers */
function openCups(){
  const s=RS;
  CUP=null;
  if(typeof openCupCal==="function") return openCupCal();
  const go=()=>{ openVenue(); venueLobby(); const d=el("r-dusk"); if(d){ d.style.transition="none"; d.style.backgroundColor="transparent"; } };
  if(typeof smoothRanch==="function"&&smoothRanch()&&!s.busy) sceneFade(true,500).then(go,go); else go();
}
/* How strong a cup's field is. Regular cups of a grade are for monsters new to it, while the official cup that moves a monster up
   is fought at the top of the grade and the bottom of the next one. */
function cupTier(c,s){
  const cg=c.grade==="F"?s.grade:c.grade, gi=GRADES.indexOf(cg), G=GRADE_INFO[cg], N=GRADE_INFO[GRADES[gi+1]]||{lv:[G.lv[1],G.lv[1]+6],earned:[G.earned[1],G.earned[1]+80]};
  const at=(r,k)=>Math.round(r[0]+(r[1]-r[0])*k);
  if(c.official&&cg==="B") return {cg,lv:[at(G.lv,0.4),at(G.lv,0.9)],earned:[at(G.earned,0.35),at(G.earned,0.85)]};   // and its field comes from the middle of grade B
  if(c.official||c.qualifier) return {cg,lv:[at(G.lv,0.6),N.lv[0]+1],earned:[at(G.earned,0.65),at(N.earned,0.2)]};
  return {cg,lv:[G.lv[0],at(G.lv,0.6)],earned:[G.earned[0],at(G.earned,0.6)]};
}
function cupOpponent(c,s,R){
  const big=c.major||c.legend;
  if(big) return gradedOpponent("S",clamp(s.level+Math.floor(R()*5)-1,50,70),R,null,Math.round(c.legend?560+R()*80:480+R()*120));
  const T=cupTier(c,s), lv=clamp(s.level+Math.floor(R()*3)-1,T.lv[0],T.lv[1]);
  const base=c.licence?randomOpponent(R,c.licence):c.visit?randomOpponent(R,VISIT_FAMS[Math.floor(R()*VISIT_FAMS.length)]):undefined;   // Northreach breeds the families the League here keeps on licence   // a Licence Cup's field is all that family, from ranches already licensed
  return gradedOpponent(T.cg,lv,R,null,Math.round(T.earned[0]+R()*(T.earned[1]-T.earned[0])),base);
}
/* Josie's read on a cup: fights against a sample of the field it would face. match: its share of single matches won.
   cup: its chance of taking first place, worked out from those match odds and the cup's format (5 matches in a round robin of 6,
   3 knockout rounds, 3 best-of-3 rounds, or a single match) */
function cupChances(c,s){
  if(c.rival||c.format==="team5") return null;
  const R=rng(hashStr(s.id+"|odds|"+c.name+"|"+PLAYER.week)), each=[];
  for(let k=0;k<8;k++){ const o=cupOpponent(c,s,R); let w=0; for(let j=0;j<3;j++){ const f=typeof arSim==="function"?arSim(arPlayer(s),arFoe(o),R,true):simFight(playerFighter(s),makeFighter(o.fm,o.skills,o.level),R,s,15,true); if(f.winner===0) w++; } each.push(w/3); }
  const p=each.reduce((a,b)=>a+b,0)/each.length, sm=x=>0.1+0.8*x;   // single-sample odds pulled off 0 and 1, since 3 fights can't prove a sure thing
  let cup;
  if(c.format==="robin"){ const rounds=Math.max(1,(c.size||6)-1); let dist=[1];   // how many of its matches it wins, then first place with all of them, about half the time with one loss
    for(let k=0;k<rounds;k++){ const q=sm(each[k%each.length]), nx=new Array(dist.length+1).fill(0); dist.forEach((v,i)=>{ nx[i]+=v*(1-q); nx[i+1]+=v*q; }); dist=nx; }
    cup=dist[rounds]+0.45*(dist[rounds-1]||0); }
  else if(c.format==="elim") cup=[0,1,2].reduce((a,k)=>a*sm(each[k]),1);
  else if(c.format==="bo3") cup=[0,1,2].reduce((a,k)=>{ const q=sm(each[k]); return a*q*q*(3-2*q); },1);
  else cup=p;
  return {match:p,cup};
}
function cupOdds(c,s){ const x=cupChances(c,s); return x?x.match:null; }
function cupAdvice(c,s){
  const x=cupChances(c,s); if(!x) return null;
  const nm=displayName(s), up=c.official&&c.grade===s.grade&&s.grade!=="S", pct=Math.round(x.cup*10)*10;
  if(x.cup>=0.5) return {ok:true,t:up?`${nm} is strong enough for it so I'd enter. I'd give it about ${pct}% to take first place.`:`${nm} should do well here so I'd enter. I'd give it about ${pct}% to take first place.`};
  if(x.cup>=0.25) return {t:x.match>=0.55&&c.format!=="single"?`It's a close one. ${nm} wins most of its matches but first place is about a ${pct}% chance so it needs to be in good shape on the day.`:`It's a close one. ${nm} can win it if it's in good shape on the day.`};
  if(x.match>=0.45) return {weak:true,t:up?`${nm} can win some matches there but first place is a long shot. The next one is in three months and a few more weeks of training would help.`:`${nm} can win some matches here but first place is a long shot.`};
  return {weak:true,t:up?`Are you sure? The monsters there are a good deal stronger than ${nm} so it may not win a match. The next one is in three months and a few more weeks of training would help.`:`Are you sure? The monsters in this cup are a good deal stronger than ${nm} so it may not win a match.`};
}
function startCup(c){
  const fee=cupFee(c);
  if(fee&&PLAYER.bits<fee){ venueSay(`The ${c.name} costs ${fee} bits to enter and we have ${PLAYER.bits}.`); return; } PLAYER.bits-=fee; dropSignup(PLAYER.week); drawUI();
  const s=RS, R=rng(hashStr(s.id+"|cup|"+PLAYER.week+"|"+c.name)), cg=c.grade==="F"?s.grade:c.grade;
  const field=[{me:true,name:displayName(s)}];
  const big=c.major||c.legend;
  while(field.length<c.size){ const o=cupOpponent(c,s,R), B=c.visit?VISIT_BREEDERS:BREEDERS; field.push({o,name:o.stage==="Bit"?o.m.name:`${o.m.name}, ${MARK[o.mark][0]} Byte`,breeder:B[Math.floor(R()*B.length)]}); }
  if(typeof rookEntrant==="function"&&story().seen.intro&&(c.official||c.major||c.legend||c.rival)) field[c.format==="single"?1:field.length-1]=rookEntrant(big?"S":cg,c.official&&cg==="B"?0.45:undefined);   // in a knockout he waits in the other half, for the final
  CUP={c,field,R,pts:field.map(()=>0),hp:field.map(()=>0),res:field.map(()=>field.map(()=>null)),log:[],round:0,alive:field.map((_,i)=>i),done:false,myWins:0,fights:0,out:false};
  CUP.hist=[CUP.alive.slice()];
  if(c.format==="robin"){ // circle method: every entrant meets every other once
    const n=c.size, ids=[...Array(n).keys()], rounds=[];
    for(let r=0;r<n-1;r++){ const pairs=[]; for(let k=0;k<n/2;k++) pairs.push([ids[k],ids[n-1-k]]); rounds.push(pairs); ids.splice(1,0,ids.pop()); }
    CUP.rounds=rounds;
  }
  if(c.format==="team5"){ CUP.teams=["Hill League","Bay League"]; CUP.bouts=[0,1,2,3,4].map(k=>({a:k,b:k+5,res:null})); }
  CUP.ann=c.format==="team5"?`Five bouts, Hill League against Bay League. ${displayName(s)} fights the first bout and three bout wins take the exhibition.`:`${c.name.replace(/ \([A-S]\)$/,"")}, ${field.length} monsters. ${c.format==="robin"?"3 points for a win, 1&nbsp;for&nbsp;a&nbsp;draw.":c.format==="single"?"One match, winner takes the purse.":"Lose once and you're out."}`;
  nextMatch();
}
function fighterOf(e){ return e.me?null:e.o; }
function simPair(a,b){ // two computer entrants
  const A=CUP.field[a].o, Bo=CUP.field[b].o;
  const f=typeof arSim==="function"?arSim(arRule(arFoe(A)),arRule(arFoe(Bo)),CUP.R,CUP.c.format!=="robin"):simFight(makeFighter(A.fm,A.skills,A.level),makeFighter(Bo.fm,Bo.skills,Bo.level),CUP.R,null,15,CUP.c.format!=="robin");
  return f;
}
function nextMatch(){
  const c=CUP.c;
  if(c.format==="robin"){
    if(CUP.round>=CUP.rounds.length) return finishCup();
    const pairs=CUP.rounds[CUP.round], mine=pairs.find(p=>p.includes(0)), opp=mine[0]===0?mine[1]:mine[0];
    for(const [a,b] of pairs){ if(a===0||b===0) continue; const f=simPair(a,b); scoreRobin(a,b,f); }
    return matchCard(opp);
  }
  if(c.format==="single") return CUP.round>0?finishCup():matchCard(1);
  if(c.format==="team5") return CUP.round>0?finishCup():matchCard(5);
  // elimination, and best of 3 for the Major 4
  if(CUP.out||CUP.alive.length===1) return finishCup();
  if(c.format==="bo3"&&CUP.series&&CUP.series.opp!=null) return matchCard(CUP.series.opp);
  const al=CUP.alive, pairs=[]; for(let k=0;k<al.length;k+=2) pairs.push([al[k],al[k+1]]);
  CUP.pairs=pairs;
  const mine=pairs.find(p=>p.includes(0));
  if(!mine){ // already out: sim the rest
    const next=[]; for(const [a,b] of pairs){ const f=simPair(a,b); next.push(f.winner===0?a:b); } CUP.alive=next; CUP.hist.push(next.slice()); return nextMatch(); }
  return matchCard(mine[0]===0?mine[1]:mine[0]);
}
function scoreRobin(a,b,f){
  if(f.winner===null){ CUP.pts[a]+=1; CUP.pts[b]+=1; CUP.res[a][b]=CUP.res[b][a]="d"; } else { const w=f.winner===0?a:b, l=w===a?b:a; CUP.pts[w]+=3; CUP.res[w][l]="w"; CUP.res[l][w]="l"; }
  CUP.hp[a]+=f.p[0].hp/f.p[0].maxhp; CUP.hp[b]+=f.p[1].hp/f.p[1].maxhp;
}
function matchCard(opp){ CUP.opp=opp; CUP.view="match"; const go=()=>{ if(CUP&&!CUP.done) venueMatch(); };
  if(typeof cupBeforeShow==="function") cupBeforeShow(opp).then(go,go); else go(); }
function afterMatch(opp,res){
  const s=RS, c=CUP.c;
  CUP.fights++;
  const won=res.winner===0;
  if(res.learned&&res.learned.length) (CUP.learned=CUP.learned||[]).push(...res.learned);
  if(won){ CUP.myWins++; s.wins++; } else if(res.winner===1) s.losses++;
  if(CUP.field[opp].rook&&!res.forfeit&&typeof rookResult==="function"){ rookResult(won); CUP.rookLine=won?`${displayName(s)} beat ${CUP.field[opp].name}. That makes ${story().rookW} win${story().rookW===1?"":"s"} against Rook.`:`${CUP.field[opp].name} beat ${displayName(s)}. That makes ${story().rookL} loss${story().rookL===1?"":"es"} to Rook.`; }
  const on=CUP.field[opp].name;
  CUP.ann=res.forfeit?`${displayName(s)} withdrew from the match with ${on}.`:won?`${displayName(s)} beats ${on}${res.judged?" on the judges' call":""}!`:res.winner===null?`${displayName(s)} and ${on} fight to a draw.`:`${on} takes it${res.judged?" on the judges' call":""}.`;
  if(won) CUP.expGain=(CUP.expGain||0)+4+2*CUP.field[opp].o.level;
  if(c.format==="robin"){ const f={winner:res.winner,p:[{hp:res.hpLeft,maxhp:1},{hp:res.foeHpLeft,maxhp:1}]}; scoreRobin(0,opp,f); CUP.round++; }
  else if(c.format==="single"){ CUP.round++; CUP.singleWon=won; }
  else if(c.format==="team5"){ CUP.round++; CUP.bouts[0].res=won?"w":"l"; for(const b of CUP.bouts.slice(1)){ const f=simPair(b.a,b.b); b.res=f.winner===0?"w":"l"; } }
  else {
    if(c.format==="bo3"&&!res.forfeit){ CUP.series=CUP.series&&CUP.series.opp===opp?CUP.series:{opp,me:0,them:0}; if(won) CUP.series.me++; else CUP.series.them++;
      if(CUP.series.me<2&&CUP.series.them<2){ clampAll(); drawUI(); return showThen(opp,res,nextMatch); }
      CUP.series.opp=null; }
    const next=[]; for(const [a,b] of CUP.pairs){ if(a===0||b===0){ next.push(won?0:opp); if(!won) CUP.out=true; } else { const f=simPair(a,b); next.push(f.winner===0?a:b); } }
    CUP.alive=next; CUP.hist.push(next.slice()); CUP.round++;
    if(CUP.out){ while(CUP.alive.length>1){ const al=CUP.alive, nx=[]; for(let k=0;k<al.length;k+=2){ const f=simPair(al[k],al[k+1]); nx.push(f.winner===0?al[k]:al[k+1]); } CUP.alive=nx; CUP.hist.push(nx.slice()); } }
  }
  clampAll(); drawUI(); showThen(opp,res,nextMatch);
}
/* Mira sums up the match and Josie reacts before the cup moves on */
function showThen(opp,res,then){ if(res.forfeit||typeof cupAfterShow!=="function") return then(); cupAfterShow(opp,res).then(then,then); }
function finishCup(){
  const s=RS, c=CUP.c; let place;
  if(CUP.dropped) place=null;
  else if(c.format==="robin"){ const order=CUP.field.map((e,i)=>i).sort((x,y)=>CUP.pts[y]-CUP.pts[x]||CUP.hp[y]-CUP.hp[x]); place=order.indexOf(0)+1; }
  else if(c.format==="single") place=CUP.singleWon?1:2;
  else if(c.format==="team5") place=CUP.bouts.filter(b=>b.res==="w").length>=3?1:2;
  else place=CUP.alive[0]===0?1:CUP.round>=3?2:CUP.round===2?3:5;
  const purse=cupPurse(c);
  const own=c.format==="team5"&&CUP.bouts[0].res==="w";
  const prize=c.format==="team5"?(place===1?purse+(own?Math.round(purse/2):0):0):place===1?purse:c.small?0:place===2?Math.round(purse/2):place===3?Math.round(purse/4):0;   // a one-match cup pays the winner only, as its card and the ceremony say
  const lines=[];
  if(place===null) lines.push(`It dropped out of the ${c.name}.`);
  else if((c.format==="elim"||c.format==="bo3")&&place>1) lines.push(`It went out in the ${place===2?"final":place===3?"semi-final":"quarter-final"} of the ${c.name}.`);
  else if(c.format==="team5"){ const n=CUP.bouts.filter(b=>b.res==="w").length; lines.push(`The Hill League ${place===1?"won":"lost"} the exhibition ${Math.max(n,5-n)} bouts to ${Math.min(n,5-n)} and ${displayName(s)} ${own?"won":"lost"} its own bout.`); }
  else lines.push(`${place===1?"It won":"It finished "+["","first","second","third","fourth","fifth","sixth"][Math.min(place,6)]+" in"} the ${c.name}.`);
  if(prize){ PLAYER.bits+=prize; lines.push(`It brings home ${prize} bits.`); }
  if(place===1&&c.name==="Northreach Invitational"&&typeof stoneList==="function"){ const L=stoneList(); if(L&&!L.includes("Troll")){ L.push("Troll"); lines.push("The Northreach team left one of their painted stones with the trophy."); } }
  if(place===1&&c.prize){ addItem(c.prize); lines.push(`The prize table also had ${/^[AEIOU]/.test(c.prize)?"an":"a"} ${c.prize}.`); }
  if(place===1&&c.licence&&!famOpen(c.licence)){ openFam(c.licence); lines.push(`The Snabit League lets the ranch register ${c.licence} now so a scan can find one.`); }
  if(place===1&&c.visit){ const shut=VISIT_FAMS.filter(f=>!famOpen(f)); if(shut.length){ const f=shut[Math.floor(CUP.R()*shut.length)]; openFam(f); lines.push(`The Northreach breeders signed a League form for the ranch so it can register ${f} now and a scan can find one.`); } }
  if(place===1&&c.qualifier){ s.exQual=`${weekParts(PLAYER.week).yr}:${c.grade}`; lines.push("It's in this year's Summer Exhibition, next month."); }
  // MR2's numbers: a cup wears it out but takes a lot of stress off, most of all with a win
  const last=place===null||(c.format==="robin"&&place===c.size)||((c.format==="elim"||c.format==="bo3")&&place===5)||((c.format==="single"||c.format==="team5")&&place===2);
  if(CUP.fights){ const tm=tireMul(s); if(place===1){ s.stress-=45; s.fatigue+=Math.round(30*tm); } else if(last){ s.stress-=30; s.fatigue+=Math.round(50*tm); } else { s.stress-=38; s.fatigue+=Math.round(40*tm); } clampAll(); }
  if(place!==1&&!c.small&&persOf(s)==="Gloomy"){ s.sulkWk=PLAYER.week+1; lines.push("It's taking the loss hard."); }   // and sulks through the next week's training
  if(place===1&&!c.small){ s.cups=(s.cups||[]).concat(c.name); s.stageCups=(s.stageCups||0)+1;
    if(c.official&&c.grade===s.grade&&s.grade!=="S"){ s.grade=GRADES[GRADES.indexOf(s.grade)+1]; lines.push(`It moves up to grade ${s.grade}.`); }
    if(c.official&&c.grade==="S"&&!s.majorInvite){ s.majorInvite=true; lines.push("It's been invited to the Major 4, one big cup each season."); }
    if(c.major){ s.majors=[...new Set((s.majors||[]).concat(c.season))]; lines.push(`That's ${s.majors.length} of the Major 4.`);
      if(s.majors.length===4&&!s.master){ s.master=true; lines.push("It's won all four. It's a Master now and the Legend Cup opens in the first month of each Summer."); } }
    if(c.legend){ lines.push("A Legend Cup champion. Its name goes on the wall in town."); story().legendWon=true; }
    if((c.grade==="A"||c.grade==="S")&&CUP.R()<0.3){ addItem("Rebirth seed"); lines.push("The prize table had a Rebirth seed."); }
    if(c.grade==="A"&&c.official){ addItem("Life fruit"); lines.push("It also won a Life fruit."); } }
  if(CUP.rookLine) lines.push(CUP.rookLine);
  if(CUP.learned) lines.push(...CUP.learned);
  const lv=giveExp(s,(CUP.expGain||0)+(place===1?10:3));
  CUP.done=true; CUP.place=place; CUP.prize=prize; CUP.lines=lines.concat(lv);
  const podium=typeof cupPodiumShow==="function"?cupPodiumShow():Promise.resolve();
  podium.then(()=>venueCeremony(()=>{ closeVenue(); scene(async()=>{ const mood=place===1?"happy":"idle";
    if(smoothRanch()){ const d=el("r-dusk"); if(d){ d.style.transition="none"; d.style.backgroundColor="rgba(3,4,9,1)"; } if(s.room) leaveBarn(); say(`${s.m.name} is home from the stadium.`); s.dayHour=21; s.x=2*RW-14; s.camJump=true; await sceneFade(false,700);
      await walkTo(300,60,"walk"); s.pose=mood; if(place===1){ spark(s.x,headY()-6,"sparkle",12); await hop(16,420); } await rwait(900);
      await toBed(mood); }
    else { s.pose=mood; if(place===1){ spark(s.x,headY()-6,"sparkle",12); await hop(16,420); } await rwait(500); }
    RS.weekAct="Cup"; await endWeek(1,CUP.lines.join(" ")); }); }));
}
