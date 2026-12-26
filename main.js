/* =====================================================================
   Page de vente — animations (GSAP 3 + ScrollTrigger + SplitText, Lenis)
   et liens de commande.
   ===================================================================== */
(function () {
  'use strict';

  /* ---- À COMPLÉTER avant la mise en ligne -------------------------------
     NOM         : nom du produit (remplace partout les éléments [data-nom])
     WHATSAPP    : numéro du vendeur au format international, chiffres seuls (ex. 22890000000)
     MOMO        : numéros Mobile Money (Moov Money, Mixx by Yas) affichés dans « Acheter »
     TELECHARGER : lien direct vers l'installateur sur GitHub ; à changer à chaque nouvelle version */
  var CONFIG = { NOM: 'Manipia', WHATSAPP: '22896868468', MOMO: 'Moov Money\u00a096\u00a086\u00a084\u00a068 · Mixx by Yas\u00a070\u00a001\u00a076\u00a043', TELECHARGER: 'https://github.com/Bdjiedjom/manipia/releases/download/v1.0.1/Manipia-Setup-1.0.1.exe' };

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var root = document.documentElement;

  /* ---- nom du produit, liens de commande et de téléchargement */
  $$('[data-nom]').forEach(function (el) { el.textContent = CONFIG.NOM; });
  document.title = document.title.replace('Manipia', CONFIG.NOM);
  $$('.js-telecharger').forEach(function (a) { if (CONFIG.TELECHARGER) { a.href = CONFIG.TELECHARGER; a.target = '_blank'; a.rel = 'noopener'; } });
  $$('.js-commander').forEach(function (a) {
    if (!CONFIG.WHATSAPP) return;
    a.href = 'https://wa.me/' + CONFIG.WHATSAPP + '?text=' + encodeURIComponent('Bonjour, je souhaite commander ' + (a.getAttribute('data-offre') || 'une licence') + ' de ' + CONFIG.NOM + '.');
    a.target = '_blank'; a.rel = 'noopener';
  });
  $$('.js-momo').forEach(function (s) { if (CONFIG.MOMO) s.textContent = ' : ' + CONFIG.MOMO; });

  var reduit = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- vidéos du logiciel : lecture seulement quand elles sont à l'écran (jamais si l'utilisateur limite le mouvement) */
  var clips = $$('video.clip');
  if (!reduit && 'IntersectionObserver' in window) {
    var vuClip = new IntersectionObserver(function (e) {
      e.forEach(function (x) { var v = x.target; if (x.isIntersecting) { if (v.preload === 'none') v.preload = 'auto'; var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause(); });
    }, { threshold: 0.25 });
    clips.forEach(function (v) { vuClip.observe(v); });
  }
  var gsap = window.gsap, ST = window.ScrollTrigger, Split = window.SplitText;
  if (reduit || !gsap || !ST || !Split) { root.classList.add('reduced'); faqSimple(); return; }

  gsap.registerPlugin(ST, Split);
  root.classList.add('anim');
  var bureau = window.matchMedia('(min-width: 901px)').matches;
  var pointeurFin = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---- défilement fluide (Lenis) synchronisé avec ScrollTrigger */
  var lenis = null;
  if (window.Lenis) {
    lenis = new window.Lenis({ duration: 1.15, easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); }, smoothWheel: true });
    lenis.on('scroll', ST.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
  }
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href'); if (id.length < 2 && id !== '#') return;
      var cible = id === '#' || id === '#top' ? 0 : $(id); if (cible === null) return;
      e.preventDefault();
      if (lenis) lenis.scrollTo(cible, { offset: -40, duration: 1.6 }); else window.scrollTo({ top: cible === 0 ? 0 : cible.offsetTop - 40, behavior: 'smooth' });
    });
  });

  /* ---- titres découpés en lignes (masquées) par SplitText */
  function couper(el) { return Split.create(el, { type: 'lines', mask: 'lines', linesClass: 'line' }); }

  /* ---- écran d'ouverture, puis entrée du héros */
  var intro = gsap.timeline({ defaults: { ease: 'expo.out' } });
  var flacon = $('.loader-flask .glass'), liquide = $('.loader-flask .liq');
  [flacon, liquide].forEach(function (p) { var L = p.getTotalLength(); gsap.set(p, { strokeDasharray: L, strokeDashoffset: L }); });
  var compte = { v: 0 }, n = $('.loader-count .n');
  intro.to(flacon, { strokeDashoffset: 0, duration: 1.4, ease: 'power2.inOut' }, 0)
    .to(liquide, { strokeDashoffset: 0, duration: .6, ease: 'power2.out' }, 1.0)
    .to(compte, { v: 100, duration: 1.6, ease: 'power3.inOut', onUpdate: function () { n.textContent = Math.round(compte.v); } }, 0)
    .to('.loader-bar i', { scaleX: 1, duration: 1.6, ease: 'power3.inOut' }, 0)
    .to('.loader > *', { yPercent: -60, opacity: 0, duration: .6, stagger: .05, ease: 'power3.in' }, 1.75)
    .to('.loader', { clipPath: 'inset(0 0 100% 0)', duration: 1.1, ease: 'expo.inOut' }, 2.05)
    .set('.loader', { display: 'none' });
  gsap.set('.loader', { clipPath: 'inset(0 0 0% 0)' });

  var heros = couper($('.hero-title'));
  gsap.set(heros.lines, { yPercent: 130 });
  intro.to(heros.lines, { yPercent: 0, duration: 1.5, stagger: .1 }, 2.45)
    .fromTo('.hero .fade-in', { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 1.2, stagger: .08 }, 2.8)
    .from('.nav', { y: -30, opacity: 0, duration: 1.2 }, 2.7)
    .from('.orb', { scale: .4, opacity: 0, duration: 2.4, ease: 'power2.out' }, 2.2)
    .add(function () { if (lenis) lenis.start(); }, 2.6);

  /* ---- héros : halos lumineux qui suivent la souris, titre qui s'éloigne au défilement */
  if (pointeurFin) {
    var ox = gsap.quickTo('.orb-a', 'x', { duration: 2.2, ease: 'power3.out' }), oy = gsap.quickTo('.orb-a', 'y', { duration: 2.2, ease: 'power3.out' });
    var bx = gsap.quickTo('.orb-b', 'x', { duration: 3, ease: 'power3.out' }), by = gsap.quickTo('.orb-b', 'y', { duration: 3, ease: 'power3.out' });
    window.addEventListener('pointermove', function (e) {
      var dx = e.clientX / innerWidth - .5, dy = e.clientY / innerHeight - .5;
      ox(dx * 220); oy(dy * 160); bx(-dx * 160); by(-dy * 120);
    });
  }
  gsap.to('.orb-a', { xPercent: -12, yPercent: 10, duration: 9, ease: 'sine.inOut', yoyo: true, repeat: -1 });
  gsap.to('.orb-b', { xPercent: 14, yPercent: -12, duration: 11, ease: 'sine.inOut', yoyo: true, repeat: -1 });
  gsap.to('.hero-title', { yPercent: -18, opacity: .15, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hero-foot, .hero-kicker', { y: -60, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.hero', start: '30% top', end: '80% top', scrub: true } });

  /* ---- navigation : se cache en descendant, revient en remontant */
  var nav = $('.nav'), navCache = false;
  ST.create({ start: 0, end: 'max', onUpdate: function (s) {
    nav.classList.toggle('scrolled', s.scroll() > 30);
    var cacher = s.direction === 1 && s.scroll() > innerHeight * .8;
    if (cacher !== navCache) { navCache = cacher; gsap.to(nav, { yPercent: cacher ? -110 : 0, duration: .7, ease: 'expo.out', overwrite: 'auto' }); }
  } });

  /* ---- curseur personnalisé (ordinateur seulement) */
  if (pointeurFin) {
    root.classList.add('has-cursor');
    var cur = $('.cursor'), lab = $('.cursor-ring span');
    var dx = gsap.quickTo('.cursor-dot', 'x', { duration: .12, ease: 'power3' }), dy = gsap.quickTo('.cursor-dot', 'y', { duration: .12, ease: 'power3' });
    var rx = gsap.quickTo('.cursor-ring', 'x', { duration: .55, ease: 'power3' }), ry = gsap.quickTo('.cursor-ring', 'y', { duration: .55, ease: 'power3' });
    var vu = false;
    window.addEventListener('pointermove', function (e) { if (!vu) { vu = true; gsap.set(['.cursor-dot', '.cursor-ring'], { x: e.clientX, y: e.clientY }); gsap.to(cur, { opacity: 1, duration: .4 }); } dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY); });
    $$('a, button, summary, [data-hover]').forEach(function (el) {
      el.addEventListener('pointerenter', function () { cur.classList.add('hover'); });
      el.addEventListener('pointerleave', function () { cur.classList.remove('hover'); });
    });
    $$('[data-cursor]').forEach(function (el) {
      el.addEventListener('pointerenter', function () { lab.textContent = el.getAttribute('data-cursor'); cur.classList.add('label'); });
      el.addEventListener('pointerleave', function () { cur.classList.remove('label'); });
    });
    document.addEventListener('pointerleave', function () { gsap.to(cur, { opacity: 0, duration: .3 }); });
    document.addEventListener('pointerenter', function () { gsap.to(cur, { opacity: 1, duration: .3 }); });

    /* boutons aimantés */
    $$('.magnet').forEach(function (b) {
      var span = $('span', b);
      b.addEventListener('pointermove', function (e) {
        var r = b.getBoundingClientRect(), mx = e.clientX - r.left - r.width / 2, my = e.clientY - r.top - r.height / 2;
        gsap.to(b, { x: mx * .28, y: my * .38, duration: .6, ease: 'power3.out' });
        gsap.to(span, { x: mx * .12, y: my * .16, duration: .6, ease: 'power3.out' });
      });
      b.addEventListener('pointerleave', function () { gsap.to([b, span], { x: 0, y: 0, duration: 1.1, ease: 'elastic.out(1, .35)' }); });
    });

    /* cartes de prix inclinées en 3D */
    $$('.tilt').forEach(function (c) {
      var rX = gsap.quickTo(c, 'rotationX', { duration: .8, ease: 'power3' }), rY = gsap.quickTo(c, 'rotationY', { duration: .8, ease: 'power3' });
      c.addEventListener('pointermove', function (e) {
        var r = c.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        rY((px - .5) * 12); rX((.5 - py) * 10);
        c.style.setProperty('--gx', (px * 100) + '%'); c.style.setProperty('--gy', (py * 100) + '%');
      });
      c.addEventListener('pointerleave', function () { rX(0); rY(0); });
    });
  }

  /* ---- titres de section : lignes qui montent à l'entrée */
  $$('.split').forEach(function (el) {
    if (el.classList.contains('hero-title')) return;
    var s = couper(el);
    gsap.from(s.lines, { yPercent: 130, duration: 1.4, stagger: .1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 85%' } });
  });
  ST.batch('.fade-up', { start: 'top 90%', onEnter: function (els) { gsap.fromTo(els, { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 1.3, stagger: .1, ease: 'expo.out', overwrite: true }); } });

  /* ---- manifeste : les mots s'allument au fil du défilement */
  var mots = Split.create('.manifesto-text', { type: 'words', wordsClass: 'word' });
  gsap.to(mots.words, { opacity: 1, ease: 'none', stagger: .1, scrollTrigger: { trigger: '.manifesto-text', start: 'top 78%', end: 'bottom 45%', scrub: true } });

  /* ---- chiffres : compteurs */
  $$('[data-count]').forEach(function (el) {
    var fin = +el.getAttribute('data-count'), suf = el.getAttribute('data-suffix') || '', o = { v: 0 };
    el.textContent = '0' + suf;
    gsap.to(o, { v: fin, duration: 2.2, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%' }, onUpdate: function () { el.textContent = Math.round(o.v) + suf; } });
  });
  gsap.from('.num', { opacity: 0, y: 60, duration: 1.4, stagger: .1, ease: 'expo.out', scrollTrigger: { trigger: '.numbers', start: 'top 85%' } });

  /* ---- défilé de titres : vitesse et sens suivent le défilement */
  $$('.velo-row').forEach(function (row, i) {
    var inner = $('.velo-inner', row); row.appendChild(inner.cloneNode(true)); row.appendChild(inner.cloneNode(true));
    var sens = i % 2 ? 1 : -1;
    var boucle = gsap.fromTo(row.children, { xPercent: sens < 0 ? 0 : -100 }, { xPercent: sens < 0 ? -100 : 0, duration: 38, ease: 'none', repeat: -1 });
    ST.create({ trigger: '.velo', start: 'top bottom', end: 'bottom top', onUpdate: function (s) {
      var v = s.getVelocity();
      gsap.to(boucle, { timeScale: (s.direction === 1 ? 1 : -1) * (1 + Math.min(6, Math.abs(v) / 400)), duration: .25, overwrite: true });
      gsap.to(boucle, { timeScale: s.direction === 1 ? 1 : -1, duration: 1.4, delay: .25, ease: 'power2.out' });
    } });
  });

  /* ---- étapes d'achat : le trait se dessine */
  var trait = $('.steps-line path');
  if (trait) gsap.fromTo(trait, { strokeDasharray: '1000 1000', strokeDashoffset: 1000 }, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: '.steps', start: 'top 80%', end: 'top 35%', scrub: true } });

  /* ---- appel final : le texte se remplit ; grand nom du pied de page qui monte */
  gsap.to('.fill-text', { backgroundPosition: '0% 0', ease: 'none', stagger: .25, scrollTrigger: { trigger: '.final-title', start: 'top 92%', end: 'center 62%', scrub: true } });
  gsap.from('.wordmark', { yPercent: 60, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.footer', start: 'top bottom', end: 'bottom bottom', scrub: true } });

  /* ---- effets réservés aux grands écrans : zoom du produit, galerie horizontale, image découverte */
  var mm = gsap.matchMedia();
  mm.add('(min-width: 901px)', function () {
    var z = gsap.timeline({ scrollTrigger: { trigger: '.zoom', start: 'top top', end: 'bottom bottom', scrub: 1 } });
    z.fromTo('.zoom-frame', { scale: .5, borderRadius: 28 }, { scale: 1, borderRadius: 10, ease: 'power2.inOut', duration: 1 })
      .fromTo('.zoom-frame .clip', { scale: 1.15 }, { scale: 1, ease: 'power2.inOut', duration: 1 }, 0)
      .fromTo('.zoom-caption span', { opacity: 0, y: 30 }, { opacity: 1, y: 0, stagger: .12, duration: .3 }, .55)
      .to('.zoom-caption span', { opacity: 0, duration: .15 }, 1.05);

    var piste = $('.hg-track');
    var defile = gsap.to(piste, { x: function () { return -(piste.scrollWidth - innerWidth); }, ease: 'none', scrollTrigger: { trigger: '.hgallery', start: 'top top', end: function () { return '+=' + (piste.scrollWidth - innerWidth); }, pin: true, scrub: 1, invalidateOnRefresh: true } });
    $$('.panel').forEach(function (p) {
      gsap.fromTo($('img, video', p), { xPercent: -12 }, { xPercent: 0, ease: 'none', scrollTrigger: { trigger: p, containerAnimation: defile, start: 'left right', end: 'right left', scrub: true } });
      gsap.from($('.panel-txt', p), { y: 40, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: p, containerAnimation: defile, start: 'left 75%' } });
    });

    gsap.fromTo('.classe-img', { clipPath: 'inset(12% 12% 12% 12% round 24px)' }, { clipPath: 'inset(0% 0% 0% 0% round 24px)', ease: 'none', scrollTrigger: { trigger: '.classe-img', start: 'top 85%', end: 'center 55%', scrub: true } });
    gsap.fromTo('.classe-img img', { scale: 1.25 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.classe-img', start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  /* ---- questions : ouverture et fermeture en douceur */
  $$('.faq details').forEach(function (d) {
    var s = $('summary', d), c = $('.faq-a', d);
    s.addEventListener('click', function (e) {
      e.preventDefault();
      if (d.open) gsap.to(c, { height: 0, opacity: 0, duration: .55, ease: 'expo.inOut', onComplete: function () { d.open = false; gsap.set(c, { clearProps: 'height,opacity' }); ST.refresh(); } });
      else { d.open = true; gsap.fromTo(c, { height: 0, opacity: 0 }, { height: 'auto', opacity: 1, duration: .8, ease: 'expo.out', onComplete: function () { ST.refresh(); } }); }
    });
  });

  window.addEventListener('load', function () { ST.refresh(); });

  function faqSimple() { /* sans GSAP : les <details> natifs suffisent */ }
})();
