import asyncio, json
from playwright.async_api import async_playwright
SIM=r"""()=>{ const R=rng(11), FAMS=Object.keys(FAM_MOVES);
const make=(fam,lv)=>{ const o=gradedOpponent("B",lv,R,null,260,randomOpponent(R,fam)); const f=makeFighter(o.fm,o.skills,o.level); f.family=fam; f.moves=arMoves(fam,lv,o.m.pool.filter(n=>SKILLS[n].lv<=lv)); return f; };
class PushDuel extends Duel{ decide(p){ super.decide(p); if(p.i!==0) return; const pm=this.options(p).filter(x=>x.k==="act"&&x.m.push>0); if(pm.length){ const x=pm[0]; x.aim=2; this.pick[0]=x; } } }
const res={}; let pushes=0, locked=0;
for(const a of FAMS){ let w=0,n=0,hasPush=false;
  for(let k=0;k<12;k++){ const b=FAMS[(FAMS.indexOf(a)*7+k*13+1)%FAMS.length]; if(b===a) continue;
    const ar=new PushDuel(make(a,30),make(b,30),R); if(ar.p[0].f.moves.some(m=>m.push>0)) hasPush=true; else break;
    let g=0; while(!ar.over&&g++<5000){ ar.step(); for(const e of ar.ev){ if(e.t==="knock") pushes++; if(e.t==="miss"&&e.why==="pushed") locked++; } ar.ev=[]; }
    n++; if(ar.winner===0) w++; }
  if(hasPush&&n) res[a]=Math.round(100*w/n); }
const v=Object.values(res); return {fams:v.length,avg:Math.round(v.reduce((a,b)=>a+b,0)/v.length),max:Math.max(...v),min:Math.min(...v),pushes,locked,top:Object.entries(res).sort((a,b)=>b[1]-a[1]).slice(0,6)}; }"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg=await b.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('http://localhost:8766/prototype/index.html'); await pg.wait_for_timeout(800)
        print(json.dumps(await pg.evaluate(SIM))); print('errors',errs); await b.close()
asyncio.run(main())
