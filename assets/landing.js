/* =========================================================
   Sangue Herói — efeitos exclusivos da página inicial
   (fx.js chama FXPage.intro e FXPage.scroll)
   ========================================================= */
(function () {
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- Compatibilidade de tipos (funciona mesmo sem animação) ---------- */
  var DOA_PARA = {
    'O-': ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'],
    'O+': ['O+', 'A+', 'B+', 'AB+'],
    'A-': ['A-', 'A+', 'AB-', 'AB+'],
    'A+': ['A+', 'AB+'],
    'B-': ['B-', 'B+', 'AB-', 'AB+'],
    'B+': ['B+', 'AB+'],
    'AB-': ['AB-', 'AB+'],
    'AB+': ['AB+']
  };
  var types = $$('.lp-type');
  var hint = $('#typesHint');
  var hintDefault = hint ? hint.textContent : '';
  var current = null;
  types.forEach(function (t) {
    var pct = parseFloat(t.getAttribute('data-pct'));
    t.style.setProperty('--fill', Math.max(14, Math.min(92, pct * 2.4)) + '%');
    t.addEventListener('click', function () {
      var ty = t.getAttribute('data-type');
      if (current === ty) { current = null; types.forEach(function (x) { x.classList.remove('is-src', 'is-ok', 'is-no'); }); if (hint) hint.textContent = hintDefault; return; }
      current = ty;
      var ok = DOA_PARA[ty];
      types.forEach(function (x) {
        var xt = x.getAttribute('data-type');
        x.classList.toggle('is-src', xt === ty);
        x.classList.toggle('is-ok', xt !== ty && ok.indexOf(xt) !== -1);
        x.classList.toggle('is-no', ok.indexOf(xt) === -1);
      });
      if (hint) hint.textContent = ty + ' pode doar para: ' + ok.join(', ');
      if (window.gsap && window.FX && FX.anim) {
        gsap.fromTo($$('.lp-type.is-ok'), { scale: 0.92 }, { scale: 1, duration: 0.6, stagger: 0.04, ease: 'back.out(2.5)', clearProps: 'scale' });
      }
    });
  });

  window.FXPage = {
    intro: function (tl, FX) {
      tl.from('#nav .wrap > *', { y: -24, autoAlpha: 0, duration: 0.9, stagger: 0.08, ease: 'expo.out', clearProps: 'transform,opacity,visibility' }, 0)
        .from('.lp-title .fx-in', { yPercent: 115, duration: 1.1, stagger: 0.12, ease: 'expo.out' }, 0.1)
        .from('.lp-hero [data-hero-item]', { y: 30, autoAlpha: 0, duration: 1, stagger: 0.1, ease: 'expo.out', clearProps: 'transform,opacity,visibility' }, 0.3)
        .to('.lp-underline path', { strokeDashoffset: 0, duration: 1, ease: 'power3.inOut' }, 0.8)
        .from('.lp-drop', { y: -260, scale: 0.6, autoAlpha: 0, duration: 1.3, ease: 'bounce.out' }, 0.2)
        .from('.lp-ring', { scale: 0.4, autoAlpha: 0, duration: 1.4, stagger: 0.12, ease: 'expo.out' }, 0.9)
        .from('.lp-float', { scale: 0.6, autoAlpha: 0, y: 30, duration: 1, stagger: 0.15, ease: 'back.out(1.8)' }, 1.1)
        .from('.lp-cell', { scale: 0, autoAlpha: 0, duration: 1.6, stagger: 0.08, ease: 'expo.out' }, 0.2)
        .from('.lp-scroll', { autoAlpha: 0, y: 20, duration: 0.8 }, 1.3);

      // Sangue enchendo a gota + ondas
      var liquid = $('.lp-liquid');
      if (liquid) {
        tl.fromTo(liquid, { y: 130 }, { y: 0, duration: 2.2, ease: 'power2.out' }, 0.9);
        gsap.to('.lp-wave-front', { x: 100, duration: 2.4, ease: 'none', repeat: -1 });
        gsap.to('.lp-wave-back', { x: -100, duration: 3.6, ease: 'none', repeat: -1 });
      }
      // Batimento dentro da gota e na base do hero
      var dEcg = $('.lp-drop-ecg');
      if (dEcg) {
        var len = dEcg.getTotalLength ? dEcg.getTotalLength() : 320;
        gsap.set(dEcg, { strokeDasharray: len * 0.45 + ' ' + len, strokeDashoffset: len * 0.45 });
        gsap.to(dEcg, { strokeDashoffset: -len, duration: 2, ease: 'none', repeat: -1, delay: 1.6 });
      }
      var hEcg = $('.lp-hero-ecg path');
      if (hEcg) {
        var hl = hEcg.getTotalLength ? hEcg.getTotalLength() : 1700;
        gsap.set(hEcg, { strokeDasharray: hl * 0.3 + ' ' + hl, strokeDashoffset: hl * 0.3 });
        gsap.to(hEcg, { strokeDashoffset: -hl, duration: 4.5, ease: 'none', repeat: -1, delay: 1 });
      }
      // Pulso da gota (batimento duplo)
      gsap.timeline({ repeat: -1, repeatDelay: 1.1, delay: 2.4 })
        .to('.lp-drop', { scale: 1.06, duration: 0.12, ease: 'power1.out', transformOrigin: '50% 60%' })
        .to('.lp-drop', { scale: 1, duration: 0.18 })
        .to('.lp-drop', { scale: 1.04, duration: 0.12 })
        .to('.lp-drop', { scale: 1, duration: 0.4, ease: 'power2.out' });
      gsap.to('.lp-ring-2', { rotate: 360, duration: 40, ease: 'none', repeat: -1 });
      gsap.to('.lp-float-1', { y: -12, duration: 2.6, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 2 });
      gsap.to('.lp-float-2', { y: 12, duration: 3, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 2.2 });
      $$('.lp-cell').forEach(function (c, i) {
        gsap.to(c, { y: (i % 2 ? -1 : 1) * (20 + i * 6), x: (i % 3 - 1) * 16, duration: 5 + i, ease: 'sine.inOut', yoyo: true, repeat: -1 });
      });
    },

    scroll: function (FX) {
      var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

      // Parallax do mouse no hero
      if (fine) {
        var hero = $('.lp-hero');
        var dx = gsap.quickTo('.lp-drop-wrap', 'x', { duration: 1, ease: 'power3' });
        var dy = gsap.quickTo('.lp-drop-wrap', 'y', { duration: 1, ease: 'power3' });
        var bx = gsap.quickTo('.lp-hero-bg', 'x', { duration: 1.4, ease: 'power3' });
        var by = gsap.quickTo('.lp-hero-bg', 'y', { duration: 1.4, ease: 'power3' });
        hero.addEventListener('mousemove', function (e) {
          var px = e.clientX / innerWidth - 0.5, py = e.clientY / innerHeight - 0.5;
          dx(px * 30); dy(py * 24); bx(px * -40); by(py * -30);
        });
      }
      // Hero sai de cena ao rolar
      gsap.to('.lp-hero-copy', { yPercent: -18, autoAlpha: 0.2, ease: 'none', scrollTrigger: { trigger: '.lp-hero', start: 'top top', end: 'bottom top', scrub: true } });
      gsap.to('.lp-hero-visual', { yPercent: 12, scale: 0.9, ease: 'none', scrollTrigger: { trigger: '.lp-hero', start: 'top top', end: 'bottom top', scrub: true } });

      // Faixa infinita que acelera com a rolagem
      var track = $('.lp-marquee-track');
      if (track) {
        var loop = gsap.to(track, { xPercent: -33.333, duration: 22, ease: 'none', repeat: -1 });
        var skewTo = gsap.quickTo(track, 'skewX', { duration: 0.5, ease: 'power3' });
        ScrollTrigger.create({
          trigger: '.lp-marquee', start: 'top bottom', end: 'bottom top',
          onUpdate: function (s) {
            var v = s.getVelocity();
            loop.timeScale(1 + Math.min(Math.abs(v) / 300, 5) * (v < 0 ? -1 : 1));
            skewTo(Math.max(-10, Math.min(10, v / -200)));
            clearTimeout(track._t);
            track._t = setTimeout(function () { gsap.to(loop, { timeScale: 1, duration: 0.6 }); skewTo(0); }, 120);
          }
        });
      }

      // Títulos de seção divididos em palavras
      $$('[data-split]').forEach(function (h) {
        var words = FX.splitWords(h);
        gsap.from(words, { yPercent: 115, duration: 1, stagger: 0.06, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 88%', once: true } });
      });

      // Passo a passo: linha que enche e passos que acendem
      var steps = $$('.lp-step');
      var big = $('#stepBig');
      gsap.to('.lp-steps-fill', { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.lp-steps', start: 'top 65%', end: 'bottom 65%', scrub: 0.6 } });
      gsap.set(steps, { autoAlpha: 0, x: 40 });
      steps.forEach(function (s, i) {
        ScrollTrigger.create({ trigger: s, start: 'top 90%', once: true, onEnter: function () { gsap.to(s, { autoAlpha: 1, x: 0, duration: 1, ease: 'expo.out', clearProps: 'transform,opacity,visibility' }); } });
        var setBig = function () {
          if (!big) return;
          var n = '0' + (i + 1);
          if (big.textContent === n) return;
          gsap.fromTo(big, { yPercent: 60, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.5, ease: 'expo.out', onStart: function () { big.textContent = n; } });
        };
        ScrollTrigger.create({
          trigger: s, start: 'top 65%', end: 'bottom 65%',
          onEnter: function () { s.classList.add('is-on'); setBig(); },
          onEnterBack: setBig,
          onLeaveBack: function () { s.classList.remove('is-on'); if (i > 0 && big) { var n = '0' + i; gsap.fromTo(big, { yPercent: -60, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.5, ease: 'expo.out', onStart: function () { big.textContent = n; } }); } }
        });
      });

      // Tipos sanguíneos: bolsas enchem ao aparecer
      gsap.from('.lp-type', { y: 50, autoAlpha: 0, rotate: function (i) { return i % 2 ? 3 : -3; }, duration: 1, stagger: 0.06, ease: 'expo.out', clearProps: 'transform,opacity,visibility', scrollTrigger: { trigger: '#typesGrid', start: 'top 88%', once: true } });
      gsap.from('.lp-type-fill', { height: 0, duration: 1.8, stagger: 0.06, ease: 'power3.out', delay: 0.3, scrollTrigger: { trigger: '#typesGrid', start: 'top 88%', once: true } });

      // Benefícios entram em cascata
      gsap.set('.lp-ben', { autoAlpha: 0, y: 60 });
      ScrollTrigger.batch('.lp-ben', {
        start: 'top 90%', once: true,
        onEnter: function (b) { gsap.to(b, { autoAlpha: 1, y: 0, duration: 1, stagger: 0.1, ease: 'expo.out', clearProps: 'transform,opacity,visibility' }); }
      });

      // CTA: coração pulsando e crescendo com a rolagem
      gsap.fromTo('.lp-cta-heart', { scale: 0.6, rotate: -10 }, { scale: 1.15, rotate: 6, ease: 'none', scrollTrigger: { trigger: '.lp-cta', start: 'top bottom', end: 'bottom top', scrub: true } });
      $$('[data-hearts]').forEach(function (b) {
        b.addEventListener('mouseenter', function () {
          var r = b.getBoundingClientRect();
          FX.hearts(r.left + r.width / 2, r.top + r.height / 2, 10);
        });
      });

      // Palavra gigante do rodapé
      gsap.from('.lp-foot-word span', { yPercent: 100, autoAlpha: 0, duration: 1.2, stagger: 0.12, ease: 'expo.out', scrollTrigger: { trigger: '.lp-foot-word', start: 'top 98%', once: true } });

      // Ícones dos números giram ao entrar
      gsap.from('.lp-stat-ico', { rotate: -90, scale: 0.4, duration: 1.1, stagger: 0.08, ease: 'back.out(2)', scrollTrigger: { trigger: '#stats', start: 'top 85%', once: true } });
    }
  };
})();
