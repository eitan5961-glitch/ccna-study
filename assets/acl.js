// ACL engine and the "follow a packet through the list" simulator.
(function (g) {
  const C = (g.CCNA = g.CCNA || {});
  const num = ip => ip.split('.').reduce((n, o) => n * 256 + +o, 0);
  // a wildcard bit of 0 must match, a bit of 1 is ignored
  const matches = (ip, net, wild) => (((num(ip) ^ num(net)) & ~num(wild)) >>> 0) === 0;
  // Extended lists add proto, dnet/dwild and port; a field that is missing in the entry matches everything.
  const hits = (e, p) => matches(p.ip, e.net, e.wild) && (!e.dnet || matches(p.dst, e.dnet, e.dwild)) &&
    (!e.proto || e.proto === 'ip' || e.proto === p.proto) && (!e.port || e.port === p.port);
  function run(entries, packet) {
    const p = typeof packet === 'string' ? { ip: packet } : packet;
    const index = entries.findIndex(e => hits(e, p));
    return index < 0 ? { act: 'deny', index } : { act: entries[index].act, index };
  }
  // <div data-acl='{"entries":[{act,net,wild,text}],"packets":[{ip,label}]}'>
  function mount(el) {
    const { entries, packets } = JSON.parse(el.dataset.acl);
    const ext = packets.some(p => p.dst), rows = [...entries.map(e => e.text), ext ? 'deny ip any any' : 'deny any'];
    el.innerHTML = `<p class="ask">${ext ? 'איזו חבילה מגיעה לנתב?' : 'מאיזו כתובת מקור מגיעה החבילה?'}</p><div class="pick" role="group" aria-label="${ext ? 'החבילה' : 'כתובת המקור'}">${packets.map((p, i) => `<button type="button" data-i="${i}" aria-pressed="false"><code>${p.show || p.ip}</code><span>${p.label}</span></button>`).join('')}</div>
      <ol class="rows">${rows.map((t, i) => `<li${i === entries.length ? ' class="implicit"' : ''}><code>${t}</code><span></span></li>`).join('')}</ol><p class="verdict" role="status"></p>`;
    const show = i => {
      const p = packets[i], r = run(entries, p), hit = r.index < 0 ? entries.length : r.index;
      el.querySelectorAll('.pick button').forEach((b, k) => b.setAttribute('aria-pressed', k === i));
      el.querySelectorAll('.rows li').forEach((li, k) => {
        li.dataset.s = k < hit ? 'miss' : k === hit ? r.act : 'skip';
        li.querySelector('span').textContent = k < hit ? 'לא מתאים, ממשיכים' : k > hit ? 'לא נבדק' : (k === entries.length ? 'אין התאמה למעלה: ' : 'התאמה: ') + (r.act === 'permit' ? 'עוברת' : 'נזרקת');
      });
      el.querySelector('.verdict').innerHTML = `<code>${p.show || p.ip}</code> ${r.act === 'permit' ? 'עוברת.' : 'נזרקת.'}`;
    };
    el.querySelectorAll('.pick button').forEach((b, i) => (b.onclick = () => show(i)));
    show(0);
  }
  C.Acl = { matches, run, mount };
})(globalThis);
