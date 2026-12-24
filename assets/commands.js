{
  const box = document.querySelector('#q'), secs = [...document.querySelectorAll('.cmds section')].map(s => ({ s, h: s.querySelector('h2').textContent.toLowerCase(), rows: [...s.querySelectorAll('tbody tr')].map(r => [r, r.textContent.toLowerCase()]) }));
  box.oninput = () => {
    const w = box.value.toLowerCase().split(/\s+/).filter(Boolean); let n = 0;
    for (const { s, h, rows } of secs) {
      let k = 0; for (const [r, t] of rows) { r.hidden = !w.every(x => t.includes(x) || h.includes(x)); k += !r.hidden; }
      s.hidden = !k; n += k;
    }
    document.querySelector('#none').textContent = !w.length ? '' : n ? `${n === 1 ? 'פקודה אחת' : n + ' פקודות'}` : 'אין פקודה כזו ברשימה. נסה מילה אחת, למשל ospf או trunk.';
  };
}
