// Question logic (grade, validate) and rendering (mount).
(function (g) {
  const C = (g.CCNA = g.CCNA || {});
  C.Q = C.Q || {};
  const COUNT = { two: 2, three: 3 };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const fmt = s => esc(s).replace(/`([^`]+)`/g, (_, c) => `<code${c.length <= 24 ? ' class="k"' : ''}>${c}</code>`);
  const need = q => q.options.filter(o => o.ok).length;

  // answer: single/multi = indexes of the ticked options; match = for each left item, the index chosen for it
  function grade(q, a) {
    if (q.type === 'match') {
      if (q.pairs.some((_, i) => a[i] == null)) return 'incomplete';
      return q.pairs.every((_, i) => a[i] === i) ? 'right' : 'wrong';
    }
    if (a.length !== need(q)) return 'incomplete';
    return a.every(i => q.options[i].ok) ? 'right' : 'wrong';
  }
  function validate(q) {
    const e = [], str = (x, n) => { if (typeof x !== 'string' || !x.trim()) e.push('missing ' + n); };
    str(q.stem, 'stem');
    if (q.type === 'match') {
      if (!(q.pairs && q.pairs.length >= 3)) e.push('needs 3 pairs');
      (q.pairs || []).forEach(p => { str(p.l, 'left'); str(p.r, 'right'); }); str(q.why, 'why');
      if (new Set((q.pairs || []).map(p => p.r)).size !== (q.pairs || []).length) e.push('duplicate right side');
    } else if (q.type === 'single' || q.type === 'multi') {
      const o = q.options || [], n = o.filter(x => x.ok).length;
      if (o.length < 3) e.push('needs 3 options');
      o.forEach(x => { str(x.t, 'option text'); str(x.why, 'why'); });
      if (new Set(o.map(x => x.t)).size !== o.length) e.push('duplicate options');
      if (q.type === 'single' && n !== 1) e.push('single needs one right option');
      if (q.type === 'multi') { const m = /\(Choose (two|three)\.\)/.exec(q.stem); if (!m || COUNT[m[1]] !== n) e.push('stem count does not match'); }
    } else e.push('unknown type');
    return e;
  }
  const shuffle = (n, rng) => { const a = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  function card(q, num, opts, rng) {
    const el = document.createElement('fieldset'); el.className = 'q'; el.id = 'q-' + q.id;
    const type = q.type === 'multi' ? 'checkbox' : 'radio';
    const order = shuffle(q.type === 'match' ? q.pairs.length : q.options.length, rng);
    const body = q.type === 'match'
      ? `<div class="pairs">${q.pairs.map((p, i) => `<label class="pair"><span>${fmt(p.l)}</span><select data-i="${i}" id="${q.id}-m${i}"><option value="">Select…</option>${order.map(k => `<option value="${k}">${esc(q.pairs[k].r)}</option>`).join('')}</select><span class="why" dir="rtl" lang="he"></span></label>`).join('')}</div>`
      : order.map(i => `<label class="opt"><input type="${type}" name="${q.id}" value="${i}"><span class="t">${fmt(q.options[i].t)}</span><span class="why" dir="rtl" lang="he"></span></label>`).join('');
    el.innerHTML = `<legend dir="rtl" lang="he">שאלה ${num}${opts.of ? ' מתוך ' + opts.of : ''}</legend><div dir="ltr" lang="en"><p class="stem">${fmt(q.stem)}</p>${q.exhibit ? `<pre class="cli">${esc(q.exhibit)}</pre>` : ''}${body}</div>
      <div class="act"><button type="button">בדיקה</button><p class="res" role="status"></p></div>`;
    const btn = el.querySelector('button'), res = el.querySelector('.res');
    if (opts.plain) btn.hidden = true;
    btn.onclick = () => {
      const a = read(el, q), r = grade(q, a);
      if (r === 'incomplete') { res.textContent = missing(q, a); return; }
      reveal(el, q, a); btn.hidden = true;
      res.innerHTML = r === 'right' ? 'ענית נכון.' : 'התשובה לא נכונה. השאלה נוספה לעמוד הטעויות.';
      if (q.why) res.insertAdjacentHTML('beforeend', ' ' + fmt(q.why));
      opts.onAnswer && opts.onAnswer(q, r === 'right');
    };
    return el;
  }
  const read = (el, q) => q.type === 'match' ? [...el.querySelectorAll('select')].map(s => s.value === '' ? null : +s.value) : [...el.querySelectorAll('input:checked')].map(i => +i.value);
  const missing = (q, a) => q.type === 'match' ? 'צריך לבחור התאמה לכל שורה.' : need(q) === 1 ? 'צריך לבחור תשובה.' : `צריך לבחור בדיוק ${need(q)} תשובות. בחרת ${a.length}.`;
  function fill(el, q, a) {
    if (q.type === 'match') el.querySelectorAll('select').forEach((s, i) => { s.value = a[i] == null ? '' : a[i]; });
    else el.querySelectorAll('input').forEach(i => { i.checked = a.includes(+i.value); });
  }
  // Marks every option as right or wrong, with its explanation, and locks the card.
  function reveal(el, q, a) {
    if (q.type === 'match') el.querySelectorAll('select').forEach((s, i) => {
      const ok = a[i] === i, l = s.closest('.pair'); l.classList.add(ok ? 'ok' : 'bad');
      l.querySelector('.why').innerHTML = ok ? 'נכון' : `לא נכון. ההתאמה: <bdi dir="ltr">${esc(q.pairs[i].r)}</bdi>`;
    });
    else el.querySelectorAll('.opt').forEach(l => {
      const i = +l.querySelector('input').value, o = q.options[i], on = a.includes(i);
      l.classList.add(o.ok ? 'ok' : on ? 'bad' : 'off');
      l.querySelector('.why').innerHTML = `<b>${o.ok ? 'נכון.' : 'לא נכון.'}</b> ${fmt(o.why)}`;
    });
    el.querySelectorAll('input,select').forEach(x => (x.disabled = true));
    el.classList.add('done', grade(q, a) === 'right' ? 'right' : 'wrong');
  }
  function mount(root, questions, opts = {}) {
    const rng = opts.rng || Math.random;
    root.replaceChildren(...questions.map((q, i) => card(q, i + 1, opts, rng)));
  }
  C.Quiz = { grade, validate, fmt, esc, mount, card, read, fill, reveal, missing, shuffle };
})(globalThis);
