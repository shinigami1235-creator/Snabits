/* The test arena: open the game with #arena at the end of the address to try the new real-time fight on a phone.
   Pick your family and the opponent's, then walk with the arrows, scroll the move list, and tap the gold move to use it.
   Needs arena.js and the game's art (chibi.js, chibi-hook.js). Nothing here touches the save. */
let AT=null;
const AT_RC={Close:"#ff8a7a",Near:"#ffb35c",Mid:"#8fd3ff",Far:"#c7a6ff",Any:"#c9cbd6"};

function atStyle(){
  if(document.getElementById("at-style")) return;
  const st=document.createElement("style"); st.id="at-style";
  st.textContent=`#atest{position:fixed;inset:0;background:#14151d;z-index:120;color:#e8e9f2;font-family:var(--pix),system-ui;display:flex;flex-direction:column;user-select:none;-webkit-user-select:none;touch-action:manipulation}
#atest .btn{background:#262836;border:2px solid #3a3d52;border-radius:12px;display:flex;align-items:center;justify-content:center;color:#e8e9f2;font:inherit;font-weight:700}
#atest .btn:active,#atest .btn.on{background:#3a3d52}
#atest .pick{padding:20px 14px;overflow:auto}#atest .pick h2{font-size:20px;margin:6px 0 4px}#atest .pick p{color:#8b8fa8;font-size:13px;margin:0 0 10px}
#atest .fams{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:14px}#atest .fams .btn{height:44px;font-size:13px}#atest .fams .btn.on{border-color:#ffc93c;color:#ffc93c}
#atest .go{height:54px;width:100%;font-size:17px;background:#ffc93c;color:#14151d;border-color:#ffc93c;margin-top:6px}
#atest .scr{position:relative;flex:1 1 auto;min-height:260px;padding-top:var(--safe-t,0px);background:#1b1630;overflow:hidden}
#atest .scr canvas{position:absolute;left:0;right:0;top:var(--safe-t,0px);width:100%;display:block}
#atest .scr::after{content:"";position:absolute;left:0;right:0;top:0;height:calc(var(--safe-t,0px) + 56px);background:linear-gradient(rgba(20,21,29,.7),transparent);pointer-events:none}
#atest .ttl{position:absolute;z-index:1;left:0;right:0;top:calc(var(--safe-t,0px) + 54px);text-align:center;font-size:12px;font-weight:700;color:#fff;text-shadow:0 1px 3px #14151d;pointer-events:none}
#atest .htop{position:absolute;z-index:1;left:50%;width:54px;margin-left:-27px;top:calc(var(--safe-t,0px) + 8px);pointer-events:none}
#atest .clock2{font:700 22px var(--pix),system-ui;color:#ffc93c;background:rgba(20,21,29,.85);border:2px solid #ffc93c;border-radius:10px;text-align:center;padding:4px 0}
#atest .hbot{position:absolute;left:4px;right:4px;bottom:4px;display:grid;grid-template-columns:1fr 62px 1fr;gap:4px;pointer-events:none}
#atest .side{background:rgba(20,21,29,.88);border:2px solid #3a3d52;border-radius:10px;padding:4px}
#atest .mv{font-size:12px;font-weight:700;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-height:16px}#atest .foe .mv{color:#ffb4a8}
#atest .strip{display:flex;gap:3px;margin-top:3px}#atest .strip .sc{flex:1}
#atest .hbot.atsw .me{order:3}#atest .hbot.atsw .mid{order:2}#atest .hbot.atsw .foe{order:1}#atest .hbot.atsw .strip{flex-direction:row-reverse}#atest .hbot.atsw .mid b{flex-direction:row-reverse}
#atest .hbot.atsw .me .fob i{left:auto;right:0}#atest .hbot.atsw .foe .fob i{right:auto;left:0}#atest .hbot.flash{animation:atsw .35s}@keyframes atsw{0%{opacity:.2}100%{opacity:1}}
#atest .sc{position:relative;height:38px;border-radius:7px;background:#232533;border-top:3px solid var(--rc);display:flex;align-items:center;justify-content:center;color:#7d8199}
#atest .sc svg{width:20px;height:20px}#atest .sc i{position:absolute;right:2px;bottom:0;font-style:normal;font-size:8px;color:#ffc93c;font-weight:700}#atest .sc.none{opacity:.35}
#atest .sc.lit{background:#ffc93c;color:#14151d}#atest .sc.lit i{color:#14151d}#atest .sc.foe.lit{background:#ff8a7a}
#atest .sc.lit::after{content:"";position:absolute;left:50%;bottom:-8px;margin-left:-5px;border:5px solid transparent;border-top-color:#fff}
#atest .atnear{position:absolute;left:0;top:0;display:flex;gap:5px;pointer-events:none;z-index:2}
#atest .atnear .ni{position:relative;width:32px;height:32px;border-radius:9px;background:#f3e6c6;color:#3a2a18;border:2.5px solid var(--rc);box-shadow:0 3px 0 rgba(60,40,20,.45);display:flex;align-items:center;justify-content:center;opacity:.35;filter:grayscale(.85)}
#atest .atnear .ni.reach{opacity:.6;filter:grayscale(.3)}#atest .atnear .ni.ok{opacity:1;filter:none;background:#fff8e6;box-shadow:0 3px 0 rgba(60,40,20,.45),0 0 10px var(--rc)}#atest .atnear .ni.here{transform:translateY(-4px)}
#atest .atnear .ni.none{opacity:.15}#atest .atnear .ni svg{width:22px;height:22px}
#atest .atnear .ni b{position:absolute;right:-6px;bottom:-6px;min-width:14px;padding:0 2px;border-radius:7px;background:#14151d;color:#fff;font:700 9px system-ui;text-align:center;line-height:13px}
#atest .atnear .ni.rest b{color:#8fb8ff}
#atest .hbot .strip,#atest .hbot .fob{display:none}   /* the move icons sit under your Snabit now, and focus under each HP bar */
#atest .fob{height:7px;border-radius:4px;background:#262836;margin-top:6px;position:relative;overflow:hidden}
#atest .fob i{position:absolute;top:0;bottom:0;left:0;background:linear-gradient(#ffd75a,#f2a92c)}#atest .foe .fob i{left:auto;right:0}
#atest .fob .need{position:absolute;top:0;bottom:0;width:2px;background:#fff}
#atest .mid{background:rgba(20,21,29,.88);border:2px solid #3a3d52;border-radius:10px;display:flex;flex-direction:column;justify-content:center;gap:4px;padding:3px 2px}
#atest .mid div{display:flex;flex-direction:column;align-items:center;line-height:1.05}#atest .mid span{font-size:9px;color:#8b8fa8;font-weight:700}
#atest .mid b{display:flex;gap:6px;font-size:13px}#atest .mid b em{font-style:normal;color:#ffb4a8}#atest .mid .ok{color:#ffc93c}
#atest .ctl3{display:grid;grid-template-columns:repeat(4,1fr);grid-template-rows:56px 64px;gap:6px;padding:8px 12px calc(env(safe-area-inset-bottom,0px) + 10px);background:#14151d}
#atest .ctl3 .btn{font-size:20px}#atest .ctl3 .walk{font-size:26px}#atest .ctl3 svg{width:24px;height:24px}#atest .ctl3 .off{opacity:.35}#atest .ctl3 .on{border-color:#ffc93c;color:#ffc93c}
#atest .atk{grid-column:2/4;flex-direction:column;gap:1px;background:#ffc93c;color:#14151d;border-color:#ffc93c;font-size:16px}#atest .atk small{font-size:10px;font-weight:600;opacity:.8}
#atest .ctl3 .btn:disabled{opacity:.3}#atest .ctl3 .dodge{position:relative;isolation:isolate}#atest .ctl3 .dodge::before{content:"";position:absolute;inset:3px;border-radius:inherit;z-index:-1;background:conic-gradient(rgba(143,211,255,.55) var(--cd,360deg),rgba(20,16,30,.45) 0)}#atest .ctl3 .dodge.cool{filter:saturate(.5)}
#atest .atk.poor{background:#3a3d52;color:#ff8a7a;border-color:#ff8a7a}#atest .atk.wait{filter:saturate(.4) brightness(.75)}
#atest .atk.no{animation:atno .3s}@keyframes atno{25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}
#atest .res{position:absolute;left:16px;right:16px;top:30%;background:#1d1f2b;border:2px solid #ffc93c;border-radius:14px;padding:16px;text-align:center}
#atest .res h2{margin:0 0 6px;color:#ffc93c}#atest .res .row{display:flex;gap:8px;margin-top:12px}#atest .res .btn{flex:1;height:46px}`;
  document.head.appendChild(st);
}

/* Practice battle, from the title screen or #arena. Your side can be a family preset, a Snabit from your ranch as it is now,
   or a fresh scan trained up to level 30. Nothing here touches the save. */
let AT_PICK={me:{kind:"fam",fam:"Chomp"},foe:"Random"};
function openArenaTest(){
  atStyle();
  let d=document.getElementById("atest"); if(!d){ d=document.createElement("div"); d.id="atest"; document.body.appendChild(d); }
  d.style.display="flex"; window.PRACTICE=false;
  const fams=Object.keys(FAM_MOVES), pick=AT_PICK, roster=(typeof PLAYER!=="undefined"&&PLAYER&&PLAYER.roster?PLAYER.roster:[]).map(atRanchOf);
  const on=q=>JSON.stringify(q)===JSON.stringify(pick.me)?"on":"";
  const draw=()=>{ d.innerHTML=`<div class="pick"><h2>Practice battle</h2><p>Pick who fights. Presets and scans fight at level 30 with every family move learned and your own Snabits fight as they are now. Nothing here touches your save.</p>
    ${roster.length?`<h2 style="font-size:15px">Your Snabits</h2><div class="fams" id="at-ros">${roster.map((s,k)=>`<button class="btn ${on({kind:"ros",k})}" data-k="${k}" style="font-size:12px">${typeof displayName==="function"?displayName(s):s.m.name}<br>Lv ${s.level}</button>`).join("")}</div>`:""}
    <h2 style="font-size:15px">A new scan</h2><div class="fams"><button class="btn ${pick.me.kind==="scan"?"on":""}" id="at-scan" style="grid-column:1/5">${pick.me.kind==="scan"?`${pick.me.m.name} at level 30 · scan again`:"Scan a photo"}</button></div>
    <h2 style="font-size:15px">Presets</h2><div class="fams" id="at-me">${fams.map(f=>`<button class="btn ${on({kind:"fam",fam:f})}" data-f="${f}">${f}</button>`).join("")}</div>
    <h2 style="font-size:15px">Opponent</h2><div class="fams" id="at-foe">${["Random",...fams].map(f=>`<button class="btn ${f===pick.foe?"on":""}" data-f="${f}">${f}</button>`).join("")}</div>
    <button class="btn go" id="at-go">Fight</button><button class="btn" id="at-quit" style="width:100%;height:44px;margin-top:8px">Back to the title</button></div>`;
    d.querySelectorAll("#at-ros [data-k]").forEach(b=>b.onclick=()=>{ pick.me={kind:"ros",k:+b.dataset.k}; draw(); });
    d.querySelectorAll("#at-me [data-f]").forEach(b=>b.onclick=()=>{ pick.me={kind:"fam",fam:b.dataset.f}; draw(); });
    d.querySelectorAll("#at-foe [data-f]").forEach(b=>b.onclick=()=>{ pick.foe=b.dataset.f; draw(); });
    document.getElementById("at-scan").onclick=()=>{ window.PRACTICE=true; d.style.display="none"; if(typeof obShow==="function") obShow(false); openScope(); };
    document.getElementById("at-go").onclick=()=>atStart(pick.me,pick.foe);
    document.getElementById("at-quit").onclick=()=>{ atStop(); d.style.display="none"; if(/arena/.test(location.hash)) history.replaceState(null,"",location.pathname); if(typeof showTitle==="function") showTitle(); }; };
  atStop(); draw();
}
/* a roster entry as a full ranch state: the one open now, or rebuilt from its save */
const atRanchOf=e=>typeof RS!=="undefined"&&RS&&RS.id===e.id?RS:newRanch(e);
/* the scan card's button for practice: back to the picker with this Snabit chosen */
function atFromScan(m){ window.PRACTICE=false; AT_PICK.me={kind:"scan",m}; if(typeof camStop==="function") try{ camStop(); }catch(e){} openArenaTest(); }
/* a fighter from a pick: a family preset, a ranch Snabit as it is, or a monster trained up to level 30 */
function atMake(src,R,level,grade){
  if(typeof src==="string") src=src==="Random"?{kind:"fam",fam:Object.keys(FAM_MOVES)[Math.floor(R()*Object.keys(FAM_MOVES).length)]}:{kind:"fam",fam:src};
  if(src.kind==="ros"){ const s=PLAYER.roster[src.k]&&atRanchOf(PLAYER.roster[src.k]); if(s){ const fm=fightMon(s), f=makeFighter(fm,s.equip,s.level); f.family=s.m.family;
    f.moves=arMoves(s.m.family,s.level,(s.skillsKnown||s.equip||[]).filter(n=>SKILLS[n]),s.m.el1,s.famMoves||[]); f.name=typeof displayName==="function"?displayName(s):f.name; return {f,spec:chibiSpec(fm),level:s.level,grade:s.grade}; } src={kind:"fam",fam:"Chomp"}; }
  // a ranch Snabit's opponent matches its level and grade; presets and scans fight at level 30 with grade B training
  const lv=level||30, g=grade||"B", earned=grade?undefined:260; let o;
  if(src.kind==="scan") o=gradedOpponent(g,lv,R,null,earned,src.m);
  else o=gradedOpponent(g,lv,R,null,earned,randomOpponent(R,src.fam));
  const f=makeFighter(o.fm,o.skills,lv); f.family=o.m.family; f.moves=arMoves(o.m.family,lv,o.m.pool.filter(n=>SKILLS[n].lv<=lv),o.m.el1);
  if(src.kind==="scan") f.name=src.m.name;
  return {f,o,spec:typeof chibiSpec==="function"?chibiSpec(o.fm):null,level:lv};
}
/* the fight plays itself on the Snabit's habits: Auto fights, and the test drivers */
function atSetAuto(on){ if(!AT||!AT.ar) return; AT.auto=!!on; AT.ar.p[0].ai=on?"smart":"human"; }
function atStop(){ if(AT){ cancelAnimationFrame(AT.raf); AT=null; } }
function atStart(meFam,foeFam){   // picks: see atMake
  atStop(); const R=Math.random, A=atMake(meFam,R), B=atMake(foeFam,R,A.level,A.grade);
  atBegin(A,B,{me:meFam,foe:foeFam,rand:R});
}
/* the fight screen for any two sides. opts: mode ("control" or "auto"), title, rand, noDraw, mus, wild, onEnd(result) for the game's own fights */
/* The punch poses reach out to the drawing's right, but in the arena the opponent sits on the drawing's left, so Haymaker
   and the other punches swung away from the target (Gid, 15 Nov 2026). These poses get their arms swapped and their lean turned. */
const AT_FWD=new Set(["punch","punchwind"]);
function atFace(P){ const Q=typeof P==="string"?CHIBI.blend(P,P,1):P; return {...Q,arm:[Q.arm[1],Q.arm[0]],lean:-(Q.lean||0),tilt:-(Q.tilt||0)}; }
function atBegin(A,B,opts){
  atStop(); atStyle(); let dv=document.getElementById("atest"); if(!dv){ dv=document.createElement("div"); dv.id="atest"; document.body.appendChild(dv); } dv.style.display="flex";
  const R=opts.rand||Math.random, meFam=opts.me, foeFam=opts.foe, auto=opts.mode==="auto", DUEL=opts.duel!=null?!!opts.duel:typeof duelOn==="function"&&duelOn(), ar=opts.team?new TeamDuel(opts.team[0].map(X=>X.f),opts.team[1].map(X=>X.f),R,[auto?"smart":"human","smart"]):new (DUEL?Duel:Arena)(A.f,B.f,R,[auto?"smart":"human","smart"]); ar.live=true; ar.noDraw=!!opts.noDraw; if(opts.foeHp!=null) ar.p[1].hp=Math.max(1,Math.round(ar.p[1].maxhp*opts.foeHp));   // a tag team: the next Snabit steps in against what the last one left   // each move pauses the fight while it plays
  const order=["Close","Near","Mid","Far","Any"];
  const moves=A.f.moves.slice().sort((a,b)=>order.indexOf(a.range)-order.indexOf(b.range)||a.cost-b.cost);
  AT={ar,A,B,moves,auto:false,last:performance.now(),acc:0,te:0,freeze:0,trauma:0,raf:0,side:[A.spec,B.spec].map(spec=>({spec,x:null,shown:"idle",from:"idle",t0:0,dir:1})),fx:[],done:false,me:meFam,foe:foeFam,opts};
  CB.parts=[]; CB.puffs=[];
  AT.special=[A,B].map(X=>{ const t=X.f.moves.filter(m=>m.dmg>=70).sort((a,b)=>b.dmg-a.dmg)[0]; return t?t.name:null; });
  AT.rings=[]; AT.stars=[]; AT.strikes=[]; AT.streams=[]; AT.sp=[];
  // each range has its own box; ▲ ▼ swap which of that range's moves sits in the selected box. Moves usable at any range join every box's list
  AT.lists={}; AT.idx={}; const hits=m=>m.dmg&&!m.swap?0:1; for(const b of AR.BANDS){ AT.lists[b]=moves.filter(m=>m.range===b).sort((x,y)=>hits(x)-hits(y)).concat(moves.filter(m=>m.range==="Any").sort((x,y)=>(x.dmg?0:1)-(y.dmg?0:1))); AT.idx[b]=0; }   // a range shows a move that hits first; swaps, guards and steps sit after (Gid, 20 Nov 2026)
  // the opponent's strongest move at each range, so you can see where it's dangerous
  AT.foeBest={}; for(const b of AR.BANDS){ const c=B.f.moves.filter(m=>m.range===b&&m.dmg).sort((x,y)=>y.dmg*(y.hits||1)*y.acc-x.dmg*(x.hits||1)*x.acc); AT.foeBest[b]=c[0]||null; }
  const d=document.getElementById("atest");
  // MR2's way: each Snabit's four range cells sit on the fight screen and meet in the middle, Close at the centre.
  // ◀ ▶ walk left and right on screen. After a swap the two really trade places, and your row and numbers move to your side.
  const cells=side=>(side?AR.BANDS:AR.BANDS.slice().reverse()).map(b=>`<div class="sc${side?" foe":""}" style="--rc:${AT_RC[b]}" id="at-${side?"f":"y"}-${b}"></div>`).join("");
  d.innerHTML=`<div class="scr"><canvas id="at-cv"></canvas><div class="atnear" id="at-near"></div>
      <div class="htop"><div class="clock2" id="at-clock">60</div></div>${opts.title?`<div class="ttl">${opts.title}</div>`:""}
      <div class="hbot" id="at-hbot"><div class="side me"><div class="mv" id="at-mv0"></div><div class="strip">${cells(0)}</div><div class="fob" id="at-fb0"><i id="at-fo0"></i><span class="need" id="at-need"></span></div></div>
        <div class="mid"><div><span>Hit</span><b><i id="at-hit0"></i><em id="at-hit1"></em></b></div><div><span>Focus</span><b><i id="at-fn0"></i><em id="at-fn1"></em></b></div></div>
        <div class="side foe"><div class="mv" id="at-mv1"></div><div class="strip">${cells(1)}</div><div class="fob"><i id="at-fo1"></i></div></div></div></div>
    <div class="ctl3"><button class="btn walk" id="at-l" aria-label="Walk left">◀</button>
      <button class="btn arr" id="at-up" aria-label="Previous move for this range">▲</button><button class="btn arr" id="at-dn" aria-label="Next move for this range">▼</button><button class="btn walk" id="at-r" aria-label="Walk right">▶</button>
      <button class="btn ico dodge" id="at-dodge" aria-label="Dodge">${AT_ICON.out}</button><button class="btn atk" id="at-atk"><span id="at-atk-n">Attack</span><small id="at-atk-c"></small></button><button class="btn ico" id="at-shove" aria-label="Shove">${AT_ICON.shove}</button></div>`;
  const hold=(id,dir)=>{ const b=document.getElementById(id), on=e=>{ e.preventDefault(); ar.p[0].wantDir=dir; b.classList.add("on"); }, off=()=>{ if(ar.p[0].wantDir===dir) ar.p[0].wantDir=0; b.classList.remove("on"); };
    b.addEventListener("pointerdown",on); b.addEventListener("pointerup",off); b.addEventListener("pointercancel",off); b.addEventListener("pointerleave",off); };
  if(!DUEL){ hold("at-l",-1); hold("at-r",1); }
  document.getElementById("at-shove").onclick=()=>ar.shove(ar.p[0]);
  document.getElementById("at-dodge").onclick=()=>{ if(!ar.dodge(ar.p[0])){ const k=document.getElementById("at-dodge"); k.classList.remove("no"); void k.offsetWidth; k.classList.add("no"); } };
  // ▲ ▼ change the move for the range you're standing in; Attack uses it
  const cyc=dirn=>{ const b=ar.band(), n=AT.lists[b].length; if(!n) return; AT.idx[b]=((AT.idx[b]+dirn)%n+n)%n; AT.rowsHtml=null; atRows(); };
  document.getElementById("at-up").onclick=()=>cyc(-1); document.getElementById("at-dn").onclick=()=>cyc(1);
  if(!DUEL) document.getElementById("at-atk").onclick=()=>{ const b=ar.band(), m=AT.lists[b][AT.idx[b]]; if(!m) return;
    if(!ar.start(ar.p[0],m)){ const k=document.getElementById("at-atk"); k.classList.remove("no"); void k.offsetWidth; k.classList.add("no"); } };
  if(DUEL) atDuelControls(ar);
  atRows(); atSize();
  // Auto plays it for you on your Snabit's habits; Skip runs it at four times the speed
  if(auto){ atSetAuto(true);
    for(const id of ["at-l","at-r","at-up","at-dn","at-atk","at-dodge"]) document.getElementById(id).disabled=true;
    const sk=document.getElementById("at-shove"); sk.innerHTML="Skip ▸▸"; sk.style.fontSize="14px"; sk.onclick=()=>{ AT.fast=!AT.fast; sk.classList.toggle("on",AT.fast); }; }
  AT.raf=requestAnimationFrame(atLoop);
}
/* turn-based duel controls (Gid, 28 Nov 2026): ◀ ▶ take one step, Wait rests for focus, Attack uses the move picked with ▲ ▼.
   Each pick is locked in until both sides have picked and the turn has played out */
function atDuelControls(ar){
  const moves=ar.p[0].f.moves;
  const hits=m=>m.dmg&&!m.swap?0:1; for(const b of AR.BANDS){ AT.lists[b]=moves.filter(m=>duUse(m).includes(b)).sort((x,y)=>hits(x)-hits(y)); AT.idx[b]=0; }
  const no=id=>{ const k=document.getElementById(id); k.classList.remove("no"); void k.offsetWidth; k.classList.add("no"); };
  const pick=(id,o)=>{ if(!ar.choose(0,o)) no(id); else if(AT.opts&&AT.opts.net&&typeof nSend==="function") nSend({t:"dpick",r:ar.round,o:{k:o.k,m:o.m&&o.m.name,j:o.j,n:o.n,aim:o.aim}}); };
  // steps are taps on the floor: in front of your Snabit steps forward, behind it steps back. The left button is Guard
  const gd=document.getElementById("at-l"); gd.className="btn"; gd.dataset.ic="Guard"; gd.innerHTML="<span>Guard</span>"; gd.style.fontSize="14px"; gd.setAttribute("aria-label","Guard"); gd.onclick=()=>pick("at-l",{k:"guard"});
  const rt=document.getElementById("at-r"); rt.style.visibility="hidden";
  // taps on the floor: one square to step, two to leap, and a square behind the foe to push it that far with the selected move
  const cv=document.getElementById("at-cv"); cv.onpointerdown=e=>{ if(!AT||!AT.inv||!ar.needs(0)||ar.turn) return; const r=cv.getBoundingClientRect(), pt=AT.inv.transformPoint(new DOMPoint((e.clientX-r.left)*AT.dpr,(e.clientY-r.top)*AT.dpr));
    const t=Math.floor((pt.x-70)/DU_TW), me=ar.cell[0], foe=ar.cell[1], dir=Math.sign(foe-me)||1; if(t<0||t>=DU.CELLS||t===me) return;
    const pm=atPushMove(ar);
    if(Math.sign(t-foe)===dir&&pm){ pick("at-cv",{k:"act",m:pm,aim:Math.min(2,Math.abs(t-foe))}); return; }
    if(t===foe) return; const n=Math.abs(t-me); if(n>2) return; pick("at-cv",{k:Math.sign(t-me)===dir?"fwd":"back",n}); };
  AT.foeBest={}; for(const b of AR.BANDS){ const c=ar.p[1].f.moves.filter(m=>duUse(m).includes(b)&&m.dmg).sort((x,y)=>y.dmg*(y.hits||1)*y.acc-x.dmg*(x.hits||1)*x.acc); AT.foeBest[b]=c[0]||null; }
  const w=document.getElementById("at-dodge"); w.className="btn"; w.innerHTML="Wait"; w.setAttribute("aria-label","Wait"); w.style.fontSize="14px"; w.onclick=()=>pick("at-dodge",{k:"wait"});
  const sh=document.getElementById("at-shove"); if(!(AT.opts&&AT.opts.mode==="auto")){ if(ar.teams){ sh.className="btn"; sh.dataset.ic="Team"; sh.innerHTML="<span>Team</span>"; sh.style.fontSize="14px"; sh.onclick=()=>atBench(false); } else sh.style.display="none"; }
  document.getElementById("at-atk").onclick=()=>{ const b=ar.band(), m=AT.lists[b][AT.idx[b]]; if(!m) { no("at-atk"); return; } pick("at-atk",{k:"act",m}); };
  const top=document.querySelector("#atest .htop"); if(top&&!document.getElementById("at-g0")) top.insertAdjacentHTML("beforeend",`<div class="dugauge"><b id="at-gn0"></b><span><i id="at-g0"></i></span><span><i id="at-g1"></i></span><b id="at-gn1"></b></div><div class="dulast" id="at-last"></div>`);
  if(!document.getElementById("du-css")){ const st=document.createElement("style"); st.id="du-css"; st.textContent=`#atest .dugauge{display:flex;gap:6px;justify-content:center;align-items:center;margin-top:4px}#atest .dugauge b{font-size:11px;color:#fff;text-shadow:0 1px 2px #000;min-width:44px}#atest .dugauge b:first-child{text-align:right}#atest .dulast{white-space:nowrap;font-size:11px;color:#fff;text-shadow:0 1px 2px #000;text-align:center;margin-top:2px;min-height:13px}#atest .dugauge span{width:64px;height:6px;border-radius:3px;background:rgba(0,0,0,.35);overflow:hidden}#atest .dugauge i{display:block;height:100%;width:0;background:#ffc93c;transition:width .3s}#atest .dugauge span+span i{background:#ff7a7a}#atest .ctl3.dubusy .btn{opacity:.45}#at-bench{position:absolute;left:12px;right:12px;bottom:12px;z-index:30;background:rgba(20,16,30,.94);border-radius:16px;padding:12px;display:grid;grid-template-columns:1fr 1fr;gap:8px}#at-bench .bq{grid-column:1/-1;color:#fff;font-weight:700;font-size:15px}#at-bench .btn{height:auto;padding:8px;display:flex;flex-direction:column;align-items:flex-start;font-size:14px}#at-bench small{opacity:.75;font-size:12px}`; document.head.appendChild(st); }
}
/* team duel: the bench, as this turn's pick or forced after a knockout */
function atBench(forced){
  const ar=AT.ar, scr=document.querySelector("#atest .scr"); if(!scr||!ar.teams) return; let d=document.getElementById("at-bench");
  if(!forced&&!ar.needs(0)) return;
  if(!d){ d=document.createElement("div"); d.id="at-bench"; scr.appendChild(d); }
  const T=AT.opts.team[0], rows=ar.bench(0).map(({j,q})=>`<button class="btn" data-j="${j}"><b>${T[j].f.name}</b><small>${Math.max(0,Math.round(q.hp))}/${q.maxhp} HP${q.st?" · "+q.st.name:""}</small></button>`).join("");
  d.innerHTML=`<div class="bq">${forced?`${ar.p[0].f.name} is down. Who goes in?`:"A swap takes this turn."}</div>${rows}${forced?"":`<button class="btn" data-x="1">Back</button>`}`;
  d.dataset.forced=forced?"1":"";
  d.querySelectorAll("[data-j]").forEach(b=>b.onclick=()=>{ const j=+b.dataset.j; if(forced?ar.replace(0,j):ar.choose(0,{k:"swap",j})) d.remove(); else if(forced&&!(ar.need&&ar.need.includes(0))) d.remove(); });
  const x=d.querySelector("[data-x]"); if(x) x.onclick=()=>d.remove();
}
function atSwapIn(e){
  const ar=AT.ar, T=AT.opts.team[e.i][e.j], S=AT.side[e.i]; S.spec=T.spec; S.shown="idle"; S.from="idle"; S.pose=null; S.anim=null; S.ko=null; S.hop={t0:AT.te,h:22};
  if(e.i===0) atDuelControls(ar);
  else { AT.foeBest={}; for(const b of AR.BANDS){ const c=T.f.moves.filter(m=>duUse(m).includes(b)&&m.dmg).sort((x,y)=>y.dmg*(y.hits||1)*y.acc-x.dmg*(x.hits||1)*x.acc); AT.foeBest[b]=c[0]||null; } }
  AT.special[e.i]=(()=>{ const t=T.f.moves.filter(m=>m.dmg>=70).sort((a,b)=>b.dmg-a.dmg)[0]; return t?t.name:null; })();
  AT.rowsHtml=null; if(typeof atSfx==="function") atSfx("step");
}
/* the duel floor (Gid, 4 Dec 2026): six squares, the reach of the selected move in yellow from where your Snabit stands,
   the opponent's strongest move at this distance in faint red, arrows on the squares you can tap to step to, and the
   square a foe stepped away from when a move falls short */
const DU_TW=125, duTileX=u=>70+(u+0.5)*DU_TW;
const duPickName=c=>c.k==="act"?c.m.name:c.n===2?(c.k==="fwd"?"leapt in":"leapt back"):{fwd:"stepped in",back:"stepped back",wait:"waited",guard:"guarded",swap:"swapped",none:"couldn't move"}[c.k]||"";
function atTiles(c,FY,te){
  const ar=AT.ar, me=ar.cell[0], foe=ar.cell[1], dir=Math.sign(foe-me)||1, pick=ar.needs(0)&&!ar.turn&&!ar.over, b=ar.band(), sel=pick&&AT.lists[b]?AT.lists[b][AT.idx[b]]:null, fb=pick?AT.foeBest[b]:null;
  const pm=pick?atPushMove(ar):null;
  const y0=FY-4, h=34, sk=12;
  for(let t=0;t<DU.CELLS;t++){ const x0=70+t*DU_TW+5, x1=x0+DU_TW-10; let fill="rgba(255,255,255,0.13)", line="rgba(255,255,255,0.45)";
    if(sel&&sel.dmg&&Math.sign(t-me)===dir&&ar.lands(sel,Math.abs(t-me))){ fill="rgba(255,214,60,0.34)"; line="rgba(255,214,60,0.9)"; }
    else if(fb&&Math.sign(t-foe)===-dir&&ar.lands(fb,Math.abs(t-foe))){ fill="rgba(255,80,80,0.2)"; line="rgba(255,110,110,0.55)"; }
    c.fillStyle=fill; c.strokeStyle=line; c.lineWidth=2; c.beginPath(); c.moveTo(x0+sk,y0); c.lineTo(x1+sk,y0); c.lineTo(x1-sk,y0+h); c.lineTo(x0-sk,y0+h); c.closePath(); c.fill(); c.stroke();
    // leap squares and push squares carry their chance
    const lab=(txt)=>{ c.fillStyle="#fff"; c.font="bold 13px system-ui"; c.textAlign="center"; c.fillText(txt,(x0+x1)/2,y0+h+15); };
    if(pick&&(t===me+2*dir&&Math.abs(foe-me)>2||t===me-2*dir)) lab(`Leap ${Math.round(ar.leapChance(0)*100)}%`);
    if(pick&&pm&&Math.sign(t-foe)===dir&&Math.abs(t-foe)<=2){ const n=Math.abs(t-foe); c.fillStyle="rgba(255,170,60,0.28)"; c.fill(); lab(`Push ${n}: ${Math.round(ar.pushChance(ar.p[0],ar.p[1],pm,n)*100)}%`); }
    // the squares you can tap to step to
    if(pick&&(t===me+dir&&t!==foe||t===me-dir)){ const cx=(x0+x1)/2, cy=y0+h/2, a=t===me+dir?dir:-dir, k=0.6+0.4*Math.sin(te/260);
      c.fillStyle=`rgba(255,255,255,${0.55*k+0.25})`; c.beginPath(); c.moveTo(cx+a*10,cy); c.lineTo(cx-a*6,cy-8); c.lineTo(cx-a*6,cy+8); c.closePath(); c.fill(); } }
  const g=AT.ghost; if(g&&te-g.t0<1400){ const k=1-(te-g.t0)/1400, x=duTileX(g.cell); c.save(); c.globalAlpha=k; c.setLineDash([6,5]); c.strokeStyle="#fff"; c.lineWidth=2.5; c.strokeRect(x-DU_TW/2+8,y0-120,DU_TW-16,120+h);
    c.setLineDash([]); c.fillStyle="#fff"; c.font="bold 17px system-ui"; c.textAlign="center"; c.fillText("Out of reach",x,y0-14); c.restore(); }
}
/* the selected move when it can push and can be used here */
function atPushMove(ar){ const b=ar.band(), m=AT.lists[b]&&AT.lists[b][AT.idx[b]]; return m&&m.push>0&&ar.can(ar.p[0],{k:"act",m})?m:null; }
function duelOn(){ return typeof PLAYER==="undefined"||!PLAYER||PLAYER.turnFights!==false; }
function atSize(){ const cv=document.getElementById("at-cv"), scr=cv.parentElement, W=scr.clientWidth||390;
  const pad=parseFloat(getComputedStyle(scr).paddingTop)||0, H=Math.round(Math.max(200,Math.min(1600,scr.clientHeight-pad-6))), dpr=Math.min(2,devicePixelRatio||1);
  cv.style.height=H+"px"; cv.width=W*dpr; cv.height=H*dpr; AT.W=W; AT.H=H; AT.dpr=dpr; AT.WW=AT.ar&&AT.ar.duel?140+DU.CELLS*DU_TW:Math.round(W*1.6); AT.bg=null;
  // feet a little below the middle, so the fight sits in the centre of the screen with the clock in view.
  // the arena is drawn tall enough to fill the screen when the camera pulls all the way back
  const hb=document.getElementById("at-hbot"); AT.floorS=Math.round(Math.min(H-(hb?hb.offsetHeight:90)-22,H*(AT.opts&&AT.opts.deep?0.6:0.7))); AT.zMin=W/AT.WW; AT.HH=Math.ceil(H/AT.zMin); AT.FY=Math.round(AT.floorS/AT.zMin); }   // feet in the lower third, so the fighters fill the stage instead of standing on a field of empty sand
window.addEventListener("resize",()=>{ if(AT&&document.getElementById("at-cv")) atSize(); });
/* the range cells on the fight screen: yours and the opponent's, lit where the two of you stand now */
/* your four moves sit in a row under your feet, Close nearest the opponent, so you can see at a glance which are in reach,
   which you have the focus for and which are resting (Gid, 15 Nov 2026) */
function atNear(x,y,dir){
  const d=document.getElementById("at-near"); if(!d||!AT.lists) return; const ar=AT.ar, p=ar.p[0], band=ar.band();
  const order=dir>0?AR.BANDS.slice().reverse():AR.BANDS.slice(), cells=order.map(b=>{ const m=AT.lists[b][AT.idx[b]]; if(!m) return {b,m:null};
    const reach=ar.inRange(m)||!!m.dash, rest=!ar.allowed(p,m), afford=p.focus>=ar.cost(p,m); return {b,m,ok:reach&&afford&&!rest&&!(ar.turn||p.cool>0),reach,rest,afford,here:b===band}; });
  const key=cells.map(q=>q.m?`${q.m.name}${q.ok}${q.reach}${q.rest}${q.afford}${q.here}`:"-").join("|");
  if(key!==d.dataset.k){ d.dataset.k=key;
    d.innerHTML=cells.map(q=>q.m?`<span class="ni${q.ok?" ok":""}${q.reach?" reach":""}${q.here?" here":""}${q.rest?" rest":""}" style="--rc:${AT_RC[q.b]}">${atIcon(q.m)}<b>${q.rest?"…":ar.cost(p,q.m)}</b></span>`:`<span class="ni none" style="--rc:${AT_RC[q.b]}"></span>`).join(""); }
  d.style.transform=`translate(${Math.round(x)}px,${Math.round(y)}px) translateX(-50%)`; }
function atRows(){
  const ar=AT.ar, p=ar.p[0], band=ar.band(), key=band+"|"+AR.BANDS.map(b=>AT.idx[b]).join(",")+"|"+(p.focus>=ar.cost(p,AT.lists[band][AT.idx[band]]||{cost:0}))+"|"+!!(ar.turn||p.cool>0)+"|"+!!(p.st&&p.st.name==="Curse");
  if(key===AT.rowsHtml) return; AT.rowsHtml=key;
  for(const b of AR.BANDS){ const m=AT.lists[b][AT.idx[b]], c=document.getElementById("at-y-"+b), f=document.getElementById("at-f-"+b), fm=AT.foeBest[b];
    if(c){ c.className="sc"+(b===band?" lit":"")+(m?"":" none"); c.innerHTML=m?atIcon(m)+`<i>${ar.cost(p,m)}</i>`:""; }
    if(f){ f.className="sc foe"+(b===band?" lit":"")+(fm?"":" none"); f.innerHTML=fm?atIcon(fm):""; } }
  const fm=AT.foeBest[band]; document.getElementById("at-mv0").textContent=(AT.lists[band][AT.idx[band]]||{name:"Nothing in reach"}).name;
  document.getElementById("at-mv1").textContent=fm?fm.name:"Nothing in reach";
  const m=AT.lists[band][AT.idx[band]], atk=document.getElementById("at-atk");
  document.getElementById("at-atk-n").textContent=m?m.name:"Nothing in reach"; document.getElementById("at-atk-c").textContent=m?`${ar.duel?(m.quick?"Quick · ":"")+(duBands(m).length===4?"Any range":duBands(m).join(" ")):band} · ${ar.cost(p,m)} focus`:"";
  atk.classList.toggle("poor",!!m&&p.focus<ar.cost(p,m)); atk.classList.toggle("wait",!!(ar.turn||p.cool>0));
}
const AT_ICON=(()=>{ const sv=b=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${b}</svg>`;
  return { bite:sv('<path d="M3 8h18l-3 4-3-3-3 3-3-3-3 3z"/><path d="M3 16h18l-3-3-3 3-3-3-3 3-3-3z" opacity=".55"/>'),
    strike:sv('<path d="M12 2l2.4 6.6L21 9l-5.2 4.3L17.5 21 12 17l-5.5 4 1.7-7.7L3 9l6.6-.4z"/>'),
    kick:sv('<path d="M7 3v9l-3 5v3h9l2-3h5v-3l-6-2-3-9z"/>'),
    orb:sv('<circle cx="14" cy="12" r="5"/><path d="M2 9h5M1 12h6M2 15h5"/>'),
    beam:sv('<circle cx="5" cy="12" r="3"/><path d="M8 12h14M10 8l10-2M10 16l10 2"/>'),
    burst:sv('<path d="M12 2v5M12 17v5M2 12h5M17 12h5M5 5l3.5 3.5M15.5 15.5L19 19M19 5l-3.5 3.5M8.5 15.5L5 19"/>'),
    shield:sv('<path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z"/>'),
    "in":sv('<path d="M4 6l6 6-6 6M12 6l6 6-6 6"/>'), out:sv('<path d="M20 6l-6 6 6 6M12 6l-6 6 6 6"/>'),
    swap:sv('<path d="M4 8h14l-4-4M20 16H6l4 4"/>'), web:sv('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/><path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6L5.6 18.4"/>'),
    eye:sv('<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
    heal:sv('<path d="M12 21s-7-4.5-9.5-9A5 5 0 0112 6a5 5 0 019.5 6c-2.5 4.5-9.5 9-9.5 9z"/><path d="M12 10v6M9 13h6"/>'),
    shove:sv('<path d="M9 11V5a2 2 0 014 0v6M13 10V4a2 2 0 014 0v8M9 10a2 2 0 00-4 0v4c0 4 3 7 7 7h1c3 0 6-3 6-6v-4"/><path d="M1 12h2" />'),
    auto:sv('<rect x="5" y="8" width="14" height="11" rx="3"/><path d="M12 8V4M9 13h.01M15 13h.01M9 17h6M2 12v3M22 12v3"/>') }; })();
function atIcon(m){
  const n=m.name, k=m.skill&&typeof MOVE_KIND!=="undefined"?MOVE_KIND[n]:null;
  if(m.swap) return AT_ICON.swap; if(m.support&&(m.heal||m.regen||m.rest||m.cleanse)) return AT_ICON.heal; if(m.support&&(m.inflict||m.lower||m.taunt)) return AT_ICON.eye; if(m.buff||m.support) return AT_ICON.shield;
  if((m.step||m.dash==="in")&&!m.dmg) return m.step<0?AT_ICON.out:AT_ICON["in"];
  if(/Web|Silk|Cocoon|Trap|Reel/.test(n)) return AT_ICON.web; if(/Stare|Glare|Eye|Hypno|Mind|Dread/.test(n)) return AT_ICON.eye;
  if(/Bite|Chomp|Crunch|Gnash|Jaw|Fang/.test(n)||k==="bite") return AT_ICON.bite;
  if(/Kick|Stride|Stampede|Sweep|Stomp/.test(n)||k==="stomp") return AT_ICON.kick;
  if(k==="beam"||k==="lightning"||/Beam|Lance|Broadcast|Ray/.test(n)) return AT_ICON.beam;
  if(k==="pillar"||k==="tornado"||k==="meteor"||k==="icefall"||k==="wave"||k==="lift") return AT_ICON.burst;
  if(m.cast||m.range==="Mid"||m.range==="Far") return AT_ICON.orb;
  return AT_ICON.strike;
}
function atLoop(now){
  if(!AT) return; const ar=AT.ar, real=Math.min(0.25,(now-AT.last)/1000); AT.last=now;
  // a tap on Attack or Shove queues its start event between frames; play everything queued before moving on
  const flush=()=>{ const ev=ar.ev; ar.ev=[]; for(const e of ev) atEvent(e,now); }; flush();
  // hitstop: the fight and its animations pause for a moment when a hit lands
  const frozen=now<AT.freeze, slow=AT.slow&&now>=AT.slow.from&&now<AT.slow.until?AT.slow.k:1, step=real*slow*(AT.fast?4:1);
  if(!frozen){ AT.te+=step*1000; if(!ar.turn) AT.acc+=step; }
  // a move in progress: it lands at its contact frame and the fight carries on once its animation ends
  if(ar.turn&&!AT.turn) AT.turn={t0:AT.te,C:200,D:500};   // never leave a turn hanging
  if(ar.turn&&AT.turn){ const t=AT.te-AT.turn.t0, run=f=>{ flush(); f(); flush(); };
    if(!ar.turn.done&&t>=AT.turn.C) run(()=>ar.land());
    if(ar.turn&&t>=AT.turn.D){ run(()=>ar.endTurn()); AT.turn=null; } }
  // a Bold Snabit steps forward on its own when you take more than 7 seconds to pick (Gid, 29 Nov 2026)
  if(ar.duel&&!ar.over&&ar.needs(0)&&ar.p[0].ai==="human"&&ar.p[0].f.pers==="Bold"&&!(AT.opts&&(AT.opts.net||AT.opts.mode==="auto"))){ AT.bold=(AT.bold||0)+real;
    if(AT.bold>7&&ar.choose(0,{k:"fwd"})){ AT.bold=0; ar.ev.push({t:"bold",i:0}); flush(); } } else AT.bold=0;
  while(AT.acc>=AR.DT&&!ar.over&&!ar.turn){ AT.acc-=AR.DT; ar.step(); flush(); }
  if(ar.over) for(const i of [0,1]) if(ar.winner===1-i&&AT.side[i].ko==null){ AT.side[i].ko=AT.te; if(typeof atCheer==="function") atCheer(2400); if(typeof atSfx==="function") atSfx("ko"); }
  atHud(); atRows(); atDraw(now,frozen?0:step*1000);
  if(ar.over&&!AT.done){ AT.done=true; setTimeout(atResult,1300); }
  AT.raf=requestAnimationFrame(atLoop);
}
const AT_TIER={light:{stop:45,trauma:0.14,sparks:6,flash:50,punch:0.035,ring:0.7},medium:{stop:80,trauma:0.32,sparks:10,flash:70,punch:0.07,ring:1,screen:0.18},
  heavy:{stop:120,trauma:0.6,sparks:18,flash:100,white:1,punch:0.11,ring:1.4,screen:0.35},special:{stop:190,trauma:0.95,sparks:28,flash:140,white:1,punch:0.16,ring:2,screen:0.8,slow:420}};
/* the family a fighter counts as for its signature: a fused child keeps its first parent's */
function atSigFam(i){ const f=AT.ar.p[i].f.family, F=typeof FAMILY!=="undefined"&&FAMILY[f]; return F&&F.of?F.of[0]:f; }
function atIsSig(i,m){ if(typeof FAMILY_SIG==="undefined"||!AT.ar) return false; const fam=atSigFam(i), n=m.base||m.name; return FAMILY_SIG[fam]===n||(fam==="Skit"&&n==="Web"); }
/* how big a move's wind-up is (Gid, 16 Nov 2026): Basic and Hit moves barely wind up, Heavy, Sharp and Withering moves gather
   their element, a Special winds up in its family's own style at a smaller size, and only a signature gets the full show */
const atMoveTier=(i,m)=>{ if(atIsSig(i,m)||(ANIM[AR_KIND[m.base||m.name]]||{}).sig) return "special"; const c=m.cat||(typeof arCat==="function"?arCat(m):null);
  return c==="Special"?"special":c==="Heavy"||c==="Sharp"||c==="Withering"?"heavy":"light"; };
const AT_CHARGE={light:170,heavy:430,special:760,sig:1250};
/* what the engine reports becomes the game's own battle animation */
function atEvent(e,now){
  if(e.t==="swapin"){ atSwapIn(e); return; }
  if(e.t==="braced"||e.t==="steady"){ AT.fx.push({i:e.i,t0:now,txt:e.t==="braced"?"Braced":"Held on",col:"#c9cbd6"}); return; }
  if(e.t==="leap"&&!e.ok){ AT.fx.push({i:e.i,t0:now,txt:"Short leap",col:"#c9cbd6"}); return; }
  if(e.t==="miss"&&e.why==="pushed"){ AT.fx.push({i:e.i,t0:now,txt:"Pushed out of reach"}); return; }
  const S=AT.side[e.i], m=e.m, te=AT.te, sp=S.spec;
  if(typeof atFx==="function") atFx(e,now);
  if(e.t==="start"){
    if(m.swap){ S.pose={p:"crouch",until:te+220}; AT.turn={t0:te,C:220,D:560}; if(e.pred==="dodge"||e.pred==="phase"||e.pred==="parry") atPlanDodge(e.i,te+220,"tackle",e.pred); return; }
    if((m.step||m.dash)&&!m.dmg){ S.pose={p:"crouch",until:te+140}; AT.turn={t0:te,C:140,D:420}; return; }
    let kind;
    const sk=typeof AR_KIND!=="undefined"&&AR_KIND[m.base||m.name];
    if(sk&&ANIM[sk]&&ANIM[sk].sig) kind=sk;   // a signature always plays its own animation, buffs included
    else if(m.buff&&sk&&/^(consume|selfrestore|coinsave|burrow|parry)$/.test(sk)) kind=sk;   // a heal that names a drink or a reset shows it (17 Nov 2026 audit)
    else if(m.buff) kind={bunker:"bunker",phase:"phase",brace:"shield",riposte:"shield",bubble:"shield",feedback:"shield",unblink:"buff"}[m.buff]||"buff";
    else if(m.support){ kind=sk&&/^(consume|selfrestore|drainstream|coinsave|burrow|clockstrike|static|foamheap)$/.test(sk)?sk:typeof supportKind==="function"?supportKind(m.name):"buff"; if(kind==="mistcast") kind="mist"; if(m.protect) S.protName=m.name; }
    else if(m.lower&&!m.dmg) kind="glare";
    else if(m.shove) kind="tackle";
    else kind=typeof AR_KIND!=="undefined"&&AR_KIND[m.base||m.name]&&ANIM[AR_KIND[m.base||m.name]]?AR_KIND[m.base||m.name]:typeof animFor==="function"?animFor({name:m.name,kind:m.cast?"Cast":"Strike",el:m.el},sp):"tackle";
    if(!ANIM[kind]) kind="tackle";
    // the whole animation plays at its own pace now; a slow, heavy move gets a little longer windup on top
    const K=ANIM[kind], rate=Math.max(0.75,Math.min(1.25,K.C/Math.max(300,m.wind*900))), isSig=atIsSig(e.i,m)||!!K.sig, tier=m.dmg||isSig?atMoveTier(e.i,m):"light", ch=!m.dmg&&!isSig?0:isSig&&tier==="special"?AT_CHARGE.sig:AT_CHARGE[tier];
    AT.turn={t0:te,C:ch+K.C/rate,D:ch+Math.min(K.D/rate,(K.C+(K.tail||700))/rate)};   // tail: a move whose story goes on after the hit, like a swallow and a spit, holds the turn longer
    const col=m.el&&typeof ELC==="function"?hexRgb(ELC(m.el)):AT_FAMCOL[AT.ar.p[e.i].f.family]||[255,214,90];
    S.anim={kind,t0:te+ch,tier,rate,el:m.el||null,name:m.name,src:typeof sourceFor==="function"?sourceFor({name:m.name,kind:m.cast?"Cast":"Strike"},sp):"mouth",col,pw:m.dmg>=70?1.35:m.dmg>=40?1.05:0.8,contact:!!K.contact||/^(tackle|bite|stomp|punch|claw|shadowstrike|shadowclaw|fly)$/.test(kind)};
    if(tier==="special"&&!S.anim.contact&&!m.lower&&!(typeof OWN_OWNS==="function"&&OWN_OWNS(S))) S.anim.mega=/^(beam|bolt|drain)$/.test(kind)?"beam":kind==="lightning"?"bolt":/^(meteor|icefall|boulder|rockpath)$/.test(kind)?"fall":kind==="pillar"&&m.el==="Frost"?"glacier":/^(tornado|firespin)$/.test(kind)?(m.el==="Blaze"?"inferno":"funnel"):kind==="wave"?"tsunami":kind==="push"?"shock":kind==="lift"?"nightmare":/^(pillar|mist|mistcast)$/.test(kind)?"rise":null;
    if(S.anim.mega) AT.turn.D=Math.max(AT.turn.D,ch+(K.C+900)/rate);   // the fight waits for a special's release to finish
    if(e.pred==="dodge"||e.pred==="phase"||e.pred==="parry") atPlanDodge(e.i,te+ch+K.C/rate,kind,e.pred);
    if(ch){ S.charge={t0:te,d:ch,tier,col:S.anim.col,el:m.el||null,body:sp.pal&&sp.pal.body,sig:isSig&&tier==="special"}; const soft=tier==="special"&&!S.charge.sig&&!m.skill; if(S.charge.sig||soft){ const fam=atSigFam(e.i); S.charge.wind=AT_WIND[fam]||"flame"; S.charge.soft=soft; S.charge.seed=[...fam].reduce((a,q)=>a+q.charCodeAt(0),0); } if(S.charge.sig) AT.cine={t0:te,d:ch,i:e.i,name:m.name,col:S.anim.col}; }
    try{ sfx(ch&&tier!=="light"?"charge":m.cast?"charge":"whoosh"); if(typeof elSfx==="function") elSfx(m.el,"cast"); if(typeof kindSfx==="function"){ kindSfx(kind,(ch||0)/1000/(S.anim.rate||1)); if(S.charge&&S.charge.sig) kindSfx("special"); } }catch(err){}
  }
  if(e.t==="step"){ S.hop={t0:te,h:16}; if(typeof atSfx==="function") atSfx("step"); }
  if(e.t==="sulk"){ S.pose={p:"droopy",until:te+900}; return; }   // it turns its nose up at the call
    if(e.t==="dodgebtn"){ S.hop={t0:te,h:26,d:380}; try{ sfx("whoosh"); }catch(err){} }
  if(e.t==="swap"){ AT.side[e.i].hop={t0:te,h:78,d:480}; AT.side[1-e.i].hop={t0:te,h:8,d:480};   // the swapper leaps over, the other ducks
    try{ sfx("whoosh"); }catch(err){} }
  if(e.t==="hit"){ const o=AT.side[1-e.i], mt=S.anim&&S.anim.tier||"light", tier=e.crit?(mt==="special"?"special":mt==="heavy"?"special":"heavy"):mt==="light"&&e.dmg>=25?"medium":mt, T=AT_TIER[tier];
    if(e.h===0||!o.react||te-o.react.t0>120){ o.react={kind:"hit",t0:te,tier,own:S.anim&&ANIM[S.anim.kind]&&(ANIM[S.anim.kind].sig||/^sg_/.test(S.anim.kind))}; if(mt==="special") AT.freeze=Math.max(AT.freeze,now+T.stop); AT.trauma=Math.min(1,AT.trauma+T.trauma);
      const ownFx=typeof OWN_OWNS==="function"&&OWN_OWNS(S), own=ownFx||S.anim&&ANIM[S.anim.kind]&&(ANIM[S.anim.kind].sig||/^sg_/.test(S.anim.kind));   // a signature draws its own impact, so the stock burst stays small and the screen doesn't white out over it (17 Nov 2026 audit)
      AT.hitJuice={i:1-e.i,t0:te,tier,col:S.anim?S.anim.col:[255,236,160],own};
      if(S.anim&&!ownFx&&!(ANIM[S.anim.kind]&&ANIM[S.anim.kind].marks)) AT.strikes.push({t0:te,d:340,kind:/bite/.test(S.anim.kind)?"lines":/claw/.test(S.anim.kind)?"slash":"lines",i:1-e.i,col:S.anim.col,big:{light:1,medium:1.15,heavy:1.4,special:1.9}[tier],dir:S.dir,ranged:!S.anim.contact,body:sp.pal&&sp.pal.body}); AT.punch={t0:te,amt:T.punch,i:1-e.i};
      if(T.screen) AT.flash={t0:now+T.stop*0.4,a:own?Math.min(0.12,T.screen):T.screen};
      if(T.slow&&mt==="special") AT.slow={from:now+T.stop,until:now+T.stop+T.slow*(AT.ar.over?2.2:1),k:AT.ar.over?0.22:0.32};
      if(tier==="heavy"||tier==="special") AT.dust={i:1-e.i,t0:te,n:tier==="special"?14:8};
      AT.spark={i:1-e.i,n:ownFx?2:T.sparks,col:S.anim?S.anim.col:[255,236,160]}; if(S.anim&&S.anim.contact) S.recoil={t0:te,amt:tier==="heavy"?10:6};
      try{ sfx(tier==="heavy"?"heavy":tier==="medium"?"hit":"tap"); if(S.anim) elSfx(S.anim.el,"hit"); }catch(err){} }
    if(e.h===0&&(e.crit||tier==="special")&&typeof atCheer==="function") atCheer(1300);   // the crowd gets to its feet for a crit or a special
    AT.fx.push({i:1-e.i,t0:now+e.h*90,txt:String(e.dmg),crit:e.crit,size:{light:20,medium:23,heavy:28,special:36}[tier]}); if(e.crit&&e.h===0) AT.fx.push({i:1-e.i,t0:now,txt:"Critical!",crit:true,size:13,lift:30}); }
  if(e.t==="miss"){ const o=AT.side[1-e.i];
    if((e.why==="dodge"||e.why==="phase"||e.why==="parry")&&!o.dodgeAt&&!(o.react&&o.react.kind==="dodge")) atPlanDodge(e.i,te+150,S.anim?S.anim.kind:"bolt",e.why);
    if(e.why==="out"&&AT.ar.duel&&AT.ar.prevCell){ AT.ghost={cell:AT.ar.prevCell[1-e.i],t0:te}; return; }
    AT.fx.push({i:1-e.i,t0:now,txt:{out:"Out of reach",block:"Blocked",parry:"Parried",dodge:"Dodged",phase:"Phased",resist:"Resisted"}[e.why]||"Miss",col:e.why==="resist"?"#c9cbd6":null}); }
  if(e.t==="slam"){ S.react={kind:"hit",t0:te,tier:"heavy"}; AT.trauma=Math.min(1,AT.trauma+0.5); AT.fx.push({i:e.i,t0:now,txt:`Wall ${e.dmg}`,crit:true});
    try{ sfx("heavy"); }catch(err){} }
  if(e.t==="buff") AT.fx.push({i:e.i,t0:now,txt:m.name,buff:true});
}
/* hit marks drawn over the target, k runs 0 to 1 over 340 ms */
function atStrike(c,S,k,p,s){
  const col=S.col, a=1-Math.max(0,(k-0.45)/0.55); c.save(); c.translate(p.x,p.y); c.lineJoin="round";
  if(S.kind==="jaws"){ atJaws(c,k,s,col,S.dir,S.body); c.restore(); return; }
  else if(S.kind==="slash"){ const grow=Math.min(1,k/0.3), L=150*s;
    for(let n=-1;n<=1;n++){ const ox=n*26*s, x0=ox-L/2*S.dir, y0=-L/2, x1=ox+L/2*S.dir, y1=L/2, xm=x0+(x1-x0)*grow, ym=y0+(y1-y0)*grow;
      c.globalCompositeOperation="lighter"; c.strokeStyle=`rgba(${col},${0.7*a})`; c.lineWidth=18*s; c.lineCap="round"; c.beginPath(); c.moveTo(x0,y0); c.lineTo(xm,ym); c.stroke();
      c.globalCompositeOperation="source-over"; c.strokeStyle=`rgba(255,255,255,${a})`; c.lineWidth=6*s; c.beginPath(); c.moveTo(x0,y0); c.lineTo(xm,ym); c.stroke(); } }
  else { const grow=eo(Math.min(1,k/0.35)), R0=26*s*(S.ranged?0.7:1), n=14;
    for(let j=0;j<n;j++){ const ang=j/n*Math.PI*2+((j*7)%5)*0.05, lean=Math.cos(ang)*S.dir>0?1.5:0.8, r1=R0+grow*(70+((j*13)%30))*s*lean;
      c.strokeStyle=j%2?`rgba(${col},${a})`:`rgba(255,255,255,${a})`; c.lineWidth=(j%2?5:3.5)*s; c.lineCap="round";
      c.beginPath(); c.moveTo(Math.cos(ang)*(R0+grow*30*s),Math.sin(ang)*(R0+grow*30*s)*0.8); c.lineTo(Math.cos(ang)*r1,Math.sin(ang)*r1*0.8); c.stroke(); } }
  c.restore();
}
/* the bite: a giant copy of the attacker's own grin, in its body colour with the same dark mouth, pink tongue and white triangle teeth.
   k runs 0 to 1 over 560 ms: open and closing to 0.16, a snap and squeeze to 0.3, then it fades and leaves bite marks */
const atMix=(a,b,t)=>a.map((v,i)=>Math.round(v+(b[i]-v)*t)), atRgb=(c,a=1)=>`rgba(${c[0]},${c[1]},${c[2]},${a})`;
function atJaws(c,k,s,col,dir,body){
  body=body||col; const W=62*s, H=40*s, shut=Math.min(1,k/0.16), snap=k>0.16&&k<0.3?Math.sin((k-0.16)/0.14*Math.PI):0;
  const gap=(1-Math.pow(shut,2.2))*38*s-snap*5*s, fade=k<0.32?1:Math.max(0,1-(k-0.32)/0.18), A=fade*Math.min(1,k/0.035);
  const inside=atMix(atMix(body,[0,0,0],0.28),[40,22,46],0.4), lite=atMix(body,[255,255,255],0.35), deep=atMix(body,[0,0,0],0.25);
  if(A>0){ c.save(); c.globalAlpha=A;
    if(gap>2*s){ c.fillStyle=atRgb(inside); c.beginPath(); c.ellipse(0,0,W*0.92,gap+6*s,0,0,7); c.fill();
      c.fillStyle="#ff8fa8"; c.beginPath(); c.ellipse(dir*W*0.15,gap*0.55,W*0.42,gap*0.45,0,0,7); c.fill(); }
    const shell=(sg)=>{ c.save(); c.translate(0,sg*gap); c.scale(1,-sg);
      const hh=sg<0?H:H*0.72, g=c.createLinearGradient(0,-hh,0,0); g.addColorStop(0,atRgb(lite)); g.addColorStop(0.7,atRgb(body)); g.addColorStop(1,atRgb(deep));
      c.beginPath(); c.moveTo(-W,0); c.bezierCurveTo(-W,-hh*1.3,W,-hh*1.3,W,0); c.quadraticCurveTo(0,-hh*0.12,-W,0); c.closePath(); c.fillStyle=g; c.fill();
      c.fillStyle="rgba(255,255,255,.5)"; c.beginPath(); c.ellipse(-W*0.35,-hh*0.62,W*0.28,hh*0.14,-0.25,0,7); c.fill();
      c.fillStyle="#fff"; const n=sg<0?6:5, tw=W*1.7/n;
      for(let t=0;t<n;t++){ const x0=-W*0.85+t*tw+(sg<0?0:tw*0.5), th=(sg>0&&(t===0||t===n-1)?1.45:1)*tw*0.85*(t%2?1:1.08);
        c.beginPath(); c.moveTo(x0,-hh*0.06); c.lineTo(x0+tw,-hh*0.06); c.lineTo(x0+tw/2,th); c.closePath(); c.fill(); }
      c.restore(); };
    shell(-1); shell(1);
    if(snap){ c.globalCompositeOperation="lighter"; const g=c.createRadialGradient(0,0,0,0,0,W*1.2); g.addColorStop(0,`rgba(255,255,255,${0.85*snap})`); g.addColorStop(0.5,atRgb(col,0.5*snap)); g.addColorStop(1,atRgb(col,0));
      c.fillStyle=g; c.beginPath(); c.ellipse(0,0,W*1.3,H*0.8,0,0,7); c.fill(); }
    c.restore(); }
  if(k>0.24){ const a=Math.min(1,(k-0.24)/0.06)*Math.max(0,1-(k-0.55)/0.45); c.fillStyle=atRgb(inside,0.75*a);
    for(const sg of [-1,1]) for(let t=0;t<5;t++){ const x=-W*0.55+t*W*0.27+(sg>0?W*0.13:0); c.beginPath(); c.moveTo(x-5*s,sg*10*s); c.lineTo(x+5*s,sg*10*s); c.lineTo(x,sg*2*s); c.closePath(); c.fill(); } }
}
/* the charge-up looks different for each element. Drawn in arena units around the Snabit's middle (cx, cy) and its feet */
function atChargeFx(c,ch,cx,cy,foot,R,te,k,s,big){
  if(ch.wind&&typeof atSigAuraFront==='function'){ atSigAuraFront(c,ch,cx,cy,foot,R,te,k,s); return; }
  const el=ch.el, col=ch.col, N=big?1.5:1; c.save();
  const glow=(x,y,r,cc,a)=>{ const g=c.createRadialGradient(x,y,0,x,y,r); g.addColorStop(0,atRgb(cc,a)); g.addColorStop(1,atRgb(cc,0)); c.fillStyle=g; c.beginPath(); c.arc(x,y,r,0,7); c.fill(); };
  if(el==="Blaze"){ c.globalCompositeOperation="lighter";
    for(let n=0;n<10*N;n++){ const ph=((te/420)+n*0.37)%1, x=cx+Math.sin(n*2.1)*R*0.9+Math.sin(te/120+n)*6*s, y=foot-ph*R*2.2, r=(16-10*ph)*s*k;
      c.fillStyle=atRgb(ph<0.3?[255,240,170]:ph<0.6?[255,150,50]:[220,60,30],0.75*(1-ph)*k); c.beginPath(); c.moveTo(x-r,y); c.quadraticCurveTo(x,y-r*3.2,x+r,y); c.quadraticCurveTo(x,y+r,x-r,y); c.fill(); }
    for(let n=0;n<6;n++){ const ph=((te/700)+n*0.53)%1; c.fillStyle=atRgb([255,210,120],k*(1-ph)); c.fillRect(cx+((n*47)%80-40)*s,foot-ph*R*3,3*s,3*s); } }
  else if(el==="Frost"){ c.fillStyle=atRgb([230,250,255],0.5*k); c.beginPath(); c.ellipse(cx,foot,R*1.6*k,R*0.35*k,0,0,7); c.fill();
    c.strokeStyle=atRgb([255,255,255],0.8*k); c.lineWidth=2*s; for(let n=0;n<8;n++){ const a=n/8*Math.PI*2; c.beginPath(); c.moveTo(cx,foot); c.lineTo(cx+Math.cos(a)*R*1.6*k,foot+Math.sin(a)*R*0.35*k); c.stroke(); }
    for(let n=0;n<8*N;n++){ const ph=((te/900)+n*0.31)%1, a=n*0.785+te/700, r=R*(2.2-1.5*ph), x=cx+Math.cos(a)*r, y=cy+Math.sin(a)*r*0.7, z=(9+5*(n%2))*s;
      c.save(); c.translate(x,y); c.rotate(a); c.fillStyle=atRgb([200,240,255],0.9*k); c.beginPath(); c.moveTo(0,-z); c.lineTo(z*0.35,0); c.lineTo(0,z); c.lineTo(-z*0.35,0); c.closePath(); c.fill();
      c.strokeStyle="rgba(255,255,255,.9)"; c.lineWidth=1.2*s; c.stroke(); c.restore(); } }
  else if(el==="Spark"){ c.globalCompositeOperation="lighter"; const seed=Math.floor(te/60);
    for(let n=0;n<5*N;n++){ const a=((seed*37+n*97)%360)/57.3, r0=R*0.6, r1=R*(1.3+((seed+n)%3)*0.25); c.strokeStyle=atRgb([255,245,170],0.9*k); c.lineWidth=3*s;
      c.beginPath(); c.moveTo(cx+Math.cos(a)*r0,cy+Math.sin(a)*r0); for(let j=1;j<=4;j++){ const r=r0+(r1-r0)*j/4, w=((seed*13+n*7+j*31)%20-10)/40; c.lineTo(cx+Math.cos(a+w)*r,cy+Math.sin(a+w)*r); } c.stroke(); }
    glow(cx,cy,R*1.2,[255,240,140],0.35*k); }
  else if(el==="Tide"){ for(let n=0;n<3;n++){ const ph=((te/800)+n/3)%1; c.strokeStyle=atRgb([70,150,240],0.9*(1-ph)*k); c.lineWidth=6*s;
      c.beginPath(); c.ellipse(cx,foot-ph*R*2.4,R*(1.3-0.4*ph),R*0.28,0,0,7); c.stroke(); }
    for(let n=0;n<10*N;n++){ const ph=((te/1000)+n*0.29)%1, x=cx+Math.sin(n*1.7+te/300)*R*0.9; c.strokeStyle=atRgb([220,245,255],0.9*(1-ph)*k); c.lineWidth=1.6*s; c.beginPath(); c.arc(x,foot-ph*R*2.6,(3+n%3*2)*s,0,7); c.stroke(); } }
  else if(el==="Stone"||el==="Steel"){ c.strokeStyle=atRgb([70,45,30],0.7*k); c.lineWidth=3*s; for(let n=0;n<6;n++){ const a=Math.PI+n/5*Math.PI; c.beginPath(); c.moveTo(cx,foot); c.lineTo(cx+Math.cos(a)*R*1.4,foot+Math.abs(Math.sin(a))*R*0.2); c.stroke(); }
    for(let n=0;n<6*N;n++){ const a=n*1.05+te/1200, lift=Math.min(1,k*1.6)*(R*0.9+((n*29)%20)*s)+Math.sin(te/200+n)*4*s, x=cx+Math.cos(a)*R*1.3, y=foot-lift, z=(7+n%3*3)*s;
      c.save(); c.translate(x,y); c.rotate(te/400+n); c.fillStyle=el==="Steel"?"#b8c2cc":"#8a6a4e"; c.beginPath(); for(let j=0;j<6;j++){ const q=j/6*Math.PI*2, rr=z*(0.75+((n+j)*37%10)/30); c[j?"lineTo":"moveTo"](Math.cos(q)*rr,Math.sin(q)*rr); } c.closePath(); c.fill();
      c.fillStyle="rgba(255,255,255,.35)"; c.beginPath(); c.arc(-z*0.3,-z*0.3,z*0.3,0,7); c.fill(); c.restore(); } }
  else if(el==="Wild"){ for(let n=0;n<12*N;n++){ const ph=((te/1100)+n*0.083)%1, a=n*0.52+ph*5, r=R*(2.1-1.6*ph), x=cx+Math.cos(a)*r, y=cy+Math.sin(a)*r*0.6, z=8*s;
      c.save(); c.translate(x,y); c.rotate(a+1.2); c.globalAlpha=k*Math.min(1,ph*4); c.fillStyle=n%3?"#76be5c":"#a4dc6c"; c.beginPath(); c.ellipse(0,0,z,z*0.45,0,0,7); c.fill();
      c.strokeStyle="#4e8a3a"; c.lineWidth=1*s; c.beginPath(); c.moveTo(-z,0); c.lineTo(z,0); c.stroke(); c.restore(); } }
  else if(el==="Shade"||el==="Void"){ const dark=el==="Void"?[60,20,90]:[40,24,60];
    for(let n=0;n<9*N;n++){ const ph=((te/900)+n*0.37)%1, x=cx+Math.sin(n*2.3)*R*1.1+Math.sin(te/200+n)*8*s, y=foot-ph*R*2.6; glow(x,y,(30-10*ph)*s,dark,0.8*(1-ph)*k); }
    c.globalCompositeOperation="lighter"; glow(cx,cy,R*0.9,col,0.3*k); }
  else if(el==="Light"){ c.globalCompositeOperation="lighter"; c.translate(cx,cy); c.rotate(te/900);
    for(let n=0;n<10;n++){ c.rotate(Math.PI/5); c.fillStyle=atRgb([255,236,140],0.45*k); c.beginPath(); c.moveTo(0,0); c.lineTo(-11*s,R*2.6); c.lineTo(11*s,R*2.6); c.closePath(); c.fill(); }
    c.setTransform(c.getTransform()); }
  else if(el==="Charm"){ for(let n=0;n<8*N;n++){ const ph=((te/1000)+n*0.29)%1, x=cx+Math.sin(n*1.9+te/400)*R, y=foot-ph*R*2.6, z=(7+n%3*2)*s;
      c.fillStyle=atRgb([255,120,180],0.9*(1-ph)*k); c.beginPath(); c.moveTo(x,y+z*0.9); c.bezierCurveTo(x-z*1.4,y-z*0.2,x-z*0.6,y-z*1.2,x,y-z*0.4); c.bezierCurveTo(x+z*0.6,y-z*1.2,x+z*1.4,y-z*0.2,x,y+z*0.9); c.fill(); } }
  else if(el==="Venom"){ for(let n=0;n<10*N;n++){ const ph=((te/850)+n*0.27)%1, x=cx+Math.sin(n*2.7)*R, y=foot-ph*R*2.2, r=(4+n%4*2)*s*(ph>0.85?1+(ph-0.85)*6:1);
      c.fillStyle=atRgb(n%2?[150,96,206]:[110,200,70],0.9*(1-ph)*k); c.beginPath(); c.arc(x,y,r,0,7); c.fill(); c.fillStyle="rgba(255,255,255,.5)"; c.beginPath(); c.arc(x-r*0.3,y-r*0.3,r*0.3,0,7); c.fill(); } }
  else { c.globalCompositeOperation="lighter"; const cc=el==="Brawl"?[255,170,80]:col;
    for(let n=0;n<14;n++){ const a=-Math.PI/2+(n-6.5)/6.5*1.3, f=0.7+0.3*Math.sin(te/45+n*1.7), x=cx+Math.cos(a)*R*0.95, y=cy+Math.sin(a)*R*0.95+R*0.4, h=R*(0.6+0.6*f)*k;
      c.fillStyle=atRgb(cc,0.35*f*k); c.beginPath(); c.moveTo(x-9*s,y); c.quadraticCurveTo(x,y-h*1.4,x+9*s,y); c.closePath(); c.fill(); }
    c.strokeStyle=atRgb([255,255,255],0.5*k); c.lineWidth=2*s; c.beginPath(); c.ellipse(cx,foot,R*(1.1+0.3*((te/300)%1)),R*0.22,0,0,7); c.stroke(); }
  c.restore();
}
/* Absolute Zero: frost spreads under the target, icicles burst up around and through it, then shatter */
function atGlacier(c,t,C,tg,s,te){
  const foot=tg.foot||tg.y+40*s, warn=C-320, end=C+620; if(t<warn||t>end) return; c.save();
  const fk=Math.min(1,(t-warn)/320), fade=t>end-160?(end-t)/160:1;
  c.fillStyle=`rgba(225,248,255,${0.6*fk*fade})`; c.beginPath(); c.ellipse(tg.x,foot,170*s*fk,40*s*fk,0,0,7); c.fill();
  c.strokeStyle=`rgba(255,255,255,${0.85*fade})`; c.lineWidth=2.5*s; for(let n=0;n<12;n++){ const a=n/12*Math.PI*2; c.beginPath(); c.moveTo(tg.x,foot); c.lineTo(tg.x+Math.cos(a)*170*s*fk,foot+Math.sin(a)*40*s*fk); c.stroke(); }
  if(t>=C){ const k=(t-C)/(end-C), shatter=k>0.62?(k-0.62)/0.38:0;
    if(k<0.03){ AT.flash={t0:performance.now(),a:0.45}; AT.trauma=Math.max(AT.trauma,0.85); }
    const spikes=[[-95,150,-0.32],[-55,230,-0.14],[-15,300,-0.04],[30,260,0.1],[70,190,0.24],[105,120,0.38],[0,140,0],[-130,90,-0.5],[140,80,0.5]];
    spikes.forEach(([dx,h,lean],n)=>{ const g0=Math.min(1,Math.max(0,(k-n*0.018)/0.1)), grow=1-Math.pow(1-g0,3); if(grow<=0) return; const H=h*s*grow, w=(26+h/12)*s;
      const bx=tg.x+dx*s, by=foot+(n%3)*4*s, sx=shatter*(dx>=0?1:-1)*90*s, sy=-shatter*shatter*-120*s;
      c.save(); c.globalAlpha=fade*(1-shatter); c.translate(bx+sx,by+sy); c.rotate(lean+shatter*(dx>=0?1.2:-1.2));
      const g=c.createLinearGradient(-w,0,w,0); g.addColorStop(0,"rgba(150,215,245,.92)"); g.addColorStop(0.45,"rgba(235,252,255,.95)"); g.addColorStop(1,"rgba(110,180,230,.9)");
      c.fillStyle=g; c.beginPath(); c.moveTo(-w,0); c.lineTo(-w*0.55,-H*0.7); c.lineTo(0,-H); c.lineTo(w*0.5,-H*0.66); c.lineTo(w,0); c.closePath(); c.fill();
      c.strokeStyle="rgba(255,255,255,.95)"; c.lineWidth=2.5*s; c.beginPath(); c.moveTo(-w*0.55,-H*0.7); c.lineTo(0,-H); c.lineTo(0,0); c.stroke(); c.restore(); });
    if(shatter>0) for(let n=0;n<16;n++){ const a=-Math.PI*((n*37%100)/100), r=shatter*(120+n*9)*s, x=tg.x+Math.cos(a)*r, y=foot-90*s+Math.sin(a)*r+shatter*shatter*160*s, z=(6+n%4*3)*s;
      c.save(); c.globalAlpha=(1-shatter)*fade; c.translate(x,y); c.rotate(n+te/90); c.fillStyle="#e6f8ff"; c.beginPath(); c.moveTo(0,-z); c.lineTo(z*0.5,z*0.6); c.lineTo(-z*0.5,z*0.6); c.closePath(); c.fill(); c.restore(); }
    c.globalCompositeOperation="lighter"; const g=c.createRadialGradient(tg.x,foot-80*s,0,tg.x,foot-80*s,200*s); g.addColorStop(0,`rgba(220,245,255,${0.5*(1-k)})`); g.addColorStop(1,"rgba(220,245,255,0)");
    c.fillStyle=g; c.beginPath(); c.arc(tg.x,foot-80*s,200*s,0,7); c.fill(); }
  c.restore();
}
/* Inferno: a wave of fire rolls along the ground from the attacker, swallows the target in a roaring bonfire, then burns down to smoke */
function atInferno(c,t,C,src,tg,s,te){
  const foot=tg.foot||tg.y+40*s, start=C-400, end=C+800; if(t<start||t>end) return;
  // one tongue of fire: red-orange outside, a yellow tongue inside it
  const flame=(x,y,w,h,ph)=>{ if(h<4) return; for(const [k,c0,c1] of [[1,"rgba(232,72,40,.92)","rgba(255,120,40,.85)"],[0.62,"rgba(255,214,90,.95)","rgba(255,170,50,.9)"]]){
      const ww=w*k, hh=h*k, sw=Math.sin(te/70+ph)*ww*0.6, g=c.createLinearGradient(0,y,0,y-hh); g.addColorStop(0,c0); g.addColorStop(0.6,c1); g.addColorStop(1,"rgba(255,150,40,0)");
      c.fillStyle=g; c.beginPath(); c.moveTo(x-ww,y); c.bezierCurveTo(x-ww*1.15,y-hh*0.5,x+sw-ww*0.35,y-hh*0.72,x+sw,y-hh); c.bezierCurveTo(x+sw+ww*0.35,y-hh*0.72,x+ww*1.15,y-hh*0.5,x+ww,y); c.closePath(); c.fill(); } };
  const dir=tg.x>src.x?1:-1; c.save();
  if(t<C){ const k=(t-start)/400, front=src.x+(tg.x-src.x)*Math.pow(k,1.25);
    // chunky cartoon fire in the monsters' solid style: a rounded flame with side lobes, layered red, orange, yellow and a pale-hot core
    const blaze=(x,y,w,h,ph)=>{ if(h<6||w<3) return;
      for(const [m,col,dy] of [[1,"#e2483f",0],[0.74,"#ff8a3d",0.04],[0.5,"#ffd23f",0.08],[0.26,"#fff3c0",0.1]]){
        const ww=w*m, hh=h*m, by=y+h*dy*0.2, sw=Math.sin(te/85+ph)*ww*0.45, lob=Math.sin(te/110+ph*1.7)*0.12;
        c.fillStyle=col; c.beginPath(); c.moveTo(x-ww,by);
        c.bezierCurveTo(x-ww*1.35,by-hh*0.35,x-ww*(0.55+lob),by-hh*0.48,x-ww*0.7,by-hh*0.62);
        c.bezierCurveTo(x-ww*0.55,by-hh*0.82,x+sw-ww*0.15,by-hh*0.86,x+sw,by-hh);
        c.bezierCurveTo(x+sw+ww*0.2,by-hh*0.8,x+ww*(0.75-lob),by-hh*0.7,x+ww*0.6,by-hh*0.5);
        c.bezierCurveTo(x+ww*1.3,by-hh*0.38,x+ww*1.25,by-hh*0.05,x+ww,by);
        c.quadraticCurveTo(x,by+ww*0.35,x-ww,by); c.closePath(); c.fill(); } };
    c.globalCompositeOperation="lighter"; const g=c.createRadialGradient(front,foot,0,front,foot,120*s); g.addColorStop(0,"rgba(255,190,80,.75)"); g.addColorStop(1,"rgba(255,110,40,0)");
    c.fillStyle=g; c.beginPath(); c.ellipse((src.x+front)/2,foot,Math.abs(front-src.x)/2+110*s,32*s,0,0,7); c.fill(); c.globalCompositeOperation="source-over";
    const n=Math.max(1,Math.round(Math.abs(front-src.x)/(40*s)));
    for(let j=0;j<n;j++){ const f=j/n, x=src.x+(front-src.x)*f, life=Math.min(1,(1-f)*4)*(f<0.25?0.4+f*2.4:1), h=(70+40*Math.sin(j*2.3+te/120))*s*life, w=(24+6*Math.sin(j*1.3))*s*Math.min(1,life*1.3);
      blaze(x,foot+((j*7)%5)*s,w,h,j*1.9); }
    // the leading edge: a billowing ball of fire rolling along the floor
    const roll=te/90*dir;
    for(let j=0;j<5;j++){ const a=roll+j*1.26, rx=front+Math.cos(a)*26*s, ry=foot-58*s+Math.sin(a)*22*s, r=(30+6*Math.sin(te/70+j))*s;
      c.fillStyle=j%2?"#ff8a3d":"#e2483f"; c.beginPath(); c.arc(rx,ry,r,0,7); c.fill(); }
    c.fillStyle="#ffd23f"; c.beginPath(); c.arc(front,foot-58*s,30*s,0,7); c.fill(); c.fillStyle="#fff3c0"; c.beginPath(); c.arc(front-dir*4*s,foot-62*s,15*s,0,7); c.fill();
    blaze(front,foot,46*s,190*s,9);
    for(let j=0;j<8;j++){ const ph=((te/420)+j*0.37)%1; c.fillStyle=`rgba(255,${190+j*6},90,${1-ph})`; c.beginPath(); c.arc(front-dir*ph*120*s+((j*29)%40-20)*s,foot-80*s-ph*120*s,(3+j%3)*s,0,7); c.fill(); }
    c.restore(); return; }
  const k=(t-C)/(end-C), grow=Math.min(1,k/0.1), die=k>0.6?1-(k-0.6)/0.4:1, A=grow*die;
  if(k<0.03){ AT.flash={t0:performance.now(),a:0.4}; AT.trauma=Math.max(AT.trauma,0.85); } AT.trauma=Math.max(AT.trauma,0.28*A);
  c.globalCompositeOperation="lighter"; const gl=c.createRadialGradient(tg.x,foot,0,tg.x,foot,200*s); gl.addColorStop(0,`rgba(255,150,60,${0.55*A})`); gl.addColorStop(1,"rgba(255,90,30,0)"); c.fillStyle=gl; c.beginPath(); c.ellipse(tg.x,foot,200*s,52*s,0,0,7); c.fill();
  c.globalCompositeOperation="source-over";
  const order=[...Array(24).keys()].map(n=>({n,f:(n*37%24)/23-0.5})).sort((a,b)=>Math.abs(b.f)-Math.abs(a.f));
  for(const {n,f} of order){ const x=tg.x+f*240*s, mid=Math.max(0.12,1-Math.abs(f)*1.7), h=(70+250*mid*(0.75+0.25*Math.sin(te/60+n*2.1)))*s*A; flame(x,foot+((n*13)%9)*s,(18+18*mid)*s,h,n*1.3); }
  for(let n=0;n<16;n++){ const ph=((te/650)+n*0.41)%1; c.fillStyle=`rgba(255,${170+n*5},80,${(1-ph)*A})`; c.fillRect(tg.x+((n*53)%220-110)*s+Math.sin(te/150+n)*10*s,foot-60*s-ph*330*s,3.5*s,3.5*s); }
  if(k>0.5){ const sm=(k-0.5)/0.5; for(let n=0;n<7;n++){ const ph=Math.min(1,sm*1.2+n*0.05), x=tg.x+((n*41)%140-70)*s, y=foot-80*s-ph*230*s, r=(34+ph*44)*s;
      const g=c.createRadialGradient(x,y,0,x,y,r); g.addColorStop(0,`rgba(70,60,62,${0.5*(1-ph)})`); g.addColorStop(1,"rgba(70,60,62,0)"); c.fillStyle=g; c.beginPath(); c.arc(x,y,r,0,7); c.fill(); }
    c.fillStyle=`rgba(40,22,16,${0.45*sm*(k<0.95?1:(1-k)/0.05)})`; c.beginPath(); c.ellipse(tg.x,foot+3*s,150*s,30*s,0,0,7); c.fill(); }
  c.restore();
}
/* Tsunami: a wall of water rises behind the attacker, rolls across with a curling crest of foam and crashes onto the target */
function atTsunami(c,t,C,src,tg,s,te){
  const foot=tg.foot||tg.y+40*s, start=C-620, end=C+700; if(t<start||t>end) return;
  const dir=tg.x>src.x?1:-1, k=Math.min(1,(t-start)/(C-start)), rise=Math.min(1,(t-start)/220);
  c.save();
  if(t<C+80){ const front=src.x-dir*120*s+(tg.x+dir*30*s-(src.x-dir*120*s))*Math.pow(k,1.4), back=front-dir*520*s, H=(240+150*k)*s*rise, curl=H*0.45;
    const g=c.createLinearGradient(0,foot-H,0,foot); g.addColorStop(0,"#7fd3f2"); g.addColorStop(0.45,"#3f8fd8"); g.addColorStop(1,"#1f4f9a");
    c.fillStyle=g; c.beginPath(); c.moveTo(back,foot);
    for(let j=0;j<=12;j++){ const f=j/12, x=back+(front-back)*f, y=foot-H*(0.35+0.65*Math.pow(f,1.6))+Math.sin(f*9+te/90)*6*s; c.lineTo(x,y); }
    c.quadraticCurveTo(front+dir*curl*0.9,foot-H-curl*0.25,front+dir*curl*0.85,foot-H+curl*0.55);
    c.quadraticCurveTo(front+dir*curl*0.3,foot-H+curl*0.2,front+dir*curl*0.15,foot-H*0.55);
    c.quadraticCurveTo(front+dir*curl*0.2,foot-H*0.2,front+dir*60*s,foot); c.closePath(); c.fill();
    c.strokeStyle="rgba(255,255,255,.9)"; c.lineWidth=9*s; c.lineCap="round"; c.beginPath(); c.moveTo(front-dir*90*s,foot-H*0.96);
    c.quadraticCurveTo(front+dir*curl*0.9,foot-H-curl*0.25,front+dir*curl*0.85,foot-H+curl*0.55); c.stroke();
    c.fillStyle="rgba(255,255,255,.85)"; for(let j=0;j<16;j++){ const ph=((te/400)+j*0.29)%1; c.beginPath(); c.arc(front+dir*(curl*0.6+ph*60*s)+((j*31)%40-20)*s,foot-H-curl*0.1+ph*ph*140*s-20*s,(3+j%4)*s,0,7); c.fill(); }
    c.strokeStyle="rgba(200,240,255,.5)"; c.lineWidth=3*s; for(let j=1;j<4;j++){ c.beginPath(); c.moveTo(back+(front-back)*0.2,foot-H*0.25*j); c.lineTo(back+(front-back)*0.85,foot-H*0.28*j); c.stroke(); }
    AT.trauma=Math.max(AT.trauma,0.25*k); }
  if(t>=C){ const q=(t-C)/(end-C), a=1-q;
    if(q<0.03){ AT.flash={t0:performance.now(),a:0.4}; AT.trauma=1; }
    for(let j=0;j<28;j++){ const ang=-Math.PI*(0.05+0.9*j/27), v=(160+((j*53)%120))*s, x=tg.x+Math.cos(ang)*v*q*1.6, y=foot-40*s+Math.sin(ang)*v*q*1.8+q*q*260*s;
      c.fillStyle=`rgba(${j%3?"120,200,245":"240,250,255"},${a})`; c.beginPath(); c.arc(x,y,(6+(j%4)*3)*s*(1-q*0.5),0,7); c.fill(); }
    c.fillStyle=`rgba(90,170,230,${0.55*a})`; c.beginPath(); c.ellipse(tg.x,foot,(160+120*q)*s,(26+10*q)*s,0,0,7); c.fill();
    c.fillStyle=`rgba(240,250,255,${0.8*a})`; c.beginPath(); c.ellipse(tg.x,foot-4*s,(120+140*q)*s,(12+6*q)*s,0,0,7); c.fill(); }
  c.restore();
}
/* Overload, Radiance, Heat Wave: shockwaves roll out from the attacker along the ground and blast the target back.
   Spark rings crackle, Light rings throw rays, Blaze rings shimmer with heat */
function atShock(c,t,C,src,tg,col,s,el,te){
  const foot=tg.foot||tg.y+40*s, start=C-360, end=C+520; if(t<start||t>end) return;
  const dir=tg.x>src.x?1:-1, dist=Math.abs(tg.x-src.x), cy=(src.foot||foot)-80*s;
  c.save(); c.globalCompositeOperation="lighter";
  const g0=c.createRadialGradient(src.x,cy,0,src.x,cy,120*s); g0.addColorStop(0,atRgb([255,255,255],0.7)); g0.addColorStop(0.4,atRgb(col,0.5)); g0.addColorStop(1,atRgb(col,0)); c.fillStyle=g0; c.beginPath(); c.arc(src.x,cy,120*s,0,7); c.fill();
  for(let r=0;r<4;r++){ const born=start+r*110, age=(t-born)/(C-start+260); if(age<0||age>1) continue;
    const x=src.x+dir*(40*s+(dist+120*s)*age), h=(110+70*age)*s, w=(26+30*age)*s, a=(1-age)*(age<0.1?age/0.1:1);
    c.save(); c.translate(x,cy);
    if(el==="Spark"){ c.strokeStyle=atRgb([255,245,170],a); c.lineWidth=5*s; c.beginPath(); const seed=Math.floor(te/50)+r*7;
      for(let j=0;j<=16;j++){ const q=-Math.PI/2+Math.PI*j/16, jj=((seed*31+j*17)%10)/10-0.5; c[j?"lineTo":"moveTo"](dir*Math.cos(q)*w*(1+jj*0.5),Math.sin(q)*h*(1+jj*0.15)); } c.stroke(); }
    const g=c.createLinearGradient(-dir*w,0,dir*w,0); g.addColorStop(0,atRgb(col,0)); g.addColorStop(0.7,atRgb(col,0.55*a)); g.addColorStop(1,atRgb([255,255,255],0.85*a));
    c.fillStyle=g; c.beginPath(); c.ellipse(0,0,w,h,0,-Math.PI/2,Math.PI/2,dir<0); c.fill();
    if(el==="Light"){ c.fillStyle=atRgb([255,250,200],0.35*a); for(let j=0;j<6;j++){ const q=-0.9+j*0.36; c.beginPath(); c.moveTo(0,0); c.lineTo(dir*Math.cos(q-0.05)*h*2,Math.sin(q-0.05)*h*2); c.lineTo(dir*Math.cos(q+0.05)*h*2,Math.sin(q+0.05)*h*2); c.closePath(); c.fill(); } }
    if(el==="Blaze"){ c.strokeStyle=atRgb([255,190,90],0.5*a); c.lineWidth=3*s; for(let j=-2;j<=2;j++){ c.beginPath(); for(let y=-h;y<=h;y+=8*s) c.lineTo(dir*(w*0.6+Math.sin(y/14+te/60+j)*6*s)-dir*j*12*s,y); c.stroke(); } }
    c.restore(); }
  if(t>=C){ const q=(t-C)/(end-C); if(q<0.03){ AT.flash={t0:performance.now(),a:0.35}; AT.trauma=Math.max(AT.trauma,0.8); }
    for(let j=0;j<14;j++){ const ang=(j/14)*Math.PI*2, r=q*170*s; c.strokeStyle=atRgb(j%2?col:[255,255,255],1-q); c.lineWidth=4*s; c.beginPath(); c.moveTo(tg.x+Math.cos(ang)*r*0.4,tg.y+Math.sin(ang)*r*0.4); c.lineTo(tg.x+Math.cos(ang)*r,tg.y+Math.sin(ang)*r); c.stroke(); } }
  c.restore();
}
/* Nightmare: the target's shadow turns into a pool of dark, tendrils curl up round it and eyes blink open in the dark */
function atNightmare(c,t,C,tg,col,s,te){
  const foot=tg.foot||tg.y+40*s, start=C-450, end=C+650; if(t<start||t>end) return;
  const k=Math.min(1,(t-start)/450), fade=t>end-220?(end-t)/220:1, A=k*fade;
  c.save(); c.fillStyle=`rgba(14,6,26,${0.5*A})`; c.fillRect(-5000,-5000,10000,10000);
  const pool=c.createRadialGradient(tg.x,foot,0,tg.x,foot,170*s); pool.addColorStop(0,`rgba(20,6,34,${0.95*A})`); pool.addColorStop(0.7,`rgba(60,20,90,${0.7*A})`); pool.addColorStop(1,"rgba(60,20,90,0)");
  c.fillStyle=pool; c.beginPath(); c.ellipse(tg.x,foot,170*s*k,42*s*k,0,0,7); c.fill();
  for(let j=0;j<7;j++){ const side=j%2?1:-1, bx=tg.x+side*(25+j*12)*s, grow=Math.min(1,Math.max(0,(t-start-j*45)/260)), H=(150+40*(j%3))*s*grow;
    c.strokeStyle=`rgba(40,14,60,${0.95*fade})`; c.lineWidth=(16-j)*s; c.lineCap="round"; c.beginPath(); c.moveTo(bx,foot);
    for(let y=0;y<=H;y+=10*s){ const f=y/H; c.lineTo(bx-side*f*f*60*s+Math.sin(f*6+te/120+j)*12*s*f,foot-y); } c.stroke();
    c.strokeStyle=`rgba(170,90,230,${0.5*fade})`; c.lineWidth=3*s; c.stroke(); }
  const eyes=[[-240,-200],[200,-250],[-120,-310],[280,-120],[-320,-90],[90,-340],[10,-230]];
  eyes.forEach(([dx,dy],j)=>{ const open=Math.max(0,Math.min(1,(t-start-120-j*70)/160)), blink=Math.abs(Math.sin(te/400+j))>0.97?0.1:1, h=7*s*open*blink, x=tg.x+dx*s, y=foot+dy*s;
    if(open<=0) return; const E=2; c.fillStyle=`rgba(255,214,90,${0.95*fade})`; for(const ox of [-14,14]){ c.beginPath(); c.ellipse(x+ox*s*E,y,10*s*E,h*E,0,0,7); c.fill(); }
    c.fillStyle=`rgba(20,6,34,${fade})`; for(const ox of [-14,14]){ c.beginPath(); c.ellipse(x+ox*s*E,y,3*s*E,h*0.9*E,0,0,7); c.fill(); } });
  if(t>=C&&t<C+60){ AT.trauma=Math.max(AT.trauma,0.7); }
  c.restore();
}
/* Maelstrom and Null Storm: a spinning funnel, narrow at the ground and wide at the top; water gets foam and spray */
function atFunnel(c,t,C,tg,col,s,el,te){
  const foot=tg.foot||tg.y+40*s, start=C-220, end=C+700; if(t<start||t>end) return;
  const up=Math.min(1,(t-start)/260), fade=t>end-200?(end-t)/200:1, H=520*s*up, water=el==="Tide", fire=el==="Blaze";
  const base=water?[70,140,230]:fire?[240,110,40]:col, foam=water?[235,250,255]:fire?[255,230,140]:[230,210,255];
  if(t>=C&&t<C+40){ AT.trauma=Math.max(AT.trauma,0.8); } AT.trauma=Math.max(AT.trauma,0.25*fade*up);
  c.save(); const rows=26;
  for(let r=rows;r>=0;r--){ const f=r/rows, y=foot-f*H, w=(22+f*f*190+Math.sin(te/90+r)*6)*s, sway=Math.sin(te/260+f*3)*30*s*f;
    c.fillStyle=atRgb(atMix(base,[255,255,255],0.15*Math.sin(r+te/80)+0.1),0.55*fade); c.beginPath(); c.ellipse(tg.x+sway,y,w,w*0.22+4*s,0,0,7); c.fill();
    c.strokeStyle=atRgb(foam,0.75*fade); c.lineWidth=3*s; const ph=(te/70+r*0.9)%(Math.PI*2); c.beginPath(); c.ellipse(tg.x+sway,y,w,w*0.22+4*s,0,ph,ph+1.4); c.stroke(); }
  for(let n=0;n<24;n++){ const ph=((te/600)+n*0.23)%1, f=(n*37%100)/100, y=foot-f*H, a=te/120+n, w=(22+f*f*190)*s+ph*60*s;
    c.fillStyle=atRgb(foam,(1-ph)*fade); c.beginPath(); c.arc(tg.x+Math.cos(a)*w,y+Math.sin(a)*8*s-ph*20*s,(3+n%3)*s,0,7); c.fill(); }
  c.fillStyle=atRgb(foam,0.5*fade); c.beginPath(); c.ellipse(tg.x,foot,(90+30*Math.sin(te/100))*s,22*s,0,0,7); c.fill();
  c.restore();
}
/* lightning specials: a jagged bolt cracks down from the sky onto the target three times, with a scorch glow on the ground */
function atMegaBolt(c,t,C,tg,col,s,te){
  const hits=[C-130,C,C+150], on=hits.find(h=>t>=h-30&&t<h+110); const foot=tg.foot||tg.y+40*s;
  if(t>C-260&&t<C+420){ const g=c.createRadialGradient(tg.x,foot,0,tg.x,foot,90*s); g.addColorStop(0,`rgba(${col},${t<C?0.35:0.6})`); g.addColorStop(1,`rgba(${col},0)`);
    c.save(); c.globalCompositeOperation="lighter"; c.fillStyle=g; c.beginPath(); c.ellipse(tg.x,foot,110*s,30*s,0,0,7); c.fill(); c.restore(); }
  if(on==null) return;
  const k=(t-(on-30))/140, a=k<0.25?1:Math.max(0,1-(k-0.25)/0.75), top=foot-900*s, seed=Math.floor(on/7)+Math.floor(te/55);
  const pts=[[tg.x+((seed*37)%40-20)*s,top]]; let x=pts[0][0];
  for(let i=1;i<=9;i++){ const y=top+(foot-top)*i/9; x+=(((seed*131+i*977)%100)/100-0.5)*70*s; if(i===9) x=tg.x; pts.push([x,y]); }
  if(k<0.2) AT.flash={t0:performance.now(),a:0.35};
  AT.trauma=Math.max(AT.trauma,0.55*a);
  c.save(); c.globalCompositeOperation="lighter"; c.lineJoin="round"; c.lineCap="round";
  const path=()=>{ c.beginPath(); pts.forEach((p,i)=>c[i?"lineTo":"moveTo"](p[0],p[1])); };
  c.strokeStyle=`rgba(${col},${0.35*a})`; c.lineWidth=90*s; path(); c.stroke();
  c.strokeStyle=`rgba(${col},${0.85*a})`; c.lineWidth=36*s; path(); c.stroke();
  c.strokeStyle=`rgba(255,255,255,${a})`; c.lineWidth=14*s; path(); c.stroke();
  for(let f=2;f<8;f+=2){ const p=pts[f], q=[p[0]+(((seed+f)*53)%2?1:-1)*60*s,p[1]+50*s]; c.strokeStyle=`rgba(255,255,255,${0.7*a})`; c.lineWidth=3*s; c.beginPath(); c.moveTo(p[0],p[1]); c.lineTo((p[0]+q[0])/2+12*s,(p[1]+q[1])/2); c.lineTo(q[0],q[1]); c.stroke(); }
  const g=c.createRadialGradient(tg.x,foot,0,tg.x,foot,80*s); g.addColorStop(0,`rgba(255,255,255,${a})`); g.addColorStop(1,`rgba(${col},0)`); c.fillStyle=g; c.beginPath(); c.arc(tg.x,foot-10*s,80*s,0,7); c.fill();
  c.restore();
}
/* meteors, ice falls and boulders. A meteor is a molten rock on fire with a long flame trail and a fireball on impact;
   an ice fall is a frozen chunk with a frost trail; a boulder is a plain rock */
function atMegaFall(c,t,C,tg,col,s,kind,dir,te,name){
  const foot=tg.foot||tg.y+40*s; if(t>C+620) return;
  const fk=name&&typeof fallKind==="function"&&/^(meteor|icefall)$/.test(kind)?fallKind(name):null, prop=fk&&fk!=="Frost"&&fk!=="Stone";
  const fire=kind==="meteor"&&!fk||fk==="Stone", ice=kind==="icefall"&&!fk||fk==="Frost", R=(fire?70:82)*s;
  if(prop&&t<C){ const k=t/C, e=Math.pow(k,1.6), x=tg.x-dir*240*s*(1-e), y=foot-R*0.7-640*s*(1-e);   // a named prop drops as itself, with speed lines and no fire (17 Nov 2026 audit)
    const sh=c.createRadialGradient(tg.x,foot,0,tg.x,foot,R*1.8); sh.addColorStop(0,`rgba(0,0,0,${0.35*k})`); sh.addColorStop(1,"rgba(0,0,0,0)"); c.fillStyle=sh; c.beginPath(); c.ellipse(tg.x,foot,R*1.8*(0.5+k*0.5),R*0.4,0,0,7); c.fill();
    c.save(); c.strokeStyle="rgba(255,255,255,.7)"; c.lineWidth=3*s; for(let j=-2;j<=2;j++){ c.beginPath(); c.moveTo(x+j*R*0.3+dir*30*s,y-R*1.2); c.lineTo(x+j*R*0.3+dir*90*s,y-R*2.6); c.stroke(); } c.restore();
    c.save(); c.translate(x,y); c.rotate(Math.sin(te/120)*0.25); c.scale(R/22,R/22); fallProp(c,fk,te,{body:col}); c.restore(); return; }
  if(t<C){ const k=t/C, e=Math.pow(k,1.6), sx=-dir*240*s, sy=-640*s, x=tg.x+sx*(1-e), y=foot-R*0.7+sy*(1-e), back=Math.atan2(sy,sx);
    const sh=c.createRadialGradient(tg.x,foot,0,tg.x,foot,R*1.8); sh.addColorStop(0,`rgba(0,0,0,${0.35*k})`); sh.addColorStop(1,"rgba(0,0,0,0)"); c.fillStyle=sh; c.beginPath(); c.ellipse(tg.x,foot,R*1.8*(0.5+k*0.5),R*0.4,0,0,7); c.fill();
    if(fire){ c.save();
      for(let j=14;j>=0;j--){ const b=j/14, d=b*520*s, jx=x+Math.cos(back)*d+Math.sin(te/40+j)*8*s*b, jy=y+Math.sin(back)*d, r=R*(1.15-b*0.75);
        c.fillStyle=b>0.7?`rgba(90,80,80,${0.35*(1-b)})`:atRgb(b<0.18?[255,245,190]:b<0.4?[255,190,60]:[230,90,30],0.8*(1-b*0.9)); c.beginPath(); c.arc(jx,jy,r,0,7); c.fill(); }
      c.globalCompositeOperation="lighter";
      for(let n=0;n<10;n++){ const ph=((te/300)+n*0.31)%1, d=ph*300*s; c.fillStyle=`rgba(255,200,90,${1-ph})`; c.beginPath(); c.arc(x+Math.cos(back+((n*13)%7-3)*0.06)*d,y+Math.sin(back+((n*13)%7-3)*0.06)*d,(2.5+n%3)*s,0,7); c.fill(); }
      const cap=c.createRadialGradient(x-Math.cos(back)*R*0.5,y-Math.sin(back)*R*0.5,0,x,y,R*1.7); cap.addColorStop(0,"rgba(255,255,230,.95)"); cap.addColorStop(0.35,"rgba(255,200,80,.7)"); cap.addColorStop(1,"rgba(255,90,20,0)");
      c.fillStyle=cap; c.beginPath(); c.arc(x,y,R*1.7,0,7); c.fill(); c.restore(); }
    else { c.save(); c.globalCompositeOperation="lighter"; for(let j=0;j<10;j++){ const b=j/10; c.fillStyle=atRgb(ice?[200,240,255]:col,0.5*(1-b)); c.beginPath(); c.arc(x+Math.cos(back)*b*420*s,y+Math.sin(back)*b*420*s,R*(1-b*0.7),0,7); c.fill(); } c.restore(); }
    c.save(); c.translate(x,y); c.rotate(t/140*dir);
    c.beginPath(); for(let j=0;j<(ice?6:9);j++){ const a=j/(ice?6:9)*Math.PI*2, r=ice?(j%2?R*0.65:R*1.15):R*(0.82+((j*37)%10)/40); c[j?"lineTo":"moveTo"](Math.cos(a)*r,Math.sin(a)*r); } c.closePath();
    const g=c.createRadialGradient(-R*0.3,-R*0.3,2,0,0,R*1.2);
    if(fire){ g.addColorStop(0,"#ffcf70"); g.addColorStop(0.45,"#a4401c"); g.addColorStop(1,"#3a1610"); } else { g.addColorStop(0,ice?"#f2fbff":"#d8c8b0"); g.addColorStop(0.5,ice?"#9fd8f2":"#8a6a4e"); g.addColorStop(1,ice?"#3d6e9e":"#4a2a1e"); }
    c.fillStyle=g; c.fill();
    if(fire){ c.strokeStyle="#ffb03a"; c.lineWidth=4*s; c.lineCap="round"; for(const [a,b] of [[[-0.5,-0.2],[0.1,0.25]],[[0.2,-0.6],[0.45,-0.1]],[[-0.2,0.4],[0.35,0.55]]]){ c.beginPath(); c.moveTo(a[0]*R,a[1]*R); c.lineTo((a[0]+b[0])/2*R+6*s,(a[1]+b[1])/2*R); c.lineTo(b[0]*R,b[1]*R); c.stroke(); } }
    c.restore(); return; }
  const k=(t-C)/620, a=1-k;
  if(k<0.04){ AT.flash={t0:performance.now(),a:fire?0.6:0.5}; AT.trauma=1; if(typeof spawnPuff==="function") spawnPuff(tg.x,foot,22,-Math.PI/2,3,0.22,10*s,fire?"rgba(110,95,90,1)":"rgba(235,224,200,1)",900); }
  c.save(); c.fillStyle=`rgba(40,24,18,${0.5*a})`; c.beginPath(); c.ellipse(tg.x,foot+4*s,(100+40*k)*s,(24+8*k)*s,0,0,7); c.fill();
  if(fire){ const fr=(60+220*Math.pow(k,0.5))*s, g=c.createRadialGradient(tg.x,foot-40*s,0,tg.x,foot-40*s,fr); g.addColorStop(0,`rgba(255,255,220,${a*a})`); g.addColorStop(0.3,`rgba(255,200,70,${0.9*a})`); g.addColorStop(0.65,`rgba(230,80,30,${0.7*a})`); g.addColorStop(1,"rgba(120,40,20,0)");
    c.fillStyle=g; c.beginPath(); c.arc(tg.x,foot-40*s,fr,0,7); c.fill();
    for(let n=0;n<12;n++){ const an=-Math.PI*(0.05+0.9*n/11), L=(80+180*k)*s*(0.7+(n%3)*0.2); c.fillStyle=`rgba(255,${150+n*6},60,${0.8*a})`;
      c.beginPath(); c.moveTo(tg.x+Math.cos(an-0.12)*30*s,foot-30*s+Math.sin(an-0.12)*30*s); c.quadraticCurveTo(tg.x+Math.cos(an)*L*1.1,foot-30*s+Math.sin(an)*L*1.1,tg.x+Math.cos(an+0.12)*30*s,foot-30*s+Math.sin(an+0.12)*30*s); c.fill(); }
    c.globalCompositeOperation="lighter"; for(let n=0;n<18;n++){ const an=-Math.PI*((n*41%100)/100), r=k*(200+n*12)*s; c.fillStyle=`rgba(255,200,100,${a})`; c.fillRect(tg.x+Math.cos(an)*r,foot-30*s+Math.sin(an)*r+k*k*120*s,3*s,3*s); } }
  else { c.globalCompositeOperation="lighter"; const g=c.createRadialGradient(tg.x,foot-20*s,0,tg.x,foot-20*s,140*s); g.addColorStop(0,`rgba(255,255,255,${a*a})`); g.addColorStop(0.4,atRgb(col,0.7*a)); g.addColorStop(1,atRgb(col,0));
    c.fillStyle=g; c.beginPath(); c.arc(tg.x,foot-20*s,140*s,0,7); c.fill(); }
  c.restore();
}
/* pillars, fire spins, whirlpools and mists: the ground under the target glows, then a column erupts up through it */
function atMegaRise(c,t,C,tg,col,s,kind,te){
  const foot=tg.foot||tg.y+40*s, warn=C-300, end=C+480; if(t<warn||t>end) return;
  c.save(); c.globalCompositeOperation="lighter";
  if(t<C){ const k=(t-warn)/300, g=c.createRadialGradient(tg.x,foot,0,tg.x,foot,100*s); g.addColorStop(0,`rgba(${col},${0.7*k})`); g.addColorStop(1,`rgba(${col},0)`);
    c.fillStyle=g; c.beginPath(); c.ellipse(tg.x,foot,(60+50*k)*s,(16+12*k)*s,0,0,7); c.fill();
    c.strokeStyle=`rgba(255,255,255,${0.6*k})`; c.lineWidth=3*s; c.beginPath(); c.ellipse(tg.x,foot,(100-40*k)*s,(26-10*k)*s,0,0,7); c.stroke(); c.restore(); return; }
  const k=(t-C)/(end-C), up=Math.min(1,k/0.12), env=Math.min(1,(1-k)/0.3), w=(64+10*Math.sin(te/40))*s*env, h=900*s*up, x=tg.x, swirl=/tornado|firespin|wave/.test(kind);
  if(k<0.04){ AT.flash={t0:performance.now(),a:0.4}; AT.trauma=Math.max(AT.trauma,0.8); }
  AT.trauma=Math.max(AT.trauma,0.3*env);
  const band=(ww,fill)=>{ c.fillStyle=fill; c.beginPath(); c.moveTo(x-ww,foot); for(let y=0;y<=h;y+=24) c.lineTo(x-ww*(1+0.12*Math.sin(y/30+te/50))-(swirl?Math.sin(y/90-te/120)*20*s:0),foot-y); for(let y=h;y>=0;y-=24) c.lineTo(x+ww*(1+0.12*Math.sin(y/26-te/45))-(swirl?Math.sin(y/90-te/120)*20*s:0),foot-y); c.closePath(); c.fill(); };
  band(w*1.8,`rgba(${col},${0.3*env})`); band(w,`rgba(${col},${0.8*env})`); band(w*0.4,`rgba(255,255,255,${0.95*env})`);
  if(swirl){ c.strokeStyle=`rgba(255,255,255,${0.55*env})`; c.lineWidth=4*s; for(let j=0;j<8;j++){ const y=foot-((te/3+j*120)%h); c.beginPath(); c.ellipse(x,y,w*1.2,w*0.3,0,Math.PI*0.1,Math.PI*0.9); c.stroke(); } }
  for(let j=0;j<10;j++){ const ph=((te/700+j*0.37)%1); c.fillStyle=`rgba(255,255,255,${0.8*(1-ph)*env})`; c.beginPath(); c.arc(x+((j*41)%60-30)*s*1.4,foot-ph*h*0.8,(3+(j%3))*s,0,7); c.fill(); }
  const g=c.createRadialGradient(x,foot,0,x,foot,130*s); g.addColorStop(0,`rgba(255,255,255,${env})`); g.addColorStop(1,`rgba(${col},0)`); c.fillStyle=g; c.beginPath(); c.ellipse(x,foot,130*s,36*s,0,0,7); c.fill();
  c.restore();
}
/* a special fired from range: an orb gathers at the source, then a thick beam with a white core holds on the target */
function atMegaBeam(c,t,C,o,tg,col,s){
  if(!o) return; const on=C-170, off=C+430;
  if(t<on){ const k=Math.max(0,(t-(on-300))/300); c.save(); c.globalCompositeOperation="lighter";
    const g=c.createRadialGradient(o.x,o.y,0,o.x,o.y,40*s*k+4); g.addColorStop(0,"rgba(255,255,255,.95)"); g.addColorStop(0.4,`rgba(${col},.8)`); g.addColorStop(1,`rgba(${col},0)`);
    c.fillStyle=g; c.beginPath(); c.arc(o.x,o.y,40*s*k+4,0,7); c.fill(); c.restore(); return; }
  if(t>off) return;
  const env=Math.min(1,(t-on)/80)*Math.min(1,(off-t)/160), dx=tg.x-o.x, dy=tg.y-o.y, L=Math.hypot(dx,dy)+30*s, w=38*s*env*(1+0.08*Math.sin(t/22));
  AT.trauma=Math.max(AT.trauma,0.3*env);
  c.save(); c.translate(o.x,o.y); c.rotate(Math.atan2(dy,dx)); c.globalCompositeOperation="lighter";
  const band=(h,fill)=>{ c.fillStyle=fill; c.beginPath(); c.moveTo(0,-h*0.6); for(let x=0;x<=L;x+=14){ c.lineTo(x,-h+Math.sin(x/9+t/30)*h*0.08); } c.lineTo(L,h); for(let x=L;x>=0;x-=14){ c.lineTo(x,h+Math.sin(x/11-t/26)*h*0.08); } c.lineTo(0,h*0.6); c.closePath(); c.fill(); };
  band(w*1.9,`rgba(${col},${0.28*env})`); band(w,`rgba(${col},${0.85*env})`); band(w*0.42,`rgba(255,255,255,${env})`);
  for(let r=0;r<5;r++){ const x=((t*0.9+r*L/5)%L); c.strokeStyle=`rgba(255,255,255,${0.5*env})`; c.lineWidth=3*s; c.beginPath(); c.ellipse(x,0,6*s,w*1.25,0,0,7); c.stroke(); }
  for(const [x,R] of [[0,w*1.25],[L-30*s,w*1.7]]){ const g=c.createRadialGradient(x,0,0,x,0,R); g.addColorStop(0,"rgba(255,255,255,1)"); g.addColorStop(0.45,`rgba(${col},.85)`); g.addColorStop(1,`rgba(${col},0)`);
    c.fillStyle=g; c.beginPath(); c.arc(x,0,R,0,7); c.fill(); }
  c.restore();
  if(Math.random()<0.5&&typeof spawnSparks==="function") spawnSparks(tg,Math.atan2(dy,dx)+Math.PI,2,col);
}
const AT_FAMCOL={Antik:[255,224,122],Squib:[127,211,242],Moko:[255,154,214],Booly:[159,184,255],Skit:[244,239,228],Chomp:[255,214,90],Pinch:[255,138,122],Stilt:[255,179,92],Plod:[190,196,214],Bipped:[255,170,110],Fizz:[200,140,255],Teep:[140,226,200],Lern:[255,236,150],Eagle:[250,250,240],Vampire:[200,40,60],Phoenix:[255,150,50],Kitsune:[150,200,255],Naga:[150,220,90],Yeti:[210,236,255],Puff:[255,170,210],Flit:[200,160,255],Glop:[140,220,255],Tock:[230,230,240],Mitt:[255,150,90],Brolly:[255,226,110],Spine:[150,220,110],Burr:[210,160,110],Kraken:[120,160,255],Golem:[200,190,170],Unicorn:[255,240,190],Jack:[255,170,60],Wick:[255,150,70],Lumo:[230,255,120],Snooze:[200,180,255],Inky:[150,160,200],Cobble:[200,200,190],Nimbo:[170,210,255],Dango:[255,190,210],Oaklet:[150,210,110],Roly:[190,195,205],Trundle:[170,230,230],Clank:[190,200,215],Crease:[245,245,250],Twiglet:[150,210,110],Swirl:[200,240,255],Ditty:[255,190,220],Sizzle:[255,170,90],Aero:[255,230,120],Nesta:[255,170,200],Magna:[230,90,90],Helm:[220,180,90],Bloop:[170,200,255],Sox:[255,170,200],Cuppy:[255,200,220],Suds:[190,235,255],Scoop:[255,190,170],Tome:[220,200,160],Gumball:[255,150,180],Pina:[255,220,90],Jingle:[255,215,90],Presto:[190,150,255],Vroom:[200,205,215],Shutter:[255,230,120],Yoyo:[255,170,90],Lava:[255,120,70],Pogo:[255,160,200],Tengu:[255,120,100],Tanuki:[210,160,110],Mermaid:[130,230,225],Diwata:[255,160,210],Sphinx:[255,220,110],Garuda:[255,200,80],Werewolf:[200,206,220],Minotaur:[210,150,100],Dragon:[130,210,100],Thunderbird:[255,230,90],Hydra:[170,110,230],Griffin:[255,170,80],Kirin:[120,220,220],Salamander:[255,140,60],Bakunawa:[90,150,240],Cerberus:[230,90,80],Djinn:[110,160,255],Troll:[130,200,100],Mummy:[240,236,220],Sarimanok:[255,120,100],Cthulhu:[110,200,120],Hastur:[245,214,80],Shoggoth:[150,150,170],Dagon:[110,220,210],Migo:[240,150,190],Nightgaunt:[160,120,230],Ghoul:[200,200,200],Gug:[240,150,190],Yog:[170,110,240],Shub:[140,110,80]};
/* one side's pose and offset this frame, the way the battle's sideState works */
/* how far it is, in the attacker's own drawing units, from its middle to the near edge of the target, so a tentacle, trunk or
   neck can be stretched to land exactly on the target's edge */
const atUnitOf=sp=>Math.min(0.5,96/(CHIBI.height(sp.stage,sp.marks,sp.family)+20))*2.3;
function atGapU(S){ const O=S.foe; if(!O||!S.spec||!O.spec||S.dx==null||O.dx==null) return null; try{ return (Math.abs(O.dx-S.dx)-CHIBI.width(O.spec.stage,O.spec.family)*atUnitOf(O.spec)*0.5)/atUnitOf(S.spec); }catch(err){ return null; } }
function atSideState(S,te){
  const out={f:0,arc:0,lift:0,rot:0,sx:1,sy:1,pose:null,flash:0,off:[0,0],alpha:1};
  const A=S.anim; if(A&&te<A.t0){ const ch=S.charge, k=ch?(te-ch.t0)/ch.d:1, sp=ch&&ch.tier==="special";
      if(ch&&ch.tier==="light"){ const q=eo(Math.min(1,k)); out.pose="determined"; out.off[0]-=(S.dir||1)*7*q; out.sy=1-0.08*q; out.sx=1+0.06*q; out.rot-=(S.dir||1)*0.06*q; }   // a basic move just rears back
      else { out.pose=sp?(k<0.55?"determined":"cast"):"effort"; out.off[0]+=Math.sin(te/16)*(1+2.5*k)*(ch&&ch.soft?0.6:1); out.sy=1-0.07*k; out.sx=1+0.05*k; out.flash=k>0.82&&Math.floor(te/45)%2?3:0; }
      // a signature's wind-up moves the body to match it: floating up, digging in or flickering in the dark
      const W=ch&&ch.wind, kk=Math.min(1,k);
      if(W&&/^(vortex|halo|moon|sigil|melody|gold|storm|field|bubbles|fireflies|lava)$/.test(W)){ out.arc=-(ch.soft?9:16)*eo(kk)-Math.sin(te/200)*2*kk; out.off[0]*=0.4; }
      else if(W==="quake"||W==="fury"){ out.sy=1-0.13*kk; out.sx=1+0.09*kk; out.off[0]+=Math.sin(te/11)*2.5*kk; }
      else if(W==="shadow") out.alpha=0.78+0.22*Math.sin(te/60);
      else if(W==="gears"||W==="steam") out.rot+=Math.sin(te/40)*0.05*kk;
      else if(W==="signal"){ out.off[0]+=(atH(Math.floor(te/40))-0.5)*4*kk; out.sx*=1+0.03*Math.sin(te/25); } }
  else if(A){ const t=(te-A.t0)*A.rate, K=ANIM[A.kind]; if(t>(A.mega?Math.max(K.D,K.C+950):K.D)) S.anim=null; else Object.assign(out,K.atk(t,{foeH:60,perp:[0,-1],dir:S.dir,name:A.name,fam:S.spec&&S.spec.family,stage:S.spec&&S.spec.stage,gapU:atGapU(S),gap:S.foe&&S.foe.dx!=null&&S.dx!=null?Math.abs(S.foe.dx-S.dx):null})); }
  const O=S.foe.anim; if(O&&!S.anim){ const t=(te-O.t0)*O.rate, K=ANIM[O.kind]; if(t<=K.D&&K.def){ const d=K.def(t,{foeH:60,perp:[0,-1],dir:S.dir,name:O.name,gap:S.foe&&S.foe.dx!=null&&S.dx!=null?Math.abs(S.foe.dx-S.dx):null}); if(d) Object.assign(out,d); } }
  if(S.pose&&te<S.pose.until&&!S.anim) out.pose=S.pose.p;
  if(S.recoil){ const k=(te-S.recoil.t0)/170; if(k>1) S.recoil=null; else out.off[0]-=S.dir*S.recoil.amt*Math.sin(k*Math.PI); }
  const dg=atDodge(S,te), R=S.react;
  if(dg){ out.off[0]+=S.dir*dg.dx; out.off[1]+=dg.dy; out.rot+=S.dir*dg.rot; out.sx*=dg.sx; out.sy*=dg.sy; out.pose=dg.pose; if(dg.alpha!=null) out.alpha*=dg.alpha; out.doff=[S.dir*dg.dx,dg.dy]; }
  else if(R&&te>=R.t0){ const dur=R.kind==="hit"?(R.tier==="heavy"?560:420):380, k=(te-R.t0)/dur;
    if(k>1) S.react=null;
    else if(R.kind==="hit"){ const T=AT_TIER[R.tier], dt=te-R.t0; out.pose="hit"; out.flash=T.white&&!R.own?(dt<18?2:dt<T.flash?1:0):dt<(R.own?40:T.flash)?3:0;
      out.off[0]-=S.dir*({light:14,medium:20,heavy:30,special:46}[R.tier]||14)*(k<0.25?eo(k/0.25):1-eo((k-0.25)/0.75)); out.rot-=S.dir*0.12*(R.tier==="heavy"?1.6:1)*Math.sin(Math.min(1,k*1.5)*Math.PI);
      const q=Math.max(0,1-dt/180), big=R.tier==="special"?1.8:R.tier==="heavy"?1.3:1; out.sx*=1+0.16*big*q; out.sy*=1-0.13*big*q; }
    else { const s2=Math.sin(k*Math.PI); out.pose="dodge"; out.off[0]-=S.dir*22*s2; out.off[1]-=12*s2; } }
  if(S.hop){ const k=(te-S.hop.t0)/(S.hop.d||380); if(k>1) S.hop=null; else { out.arc-=Math.sin(k*Math.PI)*S.hop.h; if(!out.pose) out.pose="jump"; } }
  if(S.ko!=null){ out.pose="ko"; const k=(te-S.ko-500)/220; if(k>0){ out.alpha=Math.max(0,1-k); } }
  return out;
}
function atDraw(now,dte){
  const cv=document.getElementById("at-cv"); if(!cv) return; const c=cv.getContext("2d"), W=AT.W, H=AT.H, dpr=AT.dpr, ar=AT.ar, te=AT.te;
  CB.te=te;   // the battle helpers (sparks, dust, bursts) run on this clock
  const WW=AT.WW||W;   // the arena is wider than the screen and the camera follows the fight
  const HH=AT.HH, FY=AT.FY;
  if(!AT.bg){ const b=document.createElement("canvas"); b.width=WW*dpr; b.height=HH*dpr; const x=b.getContext("2d"); x.scale(dpr,dpr); atStage(x,WW,HH,FY,AT.opts&&AT.opts.wild); AT.bg=b; }
  const shake=AT.trauma*AT.trauma*7; AT.trauma=Math.max(0,AT.trauma-dte/700); const cine=AT.cine&&te-AT.cine.t0<AT.cine.d?AT.cine:null, ck=cine?(te-cine.t0)/cine.d:0;
  const sx=shake?Math.sin(te/23)*shake:0, sy=shake?Math.cos(te/31)*shake*0.6:0;
  const floor=FY, scale=2.3, SEP=(58*scale-AR.BODY/AR.LEN*(WW-140))/(1-AR.BODY/AR.LEN), K=(WW-140-SEP)/AR.LEN, X=(x,right)=>70+x*K+(right?SEP:0), alpha=Math.min(1,AT.acc/AR.DT);
  // glide between engine steps, then ease toward that so pushes and swaps slide instead of jumping
  // while a move plays the clock is stopped, so swaps and knockback show at once instead of waiting for the next step
  const shown=ar.p.map(p=>ar.turn||p.px==null?p.x:p.px+(p.x-p.px)*alpha);
  ar.p.forEach((p,i)=>{ const S=AT.side[i], want=ar.duel?duTileX((shown[i]-DU.X0)/DU.S):X(shown[i],shown[i]>shown[1-i]||shown[i]===shown[1-i]&&i===1);
    const hop=S.hop&&te-S.hop.t0<520; S.x=S.x==null?want:S.x+(want-S.x)*(1-Math.exp(-dte/(hop?95:45))); });
  AT.side.forEach(S=>{ S.dx=S.x; });
  // the camera zooms with the gap, MR2 style: in close when they're face to face, pulled back to both walls when they're far apart
  { const a=AT.side[0].dx, b=AT.side[1].dx, V=Math.max(W/1.35,Math.min(WW,Math.abs(b-a)+110*scale));
    let z=W/V, mid=(a+b)/2, fast=false;
    const hv=[0,1].find(i=>AT.side[i].charge&&te-AT.side[i].charge.t0<AT.side[i].charge.d&&AT.side[i].charge.tier==="heavy");
    if(hv!=null){ z*=1.12; mid=mid*0.6+AT.side[hv].dx*0.4; }
    if(cine&&ck<0.86){ z=Math.min(2.2,z*1.75); mid=AT.side[cine.i].dx; fast=true; } else if(cine) fast=true;
    // a special's release frames the target, so a glacier or a funnel at the far wall stays on screen
    const rel=[0,1].find(i=>{ const A=AT.side[i].anim; return A&&A.mega&&te>=A.t0&&(te-A.t0)*A.rate<ANIM[A.kind].C+700; });
    if(rel!=null&&!cine){ mid=AT.side[rel].dx*0.25+AT.side[1-rel].dx*0.75; z*=0.92; }
    // outside a special's close-up, both Snabits always stay in the shot however the camera leans
    if(!cine||ck>=0.86){ const need=Math.max(Math.abs(a-mid),Math.abs(b-mid))+60*scale+(ar.duel&&ar.needs(0)&&!ar.turn&&atPushMove(ar)?DU_TW*1.6:0); z=Math.min(z,W/(2*need)); }
    AT.zoom=AT.zoom==null?z:AT.zoom+(z-AT.zoom)*(1-Math.exp(-dte/(fast?90:260)));
    if(!cine||ck>=0.86){ const need=Math.max(Math.abs(a-mid),Math.abs(b-mid))+60*scale+(ar.duel&&ar.needs(0)&&!ar.turn&&atPushMove(ar)?DU_TW*1.6:0); AT.zoom=Math.max(AT.zMin||0,Math.min(AT.zoom,W/(2*need))); }   // a knockback pulls the camera out at once, so nobody is thrown off the screen
    const v=W/AT.zoom, want=Math.max(0,Math.min(WW-v,mid-v/2)); AT.cam=AT.cam==null?want:AT.cam+(want-AT.cam)*(1-Math.exp(-dte/(fast?70:140))); AT.cam=Math.max(0,Math.min(WW-v,AT.cam)); }
  const pk=AT.punch?Math.max(0,1-(te-AT.punch.t0)/260):0, z=AT.zoom*(1+(AT.punch?AT.punch.amt:0)*Math.sin(Math.min(1,pk)*Math.PI*0.5)*pk), zc=W/2;
  const tilt=cine?0.06*Math.sin(Math.min(1,ck/0.2)*Math.PI/2)*(ck<0.86?1:Math.max(0,1-(ck-0.86)/0.14)):0;
  c.setTransform(dpr,0,0,dpr,0,0); c.clearRect(0,0,W,H);
  if(tilt){ c.translate(W/2,AT.floorS); c.rotate(-tilt*(AT.side[cine.i].dir||1)); c.translate(-W/2,-AT.floorS); }
  c.translate(sx,AT.floorS+sy); c.translate(zc,0); c.scale(z/AT.zoom,z/AT.zoom); c.translate(-zc,0); c.scale(AT.zoom,AT.zoom); c.translate(-AT.cam,-FY); c.drawImage(AT.bg,0,0,WW,HH); if(typeof atCrowdDraw==="function") atCrowdDraw(c,te);
  if(ar.duel){ AT.inv=c.getTransform().invertSelf(); atTiles(c,FY,te); }
  // a special's charge dims the arena and throws speed lines out from the attacker
  if(cine){ const fade=Math.min(1,ck/0.15)*(ck<0.86?1:Math.max(0,1-(ck-0.86)/0.14)), P=AT.lastPlaced&&AT.lastPlaced[cine.i];
    c.fillStyle=`rgba(10,8,22,${0.72*fade})`; c.fillRect(0,0,WW,HH);
    if(P){ const cx=P.center?P.center.x:P.x, cy=P.center?P.center.y:P.y, col=cine.col; c.save(); c.lineCap="round";
      for(let k=0;k<28;k++){ const a=k/28*Math.PI*2+((k*37)%11)*0.03, ph=((te/260+k*0.37)%1), r0=90+ph*260, r1=r0+60+((k*53)%40);
        c.strokeStyle=`rgba(${col[0]},${col[1]},${col[2]},${0.55*fade*(1-ph)})`; c.lineWidth=(3+((k*7)%4))/AT.zoom*1.4;
        c.beginPath(); c.moveTo(cx+Math.cos(a)*r0,cy+Math.sin(a)*r0); c.lineTo(cx+Math.cos(a)*r1,cy+Math.sin(a)*r1); c.stroke(); } c.restore(); } }
  const toWorld=c.getTransform().inverse();   // the drawing records its eyes, hands and head in canvas pixels; this turns them back into arena units
  // the gap between them on the floor
  { const a=Math.min(AT.side[0].dx,AT.side[1].dx), b=Math.max(AT.side[0].dx,AT.side[1].dx), y=floor+16, band=arBand(ar.gap());
    c.strokeStyle=AT_RC[band]; c.lineWidth=3; c.setLineDash([6,5]); c.beginPath(); c.moveTo(a,y); c.lineTo(b,y); c.stroke(); c.setLineDash([]);
  }
  const placed=AT.lastPlaced=[null,null];
  const lunging=i=>{ const A=AT.side[i].anim; return A&&A.contact&&te>=A.t0; };
  const behindFoe=i=>{ const A=AT.side[i].anim, K=A&&ANIM[A.kind]; return !!(K&&K.behind&&te>=A.t0&&(te-A.t0)*A.rate<K.D); };   // a move that puts the attacker behind its target draws it first
  (behindFoe(0)?[0,1]:behindFoe(1)?[1,0]:lunging(0)?[1,0]:[0,1]).forEach(i=>{ const S=AT.side[i], O=AT.side[1-i], sp=S.spec; if(!sp) return;
    S.dir=O.dx>S.dx?1:-1; S.foe=O;
    const h=CHIBI.height(sp.stage,sp.marks,sp.family), u=Math.min(0.5,96/(h+20))*scale;
    // walking comes from the engine, so the pose doesn't flicker between walk and idle on fast screens
    const st=atSideState(S,te), moving=!ar.turn&&ar.p[i].walkT!=null&&ar.t-ar.p[i].walkT<0.25;
    const fp=ar.p[i], frozen=ar.has(fp,"Freeze");
    let pose=atStatusPose(i,st.pose||(moving?"walk":"idle"));
    if(pose!==S.shown){ S.from=S.shown||"idle"; S.shown=pose; S.t0=te; }
    const k=(te-S.t0)/110; let P=k>=0&&k<1&&CHIBI.POSES.includes(S.from)&&CHIBI.POSES.includes(pose)?CHIBI.blend(S.from,pose,k):pose, dte2=te;
    if(AT_FWD.has(pose)||AT_FWD.has(S.from)) P=atFace(P);   // punches are drawn reaching right, and the arena faces the drawing the other way, so turn the reach round to the opponent
    // frozen solid: it holds whatever pose it was caught in until the ice goes
    if(frozen){ if(!S.frz) S.frz={P,te}; P=S.frz.P; dte2=S.frz.te; } else S.frz=null;
    P=atStatusEyes(i,P);
    const sm=atStatusMove(i,te); st.off[0]+=sm[0]; st.off[1]+=sm[1]; st.rot+=sm[2];
    if(fp.buff.phase) st.alpha*=0.6+0.2*Math.sin(te/60);
    // a contact move reaches the opponent, but never further than a short lunge when it's out of reach
    const reach=Math.max(-(SEP+40),Math.min(SEP+40,(O.dx-S.dx)-S.dir*SEP*0.42));
    // a contact move lands as the bodies touch, not after the attacker has passed into the target (Gid, 16 Nov 2026): the lunge is scaled so its
    // reach at the contact frame C puts its front edge against the target's front edge, which is when the hit, the impact frame and the recoil happen
    if(S.anim&&ANIM[S.anim.kind]&&ANIM[S.anim.kind].contact&&st.f>0&&O.spec&&te>=S.anim.t0){ const K=ANIM[S.anim.kind]; if(K._fC==null){ try{ K._fC=K.atk(K.C,{foeH:60,perp:[0,-1],dir:1,fam:sp.family,stage:sp.stage}).f||0; }catch(err){ K._fC=0; } }
      if(K._fC>0.2&&Math.abs(reach)>1){ const oh=CHIBI.height(O.spec.stage,O.spec.marks,O.spec.family), ou=Math.min(0.5,96/(oh+20))*scale, touch=(CHIBI.width(sp.stage,sp.family)*u+CHIBI.width(O.spec.stage,O.spec.family)*ou)*0.42+(typeof K.tipU==="function"?K.tipU(sp.family,sp.stage):K.tipU||0)*u,   // tipU: how far a horn or point sticks out past the body
          fT=((O.dx-S.dx)-S.dir*touch)/reach; if(fT>0) st.f*=Math.max(0.25,Math.min(1.6,fT/K._fC)); } }
    const x=S.dx+reach*st.f+st.off[0], y=floor+st.arc+st.lift+st.off[1], mir=S.dir>0?-1:1;
    if(moving!==!!S.moving&&S.ko==null&&typeof spawnPuff==="function") spawnPuff(x-S.dir*10,y-2,moving?5:7,S.dir>0?Math.PI:0,1.2,0.08,5*scale,"rgba(235,228,214,1)",320);
    S.moving=moving;
    c.fillStyle="rgba(0,0,0,.2)"; c.beginPath(); c.ellipse(x,floor+2,24*scale*(st.alpha),6*scale,0,0,7); c.fill();
    atFxBack(c,i,{i,x,foot:floor,by:y,H:h*u,r:CHIBI.width(sp.stage,sp.family)*u*0.55},te);
    // the part of a move that passes behind this Snabit (a cape reaching round its back) is drawn here, after the attacker and before this body
    { const OA=O.anim, OK=OA&&ANIM[OA.kind]; if(OK&&OK.back&&placed[1-i]&&te>=OA.t0&&(te-OA.t0)*OA.rate<OK.D){ try{ OK.back(c,(te-OA.t0)*OA.rate,{self:placed[1-i],target:{x,y:y-h*u*0.45,foot:y,r:CHIBI.width(sp.stage,sp.family)*u*0.55},parts:O.spec&&O.spec.pal&&typeof atRGBof==="function"?atRGBof(O.spec.pal.parts):null,fam:O.spec&&O.spec.family,stage:O.spec&&O.spec.stage}); }catch(err){} } }
    S.trail=(S.trail||[]).filter(g=>te-g.t<120);
    if((lunging(i)||S.ghost!=null&&te-S.ghost<40)&&st.alpha>0.3&&S.lastX!=null&&Math.hypot(x-S.lastX,y-(S.lastY||y))>3) S.trail.push({x,y,P,t:te,rot:st.rot,sx:st.sx,sy:st.sy});
    S.lastX=x; S.lastY=y;
    for(const g of S.trail){ c.save(); c.globalAlpha=0.32*(1-(te-g.t)/120);
      c.translate(g.x,g.y); c.rotate(g.rot); c.scale(mir*u*g.sx,u*g.sy); c.translate(-100,-188); atGhost(c,sp,g.P,te,[0.6*S.dir*mir,0]); c.restore(); }
    // a move's extra bodies, like Ghost Image's after-images, drawn with this Snabit's own sprite (17 Nov 2026)
    { const MA=S.anim, MK=MA&&ANIM[MA.kind]; if(MK&&MK.copies&&te>=MA.t0){ let cl=[]; try{ cl=MK.copies((te-MA.t0)*MA.rate,{dir:S.dir,gap:Math.abs(O.dx-S.dx)}); }catch(err){}
      for(const q of cl){ if(!(q.a>0)) continue; const fm=q.flip?-mir:mir; c.save(); c.globalAlpha=q.a; c.translate(S.dx+q.dx,floor+(q.dy||0)); c.scale(fm*u,u); c.translate(-100,-188); try{ CHIBI.draw(c,sp,q.P||P,te,[0.6*S.dir*fm,0]); }catch(err){} c.restore(); } } }
    // phased out: two faint copies of it drift either side
    if(fp.buff.phase&&!(S.anim&&S.anim.kind==="burrow"&&te-S.anim.t0<1000)) for(const o of [-1,1]){ c.save(); c.globalAlpha=0.2; c.translate(x+o*16*Math.sin(te/170+o),y); c.rotate(st.rot); c.scale(mir*u*st.sx,u*st.sy); c.translate(-100,-188); CHIBI.draw(c,sp,P,te,[0.6*S.dir*mir,0]); c.restore(); }
    c.save(); c.globalAlpha=st.alpha;
    c.translate(x,y); c.rotate(st.rot); c.scale(mir*u*st.sx,u*st.sy); c.translate(-100,-188);
    atBody(c,i,{...sp,capture:(S.cap={})},P,dte2,st.look||[0.6*S.dir*mir,0],st.flash); c.restore();
    const cp=S.cap||{}, d=q=>q?toWorld.transformPoint(q):null;
    placed[i]={x,y:y-h*u*0.45,foot:y,lift:st.lift,back:false,r:CHIBI.width(sp.stage,sp.family)*u*0.55,eyes:cp.eyes&&cp.eyes.map(d),mouth:d(cp.mouth),hands:(cp.hands||[]).map(d),top:d(cp.top)||{x,y:y-50},center:d(cp.center),box:cp.box&&cp.box.map(d),doff:st.doff};
  });
  AT.lastPlaced=placed;
  [0,1].forEach(i=>{ const P=placed[i]; if(P){ const cn=P.center||P; atFxFront(c,i,{i,x:P.x,cx:cn.x,cy:cn.y,foot:P.foot,H:P.foot-P.top.y,r:P.r,eyes:P.eyes},te,dte); } });
  // the game's own attack effects, from the attacker's eyes, mouth or hands to the target. A dodging target is aimed at where it stood, so the attack whiffs
  [0,1].forEach(i=>{ const A=AT.side[i].anim; if(!A||te<A.t0||!placed[i]||!placed[1-i]||!ANIM[A.kind].fx) return;
    const T1=placed[1-i], dx=T1.doff?T1.doff[0]:0, dy=T1.doff?T1.doff[1]:0, T0={...T1,x:T1.x-dx,foot:T1.foot-dy,top:{x:T1.top.x-dx,y:T1.top.y-dy},center:T1.center&&{x:T1.center.x-dx,y:T1.center.y-dy}}, tgt={...T0,x:T0.center?T0.center.x:T0.x,y:T0.center?T0.center.y:T0.y};
    if(false&&/bite/.test(A.kind)&&!A.mega){   // the floating jaws over the target are gone (Gid: the bite comes from its own mouth) const t=(te-A.t0)*A.rate, C=ANIM[A.kind].C;
      if(t>=C-200&&t<C){ c.save(); c.translate(tgt.x,tgt.y); atJaws(c,(t-(C-200))/200*0.159,({light:1,heavy:1.4,special:1.9}[A.tier]||1)*scale/2.3,A.col,AT.side[i].dir,AT.side[i].spec.pal&&AT.side[i].spec.pal.body); c.restore(); } }
    if(A.mega){ const t=(te-A.t0)*A.rate, C=ANIM[A.kind].C, s2=scale/2.3;
      if(A.mega==="beam") atMegaBeam(c,t,C,originOf(placed[i],A.src,tgt)[0],tgt,A.col,s2);
      else if(A.mega==="bolt") atMegaBolt(c,t,C,{...tgt,foot:T0.foot},A.col,s2,te);
      else if(A.mega==="fall") atMegaFall(c,t,C,{...tgt,foot:T0.foot},A.col,s2,A.kind,AT.side[i].dir,te,A.name);
      else if(A.mega==="glacier") atGlacier(c,t,C,{...tgt,foot:T0.foot},s2,te);
      else if(A.mega==="inferno") atInferno(c,t,C,{x:placed[i].x,foot:placed[i].foot},{...tgt,foot:T0.foot},s2,te);
      else if(A.mega==="tsunami") atTsunami(c,t,C,{x:placed[i].x,foot:placed[i].foot},{...tgt,foot:T0.foot},s2,te);
      else if(A.mega==="shock") atShock(c,t,C,{x:placed[i].x,y:placed[i].y,foot:placed[i].foot},{...tgt,foot:T0.foot},A.col,s2,A.el,te);
      else if(A.mega==="nightmare") atNightmare(c,t,C,{...tgt,foot:T0.foot},A.col,s2,te);
      else if(A.mega==="funnel") atFunnel(c,t,C,{...tgt,foot:T0.foot},A.col,s2,A.el,te);
      else atMegaRise(c,t,C,{...tgt,foot:T0.foot},A.col,s2,A.kind,te);
      return; }
    try{ ANIM[A.kind].fx(c,(te-A.t0)*A.rate,{self:placed[i],target:tgt,targetLift:tgt.lift||0,col:A.col,el:A.el,name:A.name,from:originOf(placed[i],A.src,tgt),pw:A.pw,W:WW,H:HH,body:AT.side[i].spec&&AT.side[i].spec.pal&&typeof atRGBof==="function"?atRGBof(AT.side[i].spec.pal.body):null,parts:AT.side[i].spec&&AT.side[i].spec.pal&&typeof atRGBof==="function"?atRGBof(AT.side[i].spec.pal.parts):null,fam:AT.side[i].spec&&AT.side[i].spec.family,stage:AT.side[i].spec&&AT.side[i].spec.stage}); }catch(err){ AT.side[i].anim=null; } });
  if(AT.spark&&placed[AT.spark.i]){ const p=placed[AT.spark.i], src=placed[1-AT.spark.i], c0=p.center||p;
    spawnSparks(c0,Math.atan2(c0.y-src.y,c0.x-src.x),AT.spark.n,AT.spark.col); AT.burst={i:AT.spark.i,t0:te,col:AT.spark.col}; AT.spark=null; }
  if(AT.burst&&placed[AT.burst.i]&&te-AT.burst.t0<260){ const p=placed[AT.burst.i]; burst(c,p.center||p,(te-AT.burst.t0)/260,AT.burst.col); }
  AT.lastPlaced=placed;
  c.save(); c.globalCompositeOperation="lighter";
  [0,1].forEach(i=>{ const S=AT.side[i], ch=S.charge, P=placed[i]; if(!ch||!P) return; const k=(te-ch.t0)/ch.d; if(k>1.15){ S.charge=null; return; }
    if(ch.tier==="light") return;
    if(typeof OWN_OWNS==="function"&&OWN_OWNS(S)) return;   // a family with its own wind-up shows that, not a glowing orb (Gid, 18 Nov 2026)
    const cx=P.center?P.center.x:P.x, cy=P.center?P.center.y:P.y, col=ch.col, sp=ch.tier==="special", R=(ch.sig?95:sp?82:70)*scale/2.3, kk=Math.min(1,k);
    if(!ch.sig){ const g=c.createRadialGradient(cx,cy,4,cx,cy,R*(1.1+0.25*Math.sin(te/60))); g.addColorStop(0,`rgba(${col},${(ch.soft?0.32:0.5)*kk})`); g.addColorStop(1,`rgba(${col},0)`);
    c.fillStyle=g; c.beginPath(); c.arc(cx,cy,R*1.5,0,7); c.fill(); }
    c.restore(); atChargeFx(c,ch,cx,cy,P.foot,R,te,kk,scale/2.3,sp); c.save(); c.globalCompositeOperation="lighter";
    if(k>0.92&&k<1.08){ const f=1-Math.abs(k-1)/0.08; if(ch.sig){ c.strokeStyle=`rgba(255,255,255,${0.9*f})`; c.lineWidth=6*f+1; c.beginPath(); c.ellipse(cx,cy,R*(1.4-0.5*f),R*(1.1-0.4*f),0,0,7); c.stroke(); } else { c.fillStyle=`rgba(255,255,255,${0.6*f})`; c.beginPath(); c.arc(cx,cy,R*0.9,0,7); c.fill(); } } });
  c.restore();
  if(AT.hitJuice&&placed[AT.hitJuice.i]){ const J=AT.hitJuice, P=placed[J.i], T=J.own?AT_TIER.light:AT_TIER[J.tier], cx=P.center?P.center.x:P.x, cy=P.center?P.center.y:P.y;
    AT.rings.push({x:cx,y:cy,t0:te,col:J.col,s:T.ring,d:J.tier==="special"?520:340}); if(J.tier==="special"&&!J.own) AT.rings.push({x:cx,y:cy,t0:te+90,col:[255,255,255],s:T.ring*1.3,d:600});
    AT.stars.push({x:cx,y:cy,t0:te,s:T.ring,col:J.col,rot:te%6}); AT.hitJuice=null; }
  if(AT.dust&&placed[AT.dust.i]){ const P=placed[AT.dust.i], S=AT.side[AT.dust.i]; spawnPuff(P.x-S.dir*12,P.foot-2,AT.dust.n,S.dir>0?Math.PI:0,1.4,0.12,7*scale/2,"rgba(235,224,200,1)",420); AT.dust=null; }
  AT.rings=AT.rings.filter(r=>te-r.t0<r.d); for(const r of AT.rings){ const k=(te-r.t0)/r.d; if(k<0) continue; const e2=1-Math.pow(1-k,3);
    c.strokeStyle=`rgba(${r.col},${0.9*(1-k)})`; c.lineWidth=(10*(1-k)+1.5)*r.s; c.beginPath(); c.ellipse(r.x,r.y,(20+110*e2)*r.s,(16+80*e2)*r.s,0,0,7); c.stroke(); }
  AT.stars=AT.stars.filter(r=>te-r.t0<150); for(const r of AT.stars){ const k=(te-r.t0)/150, R0=(46+30*k)*r.s, R1=R0*0.38;
    c.fillStyle=`rgba(255,255,255,${1-k})`; c.beginPath(); for(let n=0;n<16;n++){ const a=r.rot+n*Math.PI/8, rr=n%2?R1:R0*(0.8+0.4*((n*7)%3)/2); c[n?"lineTo":"moveTo"](r.x+Math.cos(a)*rr,r.y+Math.sin(a)*rr); } c.closePath(); c.fill();
    c.fillStyle=`rgba(${r.col},${0.9*(1-k)})`; c.beginPath(); c.arc(r.x,r.y,R1*0.9,0,7); c.fill(); }
  AT.strikes=AT.strikes.filter(k=>te-k.t0<k.d); for(const k of AT.strikes){ const P=placed[k.i]; if(!P) continue;
    atStrike(c,k,(te-k.t0)/k.d,P.center||P,k.big*scale/2.3); }
  atStreams(c,placed,te); drawSparks(c,dte); drawPuffs(c); atParts(c,dte);
  // damage numbers and words over the head
  AT.fx=AT.fx.filter(f=>now-f.t0<900); c.textAlign="center"; for(const f of AT.fx){ if(now<f.t0) continue; const k=(now-f.t0)/900, p=placed[f.i]; if(!p) continue;
    const pop=1+0.7*Math.max(0,1-(now-f.t0)/170); c.font=`800 ${Math.round((f.size||(f.crit?21:18))*pop/z)}px system-ui`; c.globalAlpha=1-k*k; c.lineWidth=5/z; c.strokeStyle="#14151d"; c.fillStyle=f.col||(f.buff?"#8fd3ff":f.crit?"#ffc93c":"#ffffff");
    // words that pop up together stack instead of landing on each other, and all of them sit above the status chips
    if(f.stack==null) f.stack=f.side?0:AT.fx.filter(g=>g!==f&&g.i===f.i&&!g.side&&g.stack!=null&&Math.abs(g.t0-f.t0)<450).length;
    const sd=AT.side[f.i]&&AT.side[f.i].dir||1, cn=p.center||p, y=f.side?cn.y-(k*34)/z:p.top.y-(80+Math.min(f.lift||0,12)+f.stack*24+k*26)/z, fx=f.side?p.x-sd*(p.r+16):p.x+(f.dx||0)*(1+k*0.6); c.strokeText(f.txt,fx,y); c.fillText(f.txt,fx,y); c.globalAlpha=1; }
  // name and HP over each head, so your eyes stay on the fight; the white part is the damage just taken, draining after a moment
  c.setTransform(dpr,0,0,dpr,0,0);
  [0,1].forEach(i=>{ const P=placed[i], p=ar.p[i], S=AT.side[i]; if(!P) return;
    const f=p.hp/p.maxhp; S.hpLag=S.hpLag==null?f:f>S.hpLag?f:S.hpLag+(f-S.hpLag)*(1-Math.exp(-Math.max(0,dte)/380));
    S.hpUp=S.hpUp==null||f<S.hpUp?f:S.hpUp+(f-S.hpUp)*(1-Math.exp(-Math.max(0,dte)/420));   // a heal fills in over a moment
    const bw=104, bh=13, x=Math.max(6,Math.min(W-bw-6,(P.x-AT.cam)*z+sx-bw/2)), y=Math.max(52,(P.top.y-FY)*z+AT.floorS+sy-38);
    c.fillStyle="rgba(20,21,29,.85)"; c.beginPath(); c.roundRect(x-2,y-2,bw+4,bh+4,6); c.fill();
    c.fillStyle="#fff"; c.beginPath(); c.roundRect(x,y,bw*S.hpLag,bh,4); c.fill();
    const g=c.createLinearGradient(0,y,0,y+bh), col=f>0.5?["#7be3a3","#41b872"]:f>0.25?["#ffd75a","#f2a92c"]:["#ff9a8a","#e2483f"]; g.addColorStop(0,col[0]); g.addColorStop(1,col[1]);
    if(f-S.hpUp>0.002){ c.fillStyle="#b6ffc8"; c.beginPath(); c.roundRect(x,y,Math.max(0,bw*f),bh,4); c.fill(); }
    c.fillStyle=g; c.beginPath(); c.roundRect(x,y,Math.max(0,bw*Math.min(f,S.hpUp)),bh,4); c.fill();
    c.font="700 10px system-ui"; c.textAlign="center"; c.lineWidth=3; c.strokeStyle="#14151d"; c.fillStyle="#fff";
    c.strokeText(`${p.hp}/${p.maxhp}`,x+bw/2,y+bh-2.5); c.fillText(`${p.hp}/${p.maxhp}`,x+bw/2,y+bh-2.5);
    { const fy=y+bh+3, fw=bw*Math.min(1,p.focus/99); c.fillStyle="rgba(20,21,29,.85)"; c.beginPath(); c.roundRect(x-2,fy-1,bw+4,7,3.5); c.fill();   // focus, under the HP
      c.fillStyle=i?"#8fb8ff":"#ffd75a"; c.beginPath(); c.roundRect(x,fy,Math.max(0,fw),5,2.5); c.fill();
      if(!i&&AT.lists){ const sel=AT.lists[ar.band()]&&AT.lists[ar.band()][AT.idx[ar.band()]]; if(sel){ const cx=x+bw*Math.min(1,ar.cost(p,sel)/99); c.fillStyle="#fff"; c.fillRect(cx-1,fy-1,2,7); } } }
    const nm=p.f.name.split(",")[0]; c.font="700 11px system-ui"; c.fillStyle=i?"#ffb4a8":"#ffe07a"; c.strokeText(nm,x+bw/2,y-6); c.fillText(nm,x+bw/2,y-6);
    atChips(c,i,x,y-33,bw);
    if(!i) atNear((P.x-AT.cam)*z+sx,AT.floorS+sy+12,AT.side[0].dir||1); });
  { const chg=[0,1].map(i=>AT.side[i].charge).find(ch=>ch&&ch.tier!=="light"&&te-ch.t0<ch.d); if(chg){ const k=Math.min(1,(te-chg.t0)/chg.d), g=c.createRadialGradient(W/2,H*0.45,H*0.25,W/2,H*0.45,H*0.75);
      g.addColorStop(0,"rgba(0,0,0,0)"); g.addColorStop(1,`rgba(8,6,20,${(chg.sig?0.75:chg.tier==="special"?0.5:0.4)*k})`); c.fillStyle=g; c.fillRect(0,0,W,H); } }
  if(cine){ const inn=Math.min(1,ck/0.14), out=ck>0.74?Math.min(1,(ck-0.74)/0.12):0, x=-W*(1-eo(inn))+W*1.1*out*out, y=H*0.2, col=cine.col;
    c.save(); c.translate(x,0); c.fillStyle="rgba(10,8,22,.92)"; c.beginPath(); c.moveTo(-20,y); c.lineTo(W+40,y-26); c.lineTo(W+40,y+48); c.lineTo(-20,y+74); c.closePath(); c.fill();
    c.fillStyle=`rgb(${col})`; c.beginPath(); c.moveTo(-20,y+66); c.lineTo(W+40,y+40); c.lineTo(W+40,y+48); c.lineTo(-20,y+74); c.closePath(); c.fill();
    c.font="900 30px system-ui"; c.textAlign="center"; c.lineWidth=6; c.strokeStyle="#0a0816"; c.fillStyle="#fff"; c.save(); c.translate(W/2,y+34); c.rotate(-0.08);
    c.strokeText(cine.name,0,0); c.fillText(cine.name,0,0); c.font="700 11px system-ui"; c.fillStyle=`rgb(${col})`; c.fillText(ar.p[cine.i].f.name.split(",")[0]+"'s special",0,-27); c.restore(); c.restore(); }
  if(AT.flash&&now>=AT.flash.t0){ const k=(now-AT.flash.t0)/150; if(k>1) AT.flash=null; else { c.fillStyle=`rgba(255,255,255,${AT.flash.a*(1-k)})`; c.fillRect(0,0,W,H); } }
}

function atHud(){
  const ar=AT.ar, g=ar.gap(), m=AT.lists[ar.band()][AT.idx[ar.band()]]||{cost:0,range:"Any"};
  const fm=AT.foeBest[ar.band()], pc=(p,mv)=>mv&&mv.acc?Math.round(100*ar.hitChance(p,mv))+"%":"-";
  ar.p.forEach((p,i)=>{ document.getElementById("at-fo"+i).style.width=(100*p.focus/99)+"%";
    document.getElementById("at-fn"+i).textContent=Math.floor(p.focus); });
  document.getElementById("at-hit0").textContent=pc(ar.p[0],m.name?m:null); document.getElementById("at-hit1").textContent=pc(ar.p[1],fm);
  const mc=ar.cost(ar.p[0],m); document.getElementById("at-fn0").classList.toggle("ok",ar.p[0].focus>=mc);
  // a white line on your focus bar shows what the selected move costs, and the bar lights up once you can afford it
  const sw=ar.p[0].x>ar.p[1].x, hb=document.getElementById("at-hbot");
  if(hb.classList.contains("atsw")!==sw){ hb.classList.toggle("atsw",sw); hb.classList.remove("flash"); void hb.offsetWidth; hb.classList.add("flash"); }
  const nd=document.getElementById("at-need"), at=`calc(${100*Math.min(99,mc)/99}% - 1px)`; nd.style.left=sw?"auto":at; nd.style.right=sw?at:"auto";
  document.getElementById("at-fb0").classList.toggle("ok",ar.p[0].focus>=mc&&ar.inRange(m));
  if(ar.duel&&AT.opts&&AT.opts.net&&typeof netDuelTick==="function") netDuelTick(ar);
  document.getElementById("at-clock").textContent=ar.duel?(AT.opts&&AT.opts.net&&ar.pick[0]&&ar.needs(1)?"Waiting":`Turn ${ar.round}`):Math.max(0,Math.ceil(AR.TIME-ar.t));
  if(ar.duel){ for(const i of [0,1]){ const g=document.getElementById("at-g"+i); if(g) g.style.width=Math.min(100,ar.gauge[i])+"%"; const n=document.getElementById("at-gn"+i); if(n) n.textContent=`${i?"Foe":"You"} ${ar.solo===i?"now":ar.extraIn(i)}`; }
    const lp=document.getElementById("at-last"), f0=Math.round(ar.firstChance(0)*100), f1=Math.round(ar.firstChance(1)*100);
    if(lp) lp.textContent=[f0?`Your first strike ${f0}%`:f1?`Foe first strike ${f1}%`:"",ar.lastPick&&ar.lastPick[1]?`Foe last: ${duPickName(ar.lastPick[1])}`:""].filter(Boolean).join(" · ");
    const c=document.querySelector("#atest .ctl3"); if(c) c.classList.toggle("dubusy",!ar.needs(0)||!!ar.turn||!!(ar.need&&ar.need.length));
    const bn=document.getElementById("at-bench");
    if(bn&&bn.dataset.forced&&!(ar.need&&ar.need.includes(0))) bn.remove();   // auto already sent someone in
    if(ar.need&&ar.need.includes(0)&&!ar.turn&&ar.p[0].ai==="human"&&!AT.auto&&!(AT.opts&&AT.opts.mode==="auto")&&!bn) atBench(true); }
  const sh=document.getElementById("at-shove"), can=arBand(g)==="Close"&&!(ar.p[0].shoveCool>0); if(!(AT.opts&&AT.opts.mode==="auto")&&!ar.duel) sh.classList.toggle("off",!can);
  { const dg=document.getElementById("at-dodge"), p0=ar.p[0]; if(dg&&!ar.duel){ const k=p0.dodgeCool>0?1-p0.dodgeCool/ar.dodgeWait(p0):1; dg.style.setProperty("--cd",(k*360).toFixed(1)+"deg"); dg.classList.toggle("cool",k<1); } }   // the ring fills back up as Dodge recharges

}
function atStage(c,W,H,FY,wild){
  if(AT&&AT.opts&&AT.opts.deep&&typeof atStageDeep==="function") return atStageDeep(c,W,H,FY,AT.opts.deep);   // a fight on a deep expedition (deep-art.js)
  if(wild){ const g=c.createLinearGradient(0,0,0,FY); g.addColorStop(0,"#7ec8f0"); g.addColorStop(1,"#cdeefa"); c.fillStyle=g; c.fillRect(0,0,W,H);
    c.fillStyle="#fff"; for(let k=0;k<6;k++){ const x=(k*W/5.3+40)%W, y=FY-560+((k*97)%140); for(const [dx,dy,r] of [[0,0,34],[30,-12,28],[58,2,30],[28,10,26]]){ c.beginPath(); c.arc(x+dx,y+dy,r,0,7); c.fill(); } }
    c.fillStyle="#8fcf7a"; c.beginPath(); c.moveTo(0,FY-200); for(let x=0;x<=W;x+=40) c.lineTo(x,FY-200-60*Math.sin(x/170)-30*Math.sin(x/61)); c.lineTo(W,FY-120); c.lineTo(0,FY-120); c.fill();
    c.fillStyle="#6fb860"; c.beginPath(); c.moveTo(0,FY-150); for(let x=0;x<=W;x+=30) c.lineTo(x,FY-160-26*Math.sin(x/90+1)); c.lineTo(W,FY-110); c.lineTo(0,FY-110); c.fill();
    for(let k=0;k<5;k++){ const x=60+k*(W-120)/4+((k*53)%40), y=FY-150; c.fillStyle="#6b4a2e"; c.fillRect(x-7,y-40,14,46); c.fillStyle=k%2?"#4e9a48":"#5fae52"; c.beginPath(); c.arc(x,y-62,40,0,7); c.arc(x-26,y-44,28,0,7); c.arc(x+26,y-44,28,0,7); c.fill(); }
    const gr=c.createLinearGradient(0,FY-130,0,H); gr.addColorStop(0,"#9ad46e"); gr.addColorStop(1,"#6fae4c"); c.fillStyle=gr; c.fillRect(0,FY-130,W,H-FY+130);
    for(let k=0;k<W*(H-FY+130)/600;k++){ const x=(k*7919)%W, y=FY-130+((k*104729)%(H-FY+130)); c.fillStyle=k%3?"rgba(60,110,40,.35)":"rgba(220,250,180,.4)"; c.fillRect(x,y,2,6); }
    return; }
  if(typeof atStageVenue==="function") return atStageVenue(c,W,H,FY,atVenueOf(AT&&AT.opts));   // the town ring, the stadiums or the Tower (arena-venues.js)
  const sand=FY-230, crowd=sand-12, ctop=Math.max(0,crowd-380);
  const sky=c.createLinearGradient(0,0,0,ctop+40); sky.addColorStop(0,"#140f26"); sky.addColorStop(1,"#2a1f4a"); c.fillStyle=sky; c.fillRect(0,0,W,ctop+40);
  for(let k=0;k<W;k+=W/7){ c.fillStyle="rgba(255,236,170,.9)"; c.beginPath(); c.arc(k+W/14,ctop-60,5,0,7); c.fill(); c.fillStyle="rgba(255,236,170,.08)"; c.beginPath(); c.arc(k+W/14,ctop-60,26,0,7); c.fill(); }
  c.fillStyle="#3a2b5e"; c.fillRect(0,ctop,W,crowd-ctop);
  const cols=["#ffb35c","#8fd3ff","#ff8a7a","#c7a6ff","#5ad18a","#ffe07a","#f4efe4"];
  // the crowd is drawn soft and a little dim, so it reads as the stands behind the fight and the fighters stay the sharpest thing on screen
  c.save(); c.filter="blur(1.4px)";
  for(let r=0,y=crowd-8;y>ctop+6;r++,y-=15) for(let x=0;x<W;x+=13){ c.fillStyle=cols[((x*131+r*977)>>3)%cols.length]; c.beginPath(); c.arc(x+(r%2?6:0),y,4.5,0,7); c.fill(); }
  c.restore(); { const dim=c.createLinearGradient(0,ctop,0,crowd); dim.addColorStop(0,"rgba(20,14,38,.55)"); dim.addColorStop(1,"rgba(20,14,38,.25)"); c.fillStyle=dim; c.fillRect(0,ctop,W,crowd-ctop); }
  for(let k=0;k<6;k++){ c.fillStyle=["#e2483f","#3b6fb8","#f2c14e","#4caf6a","#c08cff","#ff8a3d"][k]; c.fillRect(6+k*(W-12)/6,crowd,(W-12)/6-5,12); }
  const fl=c.createLinearGradient(0,sand,0,H); fl.addColorStop(0,"#d9a866"); fl.addColorStop(1,"#b98245"); c.fillStyle=fl; c.fillRect(0,sand,W,H-sand);
  // sand grain, and a painted ring line in front of the fighters
  for(let k=0;k<W*(H-sand)/700;k++){ const x=(k*7919)%W, y=sand+((k*104729)%(H-sand)); c.fillStyle=k%3?"rgba(120,78,36,.18)":"rgba(255,240,210,.22)"; c.fillRect(x,y,3,2); }
  c.strokeStyle="rgba(255,248,232,.55)"; c.lineWidth=5; c.beginPath(); c.moveTo(12,FY+120); c.lineTo(W-12,FY+120); c.stroke();
  c.strokeStyle="rgba(255,248,232,.3)"; c.beginPath(); c.ellipse(W/2,FY+120,90,26,0,0,Math.PI); c.stroke();
  for(const x of [0,W-12]){ c.fillStyle="#6b5a8a"; c.fillRect(x,sand-30,12,H-sand+30); c.fillStyle="#8a78ab"; c.fillRect(x,sand-30,12,5); for(let y=sand-18;y<H;y+=14){ c.fillStyle="rgba(0,0,0,.18)"; c.fillRect(x,y,12,2);} }
}
function atResult(){
  if(!AT) return; const ar=AT.ar, d=document.getElementById("atest"), w=ar.winner, o=AT.opts||{};
  const div=document.createElement("div"); div.className="res";
  const how=ar.teams?(ar.judged?`The judges called it after ${ar.round-1} turns`:w===0?`${ar.left(0)} of your ${ar.teams[0].length} were still standing after ${ar.round} turns`:`They had ${ar.left(1)} left after ${ar.round} turns`):ar.duel?(ar.judged?`The judges called it after ${ar.round-1} turns`:`It ended in a knockout on turn ${ar.round}`):ar.judged?"The judges called it after 60 seconds":`It ended in a knockout at ${Math.round(ar.t)} seconds`;
  if(!o.onEnd){
    div.innerHTML=`<h2>${w===0?"You win":w===1?"You lose":"Draw"}</h2><div>${how} and you dealt ${ar.p[0].dealt} and took ${ar.p[1].dealt}.</div>
      <div class="row"><button class="btn" id="at-again">Again</button><button class="btn" id="at-pick">Pick Snabits</button></div>`;
    d.appendChild(div);
    document.getElementById("at-again").onclick=()=>atStart(AT.me,AT.foe); document.getElementById("at-pick").onclick=openArenaTest; return; }
  // a fight from the game: what it learned, whether it liked fighting, then back to whatever started it
  const s=o.s, lines=o.learn&&s?afterFight(s,ar.p[0].f,true):[];
  const tz=s&&s.likeT&&typeof taste==="function"?taste("battle",null,s):null; let tl="";
  if(tz){ const first=tasteFound(tz,s); s.stress=Math.max(0,s.stress+(tz==="like"?-4:6)); s.spoil+=tz==="like"?2:-1; tl=tz==="like"?(first?"It loves a good fight.":"It enjoyed that."):(first?"It hates fighting.":"It didn't enjoy that."); }
  if(typeof musJingle==="function"&&w!==null) musJingle(w===0);
  div.innerHTML=`<h2>${w===0?"Win":w===1?"Loss":"Draw"}</h2><div>${how} and ${ar.teams?"your team":displayNameOf(ar.p[0])} dealt ${ar.teams?ar.mem[0].reduce((t,q)=>t+(q?q.dealt:0),0):ar.p[0].dealt} and took ${ar.teams?ar.mem[1].reduce((t,q)=>t+(q?q.dealt:0),0):ar.p[1].dealt}.</div>
    ${lines.map(t=>`<div style="margin-top:6px;color:#ffc93c">${t}</div>`).join("")}${tl?`<div style="margin-top:6px">${tl}</div>`:""}
    <div class="row"><button class="btn" id="at-cont" style="background:#ffc93c;color:#14151d;border-color:#ffc93c">Continue</button></div>`;
  d.appendChild(div);
  document.getElementById("at-cont").onclick=()=>{ const res={winner:w,turns:ar.duel?ar.round:Math.round(ar.t),secs:ar.duel?null:Math.round(ar.t),judged:!!ar.judged,hpLeft:ar.p[0].hp/ar.p[0].maxhp,foeHpLeft:ar.p[1].hp/ar.p[1].maxhp,learned:lines};
    atStop(); d.style.display="none"; d.innerHTML=""; o.onEnd(res); };
}
const displayNameOf=p=>p.f.name||"It";
/* the game's fights on the new arena. Takes the same options the old fight screen took and hands back the same result */
function arenaGame({s,foe,mode="control",title="",noDraw=false,record=false,learn=false,foeHabits=null,rand=Math.random,foeHp=null,deep=null,venue=null,onEnd}){
  if(record) s.fightNo=(s.fightNo||0)+1;
  if(foe&&foe.m&&typeof dexSee==="function") dexSee(foe.m);
  const wild=/^Wild/.test(title), opts={s,mode,title,noDraw,learn,rand,onEnd,wild,foeHp,deep,venue,mus:foe.boss?"boss":wild?"wild":"cup"};
  // a ghost is a friend's Snabit: it fights with its own moves, preset and habits, the way the player's does
  const go=()=>{ const A={f:arPlayer(s),spec:chibiSpec(fightMon(s),s),level:s.level}, B=foeHabits&&foeHabits.m?{f:arPlayer(foeHabits),spec:chibiSpec(fightMon(foeHabits),foeHabits),level:foeHabits.level}:{f:arFoe(foe),spec:chibiSpec(foe.fm),level:foe.level};
    if(foeHabits&&typeof displayName==="function") B.f.name=displayName(foeHabits)+"'s ghost";
    if(typeof displayName==="function") A.f.name=displayName(s);
    if(mode==="control"&&typeof wilfulness==="function") A.f.wilful=wilfulness(s);
    if(typeof arRule==="function"&&/Invitational/.test(title)){ arRule(A.f); arRule(B.f); }
    atBegin(A,B,opts); };
  go();
}
/* from a match card: switch moves on or off, in three presets. The choice is saved on the Snabit and used in every fight */
function atPresetCard(s,done){
  atStop(); atStyle(); let d=document.getElementById("atest"); if(!d){ d=document.createElement("div"); d.id="atest"; document.body.appendChild(d); } d.style.display="flex";
  s.arPresets=s.arPresets||[[],[],[]]; s.arPreset=s.arPreset||0;
  const all=arMoves(arFamily(s.m.family),s.level,(typeof knownSkills==="function"?knownSkills(s):[]).filter(n=>SKILLS[n]),s.m.el1,s.famMoves||[]);
  const order=["Close","Near","Mid","Far","Any"]; all.sort((a,b)=>order.indexOf(a.range)-order.indexOf(b.range)||a.cost-b.cost);
  const draw=()=>{ const off=s.arPresets[s.arPreset];
    d.innerHTML=`<div class="pick"><h2>Moves</h2><p>Tap a move to keep it out of fights. Each preset keeps its own choice.</p>
      <div class="fams" style="grid-template-columns:repeat(3,1fr)">${[0,1,2].map(k=>`<button class="btn ${k===s.arPreset?"on":""}" data-p="${k}">Preset ${k+1}</button>`).join("")}</div>
      <div style="display:flex;flex-direction:column;gap:6px">${all.map(m=>`<button class="btn" data-m="${m.name}" style="height:44px;justify-content:flex-start;gap:10px;padding:0 12px;${off.includes(m.name)?"opacity:.35":""}">
        <span style="width:22px;height:22px;display:flex">${atIcon(m)}</span><span style="flex:1;text-align:left">${m.name}</span><small style="color:${AT_RC[m.range]||AT_RC.Mid}">${typeof duelOn==="function"&&duelOn()&&typeof duBands==="function"?duBands(m).join(" "):m.range}</small><small style="color:#ffc93c;min-width:24px;text-align:right">${m.cost}</small></button>`).join("")}</div>
      <button class="btn go" id="at-fight">Done</button></div>`;
    d.querySelectorAll("[data-p]").forEach(b=>b.onclick=()=>{ s.arPreset=+b.dataset.p; draw(); });
    d.querySelectorAll("[data-m]").forEach(b=>b.onclick=()=>{ const n=b.dataset.m, i=off.indexOf(n); if(i>=0) off.splice(i,1); else { const left=all.filter(m=>m.dmg&&!off.includes(m.name)&&m.name!==n); if(left.length) off.push(n); } draw(); });
    document.getElementById("at-fight").onclick=()=>{ if(typeof saveGame==="function") saveGame(); d.style.display="none"; d.innerHTML=""; if(done) done(); }; };
  draw();
}

