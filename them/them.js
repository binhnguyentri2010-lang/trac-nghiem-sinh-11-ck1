// Lớp "thêm": gắn sau trang gốc, không sửa mã gốc. Tắt lớp này là trở lại đúng bản gốc.
(() => {
  const D = document, R = D.documentElement, MON = D.currentScript.dataset.mon;
  const $ = (s, r = D) => r.querySelector(s), $$ = (s, r = D) => [...r.querySelectorAll(s)];
  const nhe = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const on = () => R.dataset.them === '1';
  const EASE = 'cubic-bezier(.22,1,.36,1)';
  R.dataset.mon = MON;

  /* ---- Mỗi trang gốc đặt tên lớp khác nhau, bảng này nối chúng lại ---- */
  const id = D.body.dataset.lessonId, W = window;
  const loi = { ly: () => W.WAVE_CORE, hoa: () => W.CHEMICA_CORE, sinh: () => W.BIO_CORE }[MON]?.();
  const bai = id && loi ? (MON === 'sinh' ? loi.getDeck(id) : loi.getLesson(id)) : null;
  const A = {
    ly: { the: '.question-card', chon: '.mcq-opt-btn', o: '.mcq-opt-key', loi: '.verdict-banner,.solution-card', y: '.tf-row', nut: '.tf-toggle-btn.is-picked', vach: '.wave-progress-strip', diem: '.results-big-score', sauDiem: '.results-score-row', so: '#stage-counter' },
    hoa: { the: '.specimen-card', chon: '.mcq-option', o: '.mcq-key-badge', loi: '.feedback-banner', y: '.tf-statement-card,.tf-card', nut: '.tf-choice-btn.is-selected', vach: '.progress-vein-track', diem: '.metric-val', sauDiem: '.results-summary-line', so: '#stage-counter' },
    sinh: { the: '.question-card', chon: '.mcq-opt', o: '.mcq-key', loi: '.q-feedback', y: '.tf-row', nut: '.tf-btn.is-selected', vach: '.bio-progress-strip', diem: '.res-score-big', sauDiem: '.res-summary-line', so: '#stage-counter' },
    toan: { the: '.runner article', chon: '.opt', o: '.letter', loi: '.feedback', y: '.sub', nut: '.pair .picked', vach: '.top .rule', diem: '.score', so: '.counter' }
  }[MON];
  const DUNG = '.is-correct,.right', SAI = '.is-wrong,.wrong', CHON = '.is-selected,.picked:not(.right,.wrong)';
  const maCau = q => q.uid || q.id;

  // Trạng thái từng câu: d đúng, s sai, c đã chọn, '' chưa làm. Đọc từ chỗ trang gốc đã lưu.
  function trangThai() {
    if (MON === 'toan') return W.TOAN_XEM?.();
    if (!bai) return null;
    const st = loi.loadLessonState(bai), vong = st.drill && (st.drill.queue || st.drill.uids);
    let qs = bai.questions;
    if (vong?.length) { const m = Object.fromEntries(qs.map(q => [maCau(q), q])); qs = vong.map(u => m[u]).filter(Boolean) }
    else if (st.scope === 'basic' || st.scope === 'deep') qs = qs.filter(q => (q.source_group || '').startsWith('Chủ đề') === (st.scope === 'deep'));
    const ans = vong && st.drill.answers || st.answers, chk = vong && st.drill.checked || st.checked, nop = st.submitted && !vong;
    return { qs, o: qs.map(q => { const u = maCau(q), e = loi.evaluateQuestion(q, ans[u]), lam = e.answered ?? e.touched; return nop || chk[u] ? (e.isCorrect || e.status === 'correct' ? 'd' : lam ? 's' : 'b') : lam ? 'c' : '' }) };
  }
  const viTri = () => { const m = /(\d+)\s*\/\s*(\d+)/.exec($(A.so)?.textContent || ''); return m ? [m[1] - 1, +m[2]] : null };

  /* ---- Vá đề, hình động theo đề ---- */
  const VA = W.VA_DE?.[MON] || {}, HL = W.HINH_LY, ST = '.q-stem,.question-stem';
  const khoi = (cls, html) => { const e = D.createElement('div'); e.className = cls; e.innerHTML = html; return e };
  function trangTri(c, uid, cham) {
    const v = VA[uid], st = $(ST, c);
    if (HL?.co(uid) && !$('.t-hinh,.t-cho', c)) { if (cham) { const h = HL.dung(uid), l = $('.solution-body', c); if (h.matches('.t-tung') && l) { l.before(h); const n = D.createElement('button'); n.type = 'button'; n.className = 't-chu'; n.textContent = 'Xem lời giải gốc'; n.onclick = e => { e.stopPropagation(); n.textContent = l.classList.toggle('t-an') ? 'Xem lời giải gốc' : 'Ẩn lời giải gốc' }; l.classList.add('t-an'); h.after(n) } else $(A.loi, c)?.after(h) } else ($('.mcq-options-list,.tf-list', c) || $$(A.y, c).at(-1))?.after(khoi('t-cho', 'Trả lời xong sẽ có hình động theo số của đề')) }
    if (v && st && !$('.t-ghi', c)) {
      if (v.cu || v.tim) { const w = D.createTreeWalker(st, 4); let n; while ((n = w.nextNode())) { const i = v.tim ? (v.tim.test(n.data) ? 0 : -1) : typeof v.cu === 'string' ? n.data.indexOf(v.cu) : v.cu.test(n.data) ? 0 : -1; if (i < 0 || n.parentNode.closest('.katex')) continue; const m = D.createElement('ins'); m.className = 't-moi'; m.textContent = v.moi; if (v.tim) n.before(m); else { const x = n.splitText(i); if (typeof v.cu === 'string') x.splitText(v.cu.length); const d = D.createElement('del'); d.className = 't-xoa'; x.replaceWith(d); d.append(x); d.after(' ', m) } break } }
      const y = $$(A.y, c); if (v.loai === 'thieu' || (cham && v.loai === 'ngo')) for (const k of v.y || '') y['abcd'.indexOf(k)]?.append(khoi('t-y', v.loai === 'ngo' ? 'Đáp án ý này đang ngờ' : 'Ý này thiếu dữ kiện'));
      if (v.ghi) st.after(khoi('t-ghi t-' + v.loai, (v.them || '') + `<b>${v.loai === 'va' ? 'Đã vá đề' : 'Đề thiếu dữ kiện'}</b> ${v.ghi}`));
      if (cham && v.sau) $$(A.loi, c)[0]?.after(khoi('t-ghi t-' + v.loai, `<b>${v.loai === 'va' ? 'Đối chiếu' : v.loai === 'ngo' ? 'Đáp án đang ngờ' : 'Tham khảo'}</b> ${v.sau}`));
    }
  }
  /* ---- 1. Vạch tiến độ thành bản đồ câu ---- */
  const MAU = { d: 'var(--t-dung)', s: 'var(--t-sai)', c: 'var(--t-chon)', b: 'var(--t-trong)', '': 'var(--t-trong)' };
  let luc = -1;
  function veVach(moi) {
    const v = $(A.vach), p = viTri(); if (!v) return; let b = $('.t-vach', v);
    const t = (p || $(A.diem)) && trangThai(); if (!t) { b?.remove(); return }
    if (!b) { v.insertAdjacentHTML('beforeend', '<span class="t-vach" aria-hidden="true"><i></i><u></u></span>'); b = v.lastElementChild }
    const n = t.o.length, w = 100 / n, ke = n > 60 ? 0 : 1.5;
    b.style.setProperty('--w', w + '%'); b.firstChild.style.background = 'linear-gradient(90deg,' + t.o.map((k, i) => MAU[k] + ' ' + i * w + '% calc(' + (i + 1) * w + '% - ' + ke + 'px)' + (ke ? ',#0000 calc(' + (i + 1) * w + '% - ' + ke + 'px) ' + (i + 1) * w + '%' : '')).join(',') + ')';
    const u = b.lastChild; u.hidden = !p; if (!p) { luc = -1; return } const tu = luc < 0 ? p[0] : luc; luc = p[0];
    u.style.left = p[0] * w + '%';
    if (nhe) return;
    if (tu !== p[0]) u.animate([{ left: tu * w + '%' }, { left: p[0] * w + '%' }], { duration: 420, easing: EASE });
    if (moi) u.animate([{ transform: 'scaleY(1)' }, { transform: 'scaleY(2.6)', offset: .35 }, { transform: 'scaleY(1)' }], { duration: 620, easing: 'ease-out' });
  }

  /* ---- 2. Câu trả lời đáp lại ngón tay ---- */
  let cham = null, cuon = 0; for (const e of ['click', 'keydown']) addEventListener(e, () => { cuon = scrollY }, true); addEventListener('pointerdown', e => { cham = [e.clientX, e.clientY] }, { passive: true, capture: true });
  const goc = b => { const r = b.getBoundingClientRect(), k = cham && cham[0] > r.left && cham[0] < r.right && cham[1] > r.top && cham[1] < r.bottom; return k ? [cham[0] - r.left, cham[1] - r.top] : [28, r.height / 2] };
  // màu của trạng thái mới loang ra từ chỗ chạm, thay vì đổi màu cái rụp
  function loang(b, tre = 0, ms = 460) {
    const cs = getComputedStyle(b), mau = cs.backgroundColor, [x, y] = goc(b), nen = getComputedStyle(D.body).getPropertyValue('--t-o');
    const s = D.createElement('span'); s.className = 't-loang'; s.style.background = 'linear-gradient(' + mau + ',' + mau + '),' + nen; b.append(s);
    b.animate([{ backgroundColor: nen, borderColor: 'var(--t-vien)' }, { backgroundColor: nen, offset: .92 }, { backgroundColor: mau }], { duration: tre + ms, fill: 'backwards' });
    s.animate([{ clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: `circle(${b.offsetWidth * 1.05}px at ${x}px ${y}px)` }], { duration: ms, delay: tre, fill: 'both', easing: 'cubic-bezier(.3,.6,.3,1)' }).finished.then(() => s.remove(), () => { });
    $(A.o, b)?.animate([{ transform: 'scale(.82)' }, { transform: 'scale(1.1)', offset: .5 }, { transform: 'none' }], { duration: 380, delay: tre, easing: 'ease-out' });
  }
  // dấu khi chọn đúng
  function dauMon(b) {
    const w = b.clientWidth, h = b.clientHeight; // đúng bằng khung của .t-dau (không tính viền), lệch là nét bị thu nhỏ vào trong
    // nét bút dựng hình chạy quanh khung rồi chấm bốn đỉnh, như bên Toán, ở cả bốn môn
    const svg = `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="9" pathLength="1"/>` + [[5, 5], [w - 9, 5], [w - 9, h - 9], [5, h - 9]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="3.4" style="animation-delay:${120 + i * 150}ms"/>`).join('');
    b.insertAdjacentHTML('beforeend', `<svg class="t-dau" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true">${svg}</svg>`);
    const s = b.lastElementChild; Promise.allSettled(s.getAnimations({ subtree: true }).map(a => a.finished)).then(() => s.remove());
  }
  const hien = (ns, tre = 0, buoc = 80, y = 10) => ns.forEach((n, i) => n.animate([{ opacity: 0, transform: `translateY(${y}px)` }, { opacity: 1, transform: 'none' }], { duration: 360, delay: tre + i * buoc, fill: 'backwards', easing: EASE }));

  /* ---- 3. Chuyển câu như lật một tập thẻ ---- */
  // Lý và Hoá cuộn mượt về đầu trang đúng lúc thẻ đang lật nên hai chuyển động đè nhau; bên Toán về đầu trang ngay. Cho cả bốn môn làm như Toán.
  const cuonGoc = window.scrollTo.bind(window); window.scrollTo = (...a) => on() && a[0]?.behavior === 'smooth' && a[0].top === 0 ? cuonGoc({ top: 0, behavior: 'instant' }) : cuonGoc(...a);
  function lat(cu, moi, chieu) {
    const m = moi.getBoundingClientRect(), cha = moi.parentElement;
    if (cu) {
      const c = cu.cloneNode(true); c.removeAttribute('id'); $$('[id]', c).forEach(n => n.removeAttribute('id')); c.classList.add('t-cu'); c.setAttribute('aria-hidden', 'true'); c.inert = true; const cv = $$('canvas', cu); $$('canvas', c).forEach((n, i) => { try { n.getContext('2d').drawImage(cv[i], 0, 0) } catch { } });
      if (getComputedStyle(cha).position === 'static') cha.style.position = 'relative';
      c.style.cssText = `position:absolute;margin:0;left:${moi.offsetLeft}px;top:${moi.offsetTop - cuon + scrollY}px;width:${m.width}px;`; cha.append(c); cha.style.isolation = 'isolate'; if (chieu < 0) c.style.zIndex = -1; const xong = () => { c.remove(); if (!$('.t-cu', cha)) cha.style.isolation = '' };
      const xa = -chieu * Math.min(innerWidth * .62, 460);
      c.animate(chieu > 0 ? [{ transform: 'none', opacity: 1 }, { opacity: 1, offset: .72 }, { transform: `translateX(${xa}px) rotate(-2.2deg)`, opacity: 0 }] : [{ transform: 'none', opacity: 1 }, { transform: 'translateY(8px) scale(.965)', opacity: .6 }], { duration: chieu > 0 ? 340 : 260, easing: 'cubic-bezier(.5,.05,.4,1)', fill: 'forwards' }).finished.then(xong, xong);
    }
    moi.animate(chieu > 0 ? [{ transform: 'translateY(9px) scale(.965)' }, { transform: 'none' }] : [{ transform: `translateX(${-Math.min(innerWidth * .62, 460)}px) rotate(-2.2deg)`, opacity: 0 }, { opacity: 1, offset: .3 }, { transform: 'none', opacity: 1 }], { duration: 440, easing: EASE });
  }

  /* ---- 4. Khoảnh khắc ra điểm ---- */
  function raDiem(chay) {
    const e = $(A.diem); if (!e) return; const t = [...e.childNodes].find(n => n.nodeType === 3 && /\d/.test(n.data));
    const o = MON === 'toan' ? $$('.summary .num') : (() => {
      if (!$('.t-ban')) { const s = trangThai(), neo = $(A.sauDiem); if (!s || !neo) return []; neo.insertAdjacentHTML('afterend', `<div class="t-ban" role="img" aria-label="Từng câu trong bài: ${s.o.filter(x => x === 'd').length} đúng, ${s.o.filter(x => x === 's').length} sai, ${s.o.filter(x => x === 'b').length} bỏ trống">${s.o.map(x => `<i class="t-${x || 'b'}"></i>`).join('')}</div>`) }
      return $$('.t-ban i');
    })();
    if (!chay || nhe) return;
    const b = Math.min(26, 1100 / Math.max(1, o.length));
    o.forEach((n, i) => n.animate([{ transform: 'scale(.2) translateY(8px)', opacity: 0 }, { transform: 'scale(1.18)', opacity: 1, offset: .6 }, { transform: 'none', opacity: 1 }], { duration: 380, delay: 160 + i * b, fill: 'backwards', easing: 'ease-out' }));
    if (!t) return; const goc = t.data, m = /[\d]+(?:,\d+)?/.exec(goc), dich = parseFloat(m[0].replace(',', '.')), le = (m[0].split(',')[1] || '').length, bd = performance.now(), ms = 300 + o.length * b;
    const f = now => { if (!t.isConnected || !on()) { t.data = goc; return } const k = Math.min(1, Math.max(0, (now - bd) / ms)), v = dich * (1 - Math.pow(1 - k, 3)); t.data = k < 1 ? goc.replace(m[0], v.toFixed(le).replace('.', ',')) : goc; k < 1 ? requestAnimationFrame(f) : e.animate([{ transform: 'none' }, { transform: 'scale(1.06)', offset: .4 }, { transform: 'none' }], { duration: 420, easing: 'ease-out' }) }; requestAnimationFrame(f);
  }

  /* ---- Theo dõi trang gốc vẽ lại rồi tự suy ra vừa xảy ra chuyện gì ---- */
  const chup = () => { const c = $(A.the), p = viTri(); return { c, p: p && p.join('/'), i: p?.[0], uid: c?.dataset.qUid || c?.dataset.questionUid, ten: c?.dataset.qUid || c?.dataset.questionUid || (p && p.join('/') + (MON === 'toan' ? location.hash : '')), cham: !!(c && $(A.loi, c)), chon: c && $$(CHON, c).map(b => b.textContent + (b.dataset.pickTf || b.dataset.act || b.dataset.tfKey || b.dataset.pickTfKey || '')).join('|'), kq: !!($(A.diem) && !c?.offsetParent) } };
  let truoc = chup(), im = false, hen = 0, theCu = null;
  function xet() {
    hen = 0; const nay = chup(), cu = truoc, the = theCu; truoc = nay; theCu = null; if (nay.c && nay.uid) trangTri(nay.c, nay.uid, nay.cham);
    if (nay.kq) { luc = -1; if (on()) veVach(), raDiem(!cu.kq && !im) } else if (nay.c) {
      const daCham = nay.cham && !cu.cham && nay.ten === cu.ten; if (on()) veVach(daCham && !im);
      if (!on() || im || nhe || cu.kq) return;
      if (nay.ten !== cu.ten) { if (cu.c) lat(the, nay.c, nay.i >= cu.i ? 1 : -1) }
      else if (daCham) {
        const d = $(A.chon + ':is(' + DUNG + ')', nay.c), s = $(A.chon + ':is(' + SAI + ')', nay.c);
        if (d && !s) { loang(d); dauMon(d) }
        else if (d && s) { s.animate([{ transform: 'none' }, { transform: 'translateX(-5px)' }, { transform: 'translateX(4px)' }, { transform: 'translateX(-2px)' }, { transform: 'none' }], { duration: 340 }); cham = null; loang(d, 300, 420) }
        else hien($$(A.y, nay.c), 0, 110, 0);
        hien($$(A.loi, nay.c), d && !s ? 260 : 420);
      } else if (nay.chon !== cu.chon && !nay.cham) {
        const b = $(A.chon + ':is(' + CHON + ')', nay.c); if (b) loang(b);
        else { const cuSet = new Set((cu.chon || '').split('|')), n = $$(A.nut, nay.c).find(x => !cuSet.has(x.textContent + (x.dataset.pickTf || x.dataset.act || x.dataset.tfKey || x.dataset.pickTfKey || ''))) || null; n?.animate([{ transform: 'scale(.92)' }, { transform: 'scale(1.05)', offset: .5 }, { transform: 'none' }], { duration: 300, easing: 'ease-out' }) }
      }
    }
  }
  new MutationObserver(ms => {
    for (const m of ms) for (const n of m.removedNodes) if (n.nodeType === 1 && !n.classList.contains('t-cu')) { const c = n.matches(A.the.replace('.runner ', '')) ? n : $(A.the.replace('.runner ', ''), n); if (c) theCu ??= c }
    if (ms.some(m => m.target.closest && !m.target.closest('.t-vach,.t-ban,.t-dau,.t-hinh') && [...m.addedNodes, ...m.removedNodes].some(n => n.nodeType === 1 && !/(^|\s)t-/.test(n.getAttribute('class') || '')))) if (!hen) { hen = 1; queueMicrotask(xet) }
  }).observe(D.body, { childList: true, subtree: true });

  /* ---- 5. Trang chính có nhịp của môn: chỉ gắn thêm một nhịp tim cho Sinh, còn lại nằm ở css ---- */
  if (MON === 'sinh') { const p = $('.masthead-bio-bg path'); if (p) { const q = p.cloneNode(); q.setAttribute('pathLength', 1); q.setAttribute('class', 't-nhip'); p.after(q) } }
  if (MON === 'toan') { const net = () => $$('.blueprint g path').forEach(n => { if (!n.getAttribute('stroke-dasharray')) { n.setAttribute('pathLength', 1); n.classList.add('t-net') } }); net(); addEventListener('hashchange', () => setTimeout(net)) }

  function bat(v) { R.dataset.them = v ? '1' : '0'; if (v) { truoc = chup(); luc = -1; veVach(); if (truoc.kq) raDiem(true) } }

  bat(true); { const c = $(A.the); if (c && truoc.uid) trangTri(c, truoc.uid, truoc.cham) }
})();
