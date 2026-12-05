// Bachmann-Bupp Family Coalition — site behaviour (v2). No libraries.
(function () {
  var doc = document.documentElement;
  doc.classList.add('js');
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Number of families who have joined. Change it here only.
  var FAMILY_COUNT = 7;
  var WORDS = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen', 'Twenty'];
  document.querySelectorAll('[data-family-count]').forEach(function (el) { el.textContent = WORDS[FAMILY_COUNT] || String(FAMILY_COUNT); });
  document.querySelectorAll('.census').forEach(function (ul) {
    ul.querySelectorAll('li').forEach(function (li, i) { if (i < FAMILY_COUNT) li.classList.add('on'); });
  });

  // Header: slim down once the page has moved
  var header = document.querySelector('.site-header');
  var bar = document.querySelector('.progress');
  var par = document.querySelectorAll('[data-parallax]');
  var ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () {
      var y = window.scrollY;
      if (header) header.classList.toggle('is-stuck', y > 24);
      if (bar) { var h = document.body.scrollHeight - window.innerHeight; bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, y / h) : 0) + ')'; }
      if (!calm) par.forEach(function (el) {
        var r = el.parentElement.getBoundingClientRect();
        if (r.bottom < 0 || r.top > window.innerHeight) return;
        var p = (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight;
        el.style.transform = 'translate3d(0,' + (p * -40).toFixed(1) + 'px,0)';
      });
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // Reveal on scroll
  var items = document.querySelectorAll('.reveal, .clip, [data-in]');
  if ('IntersectionObserver' in window && !calm) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  } else { items.forEach(function (el) { el.classList.add('in'); }); }

  // Count up figures
  document.querySelectorAll('[data-count]').forEach(function (el) {
    var to = parseInt(el.getAttribute('data-count'), 10), from = parseInt(el.getAttribute('data-from') || '0', 10);
    if (calm || !('IntersectionObserver' in window)) { el.textContent = to; return; }
    el.textContent = from;
    new IntersectionObserver(function (es, o) {
      if (!es[0].isIntersecting) return; o.disconnect();
      var t0 = performance.now(), d = 1400;
      (function step(t) { var p = Math.min(1, (t - t0) / d), e = 1 - Math.pow(1 - p, 3); el.textContent = Math.round(from + (to - from) * e); if (p < 1) requestAnimationFrame(step); })(t0);
    }, { threshold: 0.6 }).observe(el);
  });

  // Phone menu
  var menu = document.querySelector('.menu'), open = document.querySelector('.menu-btn'), close = document.querySelector('.menu .close');
  function setMenu(on) {
    if (!menu) return;
    menu.classList.toggle('open', on); menu.setAttribute('aria-hidden', String(!on)); open.setAttribute('aria-expanded', String(on));
    document.body.style.overflow = on ? 'hidden' : '';
    (on ? close : open).focus();
  }
  if (open) { open.addEventListener('click', function () { setMenu(true); }); close.addEventListener('click', function () { setMenu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.classList.contains('open')) setMenu(false); }); }

  // Filmstrip
  document.querySelectorAll('.film').forEach(function (film) {
    var strip = film.querySelector('.strip'), prev = film.querySelector('.prev'), next = film.querySelector('.next-btn'), rail = film.querySelector('.rail i');
    function step() { var li = strip.querySelector('li'); return li ? li.getBoundingClientRect().width + parseFloat(getComputedStyle(strip).columnGap || 16) : 300; }
    function sync() {
      var max = strip.scrollWidth - strip.clientWidth, x = strip.scrollLeft;
      prev.disabled = x < 4; next.disabled = x > max - 4;
      var vis = strip.clientWidth / strip.scrollWidth; rail.style.width = Math.min(100, (vis + (1 - vis) * (max ? x / max : 1)) * 100) + '%';
    }
    prev.addEventListener('click', function () { strip.scrollBy({ left: -step() * 2, behavior: calm ? 'auto' : 'smooth' }); });
    next.addEventListener('click', function () { strip.scrollBy({ left: step() * 2, behavior: calm ? 'auto' : 'smooth' }); });
    strip.addEventListener('scroll', sync, { passive: true }); window.addEventListener('resize', sync); sync();
  });

  // Publication filter
  document.querySelectorAll('.filters').forEach(function (bar) {
    var list = bar.parentElement.querySelectorAll('.pub');
    bar.addEventListener('click', function (e) {
      var b = e.target.closest('.chip'); if (!b) return;
      bar.querySelectorAll('.chip').forEach(function (c) { var on = c === b; c.classList.toggle('on', on); c.setAttribute('aria-pressed', String(on)); });
      var f = b.getAttribute('data-filter');
      list.forEach(function (li) { li.hidden = (' ' + li.getAttribute('data-tags') + ' ').indexOf(' ' + f + ' ') < 0; if (!li.hidden) li.classList.add('in'); });
    });
  });

  // Contents list: mark the section being read
  var toc = document.querySelectorAll('.toc a');
  if (toc.length && 'IntersectionObserver' in window) {
    var map = {}; toc.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var spy = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { toc.forEach(function (a) { a.classList.remove('here'); }); map[e.target.id].classList.add('here'); } });
    }, { rootMargin: '-20% 0px -70% 0px' });
    Object.keys(map).forEach(function (id) { var el = document.getElementById(id); if (el) spy.observe(el); });
  }


  // Contact form: send without leaving the page
  document.querySelectorAll('form[data-contact]').forEach(function (form) {
    var status = form.querySelector('.form-status'), btn = form.querySelector('button[type=submit]');
    form.addEventListener('submit', function (e) {
      if (!window.fetch || !window.FormData) return;
      e.preventDefault();
      var data = {}; new FormData(form).forEach(function (v, k) { data[k] = v; });
      if (!data.botcheck) delete data.botcheck;
      btn.disabled = true; status.className = 'form-status'; status.textContent = 'Sending…';
      fetch(form.action, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(data) })
        .then(function (r) { return r.json().then(function (j) { return { ok: r.ok && j && j.success }; }); })
        .then(function (res) {
          if (!res.ok) throw new Error('not sent');
          form.reset(); status.className = 'form-status ok'; status.textContent = 'Thank you. Your message has been sent, and a parent in the Coalition will write back.';
        })
        .catch(function () { status.className = 'form-status err'; status.textContent = 'Your message could not be sent. Please email contact@bachmann-bupp.org instead.'; })
        .then(function () { btn.disabled = false; });
    });
  });

  // Soft page change for links within the site
  if (!calm && !document.startViewTransition) {
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href]');
      if (!a || a.target || e.metaKey || e.ctrlKey || e.shiftKey) return;
      var href = a.getAttribute('href');
      if (!/^[\w-]+\.html(#.*)?$/.test(href)) return;
      e.preventDefault(); document.body.classList.add('leaving');
      setTimeout(function () { window.location.href = href; }, 200);
    });
    window.addEventListener('pageshow', function () { document.body.classList.remove('leaving'); });
  }
})();
