/* ============================================================
   CLÍNICA VETERINARIA — LA RAMBLA
   Sistema de captación web · main.js
   ============================================================ */

(function () {
  'use strict';

  /* ----------------------------------------------------------
     Header: sombra al hacer scroll
     ---------------------------------------------------------- */
  const header = document.getElementById('header');

  function actualizarHeader() {
    if (window.scrollY > 20) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  }

  window.addEventListener('scroll', actualizarHeader, { passive: true });
  actualizarHeader();


  /* ----------------------------------------------------------
     Menú móvil (hamburguesa)
     ---------------------------------------------------------- */
  const menuToggle = document.getElementById('menuToggle');
  const navLinks   = document.getElementById('navLinks');

  if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', function () {
      const abierto = navLinks.classList.toggle('abierto');
      menuToggle.setAttribute('aria-expanded', abierto);

      // Anima las barras del icono
      const barras = menuToggle.querySelectorAll('span');
      if (abierto) {
        barras[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
        barras[1].style.opacity = '0';
        barras[2].style.transform = 'rotate(-45deg) translate(5px, -5px)';
      } else {
        barras.forEach(b => { b.style.transform = ''; b.style.opacity = ''; });
      }
    });

    // Cierra el menú al hacer clic en un enlace
    navLinks.querySelectorAll('a').forEach(function (enlace) {
      enlace.addEventListener('click', function () {
        navLinks.classList.remove('abierto');
        menuToggle.setAttribute('aria-expanded', 'false');
        const barras = menuToggle.querySelectorAll('span');
        barras.forEach(b => { b.style.transform = ''; b.style.opacity = ''; });
      });
    });
  }


  /* ----------------------------------------------------------
     Animaciones de entrada (IntersectionObserver)
     ---------------------------------------------------------- */
  const fadeEls = document.querySelectorAll('.fade-in');

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    fadeEls.forEach(function (el) { observer.observe(el); });
  } else {
    // Fallback: muestra todo si no hay soporte
    fadeEls.forEach(function (el) { el.classList.add('visible'); });
  }


  /* ----------------------------------------------------------
     Scroll suave para links internos
     ---------------------------------------------------------- */
  document.querySelectorAll('a[href^="#"]').forEach(function (enlace) {
    enlace.addEventListener('click', function (e) {
      const href = enlace.getAttribute('href');
      if (href === '#') return;
      const destino = document.querySelector(href);
      if (!destino) return;
      e.preventDefault();
      const offsetTop = destino.getBoundingClientRect().top + window.scrollY - 80;
      window.scrollTo({ top: offsetTop, behavior: 'smooth' });
    });
  });


  /* ----------------------------------------------------------
     Formulario de captación
     ---------------------------------------------------------- */
  const form     = document.getElementById('formCita');
  const exito    = document.getElementById('formExito');
  const urgSel   = document.getElementById('urgencia-campo');

  // Si marca urgente → resalta el campo
  if (urgSel) {
    urgSel.addEventListener('change', function () {
      if (urgSel.value === 'urgente') {
        urgSel.style.borderColor = '#c0392b';
        urgSel.style.background  = 'rgba(192,57,43,0.12)';
        mostrarBannerUrgencia();
      } else {
        urgSel.style.borderColor = '';
        urgSel.style.background  = '';
        ocultarBannerUrgencia();
      }
    });
  }

  function mostrarBannerUrgencia() {
    const ya = document.getElementById('bannerUrgenciaForm');
    if (ya) return;
    const banner = document.createElement('div');
    banner.id = 'bannerUrgenciaForm';
    banner.style.cssText = `
      background: rgba(192,57,43,0.15);
      border: 1px solid rgba(192,57,43,0.4);
      border-radius: 8px;
      padding: 0.75rem 1rem;
      margin-bottom: 1rem;
      font-family: 'Montserrat', sans-serif;
      font-size: 0.82rem;
      font-weight: 600;
      color: #ff8a80;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    `;
    banner.innerHTML = '🚨 Para urgencias, llama directamente: <a href="tel:670650062" style="color:#ff8a80;font-weight:700;text-decoration:underline;">670 65 00 62</a>';
    form.insertBefore(banner, form.firstChild);
  }

  function ocultarBannerUrgencia() {
    const banner = document.getElementById('bannerUrgenciaForm');
    if (banner) banner.remove();
  }

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();

      const nombre   = document.getElementById('nombre');
      const telefono = document.getElementById('telefono');
      const animal   = document.getElementById('animal');
      const urgencia = document.getElementById('urgencia-campo');

      // Validación básica
      let valido = true;
      [nombre, telefono, animal, urgencia].forEach(function (campo) {
        if (!campo.value.trim()) {
          marcarError(campo);
          valido = false;
        } else {
          quitarError(campo);
        }
      });

      if (!valido) {
        sacudirFormulario();
        return;
      }

      // Validación de teléfono
      const telLimpio = telefono.value.replace(/\s/g, '');
      if (!/^[6789]\d{8}$/.test(telLimpio)) {
        marcarError(telefono, 'Introduce un número de teléfono válido');
        sacudirFormulario();
        return;
      }

      // Si es urgente, avisamos antes de enviar
      if (urgencia.value === 'urgente') {
        if (!confirm('Para urgencias recomendamos llamar directamente al 670 65 00 62. ¿Quieres también enviar el formulario?')) {
          window.location.href = 'tel:670650062';
          return;
        }
      }

      // Simula envío (aquí conectarías con tu backend o servicio de email)
      const btnEnviar = form.querySelector('button[type="submit"]');
      btnEnviar.disabled = true;
      btnEnviar.textContent = 'Enviando…';

      setTimeout(function () {
        form.style.display = 'none';
        exito.style.display = 'block';

        // Scroll suave al mensaje de éxito
        exito.scrollIntoView({ behavior: 'smooth', block: 'center' });

        // Tracking de conversión (si hay GTM/GA4, dispara evento aquí)
        if (typeof gtag !== 'undefined') {
          gtag('event', 'form_submit', {
            event_category: 'lead',
            event_label: 'cita_veterinaria'
          });
        }
        if (typeof fbq !== 'undefined') {
          fbq('track', 'Lead');
        }

      }, 800);
    });
  }

  function marcarError(campo, mensaje) {
    campo.style.borderColor = '#ff6b6b';
    campo.style.background  = 'rgba(255,107,107,0.1)';

    // Elimina mensaje anterior si existe
    const prevMsg = campo.parentNode.querySelector('.error-msg');
    if (prevMsg) prevMsg.remove();

    if (mensaje) {
      const msg = document.createElement('span');
      msg.className = 'error-msg';
      msg.style.cssText = 'display:block;font-size:0.72rem;color:#ff8a80;margin-top:0.25rem;font-family:Montserrat,sans-serif;';
      msg.textContent = mensaje;
      campo.parentNode.appendChild(msg);
    }
  }

  function quitarError(campo) {
    campo.style.borderColor = '';
    campo.style.background  = '';
    const prevMsg = campo.parentNode.querySelector('.error-msg');
    if (prevMsg) prevMsg.remove();
  }

  function sacudirFormulario() {
    const fc = document.getElementById('formCaptacion');
    fc.style.animation = 'none';
    fc.offsetHeight; // reflow
    fc.style.animation = 'sacudir 0.4s ease';
  }

  // Inyecta la keyframe de sacudida en el documento
  const estiloSacudir = document.createElement('style');
  estiloSacudir.textContent = `
    @keyframes sacudir {
      0%, 100% { transform: translateX(0); }
      20%       { transform: translateX(-6px); }
      40%       { transform: translateX(6px); }
      60%       { transform: translateX(-4px); }
      80%       { transform: translateX(4px); }
    }
  `;
  document.head.appendChild(estiloSacudir);

  // Limpia error al escribir
  document.querySelectorAll('#formCita input, #formCita select, #formCita textarea').forEach(function (campo) {
    campo.addEventListener('input', function () { quitarError(campo); });
    campo.addEventListener('change', function () { quitarError(campo); });
  });


  /* ----------------------------------------------------------
     Tooltip del botón WhatsApp flotante
     ---------------------------------------------------------- */
  const waBtn = document.querySelector('.wa-btn');
  const waTooltip = document.querySelector('.wa-tooltip');

  if (waBtn && waTooltip) {
    // Muestra tooltip automáticamente a los 4 segundos
    setTimeout(function () {
      waTooltip.style.opacity = '1';
      waTooltip.style.transform = 'translateX(0)';
      setTimeout(function () {
        waTooltip.style.opacity = '';
        waTooltip.style.transform = '';
      }, 3000);
    }, 4000);
  }


  /* ----------------------------------------------------------
     Contador animado en las stats del hero
     ---------------------------------------------------------- */
  function animarContador(el, inicio, fin, duracion, sufijo) {
    const rango = fin - inicio;
    const incremento = rango / (duracion / 16);
    let actual = inicio;

    const timer = setInterval(function () {
      actual += incremento;
      if (actual >= fin) {
        clearInterval(timer);
        el.textContent = fin + sufijo;
      } else {
        el.textContent = Math.floor(actual) + sufijo;
      }
    }, 16);
  }

  // Observa las stats para animar cuando son visibles
  const statsEl = document.querySelector('.hero-stats');
  if (statsEl) {
    const statNums = statsEl.querySelectorAll('.stat-num');
    let yaAnimado = false;

    const statObserver = new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting && !yaAnimado) {
        yaAnimado = true;
        // +20 años
        animarContador(statNums[0], 0, 20, 1200, '+');
        // 500+ pacientes
        animarContador(statNums[1], 0, 500, 1400, '+');
        statObserver.disconnect();
      }
    }, { threshold: 0.5 });

    statObserver.observe(statsEl);
  }


  /* ----------------------------------------------------------
     Resalta el enlace de nav activo según scroll
     ---------------------------------------------------------- */
  const seccionesNav = ['servicios', 'nosotros', 'testimonios', 'contacto'];
  const enlacesNav   = document.querySelectorAll('.nav-links a');

  function actualizarNavActivo() {
    let actual = '';
    seccionesNav.forEach(function (id) {
      const sec = document.getElementById(id);
      if (sec) {
        const { top } = sec.getBoundingClientRect();
        if (top < 120) actual = id;
      }
    });

    enlacesNav.forEach(function (a) {
      a.style.color = '';
      if (a.getAttribute('href') === '#' + actual) {
        a.style.color = 'var(--verde)';
      }
    });
  }

  window.addEventListener('scroll', actualizarNavActivo, { passive: true });


  /* ----------------------------------------------------------
     Oculta el banner de urgencia al hacer scroll hacia abajo
     ---------------------------------------------------------- */
  const barraUrgencia = document.getElementById('urgencia');
  let scrollPrevio = window.scrollY;

  window.addEventListener('scroll', function () {
    const scrollActual = window.scrollY;
    if (barraUrgencia) {
      if (scrollActual > 300 && scrollActual > scrollPrevio) {
        barraUrgencia.style.maxHeight = '0';
        barraUrgencia.style.overflow  = 'hidden';
        barraUrgencia.style.padding   = '0';
      } else if (scrollActual < scrollPrevio) {
        barraUrgencia.style.maxHeight = '';
        barraUrgencia.style.overflow  = '';
        barraUrgencia.style.padding   = '';
      }
    }
    scrollPrevio = scrollActual;
  }, { passive: true });


  /* ----------------------------------------------------------
     Añade transición CSS a la barra de urgencia
     ---------------------------------------------------------- */
  if (barraUrgencia) {
    barraUrgencia.style.transition = 'max-height 0.3s ease, padding 0.3s ease';
  }

})();
