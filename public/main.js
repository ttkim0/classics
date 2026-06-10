/* ====== Call of Diogenes — landing site ====== */
/* Where the "Play" buttons go. Point this at your game build / dev server. */
const GAME_URL = "/play.html";

const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const prefersReduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

document.addEventListener("DOMContentLoaded", () => {
  $("#year").textContent = new Date().getFullYear();
  wirePlayButtons();
  runLoader();
});

/* ---------- Play buttons ---------- */
function wirePlayButtons() {
  $$("[data-play]").forEach(el => {
    el.addEventListener("click", e => {
      e.preventDefault();
      window.location.href = GAME_URL;
    });
  });
}

/* ---------- Loader ---------- */
function runLoader() {
  const fill = $("#loaderFill");
  const pct  = $("#loaderPercent");
  let p = 0;
  const tick = setInterval(() => {
    p = Math.min(100, p + Math.random() * 18 + 6);
    if (fill) fill.style.transform = `scaleX(${p / 100})`;
    if (pct)  pct.textContent = Math.round(p);
    if (p >= 100) {
      clearInterval(tick);
      setTimeout(revealIntro, 350);
    }
  }, 160);
}

function revealIntro() {
  const loader = $("#loader");
  loader.style.transition = "opacity .6s ease";
  loader.style.opacity = "0";
  setTimeout(() => loader.remove(), 650);

  const intro = $("#introVideo");
  intro.play().catch(() => {});

  playBrandingIntro();
}

/* Decorative entrance for the title. Guarded so a stalled ticker (e.g. a
   backgrounded tab, where requestAnimationFrame is throttled) never leaves
   the Enter button or tagline permanently invisible. */
let brandingPlayed = false;
function playBrandingIntro() {
  if (brandingPlayed) return;
  if (!window.gsap || prefersReduced) return;
  // If the tab is hidden, rAF is frozen — defer until it's visible so the
  // animation doesn't stick halfway. Content stays visible via default CSS.
  if (document.hidden) {
    document.addEventListener("visibilitychange", function once() {
      if (!document.hidden) {
        document.removeEventListener("visibilitychange", once);
        playBrandingIntro();
      }
    });
    return;
  }
  brandingPlayed = true;
  gsap.from("#branding .branding__title span", {
    yPercent: 110, duration: 1, ease: "power3.out", stagger: 0.08
  });
  gsap.from("#branding .branding__tagline", {
    opacity: 0, y: 20, duration: 1, delay: 0.5, ease: "power2.out"
  });
  gsap.from("#introCtas", { opacity: 0, y: 20, duration: 0.8, delay: 0.9 });
}

/* ---------- Enter the site ---------- */
$("#enterBtn")?.addEventListener("click", () => enterSite(true));
$("#enterMuted")?.addEventListener("click", () => enterSite(false));

let entered = false;
let revealed = false;
function enterSite(withSound) {
  if (entered) return;
  entered = true;

  const intro      = $("#intro");
  const introVideo = $("#introVideo");
  const skip       = $("#introSkip");

  // Play the trailer ONCE, from the top, with sound — and keep it playing.
  introVideo.loop = false;
  if (withSound) {
    introVideo.muted = false;
    introVideo.volume = 1;
  }
  introVideo.currentTime = 0;
  introVideo.play().catch(() => {
    // If a browser still blocks audio, fall back to muted playback so the visual runs.
    introVideo.muted = true;
    introVideo.play().catch(() => {});
  });

  // Clear the branding/buttons so the trailer takes the screen; offer a Skip.
  const ctas = $("#introCtas");
  const branding = $("#branding");
  if (window.gsap) {
    gsap.to([branding, ctas], { opacity: 0, y: -20, duration: 0.6, ease: "power2.in" });
  } else {
    branding.style.opacity = ctas.style.opacity = "0";
  }
  setTimeout(() => skip.classList.add("is-shown"), 700);

  // Reveal the scrolling site when the trailer finishes, or when the user skips.
  // (No early pause — the audio is never cut off mid-play.)
  const reveal = () => revealSite(intro, introVideo);
  introVideo.addEventListener("ended", reveal, { once: true });
  skip.addEventListener("click", reveal, { once: true });

  // Safety net: if the video can't report duration, reveal after its length + buffer.
  const dur = isFinite(introVideo.duration) && introVideo.duration ? introVideo.duration : 16;
  setTimeout(reveal, (dur + 1.5) * 1000);
}

function revealSite(intro, introVideo) {
  if (revealed) return;
  revealed = true;

  const heroVideo = $("#heroBgVideo");
  const filmVideo = $("#filmVideo");
  heroVideo.play().catch(() => {});
  filmVideo.play().catch(() => {});

  $("#introSkip")?.classList.remove("is-shown");
  intro.style.transition = "opacity 1s ease, visibility 1s";
  intro.style.opacity = "0";
  intro.style.visibility = "hidden";
  intro.style.pointerEvents = "none";
  // Now that it's hidden, stop the trailer audio so it doesn't double with the muted hero bg.
  setTimeout(() => { introVideo.pause(); }, 1000);

  document.body.classList.remove("is-locked");
  initExperience();
}

/* ---------- The scrolling experience ---------- */
let lenis;
function initExperience() {
  $("#nav").classList.remove("nav--hidden");

  if (prefersReduced || !window.Lenis || !window.gsap) {
    $("#heroText")?.style.setProperty("opacity", "1");
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  // Smooth scroll
  lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 1, smoothWheel: true });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);

  // scroll thumb
  const thumb = $("#scrollThumb");
  let scrolling;
  lenis.on("scroll", ({ progress }) => {
    document.documentElement.classList.add("lenis-scrolling");
    const max = innerHeight - 48;
    thumb.style.transform = `translateY(${progress * max}px)`;
    clearTimeout(scrolling);
    scrolling = setTimeout(() => document.documentElement.classList.remove("lenis-scrolling"), 500);
  });

  buildScrollAnimations();
  ScrollTrigger.refresh();
}

function buildScrollAnimations() {
  // HERO: fade the scroll hint in over the pinned video
  gsap.to("#heroText", {
    opacity: 1,
    scrollTrigger: { trigger: ".hero__anims", start: "top top", end: "40% top", scrub: true }
  });

  // Chapter hero images: parallax + reveal
  $$(".chapter__hero-media").forEach(media => {
    const img = media.querySelector("img");
    gsap.fromTo(img, { scale: 1.18 }, {
      scale: 1,
      scrollTrigger: { trigger: media, start: "top bottom", end: "bottom top", scrub: true }
    });
    gsap.to(img, {
      yPercent: 12,
      ease: "none",
      scrollTrigger: { trigger: media, start: "top bottom", end: "bottom top", scrub: true }
    });
    const title = media.querySelector(".chapter__hero-title span");
    if (title) {
      gsap.fromTo(title, { yPercent: 60, opacity: 0 }, {
        yPercent: -8, opacity: 1, ease: "power2.out",
        scrollTrigger: { trigger: media, start: "top 80%", end: "center center", scrub: true }
      });
    }
  });

  // Panel media parallax + fade-up
  $$(".panel").forEach(panel => {
    gsap.from(panel.querySelector(".panel__text"), {
      y: 50, opacity: 0, duration: 1, ease: "power2.out",
      scrollTrigger: { trigger: panel, start: "top 82%" }
    });
    const pimg = panel.querySelector(".panel__media img");
    gsap.fromTo(pimg, { yPercent: -8 }, {
      yPercent: 8, ease: "none",
      scrollTrigger: { trigger: panel, start: "top bottom", end: "bottom top", scrub: true }
    });
  });

  // Full-bleed image parallax
  $$(".chapter__full").forEach(sec => {
    gsap.fromTo(sec.querySelector("img"), { scale: 1.15 }, {
      scale: 1, ease: "none",
      scrollTrigger: { trigger: sec, start: "top bottom", end: "bottom top", scrub: true }
    });
    gsap.from(sec.querySelector(".chapter__full__text"), {
      y: 50, opacity: 0, duration: 1,
      scrollTrigger: { trigger: sec, start: "top 75%" }
    });
  });

  // Worlds head reveal
  gsap.from(".worlds__head > *", {
    y: 40, opacity: 0, duration: 0.9, stagger: 0.12, ease: "power2.out",
    scrollTrigger: { trigger: ".worlds", start: "top 70%" }
  });

  // FILM: scale the frame up as it pins (like Capitolium's block-video)
  gsap.fromTo("#filmFrame", { scale: 0.62, borderRadius: "2px" }, {
    scale: 1, ease: "none",
    scrollTrigger: { trigger: ".film__anims", start: "top top", end: "60% top", scrub: true }
  });

  // CTA reveal
  gsap.from(".cta__inner > *", {
    y: 50, opacity: 0, duration: 0.9, stagger: 0.1, ease: "power2.out",
    scrollTrigger: { trigger: ".cta", start: "top 65%" }
  });
}

/* ---------- NAV ---------- */
const nav = $("#nav");
$("#navToggle")?.addEventListener("click", () => {
  const open = nav.classList.toggle("nav--open");
  $("#navToggle").setAttribute("aria-expanded", String(open));
  lenis && (open ? lenis.stop() : lenis.start());
});
$("#navOverlay")?.addEventListener("click", closeNav);
$$(".nav__list button").forEach(b => {
  b.addEventListener("click", () => {
    const t = b.dataset.target;
    closeNav();
    setTimeout(() => {
      const el = $(t);
      if (lenis) lenis.scrollTo(el, { offset: 0, duration: 1.4 });
      else el.scrollIntoView({ behavior: "smooth" });
    }, 200);
  });
});
function closeNav() {
  nav.classList.remove("nav--open");
  $("#navToggle").setAttribute("aria-expanded", "false");
  lenis && lenis.start();
}

/* ---------- WORLDS toggle ---------- */
$$(".worlds__btn").forEach(btn => {
  btn.addEventListener("click", () => {
    const world = btn.dataset.world;
    $$(".worlds__btn").forEach(b => b.classList.toggle("is-active", b === btn));
    $$(".worlds__panel").forEach(p => p.classList.toggle("is-active", p.dataset.world === world));
    if (window.ScrollTrigger) ScrollTrigger.refresh();
  });
});

/* ---------- FILM play -> modal ---------- */
const vmodal = $("#vmodal");
const vvideo = $("#vmodalVideo");
$("#filmPlay")?.addEventListener("click", () => {
  vmodal.classList.add("is-open");
  vmodal.setAttribute("aria-hidden", "false");
  vvideo.currentTime = 0;
  vvideo.muted = false;
  vvideo.play().catch(() => {});
  lenis && lenis.stop();
});
function closeModal() {
  vmodal.classList.remove("is-open");
  vmodal.setAttribute("aria-hidden", "true");
  vvideo.pause();
  lenis && lenis.start();
}
$("#vmodalClose")?.addEventListener("click", closeModal);
vmodal?.addEventListener("click", e => { if (e.target === vmodal) closeModal(); });
document.addEventListener("keydown", e => {
  if (e.key === "Escape") { closeModal(); closeNav(); }
});
