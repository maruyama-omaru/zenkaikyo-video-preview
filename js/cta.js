/* 動画で学ぼう！法定研修 ― 上の帯の線と、スマホで画面の下に固定する LINE のボタン（全ページ共通） */
(function () {
  "use strict";
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };

  var header = document.querySelector(".site-header");
  var onScroll = function () { header.classList.toggle("is-scrolled", window.scrollY > 8); };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* 固定ボタンを出さない所：ページの中の LINE のボタンが見えている間（同じボタンが並ばないように）、
     お問い合わせのフォームを書いている間、フッター */
  var bar = document.getElementById("sticky-cta");
  if (!bar || !("IntersectionObserver" in window)) return;
  var targets = $$('main .btn[href*="lin.ee"], .form-frame, .site-footer'), seen = [];
  var io = new IntersectionObserver(function (ents) {
    ents.forEach(function (en) { seen[targets.indexOf(en.target)] = en.isIntersecting; });
    var on = !seen.some(Boolean);
    bar.classList.toggle("is-on", on);
    bar.setAttribute("aria-hidden", String(!on));
    bar.querySelector("a").tabIndex = on ? 0 : -1;
  });
  targets.forEach(function (t) { io.observe(t); });
})();
