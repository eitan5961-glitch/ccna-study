// Timed practice exams. The logic is on CCNA.Exam (tested in node); the page part runs only in a browser.
(function (g) {
  const C = g.CCNA, MIN = 120, KEY = 'ccna:exam';
  const start = (n, qs, rng, now) => ({ n, order: C.Quiz.shuffle(qs.length, rng).map(i => qs[i].id), answers: {}, i: 0, end: now + MIN * 6e4 });
  const left = (run, now) => Math.max(0, run.end - now);
  const clock = ms => { const s = Math.ceil(ms / 1000), p = x => String(x).padStart(2, '0'); return `${Math.floor(s / 3600)}:${p(Math.floor(s / 60) % 60)}:${p(s % 60)}`; };
  const empty = q => q.type === 'match' ? q.pairs.map(() => null) : [];
  function result(qs, answers) {
    const by = [], right = q => C.Quiz.grade(q, answers[q.id] || empty(q)) === 'right';
    for (const q of qs) { const d = (by[q.d] = by[q.d] || { right: 0, total: 0 }); d.total++; if (right(q)) d.right++; }
    return { right: by.reduce((s, d) => s + d.right, 0), total: qs.length, by };
  }
  C.Exam = { start, left, clock, result, empty };
  if (typeof document === 'undefined') return;

  const $ = s => document.querySelector(s), views = ['start', 'run', 'done'];
  let store = null; try { store = localStorage; } catch {}
  let db = { run: null, past: [], last: null }, timer = 0, card = null, armed = '';
  try { const x = JSON.parse(store.getItem(KEY)); if (x && Array.isArray(x.past)) db = { ...db, ...x }; } catch {}
  if (db.run && !(C.EXAM[db.run.n] && Number.isFinite(db.run.end))) db.run = null;
  const save = () => { let ok = true; try { store.setItem(KEY, JSON.stringify(db)); } catch { ok = false; } $('#nosave').hidden = ok; };
  const show = v => { views.forEach(x => ($('#' + x).hidden = x !== v)); $('#top').hidden = v === 'run'; scrollTo(0, 0); };
  const byId = (n, id) => C.EXAM[n].find(q => q.id === id);
  const pct = d => Math.round(d.right / d.total * 100);

  function home() {
    clearInterval(timer);
    $('#start').innerHTML = `<h2>לפני שמתחילים</h2><ul>
      <li>אי אפשר לחזור לשאלה קודמת, כמו בבחינה.</li>
      <li>השעון ממשיך לרוץ גם אם הדף נסגר. אפשר לחזור ולהמשיך מאותה שאלה.</li>
      <li>התשובות וההסברים מופיעים רק בסוף.</li>
      <li>Cisco לא מפרסמת ציון עובר. כאן כדאי לכוון ל-85% ומעלה.</li></ul>
      <p>בבחינה האמיתית יש גם שאלות מעבדה, שבהן מגדירים ציוד. את אלה מתרגלים במשימות Packet Tracer שבפרקים.</p>
      <div class="row">${[1, 2].map(n => `<button type="button" data-n="${n}">התחלת סימולציה ${n}</button>`).join('')}</div>
      ${db.past.length ? `<h2>התוצאות שלך</h2><table><thead><tr><th>סימולציה</th><th>תוצאה</th></tr></thead><tbody>${db.past.map(p => `<tr><td>${p.n}, ${new Date(p.at).toLocaleDateString('he-IL')}</td><td>${p.right} מתוך ${p.total}</td></tr>`).join('')}</tbody></table>${db.last ? '<button type="button" id="again" class="quiet">התשובות של הבחינה האחרונה</button>' : ''}<p>התוצאות נשמרות בדפדפן הזה בלבד.</p>` : ''}`;
    show('start');
  }
  $('#start').onclick = e => {
    const n = +e.target.dataset.n;
    if (n) { db.run = start(n, C.EXAM[n], Math.random, Date.now()); save(); run(); }
    else if (e.target.id === 'again') results(db.last);
  };

  function run() {
    show('run'); question(); clearInterval(timer); timer = setInterval(tick, 500); tick();
  }
  function tick() { const ms = left(db.run, Date.now()); $('#time').textContent = clock(ms); $('#time').toggleAttribute('data-low', ms < 6e5); if (!ms) finish(); }
  function question() {
    const { n, order, i } = db.run, q = byId(n, order[i]); armed = '';
    card = C.Quiz.card(q, i + 1, { plain: true, of: order.length }, Math.random); card.tabIndex = -1;
    $('#slot').replaceChildren(card); $('#hint').textContent = ''; $('#pos').textContent = `סימולציה ${n}`;
    $('#prog').max = order.length; $('#prog').value = i; $('#stop').textContent = 'סיום הבחינה';
    $('#next').textContent = i + 1 < order.length ? 'לשאלה הבאה' : 'לתוצאות';
    scrollTo(0, 0); if (i) card.focus({ preventScroll: true });
  }
  $('#next').onclick = () => {
    const r = db.run, q = byId(r.n, r.order[r.i]), a = C.Quiz.read(card, q);
    if (C.Quiz.grade(q, a) === 'incomplete' && armed !== 'skip') { armed = 'skip'; $('#hint').textContent = C.Quiz.missing(q, a) + ' לחיצה נוספת תעביר לשאלה הבאה, והשאלה תיחשב כטעות.'; return; }
    r.answers[q.id] = a; r.i++;
    if (r.i >= r.order.length) return finish();
    save(); question();
  };
  $('#stop').onclick = () => {
    const open = db.run.order.length - db.run.i;
    if (armed !== 'stop') { armed = 'stop'; $('#hint').textContent = `${open === 1 ? 'שאלה אחת' : open + ' שאלות'} שלא ענית עליהן ייחשבו כטעות.`; $('#stop').textContent = 'לסיים בכל זאת'; return; }
    finish();
  };
  function finish() {
    clearInterval(timer); const { n, order, answers, end } = db.run, r = result(C.EXAM[n], answers), at = Math.min(Date.now(), end);
    db.last = { n, order, answers }; db.past = [{ n, at, right: r.right, total: r.total }, ...db.past].slice(0, 20); db.run = null; save(); results(db.last);
  }
  function results({ n, order, answers }) {
    const qs = order.map(id => byId(n, id)).filter(Boolean), r = result(qs, answers), low = r.by.map((d, i) => [pct(d), i]).sort((a, b) => a[0] - b[0])[0];
    const wrong = qs.filter(q => C.Quiz.grade(q, answers[q.id] || empty(q)) !== 'right');
    $('#done').innerHTML = `<h2>סימולציה ${n}: ${r.right} מתוך ${r.total}</h2><p>${r.right / r.total >= .85 ? 'התוצאה מעל 85%.' : 'התוצאה מתחת ל-85%.'}${low[0] < 100 ? ` התחום החלש ביותר: ${C.DOMAINS[low[1]].title}, ${low[0]}%.` : ''}</p>
      <table><thead><tr><th>תחום</th><th>נכונות</th></tr></thead><tbody>${r.by.map((d, i) => `<tr><td>${C.DOMAINS[i].title}</td><td>${d.right} מתוך ${d.total}, ${pct(d)}%</td></tr>`).join('')}</tbody></table>
      <div class="row"><button type="button" id="back" class="quiet">לעמוד הסימולציות</button></div>
      <h2>${wrong.length ? `השאלות שטעית בהן: ${wrong.length}` : 'ענית נכון על הכול'}</h2><div id="wrong"></div>`;
    $('#wrong').replaceChildren(...wrong.map(q => {
      const a = answers[q.id] || empty(q), el = C.Quiz.card(q, order.indexOf(q.id) + 1, { plain: true }, () => .999999);
      C.Quiz.fill(el, q, a); C.Quiz.reveal(el, q, a);
      el.querySelector('.res').innerHTML = (a.every(x => x == null) ? 'לא ענית. ' : '') + (q.why ? C.Quiz.fmt(q.why) : ''); return el;
    }));
    $('#back').onclick = home; show('done');
  }
  db.run ? run() : home();
})(globalThis);
