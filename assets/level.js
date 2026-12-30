// Placement test: one question per chapter, with an extra "not learned yet" answer. Logic on CCNA.Level (tested in node).
(function (g) {
  const C = g.CCNA, KEY = 'ccna:level', NEW = -1;
  // answers: {question id: chosen option index, or -1 for "not learned yet"} -> chapters by status
  function result(qs, answers) {
    const r = { known: [], wrong: [], fresh: [] };
    for (const q of qs) { const a = answers[q.id]; r[a == null || a === NEW ? 'fresh' : q.options[a].ok ? 'known' : 'wrong'].push(q); }
    return r;
  }
  const untested = (chapters, qs) => chapters.filter(c => !qs.some(q => q.c === c.id));
  C.Level = { NEW, result, untested };
  if (typeof document === 'undefined') return;

  const $ = s => document.querySelector(s), QS = C.EXAM.level, E = C.Quiz.esc, views = ['start', 'run', 'done'];
  const chap = id => C.CHAPTERS.find(c => c.id === id);
  let store = null; try { store = localStorage; } catch {}
  let db = { run: null, last: null }, card = null;
  const good = r => r && r.answers && typeof r.answers === 'object' && Object.entries(r.answers).every(([id, a]) => { const q = QS.find(x => x.id === id); return q && (a === NEW || q.options[a]); });
  try { const x = JSON.parse(store.getItem(KEY)) || {}; if (good(x.run)) db.run = x.run; if (good(x.last)) db.last = x.last; } catch {}
  const save = () => { let ok = true; try { store.setItem(KEY, JSON.stringify(db)); } catch { ok = false; } $('#nosave').hidden = ok; };
  const show = v => { views.forEach(x => ($('#' + x).hidden = x !== v)); $('#top').hidden = v !== 'start'; scrollTo(0, 0); };
  const at = () => QS.findIndex(q => !(q.id in db.run.answers));

  function home() {
    const n = db.run ? at() : 0;
    $('#start').innerHTML = `<h2>איך עונים</h2><ul>
      <li>בכל שאלה יש גם תשובה "עוד לא למדתי את הנושא הזה". אם היית רק מנחש, בחר בה, כדי שהנושא ייכנס לרשימה.</li>
      <li>אין הגבלת זמן. אפשר לסגור את הדף ולהמשיך אחר כך מאותה שאלה.</li>
      <li>התשובות וההסברים מופיעים בסוף, עם רשימת הנושאים שצריך ללמוד.</li></ul>
      <div class="row"><button type="button" id="go">${n ? `המשך משאלה ${n + 1}` : 'התחלת המבחן'}</button>${n ? '<button type="button" id="new" class="quiet">התחלה מחדש</button>' : ''}${db.last ? '<button type="button" id="old" class="quiet">הרשימה מהמבחן האחרון</button>' : ''}</div>`;
    show('start');
  }
  $('#start').onclick = e => {
    const id = e.target.id;
    if (id === 'old') return results();
    if (id === 'new' || (id === 'go' && !db.run)) db.run = { answers: {} };
    if (id === 'new' || id === 'go') { save(); show('run'); question(); }
  };
  function question() {
    const i = at(), q = QS[i];
    card = C.Quiz.card(q, i + 1, { plain: true, of: QS.length }, Math.random); card.tabIndex = -1;
    const l = document.createElement('label'); l.className = 'opt fresh'; l.dir = 'rtl'; l.lang = 'he';
    l.innerHTML = `<input type="radio" name="${q.id}" value="${NEW}"><span class="t">עוד לא למדתי את הנושא הזה</span>`;
    card.querySelector('.act').before(l);
    $('#slot').replaceChildren(card); $('#hint').textContent = '';
    $('#prog').max = QS.length; $('#prog').value = i;
    $('#next').textContent = i + 1 < QS.length ? 'לשאלה הבאה' : 'לתוצאות';
    scrollTo(0, 0); if (i) card.focus({ preventScroll: true });
  }
  $('#next').onclick = () => {
    const on = card.querySelector('input:checked');
    if (!on) { $('#hint').textContent = 'צריך לבחור תשובה. אם הנושא לא מוכר, בחר "עוד לא למדתי".'; return; }
    db.run.answers[QS[at()].id] = +on.value;
    if (at() < 0) { db.last = { answers: db.run.answers, at: Date.now() }; db.run = null; save(); return results(); }
    save(); question();
  };
  $('#pause').onclick = home;

  const row = c => `<li><span class="n">${c.n}</span><a href="ch/${c.id}.html">${E(c.title)}</a></li>`;
  const list = (title, note, cs) => cs.length ? `<h2>${title}: ${cs.length}</h2>${note ? `<p>${note}</p>` : ''}<ul class="gaps">${cs.map(row).join('')}</ul>` : '';
  function results() {
    const { answers, at: when } = db.last, r = result(QS, answers), of = k => r[k].map(q => chap(q.c)), miss = QS.filter(q => !r.known.includes(q));
    $('#done').innerHTML = `<h1>ענית נכון על ${r.known.length} מתוך ${QS.length}</h1><p>מבחן מ-${new Date(when).toLocaleDateString('he-IL')}. הרשימה נשמרת בדפדפן הזה.</p>
      ${miss.length ? '' : '<p>לא נמצאו נושאים חסרים בין הנושאים שנבדקו.</p>'}
      ${list('עוד לא למדת', '', of('fresh'))}${list('טעית, כדאי לחזור', '', of('wrong'))}
      <details class="sol"><summary>ענית נכון: ${r.known.length}</summary><p>שאלה אחת לפרק נותנת כיוון, ולא מוכיחה שהפרק כולו ידוע.</p><ul class="gaps">${of('known').map(row).join('')}</ul></details>
      <details class="sol"><summary>פרקים שהמבחן לא בודק: ${untested(C.CHAPTERS, QS).length}</summary><ul class="gaps">${untested(C.CHAPTERS, QS).map(row).join('')}</ul></details>
      <div class="row"><button type="button" id="back" class="quiet">לתחילת מבחן הרמה</button></div>
      ${miss.length ? `<details class="sol"><summary>השאלות וההסברים: ${miss.length}</summary><div id="wrong"></div></details>` : ''}`;
    if (miss.length) $('#wrong').replaceChildren(...miss.map(q => {
      const a = answers[q.id] === NEW ? [] : [answers[q.id]], el = C.Quiz.card(q, QS.indexOf(q) + 1, { plain: true }, () => .999999);
      C.Quiz.fill(el, q, a); C.Quiz.reveal(el, q, a);
      el.querySelector('.res').textContent = a.length ? '' : 'סימנת שעוד לא למדת את הנושא.'; return el;
    }));
    $('#back').onclick = home; show('done');
  }
  home();
})(globalThis);
