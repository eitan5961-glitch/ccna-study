// Progress: which chapters are learned and how each question was last answered.
// Every entry is [0|1, time], so merging two devices keeps the newest value.
(function (g) {
  const C = (g.CCNA = g.CCNA || {});
  const KEY = 'ccna:v1', TAG = 'CCNA1.';
  const goodId = k => /^[a-z0-9-]+$/.test(k);
  const goodVal = v => Array.isArray(v) && (v[0] === 0 || v[0] === 1) && Number.isFinite(v[1]);
  const pick = o => Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).filter(([k, v]) => goodId(k) && goodVal(v)));
  const clean = r => ({ v: 1, learned: pick(r && r.learned), answers: pick(r && r.answers) });

  function load(storage) {
    try { return clean(JSON.parse(storage.getItem(KEY))); } catch { return clean(); }
  }
  function save(storage, s) {
    try { storage.setItem(KEY, JSON.stringify(s)); return true; } catch { return false; }
  }
  // Read, change, write in one go: another tab may have saved since this page loaded.
  function update(storage, fn) { const s = load(storage); fn(s); return save(storage, s); }

  const setLearned = (s, id, on, now = Date.now()) => { s.learned[id] = [on ? 1 : 0, now]; };
  const setAnswer = (s, qid, ok, now = Date.now()) => { s.answers[qid] = [ok ? 1 : 0, now]; };
  const isLearned = (s, id) => !!(s.learned[id] && s.learned[id][0]);
  const mistakes = (s, qids) => qids.filter(q => s.answers[q] && !s.answers[q][0]);
  const score = (s, qids) => ({
    right: qids.filter(q => s.answers[q] && s.answers[q][0]).length,
    answered: qids.filter(q => s.answers[q]).length, total: qids.length,
  });

  function merge(a, b) {
    const m = clean();
    for (const part of ['learned', 'answers'])
      for (const src of [a, b])
        for (const [k, v] of Object.entries(src[part])) if (!m[part][k] || v[1] > m[part][k][1]) m[part][k] = v;
    return m;
  }
  const encode = s => TAG + btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(s) + '~')));
  function decode(code) {
    const t = String(code).replace(/\s+/g, '');
    if (!t.startsWith(TAG)) throw new Error('not a transfer code');
    const json = new TextDecoder().decode(Uint8Array.from(atob(t.slice(TAG.length)), c => c.charCodeAt(0)));
    if (!json.endsWith('~')) throw new Error('code was cut');
    const raw = JSON.parse(json.slice(0, -1));
    if (!raw || raw.v !== 1) throw new Error('unknown version');
    return clean(raw);
  }
  C.Store = { KEY, load, save, update, setLearned, setAnswer, isLearned, mistakes, score, merge, encode, decode };
})(globalThis);
