// Intro DIGIBYTE - Versión Restaurada y Sincronizada (Fiel a digibyte_intro.html)
(function() {
  const intro = document.getElementById('dgb-intro');
  const content = document.getElementById('dgb-content');
  const nwrap = document.getElementById('db-nwrap');
  const nameEl = document.getElementById('db-name');
  const beamEl = document.getElementById('db-beam');
  const lineEl = document.getElementById('db-line');
  const subEl = document.getElementById('db-sub');
  const ptcl = document.getElementById('db-ptcl');
  const sparksEl = document.getElementById('db-sparks');

  if (!intro) return;

  // 1. Partículas de fondo
  function mkP() {
    if (!ptcl) return;
    const el = document.createElement('div');
    el.className = 'db-p';
    const s = 1.5 + Math.random() * 3.5;
    el.style.cssText = `width:${s}px;height:${s}px;left:${Math.random() * 100}%;bottom:-6px;`
      + `animation-duration:${10 + Math.random() * 14}s;animation-delay:${Math.random() * 4}s`;
    ptcl.appendChild(el);
    setTimeout(() => el.remove(), 26000);
  }

  // 2. Chispas (Sparks)
  function burst(cx, cy, n, cols) {
    if (!sparksEl) return;
    cols = cols || ['#1B2A5A', '#2E4299', '#243572'];
    for (let i = 0; i < n; i++) {
      const el = document.createElement('div');
      const sz = 1.5 + Math.random() * 3.5;
      const ang = Math.random() * Math.PI * 2;
      const d = 40 + Math.random() * 160;
      const dx = Math.cos(ang) * d;
      const dy = Math.sin(ang) * d - 25;
      const col = cols[Math.floor(Math.random() * cols.length)];
      el.style.cssText = `position:absolute;left:${cx}px;top:${cy}px;`
        + `width:${sz}px;height:${sz}px;border-radius:50%;`
        + `background:${col};box-shadow:0 0 5px ${col};pointer-events:none`;
      sparksEl.appendChild(el);
      el.animate(
        [{ opacity: 0.9, transform: 'translate(0,0) scale(1)' },
        { opacity: 0, transform: `translate(${dx}px,${dy}px) scale(0)` }],
        { duration: 500 + Math.random() * 450, easing: 'ease-out', fill: 'forwards' }
      ).onfinish = () => el.remove();
    }
  }

  function runSequence() {
    // Bloquear scroll y preparar contenido
    document.body.classList.add('db-intro-active');
    if (content) {
      content.style.display = 'none';
      content.style.opacity = '0';
    }

    // Iniciar partículas
    for (let i = 0; i < 30; i++) mkP();
    const ptclInterval = setInterval(mkP, 1000);

    // Animación de barrido (Exactamente como digibyte_intro.html)
    const startDelay = 420;
    const sweepDur = 1450;
    const startTime = performance.now();

    if (nameEl) nameEl.style.clipPath = 'inset(0 100% 0 0)';
    if (beamEl) {
      beamEl.style.opacity = '0';
      beamEl.style.left = '0px';
    }

    function frame(now) {
      const elapsed = now - startTime - startDelay;
      if (elapsed < 0) {
        requestAnimationFrame(frame);
        return;
      }

      const raw = Math.min(elapsed / sweepDur, 1);
      const t = 1 - Math.pow(1 - raw, 3); // ease-out cubic

      if (nameEl) nameEl.style.clipPath = `inset(0 ${((1 - t) * 100).toFixed(2)}% 0 0)`;

      if (beamEl && nwrap) {
        const ww = nwrap.offsetWidth;
        const bw = beamEl.offsetWidth || 4;
        beamEl.style.left = (t * (ww - bw)) + 'px';
        beamEl.style.opacity = (raw > 0.02 && raw < 0.97) ? '1' : '0';

        // Chispas ligeras durante barrido
        if (raw > 0.06 && raw < 0.94 && Math.random() < 0.09) {
          const r = nwrap.getBoundingClientRect();
          const cx = r.left + t * (ww - bw) + bw / 2;
          const cy = r.top + Math.random() * r.height;
          burst(cx, cy, 3, ['#1B2A5A', '#2E4299', '#3a5fbb']);
        }
      }

      if (raw < 1) {
        requestAnimationFrame(frame);
      } else {
        // Finalización del barrido
        if (beamEl) beamEl.style.opacity = '0';
        if (nameEl) {
          nameEl.style.clipPath = 'inset(0 0% 0 0)';
          nameEl.style.animation = 'db-flash .8s ease-out forwards';
          
          // Gran estallido de chispas
          const r = nameEl.getBoundingClientRect();
          const cx = r.left + r.width / 2;
          const cy = r.top + r.height / 2;
          burst(cx, cy, 50, ['#1B2A5A', '#2E4299', '#243572', '#3a5fbb']);
          setTimeout(() => {
            burst(r.left + r.width * 0.18, cy - 5, 18, ['#1B2A5A', '#2E4299']);
            burst(r.left + r.width * 0.82, cy - 5, 18, ['#1B2A5A', '#2E4299']);
          }, 100);
        }

        if (lineEl) {
          lineEl.style.transition = 'transform .55s ease-out .1s';
          lineEl.style.transform = 'scaleX(1)';
        }
        if (subEl) {
          subEl.style.transition = 'opacity .65s ease-out .3s, transform .65s ease-out .3s';
          subEl.style.opacity = '1';
          subEl.style.transform = 'translateY(0)';
        }

        // Programar salida
        setTimeout(() => {
          clearInterval(ptclInterval);
          exitIntro();
        }, 4200);
      }
    }
    requestAnimationFrame(frame);

    // Seguridad: Salida forzada a los 9 segundos por si algo falla
    setTimeout(exitIntro, 9000);
  }

  function exitIntro() {
    if (intro.classList.contains('db-exit')) return;
    
    intro.classList.add('db-exit');
    
    setTimeout(() => {
      intro.style.display = 'none';
      document.body.classList.remove('db-intro-active');
      
      if (content) {
        content.style.display = 'block';
        content.offsetHeight; // Forzar reflujo
        document.body.classList.add('db-content-active');
        // Usar requestAnimationFrame para asegurar que la transición de opacidad se vea
        requestAnimationFrame(() => {
          content.style.opacity = '1';
        });
        
        // Restaurar scroll y disparar eventos
        window.dispatchEvent(new Event('scroll'));
      }
    }, 920);
  }

  // Ejecutar al cargar la página
  if (document.readyState === 'complete') runSequence();
  else window.addEventListener('load', runSequence);
})();

// Configuración del Bot
const WHATSAPP_URL = 'https://wa.me/message/6QEANFF2PBNLM1';

const BOT_FLOW = {
  inicio: {
    msg: 'Hola, soy DigyBot. Especialista en Cámaras de Seguridad. ¿Qué servicio buscas hoy?',
    options: [
      { label: 'Instalación de Cámaras', next: 'instalacion' },
      { label: 'Kits de Cámaras', next: 'kits' }
    ]
  },
  instalacion: {
    msg: '¡Perfecto! Una instalación profesional garantiza tu seguridad. ¿Dónde necesitas colocar las cámaras?',
    options: [
      { label: 'En mi Casa/Hogar', next: 'inst_hogar' },
      { label: 'En mi Negocio/Local', next: 'inst_negocio' },
      { label: 'Volver al inicio', next: 'inicio' }
    ]
  },
  inst_hogar: {
    msg: 'Para hogares recomendamos cámaras con audio y visión nocturna. ¿Cuántos puntos de vigilancia necesitas?',
    options: [
      { label: 'De 1 a 2 cámaras', next: 'cotizar_whatsapp' },
      { label: 'De 4 a más cámaras', next: 'cotizar_whatsapp' },
      { label: 'Volver atrás', next: 'instalacion' }
    ]
  },
  inst_negocio: {
    msg: 'Para negocios es ideal el monitoreo 24/7 y grabación de alta duración. ¿Qué tipo de local es?',
    options: [
      { label: 'Tienda / Almacén', next: 'cotizar_whatsapp' },
      { label: 'Oficina / Consultorio', next: 'cotizar_whatsapp' },
      { label: 'Volver atrás', next: 'instalacion' }
    ]
  },
  kits: {
    msg: 'Nuestros kits incluyen todo lo necesario: DVR, Cámaras, Disco Duro e instalación. ¿De cuántas cámaras buscas el kit?',
    options: [
      { label: 'Kit de 4 Cámaras', next: 'kit_detalle' },
      { label: 'Kit de 8 Cámaras', next: 'kit_detalle' },
      { label: 'Cámaras Wi-Fi (sin cables)', next: 'kit_wifi' },
      { label: 'Volver al inicio', next: 'inicio' }
    ]
  },
  kit_detalle: {
    msg: 'Son kits Full HD con visión nocturna y acceso desde el celular. ¿Deseas el catálogo de precios?',
    options: [
      { label: 'Sí, enviar catálogo', next: 'cotizar_whatsapp' },
      { label: 'Consultar stock', next: 'cotizar_whatsapp' },
      { label: 'Volver atrás', next: 'kits' }
    ]
  },
  kit_wifi: {
    msg: 'Las cámaras Wi-Fi son ideales para interiores o puntos específicos sin cables. ¿Buscas para interior o exterior?',
    options: [
      { label: 'Cámara Interior 360°', next: 'cotizar_whatsapp' },
      { label: 'Cámara Exterior Solar/Fija', next: 'cotizar_whatsapp' },
      { label: 'Volver atrás', next: 'kits' }
    ]
  },
  cotizar_whatsapp: {
    msg: '¡Excelente! Un asesor experto te atenderá ahora mismo por WhatsApp para darte el mejor precio y asesoría.',
    options: [
      { label: '📲 Hablar con asesor ahora', next: 'whatsapp_open' },
      { label: '← Volver al inicio', next: 'inicio' }
    ]
  },
  whatsapp_open: {
    msg: 'Te estamos conectando con un asesor experto. ¡Haz clic en el botón de abajo para continuar!',
    options: [
      { label: '← Volver al inicio', next: 'inicio' }
    ]
  }
};

document.addEventListener('DOMContentLoaded', () => {
  const botPanel = document.getElementById('bot-panel');
  const botToggle = document.getElementById('bot-toggle');
  const botClose = document.getElementById('bot-close');
  const botBody = document.getElementById('bot-body');

  if (botToggle && botPanel) {
    botToggle.addEventListener('click', () => {
      botPanel.classList.toggle('is-open');
    });

    botClose?.addEventListener('click', () => {
      botPanel.classList.remove('is-open');
    });

    // Delegación de eventos para los botones del bot
    botBody?.addEventListener('click', (e) => {
      if (e.target.classList.contains('bot-opt-btn')) {
        const nextStep = e.target.getAttribute('data-next');
        if (nextStep) {
          renderBotStep(nextStep);
        }
      }
    });
  }

  function renderBotStep(stepKey) {
    const step = BOT_FLOW[stepKey];
    if (!step || !botBody) return;

    // Abrir WhatsApp si el paso lo requiere
    if (stepKey === 'whatsapp_open') {
      window.open(WHATSAPP_URL, '_blank');
    }

    botBody.style.opacity = '0.5';
    
    setTimeout(() => {
      botBody.innerHTML = `
        <div class="bot-msg">${step.msg}</div>
        <div class="bot-options">
          ${step.options.map(opt => `
            <button class="bot-opt-btn" data-next="${opt.next}">${opt.label}</button>
          `).join('')}
        </div>
      `;
      botBody.style.opacity = '1';
      botBody.scrollTop = 0;
    }, 300);
  }
});

// Navegación fluida y Menú móvil
const menuToggle = document.getElementById('menu-toggle');
const mainNav = document.querySelector('.main-nav');
const menuBackdrop = document.getElementById('menu-backdrop');

function closeMenu() {
  menuToggle?.classList.remove('is-active');
  mainNav?.classList.remove('is-open');
  menuBackdrop?.classList.remove('is-active');
}

menuToggle?.addEventListener('click', () => {
  menuToggle.classList.toggle('is-active');
  mainNav?.classList.toggle('is-open');
  menuBackdrop?.classList.toggle('is-active');
});

menuBackdrop?.addEventListener('click', closeMenu);

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    e.preventDefault();
    closeMenu();
    const targetId = this.getAttribute('href');
    if (targetId === '#') return;
    const targetElement = document.querySelector(targetId);
    if (targetElement) {
      window.scrollTo({
        top: targetElement.offsetTop - 80,
        behavior: 'smooth'
      });
    }
  });
});

// Carrusel de fondo Hero
(function() {
  const slides = document.querySelectorAll('.hero-slide');
  if (slides.length <= 1) return;
  
  let currentSlide = 0;
  setInterval(() => {
    slides[currentSlide].classList.remove('active');
    currentSlide = (currentSlide + 1) % slides.length;
    slides[currentSlide].classList.add('active');
  }, 5000);
})();
