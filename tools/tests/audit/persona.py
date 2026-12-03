"""Personalities, naming and the town's lines (29 Nov 2026). Each personality has a behaviour a player can see: Bold steps in on
its own in a duel, Calm builds stress slower, Hasty fills its Speed gauge faster, Careful senses traps, Cheerful shakes off a
scolding, Gloomy sulks after a cup loss, Proud trains harder after praise and Timid listens less when it doesn't trust you.
Then a name picked after the scan that lasts through a reload and a second element, and the lines Nora, Dr. Ines, Benji, Mira
and Mr. Pell say at grade E, C and S. Run the server first (tools/tests/serve.sh). Usage: persona.py"""
import asyncio, sys, os
from playwright.async_api import async_playwright
from common import launch, settle, Checks
SETUP = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'game.py')).read().split('SETUP = """')[1].split('"""')[0]


async def main():
    C = Checks()
    async with async_playwright() as p:
        b, pg, errs = await launch(p)
        await pg.evaluate(SETUP, 'Chomp'); await pg.evaluate("()=>{ PLAYER.tutorialDone = true; RS.noScenes = true; }")
        await settle(pg, max_s=30, label='start')

        r = await pg.evaluate("""()=>{ const s = RS, out = {}; s.m.pers = ['Timid', 5, 1]; s.spoil = 10; s.fear = 10;
          out.timid = wilfulness(s); s.m.pers = ['Bold', 1, 2]; out.plain = wilfulness(s); out.fp = playerFighter(s).pers;
          const fake = q => ({ p: [q, q], eff: () => 0, has: () => false });
          const mk = pers => ({ i: 0, f: { family: s.m.family, ability: null, pers }, slow: 0 });
          const a = mk('Hasty'), c = mk(null); out.hasty = Arena.prototype.speed.call(fake(a), a) / Arena.prototype.speed.call(fake(c), c);
          return out; }""")
        C.ok(r['fp'] == 'Bold', f"the fighter carries its personality ({r['fp']})")
        C.ok(r['plain'] > 0 and abs(r['timid'] / r['plain'] - 1.5) < 0.01, f"a Timid Snabit with low loyalty ignores you half as often again ({r['timid']:.3f} against {r['plain']:.3f})")
        C.ok(abs(r['hasty'] - 1.08) < 0.001, f"a Hasty Snabit's Speed gauge fills 8% faster ({r['hasty']:.3f})")

        # praise and scold
        r = await pg.evaluate("""async ()=>{ const s = RS, out = {}; const press = id => setTimeout(() => el(id).click(), 50);
          s.m.pers = ['Proud', 1, 4]; press('r-pr'); await praiseOrScold('great'); out.proudUp = s.proudNext;
          press('r-pr'); await praiseOrScold('slack'); out.proudDown = s.proudNext;
          s.m.pers = ['Cheerful', 3, 2]; s.stress = 20; s.spoil = 40; press('r-pr'); await praiseOrScold('slack'); out.cheer = [s.stress, s.spoil];
          s.m.pers = ['Bold', 1, 2]; s.stress = 20; s.spoil = 40; press('r-pr'); await praiseOrScold('slack'); out.bold = [s.stress, s.spoil];
          return out; }""")
        C.ok(r['proudUp'] == 1 and r['proudDown'] == -1, f"a Proud Snabit remembers praise and a scolding for its next drill ({r['proudUp']}, {r['proudDown']})")
        C.ok(r['cheer'][0] < r['bold'][0] and r['cheer'][1] > r['bold'][1], f"a Cheerful Snabit takes a scolding with less stress and keeps more affection ({r['cheer']} against {r['bold']})")

        # a drill: Proud after praise does better, Gloomy sulking does worse, Calm gets less stress
        r = await pg.evaluate("""async ()=>{ const s = RS, out = []; rollDrill = () => 'great'; window.praiseOrScold = () => Promise.resolve();
          for (const [pers, prd, sulk] of [['Bold', 0, 0], ['Proud', 1, 0], ['Gloomy', 0, 1], ['Calm', 0, 0]]) {
            s.m.pers = [pers, 1, 2]; s.proudNext = prd; s.sulkWk = sulk ? PLAYER.week : null; s.fatigue = 0; s.stress = 0; s.injured = false; s.sick = false; s.weight = 0;
            const tp = s.tp[0]; await runDrill(0); while (s.busy) await new Promise(r => setTimeout(r, 50));
            out.push([pers, s.tp[0] - tp, s.stress, s.proudNext]); }
          return out; }""")
        g = {k: v for k, *v in r}
        print(' ', r)
        C.ok(g['Proud'][0] >= g['Bold'][0] and g['Gloomy'][0] <= g['Bold'][0] and g['Proud'][0] > g['Gloomy'][0], f"a drill after praise gains more for a Proud Snabit and less for a sulking Gloomy one ({r})")
        C.ok(g['Proud'][2] == 0, 'the Proud bonus is used up by the drill')
        C.ok(g['Calm'][1] < g['Bold'][1], f"a Calm Snabit builds stress slower ({g['Calm'][1]} against {g['Bold'][1]})")
        await settle(pg, max_s=30, label='after-drills')

        # idle poses
        r = await pg.evaluate("""async ()=>{ const s = RS, seen = {}, mr = Math.random; Math.random = () => 0.1; s.busy = false; s.fatigue = 0; s.stress = 0; s.injured = false;
          for (const pers of ['Calm', 'Proud', 'Gloomy']) { s.m.pers = [pers, 1, 2]; seen[pers] = new Set(); const t0 = performance.now();
            const iv = setInterval(() => seen[pers].add(s.pose), 100);
            while (performance.now() - t0 < 6000) { await idleTick(); await new Promise(r => setTimeout(r, 200)); } clearInterval(iv); seen[pers] = [...seen[pers]]; }
          Math.random = mr; return seen; }""")
        C.ok('sit' in r['Calm'] and 'proud' in r['Proud'] and 'droopy' in r['Gloomy'], f"each personality shows in its idle ({r})")

        # naming after a scan
        r = await pg.evaluate("""async ()=>{ const m = randomOpponent(rng(77), 'Booly'), n = PLAYER.roster.length; openRanch(m); askName();
          el('r-nm').value = '  Pip<py>  '; el('r-nm-ok').click(); const name = RS.m.name, nick = RS.m.nick, id = RS.id;
          RS.m.mono = true; RS.m.name = RS.m.nick || speciesName(RS.m.family, RS.m.el1, 'Tide');   // what a second element does
          saveGame(); PLAYER = null; RS = null; loadGame(); const e = PLAYER.roster.find(x => x.id === id);
          return { name, nick, after: e.m.name, n: PLAYER.roster.length - n }; }""")
        C.ok(r['name'] == 'Pippy' and r['nick'] == 'Pippy' and r['after'] == 'Pippy' and r['n'] == 1, f"a name picked after the scan sticks through a reload ({r})")
        await pg.evaluate("()=>{ openRanch(); }"); await settle(pg, max_s=30, label='reopen')
        r = await pg.evaluate("""()=>{ openInfo(); el('i-nm').click(); el('r-nm').value = 'Bramble'; el('r-nm-ok').click(); return [RS.m.name, document.querySelector('#r-panel').innerHTML.length]; }""")
        C.ok(r[0] == 'Bramble', f"the info page renames it ({r[0]})")

        # the town at grade E, C and S
        for g_, want in [('E', ["skill chips are in the glass case", "One day Dr. Ines", "Grand Ranch teams", "sponsors"]),
                         ('C', ["Half the town", "Dr. Ines lets me", "Most small ranches", "Nobody can call this one"]),
                         ('S', ["grade S ranch", "I do all the growth readings", "wouldn't last a season", "The favourite today"])]:
            r = await pg.evaluate("""async (g)=>{ RS.grade = g; const out = []; const txt = () => el('r-panel').textContent;
              SHOP_SAY = null; await openShop(); out.push(txt()); await openFreezer(); out.push(txt());
              const reg = REGIONS[0], team = [RS]; openDeepPack(reg, team, {}); out.push(txt());
              return out; }""", g_)
            mira = await pg.evaluate("""()=>{ return CUPLINE.vs('Round 1', { name: 'Pippy' }, { name: "Rook's Gloomfang", rook: true }); }""")
            got = r[:3] + [mira]
            C.ok(all(w in t for w, t in zip(want, got)), f"at grade {g_} Nora, Benji, Mr. Pell and Mira say their grade {g_} lines ({[t[:90] for t in got]})")
            await pg.evaluate("()=>{ leaveVisit && leaveVisit(); panel(''); }"); await settle(pg, max_s=30, label='town-' + g_)
        # Bold steps in on its own when the player takes more than 7 seconds to pick
        await pg.evaluate("""()=>{ RS.m.pers = ['Bold', 1, 2]; window.__res = null; window.__bold = 0; const o = gradedOpponent(RS.grade, RS.level, Math.random, null, null, randomOpponent(Math.random, 'Booly'));
          arenaFight({ s: RS, foe: o, mode: 'control', title: 'Practice', onEnd: r => { window.__res = r; } }); }""")
        got = None
        for k in range(200):
            await pg.wait_for_timeout(100)
            st = await pg.evaluate("()=>AT&&AT.ar&&AT.ar.duel?[AT.ar.needs(0), AT.ar.pick[0]&&AT.ar.pick[0].k, AT.bold||0, AT.ar.round]:null")
            if st and st[1] == 'fwd': got = st; break
        C.ok(got is not None and got[3] == 1, f"a Bold Snabit steps forward on its own when nobody picks ({got})")
        await pg.evaluate("()=>{ atStop(); const d=document.getElementById('atest'); if(d){ d.style.display='none'; d.innerHTML=''; } }")
        await b.close()
    sys.exit(C.done(errs))
asyncio.run(main())
