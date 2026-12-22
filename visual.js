/* Figura interativa da Margem Clara — estilo Kit Claro 2.0.0. */
(function () {
  'use strict';
  var fig = function (inner, box) {
    var el = document.getElementById('fig');
    if (el) el.innerHTML = '<svg viewBox="0 0 ' + (box || '480 140') + '">' + inner + '</svg>';
  };
  var R = function (x, y, w, h, c, r) {
    var rw = Math.max(0, w);
    var rad = r == null ? 8 : Math.min(r, rw / 2, h / 2);
    return '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + rw.toFixed(1) + '" height="' + h.toFixed(1) + '" rx="' + rad.toFixed(1) + '" class="' + c + '"/>';
  };
  var X = function (x, y, s, c, a) {
    return '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '"' + (c ? ' class="' + c + '"' : '') + (a ? ' text-anchor="' + a + '"' : '') + '>' + s + '</text>';
  };
  var pf = function (n) { return n.toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + '%'; };

  function drawSplit(r) {
    var s = R(0, 42, 480, 56, 'fs', 14);
    if (!r) {
      s += R(6, 48, 250, 44, 'fg', 10) + R(262, 48, 86, 44, 'fl', 8) + R(354, 48, 120, 44, 'fg', 10);
      s += X(131, 32, 'Custo', '', 'middle') + X(305, 32, 'Taxas', '', 'middle') + X(414, 32, 'Lucro', '', 'middle');
      return fig(s, '480 132');
    }
    var W = 468, x0 = 6;
    if (r.lucro < 0) {
      var tot = r.custoTotal + r.taxasVal;
      var wC = (r.custoTotal / tot) * W;
      var wT = W - wC;
      s += R(x0, 48, wC, 44, 'f2', 10);
      if (wT > 2) s += R(x0 + wC + 2, 48, Math.max(0, wT - 2), 44, 'fl', 8);
      s += X(240, 30, 'Custo + taxas superam o preço em ' + pf(Math.abs(r.margemPct)), 'd', 'middle');
      s += X(6, 120, 'Custo ' + pf(r.custoPct), '', 'start') + X(474, 120, 'Taxas ' + pf(r.taxasPct), '', 'end');
      return fig(s, '480 132');
    }
    var cP = Math.max(0, r.custoPct), tP = Math.max(0, r.taxasPct), mP = Math.max(0, r.margemPct);
    var sum = cP + tP + mP || 100;
    var wC = (cP / sum) * W, wT = (tP / sum) * W, wM = (mP / sum) * W;
    var cur = x0;
    if (wC > 1) { s += R(cur, 48, Math.max(2, wC - 2), 44, 'fl', 10); s += X(cur + wC / 2, 30, 'Custo ' + pf(cP), '', 'middle'); cur += wC; }
    if (wT > 1) { s += R(cur, 48, Math.max(2, wT - 2), 44, 'f2', 8); if (wT > 56) s += X(cur + wT / 2, 120, 'Taxas ' + pf(tP), '', 'middle'); cur += wT; }
    if (wM > 1) { s += R(cur, 48, Math.max(2, wM), 44, 'f1', 10); s += X(Math.min(440, cur + wM / 2), 30, 'Lucro ' + pf(mP), 'd', 'middle'); }
    if (wT <= 56 && tP > 0) s += X(240, 120, 'Taxas ' + pf(tP), '', 'middle');
    fig(s, '480 132');
  }

  function drawEq(r) {
    var bars = r ? [0.25, 0.5, 0.75, 1.0, 1.25] : [0.25, 0.5, 0.75, 1.0, 1.25];
    var s = '<line x1="0" x2="480" y1="48" y2="48" class="sg" stroke-width="2" stroke-dasharray="6 5"/>';
    s += X(474, 38, r ? 'Custos fixos' : 'Meta de equilíbrio', '', 'end');
    var slot = 480 / bars.length, w = 54;
    bars.forEach(function (f, i) {
      var h = Math.min(92, f * 72);
      var x = i * slot + (slot - w) / 2;
      var cls = !r ? 'fg' : (f >= 1 ? 'f1' : 'fl');
      s += R(x, 120 - h, w, h, cls, 8);
      var lbl = r ? Math.round(r.unInteiras * f) + ' un' : Math.round(f * 100) + '%';
      s += X(x + w / 2, 138, lbl, f === 1 && r ? 'd' : '', 'middle');
    });
    fig(s, '480 148');
  }

  Kit.onCalc(function (d) {
    if (!d) return;
    if (d.mode === 'equilibrio') drawEq(d.r);
    else drawSplit(d.r);
  });
})();
