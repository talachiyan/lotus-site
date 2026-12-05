(function () {
  /* منوی موبایل */
  var burger = document.querySelector('.burger');
  var menu = document.querySelector('nav.menu');
  if (burger && menu) {
    burger.addEventListener('click', function () {
      var open = menu.classList.toggle('open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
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

  /* اسلایدر نرم‌افزارها: به سمت راست می‌رود، کارت وسط واضح و بقیه بلور */
  var car = document.getElementById('car');
  if (car) {
    var cards = Array.prototype.slice.call(car.querySelectorAll('.card'));
    var n = cards.length, a = 0, prev = [], timer = null;
    var dotsBox = document.getElementById('dots');
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    cards.forEach(function (_, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', 'نرم‌افزار ' + (i + 1));
      b.addEventListener('click', function () { go(i); restart(); });
      dotsBox.appendChild(b);
    });

    function stepPx() { return cards[0].offsetWidth + 30; }

    function go(k) {
      a = ((k % n) + n) % n;
      var step = stepPx();
      cards.forEach(function (c, i) {
        var off = ((i - a + 2) % n + n) % n - 2;      /* -2..1 */
        var wrapped = prev[i] !== undefined && Math.abs(off - prev[i]) > 2;
        c.classList.toggle('far', wrapped);
        c.style.transform = 'translateX(calc(-50% + ' + (-off * step) + 'px)) scale(' + (off === 0 ? 1 : 0.86) + ')';
        c.style.filter = off === 0 ? 'none' : 'blur(4px)';
        c.style.opacity = off === 0 ? 1 : 0.6;
        c.style.zIndex = off === 0 ? 2 : 1;
        c.setAttribute('aria-hidden', off === 0 ? 'false' : 'true');
        if (wrapped) requestAnimationFrame(function () { requestAnimationFrame(function () { c.classList.remove('far'); }); });
        prev[i] = off;
      });
      Array.prototype.forEach.call(dotsBox.children, function (d, i) { d.classList.toggle('on', i === a); });
    }
    function restart() { stop(); if (!reduce) timer = setInterval(function () { go(a + 1); }, 3200); }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }

    var next = document.getElementById('car-next'), back = document.getElementById('car-prev');
    if (next) next.addEventListener('click', function () { go(a + 1); restart(); });
    if (back) back.addEventListener('click', function () { go(a - 1); restart(); });
    car.addEventListener('mouseenter', stop);
    car.addEventListener('mouseleave', restart);
    window.addEventListener('resize', function () { prev = []; go(a); });
    go(0); restart();
  }

  /* صفحه‌ی تماس */
  var C = window.LOTUS_CONTACT || {};
  var list = document.getElementById('channels');
  if (list) {
    var rows = [];
    if (C.whatsapp) rows.push(['واتساپ', C.whatsapp, 'https://wa.me/' + C.whatsapp.replace(/\D/g, '')]);
    if (C.telegram) rows.push(['تلگرام', '@' + C.telegram.replace(/^@/, ''), 'https://t.me/' + C.telegram.replace(/^@/, '')]);
    if (C.email) rows.push(['ایمیل', C.email, 'mailto:' + C.email]);
    rows.forEach(function (r) {
      var el = document.createElement('a');
      el.className = 'channel'; el.href = r[2]; el.target = '_blank'; el.rel = 'noopener';
      el.innerHTML = '<div class="d"><svg class="ico"><use href="assets/icons.svg#i-message"/></svg></div><div><b></b><span></span></div>';
      el.querySelector('b').textContent = r[0];
      el.querySelector('span').textContent = r[1];
      list.appendChild(el);
    });
    if (!rows.length) list.parentNode.removeChild(list);
  }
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
