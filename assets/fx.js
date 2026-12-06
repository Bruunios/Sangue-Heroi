/* =========================================================
   Sangue Herói — animações compartilhadas por todas as páginas
   GSAP + ScrollTrigger + SplitText + Lenis (assets/vendor)
   Configuração no <body>:
     data-fx-page="landing | auth | onboarding | app | map | doc"
     data-fx-smooth="1"     -> rolagem suave (Lenis)
     data-fx-steps="goTo"   -> funções globais que trocam de etapa/tela
   ========================================================= */
(function () {
  var root = document.documentElement;
  var body = document.body;
  var page = body.getAttribute('data-fx-page') || '';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var G = !!(window.gsap && window.ScrollTrigger);
  var anim = G && !reduce;
  var lenis = null;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var curFile = location.pathname.split('/').pop() || 'index.html';

  root.classList.add('fx');
  if (anim) root.classList.add('fx-anim');

  /* ---------- Sessão ---------- */
  var cameFromNav = false;
  try { cameFromNav = sessionStorage.getItem('fx-nav') === '1'; sessionStorage.removeItem('fx-nav'); } catch (e) {}
  var firstVisit = true;
  try { firstVisit = !sessionStorage.getItem('fx-seen'); sessionStorage.setItem('fx-seen', '1'); } catch (e) {}

  /* ---------- Cortina ---------- */
  var DROP = '<svg class="fx-curtain-drop" viewBox="0 0 32 40"><defs><linearGradient id="fxDropG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#ffe3e3"/></linearGradient></defs>' +
    '<path d="M16 1C16 1 3 17 3 25.5 3 33.5 8.8 39 16 39S29 33.5 29 25.5C29 17 16 1 16 1Z" fill="url(#fxDropG)"/>' +
    '<path d="M10 27c0-4.5 2.6-7.2 5.5-7.8" stroke="#D32F2F" stroke-opacity=".35" stroke-width="2" stroke-linecap="round" fill="none"/></svg>';
  var ECG = '<svg class="fx-curtain-ecg" viewBox="0 0 180 40"><path d="M0 20H52L60 8L70 34L80 2L90 30L98 20H180"/></svg>';
  var curtain = document.createElement('div');
  curtain.className = 'fx-curtain';
  curtain.setAttribute('aria-hidden', 'true');
  curtain.innerHTML = '<div class="fx-curtain-in">' + DROP + ECG + '<span class="fx-curtain-name">Sangue Herói</span></div>';
  body.appendChild(curtain);
  var showCurtain = anim && (cameFromNav || (page === 'landing' && firstVisit));
  if (G) gsap.set(curtain, { y: 0, yPercent: showCurtain ? 0 : 100 });
  else if (showCurtain) curtain.classList.add('is-covering');
  var cDrop = curtain.querySelector('.fx-curtain-drop');
  var cEcg = curtain.querySelector('.fx-curtain-ecg path');
  var cName = curtain.querySelector('.fx-curtain-name');
  var ecgLen = 260;
  if (G) gsap.set(cEcg, { strokeDasharray: ecgLen, strokeDashoffset: showCurtain && !(page === 'landing' && !cameFromNav) ? 0 : ecgLen });

  /* ---------- Barra de progresso ---------- */
  var progress = null;
  if (page !== 'map') {
    progress = document.createElement('div');
    progress.className = 'fx-progress';
    body.appendChild(progress);
  }

  /* ---------- Navegação entre páginas com cortina ---------- */
  function go(href) {
    try { sessionStorage.setItem('fx-nav', '1'); } catch (e) {}
    if (!anim) { location.href = href; return; }
    gsap.killTweensOf([curtain, cDrop, cEcg, cName]);
    gsap.set(cEcg, { strokeDashoffset: ecgLen });
    gsap.fromTo(curtain, { y: 0, yPercent: 100 }, {
      yPercent: 0, duration: 0.65, ease: 'expo.inOut',
      onComplete: function () { location.href = href; }
    });
    gsap.fromTo(cDrop, { scale: 0.3, y: -40, autoAlpha: 0 }, { scale: 1, y: 0, autoAlpha: 1, duration: 0.6, delay: 0.22, ease: 'back.out(2)' });
    gsap.fromTo(cName, { y: 14, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.5, delay: 0.3, ease: 'expo.out' });
    gsap.to(cEcg, { strokeDashoffset: 0, duration: 0.55, delay: 0.25, ease: 'power2.inOut' });
  }
  window.FXgo = go;
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest('a');
    if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
    var href = a.getAttribute('href');
    if (!href || href.charAt(0) === '#' || href.indexOf('://') !== -1 || href.indexOf('mailto:') === 0 || href.indexOf('tel:') === 0 || href.indexOf('javascript:') === 0) return;
    if (!/\.html(#.*)?$/.test(href)) return;
    if (href.split('#')[0] === curFile) return;
    e.preventDefault();
    go(href);
  });
  window.addEventListener('pageshow', function (e) {
    if (e.persisted) { curtain.classList.remove('is-covering'); if (G) gsap.set(curtain, { y: 0, yPercent: 100 }); }
  });

  /* ---------- Navbar ---------- */
  var nav = $('#nav');
  var lastY = 0;
  function onScroll(y) {
    if (nav) {
      nav.classList.toggle('fx-scrolled', y > 20);
      if (page === 'landing') nav.classList.toggle('fx-hidden', y > lastY + 2 && y > 600);
      else if (y < lastY - 2) nav.classList.remove('fx-hidden');
    }
    lastY = y;
  }

  /* ---------- Sidebar: indicador que desliza entre os links ---------- */
  (function sidebar() {
    var sn = $('aside nav');
    if (!sn) return;
    var links = $$('a', sn);
    if (!links.length) return;
    var active = links.filter(function (l) { return l.getAttribute('href') === curFile; })[0] || links.filter(function (l) { return l.classList.contains('bg-red-50'); })[0];
    var ind = document.createElement('span');
    ind.className = 'fx-side-ind';
    sn.insertBefore(ind, sn.firstChild);
    function moveTo(el, hover) {
      if (!el) { ind.style.opacity = '0'; return; }
      ind.style.transform = 'translateY(' + el.offsetTop + 'px)';
      ind.style.height = el.offsetHeight + 'px';
      ind.style.opacity = '1';
      ind.classList.toggle('is-hover', !!hover && el !== active);
    }
    links.forEach(function (l) { l.addEventListener('mouseenter', function () { moveTo(l, true); }); });
    sn.addEventListener('mouseleave', function () { moveTo(active, false); });
    window.addEventListener('resize', function () { moveTo(active, false); });
    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(function () { moveTo(active, false); });
    setTimeout(function () { moveTo(active, false); }, 400);
  })();

  /* ---------- Navegação inferior do celular ---------- */
  (function bottomNav() {
    var bn = $('nav.fixed.bottom-0');
    if (!bn) return;
    var active = $$('a', bn).filter(function (l) { return l.getAttribute('href') === curFile; })[0];
    if (!active) return;
    active.classList.add('fx-bnav-active');
    var ind = document.createElement('span');
    ind.className = 'fx-bnav-ind';
    bn.appendChild(ind);
    function place() { ind.style.left = (active.offsetLeft + active.offsetWidth * 0.25) + 'px'; ind.style.width = (active.offsetWidth * 0.5) + 'px'; }
    place();
    window.addEventListener('resize', place);
  })();

  if (!anim) {
    window.addEventListener('scroll', function () { onScroll(window.scrollY); }, { passive: true });
    window.FX = { hearts: function () {}, lenis: null, anim: false };
    curtain.classList.remove('is-covering');
    if (G) gsap.set(curtain, { yPercent: 100 });
    $$('[data-fx-intro]').forEach(function (el) { el.removeAttribute('data-fx-intro'); });
    return;
  }

  /* =========================================================
     A PARTIR DAQUI: SÓ COM ANIMAÇÕES LIGADAS
     ========================================================= */
  gsap.registerPlugin(ScrollTrigger);
  if (window.SplitText) gsap.registerPlugin(SplitText);

  if (body.getAttribute('data-fx-smooth') === '1' && window.Lenis) {
    lenis = new Lenis({ lerp: 0.09 });
    lenis.on('scroll', function (l) { ScrollTrigger.update(); onScroll(l.scroll); });
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a[href^="#"]');
      if (!a) return;
      var id = a.getAttribute('href');
      if (id.length < 2) { e.preventDefault(); lenis.scrollTo(0, { duration: 1.4 }); return; }
      var t = document.querySelector(id);
      if (!t) return;
      e.preventDefault();
      lenis.scrollTo(t, { offset: -70, duration: 1.4 });
    });
  } else {
    window.addEventListener('scroll', function () { onScroll(window.scrollY); }, { passive: true });
  }

  if (progress) gsap.to(progress, { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: true } });

  /* ---------- Utilitários ---------- */
  function splitWords(el) {
    if (!window.SplitText) return [el];
    return new SplitText(el, { type: 'lines,words', linesClass: 'fx-line', wordsClass: 'fx-word' }).words;
  }
  function fmtNum(n, dec) { return n.toLocaleString('pt-BR', { minimumFractionDigits: dec, maximumFractionDigits: dec }); }
  function counter(el) {
    var end = parseFloat(el.getAttribute('data-count'));
    var dec = parseInt(el.getAttribute('data-decimals') || '0', 10);
    var from = parseFloat(el.getAttribute('data-from') || '0');
    var pre = el.getAttribute('data-prefix') || '', suf = el.getAttribute('data-suffix') || '';
    var o = { v: from };
    var put = function () { el.textContent = pre + fmtNum(o.v, dec) + suf; };
    put();
    ScrollTrigger.create({ trigger: el, start: 'top 94%', once: true, onEnter: function () { gsap.to(o, { v: end, duration: 2, ease: 'power3.out', onUpdate: put }); } });
  }
  // Números que o JS da página já preencheu (ex.: pontos do usuário)
  function liveNumber(el, delay) {
    var txt = (el.textContent || '').trim();
    if (!/^\d+$/.test(txt)) return;
    var end = parseInt(txt, 10);
    if (!end) return;
    var o = { v: 0 };
    el.textContent = '0';
    gsap.to(o, { v: end, duration: 1.6, delay: delay || 0.4, ease: 'power3.out', onUpdate: function () { el.textContent = Math.round(o.v); } });
  }
  function hearts(x, y, n) {
    n = n || 14;
    var svg = '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/></svg>';
    var drop = '<svg viewBox="0 0 32 40"><path fill="currentColor" d="M16 1C16 1 3 17 3 25.5 3 33.5 8.8 39 16 39S29 33.5 29 25.5C29 17 16 1 16 1Z"/></svg>';
    var colors = ['#D32F2F', '#EF5350', '#B71C1C', '#ff8a80'];
    for (var i = 0; i < n; i++) {
      var h = document.createElement('span');
      h.className = 'fx-heart';
      h.innerHTML = i % 3 === 2 ? drop : svg;
      h.style.left = (x - 11) + 'px';
      h.style.top = (y - 11) + 'px';
      h.style.color = colors[i % colors.length];
      body.appendChild(h);
      var ang = Math.random() * Math.PI * 2, dist = 60 + Math.random() * 110;
      gsap.fromTo(h, { scale: 0, rotate: 0 }, {
        x: Math.cos(ang) * dist, y: Math.sin(ang) * dist - 60, scale: 0.6 + Math.random() * 0.8,
        rotate: (Math.random() - 0.5) * 90, duration: 1.1 + Math.random() * 0.5, ease: 'power3.out',
        onComplete: (function (el) { return function () { gsap.to(el, { autoAlpha: 0, y: '+=30', duration: 0.4, onComplete: function () { el.remove(); } }); }; })(h)
      });
    }
  }
  var lastPX = innerWidth / 2, lastPY = innerHeight / 2;
  document.addEventListener('pointerdown', function (e) { lastPX = e.clientX; lastPY = e.clientY; }, true);
  window.FX = { hearts: hearts, heartsAtPointer: function (n) { hearts(lastPX, lastPY, n); }, lenis: lenis, anim: true, splitWords: splitWords };

  /* ---------- Efeitos de mouse ---------- */
  function magnetic(sel) {
    if (!fine) return;
    $$(sel).forEach(function (btn) {
      if (btn.dataset.fxMag) return;
      btn.dataset.fxMag = '1';
      var xTo = gsap.quickTo(btn, 'x', { duration: 0.6, ease: 'elastic.out(1, 0.4)' });
      var yTo = gsap.quickTo(btn, 'y', { duration: 0.6, ease: 'elastic.out(1, 0.4)' });
      btn.addEventListener('mousemove', function (e) {
        var r = btn.getBoundingClientRect();
        xTo((e.clientX - r.left - r.width / 2) * 0.25);
        yTo((e.clientY - r.top - r.height / 2) * 0.3);
      });
      btn.addEventListener('mouseleave', function () { xTo(0); yTo(0); });
    });
  }
  function tilt(sel, amount) {
    if (!fine) return;
    $$(sel).forEach(function (card) {
      if (card.dataset.fxTilt) return;
      card.dataset.fxTilt = '1';
      gsap.set(card, { transformPerspective: 900 });
      var rx = gsap.quickTo(card, 'rotationX', { duration: 0.5, ease: 'power3' });
      var ry = gsap.quickTo(card, 'rotationY', { duration: 0.5, ease: 'power3' });
      var layer = document.createElement('span');
      layer.className = 'fx-glow-layer';
      if (getComputedStyle(card).position === 'static') card.style.position = 'relative';
      card.classList.add('fx-glow');
      card.appendChild(layer);
      card.addEventListener('mousemove', function (e) {
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        ry((px - 0.5) * (amount || 10));
        rx(-(py - 0.5) * (amount || 10));
        card.style.setProperty('--mx', px * 100 + '%');
        card.style.setProperty('--my', py * 100 + '%');
      });
      card.addEventListener('mouseleave', function () { rx(0); ry(0); });
    });
  }
  function ripple(sel) {
    document.addEventListener('pointerdown', function (e) {
      var b = e.target.closest(sel);
      if (!b || b.disabled) return;
      var r = b.getBoundingClientRect();
      var s = document.createElement('span');
      var d = Math.max(r.width, r.height);
      s.className = 'fx-ripple';
      s.style.width = s.style.height = d + 'px';
      s.style.left = (e.clientX - r.left - d / 2) + 'px';
      s.style.top = (e.clientY - r.top - d / 2) + 'px';
      var cs = getComputedStyle(b);
      if (cs.position === 'static') b.style.position = 'relative';
      if (cs.overflow !== 'hidden') b.style.overflow = 'hidden';
      b.appendChild(s);
      setTimeout(function () { s.remove(); }, 700);
    });
  }

  /* ---------- Revelações ao rolar ---------- */
  function reveal(els, opts) {
    els = els.filter(function (el) { return el && !el.closest('[data-no-reveal]') && el.offsetParent !== null; });
    if (!els.length) return;
    opts = opts || {};
    gsap.set(els, { autoAlpha: 0, y: opts.y || 46 });
    ScrollTrigger.batch(els, {
      start: 'top 93%', once: true,
      onEnter: function (batch) {
        gsap.to(batch, { autoAlpha: 1, y: 0, duration: 1, stagger: 0.09, ease: 'expo.out', clearProps: 'transform,opacity,visibility' });
      }
    });
  }

  /* ---------- Troca de etapas/telas (onboarding, recuperar senha, quiz) ---------- */
  function hookSteps() {
    var names = (body.getAttribute('data-fx-steps') || '').split(',').filter(Boolean);
    names.forEach(function (entry) {
      var parts = entry.split(':'), name = parts[0].trim(), prefix = parts[1] || '';
      var orig = window[name];
      if (typeof orig !== 'function') return;
      window[name] = function (arg) {
        if (window.ScrollTrigger) setTimeout(function () { ScrollTrigger.refresh(); }, 50);
        var r = orig.apply(this, arguments);
        var el = typeof arg === 'number' ? document.getElementById((prefix || 's') + arg) : (typeof arg === 'string' ? document.getElementById(prefix + arg) : null);
        if (el) {
          var kids = $$(':scope > *', el).filter(function (k) { return k.offsetParent !== null; });
          if (kids.length === 1 && kids[0].children.length > 1) kids = $$(':scope > *', kids[0]);
          gsap.fromTo(kids, { y: 26, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.7, stagger: 0.06, ease: 'expo.out', clearProps: 'transform,opacity,visibility' });
        }
        return r;
      };
    });
  }

  /* ---------- Entradas por tipo de página ---------- */
  function sidebarIntro(tl) {
    var aside = $('aside');
    if (!aside || aside.offsetParent === null) return;
    tl.from(aside, { x: -40, autoAlpha: 0, duration: 0.9, ease: 'expo.out' }, 0)
      .from($$('nav > *', aside).concat($$(':scope > div:last-child > *', aside)), { x: -24, autoAlpha: 0, duration: 0.7, stagger: 0.05, ease: 'expo.out', clearProps: 'transform,opacity,visibility' }, 0.15);
  }
  function bottomNavIntro(tl) {
    var bn = $('nav.fixed.bottom-0');
    if (bn && bn.offsetParent !== null) tl.from(bn, { yPercent: 100, duration: 0.9, ease: 'expo.out' }, 0.2);
  }

  var intros = {
    app: function (tl) {
      sidebarIntro(tl);
      bottomNavIntro(tl);
      var header = $('header.sticky');
      if (header) tl.from($$(':scope > *', header), { y: -18, autoAlpha: 0, duration: 0.8, stagger: 0.08, ease: 'expo.out', clearProps: 'transform,opacity,visibility' }, 0.1);
      $$('[data-fx-hero]').forEach(function (h) {
        tl.from(h, { autoAlpha: 0, scale: 0.97, duration: 1, ease: 'expo.out', clearProps: 'transform,opacity,visibility' }, 0.15)
          .from($$('[data-fx-hero-item]', h), { y: 30, autoAlpha: 0, duration: 0.9, stagger: 0.08, ease: 'expo.out', clearProps: 'transform,opacity,visibility' }, 0.35);
      });
      var first = $$('[data-fx-first] > *');
      if (first.length) tl.from(first, { y: 40, autoAlpha: 0, scale: 0.96, duration: 0.9, stagger: 0.08, ease: 'expo.out', clearProps: 'transform,opacity,visibility' }, 0.25);
      $$('[data-fx-num]').forEach(function (el, i) { liveNumber(el, 0.5 + i * 0.08); });
    },
    map: function (tl) {
      sidebarIntro(tl);
      bottomNavIntro(tl);
      tl.from('.cep-panel', { y: 60, autoAlpha: 0, duration: 1, ease: 'expo.out', clearProps: 'transform,opacity,visibility' }, 0.25)
        .from('.map-hint', { y: -30, autoAlpha: 0, duration: 0.8, ease: 'expo.out', clearProps: 'transform,opacity,visibility' }, 0.45);
    },
    auth: function (tl) {
      tl.from('[data-fx-topbar]', { yPercent: -100, duration: 0.8, ease: 'expo.out' }, 0);
      var panel = $('[data-fx-panel]');
      if (panel && panel.offsetParent !== null) {
        tl.from(panel, { xPercent: -8, autoAlpha: 0, duration: 1.1, ease: 'expo.out' }, 0)
          .from($$('[data-fx-panel-item]', panel), { y: 30, autoAlpha: 0, duration: 0.9, stagger: 0.08, ease: 'expo.out' }, 0.3)
          .from($$('[data-fx-blob]', panel), { scale: 0, duration: 1.6, stagger: 0.15, ease: 'expo.out' }, 0.1);
        $$('[data-fx-blob]', panel).forEach(function (b, i) { gsap.to(b, { x: i ? 20 : -30, y: i ? -20 : 30, duration: 6 + i * 2, ease: 'sine.inOut', yoyo: true, repeat: -1 }); });
      }
      var title = $('[data-fx-title]');
      if (title) tl.from(splitWords(title), { yPercent: 110, duration: 0.9, stagger: 0.06, ease: 'expo.out' }, 0.2);
      var formKids = $$('[data-fx-form] > *').filter(function (k) { return k.offsetParent !== null; });
      tl.from($$('[data-fx-item]').concat(formKids), { y: 26, autoAlpha: 0, duration: 0.8, stagger: 0.06, ease: 'expo.out', clearProps: 'transform,opacity,visibility' }, 0.3);
    },
    onboarding: function (tl) {
      tl.from('[data-fx-topbar] > *', { y: -20, autoAlpha: 0, duration: 0.8, stagger: 0.08, ease: 'expo.out' }, 0)
        .from('[data-fx-card]', { y: 80, scale: 0.92, autoAlpha: 0, duration: 1.1, ease: 'expo.out', clearProps: 'transform,opacity,visibility' }, 0.1);
      var s1 = document.getElementById('s1');
      if (s1) tl.from($$(':scope > div:last-child > *', s1), { y: 24, autoAlpha: 0, duration: 0.8, stagger: 0.07, ease: 'expo.out', clearProps: 'transform,opacity,visibility' }, 0.4);
      $$('[data-fx-blob]').forEach(function (b, i) { gsap.to(b, { scale: 1.25, duration: 5 + i * 2, ease: 'sine.inOut', yoyo: true, repeat: -1 }); });
    },
    doc: function (tl) {
      var hero = $('[data-fx-hero]');
      if (!hero) return;
      var h1 = $('h1', hero);
      tl.from($('[data-fx-icon]', hero), { scale: 0, rotate: -90, duration: 1, ease: 'back.out(2)' }, 0.1);
      if (h1) tl.from(splitWords(h1), { yPercent: 110, duration: 0.9, stagger: 0.06, ease: 'expo.out' }, 0.2);
      tl.from($$('p', hero), { y: 20, autoAlpha: 0, duration: 0.8, ease: 'expo.out' }, 0.45);
      tl.from('#nav > *', { y: -20, autoAlpha: 0, duration: 0.8, ease: 'expo.out', clearProps: 'transform,opacity,visibility' }, 0);
      gsap.to($('[data-fx-icon]', hero), { y: -8, duration: 1.8, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 1.3 });
    }
  };

  function run() {
    var tl = gsap.timeline({ paused: true });
    if (intros[page]) intros[page](tl);
    if (window.FXPage && typeof window.FXPage.intro === 'function') window.FXPage.intro(tl, window.FX);
    $$('[data-fx-intro]').forEach(function (el) { el.removeAttribute('data-fx-intro'); });

    reveal($$('[data-reveal]').concat($$('[data-reveal-kids] > *')));
    $$('[data-count]').forEach(counter);
    $$('[data-speed]').forEach(function (el) {
      var s = parseFloat(el.getAttribute('data-speed'));
      gsap.to(el, { yPercent: s * 100, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    if (window.FXPage && typeof window.FXPage.scroll === 'function') window.FXPage.scroll(window.FX);
    hookSteps();
    // Listas preenchidas pelo JS (ex.: hemocentros encontrados)
    $$('[data-fx-list]').forEach(function (list) {
      if (!window.MutationObserver) return;
      new MutationObserver(function (muts) {
        var added = [];
        muts.forEach(function (m) { Array.prototype.forEach.call(m.addedNodes, function (n) { if (n.nodeType === 1) added.push(n); }); });
        if (added.length) gsap.fromTo(added, { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.6, stagger: 0.05, ease: 'expo.out', clearProps: 'transform,opacity,visibility' });
      }).observe(list, { childList: true });
    });

    magnetic('[data-magnetic], button[type=submit]');
    tilt('[data-tilt]', 8);
    ripple('button, [data-ripple]');

    if (showCurtain) {
      gsap.set(curtain, { y: 0, yPercent: 0 });
      var ct = gsap.timeline();
      if (page === 'landing' && !cameFromNav) {
        ct.fromTo(cDrop, { scale: 0.2, y: -120, autoAlpha: 0 }, { scale: 1, y: 0, autoAlpha: 1, duration: 0.8, ease: 'bounce.out' })
          .to(cEcg, { strokeDashoffset: 0, duration: 0.7, ease: 'power2.inOut' }, '-=0.2')
          .fromTo(cName, { y: 16, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.5, ease: 'expo.out' }, '-=0.5')
          .to(cDrop, { scale: 1.15, duration: 0.14, yoyo: true, repeat: 3, ease: 'power1.inOut' }, '-=0.1');
      }
      ct.to([cDrop, cName, cEcg.parentNode], { y: -20, autoAlpha: 0, duration: 0.35, stagger: 0.04, ease: 'power2.in' })
        .to(curtain, { yPercent: -100, duration: 0.9, ease: 'expo.inOut' }, '-=0.15')
        .add(function () { tl.play(); }, '-=0.55');
    } else {
      tl.play();
    }
    ScrollTrigger.refresh();
  }

  var fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  Promise.race([fontsReady, new Promise(function (r) { setTimeout(r, 1500); })]).then(run);
})();
