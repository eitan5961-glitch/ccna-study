// Endless subnetting drill. The arithmetic is on CCNA.Subnet (tested in node); the page part runs only in a browser.
(function (g) {
  const C = (g.CCNA = g.CCNA || {});
  const str = n => [24, 16, 8, 0].map(s => (n >>> s) & 255).join('.');
  const maskOf = p => (p ? (~0 << (32 - p)) >>> 0 : 0);
  const KINDS = { net: 'Network address', bcast: 'Broadcast', first: 'First host', last: 'Last host', hosts: 'מספר ה-hosts', mask: 'Prefix למסכה', prefix: 'מסכה ל-Prefix', wild: 'Wildcard mask', count: 'מספר תת-רשתות' };
  const LEVELS = { c: ['קל: ⁦/24⁩ עד ⁦/30⁩', 24, 30], b: ['בינוני: ⁦/16⁩ עד ⁦/30⁩', 16, 30], a: ['הכול: ⁦/8⁩ עד ⁦/30⁩', 8, 30] };
  const ORD = ['', 'הראשון', 'השני', 'השלישי', 'הרביעי'];

  function make(kind, level, rng = Math.random) {
    const int = (a, b) => a + Math.floor(rng() * (b - a + 1)), [, lo, hi] = LEVELS[level];
    if (kind === 'all') { const k = Object.keys(KINDS); kind = k[int(0, k.length - 1)]; }
    const p = int(lo, hi), m = maskOf(p), base = [[10, int(0, 255)], [172, int(16, 31)], [192, 168]][int(0, 2)];
    const ip = ((base[0] << 24) | (base[1] << 16) | (int(0, 255) << 8) | int(0, 255)) >>> 0;
    const net = (ip & m) >>> 0, bc = (net | ~m) >>> 0, at = `${str(ip)}/${p}`;
    const k = Math.ceil(p / 8), mo = (m >>> (32 - 8 * k)) & 255, block = 256 - mo, v = (ip >>> (32 - 8 * k)) & 255, s = v - v % block;
    const hosts = 2 ** (32 - p) - 2;
    const find = p % 8 ? `המסכה היא ${str(m)}. האוקטט המעניין הוא ${ORD[k]}, והבלוק הוא 256 פחות ${mo}, כלומר ${block}. ‏${v} נופל בין ${s} ל-${s + block - 1}.` : `המסכה היא ${str(m)}, והיא נגמרת בדיוק אחרי האוקטט ${ORD[k]}. מה שלפני הגבול הוא הרשת, ומה שאחריו הוא ה-host.`;
    const T = {
      net: [`Network address of ${at}?`, str(net), `${find} הרשת היא ${str(net)}.`],
      bcast: [`Broadcast address of the subnet of ${at}?`, str(bc), `${find} הכתובת האחרונה בבלוק היא ${str(bc)}.`],
      first: [`First usable host in the subnet of ${at}?`, str(net + 1), `${find} הרשת היא ${str(net)}, והכתובת הראשונה היא אחת אחריה.`],
      last: [`Last usable host in the subnet of ${at}?`, str(bc - 1), `${find} ה-broadcast הוא ${str(bc)}, והכתובת האחרונה היא אחת לפניו.`],
      hosts: [`How many usable hosts are in a /${p}?`, String(hosts), `נשארו ${32 - p} סיביות ל-host. ‏2 בחזקת ${32 - p} פחות 2 הוא ${hosts}.`],
      mask: [`Subnet mask of /${p}?`, str(m), p % 8 ? `${p} סיביות: ${Math.floor(p / 8)} אוקטטים מלאים ועוד ${p % 8} סיביות, שערכן ${mo}.` : `${p} סיביות הן ${p / 8} אוקטטים מלאים.`],
      prefix: [`Prefix length of ${str(m)}?`, `/${p}`, p % 8 ? `כל 255 הוא 8 סיביות, ו-${mo} הוא ${p % 8} סיביות. ביחד ${p}.` : `כל 255 הוא 8 סיביות. ביחד ${p}.`],
      wild: [`Wildcard mask of ${str(m)}?`, str(~m >>> 0), 'מחסירים כל אוקטט של המסכה מ-255.'],
    };
    if (kind === 'count') {
      const from = Math.min(p, 27), to = int(from + 1, Math.min(30, from + 8)), n = 2 ** (to - from);
      return { kind, ask: `How many /${to} subnets fit in a /${from}?`, answer: String(n), why: `ההפרש הוא ${to - from} סיביות. ‏2 בחזקת ${to - from} הוא ${n}.` };
    }
    const [ask, answer, why] = T[kind]; return { kind, ask, answer, why };
  }
  const tidy = s => s.trim().replace(/\s+/g, '').replace(/^\//, '').replace(/,(?=\d{3}(\D|$))/g, '');
  const check = (q, text) => { const t = tidy(text); return t ? (t === tidy(q.answer) ? 'right' : 'wrong') : 'empty'; };
  C.Subnet = { KINDS, LEVELS, make, check };
  if (typeof document === 'undefined') return;

  const $ = s => document.querySelector(s); let q, t0, run = 0, times = [], done = false;
  $('#kind').innerHTML = `<option value="all">הכול</option>` + Object.entries(KINDS).map(([k, v]) => `<option value="${k}">${v}</option>`).join('');
  $('#level').innerHTML = Object.entries(LEVELS).map(([k, v]) => `<option value="${k}">${v[0]}</option>`).join('');
  $('#level').value = 'b';
  const ltr = s => s.replace(/\/?\d+(?:\.\d+){3}(?:\/\d+)?/g, x => `<bdi dir="ltr">${x}</bdi>`);
  const next = focus => { q = make($('#kind').value, $('#level').value); done = false; $('#ask').textContent = q.ask; $('#ans').value = ''; $('#ans').readOnly = false; $('#out').innerHTML = ''; $('#go').textContent = 'בדיקה'; t0 = Date.now(); if (focus) $('#ans').focus(); };
  $('#kind').onchange = $('#level').onchange = () => next(false);
  $('#f').onsubmit = e => {
    e.preventDefault(); if (done) return next(true);
    const r = check(q, $('#ans').value);
    if (r === 'empty') { $('#out').innerHTML = '<p>צריך לכתוב תשובה.</p>'; return; }
    done = true; $('#ans').readOnly = true; $('#go').textContent = 'לתרגיל הבא';
    if (r === 'right') { run++; times.push((Date.now() - t0) / 1000); } else run = 0;
    $('#out').innerHTML = `<div class="ans ${r}"><p><b>${r === 'right' ? 'נכון.' : `לא נכון. התשובה: <bdi dir="ltr">${q.answer}</bdi>`}</b></p><p>${ltr(q.why)}</p></div>`;
    const last = times.slice(-10);
    $('#stat').textContent = `ברצף: ${run}.` + (last.length ? ` זמן ממוצע ב-${last.length === 1 ? 'תשובה הנכונה האחרונה' : last.length + ' התשובות הנכונות האחרונות'}: ${Math.round(last.reduce((a, b) => a + b) / last.length)} שניות.` : '');
  };
  next(false);
})(globalThis);
