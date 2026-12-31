/* =========================================================
   Planos e pacotes de moedas, desenhados a partir de V.plans() (vendas.js). Nunca preço fixo no HTML.
   Marcadores na página:
     [data-plans-monthly]  cartões dos planos mensais
     [data-plans-packs]    cartões dos pacotes avulsos
   ========================================================= */
(function () {
  var V = window.EnlabsVendas;

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function ctaSoon(label) {
    return '<a class="ec-btn" href="' + V.avisoUrl + '" target="_blank" rel="noopener noreferrer">' + label + '</a>';
  }

  // uma informação por linha: rótulo à esquerda, valor à direita
  function facts(p) {
    function row(k, v) { return '<div><dt>' + k + '</dt><dd>' + v + '</dd></div>'; }
    return '<dl class="tz-plan-facts">' +
      row('Em 1K', p.coins + ' imagens') +
      row('Em 2K', Math.floor(p.coins / 2) + ' imagens') +
      row('Em 4K ou 360°', Math.floor(p.coins / 3) + ' imagens') +
      row('Cada moeda', V.money(Math.round(p.price_cents / p.coins), 2)) + '</dl>';
  }

  function monthlyCard(p) {
    var cta = V.abertas
      ? '<a class="ec-btn" href="/conta?assinar=' + encodeURIComponent(p.id) + '">Assinar plano</a>'
      : ctaSoon('Quero ser avisado');
    return '<article class="tz-plan">' +
      '<h3>' + esc(p.name) + '</h3>' +
      '<p class="tz-plan-price">' + V.money(p.price_cents).replace('R$ ', '<span>R$</span>') + '<small>/mês</small></p>' +
      '<p class="tz-plan-coins"><strong>' + p.coins + ' moedas</strong> por mês</p>' +
      facts(p) + cta + '</article>';
  }

  function packCard(p) {
    var cta = V.abertas
      ? '<a class="ec-btn" href="/conta?comprar=' + p.coins + '">Comprar pacote</a>'
      : ctaSoon('Quero ser avisado');
    return '<article class="tz-plan tz-plan--coin">' +
      '<h3>' + esc(p.name) + '</h3>' +
      '<p class="tz-plan-price">' + V.money(p.price_cents).replace('R$ ', '<span>R$</span>') + '</p>' +
      facts(p) + cta + '</article>';
  }

  function fail(el) {
    el.innerHTML = '<p class="tz-plans-error">Não foi possível carregar os preços agora. <button type="button" class="tz-retry" onclick="location.reload()">Tentar de novo</button></p>';
  }

  var monthlyEl = document.querySelector('[data-plans-monthly]');
  var packsEl = document.querySelector('[data-plans-packs]');
  if (!monthlyEl && !packsEl) return;

  V.plans().then(function (p) {
    if (monthlyEl) monthlyEl.innerHTML = p.monthly.map(monthlyCard).join('');
    if (packsEl) packsEl.innerHTML = p.packs.map(packCard).join('');
  }).catch(function () {
    if (monthlyEl) fail(monthlyEl);
    if (packsEl) packsEl.innerHTML = '';
  });
})();
