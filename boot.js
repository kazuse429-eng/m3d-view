// 入れ物：リンクの #k=… の鍵で d.bin を復号し、画面を組み立てる。鍵が無ければ何も出さない。
(async function () {
  var msg = document.getElementById("boot");
  function say(t) { msg.textContent = t; }
  // 入れ物（このファイルのある所）は全ページ共用、中身（d.bin）と鍵はページごと。鍵を覚える名前もページごとに分ける
  var base = new URL(".", document.currentScript ? document.currentScript.src : location.href);
  var page = new URL(".", location.href).pathname.slice(base.pathname.length);      // 直下は ""、下の階は "t1/" など
  var slot = "m3d.k" + (page ? "." + page.replace(/\/$/, "") : "");
  if ("serviceWorker" in navigator) navigator.serviceWorker.register(base.pathname + "sw.js").catch(function () {});
  var m = /[#&]k=([A-Za-z0-9_-]{43})/.exec(location.hash), key = m && m[1];
  try { if (key) localStorage.setItem(slot, key); else key = localStorage.getItem(slot); } catch (e) {}
  if (!key) return say("このページは、リンクを受け取った人だけが見られます。");
  if (!window.crypto || !crypto.subtle || !window.DecompressionStream) return say("この端末のブラウザでは開けません。iOS / ブラウザを新しくしてください。");
  var app;
  try {
    var r = await fetch("d.bin", { cache: "no-cache" });
    if (!r.ok) throw new Error("net");
    var buf = await r.arrayBuffer();
    try { app = JSON.parse(await MC.text(key, buf)); } catch (e) { return say("リンクが古いか、正しくありません。新しいリンクを受け取ってください。"); }
  } catch (e) { return say("読み込めませんでした。電波のよい所で開き直してください。"); }
  document.title = app.title;
  var st = document.createElement("style"); st.textContent = app.style; document.head.appendChild(st);
  msg.remove();
  document.body.insertAdjacentHTML("beforeend", app.body);
  window.__AR = app.ar;
  var s = document.createElement("script"); s.textContent = app.script; document.body.appendChild(s);
  // AR 用のデータは画面が出てから裏で取りに行く（端末の中だけの一時 URL にして AR に渡す）
  app.ar.forEach(async function (it) {
    try {
      var r = await fetch(it.bin, { cache: "no-cache" });
      if (!r.ok) throw new Error("net");
      it.url = URL.createObjectURL(new Blob([await MC.bytes(key, await r.arrayBuffer())], { type: "model/vnd.usdz+zip" }));
    } catch (e) { it.err = true; }
    if (window.__arReady) window.__arReady();
  });
})();
