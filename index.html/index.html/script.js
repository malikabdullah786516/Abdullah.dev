/**
 * Simple Luxury Developer Portfolio — Interactive Layer
 * Handles navigation, scroll progress, spotlight cards, project overview modal,
 * skill filtering, reveal animations, and clipboard toast feedback.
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

  const header = document.querySelector(".site-header");
  const scrollProgress = document.getElementById("scroll-progress");
  const menuToggle = document.querySelector(".menu-toggle");
  const mobileMenu = document.getElementById("mobile-menu");
  const navLinks = document.querySelectorAll(".nav-link");
  const sections = document.querySelectorAll("main section[id]");
  const filterTabs = document.querySelectorAll(".filter-tab");
  const skillCards = document.querySelectorAll(".skill-card");
  const spotlightCards = document.querySelectorAll(".spotlight-card");
  const copyBtn = document.getElementById("copy-email-btn");
  const copyLabel = document.getElementById("copy-email-label");
  const yearEl = document.getElementById("current-year");
  const toastEl = document.getElementById("toast");

  const modal = document.getElementById("project-modal");
  const modalCategory = document.getElementById("modal-category");
  const modalTitle = document.getElementById("modal-title");
  const modalSummary = document.getElementById("modal-summary");
  const modalHighlights = document.getElementById("modal-highlights");
  const modalLiveLink = document.getElementById("modal-live-link");
  const previewButtons = document.querySelectorAll(".project-preview-btn");

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* 1. Footer Year */
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* 2. Header Scroll State & Reading Progress Bar */
  const syncScrollUI = () => {
    const scrollY = window.scrollY;
    if (header) {
      header.classList.toggle("is-scrolled", scrollY > 24);
    }

    if (scrollProgress) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docHeight > 0 ? Math.min(Math.max(scrollY / docHeight, 0), 1) : 0;
      scrollProgress.style.transform = `scaleX(${ratio})`;
    }
  };

  syncScrollUI();
  window.addEventListener("scroll", syncScrollUI, { passive: true });

  /* 3. Mobile Drawer */
  const setMobileMenuOpen = (isOpen) => {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    mobileMenu.hidden = !isOpen;
  };

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener("click", () => {
      const expanded = menuToggle.getAttribute("aria-expanded") === "true";
      setMobileMenuOpen(!expanded);
    });

    mobileMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMobileMenuOpen(false));
    });

    document.addEventListener("click", (event) => {
      if (mobileMenu.hidden || !header) return;
      if (!header.contains(event.target)) {
        setMobileMenuOpen(false);
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 840 && !mobileMenu.hidden) {
        setMobileMenuOpen(false);
      }
    });
  }

  /* 4. Active Section Highlighting */
  if ("IntersectionObserver" in window && sections.length > 0 && navLinks.length > 0) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute("id");
          navLinks.forEach((link) => {
            const isMatch = link.getAttribute("href") === `#${id}`;
            link.classList.toggle("is-active", isMatch);
          });
        });
      },
      { rootMargin: "-42% 0px -48% 0px" }
    );

    sections.forEach((section) => navObserver.observe(section));
  }

  /* 5. Skills Category Filter */
  filterTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const filter = tab.dataset.filter || "all";

      filterTabs.forEach((item) => {
        const active = item === tab;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-selected", String(active));
      });

      skillCards.forEach((card) => {
        const matches = filter === "all" || card.dataset.category === filter;
        card.classList.toggle("is-hidden", !matches);
        if (matches) {
          card.classList.add("is-visible");
        }
      });
    });
  });

  /* 6. Scroll Reveal Animation */
  const revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealItems.length > 0 && !prefersReducedMotion) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.05, rootMargin: "0px" }
    );

    revealItems.forEach((el) => revealObserver.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add("is-visible"));
  }

  /* 7. Interactive Pointer Spotlight on Hover-Capable Devices */
  const hasFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (hasFinePointer && !prefersReducedMotion) {
    spotlightCards.forEach((card) => {
      card.addEventListener("pointermove", (event) => {
        const rect = card.getBoundingClientRect();
        const x = ((event.clientX - rect.left) / rect.width) * 100;
        const y = ((event.clientY - rect.top) / rect.height) * 100;
        card.style.setProperty("--mx", `${x.toFixed(1)}%`);
        card.style.setProperty("--my", `${y.toFixed(1)}%`);
      });
    });
  }

  /* 8. Toast Helper & Email Copy */
  let toastTimer = null;
  const showToast = (message) => {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    requestAnimationFrame(() => toastEl.classList.add("is-visible"));

    if (toastTimer) {
      clearTimeout(toastTimer);
    }
    toastTimer = window.setTimeout(() => {
      toastEl.classList.remove("is-visible");
      window.setTimeout(() => {
        toastEl.hidden = true;
      }, 260);
    }, 2400);
  };

  if (copyBtn && copyLabel) {
    let resetTimer = null;

    copyBtn.addEventListener("click", async () => {
      const email = copyBtn.dataset.email || "";
      if (!email) return;

      try {
        await navigator.clipboard.writeText(email);
        copyLabel.textContent = "Copied ✓";
        copyBtn.classList.add("is-copied");
        showToast("Email copied to clipboard");
      } catch {
        copyLabel.textContent = email;
        showToast(email);
      }

      if (resetTimer) {
        clearTimeout(resetTimer);
      }
      resetTimer = window.setTimeout(() => {
        copyLabel.textContent = "Copy email";
        copyBtn.classList.remove("is-copied");
      }, 2200);
    });
  }

  /* 9. Project Overview Modal */
  let lastTriggerEl = null;

  const openProjectModal = (key, triggerEl) => {
    const data = PROJECTS[key];
    if (!modal || !data) return;

    lastTriggerEl = triggerEl || null;
    if (modalCategory) modalCategory.textContent = data.category;
    if (modalTitle) modalTitle.textContent = data.title;
    if (modalSummary) modalSummary.textContent = data.summary;
    if (modalLiveLink) modalLiveLink.href = data.url;

    if (modalHighlights) {
      modalHighlights.innerHTML = "";
      data.highlights.forEach((point) => {
        const li = document.createElement("li");
        li.textContent = point;
        modalHighlights.appendChild(li);
      });
    }

    modal.hidden = false;
    document.body.style.overflow = "hidden";
    const closeBtn = modal.querySelector(".project-modal__close");
    if (closeBtn) closeBtn.focus();
  };

  const closeProjectModal = () => {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = "";
    if (lastTriggerEl && typeof lastTriggerEl.focus === "function") {
      lastTriggerEl.focus();
    }
  };

  previewButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      openProjectModal(btn.dataset.project || "", btn);
    });
  });

  if (modal) {
    modal.querySelectorAll("[data-close-modal]").forEach((el) => {
      el.addEventListener("click", closeProjectModal);
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    setMobileMenuOpen(false);
    closeProjectModal();
  });

  /* 10. Smooth Scroll Back to Top */
  document.querySelectorAll('a[href="#top"]').forEach((trigger) => {
    trigger.addEventListener("click", (event) => {
      event.preventDefault();
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? "auto" : "smooth"
      });
    });
  });
})();
