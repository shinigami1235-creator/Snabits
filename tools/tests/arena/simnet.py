import asyncio, json
from playwright.async_api import async_playwright
SIM=r"""()=>{ const FAMS=Object.keys(FAM_MOVES); let bad=0, n=0, first=null, rounds=0;
for(let k=0;k<120;k++){ const R0=rng(1000+k); const fa=FAMS[k%FAMS.length], fb=FAMS[(k*7+3)%FAMS.length];
  const mk=(fam,seed)=>{ const R=rng(seed); const o=gradedOpponent("B",30,R,null,260,randomOpponent(R,fam)); const f=makeFighter(o.fm,o.skills,o.level); f.family=fam; f.moves=arMoves(fam,30,o.m.pool.filter(n=>SKILLS[n].lv<=30)); return f; };
  const H=new Duel(mk(fa,k*3+1),mk(fb,k*3+2),rng(k+77)), G=new Duel(mk(fb,k*3+2),mk(fa,k*3+1),rng(k+77));
  H.live=G.live=true; H.p[0].ai=H.p[1].ai="net"; G.p[0].ai=G.p[1].ai="net"; G.seat=[1,0];
  let g=0, ok=true;
  while(!H.over&&g++<4000){
    for(const [D,i,other,oi] of [[H,0,G,1],[H,1,G,0]]){ if(D.needs(i)){ const opts=D.options(D.p[i]); const o={...opts[Math.floor(R0()*opts.length)]}; if(o.k==="act"&&o.m.push>0) o.aim=R0()<0.5?2:1; D.choose(i,o); const mapped=o.k==="act"?{k:"act",m:other.p[oi].f.moves.find(x=>x.name===o.m.name),aim:o.aim}:{k:o.k,n:o.n}; if(!other.choose(oi,mapped)&&other.needs(oi)) { ok=false; } } }
    const r=H.round; for(const D of [H,G]){ let gg=0; while(!D.over&&D.round===r&&gg++<500){ D.step(); if(D.turn) D.endTurn(); D.ev=[]; if(D.phase==="pick"&&D.needs(0)) break; } }
    const a=netHashOf(netDuelState(H)), b=netHashOf(netDuelState(G)); if(a!==b){ ok=false; if(!first) first={k,fa,fb,a,b}; break; }
    if(H.over!==G.over){ ok=false; if(!first) first={k,fa,fb,over:[H.over,G.over]}; break; }
  }
  n++; rounds+=H.round; if(!ok) bad++; if(H.over&&G.over&&H.winner!==(G.winner==null?null:1-G.winner)){ bad++; if(!first) first={k,win:[H.winner,G.winner]}; } }
return {n,bad,first,avgRounds:rounds/n}; }"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg=await b.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('http://localhost:8766/prototype/index.html'); await pg.wait_for_timeout(800)
        print(json.dumps(await pg.evaluate(SIM))); print('errors',errs); await b.close()
asyncio.run(main())
