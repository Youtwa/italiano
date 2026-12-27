/* إيطاليانو — طبقة الويب: تقوم مقام طبقة أندرويد داخل سفاري.
   التسجيل والاستماع يعملان بمحرّك المتصفح، بلا أي إضافة خارجية. */
(function () {
  "use strict";
  if (window.Android) return;

  var SR = window.SpeechRecognition || window.webkitSpeechRecognition || null;
  var rec = { mr: null, chunks: [], stream: null, actx: null, analyser: null, data: null, raf: 0, levels: [], url: null, blob: null };
  var recog = null;

  function toast(msg) {
    var d = document.getElementById("wb-toast");
    if (!d) { d = document.createElement("div"); d.id = "wb-toast"; document.body.appendChild(d); }
    d.textContent = msg;
    d.className = "on";
    clearTimeout(d._t);
    d._t = setTimeout(function () { d.className = ""; }, 2800);
  }

  function stopStream() {
    if (rec.raf) { cancelAnimationFrame(rec.raf); rec.raf = 0; }
    if (rec.stream) { try { rec.stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {} rec.stream = null; }
    if (rec.actx) { try { rec.actx.close(); } catch (e) {} rec.actx = null; }
    rec.analyser = null; rec.data = null;
  }

  function meter() {
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      rec.actx = new AC();
      var src = rec.actx.createMediaStreamSource(rec.stream);
      rec.analyser = rec.actx.createAnalyser();
      rec.analyser.fftSize = 512;
      src.connect(rec.analyser);
      rec.data = new Uint8Array(rec.analyser.fftSize);
      var tick = function () {
        if (!rec.analyser || !rec.data) return;
        rec.analyser.getByteTimeDomainData(rec.data);
        var sum = 0, i, d;
        for (i = 0; i < rec.data.length; i++) { d = (rec.data[i] - 128) / 128; sum += d * d; }
        var rms = Math.sqrt(sum / rec.data.length);
        var v = Math.max(0, Math.min(100, Math.round(rms * 260)));
        rec.levels.push(v);
        if (rec.levels.length > 4000) rec.levels.shift();
        if (window.onLevel) window.onLevel(v);
        rec.raf = requestAnimationFrame(tick);
      };
      tick();
    } catch (e) {}
  }

  function envelope(levels) {
    if (!levels || !levels.length) return [];
    var n = Math.min(90, levels.length), out = [], step = levels.length / n, i, j, s, e, sum, c;
    for (i = 0; i < n; i++) {
      s = Math.floor(i * step); e = Math.max(s + 1, Math.floor((i + 1) * step)); sum = 0; c = 0;
      for (j = s; j < e && j < levels.length; j++) { sum += levels[j]; c++; }
      out.push(c ? Math.round(sum / c) : 0);
    }
    return out;
  }

  function startRecord() {
    if (rec.mr && rec.mr.state === "recording") return;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) {
      if (window.onRecord) window.onRecord({ status: "error", msg: "هذا المتصفح لا يدعم التسجيل. استعمل سفاري الحديث." });
      return;
    }
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
      rec.stream = stream;
      rec.chunks = []; rec.levels = [];
      var mime = "", list = ["audio/mp4", "audio/aac", "audio/webm;codecs=opus", "audio/webm"];
      for (var i = 0; i < list.length; i++) {
        if (window.MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(list[i])) { mime = list[i]; break; }
      }
      try { rec.mr = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream); }
      catch (e) { rec.mr = new MediaRecorder(stream); }
      rec.mr.ondataavailable = function (e) { if (e.data && e.data.size) rec.chunks.push(e.data); };
      rec.mr.onstop = function () {
        var type = (rec.mr && rec.mr.mimeType) || "audio/mp4";
        var blob = new Blob(rec.chunks, { type: type });
        if (rec.url) { try { URL.revokeObjectURL(rec.url); } catch (e) {} rec.url = null; }
        rec.blob = blob;
        if (blob.size > 1200) rec.url = URL.createObjectURL(blob);
        var env = envelope(rec.levels);
        stopStream();
        if (window.onRecord) window.onRecord({ status: "stopped", ok: blob.size > 2400, size: blob.size, levels: env });
      };
      rec.mr.start();
      if (window.onRecord) window.onRecord({ status: "recording" });
      meter();
    }).catch(function (e) {
      stopStream();
      var msg = (e && (e.name === "NotAllowedError" || e.name === "SecurityError"))
        ? "لم يُمنح إذن الميكروفون. من سفاري اضغط زر «aA» ثم إعدادات الموقع ثم اسمح بالميكروفون."
        : "تعذّر تشغيل الميكروفون.";
      if (window.onRecord) window.onRecord({ status: "error", msg: msg });
    });
  }

  function stopRecord() {
    if (rec.mr && rec.mr.state === "recording") rec.mr.stop();
    else stopStream();
  }

  function playRecord() {
    if (!rec.url) { toast("لا يوجد تسجيل محفوظ بعد."); return; }
    try {
      var a = new Audio(rec.url);
      a.onended = function () { if (window.onRecord) window.onRecord({ status: "stopped", ok: true, size: (rec.blob ? rec.blob.size : 1), levels: envelope(rec.levels) }); };
      a.play();
    } catch (e) {}
  }

  function playRef(id, thenStop) {
    try {
      var a = new Audio("audio/" + id + ".mp3");
      if (thenStop) a.onended = thenStop;
      a.play();
    } catch (e) {}
  }

  function deliver(text) {
    text = (text || "").trim();
    var o = { status: text ? "result" : "empty", text: text };
    if (window.onSpeechSheet) window.onSpeechSheet(o);
    if (window.onSpeech) window.onSpeech(o);
  }

  function fail(msg) {
    var o = { status: "error", msg: msg };
    if (window.onSpeechSheet) window.onSpeechSheet(o);
    if (window.onSpeech) window.onSpeech(o);
  }

  function listen(ms) {
    if (!SR) { fail("التحقق من النطق يحتاج سفاري 14.5 أو أحدث، مع إنترنت."); return; }
    if (rec.mr && rec.mr.state === "recording") stopRecord();
    try { if (recog) recog.abort(); } catch (e) {}
    recog = new SR();
    recog.lang = "it-IT";
    recog.interimResults = false;
    recog.maxAlternatives = 3;
    recog.continuous = false;
    var done = false;
    var timer = setTimeout(function () { if (!done) { done = true; try { recog.stop(); } catch (e) {} } }, ms || 9000);
    recog.onresult = function (e) {
      if (done) return;
      done = true; clearTimeout(timer);
      var t = "";
      try { t = (e.results[0][0].transcript || ""); } catch (er) {}
      deliver(t);
    };
    recog.onerror = function (e) {
      if (done) return;
      done = true; clearTimeout(timer);
      var code = e && e.error;
      var m = "لم أسمعك. اضغط الميكروفون وتكلّم فورًا.";
      if (code === "not-allowed" || code === "service-not-allowed") m = "لم يُمنح إذن الميكروفون. من سفاري: «aA» ثم إعدادات الموقع ثم الميكروفون.";
      else if (code === "network") m = "التحقق من النطق يحتاج إنترنت.";
      else if (code === "no-speech") m = "لم أسمع صوتًا. أعد المحاولة بصوت أوضح.";
      fail(m);
    };
    try { recog.start(); } catch (e) { fail("تعذّر تشغيل الميكروفون."); }
  }

  window.WebBridge = {
    listen: function (opts) { listen(opts && opts.ms); },
    supported: !!SR
  };

  window.Android = {
    appVersion: function () { return 114; },
    speechMode: function () { return SR ? "web" : "none"; },
    prepareEngine: function () {},
    checkUpdate: function () {},
    toast: toast,
    openUrl: function (url) { try { window.open(url, "_blank"); } catch (e) {} },
    openVoiceSettings: function () { toast("من سفاري: «aA» ثم إعدادات الموقع ثم الميكروفون."); },
    startRecord: startRecord,
    stopRecord: stopRecord,
    playRecord: playRecord,
    startListening: function () { listen(9000); },
    cancelListening: function () { try { if (recog) recog.abort(); } catch (e) {} },
    verifyFile: function () {
      if (window.onSpeech) window.onSpeech({ status: "processing", msg: "انطق العبارة الآن ليسمعها سفاري…" });
      listen(10000);
    },
    compare: function (id) {
      /* «قارن»: تسجيلك ثم النطق الصحيح */
      if (!rec.url) { toast("سجّل صوتك أولًا."); return; }
      try {
        var a = new Audio(rec.url);
        a.onended = function () { playRef(id); };
        a.play();
      } catch (e) { playRef(id); }
    }
  };
})();
