/* ============================================================
   MAIN — header behaviour, mobile nav, scroll reveal, the
   open/closed badge and the cookie notice
   ============================================================ */

(() => {
  "use strict";

  /* ---------- Header -------- */
  const header = document.getElementById("header");

  const onScroll = () => {
    header.classList.toggle("is-stuck", window.scrollY > 40);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- Mobile navigation ----------------------------- */
  const toggle = document.getElementById("nav-toggle");
  const nav = document.getElementById("nav");

  const closeNav = () => {
    nav.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Abrir menú de navegación");
  };

  toggle.addEventListener("click", () => {
    const open = toggle.getAttribute("aria-expanded") === "true";
    if (open) {
      closeNav();
    } else {
      nav.classList.add("is-open");
      toggle.setAttribute("aria-expanded", "true");
      toggle.setAttribute("aria-label", "Cerrar menú de navegación");
    }
  });

  // Close after tapping a link, and on Escape
  nav.addEventListener("click", (e) => {
    if (e.target.closest("a")) closeNav();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && nav.classList.contains("is-open")) {
      closeNav();
      toggle.focus();
    }
  });

  /* ---------- Active section in the nav --------------------- */
  const sections = [...document.querySelectorAll("main section[id]")];
  const navLinks = new Map(
    [...document.querySelectorAll(".nav__link")].map((a) => [a.getAttribute("href").slice(1), a])
  );

  if ("IntersectionObserver" in window && sections.length) {
    const spy = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          for (const link of navLinks.values()) link.removeAttribute("aria-current");
          navLinks.get(entry.target.id)?.setAttribute("aria-current", "true");
        }
      },
      // Trigger when a section crosses the upper third of the viewport.
      { rootMargin: "-35% 0px -60% 0px" }
    );
    sections.forEach((s) => spy.observe(s));
  }

  /* ---------- Scroll reveal --------------------------------- */
  const revealables = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window) {
    const revealer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry, i) => {
          if (!entry.isIntersecting) return;
          entry.target.style.transitionDelay = `${Math.min(i, 4) * 70}ms`;
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.1 }
    );
    revealables.forEach((el) => revealer.observe(el));
  } else {
    revealables.forEach((el) => el.classList.add("is-visible"));
  }

  /* ---------- Open / closed badge --------------------------- */

  const badge = document.getElementById("status-badge");
  const badgeText = document.getElementById("status-text");

  const toMinutes = (hhmm) => {
    const [h, m] = hhmm.split(":").map(Number);
    return h * 60 + m;
  };

  const pad = (n) => String(n).padStart(2, "0");

  /** Returns { open, nextOpen } for `now` given the weekly schedule. */
  function evaluate(schedule, now) {
    const day = now.getDay();
    const minutes = now.getHours() * 60 + now.getMinutes();

    const yesterday = (day + 6) % 7;

    for (const [d, offset] of [[day, 0], [yesterday, 1440]]) {
      for (const [from, to] of schedule[d]?.tramos || []) {
        const start = toMinutes(from);
        let end = toMinutes(to);
        if (end <= start) end += 1440;
        const t = minutes + offset;
        if (t >= start && t < end) return { open: true, closesAt: to };
      }
    }

    // Not open — find the next opening time within the coming week
    for (let i = 0; i < 8; i++) {
      const d = (day + i) % 7;
      for (const [from] of schedule[d]?.tramos || []) {
        if (i === 0 && toMinutes(from) <= minutes) continue;
        return {
          open: false,
          nextDay: i === 0 ? "hoy" : i === 1 ? "mañana" : `el ${schedule[d].nombre.toLowerCase()}`,
          nextAt: from
        };
      }
    }
    return { open: false };
  }

  fetch("data/site.json")
    .then((res) => res.json())
    .then((site) => {
      // Highlight today's row in the hours table.
      const today = new Date().getDay();
      document.querySelector(`.hours tr[data-day="${today}"]`)?.setAttribute("data-today", "");

      if (!badge) return;
      const state = evaluate(site.horario, new Date());

      if (state.open) {
        badge.dataset.state = "open";
        badgeText.textContent = `Abierto ahora · cerramos a las ${state.closesAt}`;
      } else if (state.nextAt) {
        badge.dataset.state = "closed";
        badgeText.textContent = `Cerrado · abrimos ${state.nextDay} a las ${state.nextAt}`;
      } else {
        badge.dataset.state = "closed";
        badgeText.textContent = "Cerrado ahora mismo";
      }
    })
    .catch((err) => {
      console.error("[main] No se pudo cargar site.json:", err);
      // Leave the badge in its neutral state rather than lying about hours.
      if (badgeText) badgeText.textContent = "Consulta nuestro horario";
    });

  /* ---------- Cookie notice --------------------------------- */

  const cookies = document.getElementById("cookies");
  const KEY = "espiga:cookies-ok";

  try {
    if (cookies && localStorage.getItem(KEY) !== "1") {
      cookies.hidden = false;
    }
  } catch {
    // localStorage blocked (private mode)
  }

  document.getElementById("cookies-accept")?.addEventListener("click", () => {
    cookies.hidden = true;
    try { localStorage.setItem(KEY, "1"); } catch {}
  });

  /* ---------- Footer year ----------------------------------- */
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
})();
