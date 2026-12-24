// Bấm một bài ở trang chính của môn: màu của môn loang từ chỗ bấm phủ kín màn hình, rồi trang bài mở ra cũng từ chỗ đó. Cùng ý với trang ngoài.
// Tệp này chạy ngay trong <head> (không defer) để trang bài không kịp chớp trắng trước khi loang. Chỗ bấm được gửi sang trang bài qua window.name, đọc xong trả lại như cũ.
(() => {
  const D = document, R = D.documentElement, S = D.currentScript.dataset.mon, MAU = { toan: ['#f3d6a4', '#6fa3cc', '#23527a'], ly: ['#f0cf98', '#5f9fd4', '#1c4166'], hoa: ['#f6dda6', '#d79a3b', '#10243f'], sinh: ['#f2d79c', '#6dbb95', '#0f5f53'] }[S];
  const PHU = 170, MO = 220, DI = 150, EASE = 'cubic-bezier(.3,.5,.3,1)', xa = (x, y) => Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 2, vong = (r, x, y) => `circle(${r}px at ${x}px ${y}px)`;
  const LE = /^loang\|-?\d+\|-?\d+\|\d+\|/; // Hoá tự cất tiến độ trong window.name khi máy không cho lưu, nên chỉ ghép thêm phía trước và luôn gỡ ra
  let dia = []; const don = () => { dia.forEach(d => d.remove()); dia = []; if (LE.test(window.name)) window.name = window.name.replace(LE, '') };
  const mo = (x, y, xong) => { const a = D.body.animate([{ clipPath: vong(0, x, y) }, { clipPath: vong(xa(x, y), x, y) }], { duration: MO, easing: EASE }); a.onfinish = a.oncancel = xong };

  // trang bài: nhận chỗ bấm
  const m = /^loang\|(-?\d+)\|(-?\d+)\|(\d+)\|([^]*)$/.exec(window.name);
  if (m) {
    window.name = m[4]; const [x, y, t] = [+m[1], +m[2], +m[3]];
    if (Date.now() - t < 5000) {
      const s = D.createElement('style'), thoi = () => s.remove(); s.textContent = `html{background:${MAU[2]}!important}body{min-height:100vh}html:not(.l-mo) body{clip-path:circle(0)}`; D.head.append(s);
      D.addEventListener('DOMContentLoaded', () => requestAnimationFrame(() => { R.classList.add('l-mo'); mo(x, y, () => { thoi(); R.classList.remove('l-mo') }) })); setTimeout(() => R.classList.contains('l-mo') || thoi(), 4000);
    }
  }

  // trang chính: bấm bài
  // chạm vào ảnh của thẻ cũng là chọn bài đó
  const bai = e => { const a = e.target.closest?.('.plate-media')?.closest('.specimen-plate')?.querySelector('.btn-open-plate') || e.target.closest?.('a[href]'); return a && !a.target && /^(\.\/)?[\w-]+\.html$|^#de-\d+$/.test(a.getAttribute('href')) && !/index\.html$/.test(a.getAttribute('href')) && a.matches('.btn-open-plate,.ledger-lesson-row,.btn-equations-open,.plate,.actions a,.t-mau') ? a : null };
  const san = new Set, taiTruoc = e => { const a = bai(e); if (!a || a.hash || san.has(a.href)) return; san.add(a.href); D.head.append(Object.assign(D.createElement('link'), { rel: 'prefetch', href: a.href })) };
  addEventListener('pointerover', taiTruoc, { passive: true }); addEventListener('pointerdown', taiTruoc, { passive: true });
  // tải sẵn phần dùng chung của trang bài lúc rảnh, để bấm vào là mở được ngay
  addEventListener('load', () => setTimeout(() => { if (!D.querySelector('.specimen-plate') || navigator.connection?.saveData) return; for (const u of ['stage.js', ...(S === 'ly' ? ['vendor/katex/katex.min.css', 'vendor/katex/katex.min.js', 'vendor/katex/auto-render.min.js'] : [])]) D.head.append(Object.assign(D.createElement('link'), { rel: 'prefetch', href: './' + u })) }, 500));
  addEventListener('click', e => {
    const a = bai(e); if (!a || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || R.dataset.them !== '1') return;
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) { if (!a.contains(e.target)) location.href = a.href; return }
    e.preventDefault(); if (dia.length) return; const b = a.getBoundingClientRect(), phim = !e.detail, x = Math.round(phim ? b.left + b.width / 2 : e.clientX), y = Math.round(phim ? b.top + b.height / 2 : e.clientY), r = xa(x, y);
    let chay; MAU.forEach((c, i) => { const d = D.createElement('div'); d.className = 't-phu'; d.style.cssText = `position:fixed;inset:0;z-index:2147483000;background:${c}`; R.append(d); dia.push(d); chay = d.animate([{ clipPath: vong(0, x, y) }, { clipPath: vong(r, x, y) }], { duration: PHU, delay: [0, 10, 24][i], easing: EASE, fill: 'both' }) });
    if (a.hash) return void setTimeout(() => { location.hash = a.hash; const cu = R.style.background; R.style.background = MAU[2]; requestAnimationFrame(() => requestAnimationFrame(() => { don(); mo(x, y, () => { R.style.background = cu }) })) }, PHU + 24);
    chay.ready.then(() => new Promise(k => setTimeout(k, DI))).then(() => { window.name = `loang|${x}|${y}|${Date.now()}|${window.name}`; location.href = a.href }); // tính từ lúc màu thật sự bắt đầu chạy, máy chậm vẫn thấy màu loang
    setTimeout(don, 6000); // mạng chậm hay mất mạng: trả lại trang chính
  });
  addEventListener('pageshow', e => e.persisted && don());
})();
