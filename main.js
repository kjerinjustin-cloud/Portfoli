const prefersReducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

function qs(sel, root = document) {
  return root.querySelector(sel);
}

function qsa(sel, root = document) {
  return Array.from(root.querySelectorAll(sel));
}

// Cursor glow
function setCursorGlow() {
  const glow = qs(".cursor-glow");
  if (!glow || prefersReducedMotion) return;
  document.addEventListener("pointermove", (e) => {
    glow.style.left = e.clientX + "px";
    glow.style.top = e.clientY + "px";
  });
}

// Mobile nav
function setMobileNav() {
  const btn = qs("[data-menu]");
  const mobile = qs("[data-mobile]");
  if (!btn || !mobile) return;

  btn.addEventListener("click", () => {
    mobile.classList.toggle("is-open");
    btn.setAttribute("aria-expanded", mobile.classList.contains("is-open") ? "true" : "false");
  });

  mobile.addEventListener("click", (e) => {
    const a = e.target.closest("a");
    if (!a) return;
    mobile.classList.remove("is-open");
    btn.setAttribute("aria-expanded", "false");
  });
}

// Scroll reveal
function revealOnScroll() {
  const els = qsa("[data-reveal]");
  if (els.length === 0) return;

  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
        }
      }
    },
    { threshold: 0.1, rootMargin: "0px 0px -40px 0px" }
  );

  for (const el of els) io.observe(el);
}

// Header elevation
function setHeaderElevation() {
  const hdr = qs(".header");
  if (!hdr) return;
  const onScroll = () => {
    hdr.style.boxShadow = window.scrollY > 10 ? "0 20px 80px rgba(0,0,0,0.08)" : "none";
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
}

// Counter animation
function animateCounters() {
  const stats = qsa(".stat");
  if (stats.length === 0) return;

  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          const stat = entry.target;
          const target = parseInt(stat.dataset.count) || 0;
          const numEl = stat.querySelector(".num");
          if (!numEl) continue;

          let current = 0;
          const step = Math.max(1, Math.floor(target / 40));
          const duration = 1500;
          const startTime = performance.now();

          function update(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            current = Math.floor(eased * target);
            numEl.textContent = current;
            if (progress < 1) requestAnimationFrame(update);
          }
          requestAnimationFrame(update);
          io.unobserve(stat);
        }
      }
    },
    { threshold: 0.5 }
  );

  for (const stat of stats) io.observe(stat);
}

// 3D Tilt
function initHeroTilt() {
  const card = qs("[data-tilt]");
  if (!card || prefersReducedMotion) return;

  let targetX = 0, targetY = 0, curX = 0, curY = 0;

  const onMove = (e) => {
    const r = card.getBoundingClientRect();
    const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
    const ny = ((e.clientY - r.top) / r.height) * 2 - 1;
    targetX = nx;
    targetY = ny;
  };

  const onLeave = () => { targetX = 0; targetY = 0; };

  card.addEventListener("pointermove", onMove, { passive: true });
  card.addEventListener("pointerleave", onLeave, { passive: true });

  const tick = () => {
    curX += (targetX - curX) * 0.06;
    curY += (targetY - curY) * 0.06;
    const rx = (-curY * 8).toFixed(3);
    const ry = (curX * 10).toFixed(3);
    card.style.transform = `perspective(1200px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`;
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

// Floating particles
function spawnParticles() {
  const container = qs(".hero-particles");
  if (!container || prefersReducedMotion) return;

  for (let i = 0; i < 15; i++) {
    const dot = document.createElement("div");
    dot.style.cssText = `
      position: absolute;
      width: ${4 + Math.random() * 6}px;
      height: ${4 + Math.random() * 6}px;
      border-radius: 50%;
      background: ${["rgba(0,230,118,0.15)", "rgba(0,176,255,0.12)", "rgba(124,77,255,0.1)"][Math.floor(Math.random() * 3)]};
      left: ${Math.random() * 100}%;
      top: ${Math.random() * 100}%;
      pointer-events: none;
      animation: float-particle ${6 + Math.random() * 8}s ease-in-out ${Math.random() * 4}s infinite;
    `;
    container.appendChild(dot);
  }
}

// Init
setCursorGlow();
setMobileNav();
setHeaderElevation();
revealOnScroll();
animateCounters();
initHeroTilt();
spawnParticles();
