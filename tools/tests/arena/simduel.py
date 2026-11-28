import asyncio, json, sys
from playwright.async_api import async_playwright
N=int(sys.argv[1]) if len(sys.argv)>1 else 3
SIM=r"""
(N)=>{
const R=rng(42), FAMS=Object.keys(FAM_MOVES);
const make=(fam,lv)=>{ const o=gradedOpponent("B",lv,R,null,260,randomOpponent(R,fam)); const f=makeFighter(o.fm,o.skills,o.level); f.family=fam; f.moves=arMoves(fam,lv,o.m.pool.filter(n=>SKILLS[n].lv<=lv)); return f; };
const out={fam:{},rounds:[],ko:0,n:0,solo:0,acts:0,waits:0,steps:0,miss:0,hits:0,out:0};
const W={}, G={}; for(const a of FAMS){ W[a]=0; G[a]=0; }
for(const a of FAMS) for(const b of FAMS){ if(a===b) continue; for(let k=0;k<N;k++){ const ar=new Duel(make(a,30),make(b,30),R);
  let g=0; while(!ar.over&&g++<5000){ ar.step(); for(const e of ar.ev){ if(e.t==="ability"&&e.name==="Extra turn") out.solo++; if(e.t==="start") out.acts++; if(e.t==="wait") out.waits++; if(e.t==="step") out.steps++; if(e.t==="hit"&&!e.h) out.hits++; if(e.t==="miss"){ if(e.why==="out") out.out++; else out.miss++; } } ar.ev=[]; }
  G[a]++; G[b]++; if(ar.winner===0) W[a]++; else if(ar.winner===1) W[b]++; out.rounds.push(ar.round); out.n++; if(!ar.judged) out.ko++; } }
const v=FAMS.map(a=>Math.round(100*W[a]/G[a])); out.min=Math.min(...v); out.max=Math.max(...v);
for(const a of FAMS) out.fam[a]=Math.round(100*W[a]/G[a]);
out.rounds.sort((x,y)=>x-y); out.medianRounds=out.rounds[out.rounds.length>>1]; out.koPct=Math.round(100*out.ko/out.n)+"%"; delete out.rounds;
return out; }"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg=await b.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('http://localhost:8766/prototype/index.html'); await pg.wait_for_timeout(800)
        r=await pg.evaluate(SIM,N); fam=r.pop('fam'); print(json.dumps(r)); print(json.dumps(sorted(fam.items(),key=lambda x:x[1]))); print('errors',errs); await b.close()
asyncio.run(main())
