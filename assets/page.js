// Everything around the written chapter: contents, videos, questions, "learned" tick.
{
  const C = globalThis.CCNA, S = C.Store, $ = s => document.querySelector(s), esc = C.Quiz.esc;
  const ch = C.CHAPTERS.find(c => c.id === document.body.dataset.ch), dom = C.DOMAINS[ch.domain], qs = C.Q[ch.id];
  let store = null; try { store = localStorage; } catch {}
  const local = location.protocol === 'file:';

  $('#meta').textContent = `פרק ${ch.n} מתוך ${C.CHAPTERS.length}, ${dom.title}. ` + (/^\d/.test(ch.topics[0]) ? `סעיף ${ch.topics.join(', ')} ברשימה הרשמית של Cisco.` : 'ידע בסיס או הרחבה, לא סעיף רשמי בפני עצמו.');

  // videos: the player loads only after a click, and always has a plain YouTube link
  const vid = v => `<div><button type="button" class="vid" data-v="${v.id}" data-start="${v.start || 0}" aria-label="הפעלת הסרטון ${esc(v.day)}"><img loading="lazy" alt="" src="https://i.ytimg.com/vi/${v.id}/hqdefault.jpg"><span></span></button><p><bdi dir="ltr">${esc(v.day)}</bdi>${v.day.includes('Lab') ? ', מעבדה' : ''}${v.len ? `, ${v.len} דקות` : ''}. <a target="_blank" rel="noopener" href="https://www.youtube.com/watch?v=${v.id}${v.start ? `&t=${v.start}s` : ''}">פתיחה ב-YouTube</a></p></div>`;
  $('#video').innerHTML = !ch.videos.length ? '' : `<h2>הסרטון של Jeremy</h2><p>תוספת להסבר שקראת, באנגלית, מהקורס <bdi>Jeremy's IT Lab</bdi>.</p><div class="vids">${ch.videos.map(vid).join('')}</div>`;
  $('#video').onclick = e => {
    const b = e.target.closest('button.vid'); if (!b) return;
    if (local) { window.open('https://www.youtube.com/watch?v=' + b.dataset.v, '_blank', 'noopener'); return; }
    const f = document.createElement('iframe'); f.className = 'vid'; f.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture'; f.allowFullscreen = true; f.referrerPolicy = 'strict-origin-when-cross-origin';
    f.title = b.getAttribute('aria-label'); f.src = `https://www.youtube-nocookie.com/embed/${b.dataset.v}?autoplay=1&start=${b.dataset.start}`; b.replaceWith(f); f.focus();
  };

  // questions
  const ids = qs.map(q => q.id), saved = ok => { $('#nosave').hidden = ok; };
  $('#quiz').innerHTML = `<h2>שאלות</h2><p>${qs.length} שאלות באנגלית, כמו בבחינה. אחרי כל בדיקה מופיע הסבר בעברית לכל תשובה.</p><p id="last"></p><div id="qs"></div><div class="row"><p id="sum" class="lead" role="status"></p><button type="button" id="again">לענות שוב על כולן</button></div>`;
  const last = () => { const r = S.score(S.load(store), ids); $('#last').hidden = !r.answered; $('#last').textContent = `בפעם האחרונה: ${r.right} נכונות מתוך ${r.answered} שענית.`; };
  let now = {};
  const sum = () => { const n = Object.keys(now).length, r = Object.values(now).filter(Boolean).length; $('#sum').textContent = n < qs.length ? `ענית על ${n} מתוך ${qs.length}.` : `סיימת: ${r} נכונות מתוך ${qs.length}.` + (r / qs.length >= .85 ? ' אפשר לסמן את הפרק.' : ' כדאי לחזור להסברים של השאלות שטעית בהן.'); $('#again').hidden = !n; };
  const start = () => { now = {}; last(); sum(); C.Quiz.mount($('#qs'), qs, { onAnswer(q, ok) { now[q.id] = ok; saved(S.update(store, s => S.setAnswer(s, q.id, ok))); sum(); } }); };
  $('#again').onclick = () => { start(); $('#quiz').scrollIntoView(); };
  start();

  // learned tick and next chapter
  const next = C.CHAPTERS.find(c => c.ready && c.n > ch.n);
  $('#done').innerHTML = `<div class="learn"><label><input type="checkbox" id="learned">למדתי את הפרק</label><p>הסימון מדליק את הפורט של הפרק בעמוד הבית. <a href="../index.html">לרשימת הפרקים</a>${next ? ` או <a href="${next.id}.html">לפרק ${next.n}: ${esc(next.title)}</a>` : ''}</p></div>`;
  const box = $('#learned'), sync = () => { box.checked = S.isLearned(S.load(store), ch.id); };
  box.onchange = () => saved(S.update(store, s => S.setLearned(s, ch.id, box.checked)));
  sync(); addEventListener('storage', sync); addEventListener('pageshow', sync);

  // contents
  const heads = [...document.querySelectorAll('.col h2')].map((h, i) => { h.id = h.id || h.parentElement.id && h.parentElement.tagName === 'SECTION' && h.parentElement.id + '-h' || 's' + i; return h; });
  $('#toc').innerHTML = `<details open><summary>בפרק הזה</summary><nav aria-label="בפרק הזה"><ul>${heads.map(h => `<li><a href="#${h.id}">${esc(h.textContent)}</a></li>`).join('')}</ul></nav></details>`;
  if (matchMedia('(max-width:900px)').matches) $('#toc details').open = false;
  const links = [...document.querySelectorAll('#toc a')];
  const spy = () => { let k = 0; heads.forEach((h, i) => { if (h.getBoundingClientRect().top < 140) k = i; }); links.forEach((a, i) => i === k ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); };
  addEventListener('scroll', spy, { passive: true }); spy();

  document.querySelectorAll('pre.copy').forEach(p => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'copybtn'; b.textContent = 'העתקת הפקודות';
    b.onclick = async () => { try { await navigator.clipboard.writeText(p.textContent); b.textContent = 'הועתק'; } catch { getSelection().selectAllChildren(p); b.textContent = 'סומן, אפשר להעתיק'; } setTimeout(() => (b.textContent = 'העתקת הפקודות'), 2000); };
    p.before(b);
  });
  document.querySelectorAll('article table').forEach(t => { const th = [...t.querySelectorAll('th')].map(x => x.textContent); t.querySelectorAll('tbody td').forEach(td => (td.dataset.l = th[td.cellIndex] || '')); });
  // short commands stay on one line instead of breaking at a hyphen
  document.querySelectorAll('article code').forEach(c => c.textContent.length <= 24 && c.classList.add('k'));
  if (C.Acl) document.querySelectorAll('[data-acl]').forEach(C.Acl.mount);
}
