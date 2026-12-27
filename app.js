/* إيطاليانو — تطبيق تعلم الإيطالية بالفصحى */
(function () {
  "use strict";

  var SECTIONS = window.SECTIONS || [];
  var AUDIO = window.AUDIO || [];
  var APP_VERSION = (window.Android && window.Android.appVersion) ? Android.appVersion() : 3;
  var $ = function (id) { return document.getElementById(id); };

  var CATS = [
    { id: "basics", title: "الأساسيات والحياة", ids: ["g", "n", "num", "let", "dd", "mm", "tm", "ss", "vb", "fe"] },
    { id: "food", title: "الطعام والسوق", ids: ["r", "ci", "bq", "vd", "mz", "sh", "fr", "vg"] },
    { id: "home", title: "البيت والناس", ids: ["fa", "ca", "co", "an", "na", "ab", "cl", "jo"] },
    { id: "places", title: "الأماكن والخدمات", ids: ["d", "tr", "me", "md", "fz", "hs", "ba", "bk", "pl", "pf", "sk", "sc", "br", "sl", "cl2", "ph"] }
  ];

  if (SECTIONS.some(function (x) { return x.id === "q1"; })) {
    CATS.unshift({ id: "daily", title: "الكلام اليومي · 300 جملة", ids: ["q1", "q2", "q3", "q4", "q5", "q6", "q7", "q8", "q9", "q10"] });
  }

  var state = {
    screen: "home",
    section: null,
    quiz: null,
    exScope: "all",
    update: null,
    checkMsg: "",
    speech: null,
    voiceActive: false,
    voice: { sec: "q1", idx: 0, pool: "daily", recSecs: 0, status: "idle", heard: "", score: null, msg: "", recording: false, hasRec: false, listOpen: false }
  };

  /* ---------------- icons (inline SVG, no emoji) ---------------- */
  var S = 'fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"';
  var ICONS = {
    g:  '<svg viewBox="0 0 24 24" ' + S + '><path d="M4 5.5h16v10H9l-5 4z"/><path d="M8 9h8M8 12h5"/></svg>',
    n:  '<svg viewBox="0 0 24 24" ' + S + '><path d="M8 4L6.5 20M17 4l-1.5 16M4 9h16M3 15h16"/></svg>',
    r:  '<svg viewBox="0 0 24 24" ' + S + '><path d="M5 8h11v6a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4z"/><path d="M16 9h2.5a2.5 2.5 0 0 1 0 5H16"/><path d="M4 21h14"/></svg>',
    d:  '<svg viewBox="0 0 24 24" ' + S + '><path d="M12 20.5s6-5.6 6-10.1a6 6 0 1 0-12 0c0 4.5 6 10.1 6 10.1z"/><circle cx="12" cy="10.2" r="2.2"/></svg>',
    dd: '<svg viewBox="0 0 24 24" ' + S + '><rect x="3.5" y="5.5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3.5v4M16 3.5v4"/><path d="M7.5 14h3M13.5 14h3M7.5 17.5h3"/></svg>',
    mm: '<svg viewBox="0 0 24 24" ' + S + '><rect x="3.5" y="5.5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3.5v4M16 3.5v4"/><path d="M8 13.5h.01M12 13.5h.01M16 13.5h.01M8 17h.01M12 17h.01M16 17h.01"/></svg>',
    fr: '<svg viewBox="0 0 24 24" ' + S + '><path d="M12 8.5c-3-2.2-7.5-.4-7.5 4.6 0 4.2 3 7.4 5 7.4.9 0 1.6-.6 2.5-.6s1.6.6 2.5.6c2 0 5-3.2 5-7.4 0-5-4.5-6.8-7.5-4.6z"/><path d="M12 8.5c0-2.2.9-4 2.8-5"/></svg>',
    vg: '<svg viewBox="0 0 24 24" ' + S + '><path d="M12 20.5v-6.8"/><path d="M12 13.7c-4 0-6.2-2-6.2-5.2 3.2 0 6.2 1.4 6.2 5.2z"/><path d="M12 13.7c4 0 6.2-2 6.2-5.2-3.2 0-6.2 1.4-6.2 5.2z"/></svg>',
    tr: '<svg viewBox="0 0 24 24" ' + S + '><rect x="4" y="4.5" width="16" height="12" rx="2.5"/><path d="M4 11.5h16M7.5 16.5v2M16.5 16.5v2"/><circle cx="8" cy="13.8" r=".6"/><circle cx="16" cy="13.8" r=".6"/></svg>',
    ss: '<svg viewBox="0 0 24 24" ' + S + '><path d="M20 4.5C11 4.5 5 9.5 5 17.5c8 0 13-5 15-13z"/><path d="M5 20c1.5-5 4.5-8.5 9-11"/></svg>',
    tm: '<svg viewBox="0 0 24 24" ' + S + '><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
    fa: '<svg viewBox="0 0 24 24" ' + S + '><circle cx="8.5" cy="8.5" r="2.3"/><circle cx="15.5" cy="8.5" r="2.3"/><path d="M4.5 19v-1.6A3.4 3.4 0 0 1 7.9 14h1.2a3.4 3.4 0 0 1 3.4 3.4V19"/><path d="M12.5 19v-1.6A3.4 3.4 0 0 1 15.9 14h.2a3.4 3.4 0 0 1 3.4 3.4V19"/></svg>',
    ca: '<svg viewBox="0 0 24 24" ' + S + '><path d="M4 11.2L12 4.8l8 6.4"/><path d="M6.3 9.6V19h11.4V9.6"/><path d="M10.3 19v-4.6h3.4V19"/></svg>',
    co: '<svg viewBox="0 0 24 24" ' + S + '><path d="M12 19.3s-6.8-4.2-6.8-8.7A3.9 3.9 0 0 1 12 7.8a3.9 3.9 0 0 1 6.8 2.8c0 4.5-6.8 8.7-6.8 8.7z"/></svg>',
    ab: '<svg viewBox="0 0 24 24" ' + S + '><path d="M9 4.6L12 7l3-2.4 4 1.9-1.6 3.4-1.4-.7V19H8V9.2l-1.4.7L5 6.5z"/></svg>',
    cl: '<svg viewBox="0 0 24 24" ' + S + '><circle cx="12" cy="12" r="8"/><circle cx="9" cy="10" r=".9"/><circle cx="15" cy="10" r=".9"/><circle cx="9.6" cy="15" r=".9"/></svg>',
    an: '<svg viewBox="0 0 24 24" ' + S + '><circle cx="8" cy="9" r="1.6"/><circle cx="12" cy="7.4" r="1.6"/><circle cx="16" cy="9" r="1.6"/><path d="M12 11.6c2.5 0 4.5 2 4.5 4.2 0 1.7-1.4 2.9-3.1 2.9-.6 0-.9-.2-1.4-.2s-.8.2-1.4.2c-1.7 0-3.1-1.2-3.1-2.9 0-2.2 2-4.2 4.5-4.2z"/></svg>',
    sh: '<svg viewBox="0 0 24 24" ' + S + '><path d="M3.5 5h2.2l2 9.5h9.3l2-6.8H6"/><circle cx="9.2" cy="18.4" r="1.2"/><circle cx="16.4" cy="18.4" r="1.2"/></svg>',
    jo: '<svg viewBox="0 0 24 24" ' + S + '><rect x="3.5" y="8" width="17" height="10.5" rx="2"/><path d="M9 8V6.6A1.6 1.6 0 0 1 10.6 5h2.8A1.6 1.6 0 0 1 15 6.6V8"/><path d="M3.5 12.4h17"/></svg>',
    me: '<svg viewBox="0 0 24 24" ' + S + '><circle cx="12" cy="12" r="8.3"/><path d="M12 8v8M8 12h8"/></svg>',
    na: '<svg viewBox="0 0 24 24" ' + S + '><circle cx="12" cy="12" r="3.6"/><path d="M12 3.5v2.2M12 18.3v2.2M3.5 12h2.2M18.3 12h2.2M6 6l1.6 1.6M16.4 16.4L18 18M18 6l-1.6 1.6M7.6 16.4L6 18"/></svg>',
    fe: '<svg viewBox="0 0 24 24" ' + S + '><circle cx="12" cy="12" r="8.3"/><path d="M8.6 14.2c.9 1.2 2.1 1.8 3.4 1.8s2.5-.6 3.4-1.8"/><path d="M9.2 9.6h.01M14.8 9.6h.01"/></svg>',
    num: '<svg viewBox="0 0 24 24" ' + S + '><circle cx="8" cy="7.5" r="1.1"/><circle cx="12" cy="7.5" r="1.1"/><circle cx="16" cy="7.5" r="1.1"/><circle cx="8" cy="12" r="1.1"/><circle cx="12" cy="12" r="1.1"/><circle cx="16" cy="12" r="1.1"/><circle cx="8" cy="16.5" r="1.1"/><circle cx="12" cy="16.5" r="1.1"/><circle cx="16" cy="16.5" r="1.1"/></svg>',
    ci: '<svg viewBox="0 0 24 24" ' + S + '><path d="M7 4v6.5a2 2 0 0 0 4 0V4"/><path d="M9 10.5V20"/><path d="M16.5 4c-1.6 1.6-1.6 4.4 0 6V20"/></svg>',
    sc: '<svg viewBox="0 0 24 24" ' + S + '><path d="M12 4.5l9 4-9 4-9-4z"/><path d="M6.5 10.5v4.8c0 1.5 2.5 2.7 5.5 2.7s5.5-1.2 5.5-2.7v-4.8"/></svg>',
    ba: '<svg viewBox="0 0 24 24" ' + S + '><path d="M3.5 10L12 4.8 20.5 10"/><path d="M6 10v8M10 10v8M14 10v8M18 10v8"/><path d="M3.5 20h17"/></svg>',
    ph: '<svg viewBox="0 0 24 24" ' + S + '><rect x="7.5" y="3" width="9" height="18" rx="2.2"/><path d="M10.8 18.4h2.4"/></svg>',
    vb: '<svg viewBox="0 0 24 24" ' + S + '><path d="M13 3.5L6.5 13h4.6l-1 7.5L18 11h-5z"/></svg>',
    let: '<svg viewBox="0 0 24 24" ' + S + '><path d="M5 19.5L12 4.5l7 15"/><path d="M7.6 14h8.8"/></svg>',
    md: '<svg viewBox="0 0 24 24" ' + S + '><path d="M6.5 4v5.5a4 4 0 0 0 8 0V4"/><path d="M10.5 13.5v3.2a4 4 0 0 0 8 0v-2.2"/><circle cx="18.5" cy="10.5" r="2"/></svg>',
    mz: '<svg viewBox="0 0 24 24" ' + S + '><path d="M4.5 19.5l8.5-8.5"/><path d="M13 11l6-6 2.5 2.5-6 6z"/></svg>',
    vd: '<svg viewBox="0 0 24 24" ' + S + '><path d="M4 10.5h16l-1.8 8.5H5.8z"/><path d="M8.5 10.5L10.5 5M15.5 10.5L13.5 5"/></svg>',
    br: '<svg viewBox="0 0 24 24" ' + S + '><circle cx="7" cy="7" r="2.2"/><circle cx="7" cy="17" r="2.2"/><path d="M8.8 8.6L19 18M8.8 15.4L19 6"/></svg>',
    sl: '<svg viewBox="0 0 24 24" ' + S + '><ellipse cx="12" cy="8.5" rx="4.2" ry="5"/><path d="M12 13.5v7"/><path d="M9.5 20.5h5"/></svg>',
    fz: '<svg viewBox="0 0 24 24" ' + S + '><path d="M9 4.5l10.5 10.5a3.4 3.4 0 0 1-4.8 4.8L4.2 9.3a3.4 3.4 0 0 1 4.8-4.8z"/><path d="M7 7l10 10"/></svg>',
    cl2: '<svg viewBox="0 0 24 24" ' + S + '><path d="M12 8.5a2 2 0 1 0-2-2"/><path d="M12 8.5l8 6.5H4z"/></svg>',
    bk: '<svg viewBox="0 0 24 24" ' + S + '><rect x="3" y="7" width="18" height="10" rx="2"/><circle cx="12" cy="12" r="2.2"/></svg>',
    sk: '<svg viewBox="0 0 24 24" ' + S + '><path d="M6 3.5h7l5 5v12H6z"/><path d="M13 3.5v5h5"/><path d="M9 13h6M9 16.5h4"/></svg>',
    pl: '<svg viewBox="0 0 24 24" ' + S + '><path d="M12 3.5l7 3v5.5c0 4.5-3 7.5-7 8.5-4-1-7-4-7-8.5V6.5z"/></svg>',
    pf: '<svg viewBox="0 0 24 24" ' + S + '><path d="M6 20h12"/><path d="M8 16.5h8v-2H8z"/><path d="M9.5 14.5v-3a2.5 2.5 0 1 1 5 0v3"/></svg>',
    hs: '<svg viewBox="0 0 24 24" ' + S + '><rect x="4" y="6" width="16" height="14" rx="2"/><path d="M12 10v6M9 13h6"/></svg>',
    bq: '<svg viewBox="0 0 24 24" ' + S + '><path d="M4 9h16l-1.6 9.5H5.6z"/><path d="M8.5 9L11 4M15.5 9L13 4"/></svg>',
    book: '<svg viewBox="0 0 24 24" ' + S + '><path d="M4 5.5h5.5A2.5 2.5 0 0 1 12 8v12a2.5 2.5 0 0 0-2.5-2.5H4z"/><path d="M20 5.5h-5.5A2.5 2.5 0 0 0 12 8v12a2.5 2.5 0 0 1 2.5-2.5H20z"/></svg>',
    target: '<svg viewBox="0 0 24 24" ' + S + '><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1.2"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5l11 6.5-11 6.5z"/></svg>',
    speaker: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 9.5h3l4-3.5v12l-4-3.5H4z"/><path d="M15 8.5a5 5 0 0 1 0 7" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M17.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
    mic: '<svg viewBox="0 0 24 24" ' + S + '><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0"/><path d="M12 18v3M9 21h6"/></svg>',
    stop: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="7" y="7" width="10" height="10" rx="2"/></svg>',
    check: '<svg viewBox="0 0 24 24" ' + S + '><path d="M4.5 12.5l5 5 10-11"/></svg>',
    back: '<svg viewBox="0 0 24 24" ' + S + '><path d="M9 5l7 7-7 7"/></svg>'
  };
  function icon(name) { return '<span class="ic">' + (ICONS[name] || ICONS.g) + '</span>'; }

  /* ---------------- storage ---------------- */
  function readMap(k) { try { return JSON.parse(localStorage.getItem(k) || "{}") || {}; } catch (e) { return {}; } }
  function writeMap(k, o) { try { localStorage.setItem(k, JSON.stringify(o)); } catch (e) {} }
  function progress() { return readMap("it_prog"); }
  function markPlayed(id) { var p = progress(); if (!p[id]) { p[id] = 1; writeMap("it_prog", p); } }
  function scores() { return readMap("it_scores"); }

  /* ---------------- data ---------------- */
  function sectionById(id) {
    for (var i = 0; i < SECTIONS.length; i++) if (SECTIONS[i].id === id) return SECTIONS[i];
    return null;
  }
  function allPhrases() {
    var out = [];
    SECTIONS.forEach(function (s) {
      s.phrases.forEach(function (p) { out.push({ id: p[0], it: p[1], ar: p[2], sec: s.id }); });
    });
    return out;
  }
  function phraseById(id) {
    var all = allPhrases();
    for (var i = 0; i < all.length; i++) if (all[i].id === id) return all[i];
    return null;
  }
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function latinize(html) {
    return html.replace(/([A-Za-z\u00C0-\u00FF][A-Za-z\u00C0-\u00FF'\u2019]*(?:\s+[A-Za-z\u00C0-\u00FF][A-Za-z\u00C0-\u00FF'\u2019]*)*)/g, "<bdi>$1</bdi>");
  }
  function arText(ph) {
    if (!ph) return "";
    var v = (ph.ar !== undefined && ph.ar !== null) ? ph.ar : ph[2];
    return v || "";
  }
  function phraseBadge(id, it, explicit) {
    if (explicit) return explicit;
    if (id.indexOf("num") === 0) {
      var n = parseInt(id.slice(3), 10);
      return isNaN(n) ? "" : String(n);
    }
    return "";
  }
  function phraseDigit(id) {
    if (id.indexOf("num") === 0) {
      var n2 = parseInt(id.slice(3), 10);
      return isNaN(n2) ? 0 : n2;
    }
    return 0;
  }
  function phrasesLabel(n) {
    if (n === 1) return "عبارة واحدة";
    if (n === 2) return "عبارتان";
    if (n >= 3 && n <= 10) return n + " عبارات";
    return n + " عبارة";
  }

  /* ---------------- audio ---------------- */
  var playingEl = null;
  var webPlayer = null;

  function setPlaying(el) {
    if (playingEl && playingEl !== el) playingEl.classList.remove("playing");
    playingEl = el || null;
    if (playingEl) playingEl.classList.add("playing");
  }

  window.onAudioEnd = function () { setPlaying(null); };

  function playId(id, slow, el) {
    var ph = phraseById(id);
    if (!ph) return;
    setPlaying(el);
    markPlayed(id);
    if (state.section === ph.sec) {
      var card = $("ph-" + id);
      if (card) card.classList.add("played");
    }
    var rate = slow ? 70 : 100;
    if (window.Android && window.Android.play) {
      Android.play(id, ph.it, rate);
      return;
    }
    /* fallback for browser preview */
    try {
      if (!webPlayer) webPlayer = new Audio();
      webPlayer.onended = function () { setPlaying(null); };
      webPlayer.onerror = function () { setPlaying(null); };
      webPlayer.pause();
      webPlayer.src = "audio/" + id + ".mp3";
      webPlayer.playbackRate = slow ? 0.75 : 1;
      var pr = webPlayer.play();
      if (pr && pr["catch"]) pr["catch"](function () { setPlaying(null); });
    } catch (e) { setPlaying(null); }
  }

  /* ---------------- navigation ---------------- */
  function show(id) {
    var list = document.querySelectorAll(".screen");
    for (var i = 0; i < list.length; i++) list[i].classList.remove("active");
    var el = $(id);
    if (el) el.classList.add("active");
    window.scrollTo(0, 0);
  }
  function setTab(which) {
    var a = $("tab-lessons"), b = $("tab-ex"), c = $("tab-voice");
    if (a) a.classList.toggle("on", which === "lessons");
    if (b) b.classList.toggle("on", which === "ex");
    if (c) c.classList.toggle("on", which === "voice");
  }

  function goTab(which) {
    state.voiceActive = false;
    if (which === "lessons") {
      state.screen = "home"; renderHome(); show("screen-home"); setTab("lessons");
    } else if (which === "voice") {
      state.screen = "voice"; renderVoice(); show("screen-voice"); setTab("voice");
    } else {
      state.screen = "ex"; renderExercises(); show("screen-ex"); setTab("ex");
    }
  }
  function openSection(id) {
    state.section = id; state.screen = "section";
    renderSection(); show("screen-section"); setTab("lessons");
  }
  window.androidBack = function () {
    if (state.screen === "quiz") {
      if (state.quiz && state.quiz.fromEx) goTab("ex");
      else if (state.section) openSection(state.section);
      else goTab("lessons");
      return true;
    }
    if (state.screen === "section" || state.screen === "ex") { goTab("lessons"); return true; }
    return false;
  };

  /* ---------------- home ---------------- */
  function cardHtml(s, i) {
    var p = progress();
    var done = s.phrases.filter(function (ph) { return p[ph[0]]; }).length;
    var pct = Math.round((done / s.phrases.length) * 100);
    return '<div class="card' + (i % 2 ? " red" : "") + '" data-act="open" data-id="' + s.id + '">' +
      icon(s.id) +
      '<div class="it">' + esc(s.it) + '</div>' +
      '<div class="ar">' + esc(s.ar) + '</div>' +
      '<div class="meta">' + phrasesLabel(s.phrases.length) + ' · <span dir="ltr">' + pct + '%</span></div>' +
      '<div class="bar"><i style="width:' + pct + '%"></i></div>' +
      '</div>';
  }

  function renderHome() {
    var p = progress(), total = 0, seen = 0;
    SECTIONS.forEach(function (s) {
      total += s.phrases.length;
      seen += s.phrases.filter(function (ph) { return p[ph[0]]; }).length;
    });
    var allPct = total ? Math.round((seen / total) * 100) : 0;

    var used = {};
    var blocks = CATS.map(function (c) {
      var cards = [];
      c.ids.forEach(function (id) {
        var s = sectionById(id);
        if (!s) return;
        used[id] = 1;
        cards.push(cardHtml(s, cards.length));
      });
      if (!cards.length) return "";
      return '<div class="cathead">' + esc(c.title) + "</div>" +
        '<div class="grid">' + cards.join("") + "</div>";
    }).join("");

    var rest = SECTIONS.filter(function (s) { return !used[s.id]; });
    if (rest.length) {
      blocks += '<div class="cathead">أقسام أخرى</div><div class="grid">' +
        rest.map(cardHtml).join("") + "</div>";
    }

    var upd = "";
    if (state.update) {
      upd = '<div class="updatebar"><div>نسخة جديدة متاحة: <b dir="ltr">' + esc(state.update.name) + '</b></div>' +
        '<button class="updbtn" data-act="update" data-url="' + esc(state.update.url) + '">تحديث الآن</button></div>';
    }

    $("screen-home").innerHTML =
      upd +
      '<div class="intro">' + SECTIONS.length + ' قسمًا و' + total + ' عبارة. افتح القسم، اسمع كل عبارة، ثم اختبر نفسك في تبويب <b>التمارين</b>. تقدّمك: <b dir="ltr">' + allPct + '%</b>.</div>' +
      blocks +
      '<button class="linkbtn" data-act="check">' + (state.checkMsg || "تحقق من وجود تحديث") + "</button>";
  }

  /* ---------------- section ---------------- */
  function renderSection() {
    var s = sectionById(state.section);
    if (!s) { goTab("lessons"); return; }
    var p = progress();
    var phrases = s.phrases.map(function (ph) {
      var played = p[ph[0]] ? " played" : "";
      var dg = phraseBadge(ph[0], ph[1], ph[3]);
      var itHtml = (dg ? '<span class="digit">' + esc(dg) + '</span> ' : '') + esc(ph[1]);
      return '<div class="phrase' + played + '" id="ph-' + ph[0] + '">' +
        '<button class="playbtn" data-act="play" data-id="' + ph[0] + '">' + ICONS.play + '</button>' +
        '<div class="txt"><div class="it">' + itHtml + '</div><div class="ar">' + esc(arText({ 0: ph[0], 2: ph[2] })) + '</div></div>' +
        '<button class="slowbtn" data-act="slow" data-id="' + ph[0] + '">بطيء</button>' +
        '<button class="micbtn" data-act="mic" data-id="' + ph[0] + '">' + ICONS.mic + '</button>' +
        '</div>';
    }).join("");
    var jump = "";
    if (s.id === "num") {
      var parts = [];
      for (var t = 1; t <= 100; t += 10) {
        parts.push('<button class="chip" data-act="jump" data-n="' + t + '"><span dir="ltr">' + t + "–" + (t + 9) + "</span></button>");
      }
      jump = '<div class="chips">' + parts.join("") + "</div>";
    }
    var sc = scores()[s.id];
    var scLine = sc ? '<div class="hint">نتيجتك السابقة في هذا القسم: ' + sc + ' من ' + s.phrases.length + '</div>' : "";

    $("screen-section").innerHTML =
      '<div class="sectionhead">' +
        '<button class="backbtn" data-act="tab" data-id="lessons">' + ICONS.back + '</button>' +
        '<div><h2>' + esc(s.ar) + '</h2><div class="it2">' + esc(s.it) + '</div></div>' +
      '</div>' +
      '<button class="bigbtn green" style="margin-top:0;margin-bottom:12px" data-act="quiz" data-id="' + s.id + '" data-ex="0">اختبر نفسك في هذا القسم</button>' +
      '<div class="intro">' + latinize(esc(s.intro)) + '</div>' +
      jump + phrases + scLine +
      '<button class="bigbtn" data-act="quiz" data-id="' + s.id + '" data-ex="0">تمرّن على هذا القسم</button>';
  }

  /* ---------------- exercises ---------------- */
  function renderExercises() {
    var sc = scores();
    var rows = CATS.map(function (c) {
      var items = c.ids.map(function (id) {
        var s = sectionById(id);
        if (!s) return "";
        var v = sc[s.id];
        var val = v ? '<b dir="ltr">' + v + " / " + s.phrases.length + "</b>" : '<span class="muted">لم تجرّب بعد</span>';
        return '<div class="rowline" data-act="quiz" data-id="' + s.id + '" data-ex="1"><span>' + esc(s.ar) + '</span><span>' + val + "</span></div>";
      }).join("");
      return '<div class="cathead small">' + esc(c.title) + "</div>" + items;
    }).join("");

    $("screen-ex").innerHTML =
      '<div class="intro">كل سؤال بالصوت والكتابة: تسمع العبارة الإيطالية وتقرأها، ثم تختار الجواب أو تكتبه. ' +
      'التصحيح فوري، وفي النهاية نتيجتك.</div>' +
      '<button class="bigbtn green" data-act="quiz" data-id="all" data-ex="1">تمرين شامل · 30 سؤالًا</button>' +
      '<button class="bigbtn ghost" data-act="quiz" data-id="write" data-ex="1">تمارين الكتابة · 30 سؤالًا</button>' +
      '<div class="hint">للنطق: افتح أي قسم واضغط الميكروفون بجانب العبارة، سجّل صوتك وسيقول لك التطبيق هل النطق صحيح. يحتاج إنترنت.</div>' +
      '<div class="card" style="margin-top:16px"><div class="cardtitle">تمرين قسم واحد · نتائجك</div>' + rows + "</div>";
  }

  /* ---------------- quiz ---------------- */
  function sectionPhrases(secId) {
    var sec = sectionById(secId);
    if (!sec) return allPhrases();
    return sec.phrases.map(function (p) {
      return { id: p[0], it: p[1], ar: p[2], sec: secId, badge: p[3] || "" };
    });
  }

  function roundRobinPool(n) {
    var buckets = shuffle(SECTIONS.map(function (sec) { return sectionPhrases(sec.id); }));
    var out = [], i = 0;
    while (out.length < n) {
      var added = false;
      for (var b = 0; b < buckets.length && out.length < n; b++) {
        if (i < buckets[b].length) { out.push(buckets[b][i]); added = true; }
      }
      if (!added) break;
      i++;
    }
    return out;
  }
  function buildQuestions(scope) {
    var pool, total;
    if (scope === "write" || scope === "all") {
      total = 30;
      pool = roundRobinPool(total);
    } else {
      pool = sectionPhrases(scope);
      total = Math.min(10, pool.length);
    }
    var picked = shuffle(pool).slice(0, total);
    var types = (scope === "write") ? ["write"] : ["mean", "it", "write", "listen"];
    return picked.map(function (ph, idx) {
      var type = types[idx % types.length];
      if (type === "write") {
        return { type: type, target: ph, opts: [], answer: ph.id };
      }
      var siblings = sectionPhrases(ph.sec).filter(function (x) { return x.id !== ph.id; });
      if (siblings.length < 3) siblings = siblings.concat(sectionPhrases(ph.sec));
      var others = shuffle(siblings).slice(0, 3);
      var four = shuffle(others.concat([ph]));
      var opts = four.map(function (o) {
        return (type === "mean") ? { id: o.id, text: arText(o), it: false } : { id: o.id, text: o.it, it: true };
      });
      return { type: type, target: ph, opts: opts, answer: ph.id };
    });
  }

  function startQuiz(scope, fromEx) {
    var qs = buildQuestions(scope);
    if (!qs.length) return;
    state.quiz = { scope: scope, qs: qs, i: 0, score: 0, answered: false, fromEx: !!fromEx };
    state.screen = "quiz";
    renderQuestion();
    show("screen-quiz");
    if (fromEx) setTab("ex");
  }

  function renderQuestion() {
    var q = state.quiz, cur = q.qs[q.i];
    var pct = Math.round((q.i / q.qs.length) * 100);
    var head = '<div class="qprog"><i style="width:' + pct + '%"></i></div>' +
      '<div class="qcount">السؤال ' + (q.i + 1) + " من " + q.qs.length + " · النتيجة " + q.score + "</div>";
    var dg = phraseBadge(cur.target.id, cur.target.it, cur.target.badge);
    var digitHtml = dg ? '<div class="qdigit">' + esc(dg) + '</div>' : "";
    var card;

    if (cur.type === "mean") {
      card = '<div class="qcard"><div class="qask">ما معنى هذه العبارة؟</div>' +
        digitHtml + '<div class="qit">' + esc(cur.target.it) + '</div>' +
        '<button class="qplay" data-act="play" data-id="' + cur.target.id + '">' + ICONS.speaker + ' اسمع النطق</button></div>';
    } else if (cur.type === "it") {
      card = '<div class="qcard"><div class="qask">اختر العبارة الإيطالية لهذا المعنى:</div>' +
        '<div class="qar">' + esc(arText(cur.target)) + '</div>' +
        '<div class="hint">اضغط زر الصوت عند أي جواب لتسمعه قبل الاختيار.</div></div>';
    } else if (cur.type === "write") {
      card = '<div class="qcard"><div class="qask">اكتب العبارة الإيطالية لهذا المعنى:</div>' +
        '<div class="qar">' + esc(arText(cur.target)) + '</div>' +
        '<div class="writebox"><input id="winput" class="winput" type="text" dir="ltr" autocomplete="off" ' +
        'autocorrect="off" autocapitalize="characters" spellcheck="false" placeholder="Scrivi in italiano…">' +
        '<button class="wcheck" data-act="checkw">تحقق</button></div>' +
        '<div class="hint">لا فرق بين الحروف الكبيرة والصغيرة، ولا بين النقاط والفواصل والتشديد.</div></div>';
    } else {
      card = '<div class="qcard"><div class="qask">استمع ثم اختر العبارة التي سمعتها:</div>' +
        '<button class="qplay" data-act="play" data-id="' + cur.target.id + '">' + ICONS.speaker + ' اسمع العبارة</button></div>';
    }

    var opts = "";
    if (cur.type !== "write") {
      opts = '<div id="opts">' + cur.opts.map(function (o, idx) {
        var spk = o.it ? '<span class="spk" data-act="play" data-id="' + o.id + '">' + ICONS.speaker + '</span>' : "";
        return '<button class="opt" id="opt-' + idx + '" data-act="opt" data-idx="' + idx + '">' +
          '<span class="lbl' + (o.it ? " it" : "") + '">' + esc(o.text || "") + '</span>' + spk + '</button>';
      }).join("") + "</div>";
    }

    $("screen-quiz").innerHTML = '<div class="quizwrap">' + head + card + opts + '<div id="fb"></div></div>';
    q.answered = false;
    if (cur.type === "listen") {
      setTimeout(function () { playId(cur.target.id, false, null); }, 350);
    }
    if (cur.type === "write") {
      var inp = $("winput");
      if (inp) {
        inp.addEventListener("keydown", function (ev) {
          if (ev.key === "Enter" || ev.keyCode === 13) { ev.preventDefault(); checkWrite(); }
        });
        setTimeout(function () { try { inp.focus(); } catch (e) {} }, 250);
      }
    }
  }

  function norm(s) {
    s = String(s || "").toUpperCase();
    s = s.replace(/[\u00C0-\u00C5]/g, "A").replace(/[\u00C8-\u00CB]/g, "E")
         .replace(/[\u00CC-\u00CF]/g, "I").replace(/[\u00D2-\u00D6]/g, "O")
         .replace(/[\u00D9-\u00DC]/g, "U");
    s = s.replace(/[^A-Z0-9 ]/g, " ");
    return s.replace(/\s+/g, " ").trim();
  }

  function checkWrite() {
    var q = state.quiz;
    if (!q || q.answered) return;
    var cur = q.qs[q.i];
    var inp = $("winput");
    var typed = inp ? inp.value : "";
    if (!typed.trim()) {
      if (window.Android && window.Android.toast) Android.toast("اكتب الجواب أولًا");
      return;
    }
    q.answered = true;
    var a1 = norm(typed), b1 = norm(cur.target.it);
    var ok = (a1 === b1) || (a1.replace(/ /g, "") === b1.replace(/ /g, ""));
    if (!ok && cur.target.id.indexOf("let") === 0) {
      var bits = String(cur.target.it).split(/\s+COME\s+/i);
      var word = bits[1] || "";
      var letter = cur.target.badge || "";
      var cand = [norm(word), norm(letter)];
      for (var ci = 0; ci < cand.length; ci++) {
        if (cand[ci] && (a1 === cand[ci] || a1.replace(/ /g, "") === cand[ci])) { ok = true; break; }
      }
    }
    if (ok) q.score++;
    if (inp) { inp.setAttribute("disabled", "disabled"); inp.classList.add(ok ? "ok" : "no"); }
    var chk = document.querySelector('[data-act="checkw"]');
    if (chk) chk.setAttribute("disabled", "disabled");
    showFeedback(ok, cur, typed);
  }

  function showFeedback(ok, cur, typed) {
    var q = state.quiz;
    var target = phraseById(cur.answer);
    var fb = $("fb");
    var typedLine = (typed !== undefined && !ok)
      ? '<div class="fb-typed" dir="ltr">جوابك: ' + esc(typed) + "</div>" : "";
    fb.innerHTML = '<div class="feedback ' + (ok ? "ok" : "no") + '">' +
      "<div>" + (ok ? "أحسنت! إجابة صحيحة:" : "ليس تمامًا. الصحيح:") + "</div>" +
      typedLine +
      '<div class="fb-it" dir="ltr">' + esc(target.it) + "</div>" +
      '<div class="fb-ar">' + esc(arText(target)) + "</div></div>" +
      '<button class="bigbtn' + (ok ? " green" : "") + '" data-act="next">' +
      (q.i === q.qs.length - 1 ? "أظهر النتيجة" : "السؤال التالي") + "</button>";
    playId(cur.answer, false, null);
  }

  function answer(idx) {
    var q = state.quiz;
    if (!q || q.answered) return;
    q.answered = true;
    var cur = q.qs[q.i], chosen = cur.opts[idx], ok = chosen.id === cur.answer;
    if (ok) q.score++;
    cur.opts.forEach(function (o, i) {
      var b = $("opt-" + i);
      if (!b) return;
      if (o.id === cur.answer) b.classList.add("correct");
      else if (i === idx) b.classList.add("wrong");
      b.setAttribute("disabled", "disabled");
    });
    showFeedback(ok, cur);
  }

  function nextQuestion() {
    var q = state.quiz;
    q.i++;
    if (q.i >= q.qs.length) renderResult(); else renderQuestion();
  }

  function renderResult() {
    var q = state.quiz, total = q.qs.length, score = q.score, ratio = score / total;
    var msg, stars;
    if (ratio >= 0.9) { msg = "ممتاز! أتقنت هذا القسم."; stars = "★★★"; }
    else if (ratio >= 0.6) { msg = "جيد جدًا. أعد القسم مرة واحدة وستثبت العبارات."; stars = "★★"; }
    else { msg = "لا بأس، هذه بداية. اسمع العبارات مرة أخرى ثم أعد التمرين."; stars = "★"; }

    var sc = scores();
    if (!sc[q.scope] || score > sc[q.scope]) { sc[q.scope] = score; writeMap("it_scores", sc); }

    $("screen-quiz").innerHTML = '<div class="quizwrap"><div class="qcard result">' +
      '<div class="score">' + score + " / " + total + "</div>" +
      '<div class="stars">' + stars + "</div>" +
      '<div class="msg">' + msg + "</div>" +
      '<button class="bigbtn green" data-act="quiz" data-id="' + q.scope + '" data-ex="' + (q.fromEx ? 1 : 0) + '">أعد التمرين</button>' +
      '<button class="bigbtn" data-act="' + (q.fromEx ? "tab" : "tab") + '" data-id="' + (q.fromEx ? "ex" : "lessons") + '">' +
      (q.fromEx ? "تمارين أخرى" : "رجوع إلى الدروس") + "</button>" +
      "</div></div>";
  }

  /* ---------------- update ---------------- */
  window.onUpdateInfo = function (versionCode, versionName, url) {
    var v = parseInt(versionCode, 10) || 0;
    if (v > APP_VERSION && url) {
      state.update = { code: v, name: versionName || String(v), url: url };
      state.checkMsg = "";
    } else {
      state.update = null;
      state.checkMsg = "أنت على أحدث نسخة";
    }
    if (state.screen === "home") renderHome();
  };

  function checkUpdate() {
    state.checkMsg = "جارٍ التحقق…";
    if (state.screen === "home") renderHome();
    if (window.Android && window.Android.checkUpdate) {
      Android.checkUpdate();
    } else {
      state.checkMsg = "التحقق يعمل داخل التطبيق فقط";
      if (state.screen === "home") renderHome();
    }
  }

  document.addEventListener("change", function (e) {
    if (e.target && e.target.id === "vsec") {
      state.voice.sec = e.target.value;
      state.voice.pool = "section";
      state.voice.idx = 0;
      state.voice.status = "idle";
      state.voice.heard = "";
      state.voice.score = null;
      renderVoice();
    }
  }, false);

  /* ---------------- single delegated click handler ---------------- */
  document.addEventListener("click", function (e) {
    var el = e.target;
    while (el && el !== document.body && !el.getAttribute("data-act")) el = el.parentNode;
    if (!el || el === document.body) return;
    var act = el.getAttribute("data-act");
    var id = el.getAttribute("data-id");

    if (act === "tab") { goTab(id); }
    else if (act === "open") { openSection(id); }
    else if (act === "play") { playId(id, false, el); }
    else if (act === "slow") { playId(id, true, el); }
    else if (act === "scope") { state.exScope = id; renderExercises(); }
    else if (act === "quiz") { startQuiz(id, el.getAttribute("data-ex") === "1"); }
    else if (act === "opt") { answer(parseInt(el.getAttribute("data-idx"), 10)); }
    else if (act === "next") { nextQuestion(); }
    else if (act === "checkw") { checkWrite(); }
    else if (act === "jump") {
      var n = parseInt(el.getAttribute("data-n"), 10);
      var target = $("ph-num" + ("00" + n).slice(-3));
      if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    else if (act === "mic") { openSpeech(id); }
    else if (act === "micagain") { startMic(); }
    else if (act === "closeSpeech") { closeSpeech(); }
    else if (act === "playspeech") { if (state.speech) playId(state.speech.id, false, null); }
    else if (act === "vplay") { var vp = voiceCurrent(); playId(vp.ph[0], false, null); }
    else if (act === "vrec") { toggleRecord(); }
    else if (act === "vrecplay") { if (window.Android && Android.playRecord) { try { Android.playRecord(); } catch (e) {} } }
    else if (act === "vcompare") { vCompare(); }
    else if (act === "vcheck") { vStartCheck(); }
    else if (act === "vopenlist") { state.voice.listOpen = true; renderVoice(); }
    else if (act === "vcloselist") { state.voice.listOpen = false; renderVoice(); }
    else if (act === "vjump") {
      state.voice.idx = parseInt(el.getAttribute("data-idx"), 10) || 0;
      state.voice.listOpen = false; state.voice.status = "idle"; state.voice.heard = ""; state.voice.score = null;
      renderVoice();
    }
    else if (act === "voicedl") { if (window.Android && Android.openVoiceSettings) { try { Android.openVoiceSettings(); } catch (e) {} } }
    else if (act === "vprev") { vMove(-1); }
    else if (act === "vnext") { vMove(1); }
    else if (act === "vrand") { vRandom(); }
    else if (act === "vpick") { state.voice.pool = "section"; state.voice.sec = id; state.voice.idx = 0; state.voice.status = "idle"; state.voice.heard = ""; state.voice.score = null; renderVoice(); }
    else if (act === "vpooldaily") { state.voice.pool = "daily"; state.voice.idx = 0; state.voice.status = "idle"; state.voice.heard = ""; state.voice.score = null; renderVoice(); }
    else if (act === "vpoolall") { state.voice.pool = "all"; state.voice.idx = 0; state.voice.status = "idle"; state.voice.heard = ""; state.voice.score = null; renderVoice(); }
    else if (act === "check") { checkUpdate(); }
    else if (act === "update") {
      var url = el.getAttribute("data-url");
      if (window.Android && window.Android.openUrl) Android.openUrl(url);
      else window.open(url, "_blank");
    }
    e.stopPropagation();
  }, false);


  /* ---------------- pronunciation check ---------------- */
  function normSpeech(s) {
    s = (s || "").toString().toUpperCase();
    s = s.replace(/[ÀÁÂÄ]/g, "A").replace(/[ÈÉÊË]/g, "E").replace(/[ÌÍÎÏ]/g, "I")
         .replace(/[ÒÓÔÖ]/g, "O").replace(/[ÙÚÛÜ]/g, "U");
    s = s.replace(/[^A-Z ]+/g, " ").replace(/\s+/g, " ").trim();
    return s;
  }
  function lev(a, b) {
    var n = a.length, m = b.length, i, j, prev = [], cur;
    if (!n) return m;
    if (!m) return n;
    for (j = 0; j <= m; j++) prev[j] = j;
    for (i = 1; i <= n; i++) {
      cur = [i];
      for (j = 1; j <= m; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      }
      prev = cur;
    }
    return prev[m];
  }
  function speechScore(target, heard) {
    var T0 = normSpeech(target).split(" ").filter(Boolean);
    var H0 = normSpeech(heard).split(" ").filter(Boolean);
    var T = T0.filter(function (w) { return w.length > 1; });
    var H = H0.filter(function (w) { return w.length > 1; });
    if (!T.length) T = T0;
    if (!H.length) H = H0;
    if (!T.length || !H.length) return 0;
    var sA = 1 - lev(T, H) / Math.max(T.length, H.length);
    var tS = T.join(""), hS = H.join("");
    var sB = 1 - lev(tS.split(""), hS.split("")) / Math.max(tS.length, hS.length);
    var sc = Math.round(100 * (0.7 * sA + 0.3 * sB));
    if (sB >= 0.97) sc = Math.max(sc, 92);
    if (sA === 1 && sB === 1) sc = 100;
    return Math.max(0, Math.min(100, sc));
  }
  function verdictOf(sc) {
    if (sc >= 85) return { cls: "good", t: "سمعت العبارة كاملة", d: "كل كلمات العبارة واضحة ومطابقة. أحسنت." };
    if (sc >= 65) return { cls: "mid", t: "سمعت جزءًا من العبارة", d: "الكلمات بالأحمر لم تُسمع واضحة. أعد المحاولة بعد سماع النطق الصحيح." };
    return { cls: "bad", t: "لم أتبيّن العبارة", d: "اسمع النطق الصحيح ثم انطق العبارة ببطء ووضوح." };
  }
  function speechHint() {
    var m = state.speechMode;
    if (m === "web") return "الفحص يجري بمحرّك التعرّف على الصوت في سفاري، ويحتاج إنترنت. وهو مطابقة كلمات، وليس درجة نطق فونيمية.";
    if (m === "vosk") return "الفحص يجري داخل التطبيق بلا إنترنت وبلا خدمات Google، بمحرّك Vosk ونموذج إيطالي صغير مضمَّن في التطبيق. وهو مطابقة كلمات، وليس درجة نطق فونيمية.";
    if (m === "ondevice") return "الفحص يجري على جهازك بحزمة اللغة الإيطالية، بلا إنترنت. وهو مطابقة كلمات، وليس درجة نطق فونيمية.";
    if (m === "online") return "الفحص يحتاج إنترنت، ويُعالج الصوت لدى خدمة التعرّف على الصوت في Google فلا يبقى على الهاتف وحده. وهو مطابقة كلمات، وليس درجة نطق فونيمية.";
    if (m === "none") return "خدمة التعرّف على الصوت غير متاحة على هذا الجهاز.";
    return "الفحص بمطابقة الكلمات، وليس درجة نطق فونيمية.";
  }
  function phraseById(id) {
    for (var i = 0; i < SECTIONS.length; i++) {
      var ph = SECTIONS[i].phrases;
      for (var j = 0; j < ph.length; j++) if (ph[j][0] === id) return ph[j];
    }
    return null;
  }
  function speechRoot() {
    var r = $("speech-root");
    if (!r) {
      r = document.createElement("div");
      r.id = "speech-root";
      document.body.appendChild(r);
    }
    return r;
  }
  function clearWatchdog() { if (state.wd) { clearTimeout(state.wd); state.wd = null; } }
  function armWatchdog(kind, ms) {
    clearWatchdog();
    state.wd = setTimeout(function () {
      state.wd = null;
      var t = (kind === "voice") ? state.voice : state.speech;
      if (!t) return;
      if (t.status === "asking" || t.status === "ready" || t.status === "speaking" || t.status === "processing") {
        t.status = "error";
        t.errCode = -1;
        t.msg = "لم يبدأ محرّك التعرّف على الصوت. أعد المحاولة.";
        if (kind === "voice") renderVoice(); else renderSpeech();
      }
    }, ms || 9000);
  }

  function openSpeech(id) {
    for (var i = 0; i < SECTIONS.length; i++) {
      var ph = SECTIONS[i].phrases;
      for (var j = 0; j < ph.length; j++) {
        if (ph[j][0] === id) {
          state.voice.pool = "section"; state.voice.sec = SECTIONS[i].id; state.voice.idx = j;
          state.voice.status = "idle"; state.voice.heard = ""; state.voice.score = null; state.voice.listOpen = false;
          goTab("voice");
          return;
        }
      }
    }
  }
  function closeSpeech() {
    state.speech = null;
    var r = $("speech-root");
    if (r) r.innerHTML = "";
    if (window.Android && Android.cancelListening) { try { Android.cancelListening(); } catch (e) {} }
  }
  function startMic() {
    if (!state.speech) return;
    state.speech.status = "asking";
    state.speech.errCode = null;
    state.speech.heard = "";
    state.speech.partial = "";
    state.speech.score = null;
    state.speech.msg = "";
    renderSpeech();
    if (window.Android && Android.startListening) {
      if (state.voice && state.voice.recording) {
        state.voice.recording = false;
        if (Android.stopRecordThenListen) { try { Android.stopRecordThenListen(); return; } catch (e) {} }
        try { Android.stopRecord(); } catch (e) {}
        setTimeout(function () { try { Android.startListening(); } catch (e) {} }, 500);
        return;
      }
      try { armWatchdog("panel"); Android.startListening(); return; } catch (e) {}
    }
    if (window.WebBridge && window.WebBridge.listen) {
      armWatchdog("panel", 12000);
      window.WebBridge.listen({ ms: 9000 });
      return;
    }
    state.speech.status = "error";
    state.speech.msg = "التحقق من النطق يعمل داخل التطبيق على الهاتف، وليس في هذه المعاينة.";
    renderSpeech();
  }
  function renderSpeech() {
    var s = state.speech;
    var r = speechRoot();
    if (!s) { r.innerHTML = ""; return; }
    var body = "";
    if (s.status === "asking") body = '<div class="sheetmsg">بانتظار إذن الميكروفون…</div>';
    else if (s.status === "ready") body = '<div class="sheetmsg live">أستمع… انطق العبارة الآن</div>';
    else if (s.status === "speaking") body = '<div class="sheetmsg live">أسمعك… أكمل</div>';
    else if (s.status === "processing") body = '<div class="sheetmsg">' + (s.msg ? esc(s.msg) : "أتحقّق من النطق…") + "</div>";
    else if (s.status === "empty") body = '<div class="sheetmsg err">لم أسمع شيئًا. اضغط الميكروفون وتكلّم فورًا بصوت أوضح.</div>';
    else if (s.status === "error") body = '<div class="sheetmsg err">' + esc(s.msg) + "</div>" +
      (s.errCode !== null && s.errCode !== undefined ? '<div class="errcode">رمز الخطأ: <span dir="ltr">' + s.errCode + "</span></div>" : "") +
      '';
    else if (s.status === "result") {
      var v = verdictOf(s.score);
      body = '<div class="verdict ' + v.cls + '"><b>' + v.t + '</b><span dir="ltr">' + s.score + '%</span></div>' +
             '<div class="sheetmsg">' + esc(v.d) + "</div>";
    } else body = '<div class="sheetmsg">اضغط الميكروفون ثم انطق العبارة.</div>';

    var heard = s.heard || s.partial;
    var heardHtml = heard ? '<div class="heard"><span class="hlab">سمعت:</span><span dir="ltr">' + esc(heard) + "</span></div>" : "";

    r.innerHTML =
      '<div class="sheetback" data-act="closeSpeech"></div>' +
      '<div class="sheet">' +
        '<div class="grip"></div>' +
        '<div class="sheettitle">اختبر نطقك</div>' +
        '<div class="target" dir="ltr">' + esc(s.target) + '</div>' +
        '<div class="targetar">' + esc(s.ar) + "</div>" +
        heardHtml +
        body +
        '<button class="micbig' + (s.status === "ready" || s.status === "speaking" ? " on" : "") + '" data-act="micagain">' +
          (s.status === "ready" || s.status === "speaking" ? ICONS.stop : ICONS.mic) + "</button>" +
        '<div class="sheetbtns">' +
          '<button class="sbtn" data-act="playspeech">اسمع النطق الصحيح</button>' +
          '<button class="sbtn ghost" data-act="closeSpeech">إغلاق</button>' +
        "</div>" +
        '<div class="sheethint">' + esc(speechHint()) + '</div>' +
      "</div>";
  }
  window.onSpeech = function (o) {
    if (!o || !state.voiceActive) return;
    var v = state.voice, stv = o.status;
    if (stv === "processing") {
      v.status = "processing"; v.msg = o.msg || "أحلّل تسجيلك…"; updateVoiceLive(); return;
    }
    if (stv === "result") {
      clearWatchdog();
      var cur = voiceCurrent();
      var raw = (o.text || "").trim();
      if (!raw) {
        v.status = "empty"; v.heard = ""; v.score = null; v.msg = "لم أسمعك جيدًا، أعد المحاولة.";
        renderVoice(); return;
      }
      v.heard = raw; v.score = speechScore(cur.ph[1], raw); v.status = "result"; v.msg = "";
      updateVoiceLive();
      if (v.score >= 85) markPlayed(cur.ph[0]);
      return;
    }
    if (stv === "empty") {
      clearWatchdog();
      v.status = "empty"; v.heard = ""; v.score = null; v.msg = "لم أسمعك جيدًا، أعد المحاولة.";
      renderVoice(); return;
    }
    if (stv === "error") {
      clearWatchdog();
      v.status = "error"; v.errCode = null; v.msg = o.msg || "لم أسمعك جيدًا، أعد المحاولة.";
      renderVoice(); return;
    }
  };
  window.onSpeechSheet = function (o) {
    var s = state.speech;
    if (!s || !o) return;
    if (o.status === "processing") { s.status = "processing"; s.msg = o.msg || ""; renderSpeech(); return; }
    if (o.status === "result") {
      clearWatchdog();
      var raw = (o.text || "").trim();
      if (!raw) { s.status = "empty"; renderSpeech(); return; }
      s.heard = raw; s.score = speechScore(s.target, raw); s.status = "result"; renderSpeech(); return;
    }
    if (o.status === "empty") { clearWatchdog(); s.status = "empty"; renderSpeech(); return; }
    if (o.status === "error") { clearWatchdog(); s.status = "error"; s.msg = o.msg || "لم أسمعك جيدًا، أعد المحاولة."; s.errCode = null; renderSpeech(); return; }
  };
  window.onMicPermission = function (ok, permanent) {
    clearWatchdog();
    if (!state.speech) return;
    if (ok) return;
    state.speech.status = "error";
    state.speech.msg = permanent
      ? "إذن الميكروفون مرفوض. افتح إعدادات التطبيق وامنحه إذن الميكروفون، ثم أعد المحاولة."
      : "لم تُمنح إذن الميكروفون، فلا يمكن التحقق من النطق.";
    renderSpeech();
  };


  /* ---------------- voice practice tab ---------------- */
  function drawWave() {
    var c = $("vwave");
    if (!c || !state.voice) return;
    var v = state.voice;
    var arr = v.recording ? (v.live || []) : (v.envelope || []);
    var ctx = c.getContext("2d");
    var W = c.width, H = c.height;
    ctx.clearRect(0, 0, W, H);
    if (!arr.length) {
      ctx.fillStyle = "#e6ece7";
      ctx.fillRect(0, H / 2 - 1, W, 2);
      return;
    }
    var bw = 6, gap = 3;
    var maxBars = Math.max(1, Math.floor(W / (bw + gap)));
    var shown = arr.slice(-maxBars);
    ctx.fillStyle = v.recording ? "#CD212A" : "#008C45";
    for (var i = 0; i < shown.length; i++) {
      var hh = Math.max(4, Math.round((shown[i] / 100) * (H - 6)));
      var x = W - (shown.length - i) * (bw + gap);
      ctx.fillRect(x, (H - hh) / 2, bw, hh);
    }
  }

  function voiceSec() { return sectionById(state.voice.sec) || SECTIONS[0]; }
  function dailySections() {
    return ["q1", "q2", "q3", "q4", "q5", "q6", "q7", "q8", "q9", "q10"].map(sectionById).filter(Boolean);
  }
  function dailyTotal() {
    var n = 0;
    dailySections().forEach(function (x) { n += x.phrases.length; });
    return n;
  }
  function dailyRows() {
    return dailySections().map(function (x) {
      var on = (state.voice.pool === "section" && state.voice.sec === x.id) ? " on" : "";
      return '<div class="vdayrow' + on + '" data-act="vpick" data-id="' + x.id + '">' +
        "<span>" + esc(x.ar) + '</span><span dir="ltr" class="vdayn">' + x.phrases.length + "</span></div>";
    }).join("");
  }
  function voiceList() {
    var pool = state.voice.pool || "section";
    var out = [];
    if (pool === "daily") { dailySections().forEach(function (x) { out = out.concat(x.phrases); }); return out; }
    if (pool === "all") { SECTIONS.forEach(function (x) { out = out.concat(x.phrases); }); return out; }
    return voiceSec().phrases;
  }
  function voiceCurrent() {
    var list = voiceList();
    var i = Math.max(0, Math.min(state.voice.idx, list.length - 1));
    return { ph: list[i], i: i, total: list.length };
  }
  function colorWords(target, heard) {
    var T = (target || "").split(/\s+/).filter(Boolean);
    var H = normSpeech(heard).split(" ").filter(Boolean);
    var out = [];
    for (var i = 0; i < T.length; i++) {
      var w = normSpeech(T[i]);
      if (w.length <= 1) { out.push('<span class="wok">' + esc(T[i]) + "</span>"); continue; }
      var ok = false;
      for (var j = 0; j < H.length; j++) {
        if (!H[j] || !w) continue;
        if (H[j] === w) { ok = true; break; }
        if (w.length >= 4) {
          var d = lev(w.split(""), H[j].split(""));
          if (d <= (w.length >= 8 ? 2 : 1)) { ok = true; break; }
        }
      }
      out.push('<span class="' + (ok ? "wok" : "wbad") + '">' + esc(T[i]) + "</span>");
    }
    return out.join(" ");
  }
  function vMsg(t, cls) { state.voice.status = "error"; state.voice.msg = t; renderVoice(); }
  function vMove(d) {
    var n = voiceList().length;
    state.voice.idx = (state.voice.idx + d + n) % n;
    state.voice.status = "idle"; state.voice.heard = ""; state.voice.score = null;
    renderVoice();
  }
  function vCompare() {
    var v = state.voice, cur = voiceCurrent();
    if (!v.hasRec) { vMsg("سجّل صوتك أولًا ثم اضغط «قارن»."); return; }
    if (!window.Android || !Android.compare) { vMsg("المقارنة تعمل داخل التطبيق على الهاتف."); return; }
    try { Android.compare(cur.ph[0], cur.ph[1]); } catch (e) { vMsg("تعذّرت المقارنة."); }
  }
  function vRandom() {
    var list = voiceList();
    state.voice.idx = Math.floor(Math.random() * list.length);
    state.voice.status = "idle"; state.voice.heard = ""; state.voice.score = null;
    renderVoice();
  }
  function startRecTimer() {
    stopRecTimer();
    state.voice.recSecs = 0;
    state.recTimer = setInterval(function () {
      state.voice.recSecs++;
      var el = $("vrectime");
      if (el) el.textContent = fmtSecs(state.voice.recSecs);
    }, 1000);
  }
  function stopRecTimer() {
    if (state.recTimer) { clearInterval(state.recTimer); state.recTimer = null; }
  }
  function fmtSecs(n) {
    var m = Math.floor(n / 60), s = n % 60;
    return (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s;
  }
  function toggleRecord() {
    var v = state.voice;
    if (!window.Android || !Android.startRecord) { vMsg("التسجيل يعمل داخل التطبيق على الهاتف."); return; }
    try {
      if (v.recording) { Android.stopRecord(); v.recording = false; renderVoice(); }
      else { Android.startRecord(); }
    } catch (e) { vMsg("تعذّر التسجيل"); }
  }
  function vStartCheck() {
    var v = state.voice;
    if (!window.Android) { vMsg("التحقق من النطق يعمل داخل التطبيق على الهاتف."); return; }
    if (vBusy()) return;
    if (!v.hasRec) { vMsg("سجّل صوتك أولًا، ثم اضغط «تحقّق من نطقي» ليحلّل التطبيق تسجيلك."); return; }
    state.voiceActive = true;
    v.status = "asking"; v.errCode = null; v.heard = ""; v.score = null; v.msg = "أحلّل تسجيلك…";
    renderVoice();
    armWatchdog("voice", 90000);
    if (window.Android && Android.verifyFile) {
      try { Android.verifyFile(); return; } catch (e) {}
    }
    vMsg("التحقق من الملف غير مدعوم على هذا الجهاز.");
    return;
  }

  function vBusy() {
    var st = state.voice.status;
    return st === "asking" || st === "ready" || st === "speaking" || st === "processing";
  }
  function statusHtml(v) {
    var ph = voiceCurrent().ph;
    var res;
    if (v.status === "asking") res = '<div class="vmsg">' + (v.msg ? esc(v.msg) : "بانتظار إذن الميكروفون…") + "</div>";
    else if (v.status === "ready" || v.status === "speaking") res = '<div class="vmsg live">أستمع… انطق العبارة الآن</div>';
    else if (v.status === "processing") res = '<div class="vmsg">' + (v.msg ? esc(v.msg) : "أتحقّق من النطق…") + "</div>";
    else if (v.status === "result") {
      var vd = verdictOf(v.score);
      res = '<div class="verdict ' + vd.cls + '"><b>' + vd.t + '</b><span dir="ltr">' + v.score + '%</span></div>' +
        '<div class="colored" dir="ltr">' + colorWords(ph[1], v.heard) + "</div>" +
        (v.heard ? '<div class="vheard"><span>سمعت:</span> <span dir="ltr">' + esc(v.heard) + "</span></div>" : "") +
        '<div class="vmsg">' + esc(vd.d) + "</div>";
    } else if (v.status === "empty") {
      res = '<div class="vmsg err">لم أسمعك جيدًا، أعد المحاولة.</div>' +
        '<button class="vbtn ghost full" data-act="vcheck">أعد المحاولة</button>' +
        '<button class="vbtn ghost full" data-act="vcompare">قارن: تسجيلك ثم النطق الصحيح</button>';
    } else if (v.status === "error") {
      res = '<div class="vmsg err">' + esc(v.msg || "لم أسمعك جيدًا، أعد المحاولة.") + "</div>" +
        '<button class="vbtn ghost full" data-act="vcheck">أعد المحاولة</button>' +
        '<button class="vbtn ghost full" data-act="vcompare">قارن: تسجيلك ثم النطق الصحيح</button>';
    }
    else res = '<div class="vmsg">اسمع العبارة، سجّل صوتك، ثم اضغط «تحقّق آلي من التسجيل». والفحص يجري داخل سفاري، ويحتاج إنترنت.</div>';
    return res;
  }
  function updateVoiceLive() {
    var box = $("vstatus"), btn = $("vcheckbtn");
    if (!box || !btn) { renderVoice(); return; }
    box.innerHTML = statusHtml(state.voice);
    if (vBusy()) { btn.setAttribute("disabled", "disabled"); btn.textContent = "جارٍ التحقق…"; }
    else { btn.removeAttribute("disabled"); btn.textContent = "تحقّق آلي من التسجيل"; }
    drawWave();
  }

  function vListHtml() {
    var list = voiceList();
    var rows = list.map(function (ph, i) {
      return '<button class="vlrow" data-act="vjump" data-idx="' + i + '">' +
        '<span class="vlit" dir="ltr">' + esc(ph[1]) + "</span>" +
        '<span class="vlar">' + esc(arText({ 0: ph[0], 2: ph[2] })) + "</span></button>";
    }).join("");
    return '<div class="vlov">' +
      '<div class="vlhead"><b>كل الجمل · ' + list.length + '</b>' +
        '<button class="vlx" data-act="vcloselist">إغلاق</button></div>' +
      '<div class="vllist">' + rows + "</div></div>";
  }

  function renderVoice() {
    var cur = voiceCurrent(), s = cur.s, ph = cur.ph, v = state.voice;
    var secs = "", listed = {};
    CATS.forEach(function (cat) {
      var inner = "";
      cat.ids.forEach(function (id) {
        var x = sectionById(id);
        if (!x || listed[id]) return;
        listed[id] = 1;
        inner += '<option value="' + x.id + '"' + (x.id === state.voice.sec ? " selected" : "") + ">" + esc(x.ar) + " (" + x.phrases.length + ")</option>";
      });
      if (inner) secs += '<optgroup label="' + esc(cat.title) + '">' + inner + "</optgroup>";
    });
    var rest = "";
    SECTIONS.forEach(function (x) {
      if (listed[x.id]) return;
      listed[x.id] = 1;
      rest += '<option value="' + x.id + '"' + (x.id === state.voice.sec ? " selected" : "") + ">" + esc(x.ar) + " (" + x.phrases.length + ")</option>";
    });
    if (rest) secs += '<optgroup label="أقسام أخرى">' + rest + "</optgroup>";
    var res = statusHtml(v);

    $("screen-voice").innerHTML =
      '<div class="sectionhead"><div><h2>تمارين بصوتك</h2><div class="it2">LA PRONUNCIA</div></div></div>' +
      '<div class="voicecard">' +
        (v.recording ? '<div class="vrecbadge"><span class="dot"></span> يسجّل <span id="vrectime" dir="ltr">' + fmtSecs(v.recSecs) + "</span></div>" : "") +
        '<div class="vtarget" dir="ltr">' + esc(ph[1]) + "</div>" +
        '<div class="var">' + esc(arText({ 0: ph[0], 2: ph[2] })) + "</div>" +
        '<canvas id="vwave" class="vwave"></canvas>' +
        '<div class="vrow">' +
          '<button class="vbtn" data-act="vplay">اسمع النطق الصحيح</button>' +
          '<button class="vbtn ghost' + (v.recording ? " rec" : "") + '" data-act="vrec">' + (v.recording ? "أوقف التسجيل" : "سجّل صوتك") + "</button>" +
        "</div>" +
        (v.hasRec ? '<button class="vbtn ghost full" data-act="vrecplay">اسمع تسجيلك</button>' : "") +
        (v.hasRec ? '<button class="bigbtn green" data-act="vcompare">قارن: تسجيلك ثم النطق الصحيح</button>' : "") +
        '<button class="vbtn ghost full" id="vcheckbtn" data-act="vcheck"' + (vBusy() ? ' disabled' : '') + ">" + (vBusy() ? "جارٍ التحقق…" : "تحقّق آلي من التسجيل") + "</button>" +
        '<div id="vstatus">' + res + "</div>" +
      "</div>" +
      '<div class="vnav">' +
        '<button class="vnavbtn" data-act="vprev">السابق</button>' +
        '<button class="vnavbtn" data-act="vnext">التالي</button>' +
      "</div>" +
      '<div class="vrow2">' +
        '<button class="vbtn ghost" data-act="vopenlist">كل الجمل (' + cur.total + ")</button>" +
        '<button class="vbtn ghost" data-act="vrand">عبارة عشوائية</button>' +
      "</div>" +
      '<div class="vpool">' +
        '<button class="vpoolbtn' + (state.voice.pool === "daily" ? " on" : "") + '" data-act="vpooldaily">الكلام اليومي (' + dailyTotal() + ")</button>" +
        '<button class="vpoolbtn' + (state.voice.pool === "all" ? " on" : "") + '" data-act="vpoolall">كل الأقسام (' + allPhrases().length + ")</button>" +
      "</div>" +
      '<div class="vsecrow"><select id="vsec">' + secs + "</select></div>" +
      '<div class="hint">' + esc(speechHint()) + " أمّا تسجيلك فيبقى في هاتفك.</div>" +
      (v.listOpen ? vListHtml() : "");
    var cw = $("vwave");
    if (cw) { cw.width = Math.max(300, cw.clientWidth * 2); cw.height = 120; drawWave(); }
  }

  window.onLevel = function (v) {
    if (!state.voice) return;
    if (!state.voice.live) state.voice.live = [];
    state.voice.live.push(Math.max(0, Math.min(100, v | 0)));
    if (state.voice.live.length > 400) state.voice.live.shift();
    drawWave();
  };
  window.onRecord = function (o) {
    var v = state.voice;
    if (!o) return;
    if (o.status === "recording") { v.recording = true; v.errCode = null; v.live = []; v.envelope = []; startRecTimer(); renderVoice(); }
    else if (o.status === "stopped") {
      v.recording = false;
      stopRecTimer();
      v.hasRec = !!o.ok;
      if (o.levels && o.levels.length) v.envelope = o.levels;
      if (!o.ok) { v.status = "error"; v.errCode = "SIZE " + (o.size || 0); v.msg = "التسجيل قصير جدًا أو لم يُحفظ. أعد التسجيل واتركه ثانيتين على الأقل."; }
      renderVoice();
    }
    else if (o.status === "playing") { renderVoice(); }
    else if (o.status === "error") {
      v.recording = false; v.status = "error";
      v.errCode = (o.code === undefined ? null : o.code);
      v.msg = o.msg || "تعذّر التسجيل"; renderVoice();
    }
  };

  /* ---------------- start ---------------- */
  var tl = $("tab-lessons"), te = $("tab-ex"), tv = $("tab-voice");
  if (tl) tl.innerHTML = icon("book") + "<span>الدروس</span>";
  if (te) te.innerHTML = icon("target") + "<span>التمارين</span>";
  if (tv) tv.innerHTML = icon("mic") + "<span>تمارين بصوتك</span>";
  renderHome();
  setTimeout(function () { if (window.Android && window.Android.checkUpdate) Android.checkUpdate(); }, 1200);
  state.speechMode = (window.Android && Android.speechMode) ? Android.speechMode() : "vosk";
  setTimeout(function () { if (window.Android && window.Android.prepareEngine) { try { Android.prepareEngine(); } catch (e) {} } }, 1800);
})();
