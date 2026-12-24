{
  const C = globalThis.CCNA, S = C.Store, box = document.querySelector('#list');
  let store = null; try { store = localStorage; } catch {}
  const add = src => new Promise(r => { const s = document.createElement('script'); s.src = src; s.onload = s.onerror = r; document.head.append(s); });
  const wrong = Object.entries(S.load(store).answers).filter(([, v]) => !v[0]).map(([k]) => k);
  const chs = C.CHAPTERS.filter(c => c.ready && wrong.some(k => k.replace(/-\d+$/, '') === c.id));
  Promise.all(chs.map(c => add(`data/q/${c.id}.js`))).then(() => {
    let left = 0; const head = () => { document.querySelector('#sum').textContent = left ? `${left === 1 ? 'שאלה אחת' : left + ' שאלות'} עם תשובה אחרונה שגויה. שאלה שתענה עליה נכון תצא מהרשימה.` : 'אין כרגע שאלות לחזרה. שאלה שתטעה בה באחד הפרקים תופיע כאן.'; };
    for (const c of chs) {
      const qs = (C.Q[c.id] || []).filter(q => wrong.includes(q.id)); if (!qs.length) continue; left += qs.length;
      const s = document.createElement('section'); s.innerHTML = `<h2>${C.Quiz.esc(c.title)}</h2><p><a href="ch/${c.id}.html">לקריאת הפרק</a></p><div></div>`; box.append(s);
      C.Quiz.mount(s.lastElementChild, qs, { onAnswer(q, ok) { document.querySelector('#nosave').hidden = S.update(store, x => S.setAnswer(x, q.id, ok)); if (ok) { left--; head(); } } });
    }
    head();
  });
}
