/* ==========================================================================
   BIOSPHERE ATELIER — LOBBY CONTROLLER (index.html)
   4 Independent Lessons (Bài 6, 8, 9, 10) + 1 Full Synthesis Deck (54 Qs)
   ========================================================================== */
(function () {
  "use strict";

  var CORE = window.BIO_CORE;
  if (!CORE) return;

  function syncThemeBtn() {
    var btn = document.getElementById("btn-theme-lobby");
    if (!btn) return;
    var t = CORE.getTheme();
    btn.innerHTML = CORE.themeIconSvg(t) + "<span>" + (t === "dark" ? "Sáng" : "Tối") + "</span>";
    btn.setAttribute("aria-label", t === "dark" ? "Chuyển sang giao diện Sáng" : "Chuyển sang giao diện Tối");
  }

  function renderLobby() {
    syncThemeBtn();
    var decks = CORE.getDecks();
    var grid = document.getElementById("specimen-plates-grid");
    var ledgerList = document.getElementById("independent-ledger-list");
    var ledgerCaption = document.getElementById("overall-stat-caption");
    var notesEl = document.getElementById("plates-note");
    if (!grid) return;

    var completedLessons = 0;
    var startedLessons = 0;
    var cardsHtml = [];
    var ledgerRowsHtml = [];
    var noteParts = [];

    for (var i = 0; i < decks.length; i++) {
      var deck = decks[i];
      var state = CORE.loadLessonState(deck);
      var m = CORE.computeLessonMetrics(deck, state);

      if (!deck.isFullDeck) {
        if (state.submitted) completedLessons++;
        if (m.touchedCount > 0 || state.submitted) startedLessons++;
        noteParts.push(deck.short_code + " (" + m.total + " câu)");
      }

      var pct = m.total > 0 ? Math.round((m.answeredCount / m.total) * 100) : 0;
      var statusLeft = "Chưa bắt đầu";
      var statusRight = "0 / " + m.total + " câu";
      var ledgerStatus = "0 / " + m.total + " câu";
      var primaryLabel = deck.isFullDeck ? "Làm đề tổng hợp 54 câu" : "Bắt đầu " + deck.short_code;
      var primaryHref = "./" + deck.slug;

      if (state.submitted) {
        statusLeft = "Đã nộp · " + CORE.formatViNumber(m.score10, 2) + "/10 đ (" + m.correctTotal + "/" + m.total + " câu)";
        statusRight = m.wrongUids.length === 0 ? "Đạt 100%" : m.wrongUids.length + " câu cần ôn";
        ledgerStatus = CORE.formatViNumber(m.score10, 2) + "/10 đ";
        primaryLabel = m.wrongUids.length === 0 ? "Xem lại bài (100%)" : "Mở lại " + deck.short_code;
      } else if (m.answeredCount > 0) {
        statusLeft = state.drill ? "Đang luyện câu sai" : "Đang làm dở";
        statusRight = m.answeredCount + " / " + m.total + " câu";
        ledgerStatus = "Đã làm " + m.answeredCount + "/" + m.total;
        primaryLabel = "Làm tiếp (" + m.answeredCount + "/" + m.total + ")";
      } else if (m.partialCount > 0) {
        statusLeft = "Đang chọn dở Đ/S";
        statusRight = m.partialCount + " câu chọn dở";
        ledgerStatus = "Chọn dở " + m.partialCount + " câu";
        primaryLabel = "Làm tiếp " + deck.short_code;
      }

      if (!deck.isFullDeck) {
        ledgerRowsHtml.push(
          '<a class="ledger-lesson-row" href="' + CORE.escapeHtml(primaryHref) + '">' +
            '<span class="ledger-lesson-name">' + CORE.escapeHtml(deck.short_code) + " · " + CORE.escapeHtml(deck.short_name) + "</span>" +
            '<span class="ledger-lesson-right">' +
              '<span class="ledger-lesson-val' + (state.submitted ? " is-done" : m.touchedCount > 0 ? " is-active" : "") + '">' +
                CORE.escapeHtml(ledgerStatus) +
              "</span>" +
              '<span class="ledger-chevron" aria-hidden="true">›</span>' +
            "</span>" +
          "</a>"
        );
      }

      var partChips = [];
      if (m.mcqTotal > 0) partChips.push('<span class="part-chip">Phần I: ' + m.mcqTotal + " ABCD</span>");
      if (m.tfTotal > 0) partChips.push('<span class="part-chip">Phần II: ' + m.tfTotal + " Đ/S (" + m.tfSubTotal + " ý)</span>");
      if (m.shortTotal > 0) partChips.push('<span class="part-chip">' + (m.tfTotal > 0 ? "Phần III: " : "Phần II: ") + m.shortTotal + " Trả lời ngắn</span>");

      var secondaryButtons = [];
      if (state.submitted) {
        secondaryButtons.push(
          '<a class="btn-results-plate" href="./' + CORE.escapeHtml(deck.slug) + '?view=results">Bảng kết quả</a>'
        );
        if (m.wrongUids.length > 0) {
          secondaryButtons.push(
            '<a class="btn-retry-plate" href="./' + CORE.escapeHtml(deck.slug) + '?retry=wrong">Luyện riêng ' + m.wrongUids.length + " câu sai</a>"
          );
        }
      } else if (m.checkedWrongUids.length > 0) {
        secondaryButtons.push(
          '<a class="btn-retry-plate" href="./' + CORE.escapeHtml(deck.slug) + '?retry=wrong">Luyện ' + m.checkedWrongUids.length + " câu vừa sai</a>"
        );
      }

      cardsHtml.push(
        '<article class="specimen-plate' + (deck.isFullDeck ? " is-full-deck" : "") + '" data-lesson-card="' + CORE.escapeHtml(deck.id) + '">' +
          '<div class="plate-top-group">' +
            '<div class="plate-header">' +
              '<span class="plate-badge">' + CORE.escapeHtml((deck.isFullDeck ? deck.tag : deck.short_code + " · " + deck.tag).toUpperCase()) + "</span>" +
              '<span class="plate-count-pill">' + m.total + " câu</span>" +
            "</div>" +
            '<div class="plate-illustration">' + CORE.getBioSvg(deck.id) + "</div>" +
            '<h2 class="plate-title">' + CORE.escapeHtml(deck.title_full) + "</h2>" +
            '<p class="plate-desc">' + CORE.escapeHtml(deck.subtitle) + "</p>" +
            '<div class="plate-parts-breakdown">' + partChips.join("") + "</div>" +
          "</div>" +
          '<div class="plate-bottom-group">' +
            '<div class="plate-progress-box">' +
              '<div class="plate-progress-meta">' +
                "<span>" + CORE.escapeHtml(statusLeft) + "</span>" +
                '<span class="plate-progress-right">' + CORE.escapeHtml(statusRight) + "</span>" +
              "</div>" +
              '<div class="plate-vein-bar"><div class="plate-vein-fill" style="width:' + pct + '%"></div></div>' +
            "</div>" +
            '<div class="plate-actions">' +
              '<div class="plate-primary-row">' +
                '<a class="btn-open-plate" href="' + CORE.escapeHtml(primaryHref) + '">' + CORE.escapeHtml(primaryLabel) + "</a>" +
                '<button type="button" class="btn-share-plate" data-share-lesson="' + CORE.escapeHtml(deck.slug) + '" data-share-title="' + CORE.escapeHtml(deck.title_full + " — Sinh học 11 Cuối HKI") + '" aria-label="Chia sẻ ' + CORE.escapeHtml(deck.title_full) + '">' +
                  '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.59 13.51l6.83 3.98M15.41 6.51l-6.82 3.98"/></svg>' +
                  "<span>Chia sẻ</span>" +
                "</button>" +
              "</div>" +
              (secondaryButtons.length > 0 ? '<div class="plate-secondary-row">' + secondaryButtons.join("") + "</div>" : "") +
            "</div>" +
          "</div>" +
        "</article>"
      );
    }

    grid.innerHTML = cardsHtml.join("");
    if (ledgerList) ledgerList.innerHTML = ledgerRowsHtml.join("");
    if (notesEl) notesEl.textContent = noteParts.join(" · ");
    if (ledgerCaption) {
      if (startedLessons === 0) {
        ledgerCaption.textContent = "Mỗi bài lưu tiến độ và chấm điểm (Đ/S lũy tiến 0,1–0,25–0,5–1,0) độc lập ngay trên máy.";
      } else {
        ledgerCaption.textContent = "Đã mở " + startedLessons + "/4 bài · Hoàn tất nộp " + completedLessons + "/4 bài.";
      }
    }
  }

  function bindEvents() {
    var themeBtn = document.getElementById("btn-theme-lobby");
    if (themeBtn) {
      themeBtn.addEventListener("click", function () {
        CORE.toggleTheme();
        syncThemeBtn();
      });
    }

    var shareLobby = document.getElementById("btn-share-lobby");
    if (shareLobby) {
      shareLobby.addEventListener("click", function () {
        CORE.shareLink({
          url: "./index.html",
          title: "BIOSPHERE 11 — Ôn tập Trắc nghiệm Cuối HKI Sinh học 11"
        });
      });
    }

    document.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-share-lesson]");
      if (!btn) return;
      CORE.shareLink({
        url: "./" + btn.getAttribute("data-share-lesson"),
        title: btn.getAttribute("data-share-title")
      });
    });
  }

  bindEvents();
  renderLobby();
})();
