/* 動画で学ぼう！法定研修 ― 講師紹介のページ
   講師（data/videos.js の lecturers）ごとに、写真・肩書き・プロフィールと、
   担当している動画（videos の lecturer で自動で集める）を並べる。 */
(function () {
  "use strict";
  var D = window.ZV_DATA;
  if (!D) return;
  var $ = function (s) { return document.querySelector(s); };
  var esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  var TBD = function (s) { return '<span class="tbd">' + s + "</span>"; };
  var pad = function (n) { return (n < 10 ? "0" : "") + n; };
  var timeJa = function (v) { return v.min != null && v.sec != null ? v.min + "分" + pad(v.sec) + "秒" : TBD("長さ確認中"); };
  var topicById = {};
  D.topics.forEach(function (t, i) { t.order = i; topicById[t.id] = t; });
  var lecturers = D.lecturers || [];
  var byOrder = function (a, b) { return topicById[a.topic].order - topicById[b.topic].order; };
  var videosOf = function (id) { return D.videos.filter(function (v) { return v.lecturer === id; }).sort(byOrder); };

  var vlist = function (list) {
    return '<ul class="tvideos">' + list.map(function (v) {
      return '<li><span class="tvideos__theme">' + esc(topicById[v.topic].short) + '</span>' +
        '<span class="tvideos__title">' + esc(v.title) + '</span>' +
        '<span class="tvideos__time">' + timeJa(v) + "</span></li>";
    }).join("") + "</ul>";
  };
  var field = function (val, fallback) { return val ? esc(val) : TBD(fallback); };
  /* 肩書きは「法人名 事業所・役職」。法人名を1行目に分けて、事業所名が途中で切れないようにする */
  var roleHtml = function (r) {
    if (!r) return TBD("肩書き（確認中）");
    var i = r.indexOf(" ");
    return i < 0 ? esc(r) : '<span class="tcard__org">' + esc(r.slice(0, i)) + "</span>" + esc(r.slice(i + 1));
  };

  $("#tlist").innerHTML = lecturers.map(function (t, i) {
    var mine = videosOf(t.id);
    var photo = t.photo
      ? '<img src="' + esc(t.photo) + '" alt="' + esc(t.name || "講師") + 'の写真" width="600" height="800" loading="lazy" decoding="async">'
      : '<span class="tcard__nophoto" aria-hidden="true"><span>写真準備中</span></span>';
    return '<article class="tcard" id="' + esc(t.id) + '">' +
      '<div class="tcard__photo">' + photo + "</div>" +
      '<div class="tcard__body">' +
        '<p class="tcard__no en" aria-hidden="true">' + pad(i + 1) + "</p>" +
        '<p class="tcard__role">' + roleHtml(t.role) + "</p>" +
        '<h2 class="tcard__name">' + field(t.name, "講師名（確認中）") + "</h2>" +
        (t.kana ? '<p class="tcard__kana">' + esc(t.kana) + "</p>" : "") +
        (t.check ? '<p class="tcard__check tbd">' + esc(t.check) + "</p>" : "") +
        '<h3 class="tcard__h">担当している動画<small>' + mine.length + "本</small></h3>" +
        (mine.length ? vlist(mine) : '<p class="tbd">確認中</p>') +
        '<dl class="tcard__prof">' +
          "<div><dt>資格</dt><dd>" + field(t.license, "確認中") + "</dd></div>" +
          "<div><dt>経歴</dt><dd>" + field(t.career, "確認中") + "</dd></div>" +
        "</dl>" +
        '<p class="tcard__msg">' + field(t.message, "受講される方へのひとこと（講師ご本人の言葉で入ります）") + "</p>" +
      "</div>" +
    "</article>";
  }).join("");

  /* 講師がまだ分からない動画 */
  var known = {};
  lecturers.forEach(function (t) { known[t.id] = true; });
  var rest = D.videos.filter(function (v) { return !known[v.lecturer]; }).sort(byOrder);
  $("#tunknown").innerHTML = rest.length
    ? '<div class="tunknown"><h2 class="tunknown__h">講師を確認中の動画<small>' + rest.length + "本</small></h2>" +
      '<p class="tbd">どの講師の動画か、協会に確認しています。</p>' + vlist(rest) + "</div>"
    : "";

  var y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();
})();
