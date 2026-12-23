// Trang chọn bài của Lý, Sinh, Toán theo bố cục trang Hoá: ảnh lớn ở đầu thẻ, nhãn bài và số câu nằm trên ảnh. Chữ lấy từ chính thẻ gốc; thẻ gốc giữ nguyên trong trang, chỉ ẩn phần đầu và hình vẽ nét.
(() => {
  const D = document, MON = D.currentScript.dataset.mon, A = D.currentScript.src.replace(/bai\.js.*/, 'anh/bai/');
  const MO_TA = { 'ly-8': 'Dây sóng bằng đồng, hai đỉnh sóng đánh dấu một bước sóng', 'ly-9': 'Lò xo đồng có chỗ nén chỗ dãn', 'ly-11': 'Lăng kính tách ánh sáng trắng thành dải màu', 'ly-12': 'Khay nước có vân giao thoa của hai nguồn', 'ly-13': 'Sợi dây có ba bó sóng dừng', 'sinh-6': 'Cây con nảy mầm trong chậu đất nung', 'sinh-8': 'Mô hình dạ dày', 'sinh-9': 'Mô hình cây phế quản và phế nang', 'sinh-10': 'Mô hình tim và các mạch máu lớn', 'sinh-th': 'Kính hiển vi đồng và hai chiếc lá' };
  const PHU = { 'ly-8': 'Bước sóng', 'ly-9': 'Ngang và dọc', 'ly-11': 'Phổ ánh sáng', 'ly-12': 'Vân giao thoa', 'ly-13': 'Nút và bụng' };
  const el = (t, c, chu) => Object.assign(D.createElement(t), { className: c, textContent: chu ?? '' });
  function lam(the) {
    if (the.querySelector('.b-anh')) return; const T = s => the.querySelector(s)?.textContent.trim() || ''; let so, nhan, phu, chuong, dem;
    if (MON === 'toan') { so = the.hash.slice(4); nhan = T('.tag'); chuong = T('p'); dem = T('.stat') }
    else { const m = /bai-(\d+)\.html/.exec(the.querySelector('.btn-open-plate').getAttribute('href')); so = m ? m[1] : 'th'; [nhan, phu] = T('.plate-badge').split(' · '); phu ??= PHU[`${MON}-${so}`]; chuong = MON === 'ly' ? 'Chương II · Sóng' : m ? 'Chương 1 · Trao đổi chất' : 'Bài 6, 8, 9, 10'; dem = T('.plate-count-pill').replace(' độc lập', '') }
    const h = el('div', 'b-anh plate-media'), i = D.createElement('img'), tren = el('div', 'plate-media-badges'), duoi = el('div', 'plate-media-footer'), k = `${MON}-${so}`;
    Object.assign(i, { src: `${A}${k}.webp`, width: 960, height: 576, alt: MO_TA[k] || '', loading: 'lazy', decoding: 'async' });
    tren.append(el('span', 'b-nhan', nhan)); if (phu) tren.append(el('span', 'b-phu', phu)); duoi.append(el('span', 'b-chuong', chuong), el('span', 'b-dem', dem)); h.append(i, tren, duoi); the.prepend(h); if (MON === 'toan') h.setAttribute('aria-hidden', 'true');
  }
  const quet = () => D.querySelectorAll('.specimen-plate,a.plate').forEach(lam); quet(); new MutationObserver(quet).observe(D.body, { childList: true, subtree: true });
})();
