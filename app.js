/* Margem Clara 2.0.0 — 100% client-side, zero localStorage. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var brl = function (n) { return n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }); };
  var pct = function (n) { return n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '%'; };
  var num = function (n, d) { return n.toLocaleString('pt-BR', { minimumFractionDigits: d == null ? 2 : d, maximumFractionDigits: d == null ? 2 : d }); };

  function parseBR(v) {
    if (v == null) return null;
    var s = String(v).trim().replace(/[R$\s%]/g, '');
    if (!s) return null;
    if (s.indexOf(',') !== -1 && s.indexOf('.') !== -1) s = s.replace(/\./g, '').replace(',', '.');
    else s = s.replace(',', '.');
    var n = Number(s);
    return Number.isFinite(n) ? n : NaN;
  }

  function clearErrors(ids) { ids.forEach(function (id) { Kit.error($(id), ''); }); }

  function setMode(m) {
    var ok = (m === 'venda' || m === 'real' || m === 'equilibrio') ? m : 'venda';
    var seg = $('modo');
    if (seg && seg.value !== ok) seg.value = ok;
    ['venda', 'real', 'equilibrio'].forEach(function (k) {
      var el = $('sec-' + k);
      if (el) el.hidden = (k !== ok);
    });
    calc();
  }

  function renderEmpty(title, note) {
    $('resultado').innerHTML = '<h2 class="ans-label">' + title + '</h2><p class="ans-note">' + note + '</p>';
    Kit.show({ mode: $('modo').value, r: null });
  }

  function calcVenda() {
    clearErrors(['v-custo', 'v-margem', 'v-taxas', 'v-fixo']);
    var custo = parseBR($('v-custo').value);
    var margem = parseBR($('v-margem').value);
    var taxas = parseBR($('v-taxas').value);
    var fixo = parseBR($('v-fixo').value);
    if (taxas === null) taxas = 0;
    if (fixo === null) fixo = 0;

    if (custo === null || margem === null) {
      return renderEmpty('Resultado — Preço de venda', 'Informe o custo do produto e a margem líquida desejada para calcular o preço sugerido.');
    }
    var bad = false;
    if (isNaN(custo) || custo <= 0) { Kit.error($('v-custo'), 'Informe um custo maior que zero.'); bad = true; }
    if (isNaN(margem) || margem < 0 || margem >= 100) { Kit.error($('v-margem'), 'Use um percentual entre 0 e 99,9%.'); bad = true; }
    if (isNaN(taxas) || taxas < 0 || taxas >= 100) { Kit.error($('v-taxas'), 'Use um percentual entre 0 e 99,9%.'); bad = true; }
    if (isNaN(fixo) || fixo < 0) { Kit.error($('v-fixo'), 'O custo extra não pode ser negativo.'); bad = true; }
    if (!bad && (margem + taxas) >= 100) {
      Kit.error($('v-margem'), 'Margem + taxas precisa ser menor que 100%.');
      Kit.error($('v-taxas'), 'Soma com margem chegou a ' + pct(margem + taxas) + '.');
      bad = true;
    }
    if (bad) return renderEmpty('Resultado — Preço de venda', 'Corrija os campos destacados para ver o preço sugerido.');

    var custoTotal = custo + fixo;
    var divisor = 1 - (margem + taxas) / 100;
    var preco = custoTotal / divisor;
    var taxasVal = preco * (taxas / 100);
    var lucro = preco * (margem / 100);
    var markupMult = preco / custoTotal;
    var markupPct = (markupMult - 1) * 100;
    var custoPct = (custoTotal / preco) * 100;

    $('resultado').innerHTML =
      '<h2 class="ans-label">Preço de venda sugerido</h2>' +
      '<p class="ans-big" data-peek-value="Preço sugerido">' + brl(preco) + '</p>' +
      '<p class="ans-sub">Lucro líquido de <strong>' + brl(lucro) + '</strong> por unidade (' + pct(margem) + ' sobre a venda).</p>' +
      '<div class="res-grid">' +
        '<div class="res-tile"><span>Custo total</span><strong>' + brl(custoTotal) + '</strong></div>' +
        '<div class="res-tile"><span>Taxas e impostos</span><strong>' + brl(taxasVal) + ' (' + pct(taxas) + ')</strong></div>' +
        '<div class="res-tile"><span>Markup multiplicador</span><strong>' + num(markupMult, 2) + '×</strong></div>' +
        '<div class="res-tile"><span>Markup percentual</span><strong>+' + pct(markupPct) + '</strong></div>' +
      '</div>';

    Kit.show({ mode: 'venda', r: { preco: preco, custoTotal: custoTotal, taxasVal: taxasVal, lucro: lucro, custoPct: custoPct, taxasPct: taxas, margemPct: margem } });
  }

  function calcReal() {
    clearErrors(['r-preco', 'r-custo', 'r-taxas', 'r-fixo']);
    var preco = parseBR($('r-preco').value);
    var custo = parseBR($('r-custo').value);
    var taxas = parseBR($('r-taxas').value);
    var fixo = parseBR($('r-fixo').value);
    if (taxas === null) taxas = 0;
    if (fixo === null) fixo = 0;

    if (preco === null || custo === null) {
      return renderEmpty('Resultado — Margem real', 'Informe o preço de venda atual e o custo do produto para conferir sua margem líquida.');
    }
    var bad = false;
    if (isNaN(preco) || preco <= 0) { Kit.error($('r-preco'), 'Informe um preço maior que zero.'); bad = true; }
    if (isNaN(custo) || custo < 0) { Kit.error($('r-custo'), 'O custo não pode ser negativo.'); bad = true; }
    if (isNaN(taxas) || taxas < 0 || taxas >= 100) { Kit.error($('r-taxas'), 'Use um percentual entre 0 e 99,9%.'); bad = true; }
    if (isNaN(fixo) || fixo < 0) { Kit.error($('r-fixo'), 'O custo extra não pode ser negativo.'); bad = true; }
    if (bad) return renderEmpty('Resultado — Margem real', 'Corrija os campos destacados para conferir a margem.');

    var custoTotal = custo + fixo;
    var taxasVal = preco * (taxas / 100);
    var lucro = preco - custoTotal - taxasVal;
    var margemPct = (lucro / preco) * 100;
    var custoPct = (custoTotal / preco) * 100;
    var markupMult = custoTotal > 0 ? (preco / custoTotal) : 0;
    var markupPct = custoTotal > 0 ? (markupMult - 1) * 100 : 0;
    var warn = lucro < 0 ? '<p class="res-warn">Atenção: neste preço há <strong>prejuízo de ' + brl(Math.abs(lucro)) + '</strong> por unidade.</p>' : '';

    $('resultado').innerHTML =
      '<h2 class="ans-label">Margem líquida real</h2>' +
      '<p class="ans-big" data-peek-value="Margem líquida">' + pct(margemPct) + '</p>' +
      '<p class="ans-sub">' + (lucro >= 0 ? 'Lucro líquido' : 'Prejuízo') + ' de <strong>' + brl(lucro) + '</strong> em cada venda de ' + brl(preco) + '.</p>' +
      warn +
      '<div class="res-grid">' +
        '<div class="res-tile"><span>Custo total</span><strong>' + brl(custoTotal) + ' (' + pct(custoPct) + ')</strong></div>' +
        '<div class="res-tile"><span>Taxas e impostos</span><strong>' + brl(taxasVal) + ' (' + pct(taxas) + ')</strong></div>' +
        '<div class="res-tile"><span>Markup multiplicador</span><strong>' + (custoTotal > 0 ? num(markupMult, 2) + '×' : '—') + '</strong></div>' +
        '<div class="res-tile"><span>Markup percentual</span><strong>' + (custoTotal > 0 ? (markupPct >= 0 ? '+' : '') + pct(markupPct) : '—') + '</strong></div>' +
      '</div>';

    Kit.show({ mode: 'real', r: { preco: preco, custoTotal: custoTotal, taxasVal: taxasVal, lucro: lucro, custoPct: custoPct, taxasPct: taxas, margemPct: margemPct } });
  }

  function calcEquilibrio() {
    clearErrors(['e-fixos', 'e-preco', 'e-custo', 'e-taxas']);
    var fixos = parseBR($('e-fixos').value);
    var preco = parseBR($('e-preco').value);
    var custo = parseBR($('e-custo').value);
    var taxas = parseBR($('e-taxas').value);
    if (taxas === null) taxas = 0;

    if (fixos === null || preco === null || custo === null) {
      return renderEmpty('Resultado — Ponto de equilíbrio', 'Informe os custos fixos mensais, o preço médio e o custo variável por unidade.');
    }
    var bad = false;
    if (isNaN(fixos) || fixos <= 0) { Kit.error($('e-fixos'), 'Informe custos fixos maiores que zero.'); bad = true; }
    if (isNaN(preco) || preco <= 0) { Kit.error($('e-preco'), 'Informe um preço maior que zero.'); bad = true; }
    if (isNaN(custo) || custo < 0) { Kit.error($('e-custo'), 'O custo variável não pode ser negativo.'); bad = true; }
    if (isNaN(taxas) || taxas < 0 || taxas >= 100) { Kit.error($('e-taxas'), 'Use um percentual entre 0 e 99,9%.'); bad = true; }
    if (bad) return renderEmpty('Resultado — Ponto de equilíbrio', 'Corrija os campos destacados para calcular o ponto de equilíbrio.');

    var taxasVal = preco * (taxas / 100);
    var mc = preco - custo - taxasVal;
    if (mc <= 0) {
      Kit.error($('e-preco'), 'Preço não cobre custo variável e taxas.');
      return renderEmpty('Resultado — Ponto de equilíbrio', 'A margem de contribuição unitária ficou zerada ou negativa (' + brl(mc) + '). Aumente o preço ou reduza custos variáveis.');
    }

    var mcPct = (mc / preco) * 100;
    var unExatas = fixos / mc;
    var unInteiras = Math.ceil(unExatas);
    var fatMin = unExatas * preco;
    var fatInteiro = unInteiras * preco;

    $('resultado').innerHTML =
      '<h2 class="ans-label">Ponto de equilíbrio mensal</h2>' +
      '<p class="ans-big" data-peek-value="Ponto de equilíbrio">' + unInteiras.toLocaleString('pt-BR') + ' vendas</p>' +
      '<p class="ans-sub">Faturamento mínimo de <strong>' + brl(fatMin) + '</strong>/mês para cobrir ' + brl(fixos) + ' de custos fixos.</p>' +
      '<div class="res-grid">' +
        '<div class="res-tile"><span>Margem de contribuição</span><strong>' + brl(mc) + '/un</strong></div>' +
        '<div class="res-tile"><span>Índice de contribuição</span><strong>' + pct(mcPct) + '</strong></div>' +
        '<div class="res-tile"><span>Faturamento (' + unInteiras + ' un.)</span><strong>' + brl(fatInteiro) + '</strong></div>' +
        '<div class="res-tile"><span>Média por dia (30d)</span><strong>' + num(unExatas / 30, 1) + ' un/dia</strong></div>' +
      '</div>';

    Kit.show({ mode: 'equilibrio', r: { fixos: fixos, mc: mc, mcPct: mcPct, unInteiras: unInteiras, fatMin: fatMin, preco: preco } });
  }

  function calc() {
    var m = $('modo').value;
    if (m === 'venda') calcVenda();
    else if (m === 'real') calcReal();
    else calcEquilibrio();
  }

  function loadExample() {
    var m = $('modo').value;
    if (m === 'venda') {
      $('v-custo').value = '80,00';
      $('v-margem').value = '25';
      $('v-taxas').value = '15';
      $('v-fixo').value = '0,00';
    } else if (m === 'real') {
      $('r-preco').value = '150,00';
      $('r-custo').value = '80,00';
      $('r-taxas').value = '18';
      $('r-fixo').value = '10,00';
    } else {
      $('e-fixos').value = '4500,00';
      $('e-preco').value = '120,00';
      $('e-custo').value = '55,00';
      $('e-taxas').value = '12,5';
    }
    calc();
  }

  function clearAll() {
    ['v-custo', 'v-margem', 'v-taxas', 'v-fixo', 'r-preco', 'r-custo', 'r-taxas', 'r-fixo', 'e-fixos', 'e-preco', 'e-custo', 'e-taxas'].forEach(function (id) {
      var el = $(id);
      if (el) { el.value = ''; Kit.error(el, ''); }
    });
    calc();
  }

  function init() {
    $('modo').addEventListener('change', function () { setMode($('modo').value); });
    document.querySelectorAll('ct-field').forEach(function (f) {
      f.addEventListener('input', calc);
      f.addEventListener('change', calc);
    });
    $('btn-exemplo').addEventListener('click', loadExample);
    $('btn-limpar').addEventListener('click', clearAll);

    var h = (location.hash || '').replace('#', '').toLowerCase();
    var p = new URLSearchParams(location.search).get('modo');
    var initial = p || h;
    if (initial === 'real' || initial === 'equilibrio' || initial === 'venda') setMode(initial);
    else calc();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
