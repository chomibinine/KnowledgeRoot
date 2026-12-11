/* 지식뿌리 공통 내비게이션 — 메가메뉴·모바일 드로어·현재 위치 표시 */
(function () {
  'use strict';

  var head = document.querySelector('.kr-head');
  if (!head) return;

  /* ── 현재 위치(active) 표시 ─────────────────────────────────────── */
  var here = location.pathname.replace(/\/index\.html$/, '/');
  if (here.length > 1) here = here.replace(/\/$/, '');
  if (here === '') here = '/';

  function isCurrent(href) {
    if (!href) return false;
    var url = new URL(href, location.origin);
    var p = url.pathname.replace(/\/index\.html$/, '/');
    if (p.length > 1) p = p.replace(/\/$/, '');
    if (p === '') p = '/';
    if (p === '/') return here === '/';
    return here === p || here.indexOf(p + '/') === 0;
  }

  var links = head.querySelectorAll('a[href]');
  for (var i = 0; i < links.length; i++) {
    if (isCurrent(links[i].getAttribute('href'))) {
      if (links[i].getAttribute('aria-current') !== 'page') links[i].setAttribute('aria-current', 'page');
    }
  }
  Array.prototype.forEach.call(head.querySelectorAll('.kr-mi'), function (mi) {
    if (mi.querySelector('[aria-current="page"]')) mi.classList.add('is-current');
  });

  /* 건너뛰기 링크 대상 보정 */
  var skip = document.querySelector('.kr-skip');
  if (skip && !document.getElementById('kr-main')) {
    var main = document.querySelector('main');
    if (main) { if (!main.id) main.id = 'kr-main'; skip.setAttribute('href', '#' + main.id); }
  }

  /* ── 데스크톱 메가메뉴 (클릭·키보드) ─────────────────────────────── */
  var subs = Array.prototype.slice.call(head.querySelectorAll('.kr-mi--sub'));
  var hoverCapable = window.matchMedia('(hover: hover) and (min-width: 1024px)').matches;

  function closeAll(except) {
    subs.forEach(function (mi) {
      if (mi === except) return;
      mi.setAttribute('data-open', 'false');
      var b = mi.querySelector('.kr-mi__btn');
      if (b) b.setAttribute('aria-expanded', 'false');
    });
  }

  subs.forEach(function (mi) {
    var btn = mi.querySelector('.kr-mi__btn');
    if (!btn) return;
    mi.setAttribute('data-open', 'false');

    btn.addEventListener('click', function (e) {
      e.preventDefault();
      var open = mi.getAttribute('data-open') === 'true';
      closeAll(mi);
      mi.setAttribute('data-open', open ? 'false' : 'true');
      btn.setAttribute('aria-expanded', open ? 'false' : 'true');
    });

    if (hoverCapable) {
      var t;
      mi.addEventListener('mouseenter', function () {
        clearTimeout(t);
        closeAll(mi);
        mi.setAttribute('data-open', 'true');
        if (btn) btn.setAttribute('aria-expanded', 'true');
      });
      mi.addEventListener('mouseleave', function () {
        t = setTimeout(function () {
          mi.setAttribute('data-open', 'false');
          if (btn) btn.setAttribute('aria-expanded', 'false');
        }, 120);
      });
    }

    mi.addEventListener('focusout', function (e) {
      if (!mi.contains(e.relatedTarget)) {
        mi.setAttribute('data-open', 'false');
        if (btn) btn.setAttribute('aria-expanded', 'false');
      }
    });
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      closeAll(null);
      closeDrawer();
    }
  });

  document.addEventListener('click', function (e) {
    if (!head.contains(e.target)) closeAll(null);
  });

  /* ── 모바일 드로어 ──────────────────────────────────────────────── */
  var drawer = document.getElementById('kr-drawer');
  var scrim = document.getElementById('kr-scrim');
  var burger = head.querySelector('.kr-burger');
  var closeBtn = drawer ? drawer.querySelector('.kr-drawer__close') : null;
  var lastFocus = null;

  function openDrawer() {
    if (!drawer) return;
    lastFocus = document.activeElement;
    drawer.setAttribute('data-open', 'true');
    drawer.removeAttribute('hidden');
    if (scrim) { scrim.setAttribute('data-open', 'true'); scrim.removeAttribute('hidden'); }
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    if (burger) burger.setAttribute('aria-expanded', 'true');
    if (closeBtn) closeBtn.focus();
  }

  function closeDrawer() {
    if (!drawer || drawer.getAttribute('data-open') !== 'true') return;
    drawer.setAttribute('data-open', 'false');
    if (scrim) scrim.setAttribute('data-open', 'false');
    document.documentElement.style.overflow = '';
    document.body.style.overflow = '';
    if (burger) burger.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('kr-nav-open');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
    setTimeout(function () {
      if (drawer.getAttribute('data-open') !== 'true') drawer.setAttribute('hidden', '');
      if (scrim && scrim.getAttribute('data-open') !== 'true') scrim.setAttribute('hidden', '');
    }, 280);
  }

  if (burger) {
    burger.addEventListener('click', function () {
      if (drawer && drawer.getAttribute('data-open') === 'true') closeDrawer();
      else openDrawer();
    });
  }
  if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
  if (scrim) scrim.addEventListener('click', closeDrawer);

  if (drawer) {
    drawer.addEventListener('click', function (e) {
      var a = e.target.closest('a[href]');
      if (a) closeDrawer();
    });
  }

  /* ── 스크롤 반응 & 읽기 진행률 ──────────────────────────────────── */
  var progress = document.querySelector('.kr-progress');
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      var y = window.scrollY || document.documentElement.scrollTop;
      head.classList.toggle('is-scrolled', y > 8);
      if (progress) {
        var h = document.documentElement.scrollHeight - window.innerHeight;
        var p = h > 0 ? Math.min(100, Math.max(0, (y / h) * 100)) : 0;
        progress.style.width = p + '%';
      }
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ── 외부 링크는 새 창 ──────────────────────────────────────────── */
  document.querySelectorAll('a[href^="http"]').forEach(function (a) {
    if (a.hostname && a.hostname !== location.hostname && !a.hasAttribute('target')) {
      a.setAttribute('target', '_blank');
      a.setAttribute('rel', 'noopener');
    }
  });
})();
