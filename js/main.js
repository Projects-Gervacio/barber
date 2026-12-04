(() => {
  'use strict';

  const WHATSAPP = '524436184396';
  const OPEN_HOUR = 12;   // 12:00
  const CLOSE_HOUR = 19;  // 19:00 (último turno 18:30)

  document.documentElement.classList.add('js');

  /* ---------- Nav: fondo al hacer scroll ---------- */
  const nav = document.getElementById('nav');
  const onScroll = () => nav.classList.toggle('is-scrolled', window.scrollY > 40);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Menú móvil ---------- */
  const toggle = document.getElementById('navToggle');
  const menu = document.getElementById('navMenu');
  const setMenu = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    menu.classList.toggle('is-open', open);
    document.body.classList.toggle('menu-open', open);
  };
  toggle.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')));
  menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)));

  /* ---------- Enlace activo según sección ---------- */
  const links = [...menu.querySelectorAll('a[href^="#"]:not(.btn)')];
  const sections = links.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        links.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === '#' + e.target.id));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach((s) => spy.observe(s));
  }

  /* ---------- Animaciones de aparición ---------- */
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const el = e.target;
        const siblings = [...el.parentElement.children].filter((c) => c.classList.contains('reveal'));
        el.style.transitionDelay = Math.min(siblings.indexOf(el), 6) * 80 + 'ms';
        el.classList.add('is-visible');
        io.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-visible'));
  }

  /* ---------- Contadores ---------- */
  const counters = document.querySelectorAll('[data-count]');
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const co = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const el = e.target;
        const end = Number(el.dataset.count);
        const start = performance.now();
        const dur = 1400;
        const tick = (t) => {
          const p = Math.min((t - start) / dur, 1);
          el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))).toLocaleString('es-MX');
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        co.unobserve(el);
      });
    }, { threshold: 0.6 });
    counters.forEach((el) => { el.textContent = '0'; co.observe(el); });
  }

  /* ---------- Lightbox ---------- */
  const items = [...document.querySelectorAll('.gallery__item')];
  const lb = document.getElementById('lightbox');
  const lbImg = lb.querySelector('img');
  const lbCap = lb.querySelector('figcaption');
  let current = 0;
  let lastFocus = null;

  const show = (i) => {
    current = (i + items.length) % items.length;
    const it = items[current];
    lbImg.src = it.dataset.full;
    lbImg.alt = it.querySelector('img').alt;
    lbCap.textContent = `${it.dataset.caption}  ·  ${current + 1} / ${items.length}`;
  };
  const open = (i) => {
    lastFocus = document.activeElement;
    show(i);
    lb.hidden = false;
    requestAnimationFrame(() => lb.classList.add('is-open'));
    document.body.style.overflow = 'hidden';
    lb.querySelector('.lightbox__close').focus();
  };
  const close = () => {
    lb.classList.remove('is-open');
    document.body.style.overflow = '';
    setTimeout(() => { lb.hidden = true; }, 250);
    if (lastFocus) lastFocus.focus();
  };

  items.forEach((it, i) => it.addEventListener('click', () => open(i)));
  lb.querySelector('.lightbox__close').addEventListener('click', close);
  lb.querySelector('.lightbox__prev').addEventListener('click', () => show(current - 1));
  lb.querySelector('.lightbox__next').addEventListener('click', () => show(current + 1));
  lb.addEventListener('click', (e) => { if (e.target === lb) close(); });
  document.addEventListener('keydown', (e) => {
    if (lb.hidden) {
      if (e.key === 'Escape' && menu.classList.contains('is-open')) setMenu(false);
      return;
    }
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') show(current - 1);
    if (e.key === 'ArrowRight') show(current + 1);
  });
  let touchX = null;
  lb.addEventListener('touchstart', (e) => { touchX = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', (e) => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
    touchX = null;
  });

  /* ---------- Formulario de cita → WhatsApp ---------- */
  const form = document.getElementById('bookingForm');
  const fService = document.getElementById('f-service');
  const fDate = document.getElementById('f-date');
  const fTime = document.getElementById('f-time');
  const fName = document.getElementById('f-name');
  const err = document.getElementById('formError');

  const pad = (n) => String(n).padStart(2, '0');
  const toISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

  // Fecha mínima: hoy (o mañana si ya cerró)
  const today = new Date();
  if (today.getHours() >= CLOSE_HOUR - 1) today.setDate(today.getDate() + 1);
  fDate.min = toISO(today);

  const fillTimes = () => {
    const prev = fTime.value;
    fTime.innerHTML = '<option value="" disabled selected>--:--</option>';
    const now = new Date();
    const isToday = fDate.value === toISO(now);
    for (let h = OPEN_HOUR; h < CLOSE_HOUR; h++) {
      for (const m of [0, 30]) {
        if (isToday && (h < now.getHours() + 1 || (h === now.getHours() + 1 && m < now.getMinutes()))) continue;
        const v = `${pad(h)}:${pad(m)}`;
        const opt = new Option(v, v);
        if (v === prev) opt.selected = true;
        fTime.add(opt);
      }
    }
  };
  fillTimes();
  fDate.addEventListener('change', () => {
    const d = new Date(fDate.value + 'T12:00:00');
    if (d.getDay() === 0) {
      err.textContent = 'Los domingos estamos cerrados. Elige otro día.';
      fDate.classList.add('is-invalid');
      fDate.value = '';
    } else {
      err.textContent = '';
      fDate.classList.remove('is-invalid');
    }
    fillTimes();
  });

  // Botones "Reservar" de cada servicio preseleccionan el servicio
  document.querySelectorAll('[data-service]').forEach((a) => {
    a.addEventListener('click', () => { fService.value = a.dataset.service; });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const required = [fService, fDate, fTime, fName];
    required.forEach((f) => f.classList.toggle('is-invalid', !f.value.trim()));
    const missing = required.find((f) => !f.value.trim());
    if (missing) {
      err.textContent = 'Completa los campos marcados para enviar tu solicitud.';
      missing.focus();
      return;
    }
    err.textContent = '';
    const fecha = new Date(fDate.value + 'T12:00:00').toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' });
    const price = fService.selectedOptions[0] ? fService.selectedOptions[0].dataset.price : '';
    const msg = [
      'Hola, Brixton Barber Shop 👋',
      'Me gustaría apartar una cita:',
      '',
      `✂️ Servicio: ${fService.value}${price ? ` ($${price})` : ''}`,
      `📅 Fecha: ${fecha}`,
      `🕒 Hora: ${fTime.value}`,
      `👤 Nombre: ${fName.value.trim()}`,
      '',
      '¿Me confirman disponibilidad? ¡Gracias!',
    ].join('\n');
    window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  });
  [fService, fDate, fTime, fName].forEach((f) => f.addEventListener('input', () => f.classList.remove('is-invalid')));

  /* ---------- Año del footer ---------- */
  document.getElementById('year').textContent = new Date().getFullYear();
})();
