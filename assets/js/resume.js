/* 지식뿌리 — 이어서 학습하기 (가입 없이 브라우저에만 저장) */
(function () {
  'use strict';
  var KEY = 'kr_progress_v1';
  var MODULES = {
    '/lang/literature/': ['문학 개념어', '국어', 'krlit_history'],
    '/lang/classic-vocab/': ['고전 어휘', '국어', 'krclassic_history'],
    '/special/180s-literacy/': ['180초 숏폼 문해력', '국어', 'lit_hist'],
    '/lang/korean-grammar/': ['국어 문법 & 맞춤법', '국어', 'krgrammar_history'],
    '/lang/hanja/': ['한자 뿌리', '국어', 'hanja_roots_history'],
    '/lang/saja/': ['사자성어 뿌리', '국어', 'saja_history'],
    '/lang/sokdam/': ['속담 뿌리', '국어', 'sokdam_history'],
    '/math/ask/': ['수학에게 물어봐', '수학', null],
    '/math/concept/': ['공식의 뿌리', '수학', 'math_history'],
    '/lang/voca/': ['VocaRoot', '영어', 'v_h_vScoreHint'],
    '/lang/inevitable-800/': ['이네비터블 800', '영어', 'inevitable_history'],
    '/special/audio/': ['ASMR 오디오 단어장', '영어', null],
    '/lang/ask-english/': ['영문에게 물어봐', '영어', null],
    '/explore/korean-history/': ['한국사 뿌리', '한국사', 'krhist_history'],
    '/explore/integrated-society/': ['통합사회 뿌리', '사회탐구', 'krisoc_history'],
    '/explore/society/': ['비문학 스캐너', '사회탐구', 'society_history'],
    '/explore/integrated-science/': ['통합과학 뿌리', '과학탐구', 'krisci_history'],
    '/explore/science/': ['과학 용어의 뿌리', '과학탐구', 'science_history'],
    '/special/off-exam/kor/': ['시험엔 안 나오는데', '국어', null],
    '/special/off-exam/math/': ['시험엔 안 나오는데', '수학', null],
    '/special/off-exam/eng/': ['시험엔 안 나오는데', '영어', null],
    '/special/off-exam/history/': ['시험엔 안 나오는데', '한국사', null],
    '/special/off-exam/society/': ['시험엔 안 나오는데', '사회탐구', null],
    '/special/off-exam/science/': ['시험엔 안 나오는데', '과학탐구', null]
  };
  function path() {
    var p = location.pathname.replace(/index\.html$/, '');
    if (p.slice(-1) !== '/' && !/\.html$/.test(p)) p += '/';
    return p;
  }
  function load() {
    try { var d = JSON.parse(localStorage.getItem(KEY) || '{}'); return d && typeof d === 'object' ? d : {}; }
    catch (e) { return {}; }
  }
  function save(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} }
  function quizCount(storeKey) {
    if (!storeKey) return 0;
    try { var h = JSON.parse(localStorage.getItem(storeKey) || '{}'); return h && typeof h === 'object' ? Object.keys(h).length : 0; }
    catch (e) { return 0; }
  }
  function when(t) {
    var d = new Date(t), now = new Date();
    var days = Math.floor((new Date(now.getFullYear(), now.getMonth(), now.getDate()) - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 86400000);
    if (days <= 0) return '오늘';
    if (days === 1) return '어제';
    if (days < 7) return days + '일 전';
    return (d.getMonth() + 1) + '월 ' + d.getDate() + '일';
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  function record(url, patch) {
    var d = load(); d.v = 1; d.mods = d.mods || {};
    var m = d.mods[url] || {};
    for (var k in patch) m[k] = patch[k];
    m.t = Date.now();
    d.mods[url] = m; d.last = url;
    save(d);
  }
  function clearAll() {
    try {
      localStorage.removeItem(KEY);
      Object.keys(MODULES).forEach(function (u) { var k = MODULES[u][2]; if (k) localStorage.removeItem(k); });
    } catch (e) {}
  }

  /* ---------- 모듈 페이지 ---------- */
  var lastCard = null;
  function cardOf(el) {
    while (el && el !== document.body) { if (typeof el.onclick === 'function' && el.parentElement) return el; el = el.parentElement; }
    return null;
  }
  function cardsLike(card) {
    if (!card || !card.parentElement) return [];
    return Array.prototype.filter.call(card.parentElement.children, function (c) { return typeof c.onclick === 'function'; });
  }
  function sig(el) { return (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 24); }

  function moduleInit(url) {
    var info = MODULES[url];
    record(url, { title: info[0] });
    document.addEventListener('click', function (e) { var c = cardOf(e.target); if (c) lastCard = c; }, true);
    var hasApp = false;
    try { hasApp = typeof app === 'object' && app && typeof app.startSession === 'function'; } catch (e) {}
    if (hasApp) {
      var orig = app.startSession;
      app.startSession = function () {
        var r = orig.apply(this, arguments);
        try {
          var lab = document.getElementById('sessionDayLabel');
          var a0 = arguments[0], a1 = arguments[1];
          var label = (a0 && typeof a0 === 'object' && !Array.isArray(a0) && (a0.label || a0.title)) || (lab && lab.textContent.trim()) || '';
          if (!label && typeof a1 === 'number') label = 'Day ' + (a1 < 10 ? '0' : '') + a1;
          var patch = { title: info[0], label: label || '' };
          if (lastCard) { var list = cardsLike(lastCard); patch.idx = list.indexOf(lastCard); patch.sig = sig(lastCard); }
          record(url, patch);
        } catch (e) {}
        return r;
      };
    }
    banner(url, hasApp);
  }
  function findCard(m) {
    var cands = Array.prototype.filter.call(document.querySelectorAll('main *'), function (el) { return typeof el.onclick === 'function' && el.parentElement; });
    var hit = null;
    if (m.sig) cands.some(function (el) { if (sig(el) === m.sig) { hit = el; return true; } return false; });
    if (!hit && m.label) cands.some(function (el) { if ((el.textContent || '').indexOf(m.label) >= 0) { hit = el; return true; } return false; });
    if (!hit && typeof m.idx === 'number' && m.idx >= 0) {
      var best = null, bestN = 0;
      cands.forEach(function (el) { var n = cardsLike(el).length; if (n > bestN) { bestN = n; best = el; } });
      if (best) hit = cardsLike(best)[m.idx] || null;
    }
    return hit;
  }
  function banner(url, hasApp) {
    var d = load(), m = d.mods && d.mods[url];
    var host = document.getElementById('mainDashboard') || document.getElementById('kr-main') || document.querySelector('main');
    if (!host || !m || !m.label || !hasApp) return;
    var auto = /[?&]resume=1\b/.test(location.search);
    var box = document.createElement('div');
    box.className = 'kr-resume-bar';
    box.setAttribute('role', 'region');
    box.setAttribute('aria-label', '이어서 학습하기');
    box.innerHTML = '<span class="kr-resume-bar__txt">지난 학습: <b>' + esc(m.label) + '</b> · ' + when(m.t) + '</span>' +
      '<button type="button" class="kr-resume-bar__btn">이어서 학습하기 →</button>';
    host.insertBefore(box, host.firstChild);
    function go() {
      var c = findCard(m);
      if (c) c.click(); else host.scrollIntoView({ behavior: 'smooth' });
    }
    box.querySelector('button').addEventListener('click', go);
    if (auto) {
      var tries = 0;
      (function wait() { tries++; var c = findCard(m); if (c) { c.click(); } else if (tries < 20) setTimeout(wait, 150); })();
    }
  }

  /* ---------- 홈 ---------- */
  function homeInit() {
    var slot = document.getElementById('kr-resume-home');
    if (!slot) return;
    var d = load(), mods = d.mods || {};
    var urls = Object.keys(mods).filter(function (u) { return MODULES[u]; }).sort(function (a, b) { return (mods[b].t || 0) - (mods[a].t || 0); });
    if (!urls.length) return;
    var top = urls[0], tm = mods[top], ti = MODULES[top];
    var others = urls.slice(1, 4).map(function (u) {
      var m = mods[u], n = quizCount(MODULES[u][2]);
      return '<li><a href="' + u + (m.label ? '?resume=1' : '') + '"><span>' + esc(MODULES[u][1]) + '</span><b>' + esc(MODULES[u][0]) + '</b><small>' +
        (m.label ? esc(m.label) + ' · ' : '') + (n ? '퀴즈 ' + n + '회 · ' : '') + when(m.t) + '</small></a></li>';
    }).join('');
    var n0 = quizCount(ti[2]);
    slot.innerHTML =
      '<div class="kr-resume">' +
        '<div class="kr-resume__main">' +
          '<p class="kr-resume__k">이어서 학습하기 · ' + esc(ti[1]) + '</p>' +
          '<h2 class="kr-resume__t">' + esc(ti[0]) + (tm.label ? ' <span>' + esc(tm.label) + '</span>' : '') + '</h2>' +
          '<p class="kr-resume__d">' + when(tm.t) + ' 학습' + (n0 ? ' · 퀴즈 ' + n0 + '회 완료' : '') + '</p>' +
          '<a class="kr-btn2" href="' + top + (tm.label ? '?resume=1' : '') + '">이어서 학습하기 <span class="kr-btn2__arrow" aria-hidden="true">→</span></a>' +
        '</div>' +
        (others ? '<ul class="kr-resume__list" aria-label="최근 학습한 모듈">' + others + '</ul>' : '') +
        '<p class="kr-resume__note">학습 기록은 가입 없이 이 브라우저에만 저장됩니다. <button type="button" class="kr-resume__clear">기록 지우기</button></p>' +
      '</div>';
    slot.hidden = false;
    var btn = slot.querySelector('.kr-resume__clear'), armed = false;
    btn.addEventListener('click', function () {
      if (!armed) { armed = true; btn.textContent = '한 번 더 누르면 모든 학습 기록이 지워져요'; setTimeout(function () { armed = false; btn.textContent = '기록 지우기'; }, 4000); return; }
      clearAll(); slot.innerHTML = ''; slot.hidden = true;
    });
  }

  function run() {
    var url = path();
    if (url === '/') homeInit();
    else if (MODULES[url]) {
      if (document.readyState === 'complete') setTimeout(function () { moduleInit(url); }, 0);
      else window.addEventListener('load', function () { setTimeout(function () { moduleInit(url); }, 0); });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
