/* ==========================================================================
   BIOSPHERE ATELIER — STAGE CONTROLLER (bai-6/8/9/10.html & tong-hop.html)
   Synced with WAVE ATELIER & CHEMICA 11 Focus Stage DNA
   ========================================================================== */
(function () {
  "use strict";

  var CORE = window.BIO_CORE;
  if (!CORE) return;

  var deckId = document.body.getAttribute("data-lesson-id");
  var deck = CORE.getDeck(deckId);
  if (!deck) return;

  var state = CORE.loadLessonState(deck);
  var reviewFilter = "all";
  var pendingConfirm = null;

  var $ = function (id) { return document.getElementById(id); };

  function save() {
    CORE.saveLessonState(deck, state);
  }

  function getActiveQuestions() {
    if (state.drill && Array.isArray(state.drill.uids) && state.drill.uids.length > 0) {
      var map = {};
      deck.questions.forEach(function (q) { map[q.id] = q; });
      return state.drill.uids.map(function (id) { return map[id]; }).filter(Boolean);
    }
    return deck.questions;
  }

  function getCurIndex() {
    var qs = getActiveQuestions();
    var idx = state.drill ? (state.drill.index || 0) : (state.currentIndex || 0);
    if (idx < 0) idx = 0;
    if (idx >= qs.length) idx = Math.max(0, qs.length - 1);
    return idx;
  }

  function setCurIndex(idx) {
    if (state.drill) state.drill.index = idx;
    else state.currentIndex = idx;
    save();
  }

  function syncThemeBtn() {
    var btn = $("btn-theme-top");
    if (!btn) return;
    var t = CORE.getTheme();
    btn.innerHTML = CORE.themeIconSvg(t);
    btn.setAttribute("aria-label", t === "dark" ? "Chuyển sang giao diện Sáng" : "Chuyển sang giao diện Tối");
  }

  /* --------------------------------------------------------------------------
     Subbar: Part Pills + Mode Switch
     -------------------------------------------------------------------------- */
  function renderSubbar() {
    var qs = getActiveQuestions();
    var curQ = qs[getCurIndex()];

    var partPillsEl = $("part-pills");
    if (partPillsEl) {
      var seen = [];
      var firstIdx = {};
      qs.forEach(function (q, i) {
        if (!(q.type in firstIdx)) {
          seen.push(q.type);
          firstIdx[q.type] = i;
        }
      });
      var labels = { mcq: "ABCD", tf: "Đúng/Sai", short: "Trả lời ngắn" };
      partPillsEl.innerHTML = seen.map(function (t) {
        var active = curQ && curQ.type === t ? " is-active" : "";
        return '<button type="button" class="part-pill-btn' + active + '" data-jump-part="' + firstIdx[t] + '">' + labels[t] + "</button>";
      }).join("");
    }

    var modeEl = $("mode-switch-group");
    if (modeEl) {
      modeEl.innerHTML =
        '<button type="button" class="mode-btn' + (state.mode === "practice" ? " is-active" : "") + '" data-set-mode="practice">Tức thì</button>' +
        '<button type="button" class="mode-btn' + (state.mode === "exam" ? " is-active" : "") + '" data-set-mode="exam">Trọn bài</button>';
    }

    var drillBanner = $("drill-banner");
    if (drillBanner) {
      if (state.drill && state.drill.uids.length > 0) {
        drillBanner.hidden = false;
        $("drill-banner-text").textContent = "Đang luyện riêng " + state.drill.uids.length + " câu sai / bỏ trống";
      } else {
        drillBanner.hidden = true;
      }
    }
  }

  /* --------------------------------------------------------------------------
     Render Focus Question
     -------------------------------------------------------------------------- */
  function renderStage() {
    syncThemeBtn();
    $("results-container").hidden = true;
    $("focus-main").hidden = false;
    $("stage-subbar").hidden = false;
    $("reflex-dock").hidden = false;

    var qs = getActiveQuestions();
    var idx = getCurIndex();
    var q = qs[idx];
    if (!q) return;

    var total = qs.length;
    var isChecked = state.submitted || Boolean(state.checked[q.id]);

    $("lesson-code-tag").textContent = deck.short_code;
    $("lesson-desktop-title").textContent = deck.short_name;
    $("stage-counter").textContent = deck.short_code + " · " + (idx + 1) + "/" + total;
    $("bio-progress-fill").style.width = Math.round(((idx + 1) / total) * 100) + "%";

    renderSubbar();

    var main = $("focus-main");
    var isFlagged = Boolean(state.flags[q.id]);

    // Build numbered statements HTML
    var itemsHtml = "";
    var listItems = q.type === "short" && q.shortStatements && q.shortStatements.length
      ? q.shortStatements
      : (q.items || []).map(function (t) { return { text: t, isCorrect: false }; });

    if (listItems.length > 0) {
      itemsHtml = '<div class="q-items">' + listItems.map(function (it) {
        var hl = q.type === "short" && isChecked && it.isCorrect ? " is-highlighted-correct" : "";
        return '<div class="q-item-line' + hl + '">' + CORE.escapeHtml(it.text) + "</div>";
      }).join("") + "</div>";
    }

    // Images HTML (explicit width & height for EXP-WEB-03)
    var mediaHtml = "";
    if (q.images && q.images.length > 0) {
      mediaHtml = '<div class="q-media">' + q.images.map(function (im, i) {
        var wh = (im.w > 0 && im.h > 0) ? ' width="' + im.w + '" height="' + im.h + '"' : "";
        var cap = q.images.length > 1 ? "Hình " + (i + 1) + " — Chạm để soi phóng đại" : "Chạm vào sơ đồ để soi phóng đại";
        return '<figure class="q-figure">' +
          '<img src="./' + CORE.escapeHtml(im.src) + '"' + wh + ' data-zoom-src="./' + CORE.escapeHtml(im.src) + '" data-zoom-w="' + (im.w || 0) + '" data-zoom-h="' + (im.h || 0) + '" alt="Sơ đồ ' + CORE.escapeHtml(q.lessonCode) + " câu " + q.number + '" />' +
          '<figcaption class="q-figure-cap">' + cap + "</figcaption>" +
        "</figure>";
      }).join("") + "</div>";
    }

    // Table HTML
    var tableHtml = "";
    if (q.table && q.table.length > 0) {
      var headCells = q.table[0].map(function (c) { return "<th>" + CORE.escapeHtml(c) + "</th>"; }).join("");
      var bodyRows = q.table.slice(1).map(function (row) {
        return "<tr>" + row.map(function (c) { return "<td>" + CORE.escapeHtml(c) + "</td>"; }).join("") + "</tr>";
      }).join("");
      tableHtml = '<div class="q-table-wrap"><table class="q-table"><thead><tr>' + headCells + "</tr></thead><tbody>" + bodyRows + "</tbody></table></div>";
    }

    var postHtml = q.postPrompt ? '<div class="q-post-prompt">' + CORE.escapeHtml(q.postPrompt) + "</div>" : "";

    // Answer controls HTML
    var ansHtml = "";
    if (q.type === "mcq") {
      var curAns = state.answers[q.id];
      ansHtml = '<div class="mcq-list">' + ["A", "B", "C", "D"].map(function (letter) {
        if (!(letter in q.options)) return "";
        var cls = "mcq-opt";
        if (isChecked) {
          if (letter === q.answer) cls += " is-correct";
          else if (curAns === letter && letter !== q.answer) cls += " is-wrong";
        } else if (curAns === letter) {
          cls += " is-selected";
        }
        return '<button type="button" class="' + cls + '" data-pick-mcq="' + letter + '"' + (isChecked ? " disabled" : "") + ">" +
          '<span class="mcq-key">' + letter + "</span>" +
          '<span class="mcq-text">' + CORE.escapeHtml(q.options[letter]) + "</span>" +
        "</button>";
      }).join("") + "</div>";
    } else if (q.type === "tf") {
      var curObj = state.answers[q.id] || {};
      ansHtml = '<div class="tf-list">' + q.statements.map(function (st) {
        var picked = curObj[st.key];
        var rowCls = "tf-row";
        if (isChecked) rowCls += (picked === st.answer ? " is-correct" : " is-wrong");

        var btnT = "tf-btn", btnF = "tf-btn";
        if (isChecked) {
          if (st.answer === true) btnT += " is-reveal-true";
          else if (picked === true) btnT += " is-reveal-wrong";
          if (st.answer === false) btnF += " is-reveal-true";
          else if (picked === false) btnF += " is-reveal-wrong";
        } else {
          if (picked === true) btnT += " is-selected";
          if (picked === false) btnF += " is-selected";
        }

        return '<div class="' + rowCls + '">' +
          '<div class="tf-text"><span class="tf-key">' + st.key + ")</span>" +
            (st.level ? '<span class="tf-lvl">(' + CORE.escapeHtml(st.level) + ")</span>" : "") +
            CORE.escapeHtml(st.text) +
          "</div>" +
          '<div class="tf-controls">' +
            '<button type="button" class="' + btnT + '" data-pick-tf="' + st.key + ':true"' + (isChecked ? " disabled" : "") + ">Đúng</button>" +
            '<button type="button" class="' + btnF + '" data-pick-tf="' + st.key + ':false"' + (isChecked ? " disabled" : "") + ">Sai</button>" +
          "</div>" +
        "</div>";
      }).join("") + "</div>";
    } else if (q.type === "short") {
      var val = state.answers[q.id] || "";
      var inpCls = "short-input";
      if (isChecked) {
        var evS = CORE.evaluateQuestion(q, val);
        inpCls += (evS.status === "correct" ? " is-correct" : " is-wrong");
      }
      ansHtml = '<div class="short-box">' +
        '<label class="short-label" for="short-answer-input">Nhập đáp án ngắn của bạn:</label>' +
        '<input id="short-answer-input" type="text" inputmode="numeric" autocomplete="off" placeholder="Ví dụ: 3 hoặc 2314" class="' + inpCls + '" value="' + CORE.escapeHtml(val) + '"' + (isChecked ? " disabled" : "") + " />" +
        '<div class="short-hint">Điền số nguyên, không cần đơn vị.</div>' +
      "</div>";
    }

    // Feedback HTML
    var fbHtml = "";
    if (isChecked) {
      var ev = CORE.evaluateQuestion(q, state.answers[q.id]);
      var fbCls = "q-feedback " + (ev.status === "correct" ? "is-ok" : "is-err");
      var fbBody = "";
      if (q.type === "mcq") {
        fbBody = '<div class="q-feedback-title">' + (ev.status === "correct" ? "Chính xác!" : "Chưa đúng") + "</div>" +
          "<div>Đáp án chuẩn: <strong>" + q.answer + ". " + CORE.escapeHtml(q.options[q.answer]) + "</strong></div>";
      } else if (q.type === "tf") {
        var keyStr = q.statements.map(function (s) { return s.key + ") " + (s.answer ? "Đúng" : "Sai"); }).join(" · ");
        fbBody = '<div class="q-feedback-title">' + (ev.status === "correct" ? "Đúng trọn 4/4 ý (+1,00đ)!" : "Đúng " + ev.rightCount + "/4 ý (+" + CORE.formatViNumber(ev.score, 2) + "đ)") + "</div>" +
          "<div>Đáp án chuẩn: <strong>" + keyStr + "</strong></div>";
      } else {
        var rightSts = (q.shortStatements || []).filter(function (s) { return s.isCorrect; });
        var note = rightSts.length > 0 ? '<div style="margin-top:6px;">Các ý đúng đã được tô xanh ở trên (' + rightSts.length + " ý).</div>" : "";
        fbBody = '<div class="q-feedback-title">' + (ev.status === "correct" ? "Chính xác!" : "Chưa đúng") + "</div>" +
          "<div>Đáp án chuẩn: <strong>" + CORE.escapeHtml(q.answer) + "</strong></div>" + note;
      }
      fbHtml = '<div class="' + fbCls + '" role="status" aria-live="polite">' + fbBody + "</div>";
    }

    main.innerHTML =
      '<article class="question-card">' +
        '<div class="q-meta-row">' +
          '<div class="q-badges">' +
            '<span class="q-badge q-badge-part">' + CORE.escapeHtml(q.partLabel) + "</span>" +
            (q.level ? '<span class="q-badge q-badge-level">' + CORE.escapeHtml(q.level) + "</span>" : "") +
            (deck.isFullDeck || state.drill ? '<span class="q-badge q-badge-lesson">' + CORE.escapeHtml(q.lessonCode) + "</span>" : "") +
          "</div>" +
          '<button type="button" id="btn-flag-q" class="btn-flag-q' + (isFlagged ? " is-flagged" : "") + '" aria-pressed="' + isFlagged + '">' +
            '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>' +
            "<span>" + (isFlagged ? "Đã đánh dấu" : "Đánh dấu") + "</span>" +
          "</button>" +
        "</div>" +
        '<div class="q-prompt">Câu ' + (idx + 1) + ". " + CORE.escapeHtml(q.prompt) + "</div>" +
        itemsHtml + mediaHtml + tableHtml + postHtml +
        '<div class="q-answer-area">' + ansHtml + "</div>" +
        fbHtml +
      "</article>";

    // Short input binding
    var shortInp = $("short-answer-input");
    if (shortInp) {
      shortInp.addEventListener("input", function (e) {
        state.answers[q.id] = e.target.value;
        save();
      });
    }

    // Reflex dock (3 buttons)
    $("btn-prev-q").disabled = idx === 0;
    $("btn-next-q").disabled = idx === total - 1;

    var primBtn = $("btn-primary-reflex");
    primBtn.classList.remove("is-submit");
    if (state.mode === "practice" && !isChecked) {
      primBtn.textContent = "Kiểm tra đáp án";
      primBtn.setAttribute("data-reflex-action", "check");
    } else if (idx < total - 1) {
      primBtn.textContent = "Câu tiếp theo →";
      primBtn.setAttribute("data-reflex-action", "next");
    } else {
      primBtn.textContent = state.submitted ? "Xem bảng kết quả" : "Nộp bài & Chấm điểm";
      primBtn.setAttribute("data-reflex-action", "submit");
      primBtn.classList.add("is-submit");
    }
  }

  /* --------------------------------------------------------------------------
     Results View
     -------------------------------------------------------------------------- */
  function renderResults() {
    syncThemeBtn();
    $("focus-main").hidden = true;
    $("stage-subbar").hidden = true;
    $("drill-banner").hidden = true;
    $("reflex-dock").hidden = true;
    var res = $("results-container");
    res.hidden = false;

    var m = CORE.computeLessonMetrics(deck, state);
    $("stage-counter").textContent = deck.short_code + " · Kết quả";
    $("bio-progress-fill").style.width = "100%";

    // By-lesson breakdown (for tong-hop)
    var byLessonHtml = "";
    if (deck.isFullDeck) {
      var groups = {};
      deck.questions.forEach(function (q) {
        if (!groups[q.lessonId]) groups[q.lessonId] = { code: q.lessonCode, total: 0, correct: 0, score: 0 };
        var ev = CORE.evaluateQuestion(q, state.answers[q.id]);
        groups[q.lessonId].total++;
        groups[q.lessonId].score += ev.score;
        if (ev.status === "correct") groups[q.lessonId].correct++;
      });
      var rows = Object.keys(groups).map(function (k) {
        var g = groups[k];
        return '<div class="res-lesson-row"><strong>' + CORE.escapeHtml(g.code) + "</strong><span>Đúng trọn " + g.correct + "/" + g.total + " câu · " + CORE.formatViNumber((g.score / g.total) * 10, 2) + "đ</span></div>";
      }).join("");
      byLessonHtml = '<section class="res-card"><h2 class="res-card-title">Kết quả theo từng bài</h2><div class="res-lesson-list">' + rows + "</div></section>";
    }

    var reviewItemsHtml = deck.questions.map(function (q, i) {
      var ev = CORE.evaluateQuestion(q, state.answers[q.id]);
      if (reviewFilter === "wrong" && ev.status === "correct") return "";
      if (reviewFilter === "correct" && ev.status !== "correct") return "";

      var cls = "rev-item " + (ev.status === "correct" ? "is-ok" : ev.status === "wrong" ? "is-err" : "is-blank");
      var stText = ev.status === "correct" ? "Đúng" : ev.status === "wrong" ? "Sai" : "Chưa làm";
      var ansSummary = "";
      if (q.type === "mcq") {
        ansSummary = "Bạn chọn: " + (state.answers[q.id] || "Chưa chọn") + " · Đáp án chuẩn: <strong>" + q.answer + ". " + CORE.escapeHtml(q.options[q.answer]) + "</strong>";
      } else if (q.type === "tf") {
        var keyStr = q.statements.map(function (s) { return s.key + ") " + (s.answer ? "Đ" : "S"); }).join(", ");
        ansSummary = "Đúng " + (ev.rightCount || 0) + "/4 ý · Đáp án: <strong>" + keyStr + "</strong>";
      } else {
        ansSummary = "Bạn nhập: " + CORE.escapeHtml(state.answers[q.id] || "Bỏ trống") + " · Đáp án chuẩn: <strong>" + CORE.escapeHtml(q.answer) + "</strong>";
      }
      return '<div class="' + cls + '">' +
        '<div class="rev-head"><span>Câu ' + (i + 1) + " · " + CORE.escapeHtml(q.lessonCode) + " · " + CORE.escapeHtml(q.partLabel) + "</span><span>" + stText + "</span></div>" +
        '<div class="rev-prompt">' + CORE.escapeHtml(q.prompt) + "</div>" +
        '<div class="rev-ans">' + ansSummary + "</div>" +
      "</div>";
    }).join("") || '<p style="color:var(--ink-muted);font-size:14px;">Không có câu nào trong mục lọc này.</p>';

    res.innerHTML =
      '<header class="result-hero">' +
        '<div class="res-eyebrow">Tổng kết · ' + CORE.escapeHtml(deck.title_full) + "</div>" +
        '<div class="res-score-row"><div class="res-score-big">' + CORE.formatViNumber(m.score10, 2) + '</div><div class="res-score-unit">/ 10 điểm</div></div>' +
        '<p class="res-summary-line">Đạt ' + CORE.formatViNumber(m.rawScore, 2) + " / " + m.total + " điểm chuẩn (" + m.correctTotal + " câu đúng trọn vẹn).</p>" +
        '<div class="res-stats-grid">' +
          '<div class="res-stat stat-correct"><span class="res-stat-val">' + m.correctTotal + '</span><span class="res-stat-lbl">Đúng trọn vẹn</span></div>' +
          '<div class="res-stat stat-wrong"><span class="res-stat-val">' + m.wrongTotal + '</span><span class="res-stat-lbl">Sai / Chưa trọn</span></div>' +
          '<div class="res-stat stat-blank"><span class="res-stat-val">' + m.blankTotal + '</span><span class="res-stat-lbl">Chưa trả lời</span></div>' +
        "</div>" +
        '<div class="res-actions">' +
          (m.wrongUids.length > 0 ? '<button type="button" class="btn-res btn-res-primary" id="btn-res-retry-wrong">Luyện riêng ' + m.wrongUids.length + " câu sai / bỏ trống</button>" : "") +
          '<button type="button" class="btn-res btn-res-secondary" id="btn-res-reset">Làm lại bài này</button>' +
          '<a href="./index.html" class="btn-res btn-res-ghost">Chọn bài khác</a>' +
        "</div>" +
      "</header>" +
      byLessonHtml +
      '<section class="res-card">' +
        '<div class="res-review-head">' +
          '<h2 class="res-card-title">Xem lại chi tiết câu hỏi</h2>' +
          '<div class="res-filter-pills">' +
            '<button type="button" class="filter-pill' + (reviewFilter === "all" ? " is-active" : "") + '" data-rev-filter="all">Tất cả</button>' +
            '<button type="button" class="filter-pill' + (reviewFilter === "wrong" ? " is-active" : "") + '" data-rev-filter="wrong">Sai / Chưa làm</button>' +
            '<button type="button" class="filter-pill' + (reviewFilter === "correct" ? " is-active" : "") + '" data-rev-filter="correct">Đúng</button>' +
          "</div>" +
        "</div>" +
        '<div class="res-review-list">' + reviewItemsHtml + "</div>" +
      "</section>";

    window.scrollTo({ top: 0, behavior: "instant" });
  }

  /* --------------------------------------------------------------------------
     Drawer (Question Map grouped by Part)
     -------------------------------------------------------------------------- */
  function openDrawer() {
    var qs = getActiveQuestions();
    var curIdx = getCurIndex();
    var body = $("drawer-body");

    var groups = [
      { type: "mcq", label: "Phần I · Trắc nghiệm nhiều lựa chọn", items: [] },
      { type: "tf", label: "Phần II · Trắc nghiệm Đúng / Sai", items: [] },
      { type: "short", label: "Trắc nghiệm trả lời ngắn", items: [] }
    ];
    qs.forEach(function (q, idx) {
      for (var g = 0; g < groups.length; g++) {
        if (groups[g].type === q.type) {
          groups[g].items.push({ q: q, idx: idx });
          break;
        }
      }
    });

    body.innerHTML = groups.filter(function (g) { return g.items.length > 0; }).map(function (g) {
      var cells = g.items.map(function (it) {
        var q = it.q;
        var cls = "map-cell";
        if (it.idx === curIdx) cls += " is-current";
        if (state.flags[q.id]) cls += " is-flagged";
        var ev = CORE.evaluateQuestion(q, state.answers[q.id]);
        var isChecked = state.submitted || Boolean(state.checked[q.id]);
        if (isChecked && ev.touched) {
          cls += ev.status === "correct" ? " is-correct" : " is-wrong";
        } else if (ev.partial) {
          cls += " is-partial";
        } else if (ev.touched) {
          cls += " is-answered";
        }
        return '<button type="button" class="' + cls + '" data-jump-idx="' + it.idx + '">' + (it.idx + 1) + "</button>";
      }).join("");
      return '<div><div class="drawer-group-title">' + g.label + '</div><div class="drawer-grid">' + cells + "</div></div>";
    }).join("");

    $("drawer-backdrop").hidden = false;
  }

  function closeDrawer() {
    $("drawer-backdrop").hidden = true;
  }

  /* --------------------------------------------------------------------------
     Confirm Dialog & 3-Level Zoom Lightbox
     -------------------------------------------------------------------------- */
  function openConfirm(title, desc, onConfirm) {
    $("dialog-title").textContent = title;
    $("dialog-desc").textContent = desc;
    pendingConfirm = onConfirm;
    $("dialog-backdrop").hidden = false;
  }

  function closeConfirm() {
    $("dialog-backdrop").hidden = true;
    pendingConfirm = null;
  }

  function openLightbox(src, w, h, alt) {
    var img = $("lightbox-img");
    var vp = $("lightbox-viewport");
    img.src = src;
    img.alt = alt || "Sơ đồ phóng to";
    if (w > 0 && h > 0) {
      img.width = w;
      img.height = h;
    } else {
      img.removeAttribute("width");
      img.removeAttribute("height");
    }
    vp.className = "lightbox-viewport";
    document.querySelectorAll("[data-lightbox-zoom]").forEach(function (b) {
      b.classList.toggle("is-active", b.getAttribute("data-lightbox-zoom") === "fit");
    });
    $("lightbox-backdrop").hidden = false;
  }

  function closeLightbox() {
    $("lightbox-backdrop").hidden = true;
  }

  function submitDeck() {
    closeDrawer();
    state.submitted = true;
    state.drill = null;
    save();
    renderResults();
  }

  function startWrongDrill() {
    var m = CORE.computeLessonMetrics(deck, state);
    if (m.wrongUids.length === 0) return;
    // Clear previous checked/answers for those wrong questions so user can retry cleanly
    m.wrongUids.forEach(function (id) {
      delete state.answers[id];
      delete state.checked[id];
    });
    state.submitted = false;
    state.mode = "practice";
    state.drill = { uids: m.wrongUids.slice(), index: 0 };
    save();
    renderStage();
  }

  /* --------------------------------------------------------------------------
     Event Delegation
     -------------------------------------------------------------------------- */
  function bindEvents() {
    $("btn-theme-top").addEventListener("click", function () {
      CORE.toggleTheme();
      syncThemeBtn();
    });

    $("btn-share-top").addEventListener("click", function () {
      CORE.shareLink({
        url: "./" + deck.slug,
        title: deck.title_full + " — Sinh học 11 Cuối HKI"
      });
    });

    $("btn-map-trigger").addEventListener("click", openDrawer);
    $("btn-close-drawer").addEventListener("click", closeDrawer);
    $("drawer-backdrop").addEventListener("click", function (e) {
      if (e.target === $("drawer-backdrop")) closeDrawer();
    });

    $("btn-submit-inline").addEventListener("click", submitDeck);
    $("btn-submit-drawer").addEventListener("click", submitDeck);
    $("btn-reset-drawer").addEventListener("click", function () {
      closeDrawer();
      openConfirm("Làm mới bài này?", "Toàn bộ đáp án đã chọn trong " + deck.short_code + " sẽ bị xóa để làm lại từ đầu.", function () {
        state = CORE.resetLessonState(deck);
        renderStage();
      });
    });

    $("btn-exit-drill").addEventListener("click", function () {
      state.drill = null;
      save();
      renderStage();
    });

    $("btn-prev-q").addEventListener("click", function () {
      var idx = getCurIndex();
      if (idx > 0) { setCurIndex(idx - 1); renderStage(); }
    });

    $("btn-next-q").addEventListener("click", function () {
      var qs = getActiveQuestions();
      var idx = getCurIndex();
      if (idx < qs.length - 1) { setCurIndex(idx + 1); renderStage(); }
    });

    $("btn-primary-reflex").addEventListener("click", function () {
      var act = $("btn-primary-reflex").getAttribute("data-reflex-action");
      var qs = getActiveQuestions();
      var idx = getCurIndex();
      var q = qs[idx];
      if (act === "check" && q) {
        state.checked[q.id] = true;
        save();
        renderStage();
      } else if (act === "next" && idx < qs.length - 1) {
        setCurIndex(idx + 1);
        renderStage();
      } else if (act === "submit") {
        submitDeck();
      }
    });

    $("btn-dialog-cancel").addEventListener("click", closeConfirm);
    $("btn-dialog-confirm").addEventListener("click", function () {
      var fn = pendingConfirm;
      closeConfirm();
      if (fn) fn();
    });

    $("btn-close-lightbox").addEventListener("click", closeLightbox);
    $("lightbox-backdrop").addEventListener("click", function (e) {
      if (e.target === $("lightbox-backdrop")) closeLightbox();
    });

    document.addEventListener("click", function (e) {
      var t = e.target;

      var zoomBtn = t.closest("[data-lightbox-zoom]");
      if (zoomBtn) {
        var z = zoomBtn.getAttribute("data-lightbox-zoom");
        var vp = $("lightbox-viewport");
        vp.className = "lightbox-viewport" + (z === "actual" ? " zoom-actual" : z === "zoom180" ? " zoom-180" : "");
        document.querySelectorAll("[data-lightbox-zoom]").forEach(function (b) {
          b.classList.toggle("is-active", b === zoomBtn);
        });
        return;
      }

      var zoomImg = t.closest("img[data-zoom-src]");
      if (zoomImg) {
        openLightbox(
          zoomImg.getAttribute("data-zoom-src"),
          Number(zoomImg.getAttribute("data-zoom-w") || 0),
          Number(zoomImg.getAttribute("data-zoom-h") || 0),
          zoomImg.alt
        );
        return;
      }

      var jumpPart = t.closest("[data-jump-part]");
      if (jumpPart) {
        setCurIndex(Number(jumpPart.getAttribute("data-jump-part")));
        renderStage();
        return;
      }

      var modeBtn = t.closest("[data-set-mode]");
      if (modeBtn) {
        state.mode = modeBtn.getAttribute("data-set-mode");
        save();
        renderStage();
        return;
      }

      var flagBtn = t.closest("#btn-flag-q");
      if (flagBtn) {
        var q = getActiveQuestions()[getCurIndex()];
        if (q) {
          state.flags[q.id] = !state.flags[q.id];
          save();
          renderStage();
        }
        return;
      }

      var mcqBtn = t.closest("[data-pick-mcq]");
      if (mcqBtn && !mcqBtn.disabled) {
        var qm = getActiveQuestions()[getCurIndex()];
        if (qm) {
          state.answers[qm.id] = mcqBtn.getAttribute("data-pick-mcq");
          save();
          renderStage();
        }
        return;
      }

      var tfBtn = t.closest("[data-pick-tf]");
      if (tfBtn && !tfBtn.disabled) {
        var qt = getActiveQuestions()[getCurIndex()];
        if (qt) {
          var parts = tfBtn.getAttribute("data-pick-tf").split(":");
          if (!state.answers[qt.id] || typeof state.answers[qt.id] !== "object") state.answers[qt.id] = {};
          state.answers[qt.id][parts[0]] = parts[1] === "true";
          save();
          renderStage();
        }
        return;
      }

      var jumpCell = t.closest("[data-jump-idx]");
      if (jumpCell) {
        setCurIndex(Number(jumpCell.getAttribute("data-jump-idx")));
        closeDrawer();
        renderStage();
        return;
      }

      var revFilterBtn = t.closest("[data-rev-filter]");
      if (revFilterBtn) {
        reviewFilter = revFilterBtn.getAttribute("data-rev-filter");
        renderResults();
        return;
      }

      if (t.closest("#btn-res-retry-wrong")) {
        startWrongDrill();
        return;
      }

      if (t.closest("#btn-res-reset")) {
        state = CORE.resetLessonState(deck);
        renderStage();
        return;
      }
    });

    // Keyboard shortcuts
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        if (!$("lightbox-backdrop").hidden) { closeLightbox(); return; }
        if (!$("drawer-backdrop").hidden) { closeDrawer(); return; }
        if (!$("dialog-backdrop").hidden) { closeConfirm(); return; }
      }
      if ($("focus-main").hidden || !$("lightbox-backdrop").hidden || !$("drawer-backdrop").hidden) return;
      var tag = document.activeElement ? document.activeElement.tagName : "";
      var qs = getActiveQuestions();
      var idx = getCurIndex();
      var q = qs[idx];
      if (!q) return;

      if (tag === "INPUT" || tag === "TEXTAREA") {
        if (e.key === "Enter" && state.mode === "practice" && !state.checked[q.id]) {
          state.checked[q.id] = true;
          save();
          renderStage();
        }
        return;
      }

      if (e.key === "ArrowLeft" && idx > 0) {
        setCurIndex(idx - 1);
        renderStage();
      } else if (e.key === "ArrowRight" && idx < qs.length - 1) {
        setCurIndex(idx + 1);
        renderStage();
      } else if (e.key === "Enter") {
        $("btn-primary-reflex").click();
      } else if (q.type === "mcq" && !state.checked[q.id] && !state.submitted) {
        var km = { "1": "A", "2": "B", "3": "C", "4": "D", a: "A", b: "B", c: "C", d: "D" };
        var letter = km[e.key.toLowerCase()];
        if (letter && q.options[letter]) {
          state.answers[q.id] = letter;
          save();
          renderStage();
        }
      }
    });
  }

  // Handle URL params (?view=results, ?retry=wrong)
  bindEvents();
  var params = new URLSearchParams(window.location.search);
  if (params.get("retry") === "wrong") {
    startWrongDrill();
  } else if (params.get("view") === "results" && state.submitted) {
    renderResults();
  } else {
    renderStage();
  }
})();
