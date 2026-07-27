/*
 * tilt3d.js  –  Smooth mouse-tracked 3D perspective tilt for cards
 * Usage: initTilt('.project-card')
 */

function initTilt(selector, options = {}) {
  const {
    maxTilt     = 14,     // max rotation in degrees
    perspective = 900,    // CSS perspective distance in px
    scale       = 1.04,   // zoom-in on hover
    speed       = 0.10,   // lerp smoothing (0 = no movement, 1 = instant)
    glare       = true,   // specular-ish glare overlay
  } = options;

  const cards = document.querySelectorAll(selector);

  cards.forEach((card) => {
    // Prepare card for 3D
    card.style.willChange = 'transform';

    // Glare overlay element
    let glareEl = null;
    if (glare) {
      glareEl = document.createElement('div');
      glareEl.setAttribute('aria-hidden', 'true');
      glareEl.style.cssText = [
        'position:absolute',
        'inset:0',
        'border-radius:inherit',
        'pointer-events:none',
        'z-index:20',
        'transition:background 0.25s ease',
        'mix-blend-mode:overlay',
      ].join(';');
      card.appendChild(glareEl);
    }

    let curX = 0, curY = 0;
    let tgtX = 0, tgtY = 0;
    let raf  = null;
    let inside = false;

    function lerp(a, b, t) { return a + (b - a) * t; }

    function tick() {
      curX = lerp(curX, tgtX, speed);
      curY = lerp(curY, tgtY, speed);

      const sc = inside ? scale : 1;
      card.style.transform =
        `perspective(${perspective}px) rotateX(${curY}deg) rotateY(${curX}deg) scale3d(${sc},${sc},1)`;

      if (glareEl) {
        if (inside) {
          const gx = 50 + tgtX * 2.5;
          const gy = 50 - tgtY * 2.5;
          glareEl.style.background =
            `radial-gradient(circle at ${gx}% ${gy}%, rgba(255,255,255,0.18) 0%, transparent 65%)`;
        } else {
          glareEl.style.background = 'transparent';
        }
      }

      const stillMoving = Math.abs(curX - tgtX) + Math.abs(curY - tgtY) > 0.015;
      if (stillMoving || inside) {
        raf = requestAnimationFrame(tick);
      } else {
        card.style.transform = '';
        raf = null;
      }
    }

    card.addEventListener('mouseenter', () => {
      inside = true;
      if (!raf) raf = requestAnimationFrame(tick);
    });

    card.addEventListener('mousemove', (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width  - 0.5;   // –0.5 … 0.5
      const y = (e.clientY - r.top)  / r.height - 0.5;
      tgtX =  x * maxTilt * 2;
      tgtY = -y * maxTilt * 2;
    });

    card.addEventListener('mouseleave', () => {
      inside = false;
      tgtX   = 0;
      tgtY   = 0;
      if (!raf) raf = requestAnimationFrame(tick);
    });
  });
}

// ── Heading 3D mouse parallax ────────────────────────────────────────────────
function initHeadingParallax(headingId = 'heading', strength = 8) {
  const el = document.getElementById(headingId);
  if (!el) return;

  let curX = 0, curY = 0, tgtX = 0, tgtY = 0;
  let raf = null;

  function lerp(a, b, t) { return a + (b - a) * t; }

  function tick() {
    curX = lerp(curX, tgtX, 0.06);
    curY = lerp(curY, tgtY, 0.06);
    el.style.transform =
      `perspective(600px) rotateX(${curY}deg) rotateY(${curX}deg)`;
    if (Math.abs(curX - tgtX) + Math.abs(curY - tgtY) > 0.01) {
      raf = requestAnimationFrame(tick);
    } else {
      raf = null;
    }
  }

  document.addEventListener('mousemove', (e) => {
    tgtX = (e.clientX / window.innerWidth  - 0.5) *  strength;
    tgtY = (e.clientY / window.innerHeight - 0.5) * -strength * 0.6;
    if (!raf) raf = requestAnimationFrame(tick);
  });

  document.addEventListener('mouseleave', () => {
    tgtX = 0; tgtY = 0;
    if (!raf) raf = requestAnimationFrame(tick);
  });
}
