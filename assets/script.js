/* 交互：滚动进度、导航高亮、进入动画、鼠标光标视差 */
(function () {
  'use strict';

  var nav = document.getElementById('nav');
  var progress = document.getElementById('navProgress');
  var links = Array.prototype.slice.call(document.querySelectorAll('.nav-links a'));
  var sections = links
    .map(function (a) { return document.querySelector(a.getAttribute('href')); })
    .filter(Boolean);

  function onScroll() {
    var y = window.scrollY || document.documentElement.scrollTop;
    var h = document.documentElement.scrollHeight - window.innerHeight;
    if (nav) nav.classList.toggle('scrolled', y > 12);
    if (progress) progress.style.width = (h > 0 ? (y / h) * 100 : 0) + '%';

    // 当前区块高亮
    var current = null;
    var probe = y + window.innerHeight * 0.32;
    sections.forEach(function (sec) {
      if (sec.offsetTop <= probe) current = sec;
    });
    links.forEach(function (a) {
      var target = document.querySelector(a.getAttribute('href'));
      a.classList.toggle('active', current !== null && target === current);
    });
  }

  var ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      onScroll();
      ticking = false;
    });
  }, { passive: true });
  onScroll();

  // 滚动进入动画
  var items = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry, i) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        // 同屏多元素做一点错峰
        var delay = Math.min(i * 70, 280);
        setTimeout(function () { el.classList.add('in'); }, delay);
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  // 首屏头像轻微视差
  var portrait = document.querySelector('.portrait-frame');
  var hero = document.getElementById('top');
  if (portrait && hero && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    hero.addEventListener('mousemove', function (e) {
      var r = hero.getBoundingClientRect();
      var dx = (e.clientX - r.left) / r.width - 0.5;
      var dy = (e.clientY - r.top) / r.height - 0.5;
      portrait.style.transform = 'rotate(' + (-1.4 + dx * 2.2).toFixed(2) + 'deg) translate3d(' +
        (dx * 8).toFixed(2) + 'px,' + (dy * 8 + -2).toFixed(2) + 'px,0)';
    });
    hero.addEventListener('mouseleave', function () {
      portrait.style.transform = '';
    });
  }

  // 图片加载失败时给出占位
  var img = document.querySelector('.portrait-frame img');
  if (img) {
    img.addEventListener('error', function () {
      img.style.display = 'none';
      var frame = img.parentElement;
      frame.style.minHeight = '380px';
      frame.style.display = 'grid';
      frame.style.placeItems = 'center';
      frame.style.background = 'linear-gradient(150deg,#8c1515,#5d0e0e)';
      frame.insertAdjacentHTML('beforeend',
        '<span style="font-family:Georgia,serif;font-size:64px;color:#fff;letter-spacing:.02em;">JZ</span>');
    });
  }
})();
