/* ============================================================
   MENU — renders the carta from data/menu.json into #menu-root.
   ============================================================ */

(() => {
  "use strict";

  const root = document.getElementById("menu-root");
  if (!root) return;

  const src = root.dataset.src || "data/menu.json";

  /** Escapes user/CMS-supplied text before it goes into innerHTML. */
  const esc = (str) =>
    String(str ?? "").replace(/[&<>"']/g, (ch) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[ch]);

  /** 9.5 -> "9,50 €" */
  const price = (value) =>
    new Intl.NumberFormat("es-ES", {
      style: "currency",
      currency: "EUR",
      minimumFractionDigits: 2
    }).format(value);

  const ALERGENO_LABEL = {
    gluten: "Gluten",
    lacteos: "Lácteos",
    huevo: "Huevo",
    pescado: "Pescado",
    moluscos: "Moluscos",
    crustaceos: "Crustáceos",
    "frutos-secos": "Frutos secos",
    soja: "Soja",
    sulfitos: "Sulfitos"
  };

  function dishHTML(dish) {
    const tags = [];

    if (dish.destacado) tags.push('<span class="tag tag--star">★ El favorito</span>');
    if (dish.vegetariano) tags.push('<span class="tag tag--veg">Vegetariano</span>');
    for (const a of dish.alergenos || []) {
      tags.push(`<span class="tag">${esc(ALERGENO_LABEL[a] || a)}</span>`);
    }

    const unit = dish.unidad ? ` <small>/ ${esc(dish.unidad)}</small>` : "";

    return `
      <li class="dish">
        <h4 class="dish__name">${esc(dish.nombre)}</h4>
        <p class="dish__price">${price(dish.precio)}${unit}</p>
        ${dish.descripcion ? `<p class="dish__desc">${esc(dish.descripcion)}</p>` : ""}
        ${tags.length ? `<div class="dish__tags">${tags.join("")}</div>` : ""}
      </li>`;
  }

  function render(data) {
    const cats = data.categorias || [];
    if (!cats.length) {
      root.innerHTML = '<p class="menu-error">La carta no está disponible ahora mismo.</p>';
      return;
    }

    const tabs = cats.map((cat, i) => `
      <button class="menu-tab"
              type="button"
              role="tab"
              id="tab-${esc(cat.id)}"
              aria-controls="panel-${esc(cat.id)}"
              aria-selected="${i === 0}"
              tabindex="${i === 0 ? 0 : -1}">${esc(cat.nombre)}</button>
    `).join("");

    const panels = cats.map((cat, i) => `
      <div class="menu-panel"
           role="tabpanel"
           id="panel-${esc(cat.id)}"
           aria-labelledby="tab-${esc(cat.id)}"
           tabindex="0"
           ${i === 0 ? "" : "hidden"}>
        ${cat.descripcion ? `<p class="menu-panel__intro">${esc(cat.descripcion)}</p>` : ""}
        <ul class="dish-list">
          ${(cat.platos || []).map(dishHTML).join("")}
        </ul>
      </div>
    `).join("");

    root.innerHTML = `
      <div class="menu-tabs" role="tablist" aria-label="Categorías de la carta">${tabs}</div>
      ${panels}
      ${data.avisoAlergenos ? `<p class="menu-note">${esc(data.avisoAlergenos)}</p>` : ""}
    `;

    wireTabs();
  }

  /** Tab behaviour with arrow-key support */
  function wireTabs() {
    const tabs = [...root.querySelectorAll('[role="tab"]')];

    const select = (tab) => {
      for (const t of tabs) {
        const on = t === tab;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
      }
    };

    root.querySelector('[role="tablist"]').addEventListener("click", (e) => {
      const tab = e.target.closest('[role="tab"]');
      if (tab) select(tab);
    });

    root.querySelector('[role="tablist"]').addEventListener("keydown", (e) => {
      const current = tabs.indexOf(document.activeElement);
      if (current === -1) return;

      const moves = { ArrowRight: 1, ArrowLeft: -1, Home: -Infinity, End: Infinity };
      if (!(e.key in moves)) return;

      e.preventDefault();
      const step = moves[e.key];
      const next =
        step === -Infinity ? 0 :
        step === Infinity ? tabs.length - 1 :
        (current + step + tabs.length) % tabs.length;

      tabs[next].focus();
      select(tabs[next]);
    });
  }

  fetch(src)
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    })
    .then(render)
    .catch((err) => {
      console.error("[menu] No se pudo cargar la carta:", err);
      root.innerHTML = `
        <p class="menu-error">
          No se ha podido cargar la carta.<br>
          <small>Si estás abriendo el archivo con doble clic, ábrelo desde un servidor
          local (ver README) — <code>fetch()</code> no funciona sobre <code>file://</code>.</small>
        </p>`;
    });
})();
