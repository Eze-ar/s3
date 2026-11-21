(function () {
  var b = document.querySelector('.burger'), m = document.getElementById('menu');
  if (b && m) {
    b.addEventListener('click', function () {
      var o = m.classList.toggle('open');
      b.setAttribute('aria-expanded', o);
      b.setAttribute('aria-label', o ? 'Cerrar menú' : 'Abrir menú');
    });
    m.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') { m.classList.remove('open'); b.setAttribute('aria-expanded', 'false'); }
    });
  }

  var y = document.getElementById('y');
  if (y) y.textContent = new Date().getFullYear();

  var els = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } });
    }, { threshold: .12 });
    els.forEach(function (el) { io.observe(el); });
  } else {
    els.forEach(function (el) { el.classList.add('in'); });
  }

  /* Efecto 3D (tilt) y brillo siguiendo el cursor */
  var fine = window.matchMedia('(hover:hover) and (pointer:fine)').matches &&
             !window.matchMedia('(prefers-reduced-motion:reduce)').matches;
  document.querySelectorAll('.photo,.hero-media').forEach(function (p) {
    if (!p.querySelector('.shine')) { var s = document.createElement('span'); s.className = 'shine'; s.setAttribute('aria-hidden', 'true'); p.appendChild(s); }
  });
  if (fine) {
    document.querySelectorAll('.card,.row,.photo,.hero-media,.logo').forEach(function (el) {
      var big = el.matches('.photo,.hero-media'), max = big ? 7 : 5;
      el.classList.add('tilt');
      el.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        el.classList.add('moving');
        el.style.transform = 'rotateX(' + ((.5 - y) * max).toFixed(2) + 'deg) rotateY(' + ((x - .5) * max * 1.4).toFixed(2) + 'deg) translateZ(' + (big ? 6 : 10) + 'px)';
        el.style.setProperty('--mx', (x * 100) + '%'); el.style.setProperty('--my', (y * 100) + '%');
      });
      el.addEventListener('mouseleave', function () { el.classList.remove('moving'); el.style.transform = ''; });
    });
    /* parallax suave del hero */
    var hm = document.querySelector('.hero-media');
    window.addEventListener('scroll', function () {
      if (hm && window.scrollY < 700) hm.style.translate = '0 ' + (window.scrollY * .06) + 'px';
    }, { passive: true });
  }

  /* Formulario de contacto.
     Para que envíe mensajes reales, definí FORM_ENDPOINT (p. ej. Formspree: https://formspree.io/f/XXXX)
     o MAIL_TO (se abrirá el cliente de correo del visitante). */
  var FORM_ENDPOINT = '';
  var MAIL_TO = '';
  var f = document.getElementById('contact-form');
  if (f) {
    var msg = f.querySelector('.form-msg');
    f.addEventListener('submit', function (ev) {
      ev.preventDefault();
      msg.className = 'form-msg';
      var d = new FormData(f), ok = true;
      ['nombre', 'email', 'asunto', 'mensaje'].forEach(function (k) { if (!String(d.get(k) || '').trim()) ok = false; });
      if (!ok || !f.email.validity.valid) { msg.textContent = 'Completá todos los campos obligatorios con datos válidos.'; msg.classList.add('err'); return; }
      if (FORM_ENDPOINT) {
        fetch(FORM_ENDPOINT, { method: 'POST', body: d, headers: { Accept: 'application/json' } })
          .then(function (r) { if (!r.ok) throw 0; msg.textContent = '¡Gracias! Recibimos tu mensaje.'; msg.classList.add('ok'); f.reset(); })
          .catch(function () { msg.textContent = 'No pudimos enviar el mensaje. Probá por WhatsApp.'; msg.classList.add('err'); });
      } else if (MAIL_TO) {
        location.href = 'mailto:' + MAIL_TO + '?subject=' + encodeURIComponent(d.get('asunto')) +
          '&body=' + encodeURIComponent(d.get('mensaje') + '\n\n' + d.get('nombre') + ' <' + d.get('email') + '>');
      } else {
        msg.textContent = 'El envío por formulario aún no está configurado. Escribinos por WhatsApp (código QR).';
        msg.classList.add('err');
      }
    });
  }
})();
