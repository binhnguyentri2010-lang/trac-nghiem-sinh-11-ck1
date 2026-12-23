// Rê chuột (chỉ máy có chuột): thẻ nghiêng theo con trỏ như cầm trên tay, ảnh bên trong trượt ngược chiều nên thấy có chiều sâu, một tia sáng chạy trên viền ngay chỗ con trỏ. Đáp án chỉ có tia sáng, không nghiêng.
(() => {
  if (!matchMedia('(hover:hover) and (pointer:fine)').matches || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const R = document.documentElement, THE = '.specimen-plate,.plate,.equations-promo,.grid button', DAP = '.mcq-opt-btn,.mcq-option,.mcq-opt,.opt', song = new Set(); let rq = 0, nay = null, luc = 0;
  const ve = n => {
    const buoc = 1 - Math.pow(.85, (luc ? Math.min(60, n - luc) : 16.7) / 16.7); luc = n; rq = 0; for (const h of song) {
      let xa = 0; for (const k of ['x', 'y', 'n']) { const d = h.dich[k] - h[k]; h[k] += d * buoc; xa += Math.abs(d); h.e.style.setProperty('--r' + k, h[k].toFixed(4)) }
      if (xa < .004 && !h.dich.n || !h.e.isConnected) { song.delete(h); h.e.classList.remove('t-re'); h.v.remove(); for (const k of 'xynw') h.e.style.removeProperty('--r' + k) } else if (xa > .004) rq ||= requestAnimationFrame(ve);
    }
  };
  const chay = () => { if (!rq) { luc = 0; rq = requestAnimationFrame(ve) } };
  const vao = e => {
    let h = [...song].find(h => h.e === e); if (!h) { const v = document.createElement('span'); v.className = 't-tia'; v.setAttribute('aria-hidden', 'true'); h = { e, v, x: 0, y: 0, n: 0, dich: {} }; e.append(v); e.classList.add('t-re'); e.style.setProperty('--rw', Math.min(1, 380 / e.offsetWidth).toFixed(3)); song.add(h) }
    return h;
  };
  const roi = () => { if (nay) { nay.dich = { x: 0, y: 0, n: 0 }; nay = null; chay() } };
  addEventListener('pointermove', ev => {
    if (ev.pointerType === 'touch') return; const e = R.dataset.them === '1' && ev.target.closest?.(THE + ',' + DAP); if (!e || e.disabled) return roi();
    if (nay?.e !== e) { roi(); nay = vao(e) } const r = e.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top;
    e.style.setProperty('--mx', x.toFixed(1) + 'px'); e.style.setProperty('--my', y.toFixed(1) + 'px'); nay.dich = { x: Math.max(-1, Math.min(1, x / r.width * 2 - 1)), y: Math.max(-1, Math.min(1, y / r.height * 2 - 1)), n: 1 }; chay();
  }, { passive: true });
  document.addEventListener('pointerleave', roi); addEventListener('blur', roi);
})();
