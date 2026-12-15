/* EventX — interactions */
(function () {
  'use strict';

  var root = document.documentElement;
  var TITLES = {
    en: 'EventX — Marketing, media & events in Shebin El Kom',
    ar: 'إيفنت إكس — تسويق وميديا وفعاليات في شبين الكوم'
  };
  var DESCS = {
    en: 'EventX is a marketing agency and event planner in Shebin El Kom, Menoufia. Social media management, video production, photo sessions, and openings & events for more than 100 clients.',
    ar: 'إيفنت إكس وكالة تسويق ومنظّم فعاليات في شبين الكوم، المنوفية. إدارة سوشيال ميديا، إنتاج فيديو، فوتوسيشن، وافتتاحيات وفعاليات لأكتر من ١٠٠ عميل.'
  };

  /* ---------- language ---------- */
  function setLang(lang) {
    var isAr = lang === 'ar';
    root.lang = isAr ? 'ar' : 'en';
    root.dir = isAr ? 'rtl' : 'ltr';
    document.querySelectorAll('[data-en]').forEach(function (el) {
      var value = el.getAttribute(isAr ? 'data-ar' : 'data-en');
      if (value !== null) el.textContent = value;
    });
    document.title = isAr ? TITLES.ar : TITLES.en;
    var md = document.querySelector('meta[name="description"]');
    if (md) md.setAttribute('content', isAr ? DESCS.ar : DESCS.en);
    try { localStorage.setItem('eventx-lang', lang); } catch (e) {}
    try {
      var url = new URL(window.location.href);
      if (isAr) { url.searchParams.set('lang', 'ar'); } else { url.searchParams.delete('lang'); }
      window.history.replaceState(null, '', url.pathname + url.search + url.hash);
    } catch (e) {}
    var btn = document.getElementById('langBtn');
    if (btn) btn.setAttribute('aria-label', isAr ? 'Switch to English' : 'التبديل إلى العربية');
  }

  var saved = 'en';
  var param = null;
  try { param = new URLSearchParams(window.location.search).get('lang'); } catch (e) {}
  try { saved = param || localStorage.getItem('eventx-lang') || 'en'; } catch (e) { saved = param || 'en'; }
  setLang(saved === 'ar' ? 'ar' : 'en');

  var langBtn = document.getElementById('langBtn');
  if (langBtn) {
    langBtn.addEventListener('click', function () {
      setLang(root.lang === 'ar' ? 'en' : 'ar');
    });
  }

  /* ---------- header ---------- */
  var header = document.getElementById('header');
  function onScroll() {
    if (!header) return;
    header.classList.toggle('is-stuck', window.scrollY > 8);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- mobile nav ---------- */
  var burger = document.getElementById('burger');
  var nav = document.getElementById('nav');
  function closeNav() {
    if (!nav || !burger) return;
    nav.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
  }
  if (burger && nav) {
    burger.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) closeNav();
    });
  }

  /* ---------- gallery filter ---------- */
  var chips = Array.prototype.slice.call(document.querySelectorAll('.chip'));
  var tiles = Array.prototype.slice.call(document.querySelectorAll('.tile'));
  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      var kind = chip.getAttribute('data-filter');
      chips.forEach(function (c) {
        var on = c === chip;
        c.classList.toggle('is-on', on);
        c.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      tiles.forEach(function (tile) {
        var show = kind === 'all' || tile.getAttribute('data-kind') === kind;
        tile.classList.toggle('is-hidden', !show);
      });
    });
  });

  /* ---------- lightbox ---------- */
  var lb = document.getElementById('lightbox');
  var lbImg = document.getElementById('lbImg');
  var lbCap = document.getElementById('lbCap');
  var lbClose = document.getElementById('lbClose');
  var lbPrev = document.getElementById('lbPrev');
  var lbNext = document.getElementById('lbNext');
  var current = -1;
  var lastFocus = null;

  function visibleTiles() {
    return tiles.filter(function (t) { return !t.classList.contains('is-hidden'); });
  }
  function captionOf(tile) {
    var cap = tile.querySelector('.tile-cap');
    return cap ? cap.textContent.trim() : '';
  }
  function show(index) {
    var list = visibleTiles();
    if (!list.length) return;
    current = (index + list.length) % list.length;
    var tile = list[current];
    var img = tile.querySelector('img');
    lbImg.src = tile.getAttribute('data-full') || (img ? img.src : '');
    lbImg.alt = img ? img.alt : '';
    lbCap.textContent = captionOf(tile);
    lb.hidden = false;
    document.body.style.overflow = 'hidden';
    lbClose.focus();
  }
  function hide() {
    lb.hidden = true;
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  }
  tiles.forEach(function (tile) {
    tile.addEventListener('click', function () {
      lastFocus = tile;
      show(visibleTiles().indexOf(tile));
    });
  });
  if (lbClose) lbClose.addEventListener('click', hide);
  if (lbPrev) lbPrev.addEventListener('click', function () { show(current - 1); });
  if (lbNext) lbNext.addEventListener('click', function () { show(current + 1); });
  if (lb) {
    lb.addEventListener('click', function (e) {
      if (e.target === lb || e.target.tagName === 'FIGURE') hide();
    });
    document.addEventListener('keydown', function (e) {
      if (lb.hidden) return;
      if (e.key === 'Escape') hide();
      if (e.key === 'ArrowRight') show(current + 1);
      if (e.key === 'ArrowLeft') show(current - 1);
    });
  }

  /* ---------- reveal on scroll ---------- */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- year ---------- */
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
