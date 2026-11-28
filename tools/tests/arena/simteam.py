import asyncio, json
from playwright.async_api import async_playwright
SIM=r"""()=>{ const R=rng(7), FAMS=Object.keys(FAM_MOVES);
const make=(fam,lv)=>{ const o=gradedOpponent("B",lv,R,null,260,randomOpponent(R,fam)); const f=makeFighter(o.fm,o.skills,o.level); f.family=fam; f.moves=arMoves(fam,lv,o.m.pool.filter(n=>SKILLS[n].lv<=lv)); f.name=fam; return f; };
const out={w:[0,0,0],rounds:[],swaps:0,left:[]};
for(let k=0;k<60;k++){ const ta=[...Array(6)].map((_,j)=>make(FAMS[(k*7+j*13)%FAMS.length],35)), tb=[...Array(6)].map((_,j)=>make(FAMS[(k*11+j*5+3)%FAMS.length],35));
  const ar=new TeamDuel(ta,tb,R); let g=0; while(!ar.over&&g++<20000){ ar.step(); for(const e of ar.ev) if(e.t==="swapin") out.swaps++; ar.ev=[]; }
  out.w[ar.winner===0?0:ar.winner===1?1:2]++; out.rounds.push(ar.round); out.left.push(ar.over?ar.left(ar.winner||0):-1); }
out.rounds.sort((a,b)=>a-b); out.med=out.rounds[30]; out.max=out.rounds[59]; delete out.rounds; out.left=out.left.join(","); return out; }"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg=await b.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('http://localhost:8766/prototype/index.html'); await pg.wait_for_timeout(800)
        print(json.dumps(await pg.evaluate(SIM))); print('errors',errs); await b.close()
asyncio.run(main())
