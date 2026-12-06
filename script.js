(function () {
  var root = document.documentElement;
  root.classList.add('js');

  // Theme toggle
  document.querySelector('.theme-toggle').addEventListener('click', function () {
    var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
  });

  // Mobile menu
  var toggle = document.querySelector('.nav-toggle');
  var links = document.getElementById('nav-links');
  function setMenu(open) {
    links.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  toggle.addEventListener('click', function () {
    setMenu(toggle.getAttribute('aria-expanded') !== 'true');
  });
  links.querySelectorAll('a').forEach(function (a) {
    a.addEventListener('click', function () { setMenu(false); });
  });

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Mark extra elements for reveal, and stagger siblings
  document.querySelectorAll('.section-head').forEach(function (el) { el.classList.add('reveal-head'); });
  document.querySelectorAll('.contact-card').forEach(function (el) { el.classList.add('reveal-zoom'); });
  document.querySelectorAll('.journey').forEach(function (el) { el.classList.add('reveal-left'); });
  [['.stats > div', 90], ['.cards .card', 80], ['.skills-grid .skill-group', 90], ['.achievements li', 90], ['.timeline .role', 0]]
    .forEach(function (cfg) {
      document.querySelectorAll(cfg[0]).forEach(function (el) {
        var i = Array.prototype.indexOf.call(el.parentNode.children, el);
        el.classList.add('reveal');
        el.style.setProperty('--d', (i % 6) * cfg[1] + 'ms');
      });
    });
  document.querySelectorAll('.achievements, .stats').forEach(function (el) { el.classList.remove('reveal'); });

  // Scroll-linked effects: progress bar, header, parallax, timeline line
  var header = document.querySelector('.site-header');
  var progress = document.querySelector('.scroll-progress');
  var parallax = document.querySelectorAll('[data-parallax]');
  var timeline = document.querySelector('.timeline');
  var roles = document.querySelectorAll('.timeline .role');
  var ticking = false;
  function update() {
    ticking = false;
    var y = window.scrollY, vh = window.innerHeight;
    var max = document.documentElement.scrollHeight - vh;
    header.classList.toggle('scrolled', y > 8);
    progress.style.setProperty('--p', max > 0 ? (y / max).toFixed(4) : 0);
    if (reduceMotion) return;
    parallax.forEach(function (el) {
      var r = el.parentNode.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      el.style.transform = 'translateY(' + (-y * parseFloat(el.dataset.parallax)).toFixed(1) + 'px)';
    });
    if (timeline) {
      var t = timeline.getBoundingClientRect();
      var pt = vh * 0.6; // the line fills up to 60% down the screen
      var f = Math.min(1, Math.max(0, (pt - t.top) / t.height));
      timeline.style.setProperty('--tl', f.toFixed(4));
      roles.forEach(function (r) { r.classList.toggle('lit', r.getBoundingClientRect().top + 30 < pt); });
    }
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  update();
  if (reduceMotion) roles.forEach(function (r) { r.classList.add('lit'); });

  // Count-up numbers
  function countUp(el) {
    var target = parseFloat(el.dataset.count), suffix = el.dataset.suffix || '';
    if (reduceMotion) { el.textContent = target + suffix; return; }
    var start = null, dur = 1600;
    function step(ts) {
      if (!start) start = ts;
      var k = Math.min(1, (ts - start) / dur);
      var eased = 1 - Math.pow(1 - k, 4);
      el.textContent = Math.round(target * eased) + suffix;
      if (k < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  // Cards tilt slightly toward the pointer
  if (!reduceMotion && window.matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('.card').forEach(function (card) {
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        card.style.setProperty('--ry', ((px - 0.5) * 6).toFixed(2) + 'deg');
        card.style.setProperty('--rx', ((0.5 - py) * 6).toFixed(2) + 'deg');
      });
      card.addEventListener('pointerleave', function () {
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
      });
    });
  }

  // Reveal on scroll + active nav link
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target;
        el.classList.add('in');
        el.querySelectorAll('[data-count]').forEach(countUp);
        // Once a card has finished revealing, switch it to snappy hover transitions
        if (el.classList.contains('card')) {
          setTimeout(function () { el.classList.add('ready'); }, 950 + (parseFloat(el.style.getPropertyValue('--d')) || 0));
        }
        io.unobserve(e.target);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.reveal, .reveal-head, .stats').forEach(function (el) { io.observe(el); });

    var navMap = {};
    links.querySelectorAll('a[href^="#"]').forEach(function (a) { navMap[a.getAttribute('href').slice(1)] = a; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var a = navMap[e.target.id];
        if (a && e.isIntersecting) {
          Object.values(navMap).forEach(function (x) { x.classList.remove('active'); });
          a.classList.add('active');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('main section[id]').forEach(function (s) { spy.observe(s); });
  } else {
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('in'); });
  }

  // Work filters
  var filters = document.querySelectorAll('.filter');
  var cards = document.querySelectorAll('.cards .card');
  filters.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var f = btn.getAttribute('data-filter');
      filters.forEach(function (b) {
        var on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', String(on));
      });
      cards.forEach(function (c) {
        c.hidden = f !== 'all' && c.getAttribute('data-kind') !== f;
        c.classList.add('in', 'ready');
      });
    });
  });

  // Copy email
  var toast = document.querySelector('.toast');
  var toastTimer;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 1800);
  }
  document.querySelector('.copy-email').addEventListener('click', function (e) {
    var email = e.currentTarget.getAttribute('data-email');
    if (navigator.clipboard) {
      navigator.clipboard.writeText(email).then(function () { showToast('Email copied'); }, function () { showToast(email); });
    } else {
      showToast(email);
    }
  });

  document.getElementById('year').textContent = new Date().getFullYear();
})();
