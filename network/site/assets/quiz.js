// 確認問題の答え合わせ（図解 LinuC の qa.js から、章の中の枠の部分だけを移したもの）
// 問題は build.mjs が assets/qbank.js（window.QBANK）にまとめる。1 問 = { id, type: 'single'|'multi'|'fill', choices, ans, fill, why }
// 記録は localStorage の zn-ans：{ 問題の ID: [{ t: 時刻, ok: 真偽 }] }
(() => {
  const PREFIX = 'zn-';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const store = {
    get(k, d) { try { const v = localStorage.getItem(PREFIX + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(PREFIX + k, JSON.stringify(v)); } catch (e) {} },
  };
  const byId = Object.fromEntries((window.QBANK || []).map((q) => [q.id, q]));
  const ans = store.get('ans', {});
  const record = (id, ok) => { (ans[id] = ans[id] || []).push({ t: Date.now(), ok }); if (ans[id].length > 20) ans[id] = ans[id].slice(-20); store.set('ans', ans); };
  const last = (id) => { const a = ans[id]; return a && a.length ? a[a.length - 1] : null; };

  // 入力は全角の数字・空白・単位（バイト、B、byte）を許す
  const normFill = (s) => String(s)
    .replace(/[０-９Ａ-Ｚａ-ｚ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0))
    .trim().replace(/\s+/g, '').replace(/(バイト|bytes?|B)$/i, '').replace(/,/g, '').toLowerCase();
  function judge(q, picked) {
    if (q.type === 'fill') { const v = normFill(picked); return q.fill.some((a) => normFill(a) === v); }
    return picked.slice().sort().join(',') === q.ans.slice().sort().join(',');
  }
  const pickedOf = (box, q) => (q.type === 'fill' ? ($('input.lq-in', box) || {}).value || '' : $$('input.lq-c', box).filter((x) => x.checked).map((x) => Number(x.value)));

  function showResult(box, q, ok, picked) {
    const res = $('.lq-res', box);
    res.hidden = false;
    box.dataset.result = ok ? 'ok' : 'ng';
    const right = q.type === 'fill' ? `正解：<code>${esc(q.fill[0])}</code>` : `正解：${q.ans.map((k) => 'ABCDEFGH'[k]).join('、')}`;
    res.innerHTML = `<div class="lq-v is-${ok ? 'ok' : 'ng'}"><span class="lq-vk">${ok ? '正解' : '不正解'}</span><span>${right}</span></div><div class="lq-why">${q.why}</div>`;
    $$('input', box).forEach((x) => { x.disabled = true; });
    if (q.type !== 'fill') $$('.lq-ch', box).forEach((l, k) => { l.classList.toggle('is-ans', q.ans.includes(k)); l.classList.toggle('is-miss', picked.includes(k) && !q.ans.includes(k)); });
    const st = $('.lq-st', box);
    if (st) { st.textContent = ok ? '正解' : '不正解'; st.className = 'lq-st ' + (ok ? 'was-ok' : 'was-ng'); }
  }
  function bind(box) {
    const q = byId[box.dataset.qid];
    if (!q) return;
    const go = $('.lq-go', box);
    const answer = () => {
      const picked = pickedOf(box, q);
      if (q.type === 'fill' ? !String(picked).trim() : !picked.length) {
        const st = $('.lq-st', box);
        if (st) { st.textContent = q.type === 'fill' ? '答えを入力してください' : '選択肢を選んでください'; st.className = 'lq-st'; }
        return;
      }
      const ok = judge(q, picked);
      record(q.id, ok);
      showResult(box, q, ok, picked);
      go.textContent = 'もう一度解く';
      go.onclick = () => reset(box);
    };
    go.onclick = answer;
    const inp = $('.lq-in', box);
    if (inp) inp.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !inp.disabled) { e.preventDefault(); answer(); } });
  }
  function reset(box) {
    $$('input', box).forEach((x) => { x.disabled = false; if (x.type === 'text') x.value = ''; else x.checked = false; });
    $$('.lq-ch', box).forEach((l) => l.classList.remove('is-ans', 'is-miss'));
    $('.lq-res', box).hidden = true;
    delete box.dataset.result;
    $('.lq-go', box).textContent = '答え合わせ';
    paintSeen(box);
    bind(box);
  }
  function paintSeen(box) {
    const l = last(box.dataset.qid);
    const st = $('.lq-st', box);
    if (!st) return;
    st.textContent = l ? (l.ok ? '前回：正解' : '前回：不正解') : '';
    st.className = 'lq-st' + (l ? (l.ok ? ' was-ok' : ' was-ng') : '');
  }
  $$('.lq[data-qid]').forEach((b) => { paintSeen(b); bind(b); });
  window.ZNQ = { judge, normFill, byId };
})();
