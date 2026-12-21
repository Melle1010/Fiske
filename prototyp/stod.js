// ================= STÖD FÖR ÄLDRE TELEFONER =================
// Lägger till sådant som saknas i äldre webbläsare. Laddas först av alla filer.
// roundRect saknas på iPhone och iPad med iOS 15 och äldre (t.ex. iPhone 6s och 7). Utan den stannade hela båtvyn där.
(() => {
  const P = window.CanvasRenderingContext2D && CanvasRenderingContext2D.prototype;
  if (P && !P.roundRect) P.roundRect = function (x, y, b, h, r) {
    r = Math.max(0, Math.min(+r || 0, b / 2, h / 2));
    this.moveTo(x + r, y);
    this.arcTo(x + b, y, x + b, y + h, r); this.arcTo(x + b, y + h, x, y + h, r);
    this.arcTo(x, y + h, x, y, r); this.arcTo(x, y, x + b, y, r);
    this.closePath();
  };
})();
