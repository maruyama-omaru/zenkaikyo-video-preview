/* 動画で学ぼう！法定研修 ― 画面の動き
   ・動画一覧をサービスの種類で絞り込む（?s=houmon のように URL でも開ける）
   ・サンプルの横めくりと再生の枠、研修項目×サービスの表、動画のカード
   ・数（テーマ・本数・合計時間）は data/videos.js から数える（数を直すのはデータだけ） */
(function () {
  "use strict";
  var D = window.ZV_DATA;
  if (!D) return;

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  var TBD = function (s) { return '<span class="tbd">' + s + "</span>"; };
  var pad = function (n) { return (n < 10 ? "0" : "") + n; };
  var known = function (v) { return v.min != null && v.sec != null; };
  var secOf = function (v) { return known(v) ? v.min * 60 + v.sec : 0; };
  var timeJa = function (v) { return known(v) ? v.min + "分" + pad(v.sec) + "秒" : TBD("確認中"); };
  var hm = function (total) {
    var m = Math.round(total / 60), h = Math.floor(m / 60);
    m = m % 60;
    return h ? "約" + h + "時間" + (m ? m + "分" : "") : "約" + m + "分";
  };
  /* 合計の時間（長さが分からない動画は数えずに、その本数を添える） */
  var total = function (list) {
    var sec = 0, unknown = 0;
    list.forEach(function (v) { if (known(v)) sec += secOf(v); else unknown++; });
    return { text: hm(sec), sec: sec, unknown: unknown };
  };

  /* 講師（名前が決まっていれば講師紹介のページへのリンク） */
  var lecById = {};
  (D.lecturers || []).forEach(function (t) { lecById[t.id] = t; });
  var lecName = function (v) {
    var t = lecById[v.lecturer];
    return t && t.name ? '<a class="text-link" href="teachers.html#' + esc(t.id) + '">' + esc(t.name) + "</a>" : TBD("確認中");
  };

  var topicById = {};
  D.topics.forEach(function (t, i) { t.order = i; topicById[t.id] = t; });
  var serviceById = {};
  D.services.forEach(function (s) { serviceById[s.id] = s; });
  var videosOfTopic = function (id) { return D.videos.filter(function (v) { return v.topic === id; }); };
  /* いまページに載っている動画（確認中のものを除く） */
  var official = D.videos.filter(function (v) { return !v.confirm; });
  var pending = D.videos.length - official.length;
  var officialTopics = D.topics.filter(function (t) {
    return official.some(function (v) { return v.topic === t.id; });
  });

  /* ---------- 冒頭の数 ---------- */
  $$('[data-count="topics"]').forEach(function (el) { el.textContent = officialTopics.length; });
  $$('[data-count="samples"]').forEach(function (el) { el.textContent = (D.samples || []).length; });
  $$('[data-count="videos"]').forEach(function (el) { el.textContent = official.length; });

  /* ---------- 絞り込み ---------- */
  var state = { s: "all" };
  var params = new URLSearchParams(location.search);
  if (params.get("s") && serviceById[params.get("s")]) state.s = params.get("s");

  var chips = $("#chips");
  var chipHtml = '<button type="button" class="chip" data-s="all">すべて</button>';
  D.services.forEach(function (s) {
    chipHtml += '<button type="button" class="chip" data-s="' + s.id + '">' + esc(s.short) + "</button>";
  });
  chips.innerHTML = chipHtml;
  chips.addEventListener("click", function (e) {
    var b = e.target.closest(".chip");
    if (!b) return;
    state.s = b.getAttribute("data-s");
    var u = new URL(location.href);
    if (state.s === "all") u.searchParams.delete("s"); else u.searchParams.set("s", state.s);
    history.replaceState(null, "", u.pathname + u.search + u.hash);
    render();
  });

  /* いま選んでいるサービスで、見せる動画と、動画がまだない研修を決める
     needed … そのサービスで必要な研修（◎ 義務を先に、つぎに ○ 情報公表の項目）
     others … それ以外のテーマの動画 */
  var isVisit = function (s) { return s === "houmon" || s === "tsusho"; };
  function pick() {
    if (state.s === "all") {
      return { videos: D.videos.slice(), others: [], needed: null, missing: [] };
    }
    var s = state.s;
    var needed = D.topics.filter(function (t) { return t.req[s]; });
    needed.sort(function (a, b) {
      var ra = a.req[s] === "◎" ? 0 : 1, rb = b.req[s] === "◎" ? 0 : 1;
      return ra - rb || a.order - b.order;
    });
    var rest = D.topics.filter(function (t) { return !t.req[s]; });
    var of = function (list) {
      var out = [];
      list.forEach(function (t) { out = out.concat(videosOfTopic(t.id)); });
      return out;
    };
    var missing = needed.filter(function (t) { return !videosOfTopic(t.id).length; });
    return { videos: of(needed), others: of(rest), needed: needed, missing: missing };
  }

  var faceHtml = function (id) {
    var t = D.lecturers.filter(function (x) { return x.id === id; })[0];
    return t && t.photo ? '<img class="face" src="' + esc(t.photo) + '" alt="" width="64" height="64" loading="lazy" decoding="async">' : '<span class="face face--none" aria-hidden="true"></span>';
  };
  /* 「食中／毒」のように、言葉の途中で改行させない */
  var nb = function (s) { return esc(s).replace(/食中毒編?|例外3原則|プライバシー編?|保護|ターミナル|ケア編?|ハラスメント|防止編?|要介護度|進行予防編|その[12]/g, '<span class="nb">$&</span>'); };
  var WHAT = { "◎": "義務", "○": "情報公表の項目" };

  /* 研修項目×サービスの表。サービスを選ぶと、必要な研修だけにしぼり、その列を色で示す */
  function tableHtml(p) {
    var s = state.s, on = !!p.needed;
    var rows = (p.needed || D.topics).map(function (t) {
      var vs = videosOfTopic(t.id), h = '<tr><th scope="row">' + nb(t.short) + "</th>";
      if (Object.keys(t.req).length) {
        D.services.forEach(function (x) {
          var m = t.req[x.id] || "";
          h += '<td class="reqt__m' + (m === "◎" ? " must" : m ? "" : " none") + (x.id === s ? " is-on" : "") + '">' +
            (m ? '<span aria-hidden="true">' + m + "</span>" : "") + '<span class="sr-only">' + (WHAT[m] || "なし") + "</span></td>";
        });
      } else {
        h += '<td class="reqt__all" colspan="' + D.services.length + '">' + esc(t.duty || "スキルアップ研修") + "</td>";
      }
      return h + '<td class="reqt__v">' + (vs.length ? vs.map(function (v) {
        return '<span class="reqt__line"><span class="reqt__t">' + nb(v.title) + "</span>" + (on ? "" : "<span>" + lecName(v) + "</span>") + "<time>" + timeJa(v) + "</time></span>";
      }).join("") : '<span class="reqt__no">動画はまだありません</span>') + "</td></tr>";
    }).join("");
    return '<div class="reqt-wrap"><p class="reqt-key"><b>◎</b> 義務　<b>○</b> 情報公表の項目</p>' +
      (on ? "" : '<p class="reqt-hint">サービスを選ぶと、必要な研修と動画の内容が出ます。</p>') +
      '<table class="reqt' + (on ? " has-s" : "") + '"><thead><tr><th scope="col">研修項目</th>' +
      D.services.map(function (x) { return '<th scope="col" class="reqt__s' + (x.id === s ? " is-on" : "") + '"><span>' + esc(x.short) + "</span></th>"; }).join("") +
      '<th scope="col" class="reqt__v">' + (on ? "動画・長さ" : "動画・講師・長さ") + "</th></tr></thead><tbody>" + rows + "</tbody></table></div>";
  }

  /* 表の下の、動画のカード（サムネ・題名・講師・長さ・特徴） */
  function cardHtml(v) {
    var t = topicById[v.topic], tag = t.duty || (v.skill ? "スキルアップ研修" : "");
    return '<li class="vcard"><img src="' + esc(v.img) + '" alt="" width="640" height="360" loading="lazy" decoding="async">' +
        '<div class="vcard__m"><b>' + nb(v.title) + (v.confirm ? TBD("（載せるか確認中）") : "") + '</b><span><span class="sr-only">講師 </span>' + lecName(v) + '</span><span class="vcard__time"><span class="sr-only">全編の長さ </span>' + timeJa(v) + "</span></div>" +
        "<p>" + nb(v.about) + (tag ? "<small>" + esc(tag) + "</small>" : "") + "</p></li>";
  }
  function cardsHtml(title, count, often, note, videos, missing, fold) {
    if (!videos.length && !missing.length) return "";
    var cards = '<ul class="vcards">' + videos.map(cardHtml).join("") + "</ul>";
    if (fold) return '<details class="vgroup vmore"><summary><span class="vmore__t">' + title + "<small>" + count + '</small></span><span class="matrix__icon" aria-hidden="true"></span></summary><p>' + note + "</p>" + cards + "</details>";
    return '<section class="vgroup"><div class="vgroup__h' + (often ? " must" : "") + '"><h4>' + title + "<small>" + count + "</small></h4>" + (often ? '<b class="often">' + often + "</b>" : "") + (note ? "<p>" + note + "</p>" : "") + "</div>" +
      (videos.length ? cards : "") +
      (missing.length ? '<p class="vgroup__no">動画がまだない項目：' + missing.map(function (t) { return esc(t.short); }).join("、") + "</p>" : "") + "</section>";
  }

  /* 特徴の絵：講師の顔と、テーマの名前（どちらもデータから作る） */
  $("#feat-faces").innerHTML = D.lecturers.filter(function (t) { return t.photo; }).map(function (t) { return faceHtml(t.id); }).join("");
  $("#feat-topics").innerHTML = officialTopics.slice().sort(function (a, b) { return b.short.length - a.short.length; }).map(function (t, i, l) { return i % 2 ? l[l.length - 1 - (i - 1) / 2] : l[i / 2]; }).map(function (t) { return "<span>" + esc(t.short) + "</span>"; }).join("");

  function render() {
    $$(".chip", chips).forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-s") === state.s));
    });

    var p = pick(), tt = total(p.videos), sm = $("#summary"), toc = $("#toc");
    if (!p.needed) {
      sm.innerHTML = "";
      toc.innerHTML = tableHtml(p) + cardsHtml("動画の内容を見る", p.videos.length + "本", "", officialTopics.length + "テーマ、合計" + tt.text + "です。", p.videos, [], true);
    } else {
      var covered = p.needed.length - p.missing.length;
      sm.innerHTML = '<p class="answer">' + esc(serviceById[state.s].name) + "で必要な研修は、<span>" + p.needed.length + "項目。</span></p>" +
        "<p>" + (p.missing.length ? "このうち" + covered + "項目を、" : "すべてを、") + p.videos.length + "本・" + tt.text + "の動画で受講できます。</p>";
      var by = function (mark) {
        var f = function (t) { return t.req[state.s] === mark; };
        return { n: p.needed.filter(f).length, v: p.videos.filter(function (v) { return f(topicById[v.topic]); }), m: p.missing.filter(f) };
      };
      var must = by("◎"), pub = by("○");
      toc.innerHTML = tableHtml(p) +
        cardsHtml("◎ 義務の研修", must.n + "項目", isVisit(state.s) ? "年1回以上" : "年2回以上", isVisit(state.s)
          ? "虐待防止は、新しく採用したときにも必ず行います。"
          : "新しく採用したときにも行います。", must.v, must.m) +
        cardsHtml("○ 情報公表の項目", pub.n + "項目", "", "国の「介護サービス情報の公表」で、研修の実施記録を報告・公表する項目です。", pub.v, pub.m) +
        cardsHtml("そのほかの動画", p.others.length + "本", "", "必要な研修のほかに、受講できる動画です。", p.others, [], true);
    }
  }

  /* ---------- サンプル（横めくり） ---------- */
  var videoBySample = {};
  D.videos.forEach(function (v) { if (v.sample) videoBySample[v.sample] = v; });
  var sl = $("#samples");
  sl.innerHTML = (D.samples || []).map(function (x) {
    var v = videoBySample[x.sample], t = lecById[v.lecturer];
    return '<li><button type="button" class="sample" data-id="' + esc(x.sample) + '">' +
      '<span class="sample__img"><img src="' + esc(x.img) + '" alt="" width="640" height="360" loading="lazy" decoding="async">' +
      '<span class="sample__play" aria-hidden="true"></span></span>' +
      '<span class="sample__t">' + esc(v.title) + '<span class="sr-only">のサンプルを見る</span></span>' +
      '<span class="sample__who">講師：' + (t && t.name ? esc(t.name) : TBD("確認中")) + "</span></button></li>";
  }).join("");

  var prev = $("#samples-prev"), next = $("#samples-next");
  var setNav = function () {
    prev.disabled = sl.scrollLeft <= 2;
    next.disabled = sl.scrollLeft >= sl.scrollWidth - sl.clientWidth - 2;
  };
  var move = function (dir) {
    var li = sl.children;
    var step = li.length > 1 ? li[1].offsetLeft - li[0].offsetLeft : sl.clientWidth;
    var calm = window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches;
    sl.scrollBy({ left: dir * step, behavior: calm ? "auto" : "smooth" });
  };
  prev.addEventListener("click", function () { move(-1); });
  next.addEventListener("click", function () { move(1); });
  sl.addEventListener("scroll", setNav, { passive: true });
  window.addEventListener("resize", setNav);
  setNav();

  /* ---------- サンプル動画の枠 ---------- */
  var dlg = $("#player");
  sl.addEventListener("click", function (e) {
    var b = e.target.closest(".sample");
    if (!b) return;
    var v = videoBySample[b.getAttribute("data-id")];
    $("#player-h").textContent = v.title + "（サンプル）";
    $("#player-body").innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + encodeURIComponent(v.sample) +
      '?autoplay=1&amp;rel=0" title="' + esc(v.title) + '（サンプル）" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>';
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
  });
  var closeDlg = function () { $("#player-body").innerHTML = ""; if (dlg.close) dlg.close(); else dlg.removeAttribute("open"); };
  $("#player-close").addEventListener("click", closeDlg);
  dlg.addEventListener("click", function (e) { if (e.target === dlg) closeDlg(); });
  dlg.addEventListener("close", function () { $("#player-body").innerHTML = ""; });

  /* ---------- 講師の欄（トップ）：講師ごとに写真・名前・担当テーマ ---------- */
  var tl = $("#teachers-list");
  if (tl) {
    tl.innerHTML = (D.lecturers || []).map(function (t) {
      var themes = [];
      D.topics.forEach(function (x) { /* 講師紹介のページと同じ、研修項目の順 */
        if (videosOfTopic(x.id).some(function (v) { return v.lecturer === t.id; })) themes.push(x.short);
      });
      var img = t.photo
        ? '<img class="teachers__img" src="' + esc(t.photo) + '" alt="" width="320" height="320" loading="lazy" decoding="async">'
        : '<span class="teachers__photo" aria-hidden="true"></span>';
      return '<li><a class="teachers__link" href="teachers.html#' + esc(t.id) + '">' + img +
        '<p class="teachers__name">' + (t.name ? esc(t.name) : TBD("講師名（確認中）")) + "</p>" +
        '<p class="teachers__theme">担当：' + esc(themes.join("・")) + "</p></a></li>";
    }).join("");
  }

  /* ---------- フッターの年（自動） ---------- */
  var y = $("#year");
  if (y) y.textContent = new Date().getFullYear();

  render();
})();
