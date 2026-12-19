/* 動画で学ぼう！法定研修 ― 画面の動き
   ・動画一覧をサービスの種類で絞り込む（?s=houmon のように URL でも開ける）
   ・カード／一覧表の切り替え、対応表、サンプル動画の枠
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
  var timeNum = function (v) { return known(v) ? v.min + ":" + pad(v.sec) : TBD("確認中"); };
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
  /* まとめの大きい数字用（例：2時間41分 → 「2<small>時間</small>41<small>分</small>」） */
  var hmBig = function (total) {
    var m = Math.round(total / 60), h = Math.floor(m / 60);
    m = m % 60;
    return (h ? h + "<small>時間</small>" : "") + m + "<small>分</small>";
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
  $$('[data-count="videos"]').forEach(function (el) { el.textContent = official.length; });

  /* ---------- 絞り込み ---------- */
  var state = { s: "all", view: "card" };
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

  $$(".seg__btn").forEach(function (b) {
    b.addEventListener("click", function () {
      state.view = b.getAttribute("data-view");
      render();
    });
  });

  /* いま選んでいるサービスで、見せる動画と、動画がまだない研修を決める
     needed … そのサービスで必要な研修（◎ 義務を先に、つぎに ○ 情報公表の項目）
     others … それ以外のテーマの動画 */
  var isVisit = function (s) { return s === "houmon" || s === "tsusho"; };
  function pick() {
    if (state.s === "all") {
      return { videos: D.videos.slice(), others: [], needed: null, plan: [], missing: [] };
    }
    var s = state.s;
    var needed = D.topics.filter(function (t) { return t.req[s]; });
    needed.sort(function (a, b) {
      var ra = a.req[s] === "◎" ? 0 : 1, rb = b.req[s] === "◎" ? 0 : 1;
      return ra - rb || a.order - b.order;
    });
    var plan = D.topics.filter(function (t) { return t.plan && t.plan[s] && t.req[s] !== "◎"; });
    var rest = D.topics.filter(function (t) { return !t.req[s]; });
    var of = function (list) {
      var out = [];
      list.forEach(function (t) { out = out.concat(videosOfTopic(t.id)); });
      return out;
    };
    var missing = needed.filter(function (t) { return !videosOfTopic(t.id).length; });
    return { videos: of(needed), others: of(rest), needed: needed, plan: plan, missing: missing };
  }

  function reqBadge(t) {
    if (state.s === "all") return "";
    var r = t.req[state.s], out = "";
    if (r === "◎") out += '<span class="vcard__badge vcard__badge--must">◎ 義務</span>';
    if (r === "○") out += '<span class="vcard__badge vcard__badge--rec">○ 情報公表の項目</span>';
    if (t.plan && t.plan[state.s]) out += '<span class="vcard__badge vcard__badge--plan">令和9年度から義務の案</span>';
    return out;
  }
  var confirmTag = function (v) { return v.confirm ? '<span class="vcard__badge vcard__badge--tbd">載せるか確認中</span>' : ""; };

  var cardHtml = function (v, i) {
    var tp = topicById[v.topic];
    return '<li class="vcard"><button type="button" class="vcard__btn" data-i="' + D.videos.indexOf(v) + '">' +
      '<span class="vthumb"><span class="vthumb__no">' + pad(i + 1) + '</span><span class="vthumb__t">' + esc(tp.short) + "</span>" +
      '<span class="vthumb__play" aria-hidden="true"></span></span>' +
      '<span class="vcard__body">' + reqBadge(tp) + confirmTag(v) +
      '<span class="vcard__title">' + esc(v.title) + "</span>" +
      '<span class="vcard__meta">全編 ' + timeJa(v) + "<br>講師：" + lecName(v) + "</span>" +
      "</span></button></li>";
  };
  var rowHtml = function (v) {
    var tp = topicById[v.topic];
    var r = state.s !== "all" ? tp.req[state.s] : "";
    return '<tr><td class="t-theme">' + (r ? '<span class="t-badge' + (r === "◎" ? " t-badge--must" : "") + '">' + r + "</span>" : "") +
      esc(tp.short) + "</td><td>" + esc(v.title) + (v.confirm ? " " + TBD("（載せるか確認中）") : "") +
      '</td><td class="num">' + timeNum(v) + "</td><td>" + lecName(v) + "</td></tr>";
  };

  function render() {
    $$(".chip", chips).forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-s") === state.s));
    });
    $$(".seg__btn").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-view") === state.view));
    });

    var p = pick();
    var tt = total(p.videos);
    var timeLine = "合計 <b>" + tt.text + "</b>" + (tt.unknown ? "（ほかに長さを確認中の動画が" + tt.unknown + "本）" : "");

    /* まとめの枠 */
    var sm = $("#summary");
    if (!p.needed) {
      sm.innerHTML =
        '<p class="summary__h">公開中の動画（すべて）<small>サービスの種類を選ぶと、その事業所で義務になっている研修の動画にしぼりこめます。</small></p>' +
        '<div class="summary__nums">' +
        "<div><b>" + officialTopics.length + "<small>テーマ</small></b><span>研修のテーマ</span></div>" +
        "<div><b>" + official.length + "<small>本</small></b><span>動画</span></div>" +
        (pending
          ? "<div><b>" + pending + "<small>本</small></b><span>載せるか確認中</span></div>"
          : "<div><b>" + hmBig(tt.sec) + "</b><span>合計の時間</span></div>") +
        "</div>" +
        '<p class="summary__txt">' + timeLine + "です。</p>";
    } else {
      var sv = serviceById[state.s];
      var covered = p.needed.length - p.missing.length;
      var must = p.needed.filter(function (x) { return x.req[state.s] === "◎"; }).length;
      var pub = p.needed.length - must;
      var rule = "<b>◎ 義務</b>は" + (isVisit(state.s)
        ? "<b>年1回以上</b>（虐待防止は、新しく採用したときにも必ず）。"
        : "<b>年2回以上</b>で、新しく採用したときにも行います。") +
        "<b>○ 情報公表の項目</b>は、研修の実施記録を国の「介護サービス情報の公表」で報告・公表する項目です。";
      var planTxt = p.plan.length
        ? '<p class="summary__plan">令和9年度から、' + p.plan.map(function (t) { return esc(t.short); }).join("・") +
          "の研修も義務にする案が出ています（2026年12月時点・パブリックコメント中）。</p>"
        : "";
      var nConfirm = p.videos.filter(function (v) { return v.confirm; }).length;
      sm.innerHTML =
        '<p class="summary__h">' + esc(sv.name) + "で必要な研修" +
        "<small>◎ 義務 " + must + "項目・○ 情報公表の項目 " + pub + "項目</small></p>" +
        '<div class="summary__nums">' +
        "<div><b>" + p.needed.length + "<small>項目</small></b><span>必要な研修</span></div>" +
        "<div><b>" + covered + "<small>項目</small></b><span>動画あり</span></div>" +
        "<div><b>" + p.videos.length + "<small>本</small></b><span>見る動画</span></div>" +
        "</div>" +
        '<p class="summary__txt">このページの動画で受講できるのは <b>' + covered + "項目・" + p.videos.length + "本</b>、" + timeLine + "です。" +
        (nConfirm ? TBD("（このうち" + nConfirm + "本は、載せるか確認中の動画です）") : "") + "</p>" +
        '<p class="summary__rule">' + rule + "</p>" + planTxt +
        '<p class="summary__src">出典：厚生労働省の運営基準・解釈通知（◎）、「介護サービス情報の公表」制度の運営情報調査票 令和8年度版（○）。くわしくは下の対応表へ。</p>';
    }

    $("#view-count").textContent = p.needed ? "必要な研修の動画 " + p.videos.length + "本" : p.videos.length + "本の動画";

    /* カード */
    var cards = p.videos.map(cardHtml).join("");
    if (p.others.length) {
      cards += '<li class="vcards__group" role="presentation"><h3>あわせて見たい動画<small>' + esc(serviceById[state.s].short) + 'の対象ではないテーマ・' + p.others.length + "本</small></h3></li>" +
        p.others.map(function (v, i) { return cardHtml(v, p.videos.length + i); }).join("");
    }
    $("#vcards").innerHTML = cards;

    /* 一覧表 */
    var rows = p.videos.map(rowHtml).join("");
    if (p.others.length) {
      rows += '<tr class="vtable__group"><th colspan="4" scope="rowgroup">あわせて見たい動画（' + p.others.length + "本）</th></tr>" +
        p.others.map(rowHtml).join("");
    }
    $("#vtable tbody").innerHTML = rows;
    $("#vtable tfoot").innerHTML = "<tr><td>" + (p.needed ? "必要な研修の合計" : "合計") + "</td><td>" + p.videos.length + "本" +
      (tt.unknown ? "（長さ確認中 " + tt.unknown + "本）" : "") + '</td><td class="num">' + tt.text + "</td><td></td></tr>";

    $("#vcards").hidden = state.view !== "card";
    $("#vtable-wrap").hidden = state.view !== "table";

    /* 動画がまだない研修 */
    var ms = $("#missing");
    if (p.missing.length) {
      ms.hidden = false;
      ms.innerHTML = "<h3>動画がまだない研修（" + p.missing.length + "項目）</h3>" +
        "<p>いまは動画がありません。動画は順次追加します。</p><ul>" +
        p.missing.map(function (x) { return "<li><b>" + x.req[state.s] + "</b>" + esc(x.short) + "</li>"; }).join("") +
        "</ul>";
    } else {
      ms.hidden = true;
      ms.innerHTML = "";
    }

    renderMatrix();
  }

  /* ---------- 対応表 ---------- */
  function renderMatrix() {
    var head = '<thead><tr><th scope="col">研修項目</th>';
    D.services.forEach(function (s) {
      head += '<th scope="col" class="' + (s.id === state.s ? "is-on" : "") + '">' + esc(s.short) + "</th>";
    });
    head += '<th scope="col">動画</th></tr></thead>';
    var body = "<tbody>";
    D.topics.forEach(function (t) {
      body += '<tr><th scope="row">' + esc(t.short) + "</th>";
      D.services.forEach(function (s) {
        var r = t.req[s.id] || "";
        var pl = t.plan && t.plan[s.id] ? '<span class="mtable__plan">案</span>' : "";
        var cls = (r === "◎" ? "must" : r === "○" ? "rec" : "") + (s.id === state.s ? " is-on" : "");
        body += '<td class="' + cls + '">' + (r || pl ? r + pl : '<span class="sr-only">なし</span>') + "</td>";
      });
      var n = videosOfTopic(t.id).length;
      body += '<td class="' + (n ? "has" : "") + '">' + (n ? "▶" + (n > 1 ? n : "") : "—") + "</td></tr>";
    });
    body += "</tbody>";
    $("#mtable").innerHTML = head + body;
  }

  /* ---------- サンプル動画の枠 ---------- */
  var dlg = $("#player");
  $("#vcards").addEventListener("click", function (e) {
    var b = e.target.closest(".vcard__btn");
    if (!b) return;
    var v = D.videos[+b.getAttribute("data-i")];
    $("#player-h").textContent = v.title + (v.sample ? "（サンプル）" : "");
    var body = $("#player-body");
    if (v.sample) {
      body.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + encodeURIComponent(v.sample) +
        '?autoplay=1&amp;rel=0" title="' + esc(v.title) + '（サンプル）" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>';
    } else {
      body.innerHTML = '<div class="player__empty"><div><p>この動画は、公式LINEを友だち追加すると見られます。</p>' +
        '<p class="player__tbd">サンプル動画はまだありません（載せるかを協会に確認中）。</p>' +
        '<p class="player__cta"><a class="btn btn--white" href="https://lin.ee/VheIa7m" target="_blank" rel="noopener">' +
        '<span class="line-mark" aria-hidden="true">LINE</span>友だち追加で受講する</a></p></div></div>';
    }
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
  });
  var closeDlg = function () { $("#player-body").innerHTML = ""; if (dlg.close) dlg.close(); else dlg.removeAttribute("open"); };
  $("#player-close").addEventListener("click", closeDlg);
  dlg.addEventListener("click", function (e) { if (e.target === dlg) closeDlg(); });
  dlg.addEventListener("close", function () { $("#player-body").innerHTML = ""; });

  /* ---------- ヘッダーの線・下に固定するボタン ---------- */
  var header = $(".site-header");
  var onScroll = function () { header.classList.toggle("is-scrolled", window.scrollY > 8); };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* スマホの固定ボタン：最初の画面のボタン・最後のボタンが見えている間は出さない（同じボタンが2つ並ばないように） */
  var sticky = $("#sticky-cta");
  if ("IntersectionObserver" in window && sticky) {
    var seen = {};
    var targets = [$(".hero__cta"), $(".cta-band"), $(".site-footer")];
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) { seen[targets.indexOf(en.target)] = en.isIntersecting; });
      var on = !seen[0] && !seen[1] && !seen[2];
      sticky.classList.toggle("is-on", on);
      sticky.setAttribute("aria-hidden", String(!on));
      var a = sticky.querySelector("a");
      if (a) a.tabIndex = on ? 0 : -1;
    });
    targets.forEach(function (t) { if (t) io.observe(t); });
  }

  /* ---------- フッターの年（自動） ---------- */
  /* 講師の欄（トップ）：講師ごとに写真・名前・担当テーマ */
  var tl = $("#teachers-list");
  if (tl) {
    tl.innerHTML = (D.lecturers || []).map(function (t) {
      var themes = [];
      D.videos.forEach(function (v) {
        var sh = topicById[v.topic].short;
        if (v.lecturer === t.id && themes.indexOf(sh) < 0) themes.push(sh);
      });
      var img = t.photo
        ? '<img class="teachers__img" src="' + esc(t.photo) + '" alt="" width="320" height="320" loading="lazy" decoding="async">'
        : '<span class="teachers__photo" aria-hidden="true"></span>';
      return '<li><a class="teachers__link" href="teachers.html#' + esc(t.id) + '">' + img +
        '<p class="teachers__name">' + (t.name ? esc(t.name) : TBD("講師名（確認中）")) + "</p>" +
        '<p class="teachers__theme">担当：' + esc(themes.join("・")) + "</p></a></li>";
    }).join("");
  }

  var y = $("#year");
  if (y) y.textContent = new Date().getFullYear();

  render();
})();
