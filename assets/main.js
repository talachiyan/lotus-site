(function () {
  /* منو: با کلیک هر جای صفحه یا زدن Esc بسته می‌شود */
  var burger = document.querySelector('.burger');
  var menu = document.getElementById('menu');
  function closeMenu() {
    if (!menu) return;
    menu.classList.remove('open');
    if (burger) burger.setAttribute('aria-expanded', 'false');
  }
  if (burger && menu) {
    burger.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = menu.classList.toggle('open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    document.addEventListener('click', function (e) {
      if (menu.classList.contains('open') && !menu.contains(e.target)) closeMenu();
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });
    window.addEventListener('scroll', closeMenu, { passive: true });
    window.addEventListener('resize', closeMenu);
  }

  /* هدر: با اسکرول فقط نوار قرص‌شکل می‌ماند؛ دکمه‌ی فعال وسط نوار قرار می‌گیرد */
  var hdr = document.querySelector('header.top');
  if (hdr) {
    var tick = false;
    window.addEventListener('scroll', function () {
      if (tick) return; tick = true;
      requestAnimationFrame(function () { hdr.classList.toggle('compact', window.scrollY > 60); tick = false; });
    }, { passive: true });
    var on = hdr.querySelector('.pills a.on');
    if (on && on.scrollIntoView) { try { on.scrollIntoView({ block: 'nearest', inline: 'center' }); } catch (e) {} }
  }

  /* ظاهر شدن نرم بخش‌ها */
  var items = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* کشیدن انگشت روی یک عنصر: dir = +1 یا -1 */
  function swipe(el, cb) {
    var x0 = null;
    el.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    el.addEventListener('touchend', function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 40) cb(dx > 0 ? 1 : -1);
    }, { passive: true });
  }

  /* اسلایدر نرم‌افزارها: به سمت راست می‌رود؛ کارت وسط واضح، کناری‌ها بلور */
  var car = document.getElementById('car');
  if (car) {
    var cards = Array.prototype.slice.call(car.querySelectorAll('.card'));
    var n = cards.length, a = 0, prev = [], timer = null;
    var dotsBox = document.getElementById('dots');
    cards.forEach(function (_, i) {
      var b = document.createElement('button');
      b.type = 'button'; b.setAttribute('aria-label', 'نرم‌افزار ' + (i + 1));
      b.addEventListener('click', function () { go(i); restart(); });
      dotsBox.appendChild(b);
    });
    function stepPx() { return cards[0].offsetWidth * 0.95; }
    function go(k) {
      a = ((k % n) + n) % n;
      var step = stepPx();
      cards.forEach(function (c, i) {
        var off = ((i - a + 2) % n + n) % n - 2;          /* -2..1 ؛ مثبت = سمت چپ */
        var wrapped = prev[i] !== undefined && Math.abs(off - prev[i]) > 2;
        var far = Math.abs(off) >= 2;
        c.classList.toggle('far', wrapped);
        c.style.transform = 'translateX(calc(-50% + ' + (-off * step) + 'px)) scale(' + (off === 0 ? 1 : 0.84) + ')';
        c.style.filter = off === 0 ? 'none' : 'blur(5px)';
        c.style.opacity = off === 0 ? 1 : (far ? 0 : 0.75);
        c.style.zIndex = off === 0 ? 3 : 1;
        c.style.pointerEvents = off === 0 ? 'auto' : 'none';
        c.setAttribute('aria-hidden', off === 0 ? 'false' : 'true');
        c.tabIndex = off === 0 ? 0 : -1;
        if (wrapped) requestAnimationFrame(function () { requestAnimationFrame(function () { c.classList.remove('far'); }); });
        prev[i] = off;
      });
      Array.prototype.forEach.call(dotsBox.children, function (d, i) { d.classList.toggle('on', i === a); });
    }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    function restart() { stop(); if (!reduce) timer = setInterval(function () { go(a + 1); }, 3200); }
    var nx = document.getElementById('car-next'), pv = document.getElementById('car-prev');
    if (nx) nx.addEventListener('click', function () { go(a + 1); restart(); });
    if (pv) pv.addEventListener('click', function () { go(a - 1); restart(); });
    swipe(car, function (d) { go(a + d); restart(); });        /* کشیدن به راست = حرکت کارت‌ها به راست */
    car.addEventListener('mouseenter', stop);
    car.addEventListener('mouseleave', restart);
    window.addEventListener('resize', function () { prev = []; go(a); });
    go(0); restart();
  }

  /* اسلایدر عکس‌های Vet Assist */
  var vs = document.getElementById('vs');
  if (vs) {
    var sl = Array.prototype.slice.call(vs.querySelectorAll('.vslide')), vi = 0;
    var vdots = document.getElementById('vs-dots');
    sl.forEach(function (_, i) {
      var b = document.createElement('button');
      b.type = 'button'; b.setAttribute('aria-label', 'تصویر ' + (i + 1));
      b.addEventListener('click', function () { show(i); });
      vdots.appendChild(b);
    });
    function show(k) {
      vi = ((k % sl.length) + sl.length) % sl.length;
      sl.forEach(function (s, i) { s.classList.toggle('on', i === vi); });
      Array.prototype.forEach.call(vdots.children, function (d, i) { d.classList.toggle('on', i === vi); });
    }
    document.getElementById('vs-next').addEventListener('click', function () { show(vi + 1); });
    document.getElementById('vs-prev').addEventListener('click', function () { show(vi - 1); });
    swipe(vs.querySelector('.vstage'), function (d) { show(vi - d); });
    show(0);
  }

  /* شبکه‌های اجتماعی پایین صفحه */
  var S = window.LOTUS_SOCIAL || {};
  ['instagram', 'whatsapp', 'bale', 'telegram'].forEach(function (k) {
    var el = document.getElementById('soc-' + k);
    if (!el) return;
    if (S[k]) { el.href = S[k]; el.target = '_blank'; el.rel = 'noopener noreferrer'; }
    else { el.classList.add('off'); el.setAttribute('aria-disabled', 'true'); el.addEventListener('click', function (e) { e.preventDefault(); }); }
  });

  /* متن‌های متغیر زیر معرفی در صفحه‌ی اصلی (ترتیب تصادفی) */
  var rot = document.getElementById('rot');
  if (rot) {
    var lines = [
      'هر محصول برای یک صنف؛ با زبان و فرایند همان صنف',
      'شخصی‌سازی کامل بخش‌ها، نقش‌ها، فرم‌ها، تعرفه‌ها، گزارش‌ها و چاپ‌ها',
      'پشتیبانی شبانه‌روزی، در تمام ساعات شبانه‌روز',
      'امنیت و ردیابی: ورود شخصی، دسترسی بر اساس نقش، ثبت تغییرات',
      'آنلاین و از هر دستگاه، یا نصب روی سرور خودتان',
      'Vet Assist: مدیریت کلینیک و بیمارستان دامپزشکی، ساخته شده و در حال استفاده',
      'Lab Assist، Food Assist و Gym Assist به‌زودی'
    ];
    var order = [], pos = 0, span = rot.querySelector('span');
    function reshuffle(last) {
      order = lines.map(function (_, i) { return i; });
      for (var i = order.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = order[i]; order[i] = order[j]; order[j] = t; }
      if (order[0] === last && order.length > 1) { var t2 = order[0]; order[0] = order[1]; order[1] = t2; }
      pos = 0;
    }
    function nextLine() {
      if (pos >= order.length) reshuffle(order[order.length - 1]);
      return lines[order[pos++]];
    }
    reshuffle(-1);
    span.textContent = nextLine();
    if (!reduce) {
      setInterval(function () {
        rot.classList.add('swap');
        setTimeout(function () { span.textContent = nextLine(); rot.classList.remove('swap'); }, 450);
      }, 3800);
    }
  }

  /* صفحه‌ی تماس */
  var C = window.LOTUS_CONTACT || {};
  document.querySelectorAll('[data-ch]').forEach(function (el) {
    var k = el.getAttribute('data-ch'), url = '';
    if (k === 'email') { url = S.email ? 'mailto:' + S.email : ''; }
    else { url = S[k] || ''; }
    var sp = el.querySelector('span');
    if (url) {
      el.href = url; el.classList.remove('off');
      if (k !== 'email') { el.target = '_blank'; el.rel = 'noopener noreferrer'; }
      sp.textContent = k === 'email' ? S.email : 'باز کردن';
    } else {
      sp.textContent = 'به‌زودی';
      el.addEventListener('click', function (e) { e.preventDefault(); });
    }
  });
  var form = document.getElementById('demo-form');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = new FormData(form);
      var text = 'درخواست دموی Lotus\n' +
        'نام: ' + f.get('name') + '\n' +
        'تلفن: ' + f.get('phone') + '\n' +
        'حوزه‌ی کار: ' + f.get('field') + '\n' +
        'توضیح: ' + (f.get('msg') || '-');
      var note = document.getElementById('form-note');
      note.className = 'note show';
      if (C.whatsapp) {
        window.open('https://wa.me/' + C.whatsapp.replace(/\D/g, '') + '?text=' + encodeURIComponent(text), '_blank');
        note.classList.add('ok'); note.textContent = 'پیام آماده شد و در واتساپ باز می‌شود. برای ارسال، دکمه‌ی ارسال را بزنید.';
      } else if (C.telegram) {
        window.open('https://t.me/' + C.telegram.replace(/^@/, '') + '?text=' + encodeURIComponent(text), '_blank');
        note.classList.add('ok'); note.textContent = 'پیام آماده شد و در تلگرام باز می‌شود. برای ارسال، دکمه‌ی ارسال را بزنید.';
      } else if (C.email) {
        window.location.href = 'mailto:' + C.email + '?subject=' + encodeURIComponent('درخواست دموی Lotus') + '&body=' + encodeURIComponent(text);
        note.classList.add('ok'); note.textContent = 'ایمیل شما آماده شد. برای ارسال، دکمه‌ی ارسال ایمیل را بزنید.';
      } else {
        note.classList.add('warn'); note.textContent = 'راه دریافت درخواست هنوز تنظیم نشده است. (فایل assets/config.js را پر کنید.)';
      }
    });
  }
})();

/* مشاوره: دکمهٔ شناور جمع‌شونده */
(function () {
  var box = document.getElementById('adv'); if (!box) return;
  var btn = document.getElementById('adv-btn'), panel = document.getElementById('adv-panel'), wa = document.getElementById('adv-wa');
  var C = window.LOTUS_CONTACT || {};
  if (C.whatsapp) { wa.href = 'https://wa.me/' + C.whatsapp.replace(/\D/g, ''); wa.target = '_blank'; wa.rel = 'noopener'; }
  else { wa.querySelector('span').textContent = 'واتساپ (به‌زودی)'; wa.classList.add('off'); wa.addEventListener('click', function (e) { e.preventDefault(); }); }
  function setOpen(o) { panel.hidden = !o; btn.setAttribute('aria-expanded', o ? 'true' : 'false'); box.classList.toggle('open', o); }
  btn.addEventListener('click', function () { setOpen(panel.hidden); });
  document.addEventListener('click', function (e) { if (!box.contains(e.target)) setOpen(false); });
  var last = window.scrollY;
  window.addEventListener('scroll', function () {
    var y = window.scrollY; box.classList.toggle('mini', y > 60 && y >= last - 2 || y > 200); if (y > 60) setOpen(false); last = y;
  }, { passive: true });
})();

/* بزرگ‌نمایی عکس‌های نگاهی به برنامه */
(function () {
  var imgs = document.querySelectorAll('.vslide img'); if (!imgs.length) return;
  var box = document.createElement('div'); box.className = 'lb'; box.hidden = true;
  box.innerHTML = '<button type="button" class="lb-x" aria-label="بستن">✕</button><img alt=""><p></p>';
  document.body.appendChild(box);
  var big = box.querySelector('img'), cap = box.querySelector('p');
  function close() { box.hidden = true; document.documentElement.classList.remove('lb-on'); }
  imgs.forEach(function (im) {
    im.addEventListener('click', function () {
      big.src = im.currentSrc || im.src; big.alt = im.alt;
      var f = im.closest('figure'); cap.textContent = f ? (f.getAttribute('data-cap') || '') : '';
      box.hidden = false; document.documentElement.classList.add('lb-on');
    });
  });
  box.addEventListener('click', close);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
})();
