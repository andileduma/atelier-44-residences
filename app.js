/* ==========================================================================
   Atelier 44 Residences — GSAP + Lenis Motion Matrix & Blueprint 04 Engine
   ========================================================================== */

(function () {
  "use strict";

  const prefersReducedMotion =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------------
     1. Lenis Smooth Scroll + GSAP ScrollTrigger Sync
     ------------------------------------------------------------------------ */
  let lenis = null;

  if (typeof Lenis !== "undefined" && !prefersReducedMotion) {
    lenis = new Lenis({
      lerp: 0.085,
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true
    });

    if (typeof gsap !== "undefined" && typeof ScrollTrigger !== "undefined") {
      gsap.registerPlugin(ScrollTrigger);
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
      });
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (time) => {
        lenis.raf(time);
        requestAnimationFrame(raf);
      };
      requestAnimationFrame(raf);
    }
  } else if (typeof gsap !== "undefined" && typeof ScrollTrigger !== "undefined") {
    gsap.registerPlugin(ScrollTrigger);
  }

  /* Smooth anchor scrolling */
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (e) => {
      const targetId = anchor.getAttribute("href");
      if (!targetId || targetId === "#") return;
      const targetEl = document.querySelector(targetId);
      if (!targetEl) return;
      e.preventDefault();
      if (lenis) {
        lenis.scrollTo(targetEl, { duration: 1.15 });
      } else {
        targetEl.scrollIntoView({ behavior: "smooth" });
      }
    });
  });

  /* ------------------------------------------------------------------------
     2. Floating Editorial Header (Hide on Scroll Down, Reveal on Scroll Up)
     ------------------------------------------------------------------------ */
  const header = document.querySelector(".site-header");
  let lastScrollY = window.scrollY || 0;

  if (header) {
    const updateHeader = () => {
      const currentY = window.scrollY || 0;
      if (currentY > 40) {
        header.classList.add("is-scrolled");
      } else {
        header.classList.remove("is-scrolled");
      }

      if (currentY > 140 && currentY > lastScrollY + 6) {
        header.classList.add("is-hidden");
      } else if (currentY < lastScrollY - 4 || currentY <= 40) {
        header.classList.remove("is-hidden");
      }
      lastScrollY = currentY;
    };

    window.addEventListener("scroll", updateHeader, { passive: true });
    updateHeader();
  }

  /* Mobile Drawer */
  const menuOpenBtn = document.querySelector("[data-menu-open]");
  const menuCloseBtn = document.querySelector("[data-menu-close]");
  const mobileDrawer = document.querySelector("[data-mobile-drawer]");

  if (menuOpenBtn && mobileDrawer) {
    const closeDrawer = () => {
      mobileDrawer.classList.remove("is-open");
      mobileDrawer.setAttribute("aria-hidden", "true");
      menuOpenBtn.setAttribute("aria-expanded", "false");
      if (lenis) lenis.start();
    };

    menuOpenBtn.addEventListener("click", () => {
      mobileDrawer.classList.add("is-open");
      mobileDrawer.setAttribute("aria-hidden", "false");
      menuOpenBtn.setAttribute("aria-expanded", "true");
      if (lenis) lenis.stop();
    });

    if (menuCloseBtn) {
      menuCloseBtn.addEventListener("click", closeDrawer);
    }

    mobileDrawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeDrawer);
    });
  }

  /* ------------------------------------------------------------------------
     3. GSAP Hero Diagonal Polygon-Wipe + Mandatory Reveal Hooks
     ------------------------------------------------------------------------ */
  if (typeof gsap !== "undefined" && !prefersReducedMotion) {
    const heroWipe = document.querySelector('[data-gsap="hero-wipe"]');
    if (heroWipe) {
      gsap.fromTo(
        heroWipe,
        { clipPath: "polygon(0 0, 0 0, 0 100%, 0 100%)" },
        {
          clipPath: "polygon(0 0, 100% 0, 100% 100%, 0 100%)",
          duration: 1.0,
          ease: "power2.out",
          clearProps: "clipPath"
        }
      );
    }

    const heroKenBurns = document.querySelector('[data-gsap="hero-ken-burns"]');
    if (heroKenBurns) {
      gsap.fromTo(
        heroKenBurns,
        { scale: 1.1 },
        { scale: 1.0, duration: 1.8, ease: "expo.out" }
      );
    }

    if (typeof ScrollTrigger !== "undefined") {
      gsap.utils.toArray('[data-gsap="reveal-text"]').forEach((elem) => {
        gsap.from(elem, {
          scrollTrigger: {
            trigger: elem,
            start: "top 85%",
            once: true
          },
          y: 24,
          autoAlpha: 0,
          duration: 0.75,
          ease: "power3.out",
          clearProps: "transform,opacity,visibility"
        });
      });

      gsap.utils.toArray('[data-gsap="reveal-image"]').forEach((elem) => {
        gsap.from(elem, {
          scrollTrigger: {
            trigger: elem,
            start: "top 85%",
            once: true
          },
          scale: 1.06,
          autoAlpha: 0,
          duration: 1.1,
          ease: "expo.out",
          clearProps: "transform,opacity,visibility"
        });
      });
    }
  }

  /* ------------------------------------------------------------------------
     4. 02 Identify — "24 Hours in the Precinct" Pinned 100vh Split Scrollytelling
     ------------------------------------------------------------------------ */
  const chaptersData = [
    {
      time: "07:00",
      title: "Espresso & Gym",
      caption:
        "Move from the lift straight into artisan coffee, lap-pool mornings, and sunlit studio training.",
      journeyLabel: "Life in the Precinct",
      journeyHref: "./life-in-the-precinct.html"
    },
    {
      time: "09:30",
      title: "Fibre Work Booths",
      caption:
        "Take uninterrupted calls from acoustic booths powered by dual fibre and silent solar backup.",
      journeyLabel: "Explore Residences",
      journeyHref: "./residences.html"
    },
    {
      time: "17:30",
      title: "Rooftop Sundowners",
      caption:
        "Watch coastal light fade across the sky deck while the piazza hums softly below.",
      journeyLabel: "Penthouse Collection",
      journeyHref: "./penthouse-collection.html"
    },
    {
      time: "20:00",
      title: "Biometric Security",
      caption:
        "Lock your door for the weekend with lift-to-floor biometrics, concierge parcels, and managed care.",
      journeyLabel: "Ownership & Yield",
      journeyHref: "./ownership-yield.html"
    }
  ];

  const dayStage = document.querySelector("[data-precinct-day]");
  if (dayStage) {
    const tabBtns = Array.from(dayStage.querySelectorAll("[data-chapter-tab]"));
    const slides = Array.from(dayStage.querySelectorAll("[data-chapter-img]"));
    const timeEl = dayStage.querySelector("[data-chapter-time]");
    const titleEl = dayStage.querySelector("[data-chapter-title]");
    const captionEl = dayStage.querySelector("[data-chapter-caption]");
    const linkEl = dayStage.querySelector("[data-chapter-link]");
    const narrativeBox = dayStage.querySelector("[data-chapter-narrative]");
    let currentChapter = 0;

    const setChapter = (index, animate) => {
      if (index < 0 || index >= chaptersData.length) return;
      if (index === currentChapter && animate) return;
      currentChapter = index;
      const item = chaptersData[index];

      tabBtns.forEach((btn, i) => {
        const active = i === index;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-selected", active ? "true" : "false");
      });

      slides.forEach((img, i) => {
        img.classList.toggle("is-active", i === index);
      });

      const applyCopy = () => {
        if (timeEl) timeEl.textContent = item.time;
        if (titleEl) titleEl.textContent = item.title;
        if (captionEl) captionEl.textContent = item.caption;
        if (linkEl) {
          linkEl.textContent = item.journeyLabel;
          linkEl.setAttribute("href", item.journeyHref);
        }
      };

      if (animate && typeof gsap !== "undefined" && narrativeBox && !prefersReducedMotion) {
        applyCopy();
        gsap.fromTo(
          narrativeBox,
          { y: 12, autoAlpha: 0.2 },
          { y: 0, autoAlpha: 1, duration: 0.6, ease: "power3.out", overwrite: true }
        );
      } else {
        applyCopy();
      }
    };

    tabBtns.forEach((btn, i) => {
      btn.addEventListener("click", () => setChapter(i, true));
    });

    setChapter(0, false);

    if (typeof gsap !== "undefined" && typeof ScrollTrigger !== "undefined" && !prefersReducedMotion) {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px)", () => {
        ScrollTrigger.create({
          trigger: dayStage,
          start: "top top",
          end: "+=220%",
          pin: true,
          scrub: 0.8,
          onUpdate: (self) => {
            const idx = Math.min(
              chaptersData.length - 1,
              Math.floor(self.progress * chaptersData.length)
            );
            setChapter(idx, true);
          }
        });
      });
    }
  }

  /* ------------------------------------------------------------------------
     5. 04 Explore — Interactive Building Elevation Level Picker
     ------------------------------------------------------------------------ */
  const levelsData = [
    {
      code: "L1",
      name: "Garden Terrazas L1",
      sunOrientation: "Filtered morning sun across planted courtyards",
      caption:
        "Deep private terraces open onto landscaped greenery with direct access to the pet courtyard and wellness lounge.",
      image: "./images/level-garden-terrace.jpg",
      alt: "Garden Terrazas Level 1 residence opening onto a planted travertine terrace"
    },
    {
      code: "L2–L4",
      name: "Mid-Level Suites L2–L4",
      sunOrientation: "Balanced north-east daylight and cross-breezes",
      caption:
        "Elevated above street sound with full-height glazing, recessed dining balconies, and effortless lift access.",
      image: "./images/level-corner-suite.jpg",
      alt: "Mid-Level Corner Suite with floor-to-ceiling glazing and recessed balcony"
    },
    {
      code: "L5",
      name: "Penthouse Collection L5",
      sunOrientation: "Uninterrupted dawn-to-dusk coastal horizon light",
      caption:
        "Single-level sky residences with private lift lobbies, wrap-around entertaining terraces, and quiet rooftop proximity.",
      image: "./images/level-sky-penthouse.jpg",
      alt: "Penthouse Collection Level 5 wrap-around coastal horizon terrace"
    }
  ];

  const elevationRoot = document.querySelector("[data-elevation-picker]");
  if (elevationRoot) {
    const levelBtns = Array.from(elevationRoot.querySelectorAll("[data-level-btn]"));
    const imgEl = elevationRoot.querySelector("[data-level-img]");
    const codeEl = elevationRoot.querySelector("[data-level-code]");
    const sunEl = elevationRoot.querySelector("[data-level-sun]");
    const captionEl = elevationRoot.querySelector("[data-level-caption]");

    const selectLevel = (index, animate) => {
      const item = levelsData[index];
      if (!item) return;

      levelBtns.forEach((btn, i) => {
        const active = i === index;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", active ? "true" : "false");
      });

      if (imgEl) {
        imgEl.src = item.image;
        imgEl.alt = item.alt;
        if (animate && typeof gsap !== "undefined" && !prefersReducedMotion) {
          gsap.fromTo(
            imgEl,
            { scale: 1.04, autoAlpha: 0.25 },
            { scale: 1.0, autoAlpha: 1, duration: 0.65, ease: "expo.out", overwrite: true }
          );
        }
      }

      if (codeEl) codeEl.textContent = item.code;
      if (sunEl) sunEl.textContent = item.sunOrientation;
      if (captionEl) captionEl.textContent = item.caption;
    };

    levelBtns.forEach((btn, i) => {
      btn.addEventListener("click", () => selectLevel(i, true));
    });

    selectLevel(0, false);
  }

  /* ------------------------------------------------------------------------
     6. 06 Consider — Hardware-Accelerated Horizontal 70/30 Residence Carousel
     ------------------------------------------------------------------------ */
  const carouselRoot = document.querySelector("[data-residence-carousel]");
  if (carouselRoot) {
    const track = carouselRoot.querySelector("[data-carousel-track]");
    const slides = Array.from(carouselRoot.querySelectorAll("[data-carousel-slide]"));
    const prevBtn = carouselRoot.querySelector("[data-carousel-prev]");
    const nextBtn = carouselRoot.querySelector("[data-carousel-next]");
    const dots = Array.from(carouselRoot.querySelectorAll("[data-carousel-dot]"));
    const counterEl = carouselRoot.querySelector("[data-carousel-counter]");
    let activeSlide = 0;

    const updateCarousel = (index) => {
      activeSlide = (index + slides.length) % slides.length;
      if (track) {
        track.style.transform = `translate3d(-${activeSlide * 100}%, 0, 0)`;
      }
      dots.forEach((dot, i) => {
        dot.classList.toggle("is-active", i === activeSlide);
        dot.setAttribute("aria-current", i === activeSlide ? "true" : "false");
      });
      if (counterEl) {
        counterEl.textContent = `0${activeSlide + 1} / 0${slides.length}`;
      }
    };

    if (prevBtn) prevBtn.addEventListener("click", () => updateCarousel(activeSlide - 1));
    if (nextBtn) nextBtn.addEventListener("click", () => updateCarousel(activeSlide + 1));
    dots.forEach((dot, i) => dot.addEventListener("click", () => updateCarousel(i)));
    updateCarousel(0);
  }

  /* ------------------------------------------------------------------------
     7. 09 Act — 4-Step One-Question-at-a-Time Show-Apartment Flow
     ------------------------------------------------------------------------ */
  const flowRoot = document.querySelector("[data-viewing-flow]");
  if (flowRoot) {
    const flowQuestions = [
      {
        id: "usage",
        prompt: "How will you use your residence?",
        options: [
          { label: "Full-Time Effortless Home", deskKey: "ownerOccupier" },
          { label: "City Base & Travel Lock-Up", deskKey: "ownerOccupier" },
          { label: "Managed Yield Investment", deskKey: "investor" }
        ]
      },
      {
        id: "collection",
        prompt: "Which apartment collection suits you best?",
        options: [
          { label: "1-Bedroom Executive Suite" },
          { label: "2-Bedroom Corner Apartment" },
          { label: "3-Bedroom Garden or Penthouse Residence" }
        ]
      },
      {
        id: "timing",
        prompt: "When suits you to step inside the show apartment?",
        options: [
          { label: "Weekday Lunchtime or After-Work (17:00)" },
          { label: "Saturday Morning Show-Unit Tour" },
          { label: "Send Virtual Walkthrough & Floorplans First" }
        ]
      },
      {
        id: "contact",
        prompt: "Where should we confirm your private visit?",
        submitLabel: "Confirm Show-Apartment Visit"
      }
    ];

    const confirmations = {
      ownerOccupier: {
        deskName: "Precinct Lifestyle Sales Advisor",
        message:
          "Your private show-apartment visit is received, and our Precinct Lifestyle Sales Advisor will confirm your time within minutes. We have prepared your selected residences along with a calm walk through the co-working lounge and piazza.",
        readinessTitle: "Pre-Viewing Readiness Summary",
        readinessPoints: [
          "Show-unit tour paired with the co-working library, wellness club, and rooftop deck.",
          "Clear overview of 2-bay basement parking, board/bike storerooms, and small-pet rules.",
          "Full walk-through of solar backup power, dual fibre, and 48-hour water continuity."
        ]
      },
      investor: {
        deskName: "Investment & Managed Letting Desk",
        message:
          "Your briefing request is confirmed with our Investment & Managed Letting Desk, who will reach out shortly with your requested floorplans. Everything is prepared for a clear, factual review of precinct demand and governance.",
        readinessTitle: "Pre-Viewing Readiness Summary",
        readinessPoints: [
          "One-page levy schedule and transparent STSMA reserve-fund maintenance summary.",
          "Clear breakdown of compliant body corporate letting rules protecting resident quietude.",
          "Current corporate occupancy trends and turnkey on-site letting management overview."
        ]
      }
    };

    const counterEl = flowRoot.querySelector("[data-flow-counter]");
    const backBtn = flowRoot.querySelector("[data-flow-back]");
    const bodyEl = flowRoot.querySelector("[data-flow-body]");

    const state = {
      index: 0,
      usage: "",
      deskKey: "ownerOccupier",
      collection: "",
      timing: "",
      fullName: "",
      contactDetail: "",
      submitted: false
    };

    const params = new URLSearchParams(window.location.search);
    const prefillUse = params.get("use");
    if (prefillUse) {
      const matched = flowQuestions[0].options.find(
        (opt) => opt.label.toLowerCase() === prefillUse.toLowerCase()
      );
      if (matched) {
        state.usage = matched.label;
        state.deskKey = matched.deskKey;
        state.index = 1;
      }
    }

    const animateStage = () => {
      if (typeof gsap !== "undefined" && bodyEl && !prefersReducedMotion) {
        gsap.fromTo(
          bodyEl,
          { y: 14, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.35, ease: "power3.out", overwrite: true }
        );
      }
    };

    const renderFlow = (shouldAnimate) => {
      if (!bodyEl) return;

      if (state.submitted) {
        const conf = confirmations[state.deskKey] || confirmations.ownerOccupier;
        if (counterEl) counterEl.textContent = conf.deskName;
        if (backBtn) backBtn.hidden = true;

        bodyEl.innerHTML = `
          <h3 class="type-subhead text-alabaster">${conf.deskName}</h3>
          <p class="type-body text-alabaster mt-6">${conf.message}</p>
          <p class="type-micro text-copper-dark mt-8">${conf.readinessTitle}</p>
          <ul class="readiness-list">
            ${conf.readinessPoints.map((pt) => `<li class="type-caption">${pt}</li>`).join("")}
          </ul>
        `;
        if (shouldAnimate) animateStage();
        return;
      }

      const q = flowQuestions[state.index];
      if (counterEl) counterEl.textContent = `0${state.index + 1} / 0${flowQuestions.length}`;
      if (backBtn) backBtn.hidden = state.index === 0;

      if (q.options) {
        const selectedVal = state[q.id];
        bodyEl.innerHTML = `
          <h3 class="type-subhead text-alabaster">${q.prompt}</h3>
          <div class="flow-options" role="group" aria-label="${q.prompt}">
            ${q.options
              .map(
                (opt, i) => `
                  <button type="button" class="flow-option-btn ${
                    selectedVal === opt.label ? "is-selected" : ""
                  }" data-flow-opt="${i}">
                    <span>${opt.label}</span>
                    <span class="type-micro-compact" aria-hidden="true">&rarr;</span>
                  </button>
                `
              )
              .join("")}
          </div>
        `;

        bodyEl.querySelectorAll("[data-flow-opt]").forEach((btn) => {
          btn.addEventListener("click", () => {
            const idx = Number(btn.getAttribute("data-flow-opt"));
            const opt = q.options[idx];
            state[q.id] = opt.label;
            if (opt.deskKey) state.deskKey = opt.deskKey;
            state.index += 1;
            renderFlow(true);
          });
        });
      } else {
        bodyEl.innerHTML = `
          <h3 class="type-subhead text-alabaster">${q.prompt}</h3>
          <form class="flow-field-group" data-flow-form novalidate>
            <div class="flow-field">
              <label for="flow-full-name" class="type-micro-compact text-dark-muted">Full Name</label>
              <input id="flow-full-name" name="fullName" type="text" class="flow-input" placeholder="Your name" value="${state.fullName}" required />
            </div>
            <div class="flow-field">
              <label for="flow-contact-detail" class="type-micro-compact text-dark-muted">Mobile / WhatsApp or Email</label>
              <input id="flow-contact-detail" name="contactDetail" type="text" class="flow-input" placeholder="Phone number or email address" value="${state.contactDetail}" required />
            </div>
            <p class="type-caption flow-error" data-flow-error hidden></p>
            <div>
              <button type="submit" class="btn-pill btn-copper-solid">${q.submitLabel}</button>
            </div>
          </form>
        `;

        const form = bodyEl.querySelector("[data-flow-form]");
        const errorEl = bodyEl.querySelector("[data-flow-error]");

        if (form) {
          form.addEventListener("submit", (e) => {
            e.preventDefault();
            const nameVal = form.elements.fullName.value.trim();
            const contactVal = form.elements.contactDetail.value.trim();
            state.fullName = nameVal;
            state.contactDetail = contactVal;

            const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactVal);
            const isValidPhone = contactVal.replace(/[^\d]/g, "").length >= 8;

            if (nameVal.length < 2 || (!isValidEmail && !isValidPhone)) {
              if (errorEl) {
                errorEl.textContent =
                  "Please enter your name and a valid mobile number or email address.";
                errorEl.hidden = false;
              }
              return;
            }

            state.submitted = true;
            renderFlow(true);
          });
        }
      }

      if (shouldAnimate) animateStage();
    };

    if (backBtn) {
      backBtn.addEventListener("click", () => {
        if (state.index > 0 && !state.submitted) {
          state.index -= 1;
          renderFlow(true);
        }
      });
    }

    renderFlow(false);
  }

  /* Refresh ScrollTrigger after all images settle */
  window.addEventListener("load", () => {
    if (typeof ScrollTrigger !== "undefined") {
      ScrollTrigger.refresh();
    }
  });
})();