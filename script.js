/**
 * Pond Ripple Portfolio — Interactive Layer
 * Water-ripple hero, flashlight sections, navigation, skill filter,
 * project modal, reveal animations, contact helpers.
 */
(() => {
  "use strict";

  const PROJECTS = {
    flavorbazzar: {
      category: "Restaurant Website · HTML · CSS · JS",
      title: "FlavorBazzar",
      summary:
        "A modern, responsive restaurant website built to give a culinary brand an inviting, trustworthy online presence across desktop and mobile devices.",
      highlights: [
        "Structured dish and menu presentation designed for quick browsing.",
        "Responsive layout crafted with semantic HTML5, CSS3, and vanilla JavaScript.",
        "Focused visual hierarchy guiding visitors directly toward exploring offerings."
      ],
      url: "https://muhammadhussain25.github.io/FlavorBazzar/"
    },
    mzgconnect: {
      category: "Multi-Store E-Commerce · HTML · CSS · JS",
      title: "MZGConnect",
      summary:
        "A multi-store e-commerce web platform engineered to organize multiple storefronts and product collections inside one cohesive online experience.",
      highlights: [
        "Multi-storefront structure unifying distinct collections under a clean interface.",
        "Client-side interactivity built with modular vanilla JavaScript and responsive CSS.",
        "Mobile-ready browsing flow tailored for modern online commerce."
      ],
      url: "https://muhammadhussain25.github.io/MZGConnect/"
    }
  };

  const EMAIL = "maliksabdullahofficial@gmail.com";
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* 1. Footer year */
  const yearEl = $("#current-year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* 2. Header state + scroll progress */
  const header = $(".site-header");
  const progress = $("#scroll-progress");
  const syncScroll = () => {
    const y = window.scrollY;
    if (header) header.classList.toggle("is-scrolled", y > 24);
    if (progress) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.transform = `scaleX(${max > 0 ? Math.min(Math.max(y / max, 0), 1) : 0})`;
    }
  };
  syncScroll();
  window.addEventListener("scroll", syncScroll, { passive: true });

  /* 3. Mobile menu */
  const menuToggle = $(".menu-toggle");
  const mobileMenu = $("#mobile-menu");
  const setMenu = (open) => {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.setAttribute("aria-expanded", String(open));
    mobileMenu.hidden = !open;
  };
  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener("click", () => setMenu(menuToggle.getAttribute("aria-expanded") !== "true"));
    $$("a", mobileMenu).forEach((a) => a.addEventListener("click", () => setMenu(false)));
    document.addEventListener("click", (e) => {
      if (!mobileMenu.hidden && header && !header.contains(e.target)) setMenu(false);
    });
    window.addEventListener("resize", () => {
      if (window.innerWidth > 860) setMenu(false);
    });
  }

  /* 4. Active nav link */
  const navLinks = $$(".nav-link");
  const sections = $$("main section[id]");
  if ("IntersectionObserver" in window && navLinks.length && sections.length) {
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((en) => {
          if (!en.isIntersecting) return;
          const id = en.target.id;
          navLinks.forEach((l) => l.classList.toggle("is-active", l.getAttribute("href") === `#${id}`));
        }),
      { rootMargin: "-42% 0px -48% 0px" }
    );
    sections.forEach((s) => io.observe(s));
  }

  /* 5. Reveal on scroll */
  const reveals = $$(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    const io = new IntersectionObserver(
      (entries, obs) =>
        entries.forEach((en) => {
          if (!en.isIntersecting) return;
          en.target.classList.add("is-visible");
          obs.unobserve(en.target);
        }),
      { threshold: 0.08 }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }

  /* 6. Pond ripple (canvas water simulation) */
  const initWater = () => {
    const canvas = $("#water-canvas");
    const host = $("#home");
    if (!canvas || !host) return;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    const DAMP = 0.985;
    let cell = window.innerWidth < 700 ? 5 : 4; // css px per simulation cell
    let w = 0, h = 0, a, b, base, img, running = false, visible = true, raf = 0, nextDrop = 0;

    const buildBase = () => {
      const off = document.createElement("canvas");
      off.width = w; off.height = h;
      const c = off.getContext("2d");
      const g = c.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, "#04141c");
      g.addColorStop(0.55, "#06222b");
      g.addColorStop(1, "#03101a");
      c.fillStyle = g; c.fillRect(0, 0, w, h);

      let r = c.createRadialGradient(w * 0.74, h * 0.45, 0, w * 0.74, h * 0.45, Math.max(w, h) * 0.55);
      r.addColorStop(0, "rgba(94,242,224,0.30)");
      r.addColorStop(1, "rgba(94,242,224,0)");
      c.fillStyle = r; c.fillRect(0, 0, w, h);

      r = c.createRadialGradient(w * 0.1, h * 0.95, 0, w * 0.1, h * 0.95, Math.max(w, h) * 0.5);
      r.addColorStop(0, "rgba(74,140,255,0.22)");
      r.addColorStop(1, "rgba(74,140,255,0)");
      c.fillStyle = r; c.fillRect(0, 0, w, h);

      // fine grid so refraction is clearly visible
      c.strokeStyle = "rgba(120,235,235,0.10)";
      c.lineWidth = 1;
      const step = Math.round(36 / cell * 1.0) * 1;
      for (let x = 0; x < w; x += step) { c.beginPath(); c.moveTo(x + 0.5, 0); c.lineTo(x + 0.5, h); c.stroke(); }
      for (let y = 0; y < h; y += step) { c.beginPath(); c.moveTo(0, y + 0.5); c.lineTo(w, y + 0.5); c.stroke(); }

      // soft light shafts
      for (let i = 0; i < 5; i++) {
        const x0 = (w / 5) * i + w * 0.05;
        const sg = c.createLinearGradient(x0, 0, x0 + w * 0.18, h);
        sg.addColorStop(0, "rgba(255,255,255,0)");
        sg.addColorStop(0.5, "rgba(160,255,245,0.05)");
        sg.addColorStop(1, "rgba(255,255,255,0)");
        c.fillStyle = sg;
        c.beginPath(); c.moveTo(x0, 0); c.lineTo(x0 + w * 0.06, 0); c.lineTo(x0 + w * 0.26, h); c.lineTo(x0 + w * 0.12, h); c.closePath(); c.fill();
      }
      base = c.getImageData(0, 0, w, h).data;
    };

    const resize = () => {
      const rect = host.getBoundingClientRect();
      cell = window.innerWidth < 700 ? 5 : 4;
      w = Math.max(60, Math.floor(rect.width / cell));
      h = Math.max(60, Math.floor(rect.height / cell));
      canvas.width = w; canvas.height = h;
      a = new Float32Array(w * h);
      b = new Float32Array(w * h);
      img = ctx.createImageData(w, h);
      buildBase();
      if (reduceMotion || !running) renderFrame();
    };

    const drop = (cx, cy, strength) => {
      const x = Math.floor(cx / cell), y = Math.floor(cy / cell), R = 3;
      for (let j = -R; j <= R; j++) {
        for (let i = -R; i <= R; i++) {
          const xx = x + i, yy = y + j;
          if (xx < 1 || yy < 1 || xx >= w - 1 || yy >= h - 1) continue;
          const d = Math.sqrt(i * i + j * j);
          if (d > R) continue;
          a[yy * w + xx] += strength * (1 - d / R);
        }
      }
    };

    const stepSim = () => {
      for (let y = 1; y < h - 1; y++) {
        let i = y * w + 1;
        for (let x = 1; x < w - 1; x++, i++) {
          b[i] = ((a[i - 1] + a[i + 1] + a[i - w] + a[i + w]) * 0.5 - b[i]) * DAMP;
        }
      }
      const t = a; a = b; b = t;
    };

    const renderFrame = () => {
      const d = img.data;
      for (let y = 1; y < h - 1; y++) {
        for (let x = 1; x < w - 1; x++) {
          const i = y * w + x;
          const dx = a[i + 1] - a[i - 1];
          const dy = a[i + w] - a[i - w];
          let sx = x + ((dx * 0.1) | 0);
          let sy = y + ((dy * 0.1) | 0);
          if (sx < 0) sx = 0; else if (sx >= w) sx = w - 1;
          if (sy < 0) sy = 0; else if (sy >= h) sy = h - 1;
          const bi = (sy * w + sx) * 4;
          const shade = (dx - dy) * 0.55;
          const o = i * 4;
          d[o] = base[bi] + shade * 0.7;
          d[o + 1] = base[bi + 1] + shade;
          d[o + 2] = base[bi + 2] + shade;
          d[o + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);
    };

    const loop = (now) => {
      if (!running) return;
      if (now > nextDrop) {
        const rect = host.getBoundingClientRect();
        drop(Math.random() * rect.width, Math.random() * rect.height, 260 + Math.random() * 200);
        nextDrop = now + 1400 + Math.random() * 1800;
      }
      stepSim();
      renderFrame();
      raf = requestAnimationFrame(loop);
    };

    const start = () => {
      if (running || reduceMotion || !visible || document.hidden) return;
      running = true;
      raf = requestAnimationFrame(loop);
    };
    const stop = () => { running = false; cancelAnimationFrame(raf); };

    let lastX = 0, lastY = 0, lastT = 0;
    const local = (e) => {
      const r = host.getBoundingClientRect();
      return [e.clientX - r.left, e.clientY - r.top];
    };
    host.addEventListener("pointermove", (e) => {
      if (reduceMotion) return;
      const [x, y] = local(e);
      const now = performance.now();
      const dist = Math.hypot(x - lastX, y - lastY);
      if (now - lastT > 28 && dist > 3) {
        drop(x, y, Math.min(60 + dist * 6, 280));
        lastX = x; lastY = y; lastT = now;
      }
    }, { passive: true });
    host.addEventListener("pointerdown", (e) => {
      if (reduceMotion) return;
      const [x, y] = local(e);
      drop(x, y, 900);
    }, { passive: true });

    resize();
    let rt;
    window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(resize, 160); });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((en) => {
        visible = en[0].isIntersecting;
        visible ? start() : stop();
      }, { threshold: 0.02 }).observe(host);
    }
    document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
    start();
  };
  initWater();

  /* 7. Button click ripples */
  $$(".btn").forEach((btn) => {
    btn.addEventListener("pointerdown", (e) => {
      if (reduceMotion) return;
      const r = btn.getBoundingClientRect();
      const s = document.createElement("span");
      s.className = "ripple";
      s.style.left = `${e.clientX - r.left}px`;
      s.style.top = `${e.clientY - r.top}px`;
      btn.appendChild(s);
      s.addEventListener("animationend", () => s.remove());
    });
  });

  /* 8. Flashlight sections */
  $$(".flashlight").forEach((sec) => {
    const dark = sec.dataset.dark || "0.93";
    const radius = parseFloat(sec.dataset.radius || "230");
    sec.style.setProperty("--dark", dark);
    sec.style.setProperty("--fr", `${radius}px`);

    const toggle = $(".light-toggle", sec);
    const label = toggle ? $(".light-toggle__label", toggle) : null;
    const setLit = (lit) => {
      sec.classList.toggle("is-lit", lit);
      if (toggle) {
        toggle.setAttribute("aria-pressed", String(lit));
        if (label) label.textContent = lit ? "Flashlight mode" : "Lights on";
      }
    };
    if (reduceMotion) setLit(true);
    if (toggle) toggle.addEventListener("click", () => setLit(!sec.classList.contains("is-lit")));

    // keep everything readable while the visitor is typing or tabbing
    sec.addEventListener("focusin", (e) => {
      if (e.target.matches("input, textarea, a, button.filter-tab")) sec.classList.add("is-focused-lit");
    });
    sec.addEventListener("focusout", () => sec.classList.remove("is-focused-lit"));

    let cx = null, cy = null, lastActive = -1e9;
    let x = 0, y = 0, inView = false, raf = 0;

    const point = (clientX, clientY) => { cx = clientX; cy = clientY; lastActive = performance.now(); };
    sec.addEventListener("pointermove", (e) => point(e.clientX, e.clientY), { passive: true });
    sec.addEventListener("touchstart", (e) => { const t = e.touches[0]; if (t) point(t.clientX, t.clientY); }, { passive: true });
    sec.addEventListener("touchmove", (e) => { const t = e.touches[0]; if (t) point(t.clientX, t.clientY); }, { passive: true });

    const tick = (now) => {
      if (!inView) return;
      const r = sec.getBoundingClientRect();
      let tx, ty;
      if (cx !== null && now - lastActive < 2800) {
        tx = cx - r.left; ty = cy - r.top;
      } else {
        const t = now / 1000;
        tx = r.width * (0.5 + 0.34 * Math.sin(t * 0.55));
        ty = r.height * (0.5 + 0.34 * Math.sin(t * 0.41 + 1.2));
      }
      x += (tx - x) * 0.14; y += (ty - y) * 0.14;
      sec.style.setProperty("--fx", `${x.toFixed(1)}px`);
      sec.style.setProperty("--fy", `${y.toFixed(1)}px`);
      raf = requestAnimationFrame(tick);
    };

    if ("IntersectionObserver" in window) {
      new IntersectionObserver((en) => {
        inView = en[0].isIntersecting;
        cancelAnimationFrame(raf);
        if (inView && !sec.classList.contains("is-lit")) raf = requestAnimationFrame(tick);
      }).observe(sec);
    }
    if (toggle) toggle.addEventListener("click", () => {
      cancelAnimationFrame(raf);
      if (inView && !sec.classList.contains("is-lit")) raf = requestAnimationFrame(tick);
    });
  });

  /* 9. Skills filter */
  const tabs = $$(".filter-tab");
  const cards = $$(".skill-card");
  tabs.forEach((tab) =>
    tab.addEventListener("click", () => {
      const f = tab.dataset.filter || "all";
      tabs.forEach((t) => {
        const on = t === tab;
        t.classList.toggle("is-active", on);
        t.setAttribute("aria-selected", String(on));
      });
      cards.forEach((c) => c.classList.toggle("is-hidden", !(f === "all" || c.dataset.category === f)));
    })
  );

  /* 10. Toast + email copy */
  const toastEl = $("#toast");
  let toastTimer;
  const toast = (msg) => {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    requestAnimationFrame(() => toastEl.classList.add("is-visible"));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("is-visible");
      setTimeout(() => (toastEl.hidden = true), 300);
    }, 2400);
  };

  const copyBtn = $("#copy-email-btn");
  const copyLabel = $("#copy-email-label");
  if (copyBtn && copyLabel) {
    let t;
    const fallbackCopy = (text) => {
      const field = document.createElement("textarea");
      field.value = text;
      field.setAttribute("readonly", "");
      field.style.position = "fixed";
      field.style.opacity = "0";
      document.body.appendChild(field);
      field.select();
      const copied = document.execCommand("copy");
      field.remove();
      return copied;
    };
    copyBtn.addEventListener("click", async () => {
      const email = copyBtn.dataset.email || EMAIL;
      let copied = false;
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(email);
          copied = true;
        } else {
          copied = fallbackCopy(email);
        }
      } catch {
        copied = fallbackCopy(email);
      }
      if (copied) {
        copyLabel.textContent = "Copied ✓";
        copyBtn.classList.add("is-copied");
        toast("Email copied to clipboard");
      } else {
        copyLabel.textContent = EMAIL;
        toast(EMAIL);
      }
      clearTimeout(t);
      t = setTimeout(() => { copyLabel.textContent = "Copy email"; copyBtn.classList.remove("is-copied"); }, 2200);
    });
  }

  /* 11. Contact form → opens the visitor's mail app */
  const form = $("#contact-form");
  const note = $("#form-note");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = form.elements.name;
      const msg = form.elements.message;
      let ok = true;
      [name, msg].forEach((f) => {
        const bad = !f.value.trim();
        f.classList.toggle("is-invalid", bad);
        if (bad) ok = false;
      });
      if (!ok) { if (note) note.textContent = "Please fill in your name and project details."; return; }
      const subject = encodeURIComponent(`Project enquiry from ${name.value.trim()}`);
      const body = encodeURIComponent(`${msg.value.trim()}\n\n— ${name.value.trim()}`);
      if (note) note.textContent = "Opening your email app…";
      window.location.href = `mailto:${EMAIL}?subject=${subject}&body=${body}`;
    });
    form.addEventListener("input", (e) => e.target.classList.remove("is-invalid"));
  }

  /* 12. Project modal */
  const modal = $("#project-modal");
  let lastTrigger = null;
  const openModal = (key, trigger) => {
    const d = PROJECTS[key];
    if (!modal || !d) return;
    lastTrigger = trigger || null;
    $("#modal-category").textContent = d.category;
    $("#modal-title").textContent = d.title;
    $("#modal-summary").textContent = d.summary;
    $("#modal-live-link").href = d.url;
    const ul = $("#modal-highlights");
    ul.innerHTML = "";
    d.highlights.forEach((p) => { const li = document.createElement("li"); li.textContent = p; ul.appendChild(li); });
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    const close = $(".project-modal__close", modal);
    if (close) close.focus();
  };
  const closeModal = () => {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = "";
    if (lastTrigger && lastTrigger.focus) lastTrigger.focus();
  };
  $$(".project-preview-btn").forEach((b) => b.addEventListener("click", () => openModal(b.dataset.project || "", b)));
  if (modal) $$("[data-close-modal]", modal).forEach((el) => el.addEventListener("click", closeModal));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      setMenu(false);
      closeModal();
      return;
    }
    if (e.key === "Tab" && modal && !modal.hidden) {
      const focusable = $$('button:not([disabled]), a[href]:not([tabindex="-1"])', modal)
        .filter((el) => !el.hidden);
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  /* 13. Back to top */
  $$('a[href="#top"]').forEach((a) =>
    a.addEventListener("click", (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    })
  );
})();
