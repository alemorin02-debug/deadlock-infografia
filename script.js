/* =============================================
   PREVENCIÓN DE INTERBLOQUEO — script.js
   ============================================= */

// ─── 1. COUNTER ANIMATION (hero stats) ─────────────────────────────────────
function animateCounter(el, target, duration = 1600) {
  let start = null;
  const step = (timestamp) => {
    if (!start) start = timestamp;
    const progress = Math.min((timestamp - start) / duration, 1);
    const ease = 1 - Math.pow(1 - progress, 3); // ease-out-cubic
    el.textContent = Math.round(ease * target);
    if (progress < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

function initCounters() {
  const items = document.querySelectorAll('.stat-item');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const target = parseInt(entry.target.dataset.count);
        const numEl = entry.target.querySelector('.stat-num');
        animateCounter(numEl, target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.4 });

  items.forEach(item => observer.observe(item));
}

// ─── 2. SCROLL REVEAL ─────────────────────────────────────────────────────
function initReveal() {
  const elements = document.querySelectorAll('.reveal');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const delay = entry.target.dataset.delay || 0;
        setTimeout(() => {
          entry.target.classList.add('visible');
        }, parseInt(delay));
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  elements.forEach(el => observer.observe(el));
}

// ─── 3. TABS (Methods section) ────────────────────────────────────────────
function initTabs() {
  const nav = document.getElementById('tabsNav');
  if (!nav) return;

  nav.addEventListener('click', (e) => {
    const btn = e.target.closest('.tab-btn');
    if (!btn) return;

    const tabIndex = btn.dataset.tab;

    // Update buttons
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    // Update panels
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
    document.querySelector(`[data-panel="${tabIndex}"]`).classList.add('active');
  });
}

// ─── 4. DEADLOCK DEMO ─────────────────────────────────────────────────────
let demoActive = false;

function initDemo() {
  const btn = document.getElementById('demoBtn');
  if (!btn) return;

  btn.addEventListener('click', () => {
    if (demoActive) return;
    demoActive = true;
    btn.disabled = true;
    btn.textContent = '⏳ Aplicando prevención...';

    const procA = document.querySelector('.proc--a');
    const procB = document.querySelector('.proc--b');
    const arrow = document.getElementById('arrow1');
    const aWants = document.getElementById('aWants');
    const bWants = document.getElementById('bWants');
    const desc = document.querySelector('.example-box__desc');

    // Step 1 – highlight the deadlock
    setTimeout(() => {
      procA.style.borderColor = 'var(--red)';
      procB.style.borderColor = 'var(--red)';
      arrow.textContent = '💀 INTERBLOQUEO 💀';
      arrow.style.color = 'var(--red)';
    }, 400);

    // Step 2 – apply prevention (release all before start)
    setTimeout(() => {
      btn.textContent = '🔄 Liberando recursos...';
      procA.style.borderColor = 'var(--yellow)';
      procB.style.borderColor = 'var(--yellow)';
      arrow.textContent = '↻ liberando recursos ↺';
      arrow.style.color = 'var(--yellow)';
      arrow.style.animation = 'none';
    }, 1800);

    // Step 3 – resolved
    setTimeout(() => {
      procA.style.borderColor = 'rgba(34,197,94,0.6)';
      procB.style.borderColor = 'rgba(34,197,94,0.6)';
      procA.style.background = 'rgba(34,197,94,0.06)';
      procB.style.background = 'rgba(34,197,94,0.06)';
      arrow.textContent = '✓ recursos asignados ✓';
      arrow.style.color = 'var(--green)';
      aWants.textContent = 'Libre ✓';
      bWants.textContent = 'Libre ✓';
      btn.textContent = '✅ Interbloqueo prevenido';
      btn.style.background = 'linear-gradient(135deg,#16a34a,#15803d)';
      desc.innerHTML = '✅ Al exigir que ambos procesos <strong>soliciten todos sus recursos antes de comenzar</strong> (eliminar retención y espera), el sistema asigna primero a uno y luego al otro. ¡Sin bloqueo!';
    }, 3200);

    // Step 4 – reset button
    setTimeout(() => {
      btn.textContent = '↺ Reiniciar demostración';
      btn.style.background = '';
      btn.disabled = false;
      demoActive = false;

      btn.onclick = () => {
        // Reset
        procA.style.cssText = '';
        procB.style.cssText = '';
        arrow.textContent = '⟵ bloqueado ⟶';
        arrow.style.cssText = '';
        aWants.textContent = 'Impresora';
        bWants.textContent = 'Archivo';
        desc.innerHTML = 'El Proceso A tiene el Archivo y espera la Impresora; el Proceso B tiene la Impresora y espera el Archivo. Ninguno puede avanzar → <strong>Interbloqueo</strong>. Haz clic para ver cómo la prevención lo resuelve.';
        btn.textContent = '▶ Simular Prevención';
        btn.style.background = '';
        btn.onclick = null;
        initDemo();
      };
    }, 5000);
  });
}

// ─── 5. ACTIVE NAV LINKS (scroll spy) ─────────────────────────────────────
function initScrollSpy() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav__links a');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        navLinks.forEach(link => {
          link.style.color = link.getAttribute('href') === `#${id}` ? 'var(--primary-light)' : '';
        });
      }
    });
  }, { rootMargin: '-40% 0px -55% 0px' });

  sections.forEach(s => observer.observe(s));
}

// ─── 6. MOBILE NAV TOGGLE ─────────────────────────────────────────────────
function initMobileNav() {
  const toggle = document.getElementById('navToggle');
  const links = document.querySelector('.nav__links');
  if (!toggle || !links) return;

  toggle.addEventListener('click', () => {
    links.classList.toggle('open');
  });

  // Close on link click
  links.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => links.classList.remove('open'));
  });
}

// ─── 7. STICKY NAV SHADOW ─────────────────────────────────────────────────
function initNavScroll() {
  const nav = document.querySelector('.nav');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 60) {
      nav.style.boxShadow = '0 4px 32px rgba(0,0,0,0.4)';
    } else {
      nav.style.boxShadow = 'none';
    }
  }, { passive: true });
}

// ─── 8. COFFMAN CARDS PULSE ON HOVER ──────────────────────────────────────
function initCoffmanCards() {
  document.querySelectorAll('.coffman-card').forEach((card, i) => {
    const colors = ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b'];
    card.addEventListener('mouseenter', () => {
      card.style.boxShadow = `0 12px 40px ${colors[i % colors.length]}22`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.boxShadow = '';
    });
  });
}

// ─── INIT ──────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initCounters();
  initReveal();
  initTabs();
  initDemo();
  initScrollSpy();
  initMobileNav();
  initNavScroll();
  initCoffmanCards();

  console.log('%c🔒 Prevención de Interbloqueo – Grupo 4', 'color:#60a5fa;font-size:14px;font-weight:bold;');
  console.log('%cSistemas Operativos · TPE 2025', 'color:#a78bfa;font-size:12px;');
});
