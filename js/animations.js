/* Kavinda Kalum — GSAP animations
   Needs gsap, ScrollTrigger and SplitText (loaded from the CDN in index.html).
   If GSAP fails to load, main.js falls back to the plain CSS reveal. */
(function () {
  "use strict";
  if (!window.gsap || !window.ScrollTrigger) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion) return; // main.js already shows everything without motion

  gsap.registerPlugin(ScrollTrigger);
  if (window.SplitText) gsap.registerPlugin(SplitText);
  const root = document.documentElement;
  root.classList.add("gsap", "gsap-loading"); // "gsap" turns off the CSS reveal transition; "gsap-loading" hides the hero until the intro starts

  gsap.defaults({ ease: "power3.out", duration: 0.9 });

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => [...(root || document).querySelectorAll(sel)];

  /* ---------- Hero intro (runs once, on load) ---------- */
  function heroIntro() {
    // The two hero blocks are hidden by .reveal; show the containers and animate their children instead
    gsap.set([".intro", ".highlights"], { opacity: 1, y: 0 });

    let split = null;
    const name = $(".intro__name");
    if (window.SplitText && name) {
      split = SplitText.create(name, { type: "lines,chars", mask: "lines" });
    }

    const tl = gsap.timeline({
      defaults: { ease: "power3.out" },
      onComplete() {
        if (split) split.revert(); // put the heading back to plain text
        heroParallax();
      },
    });
    // the from() tweens below set their start state straight away, so the hero can be un-hidden safely
    requestAnimationFrame(() => root.classList.remove("gsap-loading"));

    tl.from(".hero__glow", { opacity: 0, scale: 0.6, duration: 1.6, ease: "power2.out", clearProps: "transform,opacity" }, 0)
      .from(".hero__backdrop", { opacity: 0, y: 60, duration: 1.4, clearProps: "transform,opacity" }, 0.1)
      .from(".hero__photo", { opacity: 0, y: 80, duration: 1.3, clearProps: "transform,opacity" }, 0.25)
      .from(".nav", { opacity: 0, y: -20, duration: 0.8, clearProps: "transform,opacity" }, 0.3)
      .from(".intro__hello", { opacity: 0, y: 20, duration: 0.7 }, 0.5);

    if (split) {
      tl.from(split.chars, { yPercent: 110, duration: 0.9, stagger: 0.035, ease: "power4.out" }, 0.6);
    } else {
      tl.from(name, { opacity: 0, y: 40 }, 0.6);
    }

    tl.from([".intro__role", ".intro__bio", ".intro__loc"], { opacity: 0, y: 24, stagger: 0.1, duration: 0.7 }, 1.0)
      .from(".intro__ctas .btn", { opacity: 0, y: 20, stagger: 0.12, duration: 0.6, clearProps: "transform,opacity" }, 1.25)
      .from(".tagline", { opacity: 0, x: 30, duration: 0.8 }, 1.0)
      .from(".stat", { opacity: 0, y: 30, stagger: 0.12, duration: 0.7 }, 1.15)
      .add(countUpStats, 1.15)
      .from(".open-to > *", { opacity: 0, y: 16, stagger: 0.07, duration: 0.5, clearProps: "transform,opacity" }, 1.4);
  }

  /* Count "5+" and "2" up from zero (values like "3rd" are left as they are) */
  function countUpStats() {
    $$(".stat dt").forEach((dt) => {
      const m = dt.textContent.trim().match(/^(\d+)(\+?)$/);
      if (!m) return;
      const end = parseInt(m[1], 10);
      const counter = { v: 0 };
      gsap.to(counter, {
        v: end,
        duration: 1.2,
        ease: "power2.out",
        onUpdate: () => { dt.textContent = Math.round(counter.v) + m[2]; },
      });
    });
  }

  /* ---------- Hero parallax on scroll (desktop only) ---------- */
  function heroParallax() {
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1101px)", () => {
      const scrub = { trigger: ".hero", start: "top top", end: "bottom top", scrub: true };
      // these two are centred with translateX(-50%) in the CSS, so keep that while moving them
      gsap.set([".hero__backdrop", ".hero__photo"], { xPercent: -50, x: 0 });
      gsap.to(".hero__backdrop", { yPercent: 35, opacity: 0.25, ease: "none", scrollTrigger: scrub });
      gsap.to(".hero__photo", { y: 90, ease: "none", scrollTrigger: { ...scrub } });
      gsap.to(".hero__glow", { opacity: 0.4, scale: 0.8, ease: "none", scrollTrigger: { ...scrub } });
    });
  }

  /* ---------- Scroll reveals ---------- */
  function scrollReveals() {
    // Project cards: come up in a stagger, then wipe the thumbnail open
    ScrollTrigger.batch(".card", {
      start: "top 85%",
      once: true,
      onEnter: (cards) => {
        gsap.to(cards, { opacity: 1, y: 0, stagger: 0.15, duration: 0.9 });
        gsap.fromTo(
          cards.map((c) => $(".card__thumb", c)),
          { clipPath: "inset(100% 0% 0% 0%)" },
          { clipPath: "inset(0% 0% 0% 0%)", duration: 1.1, ease: "power4.inOut", stagger: 0.15, clearProps: "clipPath" }
        );
        gsap.from(cards.flatMap((c) => $$(".tags li", c)), { opacity: 0, y: 10, stagger: 0.04, delay: 0.5, duration: 0.5 });
      },
    });

    // Every other .reveal block
    const blocks = $$(".reveal").filter((el) => !el.matches(".intro, .highlights, .card"));
    gsap.set(blocks, { y: 40 });
    ScrollTrigger.batch(blocks, {
      start: "top 88%",
      once: true,
      onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, stagger: 0.12, duration: 1 }),
    });

    // Section-head underline draws across
    $$(".section-head__rule").forEach((rule) => {
      gsap.from(rule, {
        scaleX: 0, transformOrigin: "left center", duration: 1.2, ease: "power2.inOut",
        scrollTrigger: { trigger: rule, start: "top 88%", once: true },
      });
    });

    // Education items and skill tags
    staggerIn(".about__edu .item", { x: -24 });
    staggerIn(".about__edu .tags li", { y: 14, scale: 0.9, stagger: 0.04, duration: 0.5 });

    // "How I work" steps slide in one after another
    staggerIn(".steps .step", { x: -40, stagger: 0.12 });

    // Quote block
    const quote = $(".about__quote");
    if (quote) {
      const tl = gsap.timeline({ scrollTrigger: { trigger: quote, start: "top 80%", once: true } });
      tl.from(".quote__mark", { opacity: 0, scale: 0.4, rotate: -20, duration: 0.9, ease: "back.out(2)" })
        .from(".about__quote blockquote", { opacity: 0, y: 30, duration: 0.9 }, "-=0.5")
        .from(".quote__sign", { opacity: 0, x: -20, duration: 0.7 }, "-=0.5")
        .from(".quote__cta", { opacity: 0, y: 20, duration: 0.7 }, "-=0.4");
    }

    // Contact list
    staggerIn(".contact__list li", { x: 30, stagger: 0.1 });

    // Code card: lines appear one by one like they're being typed
    const code = $("#codeBody code");
    if (code) {
      const lines = code.innerHTML.split("\n");
      code.innerHTML = lines.map((l) => `<span class="code-line">${l || " "}</span>`).join("\n");
      gsap.from($$(".code-line", code), {
        opacity: 0, x: -10, stagger: 0.08, duration: 0.4, ease: "power1.out",
        scrollTrigger: { trigger: code, start: "top 85%", once: true },
      });
    }
  }

  function staggerIn(selector, vars) {
    const els = $$(selector);
    if (!els.length) return;
    gsap.from(els, {
      opacity: 0,
      stagger: 0.08,
      duration: 0.7,
      clearProps: "transform,opacity",
      ...vars,
      scrollTrigger: { trigger: els[0], start: "top 88%", once: true },
    });
  }

  /* ---------- Start ---------- */
  setTimeout(() => root.classList.remove("gsap-loading"), 3000); // safety net: never leave the hero hidden
  scrollReveals();
  // Wait for the web fonts so SplitText measures the real letter widths
  const fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  Promise.race([fontsReady, new Promise((r) => setTimeout(r, 1500))]).then(() => {
    heroIntro();
    ScrollTrigger.refresh();
  });
  window.addEventListener("load", () => ScrollTrigger.refresh());
})();
