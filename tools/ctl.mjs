/* every control, pressed the way a finger would, in one ancient, one modern and the lab scene */
export default async ({enter, shot, sleep, p, errs}) => {
  const out = (k, v) => console.log(k.padEnd(14), JSON.stringify(v));
  const st = () => p.evaluate(() => { const w = window.__walk; return w && {x: +w.pos.x.toFixed(2), y: +w.pos.y.toFixed(2), z: +w.pos.z.toFixed(2), yaw: +w.yaw.toFixed(2), third: w.third, hour: +w.hour.toFixed(1), wx: w.weather, sound: w.sound.on, ctx: w.sound.ctx?.state, full: !!w.isFull, run: !!w.running}; });
  const tap = async sel => { const r = await p.evaluate(s => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2, b.width]; }, sel); if (!r || !r[2]) { console.log('NOT VISIBLE', sel); return false; } await p.touchscreen.tap(r[0], r[1]); await sleep(900); return true; };
  const drag = async (from, to, hold = 1500) => { const t = await p.touchscreen.touchStart(...from); for (let i = 1; i <= 6; i++) { await t.move(from[0] + (to[0] - from[0]) * i / 6, from[1] + (to[1] - from[1]) * i / 6); await sleep(80); } await sleep(hold); await t.end(); await sleep(400); };
  for (const id of (process.env.IDS || 'giza,eiffel,lab').split(',')) {
    console.log('=== ' + id);
    await enter(id, 2500);
    const a = await st();
    const stick = await p.evaluate(() => { const b = document.querySelector('.wstick').getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2]; });
    await drag(stick, [stick[0], stick[1] - 60], 3000); const b = await st(); out('joystick moved', +Math.hypot(b.x - a.x, b.z - a.z).toFixed(2));
    await drag([300, 380], [180, 380], 200); const c = await st(); out('look turned', +(c.yaw - b.yaw).toFixed(2));
    await p.evaluate(() => { const w = window.__walk; w._hi = w.pos.y; const f = w.frame.bind(w); w.frame = dt => { f(dt); w._hi = Math.max(w._hi, w.pos.y); }; w._y0 = w.pos.y; });
    await tap('.walk [data-a=jump]'); await sleep(900); out('jump rose', +(await p.evaluate(() => window.__walk._hi - window.__walk._y0)).toFixed(2));
    await tap('.walk [data-a=run]'); out('run on', (await st()).run); await tap('.walk [data-a=run]');
    await tap('.walk [data-a=view]'); out('third person', (await st()).third); await sleep(600); await shot('c-' + id + '-third'); await tap('.walk [data-a=view]');
    await tap('.walk [data-a=sound]'); out('sound off', (await st()).sound); await tap('.walk [data-a=sound]'); out('sound on', [(await st()).sound, (await st()).ctx]);
    await tap('.walk [data-a=guide]'); await shot('c-' + id + '-tour'); await tap('.walk .wsheet [data-a=stop]'); out('tour card', await p.evaluate(() => document.querySelector('.wcard').hidden ? null : document.querySelector('.wcard .whd b').textContent));
    await tap('.walk .wcard [data-a=say]'); await tap('.walk .wcard [data-a=next]'); await sleep(1500); out('next stop', await p.evaluate(() => document.querySelector('.wcard .whd b')?.textContent)); await tap('.walk .wcard [data-a=prev]'); await tap('.walk .wcard [data-a=cardx]'); out('card closed', await p.evaluate(() => document.querySelector('.wcard').hidden));
    await tap('.walk [data-a=time]'); await shot('c-' + id + '-time'); const hrs = await p.evaluate(() => [...document.querySelectorAll('.wsheet [data-a=hour]')].map(x => x.dataset.v)); out('time choices', hrs); if (hrs.length) { await tap(`.walk .wsheet [data-a=hour][data-v="${hrs[hrs.length - 1]}"]`); out('hour now', (await st()).hour); }
    await p.evaluate(() => window.__walk.closeSheet()); await sleep(1200); await shot('c-' + id + '-night');
    await tap('.walk [data-a=weather]'); const wx = await p.evaluate(() => [...document.querySelectorAll('.wsheet [data-a=wx]')].map(x => x.dataset.v)); for (const v of wx) { await tap(`.walk .wsheet [data-a=wx][data-v="${v}"]`); } out('weather tried', [wx, (await st()).wx]); await p.evaluate(() => window.__walk.closeSheet());
    await tap('.walk [data-a=info]'); await shot('c-' + id + '-info'); out('info sheet', await p.evaluate(() => (document.querySelector('.wsheet').textContent || '').slice(0, 40))); await p.evaluate(() => window.__walk.closeSheet());
    /* talk to someone */
    await p.evaluate(() => { const w = window.__walk, n = w.npcs[1]; n.mode = 'idle'; n.x = w.pos.x - Math.sin(w.yaw) * 1.4; n.z = w.pos.z - Math.cos(w.yaw) * 1.4; n.y = w.pos.y; });
    await sleep(1800); const act = await p.evaluate(() => document.querySelector('.wact').hidden ? null : document.querySelector('.wact').textContent); out('action shown', act); if (act) { await tap('.walk .wact'); out('bubbles', await p.evaluate(() => [...document.querySelectorAll('.wlabels > div')].filter(e => e.style.display !== 'none').map(e => e.textContent.slice(0, 20)).slice(0, 2))); }
    /* roles: finish each one */
    const n = await p.evaluate(() => window.__walk.site.roles.length);
    for (let k = 0; k < n; k++) {
      await p.evaluate(() => window.__walk.closeSheet()); await tap('.walk [data-a=role]'); if (!await tap(`.walk .wsheet [data-a=role][data-v="${k}"]`)) continue;
      const res = await p.evaluate(async () => {
        const w = window.__walk, t = w.task, nap = ms => new Promise(r => setTimeout(r, ms));
        if (!t) return 'no task';
        const go = async (x, z, y) => { w.auto = null; w.pos.set(x, w.standY(x, z, y), z); w.vy = 0; await nap(700); };
        const press = async () => { for (let i = 0; i < 8; i++) { const a = w.nearAction(); if (a) { a.do(); return a.label[1]; } await nap(300); } return null; };
        const log = [];
        for (let i = 0; i < t.n + 1 && w.task; i++) {
          if (t.type === 'carry') { await go(t.from[0], t.from[1], t.from[2]); log.push(await press()); await go(t.to[0], t.to[1], t.to[2]); log.push(await press()); }
          else if (t.type === 'talk') { const m = w.npcs.filter(x => !t.met.has(x) && x !== w.guide)[0]; if (m) { w.talk(m); await nap(200); } }
          else { const s = t.spots[t.i]; if (!s) break; await go(s[0], s[1], s[2]); if (t.type === 'use') { log.push(await press()); await nap(2000); } else await nap(900); }
        }
        return {type: t.type, finished: !w.task, done: t.type === 'talk' ? t.met.size : t.i, of: t.n, chip: document.querySelector('.wtask').textContent.slice(0, 50), log: log.slice(0, 2)};
      });
      out('role ' + k, res); await shot(`c-${id}-role${k}`);
    }
    await tap('.walk [data-a=full]'); out('expanded', [(await st()).full, await p.evaluate(() => { const r = document.querySelector('.walk').getBoundingClientRect(); return [r.width, r.height, innerWidth, innerHeight]; })]); await shot('c-' + id + '-full');
    out('corner clear', await p.evaluate(() => { const e = document.elementFromPoint(innerWidth - 36, innerHeight - 36); return !e.closest('button'); }));
    await tap('.walk [data-a=close]'); out('shrunk', (await st())?.full === false);
    await tap('.walk [data-a=close]'); out('closed', await p.evaluate(() => !document.querySelector('.walk')));
  }
};
