/* Snabits ranch prototype. The monster lives in a 2D yard and every animation is cut from its label grid as puppet parts.
   Needs monster.js. Light drills, meals, snacks, care, rest, weekly events and the Byte evolution are in; heavy drills and trips aren't yet. */
const RW=240, RH=180, GROUND=150, BOWLX=64, HELPX=52;
const RANK_PTS={S:8,A:6,B:5,C:4,D:3,E:2};
const rankOf=b=>b>=70?"S":b>=60?"A":b>=55?"B":b>=45?"C":b>=40?"D":"E";
/* what each stat does in a turn-based duel (Gid, 4 Dec 2026), shown under each drill */
const STAT_ROLE=["focus back each turn","Strike damage and pushes","HP, defence and Guard","Cast damage and statuses","hit rate and reading first strikes","going first, leaps and extra turns"];
const DRILLS=["Laps","Boulder push","Brace","Puzzle box","Meditate","Dodgeball"];
const HEAVY_DRILLS=["Marathon","Quarry","Fortress","Library","Shrine","Obstacle course"];
const DRILL_MESS=["mud","dust","dust",null,null,"mud"];
// name, bits, stress, spoil, fear, weight, bowl colour
const MEALS=[["Rice ball",10,3,-3,0,0,"#f4f1e6"],["Milk",30,-2,1,0,2,"#ffffff"],["Fish",60,-4,2,0,3,"#8fb7d9"],["Jelly",80,-5,1,0,-5,"#e86aa8"],["Meat",150,-6,4,0,8,"#a5432f"],["Vitamin pack",250,-13,1,2,3,"#f2c94c"]];
const SNACKS={
  "Cool leaf":{c:"#5fc46a",say:"It munches the leaf and loosens up.",fx:s=>{s.stress=Math.round(s.stress/2);s.spoil-=2;},react:"calm"},
  "Energy nut":{c:"#c08a4a",say:"It's bouncing off the walls.",fx:s=>{s.fatigue-=25;s.spoil+=1;s.fear+=1;},react:"bounce"},
  "Berry":{c:"#c43b6a",say:"Down in one bite.",fx:s=>{s.fatigue-=10;s.spoil+=1;s.fear+=1;},react:"happy"},
  "Candy":{c:"#ff8fd0",say:"It loves the sugar a little too much.",fx:s=>{s.weight+=5;s.stress-=2;s.spoil+=1;},react:"happy"},
  "Honey cake":{c:"#f2b134",say:"It spins with joy.",fx:s=>{s.spoil+=10;s.fear-=5;s.weight+=5;},react:"spin"},
  "Bitter root":{c:"#6b4a2b",say:"It shudders but it's listening now.",fx:s=>{s.fear+=20;s.spoil-=10;s.weight-=5;},react:"shudder"},
  "Slim tea":{c:"#9bd16b",say:"A little lighter on its feet.",fx:s=>{s.weight-=15;s.fatigue+=5;},react:"calm"},
};
const SNACK_FX={"Cool leaf":"stress halved","Energy nut":"fatigue -25","Berry":"fatigue -10","Candy":"weight +5, stress -2","Honey cake":"spoil +10, fear -5, weight +5","Bitter root":"fear +20, spoil -10, weight -5","Slim tea":"weight -15, fatigue +5"};
const MARK=[["Stout","a wider body and a pale belly"],["Horned","horns"],["Shelled","a spiked shell"],["Sage","antennae"],["Haloed","a gold halo"],["Winged","small wings"]];
const MARK_HINT=["It's been running a lot. I think it'll fill out.","It's been working those muscles. I bet it grows horns.","All that bracing is toughening its shoulders.","It's been thinking hard. Something might sprout up top.","Its spirit's been glowing lately.","It's so quick now. I wonder if it'll grow wings."];
const SEASON=["Spring","Summer","Autumn","Winter"];
/* Likes and dislikes, the Monster Rancher 2 way: one thing it loves and one it can't stand. Either can be a meal, a drill,
   a snack, something to wear, or battles, and neither shows on its info page until it happens the first time. */
const TASTE_KINDS=[["meal",30],["drill",30],["snack",15],["item",10],["battle",15]];
function tastePick(r,avoid){
  for(let n=0;n<50;n++){ let x=r()*100, k="meal"; for(const [nm,w] of TASTE_KINDS){ if(x<w){ k=nm; break; } x-=w; }
    const pick=a=>a[Math.floor(r()*a.length)];
    const v=k==="meal"?Math.floor(r()*MEALS.length):k==="drill"?Math.floor(r()*DRILLS.length):k==="snack"?pick(Object.keys(SNACKS)):k==="item"?pick(Object.keys(WORN)):null;
    if(!avoid||avoid.k!==k||(k!=="battle"&&avoid.v!==v)) return {k,v}; }
  return {k:"meal",v:0};
}
const taste=(k,v,s=RS)=>{ const hit=T=>T&&T.k===k&&(k==="battle"||T.v===v); return hit(s.likeT)?"like":hit(s.disT)?"dis":null; };
function tasteFound(t,s=RS){ s.found=s.found||{}; const first=!s.found[t]; s.found[t]=true; return first; }
const tasteName=T=>!T?"":T.k==="meal"?MEALS[T.v][0]:T.k==="drill"?DRILLS[T.v]:T.k==="battle"?"Battles":T.v;
const EVO_TOTAL={Squib:[90,220],Stilt:[90,220],Skit:[100,240],Antik:[110,250],Chomp:[110,250],Pinch:[120,260],Moko:[130,280],Booly:[130,280],Plod:[120,260],Bipped:[110,250],Fizz:[110,250],Teep:[120,260],Lern:[130,280],Eagle:[120,270],Vampire:[130,280],Phoenix:[140,300],Kitsune:[130,280],Naga:[130,280],Yeti:[130,280],Puff:[110,250],Flit:[90,220],Glop:[120,260],Tock:[100,240],Mitt:[110,250],Brolly:[110,250],Spine:[120,260],Burr:[110,250],Kraken:[130,280],Golem:[140,300],Unicorn:[130,280],Jack:[130,280],Wick:[100,240],Lumo:[100,240],Snooze:[120,260],Inky:[110,250],Cobble:[120,260],Nimbo:[100,240],Dango:[110,250],Oaklet:[120,260],Roly:[120,260],Trundle:[130,270],Clank:[120,260],Crease:[110,250],Twiglet:[130,280],Swirl:[120,260],Ditty:[110,250],Sizzle:[110,250],Aero:[100,240],Nesta:[130,280],Magna:[120,260],Helm:[130,280],Bloop:[100,240],Sox:[100,240],Cuppy:[110,250],Suds:[100,240],Scoop:[100,240],Tome:[110,250],Gumball:[110,250],Pina:[110,250],Jingle:[120,260],Presto:[120,260],Vroom:[110,250],Shutter:[120,260],Yoyo:[110,250],Lava:[130,280],Pogo:[120,260],Tengu:[130,280],Tanuki:[130,280],Mermaid:[130,280],Diwata:[130,280],Sphinx:[130,280],Garuda:[130,280],Werewolf:[130,280],Minotaur:[140,300],Dragon:[140,300],Thunderbird:[130,280],Hydra:[140,300],Griffin:[130,280],Kirin:[130,280],Salamander:[130,280],Bakunawa:[140,300],Cerberus:[140,300],Djinn:[130,280],Troll:[140,300],Mummy:[130,280],Sarimanok:[130,280],Cthulhu:[150,320],Hastur:[150,320],Shoggoth:[150,320],Dagon:[150,320],Migo:[150,320],Nightgaunt:[150,320],Ghoul:[150,320],Gug:[150,320],Yog:[150,320],Shub:[150,320]};
const STAT_SKILLS=[[["Second Wind",30],["Endure",80],["Body Slam",150],["Regrow",240]],[["Haymaker",30],["Pump Up",80],["Crush",150],["Rampage",240]],[["Harden",30],["Shield Bash",80],["Retaliate",150],["Bulwark",240]],[["Concentrate",30],["Mind Spike",80],["Foresight",150],["Brainstorm",240]],[["Calm",30],["Still Water",80],["Spirit Ward",150],["Soul Flare",240]],[["Dart",30],["Agility",80],["Barrage",150],["Afterimage",240]]];
const CONDITION=[[20,"It's full of energy!"],[50,"It's in good shape."],[70,"It seems a little tired."],[90,"It's really tired and needs a rest."],[999,"It's exhausted!"]];
const condition=()=>RS.injured?"It's hurt and needs a rest or some medicine.":RS.sick?"It has a cold and needs a rest or some medicine.":CONDITION.find(c=>RS.fatigue<c[0])[1];
const CONDITION_SHORT=[[20,"Fresh"],[50,"Fine"],[70,"Tired"],[90,"Worn out"],[999,"Exhausted"]];
const conditionShort=()=>CONDITION_SHORT.find(c=>RS.fatigue<c[0])[1];
const SEASON_COL={ground:["#78c556","#5fb043","#c49a45","#e9eef3"],hill:["#4f9a45","#3f8a38","#9c7a3a","#c5d3de"],leaf:["#58b45a","#3d9a3d","#d9822b",null]};
const SHAPES=[["Thin",-31,0.86],["Slim",-11,0.93],["Normal",10,1],["Chubby",30,1.08],["Heavy",99,1.16]];
const shapeOf=w=>SHAPES.find(s=>w<=s[1]);

let RS=null, RACT=0, RLOOP=false, RIDLE=null;
const RSTOP={stop:1};
const rk=()=>RS&&RS.skip?(RS.noScenes?25:5):1;
const rsleep=ms=>new Promise(r=>setTimeout(r,ms));
async function rwait(ms,id=RS.cur){ await rsleep(ms/rk()); if(id!==RACT) throw RSTOP; }
const rnd=(a,b)=>a+Math.random()*(b-a);
/* the smooth art draws the ranch as three screens: barn, yard, training ground. Hybrids still use the pixel yard. */
const smoothRanch=()=>!!(RS&&typeof CHIBI_ART!=="undefined"&&CHIBI_ART&&typeof chibiYard==="function"&&typeof chibiSpec==="function"&&chibiSpec(null,RS));
const HUTX=()=>smoothRanch()?-RW/2:26;
/* the barn: tap its door to go in, tap the doorway inside to come out. Inside is one screen (barnRoom in scenes.js). */
const inBarn=()=>!!(RS&&RS.room==="barn"&&smoothRanch());
async function enterBarn(id){ const s=RS; s.idling=true;   // idling blocks the idle wander from taking over mid-walk
  try{ await walkTo(HUTX(),110,"walk",id); s.room="barn"; s.x=24; s.camJump=true; await walkTo(96,60,"walk",id); s.pose="happy"; } finally { s.idling=false; } }
function leaveBarn(){ const s=RS; s.room=null; s.x=HUTX(); s.camJump=true; s.pose="idle"; }
function barnTap(x,y){   // a tap that wasn't on the monster, in yard coords; true if it hit something
  const s=RS; if(s.busy) return false; const S=BARN_SPOTS, inX=r=>x>=r[0]&&x<=r[1];
  if(!s.room){ if(Math.abs(x-HUTX())<40&&y>GROUND-104&&y<GROUND+4){ const id=s.cur=++RACT; enterBarn(id).then(()=>say("This is its room in the barn. Go on, play with it for a bit.")).catch(()=>{}); return true; } return false; }
  const id=s.cur=++RACT; s.idling=false;
  if(inX(S.door)&&y>GROUND-104){ leaveBarn(); return true; }
  if(inX(S.trophies)&&y>GROUND-108&&y<GROUND-86){ const c=s.cups||[]; say(c.length?`${c.length} cup${c.length>1?"s":""} on the shelf: ${c.join(", ")}.`:"The shelf is empty until it wins its first tournament."); return true; }
  if(inX(S.shelf)&&y>GROUND-50){ runCare("play"); return true; }
  if(inX(S.stove)&&y>GROUND-40&&has("Kitchen")){ menu("Feed"); return true; }
  if(inX(S.wardrobe)&&y>GROUND-60){ openWear(); return true; }
  if(inX(S.bed)&&y>GROUND-24){ s.idling=true; (async()=>{ try{ await walkTo(202,50,"walk",id); s.pose="sleep"; for(let k=0;k<4;k++){ spark(s.x+8,headY(),"z"); await rwait(600,id);} s.pose="happy"; }catch(e){} s.idling=false; })(); return true; }
  return false;
}
/* back from a trip: on the new ranch it walks in along the road past the training ground, on the pixel one from the left */
async function homeArrive(x){ const s=RS; if(smoothRanch()){ s.x=2*RW-10; s.camJump=true; await walkTo(x,120,"walk"); } else { s.x=-30; await walkTo(x,55,"walk"); } }
const el=id=>document.getElementById(id);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

/* ---------- puppet: cut the label grid into parts once, then build each frame from them ---------- */
function makePuppet(G,big,fam,scaleOverride){
  const N=G.length, f=big?2:1, F=FAMILY[fam];
  const yt=F.body[0]*f, yb=(F.body[0]+F.body[1].length)*f-1;
  const px=[]; let topY=N, base=0;
  const rowSpan=y=>{let a=-1,b=-1;for(let x=0;x<N;x++)if(G[y][x]===1||G[y][x]===8){if(a<0)a=x;b=x;}return [a,b];};
  for(let y=0;y<N;y++){const [a,b]=rowSpan(y);for(let x=0;x<N;x++){const l=G[y][x];if(!l)continue;
    let g="body";
    if(l===3||l===6)g="eye"; else if(l===4||l===7)g="mouth";
    else if(y>yb)g="legs"; else if(y<yt)g="top";
    else if((l===2||l===5||l>=10)&&(a<0||x<a||x>b))g="arms";
    px.push({x,y,l,g}); topY=Math.min(topY,y); base=Math.max(base,y);}}
  const order={legs:0,body:1,arms:2,top:3,eye:4,mouth:5};
  px.sort((p,q)=>order[p.g]-order[q.g]);
  const eyeCol={};
  for(const p of px) if(p.g==="eye"){(eyeCol[p.x]=eyeCol[p.x]||[]).push(p.y);}
  for(const k in eyeCol){const ys=eyeCol[k];eyeCol[k]={top:Math.min(...ys),bot:Math.max(...ys),n:ys.length};}
  const bodyPx=px.filter(p=>p.g==="body"&&p.l===1);
  const pad=big?6:3;
  return {N,pad,W:N+pad*2,px,eyeCol,topY,base,big,f,bodyPx,scale:scaleOverride||(big?2:3)};
}
function eyeLabel(p,face,P){
  const c=P.eyeCol[p.x]; if(!c||face==="open") return p.l;
  if(face==="shut") return p.y===c.bot?4:1;
  if(face==="happy") return p.y===c.top?4:1;
  if(face==="tired") return (p.y===c.top&&c.n>1)?1:p.l;
  if(face==="dizzy") return p.l===6?5:p.l;
  return p.l;
}
function buildFrame(P,o){
  const W=P.W, F=Array.from({length:W},()=>Array(W).fill(0)), half=P.N/2, pad=P.pad;
  const put=(x,y,l)=>{x+=pad;y+=pad;if(x>=0&&y>=0&&x<W&&y<W)F[y][x]=l;};
  for(const p of P.px){
    let x=p.x,y=p.y,l=p.l;
    if(p.g==="legs") y+=x<half?o.legL:o.legR;
    else if(p.g==="arms") y+=x<half?o.armL:o.armR;
    else if(p.g==="top") x+=o.topX;
    else if(p.g==="eye") l=eyeLabel(p,o.face,P);
    put(x,y,l);
    if(p.g==="mouth"&&o.mouth){ for(let k=1;k<=P.f;k++) put(x,y+k,4); }
  }
  if(RS&&RS.mess>0){ const n=Math.min(RS.messSpots.length,Math.ceil(RS.mess/20)); for(let i=0;i<n;i++){const s=RS.messSpots[i];put(s.x,s.y,9);} }
  const kx=o.kx||1, ky=o.ky||1;
  if(kx===1&&ky===1) return F;
  const O=Array.from({length:W},()=>Array(W).fill(0)), cx=(W-1)/2, by=P.base+pad;
  for(let y=0;y<W;y++)for(let x=0;x<W;x++){
    const sx=Math.round(cx+(x-cx)/kx), sy=Math.round(by-(by-y)/ky);
    if(sx>=0&&sy>=0&&sx<W&&sy<W&&sy<=by) O[y][x]=F[sy][sx];
    else if(y>by&&sx>=0&&sx<W) O[y][x]=F[y][sx];
  }
  return O;
}
function paintFrame(canvas,G,pal,scale,big,flash){
  const H=G.length,W=G[0].length; if(canvas.width!==W*scale){canvas.width=W*scale;canvas.height=H*scale;}
  const x=canvas.getContext("2d"); x.imageSmoothingEnabled=false; x.clearRect(0,0,canvas.width,canvas.height);
  const filled=(i,j)=>j>=0&&j<H&&i>=0&&i<W&&G[j][i]!==0;
  const messCol=RS&&RS.messKind==="mud"?[110,74,40]:RS&&RS.messKind==="ink"?[40,46,90]:[150,140,128];
  const dot=(i,j,c)=>{x.fillStyle=flash?"#fff":css(c);x.fillRect(i*scale,j*scale,scale,scale);};
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){
    const l=G[j][i];
    if(!l){ if(filled(i-1,j)||filled(i+1,j)||filled(i,j-1)||filled(i,j+1)) dot(i,j,pal.outline); continue; }
    let c={1:pal.body,2:pal.parts,3:pal.eye,4:pal.dark,5:pal.accent,6:pal.pupil,7:pal.eye,8:tone(pal.body,0.22,-0.15),9:messCol,10:[240,228,196],11:[255,214,74],12:tone(pal.body,0.32,-0.2)}[l];
    if(l===1||l===2||l===12){ if(!filled(i,j-1)) c=tone(c,0.12,-0.05); else if(!filled(i,j+1)||(big&&!filled(i,j+2))) c=tone(c,-0.16,0.05); }
    dot(i,j,c);
    if(big&&l===6&&G[j-1]&&G[j-1][i]!==6&&G[j][i-1]!==6) dot(i,j,pal.glint);
  }
}

/* ---------- evolution: add the mark on the Bit grid, then double it ---------- */
function addMark(G0,mark,mega){
  const G=G0.map(r=>r.slice()), N=G.length;
  let ty=N,yb=0; for(let y=0;y<N;y++) for(let x=0;x<N;x++) if(G[y][x]===1){ty=Math.min(ty,y);yb=Math.max(yb,y);}
  const edge=y=>{for(let x=0;x<10;x++)if(G[y]&&G[y][x]===1)return x;return 9;};
  const set=(x,y,l)=>{if(x>=0&&x<10&&y>=0&&y<N){G[y][x]=l;G[y][19-x]=l;}};
  const lx=edge(ty);
  if(mark===0){ for(let y=yb-3;y<=yb-1;y++) for(let x=7;x<=9;x++) if(G[y][x]===1) set(x,y,8); }
  if(mark===1){ set(lx+1,ty-1,10); set(lx,ty-2,10); set(lx,ty-3,10); set(lx+1,ty-4,10); }
  if(mark===2){ const e0=edge(ty); for(let y=ty;y<=ty+1;y++) for(let x=0;x<10;x++) if(G[y][x]===1) set(x,y,2); for(let x=e0+1;x<=9;x+=2){ set(x,ty-1,10); set(x,ty-2,10); } }
  if(mark===3&&mega){ set(9,ty+1,3); set(9,ty+2,6); }
  if(mark===3){ set(lx,ty-1,12); set(lx,ty-2,12); set(lx-1,ty-3,12); set(lx-1,ty-4,11); set(lx-2,ty-4,11); set(lx-1,ty-5,11); }
  if(mark===4){ for(let x=6;x<=9;x++) set(x,ty-3,11); set(5,ty-2,11); }
  if(mark===5){ const e=edge(ty+1); set(e-1,ty,12); set(e-2,ty-1,12); set(e-2,ty,12); set(e-3,ty-1,12); set(e-3,ty-2,10); set(e-4,ty-2,10); set(e-1,ty+1,12); }
  return G;
}

/* ---------- state ---------- */
function newRanch(entry){
  const m=entry.m;
  const r=rng(hashStr(m.name+m.stats.join(",")));
  const like=Math.floor(r()*6); let dis=Math.floor(r()*5); if(dis>=like) dis++;
  const s={id:entry.id,m,grid:m.grid,stage:"Bit",mark:-1,tp:[0,0,0,0,0,0],lastTrained:-1,used:0,level:1,exp:0,grade:"E",wins:0,losses:0,habits:[],fightNo:0,equip:m.skills.slice(),skillsKnown:m.skills.slice(),cups:[],majors:[],born:PLAYER.week,
    spoil:15,fear:15,fatigue:0,stress:0,weight:0,like,dis,known:{},mess:0,messKind:"mud",messSpots:[],
    learned:[],injured:false,hinted:false,petWeek:-1,playWeek:-1,snackWeek:-1,mealMonth:-1,strainRun:0,sick:0,    x:150,dir:1,pose:"idle",jy:0,bx:0,upside:false,hidden:false,behind:false,flash:0,shake:0,ghosts:false,trail:[],props:[],parts:[],
    busy:false,cur:0,skip:false,noScenes:!!(PLAYER&&PLAYER.noScenes),showNums:!!(PLAYER&&PLAYER.showNums),ptrX:null,ptrT:0,rub:null,bbox:null,ready:false,dead:false};
  if(entry.st) Object.assign(s,JSON.parse(JSON.stringify(entry.st)));
  if(!s.likeT){ if(entry.st){ s.likeT={k:"meal",v:s.like}; s.disT={k:"meal",v:s.dis}; s.found={like:s.known[s.like]==="like",dis:s.known[s.dis]==="dis"}; }
    else { s.likeT=tastePick(r); s.disT=tastePick(r,s.likeT); s.found={}; } }
  if(s.stage!=="Bit"||s.variant) rebuildLook(s); else s.P=makePuppet(m.grid,false,m.family);
  fixEquip(s);
  const body=s.P.bodyPx.filter(p=>p.x<10); if(!entry.st) for(let i=0;i<6&&body.length;i++){const p=body[Math.floor(r()*body.length)];s.messSpots.push({x:p.x,y:p.y},{x:19-p.x,y:p.y+1});}
  return s;
}
const loyalty=()=>{ const v=clamp(Math.round((RS.spoil+RS.fear)/2-Math.max(0,Math.abs(RS.spoil-RS.fear)-20)),0,100); return RS.variant==="Devoted"?Math.max(80,v):v; };
const hearts=()=>Math.floor(loyalty()/20);
const spoiled=()=>RS.spoil-RS.fear>=30, scared=()=>RS.fear-RS.spoil>=30;
const tpTotal=()=>RS.tp.reduce((a,b)=>a+b,0);
const evoTotal=()=>(EVO_TOTAL[RS.m.family]||[110,250])[RS.stage==="Bit"?0:1];
const evoReady=()=>RS.stage!=="Mega"&&tpTotal()>=evoTotal();
const lifeWeeks=()=>RS.m.lifespan*4;
/* Training by age. Nothing dies of old age: past its lifespan it's a veteran that still fights, but training barely moves it. */
const AGE_PHASES=[[0.2,0.8,"Young"],[0.7,1.2,"Prime"],[1,0.8,"Elder"],[Infinity,0.25,"Veteran"]];
function agePhase(s=RS){ const f=s.used/(s.m.lifespan*4); return AGE_PHASES.find(p=>f<p[0]); }
function ageMult(s=RS){ return agePhase(s)[1]; }
/* how old it is. Its lifespan and life stage stay hidden: the player finds out from Josie and from how training takes */
function ageText(s){ const mo=Math.floor((s.used||0)/4); return mo<1?"Under a month old":`${mo} month${mo>1?"s":""} old`; }
const AGE_NOTE={Prime:"It's in its prime now so training sticks better than it did.",Elder:"It's getting on in years and training doesn't take as well as it used to."};
function dateShort(){const w=PLAYER.week, y=Math.floor(w/48)+1, mo=Math.floor(w/4)%12;return `${SEASON[Math.floor(mo/3)]} · Month ${mo%3+1} · Week ${w%4+1}${y>1?` · Year ${y}`:""}`;}
function dateText(){const w=PLAYER.week, y=Math.floor(w/48)+1, mo=Math.floor(w/4)%12, s=Math.floor(mo/3);return `Year ${y}, ${SEASON[s]}, month ${mo%3+1}, week ${w%4+1}`;}

/* ---------- open and close ---------- */
function openRanch(m){
  if(typeof syncRead==="function") setTimeout(syncRead,0);
  if(!PLAYER) loadGame();
  if(typeof camStop==="function") camStop();
  injectRanch();
  if(m){ if(RS&&RS.id) saveGame(); const e=addToRoster(m); if(!e){ alert("The Freezer is full."); return; } PLAYER.active=e.id; }
  const e=activeEntry(); if(!e){ el("ranch").style.display="flex"; RS=null; panel(""); openFreezer(); return; }
  if(!RS||RS.id!==e.id){ RS=newRanch(e); RS.say=e.st?"Welcome back.":"This is the ranch. Train it, feed it and watch how it takes it.";
    if(!e.st&&typeof applyLegacy==="function"){ const lg=applyLegacy(RS); if(lg) RS.say=lg; } }
  if(typeof dexRaise==="function"){ dexBackfill(); dexRaise(RS.m,RS.stage); }
  el("ranch").style.display="flex"; RS.open=true;
  checkReturn(); { const hungry=hungerCheck(); if(hungry&&!RS.busy) say(hungry); } drawUI(); menu(RS.away?"Out":undefined); saveGame();
  if(!RLOOP){RLOOP=true;requestAnimationFrame(rLoop);}
  if(!RIDLE) RIDLE=setInterval(()=>{ idleTick(); if(RS&&RS.away) checkReturn(); },700);
}
/* naming (Gid, 29 Nov 2026): Josie asks right after a scan, a first hatch or a fusion, and the info page can change it later.
   The name sticks through evolution, a second element and the Hall of Fame */
function askName(again,lead=""){
  const s=RS; if(!s) return; say(again?"What should we call it now?":(lead?lead+" ":"")+"It needs a name. What are we calling it?");
  panel(`<div class="full sec">${again?"Its new name":"What's its name?"}</div><input id="r-nm" class="full" maxlength="14" autocomplete="off" spellcheck="false" value="${s.m.name.replace(/"/g,"&quot;")}" style="font:700 18px var(--pix);padding:8px 12px;border-radius:10px;border:2px solid var(--line)">
    <button class="rb" id="r-nm-ok">Call it that</button><button class="rb" id="r-nm-x">${again?"Keep it":"Keep "+s.m.name}</button>`);
  const box=el("r-nm"); box.focus(); box.select();
  const done=keep=>{ const v=box.value.replace(/[<>&"\\]/g,"").replace(/\s+/g," ").trim().slice(0,14);
    if(!keep&&v&&v!==s.m.name){ s.m.name=v; s.m.nick=v; } panel(""); menu(s.away?"Out":undefined); drawUI(); saveGame();
    say(keep?"":`${s.m.name} it is.`); };
  el("r-nm-ok").onclick=()=>done(false); el("r-nm-x").onclick=()=>done(true); box.onkeydown=e=>{ if(e.key==="Enter") done(false); };
}
function closeRanch(){ saveGame(); el("ranch").style.display="none"; if(RS){RS.open=false;} }

function injectRanch(){
  if(el("ranch")) return;
  const d=document.createElement("div"); d.id="ranch";
  d.innerHTML=`<div id="r-top"><div class="r-id"><b id="r-name"></b><span id="r-lv"></span></div><div class="r-right"><span id="r-coins"></span><button class="small" id="r-info">Info</button><button class="iconbtn" id="r-gear" aria-label="Settings">☰</button></div></div>
<div id="r-sub"><span class="ht" id="r-hearts"></span><span id="r-form"></span><span id="r-shape"></span></div>
<div id="r-view"><div id="r-frame"><canvas id="r-canvas" width="${RW}" height="${RH}"></canvas><div id="r-dusk"></div><span id="r-date"></span><div id="r-banner"></div><button class="small" id="r-skip">Skip ▸▸</button><button class="small" id="r-goout">◂ Outside</button></div></div>
<div id="r-say"></div><div id="r-stats"></div><div id="r-learned"></div><div id="r-panel"></div><div id="r-week"></div><div id="r-nums"></div>
<div id="r-menu">${["Train","Rest","Feed","Care","Out"].map(n=>`<button class="rb" data-m="${n}">${n}</button>`).join("")}</div>
<div id="r-foot"><div class="set-card"><div class="lab-head"><b>Settings</b><button class="small" id="r-setx">Close</button></div>
<label class="set-row">Music<input type="checkbox" class="sw" id="r-mus" ${typeof MUS==="undefined"||MUS.on?"checked":""}></label>
<label class="set-row">Skip scenes<input type="checkbox" class="sw" id="r-off"></label>
<label class="set-row">Turn-based fights<input type="checkbox" class="sw" id="r-turns"></label>
<label class="set-row">Show hidden numbers<input type="checkbox" class="sw" id="r-numsbox"></label>
<div class="set-row">Mystery code<span style="display:flex;gap:6px"><input id="r-code" maxlength="24" autocomplete="off" autocapitalize="characters" spellcheck="false" style="width:120px;font:700 14px var(--pix);padding:4px 8px;border-radius:8px;border:2px solid var(--line);text-transform:uppercase"><button class="small" id="r-codego">Use</button></span></div><div id="r-codemsg" style="font-size:13px;min-height:0"></div>
<div class="set-file"><span id="r-filewhen"></span><div class="brow"><button class="small" id="r-export">Save to a file</button><label class="small" for="r-import">Load a save file</label><button class="small install-btn" hidden onclick="installApp()">Install Snabits</button><input type="file" id="r-import" accept=".json,application/json" hidden></div><div id="r-fileask"></div></div>
<button class="btn2" id="r-back">Open the Snaboscope</button><span class="ver">Version ${typeof APP_VER!=="undefined"&&APP_VER!=="__VER__"?APP_VER:"dev"}</span></div></div>`;
  document.body.appendChild(d);
  el("r-back").onclick=()=>{ el("r-foot").classList.remove("open"); openScope(); };
  el("r-codego").onclick=async()=>{ const m=typeof redeemCode==="function"?await redeemCode(el("r-code").value):""; el("r-codemsg").textContent=m; if(/^That code gave/.test(m)) el("r-code").value=""; };
  const fileWhen=()=>{ el("r-filewhen").textContent=PLAYER.lastExport?`Last saved to a file on ${new Date(PLAYER.lastExport).toLocaleDateString(undefined,{day:"numeric",month:"short",year:"numeric"})}.`:"Clearing this site's data in the browser deletes the game so keep a save file."; };
  el("r-gear").onclick=()=>{ installShow(); fileWhen(); el("r-fileask").innerHTML=""; el("r-foot").classList.toggle("open"); };
  el("r-export").onclick=async()=>{ await exportSave(); fileWhen(); };
  el("r-import").onchange=async e=>{ const f=e.target.files[0]; e.target.value=""; if(!f) return; const box=el("r-fileask");
    try{ const {p,saved}=await readSaveFile(f);
      box.innerHTML=`<p>Load ${saveSummary(p,saved)}? It replaces the game on this device.</p><div class="brow"><button class="small" id="r-fileno">Cancel</button><button class="small danger" id="r-fileyes">Load it</button></div>`;
      el("r-fileno").onclick=()=>box.innerHTML=""; el("r-fileyes").onclick=()=>applySave(p);
    }catch(err){ box.innerHTML=`<p>${err.message}</p>`; } };
  el("r-info").onclick=()=>openInfo("status"); el("r-name").onclick=()=>openInfo("status");
  el("r-setx").onclick=()=>el("r-foot").classList.remove("open");
  el("r-foot").onclick=e=>{ if(e.target.id==="r-foot") el("r-foot").classList.remove("open"); };
  el("r-mus").onchange=()=>{ if(typeof musToggle==="function") musToggle(); };
  el("r-skip").onclick=()=>{RS.skip=true;};
  el("r-goout").onclick=()=>{ if(RS&&!RS.busy){ RS.cur=++RACT; RS.idling=false; leaveBarn(); } };
  // Skip scenes and Show hidden numbers are saved with the player, so they stay set after a reload
  el("r-off").checked=!!(PLAYER&&PLAYER.noScenes); el("r-numsbox").checked=!!(PLAYER&&PLAYER.showNums);
  el("r-off").onchange=e=>{RS.noScenes=PLAYER.noScenes=e.target.checked; saveGame();};
  el("r-turns").checked=!(PLAYER&&PLAYER.turnFights===false); el("r-turns").onchange=e=>{ PLAYER.turnFights=e.target.checked; saveGame(); };
  el("r-numsbox").onchange=e=>{RS.showNums=PLAYER.showNums=e.target.checked; saveGame(); drawUI();};
  d.querySelectorAll("#r-menu .rb").forEach(b=>b.onclick=()=>menu(b.dataset.m));
  const cv=el("r-canvas"); RS_bindPointer(cv);
}

/* ---------- UI ---------- */
function drawUI(){
  const s=RS, m=s.m;
  el("r-name").textContent=displayName(s);
  el("r-date").textContent=s.tripLabel||dateShort();
  const h=hearts(); el("r-hearts").textContent="♥".repeat(h)+"♡".repeat(5-h);
  el("r-shape").textContent=shapeOf(s.weight)[0]+(smoothRanch()&&typeof heightCm==="function"?" · "+heightText(heightCm(s.m,s.stage)):"");
  el("r-coins").textContent=PLAYER.bits+" bits";
  el("r-lv").textContent=`${s.stage} · Lv ${s.level} · Grade ${s.grade}`;
  el("r-form").textContent=conditionShort();
  el("r-stats").innerHTML=STATS.map((st,i)=>{const fam=FAMILY[m.family].base[i], v=shownStat(i);
    return `<div class="rs" id="rs${i}"><span>${st} <small class="gr r${rankOf(fam)}">${rankOf(fam)}</small></span><span class="bg"><i style="width:${Math.min(100,v/2)}%"></i></span><span>${v}${s.tp[i]?` <small style="opacity:.6">(+${s.tp[i]})</small>`:""}</span></div>`;}).join("");
  sayBox(s.say,s.sayWho);
  const n=el("r-nums"); n.style.display=s.showNums?"block":"none";
  n.textContent=`Fatigue ${s.fatigue}, stress ${s.stress}, Strain ${s.fatigue+2*s.stress}. Spoil ${s.spoil}, Fear ${s.fear}, loyalty ${loyalty()}. Weight ${s.weight}. Weeks lived ${s.used}. Earned points ${tpTotal()}${s.stage==="Bit"?` of ${evoTotal()} for Byte`:""}.`;
  el("r-learned").textContent=s.learned.length?"Stat skills: "+s.learned.join(", "):"";
  el("r-menu").querySelectorAll(".rb").forEach(b=>{ b.disabled=s.busy||s.dead||(!!s.away&&b.dataset.m!=="Out")||(b.dataset.m==="Out"&&!s.away&&typeof outLocked==="function"&&outLocked()); b.title=b.disabled&&b.dataset.m==="Out"?"Opens after the first month":""; b.classList.toggle("sg",b.dataset.m==="Out"&&typeof signups==="function"&&signups().some(x=>x.w===PLAYER.week)); });
  if(!el("r-panel").innerHTML) weekCard();
  if(typeof checkTips==="function") checkTips();
}
function shownStat(i){ const s=RS; let v=s.m.stats[i]+s.tp[i]; if(s.stage!=="Bit"&&s.mark===i) v=Math.round(v*1.05); return v; }
function popStat(i,txt,neg){ const r=el("rs"+i); if(!r) return; const p=document.createElement("span"); p.className="pop"+(neg?" neg":""); p.textContent=txt; r.appendChild(p); setTimeout(()=>p.remove(),1500); }
/* the speech box: Josie by default, or one of the other people (npcs.js) when who is given */
function sayBox(t,who){ const b=el("r-say"), N=who&&typeof NPC!=="undefined"&&NPC[who];
  b.innerHTML=`<span class="who"${N?` style="background:${N.tag}"`:""}>${N?N.name:"Josie"}</span>${t||""}`;
  if(N){ if(typeof npcFace==="function") npcFace(b,who,t); } else if(typeof talaFace==="function") talaFace(b,t); }
function say(t,who){ RS.say=t; RS.sayWho=who||null; sayBox(t,who); }
/* small ranch sounds for the drills, trips and care: a pop for hearts, a twinkle for sparkles, a thud for dust, a ding for a bright idea,
   and a stinger for each drill result. Each kind waits 120 ms before it can sound again, so a burst of particles is one sound. */
const RSFX_T={};
/* a burst of noise through a filter that sweeps from f0 to f1: splashes, whooshes, page flips */
function nsw(d,t,dur,v,type,f0,f1,q=1){ const s=nsrc(t,dur+0.02),fl=MC.createBiquadFilter(),g=MC.createGain(); fl.type=type; fl.Q.value=q;
  fl.frequency.setValueAtTime(f0,t); fl.frequency.exponentialRampToValueAtTime(f1,t+dur); g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(v,t+Math.min(0.02,dur*0.2)); g.gain.exponentialRampToValueAtTime(0.001,t+dur);
  s.connect(fl); fl.connect(g); g.connect(d); }
function rsfx(kind){ try{ if(typeof sfxBus!=="function"||typeof sTone!=="function") return; const d=sfxBus(); if(!d) return; MC=AC; const now=AC.currentTime;
  if(RSFX_T[kind]&&now-RSFX_T[kind]<0.12) return; RSFX_T[kind]=now; const t=now+0.01;
  const S={heart:()=>[1047,1319].forEach((f,k)=>sTone(d,t+k*0.07,"sine",f,f,0.14,0.05)),
    sparkle:()=>[2093,2637,3136].forEach((f,k)=>sTone(d,t+k*0.05,"triangle",f,f,0.12,0.03)),
    star:()=>sTone(d,t,"triangle",1760,1760,0.3,0.05), bulb:()=>{ sTone(d,t,"sine",1568,1568,0.4,0.07); sTone(d,t+0.08,"sine",2349,2349,0.5,0.05); },
    dust:()=>dNoise(d,t,0.14,0.12,"lowpass",500), q:()=>sTone(d,t,"sine",500,900,0.14,0.05), sweat:()=>sTone(d,t,"sine",1400,700,0.08,0.04),
    drip:()=>sTone(d,t,"sine",1600,600,0.1,0.05), crumb:()=>dNoise(d,t,0.05,0.1,"bandpass",3000,2), smoke:()=>dNoise(d,t,0.3,0.12,"lowpass",700),
    hop:()=>sTone(d,t,"sine",300,700,0.12,0.06),
    // drill sounds: footsteps, water, balls, the machine, stone, wood, books, the waterfall
    step:()=>{ dNoise(d,t,0.07,0.1,"lowpass",rnd(500,800)); sTone(d,t,"sine",120,70,0.06,0.04); },
    stroke:()=>{ nsw(d,t,0.22,0.13,"bandpass",rnd(1500,2200),600,1.2); sTone(d,t+0.02,"sine",rnd(500,700),250,0.07,0.025); },
    stroke2:()=>{ nsw(d,t,0.2,0.12,"bandpass",rnd(1300,2000),550,1.2); sTone(d,t+0.02,"sine",rnd(450,650),230,0.07,0.025); },
    splash:()=>{ nsw(d,t,0.5,0.2,"lowpass",3500,500); nsw(d,t,0.3,0.1,"bandpass",2500,900,1); sTone(d,t,"sine",300,90,0.15,0.06); },
    launch:()=>{ dKick(d,t,0.18); nsw(d,t,0.12,0.08,"bandpass",800,2400,1); },
    whiz:()=>smp("whoosh",0.35,0,1.4), duck:()=>smp("whoosh",0.35,0,1.6), throw:()=>smp("whoosh",0.5,0,1.2), leap:()=>smp("whoosh",0.45,0,1), creak:()=>smp("whoosh",0.3,0,0.7),
    hit:()=>smp("hitM",0.6), hitH:()=>smp("hitH",0.7), catch:()=>smp("hitL",0.6),
    thud:()=>{ smp("hitH",0.8,0,0.6); dKick(d,t,0.2); },
    rumble:()=>dNoise(d,t,0.35,0.08,"lowpass",180),
    rattle:()=>{ for(let i=0;i<6;i++) sTone(d,t+i*0.035,"square",rnd(300,500),null,0.02,0.03); },
    ember:()=>dNoise(d,t,0.05,0.07,"highpass",4000),
    zap:()=>{ sTone(d,t,"sawtooth",110,90,0.25,0.05); sTone(d,t,"square",3000,800,0.12,0.02); },
    puff:()=>nsw(d,t,0.6,0.05,"lowpass",900,300),
    crack:()=>{ dNoise(d,t,0.08,0.2,"bandpass",1800,1.5); dNoise(d,t+0.02,0.25,0.12,"lowpass",600); sTone(d,t,"square",900,200,0.05,0.04); },
    chip:()=>sTone(d,t,"triangle",rnd(2500,3500),1800,0.04,0.03),
    snap:()=>{ dNoise(d,t,0.04,0.2,"highpass",2500); sTone(d,t,"square",420,140,0.18,0.035); },
    wood:()=>{ dNoise(d,t,0.06,0.22,"bandpass",1100,2); dNoise(d,t+0.03,0.3,0.1,"lowpass",500); sTone(d,t,"sawtooth",260,90,0.12,0.04); },
    splinter:()=>sTone(d,t,"triangle",rnd(1200,1800),900,0.03,0.02),
    page:()=>nsw(d,t,0.09,0.07,"bandpass",3000,1800,1.5), flap:()=>dNoise(d,t,0.05,0.05,"bandpass",1200,1),
    thock:()=>{ sTone(d,t,"sine",260,180,0.06,0.05); dNoise(d,t,0.03,0.05,"lowpass",900); },
    rush:()=>nsw(d,t,0.9,0.09,"lowpass",600,2400),
    popper:()=>{ dNoise(d,t,0.06,0.18,"highpass",1800); sTone(d,t,"sine",900,300,0.05,0.04); },
    great:()=>{ [784,988,1175,1568].forEach((f,k)=>sTone(d,t+k*0.07,"triangle",f,f,0.25,0.07)); dNoise(d,t+0.28,0.4,0.06,"highpass",5000); },
    success:()=>[784,1047].forEach((f,k)=>sTone(d,t+k*0.1,"triangle",f,f,0.25,0.07)),
    fail:()=>{ sTone(d,t,"triangle",440,330,0.25,0.07); sTone(d,t+0.22,"triangle",330,220,0.4,0.07); },
    slack:()=>{ sTone(d,t,"sine",600,200,0.35,0.07); dKick(d,t+0.3,0.3); } };
  if(S[kind]) S[kind](); }catch(e){} }
function banner(t,col,quiet){ const b=el("r-banner"); if(t&&!quiet) rsfx({"Great!":"great",Success:"success",Fail:"fail","Slacked off":"slack"}[t]||"star"); b.textContent=t; b.style.color=col||"#fff"; b.classList.toggle("on",!!t); }
function panel(html){ el("r-panel").innerHTML=html; el("ranch").classList.toggle("menu-open",!!html); if(!html&&RS&&RS.id) weekCard(); }
/* With no menu open, the space under the stats shows what's coming up. */
function weekCard(){
  const s=RS, w=el("r-week"); if(!w) return;
  const nc=nextCupFor(s), rows=[["Next cup",nc?`${nc.c.name.replace(/ \([A-S]\)$/,"")}, ${nc.k?`in ${nc.k} week${nc.k>1?"s":""}`:"this week"}`:"None soon"],["Fight shape",fightCond(s).name],
    ["Age",ageText(s)],
    s.stage!=="Mega"?["Evolves at",`${evoTotal()} earned points · has ${tpTotal()}`]:null,
    ["Wild fights",`${typeof wildLeft==="function"?wildLeft(s):3} left this week`],
    s.away?["Out on a mission","Back when it's done"]:null].filter(Boolean);
  w.innerHTML=rows.map(r=>`<div><span>${r[0]}</span><b>${r[1]}</b></div>`).join("");
}

function menu(which){
  if(typeof VISIT_T!=="undefined") VISIT_T++;   // a panel still waiting on a walk to the shop or lab stays shut
  if(RS) RS.inTown=false;
  if(RS&&RS.visit&&typeof leaveVisit==="function") leaveVisit();
  const s=RS; if(s.busy) return;
  el("r-menu").querySelectorAll(".rb").forEach(b=>b.classList.toggle("on",b.dataset.m===which));
  if(!which){ panel(""); return; }
  s.lastMenu=which;
  if(which==="Train"){
    const heavy=hearts()>=2, noTrain=false, noHeavy=!heavy||s.fatigue>=90||s.fatigue+2*s.stress>=90;
    panel(DRILLS.map((d,i)=>`<button class="rb" data-d="${i}" ${noTrain?"disabled":""}>${d}<small>${STATS[i]}${typeof duelOn==="function"&&duelOn()?`: ${STAT_ROLE[i]}`:""}<span class="dbg-only">, rank ${rankOf(FAMILY[s.m.family].base[i])}</span></small></button>`).join("")+
      `<div style="flex-basis:100%;font-size:12px;opacity:.7">${s.injured?"It's hurt so drills give less until a rest week or medicine. ":s.sick?"It has a cold so drills give less until a rest week or medicine. ":""}${!heavy?"Heavy drills open at 2 hearts.":noHeavy?"It's too worn out for heavy drills.":"Heavy drills push one stat hard, raise a second and lower a third."}</div>`+
      HEAVY.map((h,k)=>`<button class="rb" data-d="${6+k}" ${noTrain||noHeavy?"disabled":""}>${h[0]}<small class="fx"><span>${STATS[h[1]]} ↑</span><span>${STATS[h[2]]} +</span><span>${STATS[h[3]]} −2</span></small></button>`).join(""));
    el("r-panel").querySelectorAll("[data-d]").forEach(b=>b.onclick=()=>runDrill(+b.dataset.d));
  }
  if(which==="Rest"){ panel(`<button class="rb" id="r-rest">Rest this week<small>Fatigue −${(has("Better hut")?65:55)+(has("Feather quilt")?5:0)}, stress −${has("Feather quilt")?30:25}. Uses the week.</small></button><div style="flex-basis:100%;font-size:12px;opacity:.7">${condition()}</div>`); el("r-rest").onclick=runRest; }
  if(which==="Feed"){
    const fed=fedToday(s), snacked=s.snackWeek===PLAYER.week;
    panel(`<div class="full sec">Today's meal${fed?"<small>Fed today</small>":"<small>1 a day</small>"}</div>`+MEALS.map((ml,i)=>`<button class="rb" data-ml="${i}" ${fed||PLAYER.bits<ml[1]?"disabled":""}>${ml[0]}${s.known[i]==="like"?" ♥":s.known[i]==="dis"?" ✕":""}<small>${ml[1]} bits · ${itemDesc(ml[0])}</small></button>`).join("")+
      `<div class="full sec">Snacks<small>${snacked?"Had one this week":"1 a week"}</small></div>`+
      Object.keys(SNACKS).map(n=>`<button class="rb" data-sn="${n}" ${snacked||!PLAYER.bag[n]?"disabled":""}>${n}<small>${PLAYER.bag[n]||0} in the bag · ${itemDesc(n)}</small></button>`).join(""));
    el("r-panel").querySelectorAll("[data-ml]").forEach(b=>b.onclick=()=>runMeal(+b.dataset.ml));
    el("r-panel").querySelectorAll("[data-sn]").forEach(b=>b.onclick=()=>runSnack(b.dataset.sn));
  }
  if(which==="Care"){
    panel(`<button class="rb" id="r-skills">Skills<small>${s.equip.length} of 4 picked for battle</small></button><button class="rb" id="r-items">Items<small>${Object.values(PLAYER.bag).reduce((a,b)=>a+b,0)} in the bag</small></button><button class="rb" id="r-wear">Wear<small>${Object.values(s.worn||{}).filter(Boolean).length+(s.held?1:0)} on</small></button><button class="rb" id="r-pet">Pet<small>${s.petWeek===PLAYER.week?"Done this week":"Once a week"}</small></button><button class="rb" id="r-clean" ${s.mess?"":"disabled"}>Clean<small>${s.mess?"It's dirty":"It's clean"}</small></button><button class="rb" id="r-play">Play<small>${s.playWeek===PLAYER.week?"Done this week":"Once a week"}</small></button>`+
      (s.sick||s.injured?`<button class="rb" id="r-med">Medicine<small>${s.injured?"Heals the injury":"Cures the cold"}, 80 bits</small></button>`:"")+
      "");
    el("r-skills").onclick=()=>openInfo("skills"); el("r-items").onclick=openItems; el("r-wear").onclick=openWear;
    el("r-pet").onclick=()=>runCare("pet"); el("r-play").onclick=()=>runCare("play");
    if(s.mess) el("r-clean").onclick=()=>runCare("clean");
    if(el("r-med")) el("r-med").onclick=()=>{ if(PLAYER.bag.Medicine) PLAYER.bag.Medicine--; else if(PLAYER.bits<80){say("We can't afford medicine right now.");return;} else PLAYER.bits-=80; s.sick=0; s.injured=false; say("Medicine's in and it's well again."); drawUI(); menu("Care"); };
  }
  if(which==="Out"){
    if(s.away){ missionStatus(); return; }
    panel(`<button class="rb full feat" id="r-wild">Wild battle<small>${typeof wildLeft==="function"?wildLeft(s):3} left this week</small></button><button class="rb" id="r-mis">Missions<small>1 to 3 weeks away</small></button><button class="rb" id="r-cup">Tournaments<small>${typeof signedCupNow==="function"&&signedCupNow()?`Signed up for the ${signedCupNow().name.replace(/ \([A-SF]\)$/,"")}`:`Grade ${s.grade}`}</small></button><button class="rb" id="r-exp">Expeditions<small>League permits from Walt</small></button><button class="rb" id="r-lab">Fusion lab<small>Fusion and rebirth</small></button><button class="rb" id="r-town">Town<small>Shops, Town Hall and upgrades</small></button><button class="rb" id="r-ct">Contests<small>${typeof contestOf==="function"&&contestOf(PLAYER.week)?(typeof signups==="function"&&signups().some(x=>x.w===PLAYER.week&&!(typeof signedCupNow==="function"&&signedCupNow()===x))?"Signed up for this week's":"One is on this week"):"First week of each month"}</small></button><button class="rb" id="r-goals">Goals<small>The loan, grades and what's next</small></button>${(PLAYER.hall||[]).length?`<button class="rb" id="r-hall">Hall of Fame<small>${PLAYER.hall.length} retired</small></button>`:""}<button class="rb" id="r-dex">Bestiary<small>Every Snabit kind you've seen</small></button><button class="rb" id="r-frz">Freezer<small>${PLAYER.roster.length-1} frozen</small></button><button class="rb" id="r-ghost">Friends<small>Battles, ghost codes and trades</small></button><button class="rb" id="r-prac">Practice fight<small>Won't shape its habits</small></button><button class="rb" id="r-trip">Skill trip<small>4 weeks in a region</small></button><button class="rb full" id="r-team">Team battle<small>6 on 6 · ${typeof teamReady==="function"?Math.min(6,teamReady().length):0} of 6 ready</small></button>`);
    { const P=el("r-panel"); ["r-wild","r-mis","r-trip","r-exp","r-cup","r-ct","r-town","r-lab","r-frz","r-goals","r-hall","r-dex","r-ghost","r-prac","r-team"].forEach(id=>{ const b=el(id); if(b) P.appendChild(b); }); }   // going out, then town, then records, then friends
    // anything that can't go ahead says why on the button itself, since the speech box is hidden behind this panel on a phone
    const ill=null;   // a cold or a hurt never locks anything, it only weakens drills and fights
    const block=(id,why)=>{ const bt=el(id); if(!why||!bt) return; bt.disabled=true; bt.classList.add("blocked"); const sm=bt.querySelector("small"); if(sm) sm.textContent=why; };
    if(typeof signups==="function"){ const now=signups().filter(x=>x.w===PLAYER.week), cup=signedCupNow(); if(cup) el("r-cup").classList.add("sgnow"); if(now.some(x=>x!==cup)) el("r-ct").classList.add("sgnow"); }
    block("r-wild",typeof wildBlock==="function"?wildBlock(s):null); block("r-mis",ill); block("r-cup",ill); block("r-ct",ill); block("r-trip",ill||(tripsLocked()?"Opens at 1 heart.":null)); block("r-exp",tripsLocked()?"Opens at 1 heart.":null);
    el("r-wild").onclick=startWild; el("r-exp").onclick=()=>{ if(tripsLocked()){ say("Expeditions open at 1 heart."); return; } openExpeditions(); }; el("r-mis").onclick=openBoard; el("r-cup").onclick=openCups; el("r-lab").onclick=()=>openLab(); el("r-frz").onclick=openFreezer; el("r-trip").onclick=()=>{ if(tripsLocked()){ say("Skill trips open at 1 heart."); return; } openTrips(); }; el("r-town").onclick=openTown; el("r-goals").onclick=openGoals; el("r-ct").onclick=openContests; if(el("r-hall")) el("r-hall").onclick=openHall_; el("r-dex").onclick=()=>openDex(); el("r-ghost").onclick=()=>openRooms(); el("r-team").onclick=openTeam;
    el("r-prac").onclick=()=>{ const o=gradedOpponent(s.grade,Math.max(1,s.level+Math.floor(rnd(-1,2))),Math.random); arenaFight({s,foe:o,mode:"control",title:"Practice",learn:true,onEnd:r=>{ if(r.learned.length) say(r.learned.join(" ")); saveGame(); }}); };
  }
}

/* ---------- a scene runs as the one owner of the monster ---------- */
async function scene(fn,keepRoom){
  const s=RS; if(s.busy||s.dead) return;
  if(s.room&&!keepRoom) leaveBarn();
  s.busy=true; s.cur=++RACT; s.skip=s.noScenes; s.behind=false; s.hidden=false; s.upside=false; s.rub=null;
  panel(""); el("r-menu").querySelectorAll(".rb").forEach(b=>b.classList.remove("on")); drawUI(); el("r-skip").style.display="block";
  try{ await fn(); }catch(e){ if(e!==RSTOP) console.error(e); }
  if(s.zx){ s.x+=s.zx; s.zx=0; }
  const dk=el("r-dusk"); if(dk){ dk.style.transition="none"; dk.style.backgroundColor="transparent"; } s.dayHour=null; if(s.training) backHome();
  if(s.visit){ s.props=s.propsHome||s.props; s.propsHome=null; s.visit=null; } s.trip=false; s.night=0; s.dusk=0; s.guide=null;
  s.busy=false; s.skip=false; s.bg=null; s.tripLabel=null; s.props=s.props.filter(p=>p.k==="bowl"); el("r-skip").style.display="none"; s.pose=moodPose(); s.jy=0; s.bx=0; s.upside=false; s.ghosts=false;
  drawUI(); if(s.lastMenu&&!s.dead) menu(s.lastMenu); saveGame();
  if(s.pendingEv&&RS===s&&typeof showWeekEvent==="function"){ const ev=s.pendingEv; s.pendingEv=null; setTimeout(()=>{ if(RS===s&&!s.busy) showWeekEvent(ev); },1600); }   // a visitor or a letter, once the week's news has been read
}
function walkTo(x,speed=45,pose="walk",id=RS.cur){
  return new Promise((res,rej)=>{ const s=RS; s.pose=pose; s.dir=x<s.x?-1:1;
    const step=()=>{ if(id!==RACT) return rej(RSTOP); const d=x-s.x, v=speed*rk()/60;
      if(Math.abs(d)<=v){s.x=x;return res();} s.x+=Math.sign(d)*v;
      if(pose==="run"&&Math.random()<0.25) spark(s.x-s.dir*8,GROUND-1,"dust",1,true);
      if(pose==="run"&&s.training){ s.strideL=(s.strideL||0)+v; if(s.strideL>12){ s.strideL=0; rsfx("step"); } }   // footsteps on a running drill
      setTimeout(step,16);}; step(); });
}
function hop(h,ms,id=RS.cur){
  if(h>=8) rsfx("hop");
  return new Promise((res,rej)=>{ const t0=performance.now(), k=rk();
    const f=()=>{ if(id!==RACT){RS.jy=0;return rej(RSTOP);} const p=Math.min(1,(performance.now()-t0)*k/ms); RS.jy=Math.sin(p*Math.PI)*h; if(p<1) requestAnimationFrame(f); else {RS.jy=0;res();} }; f(); });
}
async function until(cond,max=5000,id=RS.cur){ const t0=performance.now(); while(!cond()&&performance.now()-t0<max){ await rwait(16,id); } }
function prop(o){ RS.props.push(o); return o; }
/* Meditate at the lotus pond. It sits on the stone with its eyes shut while a glow of focus grows round it, and the pond tries
   to break it: a dragonfly buzzes its face, a koi leaps and splashes, a gust blows petals through. A focused Snabit lets the
   dragonfly land on its head and keeps going. On a great it lifts the pebbles round the pond with its mind and floats up as
   the lotuses open. On a success two pebbles wobble up and drop. On a fail it opens its eyes for the dragonfly, then dozes
   off until a frog hops onto its head. */
async function pondMeditate(r){
  const s=RS, cy=()=>(headY()+GROUND)/2, made=[], add=o=>{ made.push(prop(o)); return o; };
  try{
    s.x=196; s.jy=5; s.pose="zen"; s.koiPull=0;
    const au=add({k:"aura",x:s.x,y:cy(),r:12,a:0,col:[160,150,255]});
    const glow=async(to,ms)=>{ const a0=au.a, r0=au.r, n=Math.max(1,Math.round(ms/30)); for(let i=1;i<=n;i++){ const k=i/n; au.a=a0+(to-a0)*k; au.r=r0+(16+to*34-r0)*k; au.y=cy(); if(au.a>0.15&&i%5===0) spark(s.x+rnd(-au.r*0.6,au.r*0.6),cy()+rnd(-6,10),"sparkle"); await rwait(30);} };   // motes rise off the glow
    const ripple=async()=>{ const ring=add({k:"ring",x:s.x,y:GROUND-1,r:4}); for(let j=0;j<22;j++){ ring.r+=1.5; await rwait(30);} unprop(ring); };
    await rwait(350);
    for(let k=0;k<2;k++){ s.koiPull=(k+1)/3; await Promise.all([ripple(),glow(0.2+k*0.15,660)]); }
    // the dragonfly comes in and buzzes round its face
    const df=add({k:"dfly",x:-12,y:GROUND-74,rot:0}), hx=s.x+2, hy=headY()-3;
    for(let f=0;f<=46;f++){ const k=f/46; df.x=-12+(hx+34+12)*k; df.y=GROUND-74+(hy-GROUND+74)*k+Math.sin(k*10)*9; df.rot=Math.sin(k*10)*0.2; await rwait(24); }
    for(let f=0;f<26;f++){ df.x=hx+20+Math.sin(f/2.8)*13; df.y=hy-4+Math.cos(f/2)*6; df.rot=Math.cos(f/2.8)*0.3; await rwait(26); }
    if(r==="fail"){                                                              // it opens its eyes to watch, and the glow is gone
      s.pose="idle"; spark(s.x,headY()-8,"q"); await glow(0,300);
      for(let f=0;f<=30;f++){ df.x=hx+20+f*7; df.y=hy-4-f*2.4+Math.sin(f/2)*5; await rwait(22); } unprop(df);
      await rwait(300); s.pose="zen"; await rwait(500); s.pose="sleep"; for(let k=0;k<3;k++){ spark(s.x+6,headY(),"z"); await rwait(420); }
      const fr=add({k:"frog",x:s.x+44,y:GROUND+6}); await rwait(400); const fx=s.x, fy=headY()+2;
      for(let f=0;f<=24;f++){ const k=f/24; fr.x=s.x+44+(fx-s.x-44)*k; fr.y=GROUND+6+(fy-GROUND-6)*k-Math.sin(k*Math.PI)*26; await rwait(22); }
      fr.on=true; await rwait(500); s.pose="hurt"; spark(s.x,headY()-8,"q"); await rwait(700);
      for(let f=0;f<=20;f++){ const k=f/20; fr.x=fx-k*60; fr.y=fy+(GROUND+8-fy)*k-Math.sin(k*Math.PI)*20; await rwait(22); } s.pose="dizzy"; await rwait(700); return;
    }
    // it doesn't flinch, so the dragonfly lands on its head
    { const x0=df.x, y0=df.y; for(let f=0;f<=18;f++){ const k=f/18; df.x=x0+(hx-x0)*k; df.y=y0+(hy-y0)*k-Math.sin(k*Math.PI)*8; df.rot=0; await rwait(26); } df.landed=true; }
    await glow(0.45,500);
    // a koi leaps right past it and splashes
    { const koi=add({k:"koi",x:150,y:GROUND+4,dir:1}); const drops=()=>{ for(let i=0;i<7;i++) add({k:"drop",x:koi.x,y:GROUND,vx:rnd(-1.2,1.2),vy:-rnd(1.2,2.6)}); };
      drops(); for(let f=0;f<=30;f++){ const k=f/30; koi.x=150+k*34; koi.y=GROUND+4-Math.sin(k*Math.PI)*46; koi.rot=-Math.cos(k*Math.PI)*1.1;
        for(const d of made) if(d.k==="drop"){ d.x+=d.vx; d.y+=d.vy; d.vy+=0.18; if(d.y>GROUND+4) d.a=0; } await rwait(24); }
      drops(); unprop(koi); for(let f=0;f<14;f++){ for(const d of made) if(d.k==="drop"){ d.x+=d.vx; d.y+=d.vy; d.vy+=0.18; if(d.y>GROUND+4) d.a=0; } await rwait(24); }
      ripple(); await glow(0.6,360); }
    // a gust blows petals through
    { const ps=[]; for(let i=0;i<14;i++) ps.push(add({k:"petal",x:-rnd(0,90),y:GROUND-rnd(10,90),vx:rnd(3,4.6),vy:rnd(-0.3,0.4),rot:rnd(0,6)}));
      for(let f=0;f<44;f++){ for(const q of ps){ q.x+=q.vx; q.y+=q.vy+Math.sin(f/4+q.rot)*0.4; } if(r!=="great"&&f===18){ df.landed=false; } if(!df.landed){ df.x+=4; df.y-=1.6; } await rwait(24); }
      ps.forEach(unprop); if(!df.landed) unprop(df); }
    if(r==="great"){                                                              // the pebbles lift with its mind and circle it
      await glow(0.95,400);
      const pb=[[150,2],[166,9],[214,8],[230,1],[180,10],[200,11]].map(([x,dy],i)=>add({k:"pebble",x,y:GROUND+dy,glow:true,rot:i,col:i%2?"#a49f96":"#8f8a83"}));
      const home=pb.map(p=>[p.x,p.y]);
      for(let f=0;f<=24;f++){ const k=f/24; pb.forEach((p,i)=>{ const a=i/pb.length*6.283; p.x=home[i][0]+(s.x+Math.cos(a)*30-home[i][0])*k; p.y=home[i][1]+(cy()+Math.sin(a)*12-home[i][1])*k; }); await rwait(26); }
      s.lotus=true;
      for(let f=0;f<60;f++){ s.jy=5+Math.min(10,f/3); pb.forEach((p,i)=>{ const a=i/pb.length*6.283+f/9; p.x=s.x+Math.cos(a)*30; p.y=cy()+Math.sin(a)*12; p.rot+=0.1; });
        au.y=cy(); if(f%6===0) spark(s.x+rnd(-16,16),headY()+rnd(0,22),"sparkle"); await rwait(28); }
      for(let f=0;f<=16;f++){ const k=f/16; pb.forEach((p,i)=>{ p.x+=(home[i][0]-p.x)*k*0.5; p.y+=(home[i][1]-p.y)*k*0.5; }); s.jy=5+10*(1-k); await rwait(26); }
      pb.forEach(unprop); await greatBurst(false); s.jy=5; return;
    }
    // a success: two pebbles wobble up and fall back with a plop
    { const pb=[add({k:"pebble",x:172,y:GROUND+9,glow:true}),add({k:"pebble",x:220,y:GROUND+7,glow:true})], y0=pb.map(p=>p.y);
      for(let f=0;f<36;f++){ pb.forEach((p,i)=>{ p.y=y0[i]-Math.min(14,f*0.8)+Math.sin(f/1.5+i)*1.6; }); await rwait(26); }
      for(let f=0;f<=8;f++){ pb.forEach((p,i)=>{ p.y+=(y0[i]-p.y)*0.5; }); await rwait(24); } ripple(); await glow(0.5,300);
      s.pose="happy"; await rwait(700); }
  } finally { made.forEach(unprop); s.koiPull=0; }
}
/* Puzzle box in the study room: it slides the tiles on a wooden puzzle cube while the shapes it's after light up in a thought bubble.
   A great opens it in one go with a lightbulb, confetti and a wind-up toy hopping out. A success takes one wrong try first.
   A fail has the lid snap shut on its face, the box pops off, and it's left frustrated with a scribble over its head. */
async function studyPuzzle(r){
  const s=RS, made=[], add=o=>{ made.push(prop(o)); return o; }, W=ms=>rwait(ms);
  try{
    s.x=96; s.dir=1; s.jy=0; s.pose="sit";
    const box=placed("pbox",{k:"pbox",x:s.x+28+(s.stage==="Bit"?0:14)+(s.stage==="Mega"?12:0),y:GROUND,tiles:[0,1,2,3,0,1,2,3,0],lid:0,gr:0,sh:0}); made.push(box);
    const bub=add({k:"bubble",x:s.x-16,y:headY()-14,lit:[0,0,0],a:0});
    for(let f=0;f<=10;f++){ bub.a=f/10; await W(30); }
    const slide=async(good,fast)=>{ s.pose="lean"; const i=Math.floor(Math.random()*9);
      for(let f=0;f<6;f++){ box.gr+=0.35; await W(fast?18:30); }
      box.tiles[i]=(box.tiles[i]+1)%4; spark(box.x+rnd(-6,6),GROUND-12,"dust"); if(typeof sfx==="function") try{ sfx("tick"); }catch(e){}
      s.pose="sit"; await W(fast?140:300); };
    const buzz=async()=>{ for(let f=0;f<10;f++){ box.sh=(f%2?-1:1)*1.6; await W(30); } box.sh=0; spark(s.x,headY()-8,"q"); s.pose="sad"; await W(650); s.pose="sit"; await W(200); };
    const light=async k=>{ bub.lit[k]=1; spark(bub.x-8+k*8,bub.y,"sparkle"); await W(120); };
    if(r==="great"){
      for(let k=0;k<3;k++){ await slide(true,true); await light(k); }
      spark(s.x,headY()-12,"bulb"); s.pose="happy"; await W(450);
    } else {
      for(let t=0;t<(r==="fail"?2:1);t++){ await slide(false); await slide(false); await buzz(); }   // a success gets it on the second try
      if(r==="fail"){                                                          // it leans right in, the lid snaps shut on its face
        s.pose="lean"; for(let f=0;f<8;f++){ box.lid=f/8*0.6; await W(30); }
        await W(250); box.lid=0; box.sh=2; spark(box.x,GROUND-22,"smoke",3); box.onHead=true; s.pose="hurt"; bub.a=0;
        for(let f=0;f<44;f++){ box.x=s.x+Math.sin(f/2)*1.5; box.y=headY()+18; s.x=96+Math.sin(f/3)*3; await W(28); }
        box.onHead=false; box.vy=-3; for(let f=0;f<26;f++){ box.x+=1.6; box.y+=box.vy; box.vy+=0.35; if(box.y>GROUND){ box.y=GROUND; box.vy=0; } await W(26); }
        s.x=96; s.pose="hurt"; const sp=add({k:"spiral",x:s.x,y:headY()-10,rot:0});   // frustrated, with a black scribble over its head
        for(let f=0;f<56;f++){ sp.rot+=0.22; sp.x=s.x; sp.y=headY()-10; if(f%14===0) box.sh=1.2; else box.sh*=0.6; await W(28); }
        return;
      }
      for(let k=0;k<3;k++){ await slide(true); await light(k); }
    }
    // the last tile clicks and the lid springs open
    for(let f=0;f<=14;f++){ const k=f/14; box.lid=Math.min(1.25,k*1.4-Math.sin(k*Math.PI)*0.1); await W(22); }
    for(let f=0;f<=6;f++){ box.lid=1.25-0.15*f/6; await W(22); }
    spark(box.x,GROUND-24,r==="great"?"sparkle":"dust",r==="great"?8:4); s.pose="happy";
    if(r==="great"){
      const cols=["#e2483f","#3b6fb8","#f2c14e","#4caf6a","#c08cff"], cf=[];
      for(let i=0;i<22;i++) cf.push(add({k:"conf",x:box.x,y:GROUND-22,vx:rnd(-2.2,2.2),vy:-rnd(2.2,4.4),rot:rnd(0,6),col:cols[i%5]}));
      const toy=add({k:"toy",x:box.x,y:GROUND-20,kr:0,vy:-3.2});
      for(let f=0;f<70;f++){
        for(const q of cf){ q.x+=q.vx; q.y+=q.vy; q.vy=Math.min(q.vy+0.12,1.2); q.vx*=0.97; q.rot+=0.25; if(q.y>GROUND+6) q.y=GROUND+6; }
        if(toy.vy!=null){ toy.y+=toy.vy; toy.vy+=0.3; toy.x+=0.9; if(toy.y>=GROUND){ toy.y=GROUND; toy.vy=null; } }
        else { toy.x+=0.7; toy.y=GROUND-Math.abs(Math.sin(f/3))*3; }
        toy.kr+=0.3; if(f===20||f===44) hop(10,320); await W(28); }
      s.pose="happy"; await W(400);
    } else { await hop(8,320); await W(600); }
  } finally { made.forEach(unprop); s.pose="idle"; }
}
function unprop(o){ RS.props=RS.props.filter(p=>p!==o); }
/* the end of every great drill: a burst of gold stars at the Snabit, confetti falling across the screen, two happy hops */
async function greatBurst(hops=true){   // hops off when it's sitting on a stone or swimming
  const s=RS, cols=["#e2483f","#3b6fb8","#f2c14e","#4caf6a","#c08cff"], cf=[];
  s.shake=Math.max(s.shake||0,6); s.pose="happy"; rsfx("popper"); spark(s.x,headY()-6,"star",10); spark(s.x,headY()-6,"sparkle",10);
  if(smoothRanch()) for(let i=0;i<30;i++) cf.push(prop({k:"conf",x:s.x+rnd(-130,130),y:GROUND-150-rnd(0,40),cvx:rnd(-0.5,0.5),cvy:rnd(1.2,2.2),rot:rnd(0,6),col:cols[i%5]}));
  try{ for(let f=0;f<56;f++){ for(const q of cf){ q.x+=q.cvx+Math.sin(f/5+q.rot)*0.4; q.y=Math.min(GROUND+4,q.y+q.cvy); q.rot+=0.2; }
      if(hops&&(f===4||f===26)) hop(14,360).catch(()=>{}); if(f===14) spark(s.x,headY()-4,"heart",2); await rwait(26); } }
  finally{ cf.forEach(unprop); }
}
function spark(x,y,kind,n=1,quiet){ if(!quiet) rsfx(kind); for(let i=0;i<n;i++){ const p={x,y,kind,life:0,max:40,vx:rnd(-.4,.4),vy:-rnd(.3,.8),g:0};
  if(kind==="dust"){p.vy=-rnd(.1,.4);p.vx=rnd(-.6,.6);p.max=24;}
  if(kind==="star"){p.vx=rnd(-1,1);p.vy=-rnd(.6,1.4);p.g=0.04;p.max=50;}
  if(kind==="crumb"){p.vx=rnd(-.6,.6);p.vy=-rnd(.2,.8);p.g=.08;p.max=30;}
  if(kind==="sweat"){p.vx=rnd(-.8,.8);p.vy=-rnd(.5,1);p.g=.06;p.max=30;}
  if(kind==="wave"){p.vx=0;p.vy=0;p.max=34;}
  if(kind==="streak"){p.vy=0;p.max=18;}
  if(kind==="ember"){p.vx=rnd(-2.2,2.2);p.vy=-rnd(1,2.6);p.g=0.12;p.max=34;}
  if(kind==="puff"){p.vx=rnd(-.25,.25);p.vy=-rnd(.25,.45);p.max=110;}
  if(kind==="splinter"||kind==="chip"){p.vx=rnd(-1.8,1.8);p.vy=-rnd(1,2.4);p.g=0.13;p.max=40;}
  if(kind==="sparkle"){p.vx=rnd(-.6,.6);p.vy=rnd(-.6,.6);p.max=30;}
  RS.parts.push(p);} }
/* The ranch keeps its own day: each week starts in the morning and stays bright while you plan it, and night only
   falls at the end of a training or rest week (dayFade). dayHour is the hour the yard is drawn at while that plays. */
const ranchHour=()=>RS&&RS.dayHour!=null?RS.dayHour:10;
/* Where each drill happens: the six everyday drills each have a place near the ranch, and the heavy ones go further out.
   Picking a drill fades to black and opens on its place; the week then ends there with nightfall, and morning comes up at home. */
const DRILL_PLACE=["pool","trail","cage","study","pond","court"], HEAVY_PLACE=["road","quarry","gate","library","shrine","course"];
const PLACE_NAME={pool:"the pool",trail:"the rocky trail",cage:"the batting cage",study:"the study room",pond:"the lotus pond",court:"the court",
  road:"the long road",quarry:"the quarry",gate:"the old fortress",library:"the library",shrine:"the waterfall shrine",course:"the obstacle course"};
const PLACE_START={pool:60,trail:60,cage:140,study:110,pond:196,court:100,road:110,quarry:90,gate:150,library:110,shrine:130,course:20};
async function sceneFade(dark,ms=700){ const d=el("r-dusk"); if(!d) return; d.style.transition=`background-color ${Math.round(ms/rk())}ms ease`; d.style.backgroundColor=dark?"rgba(3,4,9,1)":"rgba(3,4,9,0)"; await rwait(ms); }
/* what a drill's place already has set out when the scene fades in, so the boulder, rock, books or hurdles are waiting there
   and never pop in after the fade. The scene picks them up with placed(). */
const DRILL_PROPS={
  trail:s=>[{k:"boulder",x:80+16+s.P.scale*4,y:GROUND,r:11,rot:0}],
  study:s=>[{k:"pbox",x:124+(s.stage==="Bit"?0:14)+(s.stage==="Mega"?12:0),y:GROUND,tiles:[0,1,2,3,0,1,2,3,0],lid:0,gr:0,sh:0}],
  quarry:()=>[{k:"rock",x:150,y:GROUND,r:16}],
  gate:()=>[fortLog()],
  library:()=>[{k:"books",x:150,y:GROUND,n:1}],
  course:()=>[{k:"rope"},...[70,120,210].map(x=>({k:"hurdle",x,y:GROUND}))],
};
/* Fortress: the log hangs so the bottom of its swing is at the monster's chest, and the monster stands just right of it */
const fortTall=()=>GROUND-headY(), fortLog=()=>({k:"log",x:0,y:0,t:-1.2,L:128-fortTall()*0.5}), fortX=()=>150+14+fortTall()*0.42;
const placed=(k,o)=>RS.props.find(p=>p.k===k&&!p.taken&&(p.taken=true))||prop(o);
async function goPlace(place,pre,x0){ const s=RS; await sceneFade(true); s.propsHome=s.props; s.props=pre||[]; s.bg=place; s.training=true; s.x=x0||PLACE_START[place]||110; s.jy=0; s.pose="idle"; s.camJump=true;
  if(place==="pool"&&smoothRanch()){ s.x=226; s.jy=30; s.dir=-1; }   // the swim starts standing on the diving board
  await rwait(300); await sceneFade(false); }
function backHome(){ const s=RS; s.mShake=0; s.mBroke=false; s.bg=null; s.training=false; s.waterY=null; s.lotus=false; s.koiPull=0; s.jy=0; s.x=150; s.upside=false; s.parted=false; s.props=s.propsHome||s.props.filter(p=>p.k==="bowl"); s.propsHome=null; s.camJump=true; }
/* Meals follow the phone's calendar: one a day, and every day it goes without one makes it hungrier. */
const dayKey=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
const daysBetween=(a,b)=>Math.round((new Date(b+"T12:00")-new Date(a+"T12:00"))/864e5);
const fedToday=(s=RS)=>s.mealDay===dayKey();
function hungerCheck(){ const s=RS, today=dayKey(); if(!s||s.hungerDay===today) return null;
  if(!s.mealDay){ s.mealDay=dayKey(new Date(Date.now()-864e5)); s.hungerDay=today; return null; }
  const missed=Math.min(4,daysBetween(s.mealDay,today)-1); s.hungerDay=today; if(missed<=0) return null;
  s.stress+=5*missed; s.weight-=3*missed; s.spoil-=missed; clampAll();
  return missed===1?"It went a whole day without a meal yesterday and it's cranky about it.":`It went ${missed} days without a meal. It's hungry and thinner.`; }
async function dayFade(kind,atBlack){
  const s=RS, d=el("r-dusk"); if(!d) return;
  const to=async(col,ms,hold=0)=>{ d.style.transition=`background-color ${Math.round(ms/rk())}ms ease`; d.style.backgroundColor=col; await rwait(ms+hold); };
  // one fade to black, then the next morning comes up in one go (Gid: after training it's a fade to black, then the next day)
  await to("rgba(3,4,9,1)",kind==="sleep"?2200:1100,600);
  if(atBlack) await atBlack();
  s.lull=false;   // the lullaby fades out as the morning comes up
  s.dayHour=6; await to("rgba(3,4,9,0)",1400); s.dayHour=null;
}
/* the end of a long day away (a mission, a cup, a trip, a contest): it walks into the barn, curls up in bed, and the next day starts */
async function toBed(mood){
  const s=RS; if(!smoothRanch()){ await dayFade("sleep"); s.pose=mood||"happy"; return; }
  if(!s.room){ await walkTo(HUTX(),110); s.room="barn"; s.x=24; s.camJump=true; }
  await walkTo(202,60); s.pose="sleep"; s.lull=true; for(let k=0;k<4;k++){ spark(s.x+8,headY(),"z"); await rwait(550); }
  await dayFade("sleep",()=>{ s.room=null; s.x=150; s.camJump=true; s.pose=mood||"happy"; });   // it wakes up in the yard
}
const headY=()=>{ const h=RS.cam&&typeof chibiHeadY==="function"?chibiHeadY(RS):null; return h!=null?h:GROUND-(RS.P.base-RS.P.topY+1)*RS.P.scale-RS.jy; };

/* ---------- drills ---------- */
/* MR2: a monster that likes the drill is keener and more likely to have a great week, one that dislikes it is more likely to slack off */
function rollDrill(i){
  const s=RS, h=hearts(), tz=i==null?null:taste("drill",i<6?i:HEAVY[i-6][1]);
  if(spoiled()&&Math.random()<0.2+(s.slackBonus||0)) return "slack";
  if(tz==="dis"&&Math.random()<0.25) return "slack";
  const pl=typeof placeLv==="function"&&s.drillPlace?placeLv(s.drillPlace):0;
  const great=10+2*h+(tz==="like"?12:0)+(s.fatigue<20?5:0)+(s.weatherBonus?10:0)+(has("Training gear")?5:0)+4*pl, fail=Math.max(5,25-5*h)+(s.fatigue>50?15:0)-(s.stress<10&&s.fatigue<30?5:0);
  const r=Math.random()*100; return r<great?"great":r<great+fail?"fail":"success";
}
// heavy drills: [name, main stat, minor stat, dropped stat, mess]
const HEAVY=[["Marathon",0,5,1,"mud"],["Quarry",1,0,5,"dust"],["Fortress",2,1,3,"dust"],["Library",3,4,2,"ink"],["Shrine",4,2,0,null],["Obstacle course",5,3,4,"mud"]];
async function runDrill(i){
  RS.drillMus=true; RS.drillDone=false;   // the drill tune plays from the walk out to the result
  try{ await scene(async()=>{
    RS.drillPlace=i<6?DRILL_PLACE[i]:null;
    const s=RS, res=rollDrill(i), heavy=i>=6, H=heavy?HEAVY[i-6]:null, main=heavy?H[1]:i, name=heavy?H[0]:DRILLS[i];
    s.lastTrained=main; s.weekAct=STATS[main];
    const place=heavy?HEAVY_PLACE[i-6]:smoothRanch()?DRILL_PLACE[i]:null;
    say(place?`${name} at ${PLACE_NAME[place]}. Let's see how it does.`:`${name}. Let's see how it does.`);
    if(place) await goPlace(place,DRILL_PROPS[place]?DRILL_PROPS[place](s):[],place==="study"?96:place==="gate"?fortX():0);   // the puzzle box scene sits it at 96, the Fortress next to the log
    if(res==="slack") await SLACK(i); else await (heavy?HEAVY_FN[i-6]:SCENE_FN[i])(res);
    if(place){ s.props=[]; s.upside=false; s.parted=false; if(s.waterY==null) s.jy=0; } else { s.bg=null; s.x=150; s.props=s.props.filter(p=>p.k==="bowl"); s.upside=false; s.parted=false; s.jy=0; }
    const age=ageMult(s), vet=age<0.5, base=FAMILY[s.m.family].base;
    const rp=k=>RANK_PTS[rankOf(base[k])], mult=(res==="great"?2:res==="slack"?0.5:1)*(s.sick||s.injured?0.7:1)*(s.proudNext>0?1.1:s.proudNext<0?0.9:1)*(s.sulkWk===PLAYER.week?0.85:1);   // a cold or a hurt cuts drill gains by 30% and locks nothing. A Proud one does 10% better after praise and 10% worse after a scold, and a Gloomy one 15% worse the week after a cup loss
    const sulking=s.sulkWk===PLAYER.week; s.proudNext=0;
    const gains={};
    if(res==="fail") gains[main]=1;
    else { gains[main]=Math.max(vet?0:1,Math.round(rp(main)*(heavy?1.5:1)*mult*age*(1+0.15*(!heavy&&typeof placeLv==="function"?placeLv(DRILL_PLACE[i]):0))*((i===3||i===4)&&has("Bookshelf")?1.05:1))); if(heavy) gains[H[2]]=Math.max(vet?0:1,Math.round(rp(H[2])/2*mult*age)); }
    if(heavy) gains[H[3]]=(gains[H[3]]||0)-2;
    const shp=shapeOf(s.weight)[0], fm=shp==="Thin"?1.25:shp==="Chubby"?1.25:shp==="Heavy"?1.5:1, sm=shp==="Thin"?1.5:shp==="Slim"?1.25:shp==="Chubby"?0.75:shp==="Heavy"?0.5:1, hv=heavy?2:1;
    // one rest clears a month of 2 heavy drills and 1 light drill: heavy 20 fatigue and 10 stress, light 10 and 5, less on a great or a slack
    const baseF=heavy?(res==="great"?14:res==="slack"?8:20):(res==="great"?6:res==="slack"?4:10), baseS=heavy?(res==="great"?7:res==="slack"?4:10):(res==="great"?3:res==="slack"?2:5);
    s.fatigue+=Math.round(baseF*fm*tireMul(s)); s.stress+=Math.round(baseS*sm*(s.variant==="Pampered"?0.75:1)*calmK(s)); s.weight-=hv;
    const tz=taste("drill",heavy?H[1]:i), tFirst=tz?tasteFound(tz):false;   // a heavy drill counts as its stat's drill
    if(tz==="like"){ s.stress-=4; s.spoil+=2; spark(s.x,headY()-4,"heart",3); } if(tz==="dis"){ s.stress+=8; s.spoil-=2; spark(s.x,headY()-6,"q"); }
    const tLine=!tz?"":tz==="like"?(tFirst?`It loves ${name}. I'll remember that.`:`${name} is its favourite.`):(tFirst?`It really doesn't like ${name}. I'll remember that.`:`It grumbled through ${name} again.`);
    for(const k in gains) s.tp[k]=Math.max(0,s.tp[k]+gains[k]);
    const hurtP=s.fatigue>=90?0.3:s.fatigue>=70?0.15:0;
    const col={great:"#ffd23f",success:"#ffffff",fail:"#ff8a8a",slack:"#c9a6ff"}[res];
    s.drillDone=true; const sung=typeof musSting==="function"&&musSting(res);   // the result's sting takes over from the banner's own sound
    banner({great:"Great!",success:"Success",fail:"Fail",slack:"Slacked off"}[res],col,sung);
    const mess=heavy?H[4]:DRILL_MESS[i];
    if(mess&&res!=="slack"){ s.mess=Math.min(100,s.mess+35); s.messKind=mess; }
    if(heavy&&H[0]==="Shrine"&&res!=="slack") s.mess=0;
    drawUI(); for(const k in gains) popStat(+k,(gains[k]>0?"+":"")+gains[k],gains[k]<0);
    await rwait(900); banner("");
    for(const k in gains) for(const [nm,need] of STAT_SKILLS[k]) if(s.tp[k]>=need&&!s.learned.includes(nm)){ s.learned.push(nm); fixEquip(s); banner("Learned "+nm+"!","#7dff9a"); s.pose="happy"; spark(s.x,headY()-6,"sparkle",8); drawUI(); await rwait(1300); banner(""); s.pose="idle"; }
    if(Math.random()<hurtP){ s.injured=true; s.used+=2; s.pose="hurt"; spark(s.x,headY()-4,"star",4); say("It pushed too hard and got hurt."); await rwait(1200); s.pose="tired"; }
    await praiseOrScold(res);
    await dayFade("night",()=>{ if(place) backHome(); s.drillMus=false; });   // the morning tune comes in as the next day starts
    await endWeek(1, (sulking?"It's still sulking about the cup. ":"")+tLine+" "+(s.injured?"It pushed too hard and got hurt. That's 2 weeks off its prime and it needs a rest or medicine.":{great:"That was its best yet.",success:"Solid work.",fail:"It'll get it next time.",slack:"It wandered off halfway. It's getting a bit spoiled."}[res]));
  }); } finally { if(RS){ RS.drillMus=false; RS.drillDone=false; } }
}
/* How you react after a drill, the Monster Rancher 2 way: praise is for a great result, scolding is for when it ignored
   the drill, and after a fail you can console it or leave it. An ordinary success gets no prompt.
   Numbers follow MR2: praising a great builds affection and eases stress; holding back hurts it. Scolding a slacker builds
   respect and it slacks less; letting it go spoils it and it slacks more. Consoling a fail eases stress. */
const REACT={
  great:{q:"A great result. Praise it?",yes:["Praise","spoil",3,"fear",2,"stress",-5],no:["Say nothing","spoil",-7,"fear",3,"stress",3]},
  slack:{q:"It ignored the drill. Scold it?",yes:["Scold","fear",5,"spoil",-2,"stress",3],no:["Let it go","spoil",3,"fear",-2,"stress",0]},
  fail:{q:"It failed. Console it?",yes:["Console","spoil",3,"fear",0,"stress",-2],no:["Leave it","spoil",0,"fear",1,"stress",1]},
};
function praiseOrScold(res){
  const R=REACT[res]; if(!R) return Promise.resolve();
  return new Promise(done=>{
    panel(`<div class="full sec">${R.q}</div><button class="rb" id="r-pr">${R.yes[0]}</button><button class="rb" id="r-sc">${R.no[0]}</button>`);
    el("r-skip").style.display="none";
    const go=async yes=>{ panel(""); const s=RS; s.skip=s.noScenes; el("r-skip").style.display="block";
      const T=yes?R.yes:R.no, P=persOf(s); for(let k=1;k<T.length;k+=2) s[T[k]]+=T[k+1];
      if(P==="Proud"&&yes&&(res==="great"||res==="slack")) s.proudNext=res==="great"?1:-1;
      if(P==="Cheerful"&&yes&&res==="slack"){ s.stress-=3; s.spoil+=2; }   // it bounces back from a scolding
      if(res==="slack") s.slackBonus=Math.max(-0.1,(s.slackBonus||0)+(yes?-0.05:0.05));
      try{
        if(res==="great"&&yes&&P==="Proud"){ s.pose="proud"; spark(s.x,headY()-4,"sparkle",4); say("It puffs its chest out. It wants to do that again."); }
        else if(res==="great"&&yes){ s.pose="happy"; spark(s.x,headY()-4,"heart",3); await hop(10,300); say("It's beaming since it knows it did well."); }
        else if(res==="great"){ s.pose="sad"; say("It looks up at you, waiting for something."); }
        else if(res==="slack"&&yes&&P==="Cheerful"){ s.pose="sad"; await rwait(500); s.pose="happy"; await hop(8,300); say("It hangs its head for a second and then it's bouncing around again."); }
        else if(res==="slack"&&yes&&P==="Proud"){ s.pose="sad"; spark(s.x,headY()-6,"sweat",2); say("It turns its back on you. It didn't like that at all."); }
        else if(res==="slack"&&yes){ s.pose="sad"; spark(s.x,headY()-6,"sweat",2); say("It hangs its head. It'll think twice next time."); }
        else if(res==="slack"){ s.pose="happy"; say("It trots off, pleased with itself."); }
        else if(yes){ s.pose="happy"; spark(s.x,headY()-4,"heart",1); say("It perks up a little."); }
        else { s.pose="tired"; say("It sits with it for a while."); }
        await rwait(1100);
      }catch(e){}
      clampAll(); s.pose="idle"; done(); };
    el("r-pr").onclick=()=>go(true); el("r-sc").onclick=()=>go(false);
  });
}
async function SLACK(i){ const s=RS; s.pose="idle"; await rwait(700); spark(s.x,headY()-6,"q"); await rwait(500); await walkTo(36,30); s.pose="sleep"; for(let k=0;k<3;k++){ spark(s.x+6,headY(),"z"); await rwait(450);} }

const SCENE_FN=[
  async r=>{ // Laps
    const s=RS, laps=r==="great"?3:2;
    if(s.bg==="pool"){ const tall=GROUND-headY()-(s.jy||0), surf=GROUND-18, sink=tall*0.5-18, bw=tall*0.42;   // the water comes up to the middle of its body, just in front of the lane rope
      let v=2;
      /* a length of the pool: rings spread behind it as it swims, and the faster it goes the more it throws up
         at the front, with speed lines streaming off behind and a bigger splash when it turns at the wall */
      const swim=async tx=>{ const d=Math.sign(tx-s.x); s.dir=d; s.pose="walk"; let f=0;
        let beat=0;
        while(Math.abs(tx-s.x)>v){ s.x+=d*v; f++; s.jy=-sink+Math.sin(f/(v>3?2:4))*(v>3?1.2:0.8);
          beat+=20; if(beat>=Math.max(130,900/v)){ beat=0; rsfx(f%2?"stroke":"stroke2"); }   // a stroke every ~0.45 s at an easy pace, faster as it speeds up
          if(f%Math.max(2,Math.round(8/v))===0) spark(s.x-d*bw*0.7,surf,"wave");
          if(v>3){ spark(s.x+d*bw*0.5,surf-1,"drip"); if(f%2===0){ const q={x:s.x-d*(bw+rnd(0,10)),y:surf+rnd(-2,3),kind:"streak",life:0,max:16,vx:-d*v*0.6,vy:0,g:0}; RS.parts.push(q); } }
          else if(Math.random()<0.15) spark(s.x-d*10,surf-1,"drip");
          await rwait(20); }
        s.x=tx; s.jy=-sink; spark(s.x+d*bw*0.6,surf-2,"drip",v>4?10:3,true); spark(s.x+d*bw*0.6,surf,"wave"); rsfx(v>3?"splash":"stroke"); if(v>4) s.shake=2; };
      /* every swim starts on the diving board (Gid, 15 Nov 2026): a great is a big springy dive, a success a clean one,
         and a fail hesitates at the edge and belly-flops */
      s.x=226; s.jy=30; s.dir=-1;
      if(r==="fail"){ s.pose="idle"; spark(s.x,headY(),"sweat",2); await rwait(700); }
      s.pose="crouch"; await rwait(r==="great"?450:350); s.pose="jump"; rsfx("leap");
      { const H=r==="great"?24:r==="fail"?9:16, N=r==="great"?36:30;
        for(let f=0;f<=N;f++){ const k=f/N; s.x-=1.2; s.jy=30+Math.sin(k*Math.PI)*H-k*(30+sink); await rwait(18); } }
      s.waterY=surf;
      if(r==="fail"){ s.pose="hurt"; spark(s.x,surf-2,"drip",16,true); spark(s.x-12,surf,"wave"); spark(s.x+12,surf,"wave"); rsfx("splash"); s.shake=4; await rwait(700); }
      else { spark(s.x,surf-2,"drip",r==="great"?14:8,true); rsfx("splash"); if(r==="great") s.shake=6; await rwait(300); }
      if(r==="great"){ s.ghosts=true; for(let k=0;k<5;k++){ v=2.4+k*1.3; await swim(45); await swim(205); } s.ghosts=false; v=2; }   // five lengths, each faster than the last
      else for(let k=0;k<laps;k++){
        await swim(45);
        if(r==="fail"&&k===1){ await swim(110); s.pose="tired"; spark(s.x,headY(),"sweat",3); const fl=prop({k:"floatie",x:s.x,y:surf,w:tall*0.55});
          for(let j=0;j<20;j++){ s.jy=-sink+Math.sin(j/2)*1.5; await rwait(90);} s.pose="sad"; await rwait(700); return; }
        await swim(205);
      }
      if(r==="great"){ spark(s.x,surf-3,"drip",16); await greatBurst(false); await rwait(300); return; }   // a great swim ends in a splash and the burst
      s.pose="happy"; spark(s.x,surf-3,"drip",8); await rwait(900); return; }
    for(let k=0;k<laps;k++){
      if(r==="great"&&k===laps-1){ s.ghosts=true; await walkTo(222,190,"run"); await walkTo(90,190,"run"); s.ghosts=false;   // a great week ends on a sprint lap
        s.pose="crouch"; for(let f=0;f<10;f++){ s.x-=1.4-f*0.12; spark(s.x+6,GROUND-1,"dust"); await rwait(24); } break; }
      await walkTo(222,95,"run");
      if(r==="fail"&&k===1){ await walkTo(150,95,"run"); s.pose="hurt"; s.upside=true; spark(s.x,GROUND-2,"dust",6); await rwait(600); s.upside=false; s.pose="dizzy"; spark(s.x,headY()-4,"star",4); await rwait(1300); return; }
      await walkTo(90,95,"run");
    }
    if(r==="great"){ await greatBurst(); await rwait(300); }
    else { s.pose="tired"; spark(s.x,headY(),"sweat",3); await rwait(900); }
  },
  async r=>{ // Boulder push
    const s=RS, b=placed("boulder",{k:"boulder",x:80+16+RS.P.scale*4,y:GROUND,r:11,rot:0});
    await walkTo(80,50); s.pose="effort"; await rwait(700);
    if(r==="fail"){ for(let k=0;k<25;k++){ s.x-=0.5; if(k%5===0) spark(s.x,GROUND-1,"dust"); await rwait(40);} s.pose="tired"; spark(s.x,headY(),"sweat",3); await rwait(1000); unprop(b); return; }
    while(b.x<185){ b.x+=1; s.x+=1; b.rot+=0.09; if(b.x%6===0) spark(s.x-8,GROUND-1,"dust",1,true); if(b.x%8===0) rsfx("rumble"); await rwait(r==="great"?22:40); }
    if(r==="great"){   // it gets under the boulder, lifts it over its head and throws it down the trail
      s.pose="crouch"; await rwait(300); const x0=b.x, br=b.r*1.4; s.pose="slamup"; s.flash=2;
      for(let f=1;f<=16;f++){ const k=f/16; b.x=x0+(s.x-x0)*k; b.y=GROUND-(GROUND-headY()+2)*k; await rwait(26); }
      spark(s.x,GROUND-1,"dust",4); await rwait(450);
      s.pose="slam"; rsfx("throw"); b.vx=2.3; b.vy=-3.4; b.g=0.22; await until(()=>b.y>=GROUND); rsfx("thud"); b.vx=1.6; b.vy=undefined; b.g=0; b.y=GROUND;
      s.shake=14; spark(b.x,GROUND-2,"dust",14); spark(b.x,GROUND-br,"star",4); await rwait(300); b.vx=undefined;
      await greatBurst(); unprop(b); }
    else { s.pose="tired"; spark(s.x,headY(),"sweat",2); await rwait(800); unprop(b); }
  },
  async r=>{ // Brace
    const s=RS, home=140; await walkTo(home,50); s.dir=-1;
    // it plants its feet: down into a crouch, a stamp of dust each side, then up into its guard
    s.pose="crouch"; spark(s.x-8,GROUND-1,"dust",2); spark(s.x+8,GROUND-1,"dust",2); await rwait(350); s.pose="guard"; await rwait(250);
    const back=async(dx,n)=>{ for(let f=0;f<n;f++){ s.x+=dx/n; if(f%2===0) spark(s.x+6,GROUND-1,"dust"); await rwait(28); } };
    for(let k=0;k<4;k++){
      const heavy=k===2, top=headY(), tall=GROUND-top, tx=s.x-tall*0.32, ty=top+tall*0.42, x0=HELPX+6, y0=GROUND-26, vx=heavy?2.8:3.4, g=0.08, T=Math.max(8,(tx-x0)/vx);
      // aim each throw at its chest, whatever its size: the arc lands where the body is, not at a fixed height. The third one is a heavy ball.
      const ball=prop({k:"ball",x:x0,y:y0,vx,vy:(ty-y0-g*T*(T-1)/2)/T,g,c:heavy?"#8a3a2a":"#e8453c",r:heavy?3:2}); rsfx("launch");
      await until(()=>ball.x>=tx-30); if(heavy&&r!=="great") s.pose="crouch";   // it sees the big one coming and gets low
      await until(()=>ball.x>=tx);
      if(r==="fail"&&k===2){ ball.vx=-1.4; ball.vy=-1.5; rsfx("hitH"); s.pose="hit"; s.flash=4; s.shake=10; spark(tx,ty,"star",4); await back(16,8); unprop(ball);
        s.upside=true; s.pose="walk"; spark(s.x,GROUND-3,"dust",5); await rwait(1300); s.upside=false; s.pose="dizzy"; spark(s.x,headY()-4,"star",3); await rwait(600); return; }
      if(r==="great"&&k===3){   // the last ball it punches straight back into the launcher, which coughs smoke and stops
        s.pose="punch"; rsfx("hitH"); rsfx("throw"); const T2=22; ball.vx=(x0-tx)/T2; ball.vy=(y0-ty)/T2-0.04*T2/2; ball.g=0.04; s.flash=3; s.shake=6; spark(tx,ty,"star",4);
        await until(()=>ball.x<=x0+2); unprop(ball); s.shake=10; rsfx("thud"); spark(x0,y0,"star",6,true); s.pose="guard";
        // the machine takes it: it rattles, spits sparks, sags, then smoke rolls out of it while the Snabit watches
        for(let f=0;f<34;f++){ s.mShake=4*(1-f/40); if(f%6===0) rsfx("rattle"); if(f%3===0) spark(46+rnd(-8,8),GROUND-30+rnd(-6,4),"ember",3); if(f===12) spark(46,GROUND-38,"zap",3); await rwait(26); }
        s.mShake=0; s.mBroke=true; s.shake=4; spark(46,GROUND-16,"dust",6);
        for(let j=0;j<14;j++){ spark(48+rnd(-6,6),GROUND-38,"puff"); if(j===6) s.pose="happy"; await rwait(110); }
        await greatBurst(); return; }
      if(r==="great"){ ball.vx=-2.2; ball.vy=-2; rsfx("catch"); spark(tx,ty,"sparkle",4); await rwait(380); unprop(ball); continue; }   // a great week: the balls bounce off its guard and it doesn't move
      // the hit: it takes the ball on its guard and slides back a step, harder for the heavy one and less the better its week
      ball.vx=-2.2; ball.vy=-2; s.flash=4; s.pose="hit"; s.shake=heavy?8:3; rsfx(heavy?"hitH":"hit"); spark(tx,ty,"star",heavy?3:1);
      await back((heavy?12:6)*(r==="great"?0.4:r==="success"?1:1.4),6);
      if(heavy&&r!=="great"){ s.pose="hurt"; spark(s.x,headY(),"sweat",2); await rwait(380); }
      else if(r==="great"){ s.pose="determined"; await rwait(220); }
      s.pose="guard"; await rwait(120);
      while(s.x>home+0.5){ s.x-=1.2; await rwait(22); } s.x=home;   // steps back onto its mark
      unprop(ball); await rwait(150);
    }
    s.pose="determined"; spark(s.x,headY(),"sweat",2); await rwait(900);
  },
  async r=>{ // Puzzle box
    if(RS.bg==="study"){ await studyPuzzle(r); return; }
    const s=RS; await walkTo(118,50); const b=prop({k:"box",x:s.x+RS.P.scale*7+4,y:GROUND,open:false}); s.pose="idle";
    spark(s.x,headY()-6,"q"); await rwait(r==="great"?600:1200); if(r!=="great"){ spark(s.x,headY()-6,"q"); await rwait(700); }
    if(r==="fail"){ s.pose="hurt"; for(let k=0;k<6;k++){ spark(s.x+rnd(-4,4),headY()-2,"smoke"); await rwait(120);} b.vx=2.6; b.vy=-3.2; b.g=0.18; s.pose="tired"; await rwait(1200); unprop(b); return; }
    if(r==="great") spark(s.x,headY()-10,"bulb");
    b.open=true; s.pose="happy"; spark(b.x,GROUND-12,"sparkle",6); await rwait(r==="great"?1200:800); unprop(b);
  },
  async r=>{ // Meditate
    const s=RS;
    if(s.bg==="pond"){ await pondMeditate(r); return; }
    await walkTo(196,45); s.pose="sit";
    const pulses=r==="fail"?1:3;
    for(let k=0;k<pulses;k++){ const ring=prop({k:"ring",x:s.x,y:GROUND-18,r:3}); for(let j=0;j<20;j++){ ring.r+=1.2; await rwait(30);} unprop(ring); }
    if(r==="fail"){ s.pose="sleep"; for(let k=0;k<4;k++){ spark(s.x+6,headY(),"z"); await rwait(420);} return; }
    if(r==="great"){ s.pose="float"; for(let k=0;k<12;k++){ spark(s.x+rnd(-14,14),headY()+rnd(0,20),"sparkle"); await rwait(110);} }
    else { s.pose="idle"; await rwait(400); }
  },
  async r=>{ // Dodgeball
    const s=RS; await walkTo(100,50); s.dir=1; s.pose="idle"; if(r==="great") s.ghosts=true;
    // low balls along the floor get jumped, high ones at head height get ducked under
    for(let k=0;k<4;k++){
      const high=k%2===1, top=headY(), tall=GROUND-top, y=high?GROUND-tall*0.6-Math.max(7,tall*0.14):GROUND-7;   // a high ball passes just over it squashed flat
      const ball=prop({k:"ball",x:RW+6,y,vx:-4.2,vy:0,g:0,c:"#3c8ce8"}); rsfx("launch");
      await until(()=>ball.x<s.x+RS.P.scale*7+(high?14:0));
      if(r==="fail"&&k===2){ ball.vx=2; ball.vy=-2.6; ball.g=0.15; rsfx("hit"); s.pose="dizzy"; s.flash=4; spark(s.x,headY()-4,"star",5); await rwait(1400); unprop(ball); return; }
      if(r==="great"&&k===3){   // the last ball it catches, then fires back at the launcher
        s.ghosts=false; s.pose="guard"; const bx=()=>s.bbox?s.bbox[2]-2:s.x+tall*0.4; ball.vx=0;
        for(let f=1;f<=5;f++){ ball.x+=(bx()-ball.x)*0.5; ball.y+=(GROUND-tall*0.45-ball.y)*0.5; await rwait(20); }   // into its arms, against its chest
        ball.x=bx(); ball.y=GROUND-tall*0.45; rsfx("catch"); s.flash=2; spark(ball.x,ball.y,"sparkle",4); await rwait(450);
        s.pose="slamup"; const top=()=>s.bbox?s.bbox[1]-3:headY()-3;
        for(let f=1;f<=10;f++){ const k=f/10; ball.x=bx()+(s.x-bx())*k; ball.y=GROUND-tall*0.45+(top()-(GROUND-tall*0.45))*k; await rwait(24); } await rwait(250);
        s.pose="slam"; rsfx("throw"); const T3=18; ball.vx=(RW-4-ball.x)/T3; ball.vy=(GROUND-16-ball.y)/T3; await until(()=>ball.x>=RW-4,1500); unprop(ball); s.shake=10; rsfx("thud"); spark(RW-6,GROUND-16,"star",6,true); spark(RW-6,GROUND-16,"puff",4);
        await greatBurst(); return; }
      if(high){ s.pose="duck"; rsfx("duck"); await until(()=>ball.x<s.x-tall*0.6,1500); s.pose="idle"; if(r!=="great") spark(s.x,headY(),"sweat"); }
      else { s.pose="walk"; await hop(26,420); s.pose="idle"; }
      await until(()=>ball.x<-10,1500); unprop(ball);
    }
    s.ghosts=false; s.pose="idle"; await rwait(700);
  },
];

/* ---------- other week actions ---------- */
async function runRest(){
  await scene(async()=>{ const s=RS; say(smoothRanch()?"A quiet week in the barn.":"A quiet week in the hut.");
    if(smoothRanch()){ if(!s.room){ await walkTo(HUTX(),110); s.room="barn"; s.x=24; s.camJump=true; } await walkTo(202,60); s.pose="sleep"; s.lull=true; for(let k=0;k<4;k++){ spark(s.x+8,headY(),"z"); await rwait(550);} await dayFade("sleep"); s.lull=false; s.pose="happy"; await rwait(500); }
    else { await walkTo(HUTX(),40); s.hidden=true; s.lull=true; for(let k=0;k<4;k++){ spark(HUTX()+4,GROUND-34,"z"); await rwait(550);} await dayFade("sleep"); s.lull=false; s.hidden=false; s.pose="happy"; await rwait(500); }
    // a full week of rest clears a normal month of training, or a whole skill trip, and cures a cold or a hurt
    s.fatigue-=(has("Better hut")?65:55)+(has("Feather quilt")?5:0); s.stress-=has("Feather quilt")?30:25; s.weight+=1; const wasHurt=s.injured||s.sick; s.injured=false; s.sick=0; await endWeek(1,wasHurt?"The rest made it well again.":"It looks rested.");
  },true);
}
async function runMeal(i){
  const s=RS, ml=MEALS[i]; if(PLAYER.bits<ml[1]) return;
  await scene(async()=>{
    PLAYER.bits-=ml[1]; s.mealDay=dayKey(); drawUI();
    const bowl=s.props.find(p=>p.k==="bowl")||prop({k:"bowl",x:BOWLX,y:GROUND}); bowl.food=ml[6];
    say(`${ml[0]} in the bowl.`); await walkTo(BOWLX+RS.P.scale*7,40);
    const like=taste("meal",i)||"neutral";
    if(like==="dis"){ s.pose="idle"; spark(s.x,headY()-6,"q"); await rwait(600); await walkTo(s.x+14,30); await rwait(500); await walkTo(BOWLX+RS.P.scale*7,30); s.pose="eat"; for(let k=0;k<6;k++){ if(k%2) spark(BOWLX+6,GROUND-6,"crumb"); await rwait(330);} s.pose="sad"; await rwait(800); }
    else { s.pose="eat"; for(let k=0;k<(like==="like"?6:8);k++){ spark(BOWLX+6,GROUND-6,"crumb"); await rwait(like==="like"?140:220);} if(like==="like"){ s.pose="happy"; spark(s.x,headY()-4,"heart",3); await hop(14,420); await rwait(500);} else { s.pose="idle"; await rwait(600);} }
    bowl.food=null;
    let [ , , st,sp,fe,wt]=ml; s.stress+=st; s.spoil+=sp; s.fear+=fe; s.weight+=wt;
    if(like==="like"){ s.stress-=3; s.spoil+=2; if(has("Kitchen")) s.fatigue-=5; } if(like==="dis"){ s.stress+=12; s.spoil-=6; s.fear+=2; }
    const first=!s.known[i]; s.known[i]=like; if(like!=="neutral") tasteFound(like);
    say(like==="like"?(first?"It loves this! I'll mark it with a heart.":"It loves this and finished it in seconds."):like==="dis"?(first?"It hates this one. I'll mark it so we remember.":"It ate it but it wasn't happy."):"It ate all of it.");
    clampAll();
  });
}
async function runSnack(n){
  const s=RS, sn=SNACKS[n]; if(!PLAYER.bag[n]) return;
  await scene(async()=>{
    PLAYER.bag[n]--; s.snackWeek=PLAYER.week; s.pose="idle";
    const p=prop({k:"snack",x:HELPX+6,y:GROUND-26,c:sn.c}); const tx=s.x, ty=headY()+10, T=36;
    p.vx=(tx-p.x)/T; p.vy=(ty-p.y)/T-0.05*T/2; p.g=0.05;
    await until(()=>Math.abs(p.x-tx)<3,2000); unprop(p); s.pose="eat"; await rwait(450);
    if(sn.react==="shudder"){ s.pose="hurt"; await rwait(700); }
    else if(sn.react==="spin"){ s.pose="happy"; for(let k=0;k<6;k++){ s.dir*=-1; s.bx=s.dir; await rwait(120);} s.bx=0; spark(s.x,headY()-4,"heart",2); }
    else if(sn.react==="bounce"){ s.pose="happy"; await hop(18,350); await walkTo(s.x+30>215?s.x-30:s.x+30,90,"run"); await hop(18,350); }
    else if(sn.react==="happy"){ s.pose="happy"; spark(s.x,headY()-4,"heart",1); await rwait(700); }
    else { s.pose="idle"; spark(s.x,headY()-4,"sparkle",3); await rwait(600); }
    sn.fx(s); const tz=taste("snack",n), tFirst=tz?tasteFound(tz):false;
    if(tz==="like"){ s.stress-=5; s.spoil+=3; spark(s.x,headY()-4,"heart",3); } if(tz==="dis"){ s.stress+=8; s.spoil-=3; }
    clampAll(); say(!tz?sn.say:tz==="like"?(tFirst?`It loves ${n}! I'll remember that.`:`Its favourite snack.`):(tFirst?`It spat half the ${n} out. It doesn't like those.`:`It ate the ${n} but it wasn't happy.`));
  });
}
async function runCare(kind){
  await scene(async()=>{ const s=RS;
    if(kind==="pet"){ if(scared()){ s.pose="hurt"; await rwait(300);} s.pose="lean"; for(let k=0;k<5;k++){ spark(s.x+rnd(-8,8),headY()-2,"heart"); await rwait(260);} petOnce(); }
    if(kind==="clean"){ s.pose="idle"; while(s.mess>0){ s.mess-=20; spark(s.x+rnd(-12,12),headY()+rnd(4,24),"sparkle"); await rwait(160);} s.mess=0; s.pose="happy"; await rwait(500); say("Squeaky clean."); }
    if(kind==="play"){
      for(let k=0;k<2;k++){ const tx=rnd(110,215), b=prop({k:"ball",x:HELPX+6,y:GROUND-26,vx:(tx-HELPX)/50,vy:-2.6,g:0.1,c:"#ffd23f",bounce:true});
        await walkTo(tx,85,"run"); await until(()=>Math.abs(b.x-s.x)<6&&b.y>GROUND-12,1200); unprop(b); s.pose="happy"; await hop(16,380); }
      if(s.playWeek!==PLAYER.week){ s.playWeek=PLAYER.week; s.stress-=has("Toy chest")?10:5; say("That took the edge off."); } else say("It had fun, though it's played enough for this week.");
    }
    clampAll();
  },true);
}
function petOnce(){ const s=RS; if(s.petWeek!==PLAYER.week){ s.petWeek=PLAYER.week; s.spoil+=2; s.stress-=has("Cozy rug")?5:2; say(scared()?"It flinched at first, then leaned in.":"It leans right into it."); } else say("It likes that, though it's had its fuss this week."); clampAll(); drawUI(); }
function clampAll(){ const s=RS; s.fatigue=clamp(s.fatigue,0,100); s.stress=clamp(s.stress,0,100); s.spoil=clamp(s.spoil,0,100); s.fear=clamp(s.fear,0,100); s.weight=clamp(s.weight,-50,50); }

function moonFull(){ const d=(Date.now()-Date.UTC(2000,0,6,18,14))/864e5, ph=((d%29.530589)+29.530589)%29.530589; return Math.abs(ph-14.77)<1.1; }
function variantsMet(s){
  const v=[], shp=shapeOf(s.weight)[0];
  if(hearts()===5&&!spoiled()&&!scared()) v.push("Devoted");
  if(spoiled()) v.push("Pampered");
  if(scared()) v.push("Feral");
  if(shp==="Heavy") v.push("Bulky");
  if(shp==="Thin") v.push("Lean");
  const wr=Object.entries(s.stageRegions||{}).find(([r,w])=>w>=12&&REGIONS.concat([{n:"The Rift",el:"Void"}]).find(x=>x.n===r).el!==s.m.el1&&REGIONS.concat([{n:"The Rift",el:"Void"}]).find(x=>x.n===r).el!==s.m.el2);
  if(wr) v.push("Wanderer:"+wr[0]);
  if((s.stageCups||0)>0) v.push("Champion");
  if(moonFull()) v.push("Moonlit");
  if((s.neglect||0)>=5) v.push("Scruffy");
  return v;
}
const VARIANT_TEXT={Devoted:"a soft glow, and its loyalty never drops below 4 hearts",Pampered:"a rounder body and sparkly eyes, and drills stress it less",Feral:"sharp teeth and a dark outline, and +5% crits",
  Bulky:"a wider body and +10% HP",Lean:"longer legs and +5% Speed",Wanderer:"the colours of the region it roamed",Champion:"a champion's crest",Moonlit:"a night palette and silver eyes",Scruffy:"messy fur until it gets 4 weeks of care"};
function pickVariant(list){
  if(list.length<=1) return Promise.resolve(list[0]||null);
  return new Promise(done=>{
    panel(`<div style="flex-basis:100%;font-size:13px">Its life left a mark. Pick one variant.</div>`+list.map((v,i)=>`<button class="rb" data-v="${i}">${v.split(":")[0]}<small>${VARIANT_TEXT[v.split(":")[0]]}${v.includes(":")?" ("+v.split(":")[1]+")":""}</small></button>`).join(""));
    el("r-skip").style.display="none";
    el("r-panel").querySelectorAll("[data-v]").forEach(b=>b.onclick=()=>{ panel(""); el("r-skip").style.display="block"; done(list[+b.dataset.v]); });
  });
}
function askYesNo(q,yes,no){ return new Promise(done=>{ panel(`<div style="flex-basis:100%;font-size:13px">${q}</div><button class="rb" id="yn-y">${yes}</button><button class="rb" id="yn-n">${no}</button>`); el("r-skip").style.display="none";
  el("yn-y").onclick=()=>{ panel(""); el("r-skip").style.display="block"; done(true); }; el("yn-n").onclick=()=>{ panel(""); el("r-skip").style.display="block"; done(false); }; }); }
function stageGrid(s){
  if(s.stage==="Bit") return s.m.grid;
  let G=addMark(s.m.grid,s.mark);
  if(s.stage==="Mega"){ G=addMark(G,s.mark2,true); }
  if(s.variant==="Champion"){ let ty=20; for(let y=0;y<20;y++) for(let x=0;x<20;x++) if(G[y][x]===1) ty=Math.min(ty,y); if(ty>=2){ G[ty-1][9]=G[ty-1][10]=11; G[ty-2][8]=G[ty-2][11]=11; } }
  return scale2x(G);
}
function variantPal(s){
  const p={...s.m.pal}, v=s.variant;
  if(v==="Feral"){ p.outline=[0,0,0]; p.dark=[20,10,10]; }
  if(v==="Devoted") p.outline=tone(p.body,0.45,-0.3);
  if(v==="Moonlit"){ p.body=mix(p.body,[60,70,140],0.45); p.parts=mix(p.parts,[90,100,170],0.4); p.pupil=[210,220,240]; }
  if(v&&v.startsWith("Wanderer")&&s.wanderEl){ const c=hexOf(COL[Object.keys(EL).find(k=>EL[k]===s.wanderEl)]||"#ffffff"); p.accent=c; p.parts=mix(p.parts,c,0.5); }
  if(v==="Pampered") p.glint=[255,255,255];
  return p;
}
const hexOf=h=>[1,3,5].map(k=>parseInt(h.slice(k,k+2),16));
function rebuildLook(s){ s.grid=stageGrid(s); s.pal=variantPal(s); s.P=makePuppet(s.grid,s.stage!=="Bit",s.m.family,s.stage==="Mega"?3:null); }
async function evolveNow(){
  const s=RS, to=s.stage==="Bit"?"Byte":"Mega";
  banner("");
  say("Something's happening to it!"); s.pose="idle"; await walkTo(130,40); s.pose="idle"; await rwait(600);
  const order=s.tp.map((v,i)=>[v,i]).sort((a,b)=>b[0]-a[0]||(b[1]===s.lastTrained)-(a[1]===s.lastTrained));
  const vs=variantsMet(s); let variant=await pickVariant(vs);
  const oldP=s.P, old={stage:s.stage,mark:s.mark,mark2:s.mark2,variant:s.variant};
  if(to==="Byte") s.mark=topMark(); else s.mark2=order.find(x=>x[1]!==s.mark)[1];
  s.stage=to; if(typeof musJingle==="function") musJingle("evo");
  if(variant){ s.variant=variant.split(":")[0];
    if(variant.startsWith("Wanderer")){ const reg=REGIONS.concat([{n:"The Rift",el:"Void"}]).find(r=>r.n===variant.split(":")[1]); s.wanderEl=reg.el;
      if(s.m.mono&&await askYesNo(`It roamed ${reg.n} so long it could take ${reg.el} as its second element. Should it?`,`Take ${reg.el}`,"Stay mono")){ s.m.el2=reg.el; s.m.mono=false; s.m.name=s.m.nick||speciesName(s.m.family,s.m.el1,s.m.el2); } } }
  rebuildLook(s); const newP=s.P;
  for(let k=0;k<10;k++){ s.flash=99; s.P=k%2?newP:oldP; await rwait(Math.max(60,260-k*22)); }
  s.P=newP; s.flash=0; fixEquip(s); s.messSpots=s.messSpots.map(p=>({x:Math.min(39,p.x*(old.stage==="Bit"?2:1)),y:Math.min(39,p.y*(old.stage==="Bit"?2:1))}));
  s.stageRegions={}; s.stageCups=0; s.neglect=0; s.hinted=false;
  if(typeof dexRaise==="function") dexRaise(s.m,s.stage);
  spark(s.x,headY()+10,"sparkle",16); s.pose="happy"; await hop(16,450); await rwait(600);
  banner(`${MARK[s.mark][0]} ${to}!`,"#ffd23f"); await rwait(1200); banner("");
  const markLine=to==="Byte"?`with ${MARK[s.mark][1]}. ${STATS[s.mark]} +5%.`:`adding ${MARK[s.mark2][1]}. ${STATS[s.mark]} +10% and ${STATS[s.mark2]} +5%.`;
  return `It evolved into ${displayName(s)}, ${markLine}${s.variant&&s.variant!==old.variant?` As a ${s.variant} it has ${VARIANT_TEXT[s.variant]}.`:""}`;
}
const topMark=()=>{const s=RS, top=s.tp.indexOf(Math.max(...s.tp)); return s.tp.filter(v=>v===s.tp[top]).length>1&&s.tp[s.lastTrained]===s.tp[top]?s.lastTrained:top;};

/* ---------- the end of a week ---------- */
async function endWeek(weeks,line){
  const s=RS, missed=(PLAYER.signups||[]).filter(x=>x.w>=PLAYER.week&&x.w<PLAYER.week+Math.max(1,weeks)); PLAYER.week+=Math.max(1,weeks); s.used+=weeks; clampAll();
  s.log=(s.log||[]).concat(Array(Math.max(1,weeks)).fill(s.weekAct||"Rest")).slice(-8); const act=s.weekAct; s.weekAct=null;
  let notes=[line];
  { const now=typeof signedNowLine==="function"&&signedNowLine(); if(now) notes.push(now); }   // the sign-up goes near the top so it isn't lost under the week's news
  if(missed.length) notes.push(`We missed the ${missed[0].name.replace(/ \([A-SF]\)$/,"")}${weeks>1?" while we were away":""}.`);
  const strain=s.fatigue+2*s.stress;
  if(strain>=140){ s.used+=2; notes.push("It's under a lot of strain. That cost it 2 weeks of its prime."); }
  else if(strain>=110){ s.used+=1; notes.push("The strain cost it a week of its prime."); }
  s.strainRun=strain>=110?s.strainRun+1:0;
  if(s.sick) s.sick--;
  if(s.strainRun>=2&&!s.sick){ s.sick=1; s.strainRun=0; notes.push("It's caught a cold. Drills give less and it fights below its best until a rest week or medicine."); }
  for(const it of Object.values(s.worn||{})){ const tz=it&&taste("item",it); if(!tz) continue; s.stress+=tz==="like"?-3:4;
    if(tasteFound(tz)) notes.push(tz==="like"?`It keeps admiring its ${it}. It loves wearing that.`:`It keeps tugging at the ${it}. It doesn't like wearing it.`); }
  if(has("Potted plants")) s.stress-=2;
  if(has("Fish tank")) s.stress-=3;
  const findP=(s.m.el1==="Wild"||s.m.el1==="Stone")?0.12:0.06;
  if(!s.sick&&Math.random()<findP){ const coins=Math.round(rnd(30,90)); PLAYER.bits+=coins; notes.push(`It dug up ${coins} bits in the yard.`); try{ s.pose="effort"; spark(s.x,GROUND-2,"dust",6); await rwait(500); spark(s.x,GROUND-10,"sparkle",5); }catch(e){} }
  // the week's events
  const season=Math.floor((PLAYER.week%48)/12), W=[["Rain",["Tide","Wild"]],["A heatwave",["Blaze","Light"]],["Wind",["Spark","Charm"]],["Snow",["Frost","Steel"]]][season];
  s.weather=Math.random()<0.3?W[0]:null; s.weatherBonus=!!s.weather&&W[1].includes(s.m.el1);
  if(s.weatherBonus) notes.push(`${W[0]} is coming and ${s.m.el1} monsters love it so drills will go better next week.`);
  if(Math.random()<0.05){ const v=randomOpponent(Math.random); s.visitor={m:v,x:RW+20,until:performance.now()+9000}; s.stress-=10; notes.push(`A wild ${v.name} wandered in and they played until sundown.`); }
  if(PLAYER.week>s.born&&(PLAYER.week-s.born)%52===0){ const g=COMMON_FINDS[Math.floor(Math.random()*COMMON_FINDS.length)]; addItem(g); s.spoil+=5; notes.push(`It's its birthday! There was cake and a ${g} as a present.`); }
  { const mo=Math.floor(PLAYER.week/4)%12, wk=PLAYER.week%4; if(mo%3===2&&wk===2&&typeof rookMon==="function"&&story().seen.intro){ const r=rookMon(s.grade); notes.push(`Rook dropped by with ${r.m.name} to show off before the official cup. It's a ${r.m.el1} ${r.m.family} so plan for that.`); } }
  { const fest=typeof festivalOf==="function"&&festivalOf(PLAYER.week); if(fest&&fest[0]==="Lantern Festival"&&!famOpen("Lern")&&GRADES.indexOf(bestGrade())>=2){ openFam("Lern"); notes.push("Lern came out of the lanterns at the festival and the League stand registered the ranch for them. A scan can find one now."); }   // Lern opens at the Lantern Festival from grade C
    if(!famOpen("Mitt")&&story().rookW>=3){ openFam("Mitt"); notes.push("Rook dropped off a signed League form for Mitt. The ranch can register Mitt now so a scan can find one."); }
    if(!famOpen("Brolly")&&s.weather==="Rain"&&GRADES.indexOf(bestGrade())>=1){ openFam("Brolly"); notes.push("A wild Brolly waited out the rain under the barn roof and Walt filed a League form for it. The ranch can register Brolly now so a scan can find one."); }
    if(!famOpen("Spine")&&s.stage==="Mega"){ openFam("Spine"); notes.push(`Dr. Ines came out to see ${displayName(s)} and signed the League form for Spine while she was here. The ranch can register Spine now so a scan can find one.`); }
    if(!famOpen("Burr")&&Object.keys(PLAYER.journal||{}).length>=5){ openFam("Burr"); notes.push("A Burr dug in under the fence and Walt filed a League form for it. The ranch can register Burr now so a scan can find one."); }
    { const iron=PLAYER.explore&&PLAYER.explore["Iron Foundry"]; if(!famOpen("Clank")&&iron&&iron.got&&iron.got.includes("6:1")){ openFam("Clank"); notes.push("A tin Clank followed the ranch home from the Iron Foundry and Walt filed a League form for it. The ranch can register Clank now so a scan can find one."); } }
    if(!famOpen("Crease")&&PLAYER.evSeen&&PLAYER.evSeen.fan){ openFam("Crease"); notes.push(`The kid who sent the fan letter folded a paper crane for ${displayName(s)} and posted it with a League form for Crease. The ranch can register Crease now so a scan can find one.`); }
    if(!famOpen("Twiglet")&&PLAYER.week-s.born>=104){ openFam("Twiglet"); notes.push(`Nora sent a little potted tree for ${displayName(s)}'s second year on the ranch, with a League form for Twiglet in the pot. The ranch can register Twiglet now so a scan can find one.`); }
    if(!famOpen("Swirl")&&s.weather==="Snow"&&GRADES.indexOf(bestGrade())>=2){ openFam("Swirl"); notes.push("A Swirl rolled down the hill in the snow and stopped at the barn door and Walt filed a League form for it. The ranch can register Swirl now so a scan can find one."); }
    if(!famOpen("Sizzle")&&PLAYER.upgrades&&PLAYER.upgrades.Kitchen){ openFam("Sizzle"); notes.push("The new kitchen's first breakfast burnt and a Sizzle hopped out of the toaster. Walt filed a League form for it. The ranch can register Sizzle now so a scan can find one."); }
    if(!famOpen("Aero")&&(PLAYER.towerBest||0)>=10){ openFam("Aero"); notes.push("A kite caught on the Tower's tenth floor came down at the ranch with a League form for Aero tied to its tail. The ranch can register Aero now so a scan can find one."); }
    if(!famOpen("Nesta")&&PLAYER.fused){ openFam("Nesta"); notes.push("Dr. Ines sent a nesting doll from the lab after the first fusion, with a League form for Nesta inside the smallest one. The ranch can register Nesta now so a scan can find one."); }
    if(!famOpen("Magna")&&PLAYER.roam&&PLAYER.roam.caught){ openFam("Magna"); notes.push("The Drifter dragged home a horseshoe magnet with a League form for Magna stuck to it. The ranch can register Magna now so a scan can find one."); }
    if(!famOpen("Helm")&&Object.keys(PLAYER.dex||{}).length>=100){ openFam("Helm"); notes.push("Dr. Ines sent a brass diving helmet for the hundredth kind in the bestiary, with a League form for Helm in it. The ranch can register Helm now so a scan can find one."); }
    if(!famOpen("Jingle")&&PLAYER.bits>=20000){ openFam("Jingle"); notes.push("A gold coin turned up in the bottom of the bits jar and the League sent a form for Jingle with the bank statement. The ranch can register Jingle now so a scan can find one."); }
    if(!famOpen("Presto")&&Object.keys(PLAYER.evSeen||{}).length>=6){ openFam("Presto"); notes.push("A travelling magician stopped at the gate, pulled a League form for Presto out of a top hat and left the hat behind. The ranch can register Presto now so a scan can find one."); }
    if(!famOpen("Vroom")&&PLAYER.upgrades&&PLAYER.upgrades["Better hut"]){ openFam("Vroom"); notes.push("Something kept the new barn spotless all week and Walt found a Vroom under the hay with a League form stuck to it. The ranch can register Vroom now so a scan can find one."); }
    if(!famOpen("Shutter")&&typeof cosOpenList==="function"&&(cosOpenList()||[]).length>=1){ openFam("Shutter"); notes.push("A photographer from the town paper came to shoot the new pattern card and left a League form for Shutter on the fence. The ranch can register Shutter now so a scan can find one."); }
    if(!famOpen("Yoyo")&&(s.wins||0)>=20){ openFam("Yoyo"); notes.push(`A kid who's watched all ${s.wins} wins sent a yo-yo for ${displayName(s)}, with a League form for Yoyo wound round the string. The ranch can register Yoyo now so a scan can find one.`); }
    if(!famOpen("Lava")&&s.weather==="A heatwave"&&GRADES.indexOf(bestGrade())>=2){ openFam("Lava"); notes.push("The heat melted a candle in the barn into a slow, glowing blob and Walt filed a League form for a Lava. The ranch can register Lava now so a scan can find one."); }
    if(!famOpen("Pogo")&&typeof hearts==="function"&&hearts()>=5){ openFam("Pogo"); notes.push(`${displayName(s)} was so happy it bounced round the yard all week and a Pogo bounced along with it. Walt filed a League form for it. The ranch can register Pogo now so a scan can find one.`); }
    if(!famOpen("Ditty")&&PLAYER.traded){ openFam("Ditty"); notes.push("The friend from the trade sent a music box as thanks, with a League form for Ditty under the dancer. The ranch can register Ditty now so a scan can find one."); }
    if(typeof mythWeek==="function") notes.push(...mythWeek(s,fest),...horrorHallWeek());   // the horrors' myths, and a retired horror's statue going (horror.js)
    if(typeof deepWeek==="function") notes.push(...deepWeek());   // what a League team brings back from a deep trip that went wrong (deep-pack.js)
    if(fest&&fest[0]==="Harvest Fair"&&GRADES.indexOf(bestGrade())>=3){ const L=stoneList(); if(L&&!L.includes("Sarimanok")){ L.push("Sarimanok"); notes.push("A farmer at the Harvest Fair gave the ranch a painted stone from her stall."); } }
    if(fest){ const fk={"Blossom Festival":"Strawberry","Harvest Fair":"Watermelon","Snow Fair":"Candy cane"}[fest[0]], fl=fk&&openCos(fk,`A League stand at the ${fest[0]} was giving out pattern cards.`); if(fl) notes.push(fl);
      addItem(fest[1]); s.stress-=10; notes.push(`The ${fest[0]} is on in town this week. Nora gave every ranch ${/^[AEIOU]/.test(fest[1])?"an":"a"} ${fest[1]} and the music took 10 stress off.`); } }
  clampAll();   // the festival, a visitor, the plants and worn things move stress after the clamp at the top
  { const c=condition(); notes.push(act==='Expedition'?c.replace(/^It(?=['\s])/,s.m.name):c); }   // after a team trip "It" would read as the team, so Josie names who she means
  if(s.stress>50) notes.push("It seems tense lately, maybe give it a rest.");
  { const nx=aheadLines(s); if(nx) notes.push(nx); }
  if(typeof roamState==="function"&&PLAYER.week%6===0&&roamState()) notes.push(`Somebody in town saw a Snabit in strange colours near ${roamAt()} this week.`);   // the Drifter   // Josie brings up what we signed up for, and a big cup it looks ready for
  if(s.petWeek!==PLAYER.week-1&&s.playWeek!==PLAYER.week-1) s.neglect=(s.neglect||0)+1;
  if(s.variant==="Scruffy"){ s.cleanRun=(s.petWeek===PLAYER.week-1||s.playWeek===PLAYER.week-1)?(s.cleanRun||0)+1:0; if(s.cleanRun>=4){ s.variant=null; notes.push("It's groomed itself back to looking smart."); } }
  if(s.stage!=="Mega"){
    if(evoReady()){ say(notes.filter(Boolean).join(" ")); drawUI(); await rwait(1400); notes=[await evolveNow()]; }
    else if(!s.hinted&&tpTotal()>=evoTotal()-10){ s.hinted=true; notes.push(MARK_HINT[s.stage==="Bit"?topMark():s.tp.map((v,i)=>[v,i]).filter(x=>x[1]!==s.mark).sort((a,b)=>b[0]-a[0])[0][1]]); }
  }
  { const ph=agePhase(s)[2]; if(s.phaseSeen&&s.phaseSeen!==ph&&AGE_NOTE[ph]) notes.push(AGE_NOTE[ph]); s.phaseSeen=ph; }
  const past=s.used-lifeWeeks();
  const leaving=typeof horrorDue==="function"&&horrorDue(s,weeks);   // a horror doesn't retire: it leaves in the night (horror.js)
  if(past>=0&&past<weeks&&!leaving) notes.push("It's reached the end of its lifespan. It's a veteran now. It still fights as hard as ever but training barely changes it. Whenever you're ready, it's earned its place in the Hall of Fame.");
  if(weeks===1&&typeof weekEvent==="function"){ const ev=weekEvent(s); if(ev&&!ev.choices) notes.push(ev.text); else if(ev) s.pendingEv=ev; }   // a letter or a visitor
  say(notes.filter(Boolean).join(" ")); drawUI(); saveGame();
  if(typeof storyAfterWeek==="function") await storyAfterWeek();
  if(leaving&&RS===s){ await horrorLeave(s); return; }
  { const now=typeof signedNowLine==="function"&&signedNowLine(); if(now&&RS===s&&!(RS.say||"").includes(now)) say(now); }   // a story scene can take the speech box, so say it again after
}
/* ---------- ordinary life: what it does on its own ---------- */
/* how it feels shows on its face and stance: worn out, droopy, normal, fresh, or fired up on some weeks in top shape */
function moodPose(){ const s=RS; if(!s||!smoothRanch()) return "idle";
  if(s.fatigue>50||s.injured) return "tired";
  if(s.fatigue>=30||s.stress>=35||s.sick) return "droopy";
  if(s.fatigue<20&&s.stress<15) return rng(hashStr(s.id+"|great|"+PLAYER.week))()<0.4?"determined":"fresh";
  return "idle"; }
/* the idles that give each personality away on the ranch (Gid, 29 Nov 2026): Calm sits, Cheerful hops about, Gloomy mopes,
   Proud stands with its chin up and Hasty runs laps. Bold, Careful and Timid show on expeditions instead */
const PERS_IDLE={
  Calm: async(s,id)=>{ await walkTo(inBarn()?rnd(100,170):rnd(80,180),30,"walk",id); s.pose="sit"; await rwait(3400,id); },
  Cheerful: async(s,id)=>{ s.pose="happy"; for(let k=0;k<3;k++){ await hop(12,340,id); await rwait(120,id); } await walkTo(clamp(s.x+rnd(-40,40),90,210),45,"walk",id); },
  Gloomy: async(s,id)=>{ await walkTo(inBarn()?190:smoothRanch()?HUTX()+60:50,25,"walk",id); s.pose="droopy"; await rwait(3200,id); },
  Proud: async(s,id)=>{ s.pose="proud"; await rwait(2800,id); },
  Hasty: async(s,id)=>{ for(const tx of [clamp(s.x+60,90,215),clamp(s.x-60,90,215)]) await walkTo(tx,90,"run",id); },
};
async function idleTick(){
  const s=RS; if(!s||!s.open||s.busy||s.idling||s.rub||s.dead||s.away||s.visit) return;
  s.idling=true; const id=s.cur=++RACT;
  try{
    if(s.injured){ s.pose="tired"; await rwait(2500,id); }
    else if(s.fatigue>75){ s.pose="sleep"; for(let k=0;k<4;k++){ spark(s.x+6,headY(),"z"); await rwait(700,id);} }
    else if(s.fatigue>50){ s.pose="tired"; await rwait(2500,id); }
    else if(moodPose()==="droopy"&&Math.random()<0.5){ s.pose="droopy"; await rwait(2600,id); }
    else if(s.stress>45){ for(let k=0;k<2;k++){ await walkTo(clamp(s.x+40,95,215),55,"walk",id); await walkTo(clamp(s.x-40,95,215),55,"walk",id);} }
    else if(scared()&&!inBarn()){ s.behind=true; await walkTo(smoothRanch()?HUTX()+70:40,40,"walk",id); s.pose=moodPose(); await rwait(3000,id); }
    else if(spoiled()&&s.ptrX!=null&&performance.now()-s.ptrT<4000){ await walkTo(clamp(s.ptrX,90,220),60,"walk",id); s.pose="happy"; await rwait(600,id); }
    else if(PERS_IDLE[persOf(s)]&&Math.random()<(s.sulkWk===PLAYER.week?0.6:0.3)) await PERS_IDLE[persOf(s)](s,id);
    else if(inBarn()){ const r=Math.random();
      if(r<0.4){ await walkTo(rnd(90,160),35,"walk",id); s.pose=moodPose(); await rwait(rnd(1500,3000),id); }
      else if(r<0.6){ await walkTo(118,35,"walk",id); s.pose="sit"; await rwait(2500,id); }
      else if(r<0.8){ await walkTo(84,40,"walk",id); s.pose="happy"; await hop(12,360,id); await rwait(600,id); }
      else { await walkTo(202,35,"walk",id); s.pose="sleep"; for(let k=0;k<3;k++){ spark(s.x+8,headY(),"z"); await rwait(700,id);} } }
    else { s.behind=false; const r=Math.random();
      if(r<0.45){ await walkTo(rnd(70,185),35,"walk",id); s.pose=moodPose(); await rwait(rnd(1500,3000),id); }
      else if(r<0.6){ await walkTo(BOWLX+RS.P.scale*7,35,"walk",id); s.pose="sit"; await rwait(2200,id); }
      else if(r<0.8){ const bug={k:"bug",x:rnd(110,210),y:GROUND-rnd(14,26),t:0}; prop(bug); await walkTo(bug.x,70,"run",id); s.pose="happy"; await hop(14,380,id); unprop(bug); await rwait(500,id); }
      else { s.pose="effort"; for(let k=0;k<5;k++){ spark(s.x+s.dir*6,GROUND-1,"dust"); await rwait(200,id);} s.pose=moodPose(); await rwait(800,id); }
    }
    if(id===RACT) s.pose=moodPose();
  }catch(e){ s.props=s.props.filter(p=>p.k!=="bug"); }
  s.idling=false;
}

/* ---------- touch: rub to pet, wipe to clean, and a Spoiled monster follows the finger ---------- */
function RS_bindPointer(cv){
  const raw=e=>{const r=cv.getBoundingClientRect(); return [(e.clientX-r.left)*cv.width/r.width,(e.clientY-r.top)*cv.height/r.height];};
  const pos=e=>{ const [sx,sy]=raw(e); if(RS.cam){ const {L,Z,extra}=RS.cam; return [sx/Z+L-(RS.zx||0),(sy-GROUND-extra)/Z+GROUND]; }
    const camX=Math.round(clamp(RS.camX||0,0,RW-cv.width)); return [sx+camX,sy-(cv.height-RH)]; };
  cv.addEventListener("pointerdown",e=>{ const s=RS; if(!s) return; const [x,y]=pos(e); s.ptrX=x; s.ptrT=performance.now();
    const b=s.bbox, onMon=!s.busy&&b&&x>=b[0]&&x<=b[2]&&y>=b[1]&&y<=b[3];
    if(!onMon&&s.cam){ s.pan={x0:raw(e)[0],L0:s.camL,x,y,moved:0}; s.panL=s.camL; cv.setPointerCapture(e.pointerId); return; }
    if(!onMon) return;
    s.cur=++RACT; s.idling=false; s.rub={x,y,d:0,beats:0}; s.pose=scared()?"hurt":"lean"; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener("pointermove",e=>{ const s=RS; if(!s) return;
    if(s.pan&&s.cam){ const dx=raw(e)[0]-s.pan.x0; s.pan.moved=Math.max(s.pan.moved,Math.abs(dx)); s.panL=s.pan.L0-dx/s.cam.Z; return; }
    const [x,y]=pos(e); s.ptrX=x; s.ptrT=performance.now(); if(!s.rub) return;
    s.rub.d+=Math.hypot(x-s.rub.x,y-s.rub.y); s.rub.x=x; s.rub.y=y; s.pose="lean";
    while(s.rub.d>28){ s.rub.d-=28; s.rub.beats++;
      if(s.mess>0){ s.mess=Math.max(0,s.mess-12); spark(x,y,"sparkle"); if(!s.mess){ say("Squeaky clean."); drawUI(); } }
      else { spark(x,y-4,"heart"); if(s.rub.beats===5) petOnce(); } } });
  const up=()=>{ const s=RS; if(s&&s.pan){ const P=s.pan; s.pan=null;
      if(P.moved<4&&typeof barnTap==="function"&&smoothRanch()&&barnTap(P.x,P.y)) s.panUntil=0; else s.panUntil=performance.now()+2500; } if(s&&s.rub){ s.rub=null; s.pose="idle"; } };
  cv.addEventListener("pointerup",up); cv.addEventListener("pointercancel",up);
}

/* ---------- drawing ---------- */
const FC=document.createElement("canvas");
const BMP={heart:["01010","11111","11111","01110","00100"],z:["1111","0010","0100","1111"],star:["010","111","010"],q:["0110","1001","0010","0100","0000","0100"],bulb:["0110","1111","1111","0110","0110"]};
const BMP_COL={heart:"#ff5d82",z:"#dfe8ff",star:"#ffe14d",q:"#ffffff",bulb:"#fff27a"};
function bmp(c,b,x,y,col){ c.fillStyle=col; b.forEach((row,j)=>{for(let i=0;i<row.length;i++) if(row[i]==="1") c.fillRect(Math.round(x)+i,Math.round(y)+j,1,1);}); }
function poseOf(t){
  const s=RS, o={legL:0,legR:0,armL:0,armR:0,topX:0,face:"open",mouth:false,bx:s.bx,by:0,kx:shapeOf(s.weight)[2]*(s.stage!=="Bit"&&s.mark===0?1.08:1)*({Bulky:1.12,Lean:0.9,Pampered:1.05}[s.variant]||1),ky:1};
  const blink=(t%3800)<150, tiredFace=s.fatigue>50;
  switch(s.pose){
    case "idle": o.by=Math.floor(t/520)%2; o.topX=Math.round(Math.sin(t/700)*0.7); o.face=blink?"shut":tiredFace?"tired":"open"; break;
    case "walk": case "run": { const ph=Math.floor(t/(s.pose==="run"?90:170))%2; o.legL=ph?-1:0; o.legR=ph?0:-1; o.armL=ph?-1:0; o.armR=ph?0:-1; o.by=ph?-1:0; o.bx+=s.dir; o.face=blink?"shut":"open"; break; }
    case "happy": { const ph=Math.sin((t%500)/500*Math.PI); o.by=s.jy?0:-Math.round(ph*3); o.ky=ph<0.2?0.88:1; o.face="happy"; o.armL=o.armR=-1; break; }
    case "tired": o.by=1; o.ky=0.92; o.face="tired"; break;
    case "sad": o.by=1; o.ky=0.86; o.face="tired"; break;
    case "sit": o.by=1; o.ky=0.9; o.face=blink?"shut":"open"; break;
    case "proud": o.by=-1; o.ky=1.04; o.face="shut"; break;   // chin up, eyes shut
    case "effort": o.ky=0.88; o.bx+=Math.floor(t/60)%2?1:-1; o.face="shut"; o.armL=o.armR=-1;
      if(Math.random()<0.04) spark(s.x+rnd(-10,10),headY()+4,elFx()); break;
    case "guard": o.ky=0.9; o.armL=o.armR=-1; o.face=blink?"shut":"open"; break;
    case "sleep": o.face="shut"; o.by=1; o.ky=Math.floor(t/900)%2?0.92:0.97; break;
    case "eat": o.mouth=Math.floor(t/150)%2===0; o.by=o.mouth?1:0; o.face="happy"; break;
    case "hurt": o.bx+=Math.floor(t/50)%2?2:-2; o.face="shut"; break;
    case "dizzy": o.face="dizzy"; o.bx+=Math.round(Math.sin(t/110)*2); if(Math.random()<0.05) spark(s.x,headY()-4,"star"); break;
    case "float": o.by=-4+Math.round(Math.sin(t/300)*1.5); o.face="shut"; break;
    case "lean": o.bx+=Math.round(Math.sin(t/200)*1.5); o.ky=0.94; o.face="happy"; break;
  }
  return o;
}
function elFx(){ const e=RS.m.el1; return e==="Blaze"?"smoke":e==="Tide"?"drip":e==="Spark"?"zap":e==="Frost"?"flake":e==="Wild"?"leaf":"sweat"; }
function rLoop(t){
  if(!RS||!RS.open){ requestAnimationFrame(rLoop); return; }
  const s=RS, cv=el("r-canvas");
  // the scene keeps its width and gets taller or shorter with the room it has: extra height is sky, less height trims the sky
  // the scene fills its box: a short box trims sky, a tall box zooms in and follows the monster
  const vr=el("r-view").getBoundingClientRect(), asp=vr.width>0&&vr.height>0?vr.width/vr.height:RW/RH;
  const tall=RW/asp>RH+40, wantH=tall?RH+24:Math.max(100,Math.round(RW/asp)), wantW=tall?Math.min(RW,Math.round(wantH*asp)):RW;
  if(cv.height!==wantH) cv.height=wantH; if(cv.width!==wantW) cv.width=wantW;
  const c=cv.getContext("2d"); c.imageSmoothingEnabled=false;
  const k=rk(), extra=cv.height-RH, room=RW-cv.width; s.vExtra=extra;
  // with the smooth art on, the yard draws on its own layer underneath and this canvas only carries props and effects
  const smooth=smoothRanch(); if(smooth) c.clearRect(0,0,cv.width,cv.height);
  else { s.cam=null; const sc=el("r-scene"); if(sc) sc.style.display="none"; const ch=el("r-chibi"); if(ch) ch.style.filter=""; }
  { const go=el("r-goout"); if(go){ const on=smooth&&s.room==="barn"&&!s.busy; if(go.style.display!==(on?"block":"none")) go.style.display=on?"block":"none"; } }
  if(smooth){   // the side-scrolling ranch: the camera follows the monster, zooms in on small ones, and can be dragged to look around
    const sp=chibiSpec(null,s), hpx=sp?sp.cm/100*RANCH_PX_M:60, wide=s.bg==='shop'||s.bg==='lab'||s.props.some(p=>p.k==='npc'), Zt=s.zoomT||(wide?1:clamp(66/hpx,1,s.bg?1.1:1.8));   /* away scenes and training places stay wide so their props show */ s.zoom=s.zoom?s.zoom+(Zt-s.zoom)*0.05:Zt;
    const Z=s.zoom, vw=cv.width/Z, wx=s.x+(s.zx||0), panning=s.pan||(s.panUntil&&performance.now()<s.panUntil);
    const one=s.room||s.bg, lo=one?0:-RW, hi=Math.max(lo,(one?RW:2*RW)-vw), Lt=clamp(panning?(s.panC!=null?s.panC-vw/2:s.panL):wx-vw/2,lo,hi); s.camL=s.camL==null||s.camJump?Lt:s.camL+(Lt-s.camL)*(s.pan?1:0.08); s.camJump=false;
    s.cam={L:s.camL,Z,extra}; }
  const camT=clamp(s.x-cv.width/2,0,room); s.camX=s.camX==null?camT:s.camX+(camT-s.camX)*0.08; const camX=Math.round(clamp(s.camX,0,room));
  c.save(); if(smooth) c.setTransform(s.zoom,0,0,s.zoom,(-s.camL+(s.zx||0))*s.zoom,GROUND+extra-GROUND*s.zoom); else c.translate(-camX,extra); if(s.shake>0){ c.translate(Math.round(rnd(-2,2)),Math.round(rnd(-2,2))); s.shake--; }
  if(!(smooth&&chibiYard(s,t,cv))) drawYard(c,t);
  // props physics
  for(const p of s.props){ if(p.vx!==undefined){ p.x+=p.vx*k; p.y+=(p.vy||0)*k; p.vy=(p.vy||0)+(p.g||0)*k;
      if(p.bounce&&p.y>GROUND-3){ p.y=GROUND-3; p.vy*=-0.45; p.vx*=0.7; } if(p.k==="boulder") p.rot+=p.vx*0.09*k; }
    if(p.k==="bug"){ p.t+=k; p.x+=Math.sin(p.t/9)*0.6; p.y+=Math.cos(p.t/7)*0.4; } }
  if(s.behind) drawMonster(c,t);
  if(!s.bg&&!smooth) drawHut(c);
  if(!smooth) drawProps(c,t,false);
  if(s.visitor){ const v=s.visitor; if(performance.now()>v.until){ v.x+=0.6; if(v.x>RW+40) s.visitor=null; } else v.x=Math.max(RW-22,v.x-0.6);
    if(s.visitor&&!smooth){ if(!v.cv){ v.cv=document.createElement("canvas"); paint(v.cv,v.m.grid,v.m.pal,2); } c.drawImage(v.cv,Math.round(v.x-20),GROUND-40+(Math.floor(t/300)%2)); } }
  if(!s.behind) drawMonster(c,t);
  if(smooth){ c.save(); c.setTransform(1,0,0,1,0,extra); if(s.room||s.bg) c.globalAlpha=0; }
  if(s.weather==="Rain"&&!s.bg){ c.fillStyle="rgba(170,200,255,.7)"; for(let i=0;i<40;i++){ const x=(i*29+t/3)%RW, y=(i*47+t/2)%GROUND; c.fillRect(Math.round(x),Math.round(y),1,3);} }
  if(s.weather==="Wind"&&!s.bg){ c.fillStyle="#d9822b"; for(let i=0;i<8;i++){ const x=(i*61+t/8)%RW, y=60+(i*23)%70+Math.sin(t/300+i)*6; c.fillRect(Math.round(x),Math.round(y),2,1);} }
  if(s.weather==="A heatwave"&&!s.bg){ c.fillStyle="rgba(255,180,60,.12)"; c.fillRect(0,0,RW,RH); }
  if(smooth) c.restore();
  if(!smooth) drawProps(c,t,true);
  // particles
  s.parts=s.parts.filter(p=>p.life<p.max);
  for(const p of s.parts){ p.life+=k; p.x+=p.vx*k; p.y+=p.vy*k; p.vy+=p.g*k; if(p.kind==="z"){p.vx=Math.sin(p.life/8)*0.3;p.vy=-0.4;} if(p.kind==="heart") p.vy=-0.5; if(p.kind==="smoke") p.vy=-0.4; if(smooth) continue;
    const a=1-p.life/p.max; c.globalAlpha=Math.max(0,Math.min(1,a*1.6));
    if(BMP[p.kind]){ if(p.kind==="z"){p.vx=Math.sin(p.life/8)*0.3;p.vy=-0.4;} if(p.kind==="heart"){p.vy=-0.5;} bmp(c,BMP[p.kind],p.x-2,p.y-2,BMP_COL[p.kind]); }
    else { const col={dust:"#d9c8a8",crumb:"#e8c070",sweat:"#9fd8ff",sparkle:"#ffffff",smoke:"#7a7a80",drip:"#4aa3ff",zap:"#ffe14d",flake:"#ffffff",leaf:"#5fc46a"}[p.kind]||"#fff";
      c.fillStyle=col; const sz=p.kind==="smoke"?3:p.kind==="dust"?2:1; if(p.kind==="smoke"){p.vy=-0.4;} c.fillRect(Math.round(p.x),Math.round(p.y),sz,sz); if(p.kind==="sparkle"&&p.life%8<4){c.fillRect(Math.round(p.x)-1,Math.round(p.y),3,1);c.fillRect(Math.round(p.x),Math.round(p.y)-1,1,3);} }
    c.globalAlpha=1; }
  const h=ranchHour(); if(!smooth&&(h<6||h>=19)){ c.fillStyle="rgba(20,24,70,.28)"; c.fillRect(0,-Math.max(0,extra),RW,RH+Math.max(0,extra)); }
  c.restore();
  if(extra>0&&!smooth) c.drawImage(cv,0,extra,cv.width,1,0,0,cv.width,extra);
  requestAnimationFrame(rLoop);
}
function drawMonster(c,t){
  const s=RS; if(typeof chibiRanch==="function"&&chibiRanch(s,t)) return; if(s.hidden) return;
  if(!s.busy){ const half=s.P.N*0.42*s.P.scale; s.x=clamp(s.x,half+10,RW-half-12); }
  const o=poseOf(t), P=s.P, sc=P.scale, F=buildFrame(P,o);
  paintFrame(FC,F,s.pal||s.m.pal,sc,P.big,s.flash>0); if(s.flash>0&&s.flash<99) s.flash--;
  const w=FC.width, hgt=FC.height, baseY=(P.base+P.pad+1)*sc;
  const dx=Math.round(s.x-w/2+o.bx*sc), dy=Math.round(GROUND-baseY+o.by*sc-s.jy);
  // shadow
  const bw=(P.N*0.6)*sc*(o.kx||1); c.fillStyle="rgba(0,0,0,.22)"; c.fillRect(Math.round(s.x-bw/2),GROUND-1,Math.round(bw),3);
  if(s.ghosts){ s.trail.push([dx,dy]); if(s.trail.length>4) s.trail.shift(); c.globalAlpha=0.25; for(const [gx,gy] of s.trail.slice(0,-1)) c.drawImage(FC,gx-6,gy); c.globalAlpha=1; } else s.trail=[];
  if(s.upside){ c.save(); const vis=(P.base-P.topY+1)*sc; c.translate(dx+w/2,GROUND-vis/2); c.scale(1,-1); c.drawImage(FC,-w/2,-(P.base+P.pad+1)*sc+vis/2); c.restore(); }
  else { c.drawImage(FC,dx,dy); if(typeof drawWorn==="function") drawWorn(c,s,dx,dy,o); }
  if(s.injured&&!s.upside){ const hx=Math.round(s.x+P.N*sc*0.15), hy=Math.round(dy+(P.topY+P.pad+1)*sc+o.by*0); c.fillStyle="#fff"; c.fillRect(hx-3,hy,7,3); c.fillRect(hx-1,hy-2,3,7); c.fillStyle="#e2483f"; c.fillRect(hx,hy+1,1,1); }
  s.bbox=[dx+P.pad*sc,dy+(P.topY+P.pad)*sc,dx+w-P.pad*sc,dy+baseY];
}
function drawYard(c,t){
  if(RS.bg&&typeof drawBg==="function"){ drawBg(c,t); return; }
  const s=RS, season=Math.floor((PLAYER.week%48)/12), h=ranchHour();
  const night=h<6||h>=19, dusk=h>=17&&h<19;
  const sky=night?["#0f1430","#1a2150","#27306a"]:dusk?["#f08a5d","#f6b07a","#ffd6a5"]:["#6fbbef","#97d0f5","#c4e7ff"];
  for(let i=0;i<3;i++){ c.fillStyle=sky[i]; c.fillRect(0,i*30,RW,i===2?100:30); }
  if(night){ c.fillStyle="#fff"; for(let i=0;i<24;i++){ const x=(i*53)%RW, y=(i*29)%70; if((t/600+i)%7>0.6) c.fillRect(x,y,1,1);} const sy=Math.max(14,8-(RS.vExtra||0)); if(sy<60){ c.fillStyle="#f4f1d0"; c.fillRect(200,sy,9,9); } c.fillStyle="#0f1430"; c.fillRect(204,13,7,7); }
  else { const sy=Math.max(14,8-(RS.vExtra||0)); if(sy<60){ c.fillStyle=dusk?"#ffb347":"#fff3a0"; c.fillRect(196,sy,12,12); } }
  // hills
  c.fillStyle=SEASON_COL.hill[season]; for(let x=0;x<RW;x++){ const y=Math.round(104+Math.sin(x/23)*6+Math.sin(x/9)*2); c.fillRect(x,y,1,GROUND-y); }
  // ground
  c.fillStyle=SEASON_COL.ground[season]; c.fillRect(0,GROUND-14,RW,RH-GROUND+14);
  c.fillStyle="rgba(0,0,0,.08)"; for(let i=0;i<30;i++){ const x=(i*37)%RW, y=GROUND-10+(i*13)%34; c.fillRect(x,y,2,1); c.fillRect(x+1,y-1,1,1); }
  // fence
  c.fillStyle="#b88b5a"; c.fillRect(80,GROUND-30,160,2); c.fillRect(80,GROUND-22,160,2); for(let x=84;x<RW;x+=16) c.fillRect(x,GROUND-34,3,22);
  // tree
  c.fillStyle="#6b4428"; c.fillRect(214,GROUND-48,6,38);
  const leaf=SEASON_COL.leaf[season];
  if(leaf){ c.fillStyle=leaf; for(let j=-10;j<=10;j++){ const w=Math.round(Math.sqrt(100-j*j)*1.4); c.fillRect(217-w,GROUND-62+j,w*2,1);} if(season===0){ c.fillStyle="#ffc2dc"; for(const [bx,by] of [[205,-68],[212,-60],[221,-69],[228,-58],[208,-55],[217,-64],[225,-52],[203,-60],[214,-71],[230,-63]]) c.fillRect(bx,GROUND+by,2,2);} }
  else { c.fillStyle="#6b4428"; c.fillRect(206,GROUND-60,10,2); c.fillRect(218,GROUND-66,10,2); c.fillStyle="#fff"; c.fillRect(206,GROUND-61,10,1); c.fillRect(218,GROUND-67,10,1); }
  if(season===3){ c.fillStyle="#fff"; for(let i=0;i<20;i++){ const x=(i*41+t/40)%RW, y=(i*23+t/25)%GROUND; c.fillRect(Math.round(x),Math.round(y),1,1);} }
  // assistant
  const ax=HELPX, ay=GROUND; c.fillStyle="#2b2b33"; c.fillRect(ax+1,ay-7,2,7); c.fillRect(ax+5,ay-7,2,7);
  c.fillStyle="#3a7bd5"; c.fillRect(ax,ay-16,8,9); c.fillStyle="#f1c27d"; c.fillRect(ax+1,ay-23,6,7); c.fillStyle="#4a2c1a"; c.fillRect(ax+1,ay-24,6,2); c.fillRect(ax,ay-23,1,3);
  c.fillStyle="#222"; c.fillRect(ax+4,ay-20,1,1); c.fillRect(ax+6,ay-20,1,1);
}
function drawHut(c){
  const x=4,w=40,top=GROUND-40;
  c.fillStyle="#a0663b"; c.fillRect(x,top+12,w,28);
  c.fillStyle="#8a5532"; for(let y=top+16;y<GROUND;y+=6) c.fillRect(x,y,w,1);
  c.fillStyle="#7a3b2a"; for(let j=0;j<14;j++) c.fillRect(x-3+j,top+12-j,w+6-j*2,1);
  c.fillStyle="#3a2418"; c.fillRect(x+14,top+22,12,18);
  if(RS.hidden){ c.fillStyle="#5a3a28"; c.fillRect(x+16,top+26,8,6); }
  // bowl
  c.fillStyle="#d14f3c"; c.fillRect(BOWLX,GROUND-4,12,4); c.fillRect(BOWLX+1,GROUND-1,10,1);
  const bowl=RS.props.find(p=>p.k==="bowl"); if(bowl&&bowl.food){ c.fillStyle=bowl.food; c.fillRect(BOWLX+1,GROUND-6,10,2); }
}
function drawProps(c,t,front){
  for(const p of RS.props){
    if(typeof drawProp2==="function"&&drawProp2(c,p,t,front)) continue;
    if(p.k==="boulder"&&!front){ const r=p.r; for(let j=-r;j<=r;j++){ const w=Math.round(Math.sqrt(r*r-j*j)); for(let i=-w;i<=w;i++){ const sh=((i*Math.cos(p.rot)-j*Math.sin(p.rot))>3)?"#6f6a64":(j<-4?"#b8b2aa":"#958f88"); c.fillStyle=sh; c.fillRect(Math.round(p.x)+i,Math.round(p.y)-r+j,1,1);} } }
    if(p.k==="box"&&!front){ c.fillStyle="#b07a45"; c.fillRect(Math.round(p.x)-6,Math.round(p.y)-10,12,10); c.fillStyle="#7a5230"; c.fillRect(Math.round(p.x)-6,Math.round(p.y)-10,12,1); c.fillRect(Math.round(p.x)-1,Math.round(p.y)-9,2,9);
      if(p.open){ c.fillStyle="#b07a45"; c.fillRect(Math.round(p.x)-7,Math.round(p.y)-16,3,7); } else { c.fillStyle="#d79a5a"; c.fillRect(Math.round(p.x)-7,Math.round(p.y)-12,14,2);} }
    if(front&&(p.k==="ball"||p.k==="snack")){ const r=p.r||2; c.fillStyle=p.c; c.fillRect(Math.round(p.x)-r,Math.round(p.y)-r,r*2,r*2); c.fillStyle="rgba(255,255,255,.6)"; c.fillRect(Math.round(p.x)-r+1,Math.round(p.y)-r,1,1); }
    if(front&&p.k==="ring"){ c.strokeStyle="rgba(255,240,160,"+(1-p.r/28)+")"; c.lineWidth=1; for(let a=0;a<64;a++){ const x=Math.round(p.x+Math.cos(a/64*6.283)*p.r), y=Math.round(p.y+Math.sin(a/64*6.283)*p.r*0.5); c.fillStyle=c.strokeStyle; c.fillRect(x,y,1,1);} }
    if(front&&p.k==="bug"){ c.fillStyle="#2a2a2a"; c.fillRect(Math.round(p.x),Math.round(p.y),2,1); c.fillStyle=(Math.floor(t/80)%2)?"#ffffff":"#cfe8ff"; c.fillRect(Math.round(p.x)-1,Math.round(p.y)-1,1,1); c.fillRect(Math.round(p.x)+2,Math.round(p.y)-1,1,1); }
  }
}
