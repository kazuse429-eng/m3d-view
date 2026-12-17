// 暗号文の復号（share.py の encrypt と対）。先頭12バイトが iv、中身は gzip。
var MC = (function () {
  function b64url(s) {
    s = s.replace(/-/g, "+").replace(/_/g, "/");
    while (s.length % 4) s += "=";
    return Uint8Array.from(atob(s), function (c) { return c.charCodeAt(0); });
  }
  async function bytes(keyText, buf) {
    var key = await crypto.subtle.importKey("raw", b64url(keyText), "AES-GCM", false, ["decrypt"]);
    var b = new Uint8Array(buf);
    var plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: b.slice(0, 12) }, key, b.slice(12));
    return new Response(new Blob([plain]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
  }
  async function text(keyText, buf) { return new TextDecoder().decode(await bytes(keyText, buf)); }
  return { bytes: bytes, text: text };
})();
