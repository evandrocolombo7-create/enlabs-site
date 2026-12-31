/* Páginas de projeto (PT e EN): galeria, ampliação e menu do celular.
   Cada página define window.PROJETO = { nome, imagens: [{ src, r, label, section }] }. */
(function () {
  'use strict';

  var EN = document.documentElement.lang === 'en';
  var IMAGES = window.PROJETO.imagens;
  var NAME = window.PROJETO.nome;
  var main = document.querySelector('[data-gallery]');
  var breakdown = document.querySelector('[data-gallery-breakdown]');

  /* uploads/pasta/foto.jpg -> uploads/web/pasta/foto-900.webp (versões leves para a tela) */
  function light(src, w) {
    return decodeURIComponent(src).replace('uploads/', 'uploads/web/').replace(/ /g, '-').toLowerCase()
      .replace(/\.jpg$/, '-' + w + '.webp');
  }

  IMAGES.forEach(function (item, i) {
    var inBreakdown = item.section === 'breakdown';
    var first = i === 0;
    var btn = document.createElement('button');
    btn.className = item.section === 'final' ? 'ec-feature-item' : 'ec-grid-item';
    btn.type = 'button';
    btn.style.setProperty('--r', item.r);
    btn.setAttribute('data-index', String(i));
    btn.setAttribute('aria-label', (EN ? 'Open image: ' : 'Abrir imagem: ') + item.label);
    var img = document.createElement('img');
    if (!first) img.loading = 'lazy';
    img.alt = NAME + ' — ' + item.label;
    img.sizes = first ? '(max-width:1440px) 100vw, 1330px' : '(max-width:820px) 100vw, 50vw';
    img.srcset = light(item.src, 900) + ' 900w, ' + light(item.src, 1600) + ' 1600w';
    img.src = light(item.src, 1600);
    var label = document.createElement('span');
    label.className = 'ec-grid-label';
    label.textContent = item.label;
    btn.appendChild(img);
    btn.appendChild(label);
    (inBreakdown ? breakdown : main).appendChild(btn);
  });

  /* ---------- ampliação ---------- */
  var box = document.querySelector('[data-lightbox]');
  var boxImg = document.querySelector('[data-lightbox-img]');
  var boxCap = document.querySelector('[data-lightbox-caption]');
  var boxCount = document.querySelector('[data-lightbox-count]');
  var closeBtn = document.querySelector('[data-lightbox-close]');
  var current = 0;
  var opener = null;
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-label', NAME);

  function pad(n) { return n < 10 ? '0' + n : String(n); }
  function at(i) { return (i + IMAGES.length) % IMAGES.length; }

  function render() {
    var item = IMAGES[current];
    boxImg.src = item.src;
    boxImg.alt = NAME + ' — ' + item.label;
    boxCap.textContent = item.label;
    boxCount.textContent = pad(current + 1) + ' / ' + pad(IMAGES.length);
    new Image().src = IMAGES[at(current + 1)].src;
  }
  function open(i, from) {
    current = i;
    opener = from;
    render();
    box.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    closeBtn.focus();
  }
  function close() {
    box.classList.remove('is-open');
    document.body.style.overflow = '';
    if (opener) opener.focus();
  }
  function step(d) { current = at(current + d); render(); }

  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-index]');
    if (btn) open(Number(btn.getAttribute('data-index')), btn);
  });
  closeBtn.addEventListener('click', close);
  document.querySelector('[data-lightbox-prev]').addEventListener('click', function () { step(-1); });
  document.querySelector('[data-lightbox-next]').addEventListener('click', function () { step(1); });
  box.addEventListener('click', function (e) { if (e.target === box) close(); });

  /* celular: deslizar troca a imagem */
  var x0 = null, y0 = null;
  box.addEventListener('touchstart', function (e) {
    x0 = e.touches.length === 1 ? e.touches[0].clientX : null;
    y0 = e.touches[0].clientY;
  }, { passive: true });
  box.addEventListener('touchend', function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
    x0 = null;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) step(dx < 0 ? 1 : -1);
  }, { passive: true });

  window.addEventListener('keydown', function (e) {
    if (!box.classList.contains('is-open')) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowLeft') step(-1);
    else if (e.key === 'ArrowRight') step(1);
    else if (e.key === 'Tab') {
      /* o foco fica dentro da ampliação */
      var f = Array.prototype.slice.call(box.querySelectorAll('button'));
      var n = f.indexOf(document.activeElement) + (e.shiftKey ? -1 : 1);
      e.preventDefault();
      f[(n + f.length) % f.length].focus();
    }
  });

  /* ---------- menu do celular ---------- */
  var toggle = document.querySelector('[data-nav-toggle]');
  var links = document.querySelector('[data-nav-links]');
  function menu(isOpen) {
    links.classList.toggle('is-open', isOpen);
    toggle.classList.toggle('is-open', isOpen);
    toggle.setAttribute('aria-expanded', String(isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';
  }
  toggle.addEventListener('click', function () { menu(!links.classList.contains('is-open')); });
  links.addEventListener('click', function (e) { if (e.target.tagName === 'A') menu(false); });
  window.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && links.classList.contains('is-open')) menu(false);
  });
})();
