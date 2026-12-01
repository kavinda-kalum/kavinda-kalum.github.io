/* Kavinda Kalum — Portfolio interactions (no dependencies) */
(function () {
  "use strict";
  document.documentElement.classList.add("js");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Footer year ---------- */
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- Mobile nav ---------- */
  const toggle = document.getElementById("navToggle");
  const links = document.getElementById("navLinks");
  if (toggle && links) {
    toggle.addEventListener("click", () => {
      const open = links.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
    links.addEventListener("click", (e) => {
      if (e.target.closest("a")) {
        links.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* ---------- Active nav link on scroll ---------- */
  const navAnchors = [...document.querySelectorAll(".nav__links a")];
  const sections = ["about", "projects", "education", "skills", "contact"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);
  const setActive = () => {
    const y = window.scrollY + window.innerHeight * 0.35;
    let current = "about";
    sections.forEach((s) => {
      if (s.getBoundingClientRect().top + window.scrollY <= y) current = s.id;
    });
    if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 4) current = "contact";
    navAnchors.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === "#" + current));
  };
  window.addEventListener("scroll", setActive, { passive: true });
  setActive();

  /* ---------- Reveal on scroll ---------- */
  // When GSAP has loaded, js/animations.js handles the reveals instead
  const useGsap = !!(window.gsap && window.ScrollTrigger) && !reduceMotion;
  const reveals = document.querySelectorAll(".reveal");
  if (useGsap) {
    /* handled in animations.js */
  } else if ("IntersectionObserver" in window && !reduceMotion) {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
      }),
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-in"));
  }

  /* ---------- Project thumbnails: draw on 410×256 stage, scale to fit ---------- */
  const thumbs = document.querySelectorAll(".card__thumb");
  thumbs.forEach((thumb) => {
    const stage = document.createElement("div");
    stage.className = "stage";
    while (thumb.firstChild) stage.appendChild(thumb.firstChild);
    thumb.appendChild(stage);
  });
  const fitStages = () => thumbs.forEach((t) => {
    const s = t.querySelector(".stage");
    if (s) s.style.transform = `scale(${t.clientWidth / 410})`;
  });
  if ("ResizeObserver" in window) {
    const ro = new ResizeObserver(fitStages);
    thumbs.forEach((t) => ro.observe(t));
  } else {
    window.addEventListener("resize", fitStages);
  }
  fitStages();

  /* ---------- Particle sphere (project 02 thumbnail) ---------- */
  const canvas = document.getElementById("sphere");
  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext("2d");
    const SIZE = 220;
    const N = 300;
    const R = 97;
    let dpr = 1;

    // Fibonacci sphere distribution
    const pts = [];
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const th = golden * i;
      pts.push({ x: Math.cos(th) * r, y, z: Math.sin(th) * r, white: Math.random() < 0.45 });
    }

    const resize = () => {
      const scale = canvas.getBoundingClientRect().width / SIZE || 1;
      dpr = Math.min(window.devicePixelRatio || 1, 2) * scale;
      canvas.width = Math.round(SIZE * dpr);
      canvas.height = Math.round(SIZE * dpr);
    };
    resize();
    if ("ResizeObserver" in window) new ResizeObserver(resize).observe(canvas);

    let rotY = 0.6, rotX = -0.3, velY = 0.006, velX = 0;
    let scatter = 0, targetScatter = 0, zoom = 1, targetZoom = 1;
    const thumb = canvas.closest(".card__thumb");
    let pointer = null;

    thumb.addEventListener("pointermove", (e) => {
      const b = thumb.getBoundingClientRect();
      const nx = (e.clientX - b.left) / b.width - 0.5;
      const ny = (e.clientY - b.top) / b.height - 0.5;
      if (pointer) {
        velY += (nx - pointer.x) * 0.25;
        velX += (ny - pointer.y) * 0.25;
      }
      pointer = { x: nx, y: ny };
      targetZoom = 1.08;
    });
    thumb.addEventListener("pointerleave", () => { pointer = null; targetZoom = 1; targetScatter = 0; });
    thumb.addEventListener("pointerdown", () => { targetScatter = 0.35; });
    thumb.addEventListener("pointerup", () => { targetScatter = 0; });

    const fpsEl = document.getElementById("fps");
    let frames = 0, last = performance.now(), visible = true, running = false;
    const start = () => { if (!running) { running = true; requestAnimationFrame(draw); } };

    if ("IntersectionObserver" in window) {
      new IntersectionObserver((en) => { visible = en[0].isIntersecting; if (visible) start(); })
        .observe(canvas);
    }

    function draw(now) {
      if (!visible) { running = false; return; }
      velY += (0.006 - velY) * 0.03;
      velX += (0 - velX) * 0.05;
      rotY += reduceMotion ? 0 : velY;
      rotX = Math.max(-1.2, Math.min(1.2, rotX + velX));
      scatter += (targetScatter - scatter) * 0.08;
      zoom += (targetZoom - zoom) * 0.08;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, SIZE, SIZE);
      const cy = Math.cos(rotY), sy = Math.sin(rotY), cx = Math.cos(rotX), sx = Math.sin(rotX);
      const projected = pts.map((p, i) => {
        const s = 1 + scatter * (0.5 + ((i * 37) % 10) / 10);
        let x = p.x * s, y = p.y * s, z = p.z * s;
        const x1 = x * cy - z * sy, z1 = x * sy + z * cy;
        const y1 = y * cx - z1 * sx, z2 = y * sx + z1 * cx;
        return { x: x1, y: y1, z: z2, white: p.white };
      }).sort((a, b) => a.z - b.z);

      projected.forEach((p) => {
        const depth = (p.z + 1) / 2; // 0 back → 1 front
        const persp = 1 / (1.6 - p.z * 0.4);
        const px = SIZE / 2 + p.x * R * zoom * persp * 1.15;
        const py = SIZE / 2 + p.y * R * zoom * persp * 1.15;
        const r = 0.6 + depth * 1.4;
        ctx.globalAlpha = 0.2 + depth * 0.8;
        ctx.fillStyle = p.white ? "#ffffff" : "#e11d2a";
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;

      frames++;
      if (now - last > 1000) {
        if (fpsEl) fpsEl.textContent = Math.min(60, Math.round((frames * 1000) / (now - last))) + " FPS";
        frames = 0; last = now;
      }
      requestAnimationFrame(draw);
    }
    start();
  }
})();
