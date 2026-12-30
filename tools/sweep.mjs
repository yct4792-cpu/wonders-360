/* every scene: load, finish every role, use every button on the ground, walk in place a while, close */
export default async ({enter, shot, sleep, p, errs}) => {
  const ids = process.env.IDS.split(',');
  for (const id of ids) {
    const before = errs.length;
    try {
      await enter(id, 1500);
      const res = await p.evaluate(async () => {
        const w = window.__walk, nap = ms => new Promise(r => setTimeout(r, ms)), bad = [];
        const go = async (x, z, y) => { w.auto = null; w.pos.set(x, w.standY(x, z, y), z); w.vy = 0; await nap(450); };
        const press = async () => { for (let i = 0; i < 6; i++) { const a = w.nearAction(); if (a) { a.do(); return true; } await nap(250); } return false; };
        for (const r of w.site.roles) {
          w.setRole(r); const t = w.task;
          for (let i = 0; i < t.n + 1 && w.task === t; i++) {
            if (t.type === 'carry') { await go(t.from[0], t.from[1], t.from[2]); if (!await press()) bad.push('no pick up ' + r.name[1]); await go(t.to[0], t.to[1], t.to[2]); if (!await press()) bad.push('no put down ' + r.name[1]); }
            else if (t.type === 'talk') { const m = w.npcs.filter(x => !t.met.has(x) && x !== w.guide)[0]; if (m) w.talk(m); }
            else { const s = t.spots[t.i]; await go(s[0], s[1], s[2]); if (t.type === 'use') { if (!await press()) bad.push('no action ' + r.name[1]); } else { await nap(300); w.nearAction(); await nap(200); } }
          }
          if (w.task === t) bad.push('unfinished ' + r.name[1] + ' ' + t.i + '/' + t.n);
        }
        w.setRole(null);
        for (let i = 0; i < w.stops.length; i++) { w.goStop(i); await nap(900); const s = w.stops[i], y = w.standY(s.p[0], s.p[1], s.p[2]); if (s.p[2] !== undefined && Math.abs(y - s.p[2]) > 2.5) bad.push('stop ' + (i + 1) + ' floor ' + y.toFixed(1) + ' wanted ' + s.p[2]); if (Math.hypot(w.pos.x - s.p[0], w.pos.z - s.p[1]) > 2.5) bad.push('stop ' + (i + 1) + ' not reached ' + Math.hypot(w.pos.x - s.p[0], w.pos.z - s.p[1]).toFixed(1)); }
        /* lifts and posts */
        for (const h of [...w.things]) { if (h.p[2] !== undefined) await go(h.p[0], h.p[1], h.p[2]); else await go(h.p[0], h.p[1]); const a = w.nearAction(); if (!a || a.label[0] !== h.label[0]) bad.push('thing not offered: ' + h.label[1] + (a ? ' (got ' + a.label[1] + ')' : '')); else { a.do(); await nap(900); if (h.to && Math.hypot(w.pos.x - h.to[0], w.pos.z - h.to[1]) > 2.5) bad.push('lift missed: ' + h.label[1]); } }
        return {npc: w.npcs.length, calls: w.renderer.info.render.calls, k: Math.round(w.renderer.info.render.triangles / 1000), bad};
      });
      await p.evaluate(() => document.querySelector('.walk [data-a=close]').click()); await sleep(300);
      const closed = await p.evaluate(() => !document.querySelector('.walk'));
      console.log(id.padEnd(11), JSON.stringify(res), closed ? '' : 'NOT CLOSED', errs.slice(before).join(' | '));
    } catch (e) { console.log(id, 'FAIL', e.message.slice(0, 200)); }
  }
};
