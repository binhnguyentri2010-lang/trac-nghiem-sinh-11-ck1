/* ==========================================================================
   BIOSPHERE ATELIER — CORE ENGINE (Sinh học 11 Cuối HKI)
   Synced with WAVE ATELIER & CHEMICA 11 DNA:
   - 3-Tier Resilient Storage (localStorage -> sessionStorage -> window.name)
   - Progressive Part II Scoring: [0, 0.10, 0.25, 0.50, 1.00]
   - Light/Dark Theme Controller + Web Share / Clipboard Toast
   - Per-Lesson Botanical/Physiology SVG Illustrations
   ========================================================================== */
(function () {
  "use strict";

  var STORAGE_PREFIX = "bio_sinh11_ck1_v1_";
  var THEME_KEY = "bio_sinh11_ck1_theme_v1";
  var WN_PREFIX = "BIO_SINH11_CK1_WN:";
  var PART2_POINTS = [0, 0.1, 0.25, 0.5, 1.0];
  var memoryFallback = {};

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatViNumber(num, decimals) {
    var d = typeof decimals === "number" ? decimals : 2;
    return Number(num || 0).toFixed(d).replace(".", ",");
  }

  function normalizeShort(val) {
    return String(val == null ? "" : val)
      .trim()
      .replace(/\s+/g, "")
      .replace(/,/g, ".")
      .toLowerCase();
  }

  /* --------------------------------------------------------------------------
     Data Accessor (4 Independent Lessons + Full 54-Q Synthesis Deck)
     -------------------------------------------------------------------------- */
  var DECK_META = {
    "bai-6": {
      slug: "bai-6.html",
      subtitle: "Đường phân, chu trình Krebs, chuỗi truyền electron, lên men và ứng dụng bảo quản nông sản."
    },
    "bai-8": {
      slug: "bai-8.html",
      subtitle: "4 giai đoạn dinh dưỡng, tiêu hoá nội bào – ngoại bào, ống tiêu hoá người và vệ sinh an toàn thực phẩm."
    },
    "bai-9": {
      slug: "bai-9.html",
      subtitle: "4 hình thức trao đổi khí (da, ống khí, mang, phổi), bề mặt trao đổi khí và phòng bệnh đường hô hấp."
    },
    "bai-10": {
      slug: "bai-10.html",
      subtitle: "Hệ tuần hoàn hở – kín, tính tự động của tim, chu kì tim 0,8 s, huyết áp – vận tốc máu và sức khoẻ tim mạch."
    },
    "tong-hop": {
      slug: "tong-hop.html",
      subtitle: "Gom trọn 54 câu trắc nghiệm cả 4 bài (Bài 6, 8, 9, 10) kèm bảng phân tích điểm riêng từng bài khi nộp."
    }
  };

  function getDecks() {
    var raw = window.SINH11_CK1_DATA;
    if (!raw || !Array.isArray(raw.lessons)) return [];
    var decks = raw.lessons.map(function (l) {
      var meta = DECK_META[l.id] || { slug: l.id + ".html", subtitle: "" };
      return {
        id: l.id,
        slug: meta.slug,
        short_code: l.code,
        short_name: l.shortTitle || l.title,
        title_full: l.fullTitle,
        subtitle: meta.subtitle,
        tag: l.tag,
        isFullDeck: false,
        questions: l.questions || []
      };
    });

    var allQs = [];
    for (var i = 0; i < raw.lessons.length; i++) {
      var qs = raw.lessons[i].questions || [];
      for (var j = 0; j < qs.length; j++) allQs.push(qs[j]);
    }
    decks.push({
      id: "tong-hop",
      slug: DECK_META["tong-hop"].slug,
      short_code: "Tổng hợp",
      short_name: "Cả 4 bài (54 câu)",
      title_full: "Đề Tổng Hợp Cuối HKI — Bài 6, 8, 9, 10",
      subtitle: DECK_META["tong-hop"].subtitle,
      tag: "Đề tổng lực",
      isFullDeck: true,
      questions: allQs
    });
    return decks;
  }

  function getDeck(deckId) {
    var decks = getDecks();
    for (var i = 0; i < decks.length; i++) {
      if (decks[i].id === deckId) return decks[i];
    }
    return null;
  }

  /* --------------------------------------------------------------------------
     3-Tier Resilient Storage (Safari Private Mode Hardened)
     -------------------------------------------------------------------------- */
  function readWindowNameStore() {
    try {
      var wn = window.name || "";
      if (wn.indexOf(WN_PREFIX) === 0) {
        return JSON.parse(wn.slice(WN_PREFIX.length)) || {};
      }
    } catch (_e) {}
    return {};
  }

  function writeWindowNameStore(map) {
    try {
      window.name = WN_PREFIX + JSON.stringify(map);
    } catch (_e) {}
  }

  function storageGet(key) {
    try {
      var v = window.localStorage.getItem(key);
      if (v != null) return v;
    } catch (_e) {}
    try {
      var sv = window.sessionStorage.getItem(key);
      if (sv != null) return sv;
    } catch (_e) {}
    var wn = readWindowNameStore();
    if (key in wn) return wn[key];
    return key in memoryFallback ? memoryFallback[key] : null;
  }

  function storageSet(key, val) {
    memoryFallback[key] = val;
    try {
      window.localStorage.setItem(key, val);
      return;
    } catch (_e) {}
    try {
      window.sessionStorage.setItem(key, val);
      return;
    } catch (_e) {}
    var wn = readWindowNameStore();
    wn[key] = val;
    writeWindowNameStore(wn);
  }

  function storageRemove(key) {
    delete memoryFallback[key];
    try { window.localStorage.removeItem(key); } catch (_e) {}
    try { window.sessionStorage.removeItem(key); } catch (_e) {}
    var wn = readWindowNameStore();
    if (key in wn) {
      delete wn[key];
      writeWindowNameStore(wn);
    }
  }

  function defaultLessonState() {
    return {
      mode: "practice", // 'practice' | 'exam'
      currentIndex: 0,
      answers: {},
      checked: {},
      flags: {},
      submitted: false,
      drill: null // null or { uids: [...], index: 0 }
    };
  }

  function loadLessonState(deck) {
    var raw = storageGet(STORAGE_PREFIX + deck.id);
    if (!raw) return defaultLessonState();
    try {
      var parsed = JSON.parse(raw);
      return Object.assign(defaultLessonState(), parsed || {});
    } catch (_e) {
      return defaultLessonState();
    }
  }

  function saveLessonState(deck, state) {
    storageSet(STORAGE_PREFIX + deck.id, JSON.stringify(state));
  }

  function resetLessonState(deck) {
    storageRemove(STORAGE_PREFIX + deck.id);
    return defaultLessonState();
  }

  /* --------------------------------------------------------------------------
     Theme Controller
     -------------------------------------------------------------------------- */
  var currentTheme = "light";

  function getTheme() {
    var saved = storageGet(THEME_KEY);
    if (saved === "dark" || saved === "light") currentTheme = saved;
    return currentTheme;
  }

  function applyTheme(theme) {
    var next = theme === "dark" ? "dark" : "light";
    currentTheme = next;
    document.documentElement.setAttribute("data-theme", next);
    var metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute("content", next === "dark" ? "#0c1514" : "#103832");
  }

  function toggleTheme() {
    var next = getTheme() === "dark" ? "light" : "dark";
    storageSet(THEME_KEY, next);
    applyTheme(next);
    return next;
  }

  function themeIconSvg(theme) {
    if (theme === "dark") {
      return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>';
    }
    return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
  }

  /* --------------------------------------------------------------------------
     Grading & Metrics Engine
     -------------------------------------------------------------------------- */
  function evaluateQuestion(q, ans) {
    if (q.type === "mcq") {
      if (!ans) return { status: "blank", score: 0, max: 1, touched: false };
      var ok = ans === q.answer;
      return { status: ok ? "correct" : "wrong", score: ok ? 1 : 0, max: 1, touched: true };
    }
    if (q.type === "tf") {
      var obj = ans && typeof ans === "object" ? ans : {};
      var totalSt = q.statements.length;
      var answered = 0;
      var right = 0;
      for (var i = 0; i < totalSt; i++) {
        var s = q.statements[i];
        if (typeof obj[s.key] === "boolean") {
          answered++;
          if (obj[s.key] === s.answer) right++;
        }
      }
      if (answered === 0) {
        return { status: "blank", score: 0, max: 1, touched: false, partial: false, rightCount: 0, totalSt: totalSt };
      }
      var sc = PART2_POINTS[right] || 0;
      return {
        status: right === totalSt ? "correct" : "wrong",
        score: sc,
        max: 1,
        touched: true,
        partial: answered < totalSt,
        rightCount: right,
        totalSt: totalSt
      };
    }
    if (q.type === "short") {
      var norm = normalizeShort(ans);
      if (!norm) return { status: "blank", score: 0, max: 1, touched: false };
      var okS = norm === normalizeShort(q.answer);
      return { status: okS ? "correct" : "wrong", score: okS ? 1 : 0, max: 1, touched: true };
    }
    return { status: "blank", score: 0, max: 1, touched: false };
  }

  function computeLessonMetrics(deck, state) {
    var qs = deck.questions || [];
    var total = qs.length;
    var mcqTotal = 0, tfTotal = 0, tfSubTotal = 0, shortTotal = 0;
    var answeredCount = 0, partialCount = 0, touchedCount = 0;
    var correctTotal = 0, wrongTotal = 0, blankTotal = 0;
    var tfSubCorrect = 0, rawScore = 0;
    var wrongUids = [], checkedWrongUids = [];

    for (var i = 0; i < total; i++) {
      var q = qs[i];
      if (q.type === "mcq") mcqTotal++;
      else if (q.type === "tf") { tfTotal++; tfSubTotal += q.statements.length; }
      else if (q.type === "short") shortTotal++;

      var ev = evaluateQuestion(q, state.answers[q.id]);
      rawScore += ev.score;
      if (q.type === "tf") tfSubCorrect += (ev.rightCount || 0);

      if (ev.touched) {
        touchedCount++;
        if (ev.partial) partialCount++;
        else answeredCount++;
      }

      if (ev.status === "correct") correctTotal++;
      else if (ev.status === "wrong") {
        wrongTotal++;
        wrongUids.push(q.id);
        if (state.checked[q.id]) checkedWrongUids.push(q.id);
      } else {
        blankTotal++;
        wrongUids.push(q.id);
      }
    }

    var score10 = total > 0 ? (rawScore / total) * 10 : 0;
    return {
      total: total,
      mcqTotal: mcqTotal,
      tfTotal: tfTotal,
      tfSubTotal: tfSubTotal,
      shortTotal: shortTotal,
      answeredCount: answeredCount,
      partialCount: partialCount,
      touchedCount: touchedCount,
      correctTotal: correctTotal,
      wrongTotal: wrongTotal,
      blankTotal: blankTotal,
      tfSubCorrect: tfSubCorrect,
      rawScore: rawScore,
      score10: score10,
      wrongUids: wrongUids,
      checkedWrongUids: checkedWrongUids
    };
  }

  /* --------------------------------------------------------------------------
     Toast & Share Helper
     -------------------------------------------------------------------------- */
  var toastTimer = null;
  function showToast(msg) {
    var el = document.getElementById("atelier-toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "atelier-toast";
      el.className = "atelier-toast";
      el.setAttribute("role", "status");
      el.setAttribute("aria-live", "polite");
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add("is-visible");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.remove("is-visible");
    }, 2200);
  }

  function shareLink(opts) {
    var url = new URL(opts.url || window.location.href, window.location.href).href;
    var title = opts.title || document.title;
    if (navigator.share) {
      navigator.share({ title: title, url: url }).catch(function () {});
      return;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(function () {
        showToast("Đã sao chép liên kết bài ôn tập");
      }).catch(function () {
        showToast("Liên kết: " + url);
      });
    } else {
      showToast("Liên kết: " + url);
    }
  }

  /* --------------------------------------------------------------------------
     Per-Lesson Botanical / Physiology SVG Plates
     -------------------------------------------------------------------------- */
  function getBioSvg(deckId) {
    if (deckId === "bai-6") {
      return '<svg viewBox="0 0 260 68" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        '<path d="M36 52 C42 20, 74 12, 102 18 C96 46, 66 56, 36 52 Z" stroke="var(--accent)" stroke-width="2" fill="var(--accent-soft)"/>' +
        '<path d="M40 50 C60 36, 78 28, 96 20" stroke="var(--accent)" stroke-width="1.6" stroke-linecap="round"/>' +
        '<ellipse cx="186" cy="34" rx="44" ry="20" stroke="var(--brass)" stroke-width="2" fill="var(--brass-soft)"/>' +
        '<path d="M154 34 C162 24, 170 44, 178 34 C186 24, 194 44, 202 34 C210 24, 214 38, 218 34" stroke="var(--brass)" stroke-width="1.8" stroke-linecap="round"/>' +
        '<path d="M110 34 H134" stroke="var(--ink-muted)" stroke-width="1.5" stroke-dasharray="3 3"/>' +
        '<path d="M129 30 L135 34 L129 38" stroke="var(--ink-muted)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>' +
        '</svg>';
    }
    if (deckId === "bai-8") {
      return '<svg viewBox="0 0 260 68" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        '<circle cx="48" cy="34" r="14" stroke="var(--accent)" stroke-width="2" fill="var(--accent-soft)"/>' +
        '<path d="M70 34 H96" stroke="var(--ink-muted)" stroke-width="1.6"/>' +
        '<rect x="102" y="18" width="46" height="32" rx="14" stroke="var(--brass)" stroke-width="2" fill="var(--brass-soft)"/>' +
        '<path d="M156 34 H182" stroke="var(--ink-muted)" stroke-width="1.6"/>' +
        '<circle cx="196" cy="26" r="6" fill="var(--accent)"/><circle cx="212" cy="34" r="6" fill="var(--brass-bright)"/><circle cx="196" cy="42" r="6" fill="var(--accent)"/>' +
        '</svg>';
    }
    if (deckId === "bai-9") {
      return '<svg viewBox="0 0 260 68" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        '<path d="M130 10 V30 M130 30 L102 44 M130 30 L158 44" stroke="var(--accent)" stroke-width="2.2" stroke-linecap="round"/>' +
        '<circle cx="90" cy="46" r="12" stroke="var(--accent)" stroke-width="1.8" fill="var(--accent-soft)"/>' +
        '<circle cx="106" cy="52" r="9" stroke="var(--accent)" stroke-width="1.6" fill="var(--accent-soft)"/>' +
        '<circle cx="170" cy="46" r="12" stroke="var(--accent)" stroke-width="1.8" fill="var(--accent-soft)"/>' +
        '<circle cx="154" cy="52" r="9" stroke="var(--accent)" stroke-width="1.6" fill="var(--accent-soft)"/>' +
        '<path d="M40 24 Q58 14 74 24" stroke="var(--brass)" stroke-width="1.8" stroke-linecap="round"/>' +
        '<path d="M186 24 Q202 34 220 24" stroke="var(--brass)" stroke-width="1.8" stroke-linecap="round"/>' +
        '</svg>';
    }
    if (deckId === "bai-10") {
      return '<svg viewBox="0 0 260 68" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        '<path d="M18 38 H74 L86 38 L96 14 L110 56 L122 24 L132 38 H164 L174 38 L184 18 L196 52 L206 28 L216 38 H244" stroke="var(--bad-solid)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<circle cx="96" cy="14" r="3" fill="var(--brass-bright)"/>' +
        '<circle cx="184" cy="18" r="3" fill="var(--brass-bright)"/>' +
        '</svg>';
    }
    return '<svg viewBox="0 0 260 68" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<circle cx="64" cy="34" r="16" stroke="var(--accent)" stroke-width="1.8" fill="var(--accent-soft)"/>' +
      '<circle cx="108" cy="34" r="16" stroke="var(--brass)" stroke-width="1.8" fill="var(--brass-soft)"/>' +
      '<circle cx="152" cy="34" r="16" stroke="var(--accent)" stroke-width="1.8" fill="var(--accent-soft)"/>' +
      '<circle cx="196" cy="34" r="16" stroke="var(--bad-solid)" stroke-width="1.8" fill="var(--bad-soft)"/>' +
      '<path d="M32 34 H228" stroke="var(--rule-strong)" stroke-width="1.2" stroke-dasharray="4 4"/>' +
      '</svg>';
  }

  // Apply theme immediately on script load
  applyTheme(getTheme());

  window.BIO_CORE = {
    escapeHtml: escapeHtml,
    formatViNumber: formatViNumber,
    normalizeShort: normalizeShort,
    getDecks: getDecks,
    getDeck: getDeck,
    loadLessonState: loadLessonState,
    saveLessonState: saveLessonState,
    resetLessonState: resetLessonState,
    getTheme: getTheme,
    applyTheme: applyTheme,
    toggleTheme: toggleTheme,
    themeIconSvg: themeIconSvg,
    evaluateQuestion: evaluateQuestion,
    computeLessonMetrics: computeLessonMetrics,
    showToast: showToast,
    shareLink: shareLink,
    getBioSvg: getBioSvg
  };
})();
