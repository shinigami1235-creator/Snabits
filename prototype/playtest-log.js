/* Playtest log (playtest skill, 29 Nov 2026). Keeps one line per event in the browser while someone plays, so a test session
   is read from the log instead of from memory. Ctrl+Shift+L saves it as a .jsonl file, and opening the game with #playtest in
   the address shows a small Save log button for testers on a phone. Read the files with tools/playtest_summary.py.
   The hooks below wrap the game's own functions after everything has loaded, so no other file needs a logging call. */
const PlaytestLog = (() => {
  const start = performance.now();
  const id = new Date().toISOString().replace(/[:.]/g, '-');
  const rows = [];
  const text = () => rows.map(r => JSON.stringify(r)).join('\n') + '\n';
  const log = (event, data = {}) => {
    rows.push({ t: +((performance.now() - start) / 1000).toFixed(2), event, ...data });
    try { localStorage.setItem('playtest-' + id, text()); } catch (e) {}
  };
  const download = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text()], { type: 'application/x-ndjson' }));
    a.download = `snabits-playtest-${id}.jsonl`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  addEventListener('pagehide', () => log('quit'));
  addEventListener('keydown', e => { if (e.ctrlKey && e.shiftKey && (e.key === 'L' || e.key === 'l')) { e.preventDefault(); download(); } });
  log('session_start', { hash: location.hash.slice(1, 40) });
  return { log, download, rows };
})();

addEventListener('load', () => {
  const L = PlaytestLog.log, P = () => (typeof PLAYER !== 'undefined' && PLAYER) || {};
  // wrap a global function: before(args) logs on the way in, after(result, args) once it returns (or its promise settles)
  const wrap = (name, before, after) => {
    const f = window[name]; if (typeof f !== 'function') return;
    window[name] = function (...a) {
      try { if (before) before(...a); } catch (e) {}
      const r = f.apply(this, a);
      if (after) { if (r && typeof r.then === 'function') r.then(v => { try { after(v, a); } catch (e) {} }); else { try { after(r, a); } catch (e) {} } }
      return r; };
  };
  const rs = () => (typeof RS !== 'undefined' && RS) || {};
  wrap('addToRoster', m => m && L('new_snabit', { family: m.family, el: m.el1, special: !!(typeof FAMILY !== 'undefined' && FAMILY[m.family] && FAMILY[m.family].special) }));   // a Snabit joining the ranch (hatch itself also runs for every opponent)
  wrap('wildCard', null, () => { const o = typeof WILD !== 'undefined' && WILD.foe; L('wild_scan', { foe: o && o.m ? o.m.family : '', hunt: !!(typeof WILD !== 'undefined' && WILD.hunt) }); });
  wrap('openNotice', () => L('notice_board'));
  wrap('menu', w => L('menu', { which: String(w || '') }));
  wrap('openInfo', tab => L('info', { tab: String(tab || '') }));
  wrap('runDrill', i => L('drill', { drill: i, stage: rs().stage, grade: rs().grade }));
  wrap('runRest', () => L('rest', { fatigue: rs().fatigue }));
  wrap('endWeek', null, () => L('week_end', { week: P().week, grade: rs().grade, level: rs().level, bits: P().bits }));
  wrap('startCup', c => L('cup_start', { cup: c && c.name }));
  wrap('finishCup', () => L('cup_end', { place: typeof CUP !== 'undefined' && CUP ? CUP.place : null }));
  wrap('openDeepPick', reg => L('deep_pick', { region: reg && reg.n }));
  wrap('runDeep', (reg, team, pack) => { PlaytestLog.bits0 = P().bits; L('deep_start', { region: reg && reg.n, team: team ? team.length : 0, packed: Object.keys(pack || {}).join(' ') }); },
    (v, a) => L('deep_end', { region: a[0] && a[0].n, bits: (P().bits || 0) - (PlaytestLog.bits0 || 0) }));
  // every fight: how it started, and how it ended, through the fight's own onEnd
  wrap('arenaGame', o => { if (!o) return; L('fight_start', { title: o.title, mode: o.mode, foe: o.foe && o.foe.m ? o.foe.m.family : '' });
    const end = o.onEnd; o.onEnd = r => { try { L('fight_end', { title: o.title, winner: r ? r.winner : null, turns: r ? r.turns : null, hp: r ? Math.round((r.hpLeft || 0) * 100) : null }); } catch (e) {} return end && end(r); }; });
  // what the player picks each duel turn, to spot a pick that always wins
  if (typeof Duel !== 'undefined' && Duel.prototype.choose) { const ch = Duel.prototype.choose;
    Duel.prototype.choose = function (i, o) { const ok = ch.call(this, i, o); if (ok && i === 0 && o) L('duel_pick', { pick: o.k === 'act' && o.m ? o.m.name : o.k, band: this.band ? this.band() : '' }); return ok; }; }
  // testers on a phone get a button, since they have no keyboard
  if (/playtest/.test(location.hash)) { const b = document.createElement('button'); b.textContent = 'Save log';
    Object.assign(b.style, { position: 'fixed', left: '6px', bottom: '6px', zIndex: 9999, font: '12px sans-serif', padding: '6px 10px', borderRadius: '8px', opacity: '.75' });
    b.onclick = PlaytestLog.download; document.body.appendChild(b); }
});
