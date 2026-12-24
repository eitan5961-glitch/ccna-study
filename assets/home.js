{
  const C = globalThis.CCNA, S = C.Store, $ = s => document.querySelector(s), esc = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
  let store = null; try { store = localStorage; } catch {}
  const LAST = new Date(2027, 1, 2), size = {};
  const state = c => { const s = S.load(store), a = Object.keys(s.answers).filter(k => k.replace(/-\d+$/, '') === c.id); return { on: S.isLearned(s, c.id), ...S.score(s, a), bad: S.mistakes(s, a).length }; };
  const of = d => C.CHAPTERS.filter(c => c.domain === d);

  $('#rack').innerHTML = C.DOMAINS.map((d, i) => `<div class="sw"><h2>${d.title} <span>${d.weight}% מהבחינה</span></h2><div class="ports">${of(i).map(c => { const t = `פרק ${c.n}: ${esc(c.title)}`; return c.ready ? `<a class="port" data-c="${c.id}" href="ch/${c.id}.html" title="${t}" aria-label="${t}"><i></i>${c.n}</a>` : `<span class="port" data-c="${c.id}" title="${t} (עוד לא נכתב)"><i></i>${c.n}</span>`; }).join('')}</div></div>`).join('');
  $('#list').innerHTML = C.DOMAINS.map((d, i) => `<section class="dom"><h2>${d.title} <small data-d="${i}"></small></h2><ul class="todo">${of(i).map(c => `<li data-li="${c.id}"><label class="tick"><input type="checkbox" id="t-${c.id}" aria-label="למדתי: ${esc(c.title)}"></label><span class="n">${c.n}</span><span class="t">${c.ready ? `<a href="ch/${c.id}.html">${esc(c.title)}</a>` : esc(c.title)}</span><span class="s"></span></li>`).join('')}</ul></section>`).join('');

  const draw = () => {
    let total = 0;
    C.DOMAINS.forEach((_, d) => { const list = of(d), n = list.filter(c => state(c).on).length; total += n; $(`[data-d="${d}"]`).textContent = `${n} מתוך ${list.length}`; });
    for (const c of C.CHAPTERS) {
      const s = state(c), li = $(`[data-li="${c.id}"]`);
      $(`#t-${c.id}`).checked = s.on; li.toggleAttribute('data-on', s.on);
      li.querySelector('.s').textContent = s.answered ? `${s.right} מתוך ${s.answered} נכונות` : c.ready ? '' : 'עוד לא נכתב';
      $(`.port[data-c="${c.id}"]`).dataset.led = s.bad ? 'warn' : s.on ? 'on' : 'off';
    }
    const days = Math.ceil((LAST - new Date().setHours(0, 0, 0, 0)) / 864e5);
    $('#sum').textContent = `למדת ${total} מתוך ${C.CHAPTERS.length} פרקים.` + (days > 0 ? ` נשארו ${days} ימים עד 2.2.2027, היום האחרון להיבחן על v1.1.` : days === 0 ? ' היום הוא היום האחרון להיבחן על v1.1.' : '');
    const next = C.CHAPTERS.find(c => c.ready && !state(c).on); $('#go').hidden = !next;
    if (next) { $('#go').href = `ch/${next.id}.html`; $('#go').textContent = `לפרק ${next.n}: ${next.title}`; }
  };
  $('#list').onchange = e => { const id = e.target.id.slice(2); $('#nosave').hidden = S.update(store, s => S.setLearned(s, id, e.target.checked)); draw(); };
  addEventListener('storage', draw); addEventListener('pageshow', draw); draw();

  const msg = t => { $('#msg').textContent = t; }, code = $('#code');
  $('#out').onclick = async () => { code.value = S.encode(S.load(store)); try { await navigator.clipboard.writeText(code.value); msg('הקוד הועתק. שלח אותו לעצמך, הדבק כאן במכשיר השני ולחץ "טעינת הקוד".'); } catch { code.select(); msg('הקוד מסומן בתיבה. העתק אותו ידנית.'); } };
  $('#in').onclick = () => {
    let got; try { got = S.decode(code.value); } catch { msg('הקוד לא תקין או שנחתך בדרך. העתק אותו שוב במלואו. ההתקדמות כאן לא השתנתה.'); return; }
    const ok = S.update(store, s => Object.assign(s, S.merge(s, got))); $('#nosave').hidden = ok; draw(); if (ok) msg('ההתקדמות מוזגה. כשפרק סומן בשני המכשירים, נשמר הסימון החדש יותר.');
  };
}
