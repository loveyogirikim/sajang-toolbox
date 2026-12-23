/* 3분 AI 브리핑 — ai-toolguide 최신 실무 글을 3줄 요약·복붙 요청문 카드로 보여 준다.
 * 화면은 textContent로만 그리고, 내용은 data/briefing.json에서 읽는다(hub.js와 같은 규칙). */
(function () {
  "use strict";
  var U = window.UI, el = U.el, $ = U.$;

  function safeHttps(u) {
    var s = String(u || "").trim();
    if (/^https:\/\/[^\s"'<>]+$/i.test(s)) return s;
    return null;
  }

  function card(item) {
    var art = el("article", "brief-card");
    var url = safeHttps(item.url);

    var top = el("div", "brief-top");
    top.appendChild(el("span", "brief-tag", item.label || "AI 브리핑"));
    top.appendChild(el("span", "brief-date", item.date || ""));
    art.appendChild(top);

    /* 원문 글 제목은 화면에 직접 보여 준다 — 링크가 있으면 제목 자체가 원문 링크 */
    if (item.source) {
      var origin = el("p", "brief-origin");
      origin.appendChild(el("span", "brief-origin-label", "원문 글"));
      if (url) {
        var titleLink = el("a", "brief-origin-link", item.source);
        titleLink.href = url;
        titleLink.target = "_blank";
        titleLink.rel = "noopener";
        titleLink.setAttribute("aria-label", item.source + " — 새 창에서 열기");
        origin.appendChild(titleLink);
      } else {
        origin.appendChild(el("span", "brief-origin-title", item.source));
      }
      art.appendChild(origin);
    }

    art.appendChild(el("h3", "brief-hook", item.hook || ""));

    var ol = el("ol", "brief-points");
    (item.points || []).forEach(function (p, i) {
      var li = el("li");
      li.appendChild(el("span", "brief-num", "0" + (i + 1)));
      li.appendChild(el("p", null, p));
      ol.appendChild(li);
    });
    art.appendChild(ol);

    var box = el("div", "brief-prompt");
    var head = el("div", "brief-prompt-head");
    var label = item.promptLabel || "바로 써 볼 요청문";
    head.appendChild(el("span", "brief-prompt-label", label));
    var btn = el("button", "btn btn-small brief-copy", "복사");
    btn.type = "button";
    btn.setAttribute("aria-label", label + " 복사");
    btn.addEventListener("click", function () {
      U.copyText(item.prompt || "").then(function () {
        U.flash(btn, "복사됐어요");
      }, function () {
        U.flash(btn, "복사 실패 — 글을 길게 눌러 복사해 주세요");
      });
    });
    head.appendChild(btn);
    box.appendChild(head);
    if (item.promptHint) box.appendChild(el("p", "brief-prompt-hint", item.promptHint));
    box.appendChild(el("p", "brief-prompt-text", item.prompt || ""));
    art.appendChild(box);

    art.appendChild(el("p", "brief-safety", item.safety || ""));

    var foot = el("div", "brief-foot");
    foot.appendChild(el("span", "brief-note", "AI 초안 · 사람 최종 확인"));
    if (url) {
      var a = el("a", "brief-source", "원문 보기 (새 창)");
      a.href = url;
      a.target = "_blank";
      a.rel = "noopener";
      a.setAttribute("aria-label", (item.source || "원문") + " — 새 창에서 열기");
      foot.appendChild(a);
    }
    art.appendChild(foot);
    return art;
  }

  function render(data) {
    var box = $("briefing-cards");
    box.textContent = "";
    var items = (data && data.items) || [];
    items.forEach(function (it) { box.appendChild(card(it)); });
    if ($("brief-count")) $("brief-count").textContent = items.length + "편";
    if ($("brief-updated")) $("brief-updated").textContent = data && data.updated ? "최신 글 기준 " + data.updated : "";
  }

  var box = $("briefing-cards");
  if (!box) return;
  fetch("data/briefing.json")
    .then(function (r) { if (!r.ok) throw new Error("briefing " + r.status); return r.json(); })
    .then(render)
    .catch(function () {
      box.textContent = "";
      box.appendChild(el("p", "muted", "브리핑을 불러오지 못했어요. 새로고침해 주세요."));
    });
})();
