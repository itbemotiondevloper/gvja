document.addEventListener("DOMContentLoaded", () => {
  const toggle = document.getElementById("menuToggle");
  const mobileNav = document.getElementById("mobileNav");
  if (toggle && mobileNav) {
    toggle.addEventListener("click", () => {
      mobileNav.classList.toggle("open");
    });
  }

  // Testimonials marquee pause/play control
  const quotesToggle = document.getElementById("quotesToggle");
  const quotesMarquee = document.getElementById("quotesMarquee");
  if (quotesToggle && quotesMarquee) {
    quotesToggle.addEventListener("click", () => {
      const paused = quotesMarquee.classList.toggle("is-paused");
      quotesToggle.textContent = paused ? "Play" : "Pause";
    });
  }

  // Header elevation & scroll-progress fallback (rAF-throttled for smooth 60/120fps scroll)
  const header = document.querySelector(".site-header");
  const progressBar = document.querySelector(".scroll-progress");
  const supportsScrollTimeline = CSS.supports("animation-timeline: scroll()");

  let scrollTicking = false;
  const updateScrollState = () => {
    scrollTicking = false;
    if (header) {
      header.classList.toggle("is-scrolled", window.scrollY > 12);
    }
    if (progressBar && !supportsScrollTimeline) {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = maxScroll > 0 ? Math.min(window.scrollY / maxScroll, 1) : 0;
      progressBar.style.transform = `scaleX(${ratio})`;
    }
  };

  window.addEventListener(
    "scroll",
    () => {
      if (!scrollTicking) {
        scrollTicking = true;
        requestAnimationFrame(updateScrollState);
      }
    },
    { passive: true }
  );
  updateScrollState();

  // Subtle one-shot scroll reveal (never stalls tall sections mid-fade)
  const prefersMotion = window.matchMedia("(prefers-reduced-motion: no-preference)").matches;
  if (prefersMotion) {
    document.documentElement.classList.add("js-reveal");
    const revealTargets = document.querySelectorAll("[data-reveal]");
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
    );
    revealTargets.forEach((el) => revealObserver.observe(el));
  }

  // Animated stats counters
  const counters = document.querySelectorAll(".counting");
  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        animateCounter(entry.target);
        counterObserver.unobserve(entry.target);
      });
    },
    { threshold: 0.4 }
  );
  counters.forEach((el) => counterObserver.observe(el));

  // Team scroll-driven + clickable roster switcher
  const teamScrolly = document.getElementById("teamScrolly");
  const teamTabs = document.querySelectorAll(".team-tab");
  const teamPanels = document.querySelectorAll(".team-panel");
  if (teamTabs.length && teamPanels.length) {
    let activeMember = 0;

    const setActiveMember = (idx) => {
      if (idx === activeMember && teamPanels[idx]?.classList.contains("is-active")) return;
      activeMember = idx;
      teamTabs.forEach((t, i) => {
        const active = i === idx;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", active ? "true" : "false");
      });
      teamPanels.forEach((p, i) => {
        p.classList.toggle("is-active", i === idx);
      });
    };

    teamTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const idx = Number(tab.dataset.member);
        if (teamScrolly && window.innerWidth > 980) {
          const rect = teamScrolly.getBoundingClientRect();
          const scrollyTop = window.scrollY + rect.top;
          const scrollable = teamScrolly.offsetHeight - window.innerHeight;
          const targetY = scrollyTop + (idx / teamTabs.length) * scrollable + 10;
          window.scrollTo({ top: targetY, behavior: "smooth" });
        } else {
          setActiveMember(idx);
        }
      });
    });

    if (teamScrolly) {
      let teamTicking = false;
      const syncTeamOnScroll = () => {
        teamTicking = false;
        if (window.innerWidth <= 980) return;
        const rect = teamScrolly.getBoundingClientRect();
        const headerOffset = 110;
        const scrollable = teamScrolly.offsetHeight - window.innerHeight + headerOffset;
        if (scrollable <= 0) return;
        const progress = Math.min(Math.max((headerOffset - rect.top) / scrollable, 0), 0.9999);
        const idx = Math.floor(progress * teamTabs.length);
        setActiveMember(idx);
      };

      window.addEventListener(
        "scroll",
        () => {
          if (!teamTicking) {
            teamTicking = true;
            requestAnimationFrame(syncTeamOnScroll);
          }
        },
        { passive: true }
      );
      syncTeamOnScroll();
    }
  }

  // Services bento filter & detail modal
  const filterPills = document.querySelectorAll(".filter-pill");
  const serviceCards = document.querySelectorAll(".service-card");
  const serviceDialog = document.getElementById("serviceDialog");
  const dialogNum = document.getElementById("dialogNum");
  const dialogTitle = document.getElementById("dialogTitle");
  const dialogBody = document.getElementById("dialogBody");
  const dialogClose = document.getElementById("dialogClose");

  if (filterPills.length && serviceCards.length) {
    filterPills.forEach((pill) => {
      pill.addEventListener("click", () => {
        const cat = pill.dataset.filter;
        filterPills.forEach((p) => p.classList.remove("is-active"));
        pill.classList.add("is-active");
        serviceCards.forEach((card) => {
          const match = cat === "all" || card.dataset.category === cat;
          card.classList.toggle("is-hidden", !match);
        });
      });
    });
  }

  const openServiceModal = (card) => {
    if (!serviceDialog || !card) return;
    dialogNum.textContent = card.dataset.num || "";
    dialogTitle.textContent = card.querySelector("h3")?.textContent || "";
    const detail = card.querySelector(".service-detail-data");
    dialogBody.innerHTML = detail ? detail.innerHTML : "";
    serviceDialog.showModal();
  };

  serviceCards.forEach((card) => {
    card.addEventListener("click", () => openServiceModal(card));
  });

  if (dialogClose && serviceDialog) {
    dialogClose.addEventListener("click", () => serviceDialog.close());
    serviceDialog.addEventListener("click", (e) => {
      if (e.target === serviceDialog) serviceDialog.close();
    });
  }

  const params = new URLSearchParams(window.location.search);
  const serviceIndex = params.get("service");
  if (serviceIndex !== null) {
    const targetCard = serviceCards[Number(serviceIndex)];
    if (targetCard) {
      const listSection = document.getElementById("servicesList");
      if (listSection) listSection.scrollIntoView({ behavior: "smooth", block: "start" });
      openServiceModal(targetCard);
    }
  }
});

function animateCounter(el) {
  const target = parseInt(el.dataset.target, 10);
  if (!window.matchMedia("(prefers-reduced-motion: no-preference)").matches) {
    el.textContent = target.toLocaleString("en-IN");
    return;
  }
  let current = 0;
  const duration = 1600;
  const step = (target / duration) * 16;
  const timer = setInterval(() => {
    current = Math.min(current + step, target);
    el.textContent = Math.floor(current).toLocaleString("en-IN");
    if (current >= target) {
      el.textContent = target.toLocaleString("en-IN");
      clearInterval(timer);
    }
  }, 16);
}

function handleSubmit(btn) {
  btn.textContent = "Sending...";
  btn.disabled = true;
  setTimeout(() => {
    btn.textContent = "Inquiry Sent ✓";
    btn.style.background = "var(--orange)";
    btn.style.color = "#fff";
  }, 1400);
}
