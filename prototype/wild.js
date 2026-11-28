/* Wild battles: point the camera at something and a wild Snabit comes out of its colours.
   The photo's main colour always sets the main element. Everything else can shift per scan:
   family (a cousin of the photo's family), parts, talent, personality, the second element,
   and now and then rare colours. It's scaled to the monster you're raising. */
let WILD=null;
const WILD_PER_WEEK=3;
const FAM_COUSINS={Squib:["Booly","Moko","Skit"],Booly:["Squib","Moko","Stilt"],Moko:["Squib","Booly","Antik"],
  Skit:["Stilt","Antik","Pinch"],Stilt:["Skit","Antik","Booly"],Antik:["Skit","Stilt","Chomp"],
  Pinch:["Chomp","Skit","Squib"],Chomp:["Pinch","Antik","Moko"],
  Plod:["Chomp","Pinch","Teep"],Bipped:["Antik","Stilt","Chomp"],Fizz:["Squib","Moko","Lern"],Teep:["Antik","Fizz","Plod"],Lern:["Booly","Fizz","Moko"],
  Puff:["Moko","Booly","Spine"],Flit:["Skit","Booly","Stilt"],Glop:["Squib","Moko","Fizz"],Tock:["Antik","Teep","Lern"],
  Mitt:["Bipped","Chomp","Pinch"],Brolly:["Stilt","Lern","Flit"],Spine:["Puff","Pinch","Plod"],Burr:["Chomp","Plod","Skit"],
  Wick:["Lumo","Teep","Antik"],Lumo:["Wick","Flit","Lern"],Snooze:["Moko","Puff","Booly"],Inky:["Squib","Glop","Booly"],Cobble:["Pinch","Plod","Burr"],
  Nimbo:["Squib","Booly","Flit"],Dango:["Moko","Fizz","Puff"],Oaklet:["Puff","Spine","Chomp"],Roly:["Pinch","Burr","Skit"],Trundle:["Squib","Glop","Plod"],
  Clank:["Antik","Tock","Mitt"],Crease:["Flit","Stilt","Lern"],Twiglet:["Spine","Oaklet","Puff"],Swirl:["Glop","Nimbo","Moko"],Ditty:["Tock","Teep","Fizz"],
  Sizzle:["Teep","Wick","Fizz"],Aero:["Flit","Crease","Brolly"],Nesta:["Moko","Dango","Booly"],Magna:["Antik","Clank","Pinch"],Helm:["Squib","Kraken","Clank"],
  Bloop:["Squib","Glop","Lumo"],Sox:["Mitt","Snooze","Dango"],Cuppy:["Dango","Fizz","Wick"],Suds:["Glop","Nimbo","Fizz"],Scoop:["Dango","Swirl","Cuppy"],Tome:["Inky","Lern","Crease"],Gumball:["Fizz","Cuppy","Dango"],Pina:["Oaklet","Spine","Puff"],
  Jingle:["Antik","Magna","Clank"],Presto:["Booly","Crease","Ditty"],Vroom:["Clank","Roly","Antik"],Shutter:["Antik","Lern","Tock"],Yoyo:["Roly","Ditty","Pogo"],Lava:["Wick","Glop","Sizzle"],Pogo:["Skit","Ditty","Yoyo"]};

function wildLeft(s){ const n=typeof wildPerWeek==="function"?wildPerWeek():WILD_PER_WEEK; return s.wildWeek===PLAYER.week?n-(s.wildCount||0):n; }
function wildBlock(s){
  if(s.away) return "It's out on a mission.";
  if(s.dead) return "";
  if(s.injured) return "It's hurt. Rest it or give it medicine first.";
  if(s.fatigue>=90) return "It's worn out. Let it rest first.";
  if(wildLeft(s)<=0) return `That's ${typeof wildPerWeek==="function"?wildPerWeek():WILD_PER_WEEK} wild fights this week. They come back next week.`;
  return null;
}
function startWild(){
  const s=RS, why=wildBlock(s); if(why){ say(why); return; }
  WILD={s,seen:0,hunt:typeof huntActive==="function"&&huntActive()?huntActive().id:null}; closeRanch();
  if(typeof setWildUI==="function") setWildUI(true);
}
function endWild(){ WILD=null; if(typeof setWildUI==="function") setWildUI(false); }

/* The enemy. res is the scan, s the player's monster, R a fresh random source per scan. */
function wildFrom(res,s,R,force){   // force: {family, strong} for a hunted Snabit (hunts.js), which keeps its own colours
  let r2=res;
  const third=res.ranked.find(x=>x!==res.main&&x!==res.second&&x.w>=6);
  const roll=force?1:R();
  if(res.second&&third&&roll<0.3) r2={...res,second:third};          // the third colour takes the second element
  else if(res.second&&roll<0.42) r2={...res,second:null,mono:true};  // the second colour drops out
  else if(!res.second&&third&&roll<0.25) r2={...res,second:third,mono:false};
  const base=force?force.family:pickFamily(res.cells,res).family, fam=!force&&R()<0.45?FAM_COUSINS[base][Math.floor(R()*3)]:base;
  const jig=(v,n)=>R()<0.5?v:(v+(R()<0.5?n-1:1))%n;
  const m=hatch(r2,force?new Date(hashStr(res.photoKey)*6e4):new Date(Math.floor(R()*4e12)),{family:fam,parts:p=>({eyes:jig(p.eyes,7),mouth:jig(p.mouth,5),top:jig(p.top,5),arms:jig(p.arms,5)})});
  // stats wobble a little on top of the new talent roll
  m.stats=m.stats.map(v=>Math.max(10,Math.round(v*(0.92+R()*0.16))));
  const shiny=!force&&R()<1/40;
  if(shiny){ const sh=c=>{const [h,sa,v]=rgbToHsv(c);return hsvToRgb([(h+150)%360,sa,v]);}; m.pal={...m.pal,body:sh(m.pal.body),parts:sh(m.pal.parts),accent:sh(m.pal.accent)}; }
  // scaled to the player's monster
  const level=Math.max(1,s.level+(force&&force.strong?1:[-1,0,0,1][Math.floor(R()*4)]));
  const mine=s.tp.reduce((a,b)=>a+b,0), total=Math.round(mine*(force&&force.strong?1.1+R()*0.1:0.7+R()*0.4));
  const focus=Math.floor(R()*6), second=(focus+1+Math.floor(R()*5))%6, tp=[0,0,0,0,0,0];
  for(let k=0;k<total;k++){ const r=R(); tp[r<0.4?focus:r<0.6?second:Math.floor(R()*6)]++; }
  const st={m,tp,stage:s.stage,mark:-1,level,grid:m.grid,pal:m.pal};
  if(s.stage!=="Bit"){ st.mark=focus; let G=addMark(m.grid,focus); if(s.stage==="Mega"){ st.mark2=second; G=addMark(G,second,true); } st.grid=scale2x(G); }
  const fm=fightMon(st), open=m.pool.filter(n=>SKILLS[n].lv<=level);
  const lo=aiLoadout(m,level,R); while(lo.length<slotsFor(st)&&open.some(n=>!lo.includes(n))) lo.push(open.find(n=>!lo.includes(n)));
  return {m,fm,level,skills:lo.filter(Boolean),stage:st.stage,mark:st.mark,earned:total,shiny,famShift:fam!==base,elShift:r2!==res};
}

/* Called by the scan screen when a photo is taken in wild mode. */
function wildCard(res,card){
  const s=WILD.s, R=rng(hashStr(res.photoKey+"|"+Date.now()+"|"+(WILD.seen++)));
  const o=(typeof huntPick==="function"&&huntPick(res,s,R))||(typeof roamInScan==="function"&&roamInScan(s,R))||wildFrom(res,s,R); WILD.foe=o; o.today=typeof isToday==="function"&&isToday(res);   // the hunted Snabit, and today's colour paying half as much again (hunts.js)
  const hq=o.hunt&&typeof huntActive==="function"&&huntActive();
  const el=o.m.el2?`${o.m.el1} / ${o.m.el2}`:o.m.el1;
  const notes=[o.drifter?"<b style=\"color:#ffd23f\">Strange colours.</b> No scan gives colours like these.":o.shiny?"<b style=\"color:#ffd23f\">Rare colours!</b> It pays double.":"",
    o.famShift?"Same colours but a different family showed up this time.":"", o.elShift?"Its second element shifted with the light.":""].filter(Boolean).join(" ");
  const chip=e=>`<span class="elc" style="${chipStyle(ELC(e))}">${e}</span>`;
  card.innerHTML=`<div class="sheet-head"><canvas id="wild-spr" class="mon-tile"></canvas>
      <div class="sheet-id"><div class="sheet-meta" style="margin:0 0 2px;color:var(--gold)">${WILD.hunt?"Hunt":"Wild"} · ${wildLeft(s)} fight${wildLeft(s)===1?"":"s"} left this week</div><h2>${o.fm.name}</h2>
        <div class="sheet-kind">${chip(o.m.el1)}${o.m.el2?chip(o.m.el2):""}<span class="fam">${o.m.family} · Lv ${o.level}${o.stage!=="Bit"?" "+o.stage:""}</span></div></div></div>
    <div class="sheet-actions"><button class="big" id="wild-go">Fight</button><button class="btn2" id="wild-moves">Moves</button><button class="btn2" id="wild-run">Run</button></div>
    <div class="sheet-body">
      ${hq?`<p class="abil"><b class="hid">That's the one ${NPC[hq.who].name} saw!</b></p>`:""}
      ${o.drifter?`<p class="abil"><b class="hid">Strange colours.</b> No scan gives colours like these.</p>`:o.shiny?`<p class="abil"><b class="hid">Rare colours.</b> It pays double.</p>`:""}
      <p class="abil"><b>${o.m.ability[0]}</b> ${abilityText(o.m.ability)}.</p>
      <p>Skills: ${o.skills.join(", ")}.</p></div>`;
  paintMon(document.getElementById("wild-spr"),o.fm,{grid:o.fm.grid,stage:o.fm.stage||(o.fm.grid.length>20?"Byte":"Bit")});
  document.getElementById("wild-go").onclick=()=>wildFight();
  { const mv=document.getElementById("wild-moves"); if(typeof atPresetCard==="function"&&typeof CHIBI_ART!=="undefined"&&CHIBI_ART) { mv.onclick=()=>atPresetCard(s); mv.parentNode.style.gridTemplateColumns="1.4fr 1fr 1fr"; } else mv.remove(); }
  document.getElementById("wild-run").onclick=()=>{ WILD.foe=null; if(typeof wildRescan==="function") wildRescan(); };
  if(typeof musWant==="function") musWant();
}

function wildFight(){
  const s=WILD.s, o=WILD.foe; if(!o) return;
  const why=wildBlock(s); if(why){ endWild(); openRanch(); say(why); return; }
  if(s.wildWeek!==PLAYER.week){ s.wildWeek=PLAYER.week; s.wildCount=0; }
  s.wildCount++;
  WILD.fighting=true;
  arenaFight({s,foe:o,mode:"control",title:o.hunt?"Hunt":o.shiny?"Wild, rare colours":"Wild",learn:true,onEnd:r=>{
    WILD.fighting=false;
    const won=r.winner===0, lines=[];
    s.fatigue=Math.min(100,s.fatigue+Math.round((won?6:10)*tireMul(s)));
    if(won){
      const exp=Math.round(3+1.5*o.level), bits=Math.round((5+2*o.level)*(o.shiny?2:1)*(o.today?1.5:1));
      PLAYER.bits+=bits; lines.push(`It beat the wild ${o.fm.name}. ${exp} exp and ${bits} bits.`);
      const lv=giveExp(s,exp); lines.push(...lv);
      if(Math.random()<0.4){ const fd=rollFind(Math.random,o.shiny?2:1); if(fd.item){ addItem(fd.item); lines.push(`It dropped ${/^[AEIOU]/.test(fd.item)?"an":"a"} ${fd.item}.`); } else if(fd.bits){ PLAYER.bits+=fd.bits; lines.push(`It dropped ${fd.bits} more bits.`); } }
    } else lines.push(r.winner===null?"It was a draw and the wild one wandered off.":"The wild one won and ran off. Your Snabit is tired but not hurt.");
    if(r.learned.length) lines.push(...r.learned);
    if(o.drifter&&typeof roamResult==="function") lines.push(roamResult(won));
    const hu=typeof huntAfter==="function"?huntAfter(o,won):{lines:[]}; lines.push(...hu.lines);   // a hunt: the reward, or what the poster says next (hunts.js)
    WILD.foe=null; endWild(); openRanch(); say(lines.join(" ")); saveGame();
    if(hu.after) setTimeout(()=>{ if(RS&&RS.open&&!WILD) say(hu.after[1],hu.after[0]); },3200);
  }});
}
