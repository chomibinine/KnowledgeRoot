/* 『시험엔 안 나오는데』 — 펼침, 바로 가기, 이어서 읽기 (기록은 이 브라우저에만 저장) */
(function () {
  'use strict';
  var KEY = 'kr_progress_v1', BASE = '/special/off-exam/';
  var url = location.pathname.replace(/index\.html$/, '');
  if (url.slice(-1) !== '/') url += '/';
  function load() { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } }
  function titleOf(d) { return d.querySelector('summary h3').textContent.trim(); }
  function remember(d) {
    try {
      var s = load(); s.v = 1; s.mods = s.mods || {};
      var m = s.mods[url] || {};
      m.label = d.id.slice(1) + '. ' + titleOf(d); m.story = d.id; m.t = Date.now();
      s.mods[url] = m; s.last = url;
      localStorage.setItem(KEY, JSON.stringify(s));
    } catch (e) {}
  }
  function show(id) {
    var d = document.getElementById(id);
    if (!d || d.tagName !== 'DETAILS') return false;
    d.open = true;
    requestAnimationFrame(function () { d.scrollIntoView({ block: 'start', behavior: 'instant' }); });
    return true;
  }
  var mods = load().mods || {};
  var stories = document.querySelectorAll('details.kr-ox');
  Array.prototype.forEach.call(stories, function (d) {
    d.addEventListener('toggle', function () { if (d.open) remember(d); });
  });
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-next]');
    if (!b) return;
    var cur = b.closest('details'); if (cur) cur.open = false;
    show(b.getAttribute('data-next'));
    var n = document.getElementById(b.getAttribute('data-next'));
    if (n) n.querySelector('summary').focus({ preventScroll: true });
  });
  function fromHash() { return /^#s\d+$/.test(location.hash) && show(location.hash.slice(1)); }
  window.addEventListener('hashchange', fromHash);

  /* 이어서 읽기 */
  var slot = document.getElementById('kr-ox-resume'), last = null, at = null;
  if (url === BASE) {
    Object.keys(mods).forEach(function (u) {
      if (u.indexOf(BASE) === 0 && mods[u].story && (!last || mods[u].t > last.t)) { last = mods[u]; at = u; }
    });
  } else if (mods[url] && mods[url].story) { last = mods[url]; at = url; }
  if (slot && last) {
    slot.innerHTML = '<div class="kr-resume-bar" role="region" aria-label="이어서 읽기"><span class="kr-resume-bar__txt">지난번에 읽은 이야기: <b></b></span><button type="button" class="kr-resume-bar__btn">이어서 읽기 →</button></div>';
    slot.querySelector('b').textContent = last.label;
    slot.querySelector('button').addEventListener('click', function () {
      if (at === url) show(last.story); else location.href = at + '#' + last.story;
    });
    slot.hidden = false;
  }
  if (!fromHash() && last && at === url && /[?&]resume=1\b/.test(location.search)) show(last.story);

  /* 허브: 아무거나 하나 */
  var r = document.getElementById('kr-ox-rand');
  if (r) r.addEventListener('click', function () {
    var a = document.querySelectorAll('.kr-ox-idx li a');
    location.href = a[Math.floor(Math.random() * a.length)].getAttribute('href');
  });
})();
