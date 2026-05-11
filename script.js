import * as THREE from "three";

const prefersReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
).matches;

/* --------------------------- Utilities --------------------------- */
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

function observeOnce(el, onEnter, opts = {}) {
  if (!("IntersectionObserver" in window)) {
    onEnter();
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          onEnter(entry);
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -40px 0px", ...opts },
  );
  io.observe(el);
  return io;
}

function observeVisibility(el, onEnter, onLeave, opts = {}) {
  if (!("IntersectionObserver" in window)) {
    onEnter();
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) onEnter(entry);
        else onLeave?.(entry);
      });
    },
    { threshold: 0, rootMargin: "120px", ...opts },
  );
  io.observe(el);
  return io;
}

/* --------------------- 1. Mobile nav toggle ---------------------- */
const navToggle = document.getElementById("navToggle");
const navLinks = document.getElementById("navLinks");
if (navToggle && navLinks) {
  navToggle.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("is-open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
  });
  navLinks.addEventListener("click", (e) => {
    if (e.target.matches("a")) {
      navLinks.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
    }
  });
}

/* --------------------- 2. FAQ accordion -------------------------- */
const faqItems = document.querySelectorAll(".faq-item");
faqItems.forEach((item) => {
  const summary = item.querySelector("summary");
  const answer = item.querySelector(".faq-answer");

  summary.addEventListener("click", (e) => {
    e.preventDefault();
    const isOpen = item.hasAttribute("open");

    if (isOpen) {
      // Close animation
      const startHeight = item.offsetHeight;
      const endHeight = summary.offsetHeight;
      
      item.style.height = `${startHeight}px`;
      item.style.overflow = "hidden";
      
      requestAnimationFrame(() => {
        item.style.transition = "height 0.35s cubic-bezier(0.16, 1, 0.3, 1)";
        item.style.height = `${endHeight}px`;
      });

      item.addEventListener("transitionend", function handler() {
        item.removeAttribute("open");
        item.style.height = "";
        item.style.transition = "";
        item.style.overflow = "";
        item.removeEventListener("transitionend", handler);
      });
    } else {
      // Accordion behavior: close others
      faqItems.forEach((other) => {
        if (other !== item && other.hasAttribute("open")) {
          other.removeAttribute("open");
        }
      });

      // Open animation
      item.setAttribute("open", "true");
      const endHeight = item.offsetHeight;
      const startHeight = summary.offsetHeight;

      item.style.height = `${startHeight}px`;
      item.style.overflow = "hidden";

      requestAnimationFrame(() => {
        item.style.transition = "height 0.4s cubic-bezier(0.16, 1, 0.3, 1)";
        item.style.height = `${endHeight}px`;
      });

      item.addEventListener("transitionend", function handler() {
        item.style.height = "";
        item.style.transition = "";
        item.style.overflow = "";
        item.removeEventListener("transitionend", handler);
      });
    }
  });
});
const initialOpen = document.querySelector(".faq-item.is-open");
if (initialOpen) initialOpen.setAttribute("open", "");

/* --------------------- 3. Pricing billing toggle ----------------- */
const billingButtons = document.querySelectorAll(".billing-btn");
const planAmounts = document.querySelectorAll(".plan-amount");
const monthlyValues = ["99", "99", "صفر"];
const annualValues = ["69", "69", "صفر"];

billingButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    billingButtons.forEach((b) => {
      b.classList.remove("is-active");
      b.setAttribute("aria-selected", "false");
    });
    btn.classList.add("is-active");
    btn.setAttribute("aria-selected", "true");

    const period = btn.dataset.period;
    const values = period === "annual" ? annualValues : monthlyValues;
    planAmounts.forEach((el, i) => {
      if (values[i] !== undefined) el.textContent = values[i];
    });
  });
});

/* --------------------- 4. How-it-works steps --------------------- */
const stepTabs = document.querySelectorAll(".how-node");
const stepContent = {
  1: {
    eyebrow: "الخطوة 1",
    title: "اختر أو أنشئ",
    chip: "ابدأ بطريقتك",
    desc: "استخدم قوالبنا الاحترافية أو اكتب وصفاً لشهادتك وسيقوم الذكاء الاصطناعي بتصميمها فوراً، أو ابدأ من قماش فارغ.",
    list: ["أكثر من 200 قالب جاهز", "مولّد بالذكاء الاصطناعي", "منشئ من الصفر"],
    img: "assets/step1.svg",
    imgAlt: "عرض منشئ الشهادات",
  },
  2: {
    eyebrow: "الخطوة 2",
    title: "خصّص بحرية",
    chip: "تحكم كامل",
    desc: "عدّل النصوص والألوان والشعارات بسهولة. أضف خطوطاً عربية وعناصر تصميمية تعكس هوية مؤسستك.",
    list: [
      "تعديل النصوص والخطوط",
      "إضافة شعار وألوان الهوية",
      "حقول ديناميكية للأسماء",
    ],
    img: "assets/hero-preview.png",
    imgAlt: "تخصيص الشهادة",
  },
  3: {
    eyebrow: "الخطوة 3",
    title: "أرسل وصدّر",
    chip: "تسليم سريع",
    desc: "أرسل شهاداتك بالجملة عبر واتساب والبريد والرسائل القصيرة، أو صدّرها بصيغة PDF عالية الجودة.",
    list: [
      "إرسال جماعي عبر قنوات متعددة",
      "تصدير PDF/PNG",
      "تقارير تسليم لحظية",
    ],
    img: "assets/send-channels.png",
    imgAlt: "إرسال الشهادات عبر قنوات متعددة",
  },
};

function applyStep(step, opts = {}) {
  const data = stepContent[step];
  if (!data) return;
  const display = document.querySelector(".how-display");
  const stage = document.querySelector(".how-stage");
  if (!display) return;

  stepTabs.forEach((t) => {
    const isActive = String(t.dataset.step) === String(step);
    t.classList.toggle("is-active", isActive);
    t.setAttribute("aria-selected", isActive ? "true" : "false");
  });

  if (stage) stage.setAttribute("data-progress", String(step));

  const updateDOM = () => {
    display.setAttribute("data-active-step", String(step));

    const setText = (sel, val) => {
      const el = display.querySelector(sel);
      if (el) el.textContent = val;
    };
    setText('[data-display="eyebrow"]', data.eyebrow);
    setText('[data-display="title"]', data.title);
    setText('[data-display="chip"]', data.chip);
    setText('[data-display="desc"]', data.desc);
    setText('[data-display="num"]', String(step).padStart(2, "0"));

    const listEls = display.querySelectorAll(
      '[data-display="list"] li > span:first-child',
    );
    data.list.forEach((text, i) => {
      if (listEls[i]) listEls[i].textContent = text;
    });

    if (data.img) {
      const imgEl = display.querySelector('[data-display="img"]');
      if (imgEl) {
        imgEl.src = data.img;
        imgEl.alt = data.imgAlt || "";
      }
    }

    if (window.__updateHowTrack) window.__updateHowTrack(step);
  };

  if (!opts.skipAnim && !prefersReducedMotion) {
    // Phase 1: Fade out
    display.classList.add("is-transitioning");
    display.classList.remove("is-changing");

    setTimeout(() => {
      // Phase 2: Update content while hidden
      updateDOM();

      // Phase 3: Fade back in
      display.classList.remove("is-transitioning");
      void display.offsetWidth; // force reflow
      display.classList.add("is-changing");

      setTimeout(() => display.classList.remove("is-changing"), 1200);
    }, 250);
  } else {
    updateDOM();
  }
}

/* SVG track: animate active path & traveling dot to active node */
function initHowTrack() {
  const activePath = document.querySelector(".how-track-active");
  const dot = document.querySelector(".how-track-dot");
  if (!activePath || !dot) return;

  let pathLen = 0;
  function recompute() {
    try {
      pathLen = activePath.getTotalLength();
      activePath.style.strokeDasharray = String(pathLen);
      activePath.style.strokeDashoffset = String(pathLen);
    } catch (_) {}
  }
  recompute();
  window.addEventListener("resize", recompute);

  window.__updateHowTrack = (step) => {
    if (!pathLen) recompute();
    const fraction = clamp((Number(step) - 1) / 2, 0, 1);
    activePath.style.strokeDashoffset = String(pathLen * (1 - fraction));
    try {
      const pt = activePath.getPointAtLength(pathLen * fraction);
      dot.setAttribute("cx", String(pt.x));
      dot.setAttribute("cy", String(pt.y));
    } catch (_) {}
  };

  setTimeout(() => window.__updateHowTrack(1), 100);
}
initHowTrack();

stepTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    applyStep(tab.dataset.step);
    if (window.__stepsCycleReset) window.__stepsCycleReset();
  });
});

/* ---- Auto-cycle with SVG progress ring (never stops) ---- */
function initStepsCycle() {
  if (!stepTabs.length) return;

  const DURATION = 4000;
  const CIRCUMFERENCE = 289;
  let rafId = null;
  let startTime = null;

  /* Get the fill circle for the currently active node */
  function getActiveFill() {
    const active = document.querySelector(".how-node.is-active");
    return active ? active.querySelector(".node-progress-fill") : null;
  }

  /* Reset all rings to empty */
  function resetAllRings() {
    document.querySelectorAll(".node-progress-fill").forEach((c) => {
      c.style.strokeDashoffset = String(CIRCUMFERENCE);
    });
  }

  /* Move to next step */
  function nextStep() {
    const active = document.querySelector(".how-node.is-active");
    const cur = Number(active?.dataset.step) || 1;
    const nx = (cur % 3) + 1;
    resetAllRings();
    applyStep(nx);
  }

  /* Main animation loop — runs forever */
  function tick(ts) {
    if (!startTime) startTime = ts;
    const elapsed = ts - startTime;
    const progress = Math.min(elapsed / DURATION, 1);

    const fill = getActiveFill();
    if (fill) {
      fill.style.strokeDashoffset = String(CIRCUMFERENCE * (1 - progress));
    }

    if (progress >= 1) {
      nextStep();
      startTime = null;
    }

    rafId = requestAnimationFrame(tick);
  }

  function start() {
    if (rafId) cancelAnimationFrame(rafId);
    startTime = null;
    rafId = requestAnimationFrame(tick);
  }

  window.__stepsCycleReset = () => {
    resetAllRings();
    start();
  };

  /* Start immediately — never stops */
  start();
}
initStepsCycle();

/* --------------------- 5. Smooth-scroll anchors ------------------ */
const header = document.querySelector(".site-header");
document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (e) => {
    const id = link.getAttribute("href");
    if (!id || id === "#") return;
    const target = document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    const offset = (header?.offsetHeight || 0) + 24;
    const top = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: "smooth" });
  });
});

/* --------------------- 6. Header shadow on scroll ---------------- */
const onScroll = () => {
  if (!header) return;
  const nav = header.querySelector(".nav");
  if (!nav) return;
  if (window.scrollY > 12) {
    nav.style.boxShadow = "0 10px 30px rgba(11, 30, 61, 0.08)";
  } else {
    nav.style.boxShadow = "0 1px 3px rgba(0, 0, 0, 0.04)";
  }
};
document.addEventListener("scroll", onScroll, { passive: true });

/* --------------------- 7. Contact form --------------------------- */
const form = document.getElementById("contactForm");
if (form) {
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const button = form.querySelector('button[type="submit"]');
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }
    const original = button.textContent;
    button.disabled = true;
    button.textContent = "جاري الإرسال…";
    setTimeout(() => {
      button.textContent = "تم الإرسال ✓";
      form.reset();
      setTimeout(() => {
        button.textContent = original;
        button.disabled = false;
      }, 1800);
    }, 900);
  });
}

/* --------------------- 8. Stagger reveal ------------------------- */
function initStaggerReveal() {
  const groups = [
    { sel: ".feature-grid", child: ".feature-card", step: 90 },
    { sel: ".pricing-grid", child: ".plan-card", step: 110 },
    { sel: ".channel-grid", child: ".channel-card", step: 100 },
    { sel: ".stats", child: ".stat-card", step: 110 },
    { sel: ".faq-list", child: ".faq-item", step: 60 },
    { sel: ".contact-side", child: ".info-card", step: 80 },
    { sel: ".pricing-perks", child: "span", step: 60 },
  ];
  groups.forEach(({ sel, child, step }) => {
    document.querySelectorAll(sel).forEach((group) => {
      const items = group.querySelectorAll(child);
      items.forEach((el) => el.classList.add("reveal-init"));
      observeOnce(group, () => {
        items.forEach((el, i) => {
          setTimeout(() => el.classList.add("is-revealed"), i * step);
        });
      });
    });
  });

  const singles = document.querySelectorAll(
    ".cta-banner, .how-image, .mass-image, .mass-details, .how-details, .contact-form, .support-card, .footer-card",
  );
  singles.forEach((el) => {
    el.classList.add("reveal-init");
    observeOnce(el, () => el.classList.add("is-revealed"));
  });
}
initStaggerReveal();

/* --------------------- 9. Highlight underline draw --------------- */
function initHighlightDraw() {
  const targets = document.querySelectorAll(
    ".highlight, .highlight-blue, .highlight-dark, .hero-highlight",
  );
  targets.forEach((el) => {
    observeOnce(el, () => {
      setTimeout(() => el.classList.add("is-drawn"), 200);
    });
  });
}
initHighlightDraw();

/* --------------------- 10. Counter animation --------------------- */
function animateCounter(el, target, opts = {}) {
  const duration = opts.duration || 1600;
  const prefix = opts.prefix || "";
  const suffix = opts.suffix || "";
  const start = performance.now();
  const fmt = opts.format || ((n) => Math.round(n).toLocaleString("en-US"));

  function frame(now) {
    const t = clamp((now - start) / duration, 0, 1);
    const v = easeOutCubic(t) * target;
    el.textContent = `${prefix}${fmt(v)}${suffix}`;
    if (t < 1) requestAnimationFrame(frame);
    else el.textContent = `${prefix}${fmt(target)}${suffix}`;
  }
  requestAnimationFrame(frame);
}

function initCounters() {
  const cards = document.querySelectorAll(".stat-card");
  if (!cards.length) return;

  const configs = [
    { target: 98, suffix: "%" },
    {
      target: 50000,
      prefix: "+",
      format: (n) => Math.round(n).toLocaleString("en-US"),
    },
    { target: 200, prefix: "+" },
  ];

  cards.forEach((card, i) => {
    const valueEl = card.querySelector(".stat-value");
    if (!valueEl) return;
    const cfg = configs[i] || {};
    const bdi = valueEl.querySelector("bdi");
    const renderTarget = bdi || valueEl;

    if (prefersReducedMotion) return;
    renderTarget.textContent = `${cfg.prefix || ""}0${cfg.suffix || ""}`;

    observeOnce(card, () => {
      animateCounter(renderTarget, cfg.target, cfg);
    });
  });
}
initCounters();

/* --------------------- 11. 3D Tilt cards ------------------------- */
function initTilt() {
  if (prefersReducedMotion) return;
  if (window.matchMedia("(hover: none)").matches) return;

  const selectors = ".feature-card, .plan-card, .channel-card";
  document.querySelectorAll(selectors).forEach((card) => {
    const shine = document.createElement("span");
    shine.className = "tilt-shine";
    shine.setAttribute("aria-hidden", "true");
    card.appendChild(shine);

    let raf = 0;
    let tx = 0,
      ty = 0,
      cx = 0,
      cy = 0,
      sx = 50,
      sy = 50;

    const update = () => {
      cx = lerp(cx, tx, 0.12);
      cy = lerp(cy, ty, 0.12);
      card.style.transform = `perspective(900px) rotateX(${cy}deg) rotateY(${cx}deg) translateZ(0)`;
      shine.style.setProperty("--shine-x", `${sx}%`);
      shine.style.setProperty("--shine-y", `${sy}%`);
      if (Math.abs(cx - tx) > 0.05 || Math.abs(cy - ty) > 0.05) {
        raf = requestAnimationFrame(update);
      } else raf = 0;
    };

    card.addEventListener("mouseenter", () => {
      card.classList.add("is-tilting");
    });
    card.addEventListener("mousemove", (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      tx = (px - 0.5) * 12;
      ty = -(py - 0.5) * 8;
      sx = px * 100;
      sy = py * 100;
      if (!raf) raf = requestAnimationFrame(update);
    });
    card.addEventListener("mouseleave", () => {
      tx = 0;
      ty = 0;
      sx = 50;
      sy = 50;
      card.classList.remove("is-tilting");
      if (!raf) raf = requestAnimationFrame(update);
      setTimeout(() => {
        card.style.transform = "";
      }, 400);
    });
  });
}
initTilt();

/* --------------------- 12. Magnetic buttons ---------------------- */
function initMagnetic() {
  if (prefersReducedMotion) return;
  if (window.matchMedia("(hover: none)").matches) return;

  const buttons = document.querySelectorAll(
    ".hero-actions .btn-primary, .cta-btn",
  );
  buttons.forEach((btn) => {
    let raf = 0;
    let tx = 0,
      ty = 0,
      cx = 0,
      cy = 0;

    const update = () => {
      cx = lerp(cx, tx, 0.18);
      cy = lerp(cy, ty, 0.18);
      btn.style.transform = `translate(${cx}px, ${cy}px)`;
      if (Math.abs(cx - tx) > 0.08 || Math.abs(cy - ty) > 0.08) {
        raf = requestAnimationFrame(update);
      } else raf = 0;
    };

    btn.addEventListener("mousemove", (e) => {
      const r = btn.getBoundingClientRect();
      tx = (e.clientX - (r.left + r.width / 2)) * 0.25;
      ty = (e.clientY - (r.top + r.height / 2)) * 0.35;
      if (!raf) raf = requestAnimationFrame(update);
    });
    btn.addEventListener("mouseleave", () => {
      tx = 0;
      ty = 0;
      if (!raf) raf = requestAnimationFrame(update);
    });
  });
}
initMagnetic();

/* --------------------- 13. CTA particle network ------------------ */
function initCtaParticles() {
  if (prefersReducedMotion) return;
  const canvas = document.getElementById("cta-particles");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  let w = 0,
    h = 0,
    running = false,
    rafId = 0;
  const points = [];

  function resize() {
    const r = canvas.getBoundingClientRect();
    w = r.width;
    h = r.height;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function buildPoints() {
    points.length = 0;
    const count = Math.min(48, Math.floor((w * h) / 9000));
    for (let i = 0; i < count; i++) {
      points.push({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.25,
        vy: (Math.random() - 0.5) * 0.25,
        r: 1 + Math.random() * 1.6,
      });
    }
  }

  function tick() {
    if (!running) return;
    ctx.clearRect(0, 0, w, h);

    for (let i = 0; i < points.length; i++) {
      const p = points[i];
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0 || p.x > w) p.vx *= -1;
      if (p.y < 0 || p.y > h) p.vy *= -1;
    }

    const maxDist = 130;
    for (let i = 0; i < points.length; i++) {
      const a = points[i];
      for (let j = i + 1; j < points.length; j++) {
        const b = points[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d < maxDist) {
          const alpha = 1 - d / maxDist;
          ctx.strokeStyle = `rgba(125, 183, 246, ${alpha * 0.45})`;
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }

    for (const p of points) {
      const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, 6);
      grad.addColorStop(0, "rgba(255, 255, 255, 0.95)");
      grad.addColorStop(0.4, "rgba(125, 183, 246, 0.6)");
      grad.addColorStop(1, "rgba(125, 183, 246, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    rafId = requestAnimationFrame(tick);
  }

  function start() {
    if (running) return;
    running = true;
    rafId = requestAnimationFrame(tick);
  }
  function stop() {
    running = false;
    cancelAnimationFrame(rafId);
  }

  const ro = new ResizeObserver(() => {
    resize();
    buildPoints();
  });
  ro.observe(canvas);

  resize();
  buildPoints();
  observeVisibility(canvas, start, stop);
}
initCtaParticles();

/* --------------------- 14. Mass channels flow -------------------- */
function initMassFlow() {
  if (prefersReducedMotion) return;
  const canvas = document.getElementById("mass-flow");
  if (!canvas) return;
  if (window.innerWidth < 1100) return;

  const ctx = canvas.getContext("2d");
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  let w = 0,
    h = 0,
    running = false,
    rafId = 0,
    t = 0;
  let particles = [];
  const lanes = []; // [{y}]

  function resize() {
    const r = canvas.getBoundingClientRect();
    w = r.width;
    h = r.height;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    lanes.length = 0;
    const yTop = h * 0.18;
    const yBottom = h * 0.55;
    for (let i = 0; i < 4; i++) {
      lanes.push({
        yA: yTop + (Math.random() * 0.25 - 0.1) * h,
        yB: yBottom + (Math.random() * 0.2 - 0.1) * h,
        amp: 12 + Math.random() * 18,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  function spawn() {
    const lane = lanes[Math.floor(Math.random() * lanes.length)];
    if (!lane) return;
    particles.push({
      t: 0,
      speed: 0.0035 + Math.random() * 0.003,
      lane,
      size: 1.2 + Math.random() * 1.6,
      hue: Math.random() < 0.6 ? 210 : 280,
    });
  }

  function tick() {
    if (!running) return;
    t += 1 / 60;
    ctx.clearRect(0, 0, w, h);

    for (const lane of lanes) {
      ctx.strokeStyle = "rgba(38, 129, 225, 0.08)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      const samples = 60;
      for (let s = 0; s <= samples; s++) {
        const p = s / samples;
        const x = w - p * w;
        const ly = lerp(lane.yA, lane.yB, p);
        const y = ly + Math.sin(p * Math.PI * 2 + lane.phase + t) * lane.amp;
        if (s === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    if (Math.random() < 0.35) spawn();

    particles = particles.filter((p) => p.t <= 1);
    for (const p of particles) {
      p.t += p.speed;
      const x = w - p.t * w;
      const ly = lerp(p.lane.yA, p.lane.yB, p.t);
      const y =
        ly + Math.sin(p.t * Math.PI * 2 + p.lane.phase + t) * p.lane.amp;
      const grad = ctx.createRadialGradient(x, y, 0, x, y, 14);
      const color = p.hue === 210 ? "38, 129, 225" : "142, 39, 201";
      grad.addColorStop(0, `rgba(${color}, 0.9)`);
      grad.addColorStop(0.4, `rgba(${color}, 0.35)`);
      grad.addColorStop(1, `rgba(${color}, 0)`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, p.size * 4, 0, Math.PI * 2);
      ctx.fill();
    }

    rafId = requestAnimationFrame(tick);
  }

  function start() {
    if (running) return;
    running = true;
    rafId = requestAnimationFrame(tick);
  }
  function stop() {
    running = false;
    cancelAnimationFrame(rafId);
  }

  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();
  observeVisibility(canvas, start, stop);
}
initMassFlow();

/* --------------------- 15. Hero Three.js bg scene ---------------- */
function initHeroThreeBg() {
  if (prefersReducedMotion) return;
  const canvas = document.getElementById("hero-three-bg");
  if (!canvas) return;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 200);
  camera.position.z = 14;

  const ambient = new THREE.AmbientLight(0xffffff, 0.55);
  scene.add(ambient);
  const dirLight = new THREE.DirectionalLight(0x9ec7ff, 1.1);
  dirLight.position.set(8, 10, 6);
  scene.add(dirLight);
  const dirLight2 = new THREE.DirectionalLight(0xc9a227, 0.4);
  dirLight2.position.set(-6, -4, 5);
  scene.add(dirLight2);

  /* -- Particles -- */
  const PARTICLE_COUNT = 700;
  const positions = new Float32Array(PARTICLE_COUNT * 3);
  const colors = new Float32Array(PARTICLE_COUNT * 3);
  const palette = [
    new THREE.Color("#2681e1"),
    new THREE.Color("#8e27c9"),
    new THREE.Color("#ffffff"),
    new THREE.Color("#69acf2"),
  ];
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    positions[i * 3 + 0] = (Math.random() - 0.5) * 36;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 20;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 16 - 4;
    const c = palette[Math.floor(Math.random() * palette.length)];
    colors[i * 3 + 0] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  pGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  const pMat = new THREE.PointsMaterial({
    size: 0.08,
    vertexColors: true,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
    sizeAttenuation: true,
  });
  const points = new THREE.Points(pGeo, pMat);
  scene.add(points);

  /* -- Floating shapes -- */
  const shapes = [];
  const shapeDefs = [
    {
      geo: new THREE.IcosahedronGeometry(1.4, 0),
      color: 0x2681e1,
      pos: [-6, 2, -2],
      spin: 0.005,
    },
    {
      geo: new THREE.OctahedronGeometry(1.1, 0),
      color: 0x8e27c9,
      pos: [6.5, -1.5, -1],
      spin: -0.006,
    },
    {
      geo: new THREE.TorusGeometry(1.1, 0.32, 16, 60),
      color: 0xc9a227,
      pos: [3.5, 3, -3],
      spin: 0.004,
    },
    {
      geo: new THREE.TetrahedronGeometry(1.0, 0),
      color: 0x10b981,
      pos: [-5, -3, -3],
      spin: 0.007,
    },
  ];
  for (const def of shapeDefs) {
    const mat = new THREE.MeshPhongMaterial({
      color: def.color,
      transparent: true,
      opacity: 0.55,
      shininess: 80,
      specular: 0xffffff,
      flatShading: true,
    });
    const mesh = new THREE.Mesh(def.geo, mat);
    mesh.position.set(...def.pos);
    mesh.userData.spin = def.spin;
    mesh.userData.basePos = mesh.position.clone();
    mesh.userData.phase = Math.random() * Math.PI * 2;

    const wireMat = new THREE.LineBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.18,
    });
    const wire = new THREE.LineSegments(
      new THREE.EdgesGeometry(def.geo),
      wireMat,
    );
    mesh.add(wire);

    scene.add(mesh);
    shapes.push(mesh);
  }

  /* -- Mouse parallax -- */
  let mx = 0,
    my = 0,
    cmx = 0,
    cmy = 0;
  const heroSection = document.querySelector(".hero");
  if (heroSection) {
    heroSection.addEventListener("mousemove", (e) => {
      const r = heroSection.getBoundingClientRect();
      mx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      my = ((e.clientY - r.top) / r.height - 0.5) * 2;
    });
    heroSection.addEventListener("mouseleave", () => {
      mx = 0;
      my = 0;
    });
  }

  function resize() {
    const r = canvas.getBoundingClientRect();
    const w = r.width;
    const h = r.height;
    if (w === 0 || h === 0) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  let running = false,
    rafId = 0,
    time = 0;

  function tick() {
    if (!running) return;
    time += 0.01;

    cmx = lerp(cmx, mx, 0.04);
    cmy = lerp(cmy, my, 0.04);

    camera.position.x = cmx * 1.5;
    camera.position.y = -cmy * 1.0;
    camera.lookAt(0, 0, 0);

    points.rotation.y += 0.0008;
    points.rotation.x += 0.00035;

    for (const s of shapes) {
      s.rotation.x += s.userData.spin;
      s.rotation.y += s.userData.spin * 0.7;
      s.position.y =
        s.userData.basePos.y + Math.sin(time + s.userData.phase) * 0.45;
    }

    renderer.render(scene, camera);
    rafId = requestAnimationFrame(tick);
  }

  function start() {
    if (running) return;
    running = true;
    rafId = requestAnimationFrame(tick);
    canvas.classList.add("is-ready");
  }
  function stop() {
    running = false;
    cancelAnimationFrame(rafId);
  }

  observeVisibility(canvas, start, stop);
}
initHeroThreeBg();

/* --------------------- 16. Scroll progress ----------------------- */
function initScrollProgress() {
  const bar = document.querySelector(".scroll-progress");
  if (!bar) return;
  const update = () => {
    const doc = document.documentElement;
    const max = doc.scrollHeight - window.innerHeight;
    const p = max > 0 ? window.scrollY / max : 0;
    bar.style.transform = `scaleX(${clamp(p, 0, 1)})`;
  };
  update();
  document.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
}
initScrollProgress();

/* --------------------- 16b. Sticky dock (واتساب + سهم للأعلى + تقدّم) ----- */
function initStickyDock() {
  const btn = document.getElementById("stickyScrollTop");
  const ring = document.getElementById("stickyScrollProgressRing");
  if (!btn || !ring) return;

  const RING_R = 23;
  const circumference = 2 * Math.PI * RING_R;

  ring.style.strokeDasharray = `${circumference}`;
  ring.style.strokeDashoffset = `${circumference}`;

  const revealPx = 160;

  const update = () => {
    const doc = document.documentElement;
    const maxScroll = doc.scrollHeight - window.innerHeight;
    const p = maxScroll > 0 ? clamp(window.scrollY / maxScroll, 0, 1) : 0;

    ring.style.strokeDashoffset = `${circumference * (1 - p)}`;

    const show = window.scrollY > revealPx;
    btn.classList.toggle("is-visible", show);
    btn.setAttribute("aria-hidden", show ? "false" : "true");
    btn.tabIndex = show ? 0 : -1;
  };

  btn.addEventListener("click", () => {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  });

  update();
  document.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
}
initStickyDock();

/* --------------------- 17. Media parallax ------------------------ */
function initMediaParallax() {
  if (prefersReducedMotion) return;
  const items = document.querySelectorAll(".how-image img, .mass-image img");
  if (!items.length) return;

  let ticking = false;
  const update = () => {
    ticking = false;
    const viewportH = window.innerHeight || 1;
    items.forEach((img) => {
      const rect = img.getBoundingClientRect();
      const center = rect.top + rect.height / 2;
      const offset = (center - viewportH / 2) / viewportH;
      const y = clamp(offset * -18, -18, 18);
      img.style.transform = `translate3d(0, ${y}px, 0) scale(1.03)`;
    });
  };

  const onScroll = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  };
  update();
  document.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
}
initMediaParallax();

/* --------------------- 18. Spark burst cards --------------------- */
function initCardSparkBursts() {
  if (prefersReducedMotion) return;
  if (window.matchMedia("(hover: none)").matches) return;

  const cards = document.querySelectorAll(
    ".feature-card, .plan-card, .channel-card",
  );
  cards.forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      if (Math.random() > 0.16) return;
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const spark = document.createElement("span");
      spark.className = "spark-particle";
      spark.style.left = `${x}px`;
      spark.style.top = `${y}px`;
      spark.style.setProperty("--dx", `${(Math.random() - 0.5) * 28}px`);
      spark.style.setProperty("--dy", `${-24 - Math.random() * 20}px`);
      spark.style.setProperty("--s", `${0.7 + Math.random() * 0.9}`);
      card.appendChild(spark);
      setTimeout(() => spark.remove(), 700);
    });
  });
}
initCardSparkBursts();

/* --------------------- 19. Section mouse glow -------------------- */
function initSectionGlow() {
  if (prefersReducedMotion) return;
  if (window.matchMedia("(hover: none)").matches) return;

  const sections = document.querySelectorAll(
    ".features, .how, .mass, .pricing, .contact",
  );
  sections.forEach((sec) => {
    sec.classList.add("has-mouse-glow");
    sec.addEventListener("mousemove", (e) => {
      const r = sec.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * 100;
      const y = ((e.clientY - r.top) / r.height) * 100;
      sec.style.setProperty("--mx", `${x}%`);
      sec.style.setProperty("--my", `${y}%`);
    });
  });
}
initSectionGlow();

/* --------------------- 20. FAQ floating 3D shapes ---------------- */
function initFaqShapes() {
  if (prefersReducedMotion) return;
  const canvas = document.getElementById("faq-shapes-canvas");
  if (!canvas) return;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 200);
  camera.position.z = 16;

  scene.add(new THREE.AmbientLight(0xffffff, 0.7));
  const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
  dirLight.position.set(6, 8, 6);
  scene.add(dirLight);
  const accent = new THREE.DirectionalLight(0xc9a227, 0.35);
  accent.position.set(-6, -4, 4);
  scene.add(accent);

  const shapes = [];
  const shapeConfigs = [
    {
      type: "ico",
      color: 0x2681e1,
      size: 1.05,
      side: 1,
      t: 0.35,
      yPercent: 0.85,
    },
    {
      type: "torus",
      color: 0x8e27c9,
      size: 1.0,
      side: -1,
      t: 0.45,
      yPercent: 0.78,
    },
    {
      type: "octa",
      color: 0x10b981,
      size: 0.9,
      side: 1,
      t: 0.55,
      yPercent: 0.5,
    },
    {
      type: "tetra",
      color: 0xc9a227,
      size: 0.85,
      side: -1,
      t: 0.6,
      yPercent: 0.45,
    },
    {
      type: "ico",
      color: 0x69acf2,
      size: 0.75,
      side: 1,
      t: 0.4,
      yPercent: 0.18,
    },
    {
      type: "torus",
      color: 0xa86bd9,
      size: 0.85,
      side: -1,
      t: 0.5,
      yPercent: 0.12,
    },
    {
      type: "octa",
      color: 0xf08a3e,
      size: 0.65,
      side: 1,
      t: 0.7,
      yPercent: 0.95,
    },
    {
      type: "tetra",
      color: 0x7ed957,
      size: 0.7,
      side: -1,
      t: 0.7,
      yPercent: 0.05,
    },
  ];

  for (const cfg of shapeConfigs) {
    let geo;
    if (cfg.type === "ico") geo = new THREE.IcosahedronGeometry(cfg.size, 0);
    else if (cfg.type === "octa")
      geo = new THREE.OctahedronGeometry(cfg.size, 0);
    else if (cfg.type === "tetra")
      geo = new THREE.TetrahedronGeometry(cfg.size, 0);
    else if (cfg.type === "torus")
      geo = new THREE.TorusGeometry(cfg.size, cfg.size * 0.32, 14, 36);

    const mat = new THREE.MeshPhongMaterial({
      color: cfg.color,
      transparent: true,
      opacity: 0.55,
      shininess: 90,
      specular: 0xffffff,
      flatShading: true,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.z = (Math.random() - 0.5) * 3 - 1;
    mesh.userData.cfg = cfg;
    mesh.userData.spin = 0.004 + Math.random() * 0.008;
    mesh.userData.spinDir = Math.random() > 0.5 ? 1 : -1;
    mesh.userData.phase = Math.random() * Math.PI * 2;
    mesh.userData.boostUntil = 0;
    mesh.userData.basePos = new THREE.Vector3(0, 0, mesh.position.z);

    const wire = new THREE.LineSegments(
      new THREE.EdgesGeometry(geo),
      new THREE.LineBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.22,
      }),
    );
    mesh.add(wire);

    scene.add(mesh);
    shapes.push(mesh);
  }

  let mx = 0,
    my = 0,
    cmx = 0,
    cmy = 0;
  const raycaster = new THREE.Raycaster();
  const mouseNDC = new THREE.Vector2();

  canvas.addEventListener("mousemove", (e) => {
    const r = canvas.getBoundingClientRect();
    mx = ((e.clientX - r.left) / r.width - 0.5) * 2;
    my = ((e.clientY - r.top) / r.height - 0.5) * 2;
    mouseNDC.x = mx;
    mouseNDC.y = -my;

    raycaster.setFromCamera(mouseNDC, camera);
    const hits = raycaster.intersectObjects(shapes, false);
    canvas.style.cursor = hits.length ? "pointer" : "default";
  });
  canvas.addEventListener("mouseleave", () => {
    mx = 0;
    my = 0;
  });

  canvas.addEventListener("click", (e) => {
    const r = canvas.getBoundingClientRect();
    mouseNDC.x = ((e.clientX - r.left) / r.width) * 2 - 1;
    mouseNDC.y = -(((e.clientY - r.top) / r.height) * 2 - 1);
    raycaster.setFromCamera(mouseNDC, camera);
    const hits = raycaster.intersectObjects(shapes, false);
    if (hits.length) {
      const obj = hits[0].object;
      obj.userData.boostUntil = performance.now() + 1500;
      const m = obj.material;
      const orig = m.opacity;
      m.opacity = 0.9;
      setTimeout(() => {
        m.opacity = orig;
      }, 600);
    }
  });

  function placeShapes() {
    const r = canvas.getBoundingClientRect();
    const w = r.width;
    const h = r.height;
    if (!w || !h) return;
    const aspect = w / h;
    const fovRad = (camera.fov * Math.PI) / 180;
    const visibleY = 2 * Math.tan(fovRad / 2) * camera.position.z;
    const visibleX = visibleY * aspect;
    const halfX = visibleX / 2;

    const contentMaxPx = 760;
    const contentRatio = Math.min(contentMaxPx / w, 0.78);
    const innerEdgeX = halfX * contentRatio;
    const sidePad = 0.06;
    const xMin = innerEdgeX + halfX * sidePad;
    const xMax = halfX - halfX * sidePad;

    for (const s of shapes) {
      const cfg = s.userData.cfg;
      const xLerp = xMin + (xMax - xMin) * cfg.t;
      const x = xLerp * cfg.side;
      const y = (cfg.yPercent - 0.5) * visibleY * 0.9;
      s.position.x = x;
      s.position.y = y;
      s.userData.basePos.set(x, y, s.position.z);
    }
  }

  function resize() {
    const r = canvas.getBoundingClientRect();
    const w = r.width;
    const h = r.height;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    placeShapes();
  }
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  let running = false,
    rafId = 0,
    time = 0;
  function tick() {
    if (!running) return;
    time += 0.012;

    cmx = lerp(cmx, mx, 0.05);
    cmy = lerp(cmy, my, 0.05);
    camera.position.x = cmx * 1.4;
    camera.position.y = -cmy * 0.9;
    camera.lookAt(0, 0, 0);

    const now = performance.now();
    for (const s of shapes) {
      const boost = s.userData.boostUntil > now ? 5 : 1;
      s.rotation.x += s.userData.spin * boost * s.userData.spinDir;
      s.rotation.y += s.userData.spin * 0.7 * boost;
      s.position.y =
        s.userData.basePos.y + Math.sin(time + s.userData.phase) * 0.35;
      s.position.x =
        s.userData.basePos.x + Math.cos(time * 0.6 + s.userData.phase) * 0.2;
    }

    renderer.render(scene, camera);
    rafId = requestAnimationFrame(tick);
  }

  function start() {
    if (running) return;
    running = true;
    rafId = requestAnimationFrame(tick);
    canvas.classList.add("is-ready");
  }
  function stop() {
    running = false;
    cancelAnimationFrame(rafId);
  }

  observeVisibility(canvas, start, stop);
}
initFaqShapes();
