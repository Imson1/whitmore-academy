// Whitmore Academy — homepage interactions
// 1) UI: mobile menu, testimonial arrows, contact form
// 2) Hover details: rolling pill labels, grade arrows, event photo preview
// 3) Motion (GSAP + ScrollTrigger + Lenis): smooth scroll, parallax, sticky stack, reveals

/* ------------------------------------------------------------------ */
/* 1) UI                                                               */
/* ------------------------------------------------------------------ */

// Mobile menu
const toggle = document.querySelector(".nav__toggle");
const links = document.getElementById("nav-links");
if (toggle && links) {
  toggle.addEventListener("click", () => {
    const open = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!open));
    links.classList.toggle("is-open", !open);
  });
  links.addEventListener("click", (e) => {
    if (e.target.closest("a")) {
      toggle.setAttribute("aria-expanded", "false");
      links.classList.remove("is-open");
    }
  });
}

// Testimonial carousel (arrows in the boarding section)
const quotes = [
  { text: "My dorm parents felt like family. I found my voice here.", name: "Maya R. · Class of 2024" },
  { text: "I build robots after class, then play soccer with friends from all over the world.", name: "Daniel K. · 8th grade boarder" },
  { text: "We worried 12 was too young to board. The weekly updates put us at ease.", name: "The Okafor Family · Parents" },
];
const quoteEl = document.querySelector(".quote");
if (quoteEl) {
  const textEl = quoteEl.querySelector(".quote__text");
  const nameEl = quoteEl.querySelector(".quote__name");
  let i = 0;
  quoteEl.querySelectorAll("[data-dir]").forEach((btn) =>
    btn.addEventListener("click", () => {
      i = (i + Number(btn.dataset.dir) + quotes.length) % quotes.length;
      quoteEl.classList.add("is-fading");
      setTimeout(() => {
        textEl.textContent = quotes[i].text;
        nameEl.textContent = quotes[i].name;
        quoteEl.classList.remove("is-fading");
      }, 250);
    })
  );
}

// Contact form — client-side validation only (no backend connected yet)
const form = document.getElementById("contact-form");
if (form) {
  const status = form.querySelector(".form__status");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    let ok = true;
    form.querySelectorAll("[required]").forEach((field) => {
      const valid = field.value.trim() !== "" && field.checkValidity();
      field.classList.toggle("is-invalid", !valid);
      if (!valid) ok = false;
    });
    if (!ok) {
      status.textContent = "Please fill in your name, a valid email and what you’re interested in.";
      return;
    }
    status.textContent = "Thank you! Our admissions team will be in touch within two school days.";
    form.reset();
  });
  form.addEventListener("input", (e) => e.target.classList.remove("is-invalid"));
}

/* ------------------------------------------------------------------ */
/* 2) Hover details (pure CSS transitions, so they work without GSAP)  */
/* ------------------------------------------------------------------ */

// Pill labels: duplicate the text so it can roll up on hover
document.querySelectorAll(".pill").forEach((pill) => {
  const node = [...pill.childNodes].find((n) => n.nodeType === 3 && n.textContent.trim());
  if (!node) return;
  const label = node.textContent.trim();
  const wrap = document.createElement("span");
  wrap.className = "pill__label";
  wrap.innerHTML = `<span>${label}</span><span aria-hidden="true">${label}</span>`;
  pill.replaceChild(wrap, node);
});

// Grade strips: arrow that appears on hover
document.querySelectorAll(".grade").forEach((g) => {
  g.classList.add("zoomable");
  const go = document.createElement("span");
  go.className = "circle circle--light grade__go";
  go.setAttribute("aria-hidden", "true");
  go.textContent = "↗";
  g.appendChild(go);
});
document.querySelectorAll(".split__image").forEach((el) => el.classList.add("zoomable"));

/* ------------------------------------------------------------------ */
/* 3) Motion                                                           */
/* ------------------------------------------------------------------ */

(function motion() {
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;

  // No motion for reduced-motion users, or if the libraries failed to load:
  // the page simply shows everything at rest.
  if (reduce || !window.gsap || !window.ScrollTrigger) {
    root.classList.remove("motion", "is-loading");
    return;
  }
  gsap.registerPlugin(ScrollTrigger);
  const EASE = "expo.out";

  /* --- Smooth scroll ----------------------------------------------- */
  let lenis = null;
  if (window.Lenis) {
    lenis = new Lenis({ lerp: 0.09 });
    window.lenis = lenis; // handy for scripted scrolling while testing
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  document.querySelectorAll('a[href^="#"]').forEach((a) =>
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href");
      const target = id === "#" ? 0 : document.querySelector(id);
      if (target === null) return;
      e.preventDefault();
      if (lenis) lenis.scrollTo(target, { duration: 1.6 });
      else if (target === 0) scrollTo({ top: 0, behavior: "smooth" });
      else target.scrollIntoView({ behavior: "smooth" });
    })
  );

  /* --- Helpers ------------------------------------------------------ */
  // Wrap each <br>-separated line in a mask so it can rise into view
  function splitLines(el) {
    if (!el) return [];
    if (!el.dataset.split) {
      el.innerHTML = el.innerHTML
        .split(/<br\s*\/?>/i)
        .map((part) => `<span class="line"><span>${part.trim()}</span></span>`)
        .join("");
      el.dataset.split = "lines";
    }
    return el.querySelectorAll(".line > span");
  }
  function splitWords(el) {
    el.innerHTML = el.textContent.trim().split(/\s+/).map((w) => `<span class="word">${w}</span>`).join(" ");
    return el.querySelectorAll(".word");
  }
  const onEnter = (trigger, start = "top 82%") => ({ trigger, start, once: true });

  /* --- Progress line ------------------------------------------------ */
  const bar = document.createElement("div");
  bar.className = "progress";
  bar.setAttribute("aria-hidden", "true");
  document.body.appendChild(bar);
  gsap.to(bar, { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: 0.3 } });

  /* --- Hero: intro on load, parallax on scroll ---------------------- */
  const hero = document.querySelector(".hero");
  const intro = gsap.timeline({ paused: true, defaults: { ease: EASE, duration: 1.4 } });
  intro
    .fromTo(hero, { "--zoom": 1.18 }, { "--zoom": 1, duration: 2.4 }, 0)
    .from(".nav__left > *, .nav__links li, .nav > .pill, .nav__toggle", { y: -16, opacity: 0, stagger: 0.05, duration: 1 }, 0.2)
    .from(splitLines(hero.querySelector("h1")), { yPercent: 145, stagger: 0.12 }, 0.35)
    .from(".hero__aside > *", { y: 24, opacity: 0, stagger: 0.1, duration: 1.1 }, 0.8);
  root.classList.remove("motion"); // start states are now held by GSAP

  /* --- Loader: counts real loading, then lifts away and starts the hero intro --- */
  (function runLoader() {
    const loader = document.querySelector(".loader");
    if (!loader || !root.classList.contains("is-loading")) {
      intro.play();
      return;
    }
    if (lenis) lenis.stop();
    const count = loader.querySelector(".loader__count");
    const line = loader.querySelector(".loader__bar");
    const state = { p: 0 };
    const render = () => {
      count.textContent = String(Math.round(state.p)).padStart(3, "0");
      line.style.transform = `scaleX(${state.p / 100})`;
    };

    // What we wait for: web fonts + the photos visible first
    const jobs = [
      document.fonts ? document.fonts.ready : Promise.resolve(),
      ...["assets/hero.jpg", "assets/vision.jpg", "assets/grade-6.jpg"].map(
        (src) => new Promise((done) => { const im = new Image(); im.onload = im.onerror = done; im.src = src; })
      ),
    ];
    let finished = 0;
    let exiting = false;
    const minTime = new Promise((r) => setTimeout(r, 1400)); // never just a flash
    const maxTime = new Promise((r) => setTimeout(r, 6000)); // never stuck on a slow network

    const advance = (to, duration) =>
      gsap.to(state, { p: to, duration, ease: "power2.out", overwrite: true, onUpdate: render });
    jobs.forEach((job) =>
      job.then(() => {
        finished++;
        if (!exiting) advance((finished / jobs.length) * 92, 0.9); // late arrivals must not cancel the exit
      })
    );

    Promise.race([Promise.all([Promise.all(jobs), minTime]), maxTime]).then(() => {
      if (exiting) return;
      exiting = true;
      advance(100, 0.6).then(() => {
        gsap
          .timeline({ defaults: { ease: "expo.inOut" } })
          .to(count, { yPercent: -150, duration: 0.7, ease: "power3.in" })
          .to([".loader__brand", ".loader__tag", ".loader__bar"], { opacity: 0, duration: 0.4, ease: "power1.out" }, "<")
          .to(loader, { yPercent: -100, duration: 1.1 }, "-=0.1")
          .add(() => intro.play(), "-=0.55") // hero intro starts as the panel uncovers it
          .add(() => {
            loader.remove();
            root.classList.remove("is-loading");
            if (lenis) lenis.start();
            ScrollTrigger.refresh();
          });
      });
    });
  })();

  gsap.to(hero, {
    "--py": "22%",
    ease: "none",
    scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true },
  });
  gsap.to(".hero__bottom", {
    yPercent: -35,
    opacity: 0,
    ease: "none",
    scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true },
  });

  /* --- Picture parallax on every other photo section ---------------- */
  // Not on .contact: its frosted-glass inputs would have to re-blur a moving photo every
  // frame, which makes the blur trail behind while scrolling.
  gsap.utils.toArray(".photo:not(.hero):not(.contact)").forEach((el) => {
    gsap.fromTo(
      el,
      { "--py": "-8%" },
      { "--py": "8%", ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } }
    );
  });

  /* --- Values strip ------------------------------------------------- */
  gsap.from(".values span", { yPercent: 60, opacity: 0, stagger: 0.12, duration: 1.2, ease: EASE, scrollTrigger: onEnter(".values", "top 90%") });
  gsap.from(".values i", { scaleY: 0, duration: 1, ease: EASE, scrollTrigger: onEnter(".values", "top 90%") });

  /* --- Band headings fill in word by word while scrolling ----------- */
  document.querySelectorAll(".band").forEach((band) => {
    gsap.fromTo(
      splitWords(band),
      { opacity: 0.15 },
      { opacity: 1, stagger: 0.15, ease: "none", scrollTrigger: { trigger: band, start: "top 92%", end: "top 55%", scrub: true } }
    );
  });

  /* --- Split panels: text rises, photo opens from the bottom -------- */
  document.querySelectorAll(".split").forEach((split) => {
    const tl = gsap.timeline({ defaults: { ease: EASE }, scrollTrigger: onEnter(split, "top 75%") });
    tl.from(split.querySelectorAll(".split__text > *"), { y: 28, opacity: 0, stagger: 0.12, duration: 1.2 })
      .from(split.querySelector(".split__image"), { clipPath: "inset(100% 0% 0% 0%)", duration: 1.6, ease: "expo.inOut" }, 0)
      .from(splitLines(split.querySelector(".split__image .display")), { yPercent: 145, stagger: 0.1, duration: 1.2 }, 0.9);
  });

  /* --- Grade strips: sticky stack + reveal --------------------------- */
  // The strips are position: sticky, and a pinned strip reports the wrong position
  // if triggers are recalculated mid-scroll. So every trigger here is measured from
  // the (non-sticky) .grades container plus each strip's slot in the stack.
  const gradesWrap = document.querySelector(".grades");
  const grades = gsap.utils.toArray(".grade");
  const slot = (i) => i * (grades[0].offsetHeight + parseFloat(getComputedStyle(gradesWrap).rowGap || 0));
  grades.forEach((g, i) => {
    const tl = gsap.timeline({
      defaults: { ease: EASE },
      // No invalidateOnRefresh here: it would re-record the hidden start state as the end state.
      // (Function-based start values are recalculated on every refresh anyway.)
      scrollTrigger: { trigger: gradesWrap, start: () => `top+=${slot(i)} 65%`, once: true },
    });
    tl.from(splitLines(g.querySelector(".display--grade")), { yPercent: 145, duration: 1.3 })
      .from(g.querySelector(".chip"), { y: -12, opacity: 0, duration: 0.9 }, 0.1)
      .from(g.querySelector(".grade__bottom p"), { y: 20, opacity: 0, duration: 1 }, 0.2);

    if (grades[i + 1]) {
      // The covered strip shrinks and fades toward black as the next one slides over it.
      // Explicit start values: GSAP can't interpolate from `filter: none` and would
      // otherwise start fully dark and brighten (the reversed effect).
      gsap.fromTo(
        g,
        { scale: 1, filter: "brightness(1)" },
        {
          scale: 0.93,
          filter: "brightness(0.15)",
          ease: "none",
          // From the moment the next strip enters at the bottom until it fully covers this one
          scrollTrigger: {
            trigger: gradesWrap,
            start: () => `top+=${slot(i + 1)} bottom`,
            end: () => `top+=${slot(i + 1)} top`,
            scrub: true,
            invalidateOnRefresh: true,
          },
        }
      );
    }
  });

  /* --- Also at Whitmore --------------------------------------------- */
  gsap.from(".also h2", { x: -24, opacity: 0, duration: 1.1, ease: EASE, scrollTrigger: onEnter(".also", "top 90%") });
  gsap.from(".tags li", { y: 16, opacity: 0, stagger: 0.07, duration: 0.9, ease: EASE, scrollTrigger: onEnter(".also", "top 90%") });

  /* --- Boarding ------------------------------------------------------ */
  const boarding = document.querySelector(".boarding");
  gsap
    .timeline({ defaults: { ease: EASE }, scrollTrigger: onEnter(boarding, "top 60%") })
    .from(boarding.querySelector(".badge"), { y: 16, opacity: 0, duration: 0.9 })
    .from(splitLines(boarding.querySelector(".display")), { yPercent: 145, stagger: 0.12, duration: 1.3 }, 0.1)
    .from(boarding.querySelector(".boarding__left .pill"), { y: 20, opacity: 0, duration: 1 }, 0.5)
    // Reveal the quote as one block: its text and name have their own CSS fade
    // (used when switching quotes), which must not be driven by GSAP as well.
    .from(boarding.querySelector(".quote"), { y: 32, opacity: 0, duration: 1.2 }, 0.3);

  /* --- Key numbers count up ------------------------------------------ */
  document.querySelectorAll(".stat strong").forEach((el) => {
    const end = Number(el.textContent);
    if (!Number.isFinite(end)) return; // e.g. "6:1"
    const from = end > 1000 ? end - 90 : 0; // years count from close by
    const counter = { v: from };
    el.textContent = from;
    gsap.to(counter, {
      v: end,
      duration: 2.2,
      ease: "power3.out",
      scrollTrigger: onEnter(el, "top 88%"),
      onUpdate: () => (el.textContent = Math.round(counter.v)),
    });
  });
  gsap.from(".stat", { y: 24, opacity: 0, stagger: 0.1, duration: 1.1, ease: EASE, scrollTrigger: onEnter(".stats", "top 85%") });

  /* --- Events -------------------------------------------------------- */
  gsap.from(".event", { y: 32, opacity: 0, stagger: 0.1, duration: 1.1, ease: EASE, scrollTrigger: onEnter(".events", "top 80%") });

  /* --- Contact ------------------------------------------------------- */
  const contact = document.querySelector(".contact");
  gsap
    .timeline({ defaults: { ease: EASE }, scrollTrigger: onEnter(contact, "top 60%") })
    .from(contact.querySelector(".contact__left .label"), { y: 16, opacity: 0, duration: 0.9 })
    .from(splitLines(contact.querySelector(".display")), { yPercent: 145, stagger: 0.12, duration: 1.3 }, 0.1)
    // Rows slide up with transform only. Fading a wrapper (opacity < 1) switches off the
    // backdrop blur of the inputs inside it until the fade ends, so the blur "popped in" late.
    // Instead each input fades itself, which keeps its blur active the whole time.
    .from(contact.querySelectorAll(".form > *"), { y: 20, stagger: 0.06, duration: 1 }, 0.2)
    .from(
      contact.querySelectorAll(".form input, .form select, .form textarea, .form__submit"),
      { opacity: 0, stagger: 0.05, duration: 0.8, ease: "power2.out", clearProps: "opacity" },
      0.25
    );

  /* --- Closing banner ------------------------------------------------ */
  const cta = document.querySelector(".cta");
  gsap
    .timeline({ defaults: { ease: EASE }, scrollTrigger: onEnter(cta, "top 60%") })
    .from(splitLines(cta.querySelector(".display")), { yPercent: 145, stagger: 0.14, duration: 1.4 })
    .from(cta.querySelectorAll(".cta__aside > *"), { y: 24, opacity: 0, stagger: 0.1, duration: 1.1 }, 0.4);

  /* --- Footer -------------------------------------------------------- */
  gsap.from(".footer__top > *", { y: 24, opacity: 0, stagger: 0.08, duration: 1.1, ease: EASE, scrollTrigger: onEnter(".footer", "top 90%") });

  /* --- Desktop-only pointer effects ---------------------------------- */
  if (finePointer) {
    // Magnetic buttons: pills and round arrows lean toward the cursor
    document.querySelectorAll(".pill, .quote__nav .circle").forEach((el) => {
      const xTo = gsap.quickTo(el, "x", { duration: 0.5, ease: "power3" });
      const yTo = gsap.quickTo(el, "y", { duration: 0.5, ease: "power3" });
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        xTo((e.clientX - r.left - r.width / 2) * 0.25);
        yTo((e.clientY - r.top - r.height / 2) * 0.35);
      });
      el.addEventListener("pointerleave", () => { xTo(0); yTo(0); });
    });

    // Event rows: photo preview follows the cursor
    const preview = document.createElement("div");
    preview.className = "event-preview";
    preview.setAttribute("aria-hidden", "true");
    preview.innerHTML = '<img alt="">';
    document.body.appendChild(preview);
    const img = preview.querySelector("img");
    const px = gsap.quickTo(preview, "x", { duration: 0.6, ease: "power3" });
    const py = gsap.quickTo(preview, "y", { duration: 0.6, ease: "power3" });
    const w = () => preview.offsetWidth, h = () => preview.offsetHeight;
    document.querySelectorAll(".event[data-img]").forEach((row) => {
      new Image().src = row.dataset.img; // preload
      row.addEventListener("pointerenter", (e) => {
        img.src = row.dataset.img;
        gsap.set(preview, { x: e.clientX - w() / 2, y: e.clientY - h() / 2 });
        gsap.to(preview, { opacity: 1, scale: 1, rotate: -3, duration: 0.5, ease: "power3.out", overwrite: "auto" });
      });
      row.addEventListener("pointermove", (e) => { px(e.clientX - w() / 2); py(e.clientY - h() / 2); });
      row.addEventListener("pointerleave", () =>
        gsap.to(preview, { opacity: 0, scale: 0.85, rotate: 0, duration: 0.4, ease: "power3.out", overwrite: "auto" })
      );
    });
    gsap.set(preview, { scale: 0.85 });
  }

  // Recalculate trigger positions once web fonts have settled the layout
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());
  addEventListener("load", () => ScrollTrigger.refresh());
})();
