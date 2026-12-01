/* Sapphire Enterprise — shared site runtime.
   Renders header/footer, search (⌘K), quote list, toasts, shaders and scroll reveals.
   Page-specific logic lives in js/pages/*.js and uses the helpers exported on window.S. */
(function () {
  "use strict";
  document.documentElement.classList.remove("no-js");

  const DATA = window.SAPPHIRE_DATA;
  const products = DATA.products;
  const families = DATA.families;
  const byId = new Map(products.map((p) => [p.id, p]));
  const familyBySlug = new Map(families.map((f) => [f.slug, f]));

  const CONTACT = {
    phone: "+91 83479 17271",
    phoneHref: "tel:+918347917271",
    whatsapp: "https://wa.me/918347917271",
    email: "sapphireenterprise30@gmail.com",
    city: "Vadodara, Gujarat",
    // Form backend (e.g. a Formspree / Getform / own API URL that accepts multipart POST).
    // Leave empty to fall back to opening WhatsApp with the request filled in.
    formEndpoint: "",
  };

  /* ---------- Icons ---------- */
  const I = {
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h10"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    left: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>',
    upload: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V4M7 9l5-5 5 5"/><path d="M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/></svg>',
    file: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>',
    chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8.5 8.5 0 0 1-12.4 7.6L3 21l1.4-5.4A8.5 8.5 0 1 1 21 12z"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/></svg>',
    box: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    key: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="7.5" cy="15.5" r="4.5"/><path d="m10.7 12.3 9.3-9.3M17 6l3 3M14 9l2 2"/></svg>',
    gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
    bolt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2 4 14h7l-1 8 9-12h-7z"/></svg>',
    train: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="3" width="14" height="14" rx="3"/><path d="M5 11h14M9 21l-2 0 2-4M15 21h2l-2-4"/><circle cx="9" cy="14" r=".8"/><circle cx="15" cy="14" r=".8"/></svg>',
    signal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 20v-8M8 20v-4M16 20V8M20 20V4M4 20v-1"/></svg>',
    cnc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M8 3v6l4 3 4-3V3M12 12v5M9 17h6"/></svg>',
    gen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="11" rx="2"/><path d="M6 18v2M18 18v2M11 9l-2 4h4l-2 4"/></svg>',
    anchor: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="5" r="2"/><path d="M12 7v14M5 13a7 7 0 0 0 14 0M8 10h8"/></svg>',
    car: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 16H3v-4l2-5h12l3 5h1v4h-2"/><circle cx="7.5" cy="16.5" r="2"/><circle cx="16.5" cy="16.5" r="2"/><path d="M9.5 16.5h5"/></svg>',
    wrench: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a4 4 0 0 0 5 5L21 13l-8 8-3-3 6-6-1.3-1.3a4 4 0 0 1-5-5L12 3z"/><path d="m3 21 6-6"/></svg>',
    download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>',
    filter: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h16M7 12h10M10 18h4"/></svg>',
  };

  const brandMark = '<img class="brand-mark" src="img/logo-mark.png" alt="" width="45" height="32">';

  /* ---------- Helpers ---------- */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const params = new URLSearchParams(location.search);
  const fmt = (n) => Number(n).toLocaleString("en-IN");
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  function storage(key, fallback) {
    try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch (e) { return fallback; }
  }
  function save(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* private mode: in-memory only */ }
  }

  function shortMaterial(p) {
    return p.material.replace(/Zinc Die Casting/gi, "Zinc die-cast").replace(/Stainless steel/gi, "SS").replace(/Mild Steel/gi, "MS").split(/,|–| - /)[0].trim();
  }
  function metaLine(p) {
    return [shortMaterial(p), p.finish || p.cutout || p.size].filter(Boolean).join(" · ");
  }
  function splitList(v) {
    return (v || "").split(/,\s*/).map((s) => s.trim()).filter(Boolean);
  }
  /** Options a buyer picks before quoting: heights, sizes or busbar sizes, whichever the part lists. */
  function variantOptions(p) {
    const h = splitList(p.height);
    if (h.length > 1) return { label: "Height", values: h };
    const s = splitList(p.size);
    if (s.length > 1 && s.every((x) => x.length < 14)) return { label: "Size", values: s };
    return null;
  }
  function highlight(text, q) {
    const safe = esc(text);
    if (!q) return safe;
    const terms = q.trim().split(/\s+/).filter((t) => t.length > 0).map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    if (!terms.length) return safe;
    return safe.replace(new RegExp("(" + terms.join("|") + ")", "gi"), "<mark>$1</mark>");
  }

  /* ---------- Search ---------- */
  const norm = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9∅ ]+/g, " ").replace(/\s+/g, " ").trim();
  const index = products.map((p) => ({
    p,
    part: norm(p.part).replace(/ /g, ""),
    hay: norm([p.part, p.name, p.material, p.finish, p.size, p.cutout, familyBySlug.get(p.family).name].join(" ")),
  }));
  function search(q, limit = 500) {
    const n = norm(q);
    if (!n) return [];
    const compact = n.replace(/ /g, "");
    const terms = n.split(" ");
    const out = [];
    for (const it of index) {
      let score = 0;
      if (it.part === compact) score += 100;
      else if (it.part.startsWith(compact)) score += 60;
      else if (it.part.includes(compact)) score += 30;
      let all = true;
      for (const t of terms) {
        if (it.hay.includes(t)) score += norm(it.p.name).includes(t) ? 8 : 3;
        else all = false;
      }
      if (all || score >= 30) out.push({ p: it.p, score: score + (all ? 10 : 0) });
    }
    return out.sort((a, b) => b.score - a.score).slice(0, limit).map((r) => r.p);
  }

  /* ---------- Quote list ---------- */
  const QKEY = "sapphire.quote.v1";
  const quote = {
    items: storage(QKEY, []).filter((i) => byId.has(i.id)),
    listeners: new Set(),
    save() { save(QKEY, this.items); this.listeners.forEach((fn) => fn(this.items)); updateCount(true); },
    has(id) { return this.items.some((i) => i.id === id); },
    add(id, qty = 100, opts = {}) {
      const existing = this.items.find((i) => i.id === id && JSON.stringify(i.opts) === JSON.stringify(opts));
      if (existing) existing.qty += qty;
      else this.items.push({ id, qty, opts, note: "" });
      this.save();
      toast(byId.get(id));
    },
    update(index, patch) { Object.assign(this.items[index], patch); this.save(); },
    remove(index) { this.items.splice(index, 1); this.save(); },
    clear() { this.items = []; this.save(); },
    totalQty() { return this.items.reduce((s, i) => s + (Number(i.qty) || 0), 0); },
    onChange(fn) { this.listeners.add(fn); },
  };

  function updateCount(bump) {
    $$("[data-quote-count]").forEach((el) => {
      el.textContent = quote.items.length;
      el.dataset.empty = quote.items.length === 0;
      if (bump) { el.classList.remove("bump"); void el.offsetWidth; el.classList.add("bump"); }
    });
    $$("[data-add]").forEach((b) => setAdded(b, quote.has(b.dataset.add)));
  }
  function setAdded(btn, added) {
    btn.classList.toggle("is-added", added);
    btn.innerHTML = added ? I.check + "<span>In quote list</span>" : I.plus + "<span>Add to quote</span>";
  }

  // Any [data-add="id"] button adds that part with default qty.
  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-add]");
    if (!btn) return;
    e.preventDefault();
    const id = btn.dataset.add;
    if (quote.has(id)) { location.href = "quote.html"; return; }
    const p = byId.get(id);
    const v = variantOptions(p);
    quote.add(id, 100, v ? { [v.label]: v.values[0] } : {});
  });

  /* ---------- Toast ---------- */
  let toastEl, toastTimer;
  function toast(p, message) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "toast";
      toastEl.setAttribute("role", "status");
      document.body.appendChild(toastEl);
    }
    toastEl.innerHTML = p
      ? `<img src="${esc(p.img)}" alt=""><p><b class="mono">${esc(p.part)}</b> added to your quote list</p><a href="quote.html">View list</a>`
      : `<p>${esc(message)}</p>`;
    requestAnimationFrame(() => toastEl.classList.add("is-open"));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-open"), 3200);
  }

  /* ---------- Product card ---------- */
  function card(p, { compare = false, q = "" } = {}) {
    return `<article class="card">
      <div class="card-plate"><img src="${esc(p.img)}" alt="${esc(p.name)}" loading="lazy" width="400" height="330"><span class="card-part">${highlight(p.part, q)}</span></div>
      <div class="card-body">
        <h3><a href="product.html?id=${encodeURIComponent(p.id)}">${highlight(p.name, q)}</a></h3>
        <p class="card-meta">${esc(metaLine(p))}</p>
        <div class="card-actions">
          <button class="add-btn" type="button" data-add="${esc(p.id)}"></button>
          ${compare ? `<label class="compare-toggle"><input type="checkbox" data-compare="${esc(p.id)}"> Compare</label>` : ""}
        </div>
      </div>
    </article>`;
  }

  /* ---------- Header / footer ---------- */
  const NAV = [
    ["Home", "index.html", ["home"]],
    ["Products", "products.html", ["products", "category", "product", "search"]],
    ["Made to drawing", "made-to-drawing.html", ["drawing"]],
    ["Industries", "industries.html", ["industries"]],
    ["About us", "about.html", ["about"]],
    ["Contact", "contact.html", ["contact"]],
  ];
  const page = document.body.dataset.page || "";

  function renderHeader() {
    const host = $("[data-site-header]");
    if (!host) return;
    host.className = "site-header";
    host.innerHTML = `<div class="wrap"><nav class="nav" aria-label="Main">
        <a class="brand" href="index.html" aria-label="Sapphire Enterprise home">${brandMark}SAPPHIRE</a>
        <div class="nav-links">${NAV.map(([l, h, pages]) => `<a href="${h}"${pages.includes(page) ? ' aria-current="page"' : ""}>${l}</a>`).join("")}</div>
        <div class="nav-actions">
          <button class="search-trigger" type="button" data-cmdk-open aria-label="Search parts">${I.search}<span class="label">Search parts</span><span class="kbd">⌘K</span></button>
          <button class="icon-btn" type="button" data-cmdk-open aria-label="Search parts" style="display:none" data-mobile-search>${I.search}</button>
          <a class="btn btn-primary btn-sm quote-btn" href="quote.html" aria-label="Quote list">${I.list}<span class="label">Get a quote</span><span class="quote-count" data-quote-count data-empty="true">0</span></a>
          <button class="icon-btn" type="button" data-menu-open aria-label="Open menu" aria-expanded="false" aria-controls="menu">${I.menu}</button>
        </div>
      </nav></div>`;

    const menu = document.createElement("div");
    menu.className = "menu";
    menu.id = "menu";
    menu.setAttribute("role", "dialog");
    menu.setAttribute("aria-modal", "true");
    menu.setAttribute("aria-label", "Menu");
    menu.innerHTML = `<div class="menu-top"><a class="brand" href="index.html">${brandMark}SAPPHIRE</a><button class="icon-btn" style="display:grid" type="button" data-menu-close aria-label="Close menu">${I.close}</button></div>
      <nav class="menu-links">${NAV.map(([l, h], i) => `<a href="${h}" style="transition-delay:${0.05 + i * 0.05}s">${l}<span>0${i + 1}</span></a>`).join("")}
        <a href="catalogue.html" style="transition-delay:.35s">Catalogue<span>0${NAV.length + 1}</span></a></nav>
      <div class="menu-foot">
        <button class="btn btn-ghost btn-block" type="button" data-cmdk-open>${I.search} Search 185 parts</button>
        <a class="btn btn-primary btn-block" href="quote.html">Get a quote</a>
        <p class="muted" style="text-align:center;font-size:13px;margin-top:6px">Call or WhatsApp ${CONTACT.phone}<br><a href="mailto:${CONTACT.email}">${CONTACT.email}</a></p>
      </div>`;
    document.body.appendChild(menu);

    const openBtn = $("[data-menu-open]", host);
    const setMenu = (open) => {
      menu.classList.toggle("is-open", open);
      openBtn.setAttribute("aria-expanded", open);
      document.body.style.overflow = open ? "hidden" : "";
      if (open) $("[data-menu-close]", menu).focus(); else openBtn.focus();
    };
    openBtn.addEventListener("click", () => setMenu(true));
    $("[data-menu-close]", menu).addEventListener("click", () => setMenu(false));
    menu.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });
    $$("[data-cmdk-open]", menu).forEach((b) => b.addEventListener("click", () => setMenu(false)));

    const mq = matchMedia("(max-width: 720px)");
    const syncSearch = () => { $("[data-mobile-search]", host).style.display = mq.matches ? "grid" : "none"; };
    mq.addEventListener("change", syncSearch);
    syncSearch();

    const onScroll = () => host.classList.toggle("is-scrolled", scrollY > 24);
    addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  function renderFooter() {
    const host = $("[data-site-footer]");
    if (!host) return;
    host.className = "site-footer";
    host.innerHTML = `<div class="wrap">
      <div class="footer-top">
        <div class="footer-brand">
          <a class="footer-logo" href="index.html" aria-label="Sapphire Enterprise home"><img src="img/logo.png" alt="Sapphire Enterprise" width="600" height="524" loading="lazy"></a>
          <p>Precision panel hardware — locks, hinges, insulators and turned parts — made to spec in Vadodara.</p>
          <ul class="footer-contact">
            <li><a class="footer-phone" href="${CONTACT.phoneHref}">${I.phone}${CONTACT.phone}</a></li>
            <li class="footer-reach"><a href="${CONTACT.phoneHref}">Call</a><a href="${CONTACT.whatsapp}" target="_blank" rel="noopener">WhatsApp</a></li>
            <li class="footer-city"><a href="mailto:${CONTACT.email}">${I.mail}${CONTACT.email}</a></li>
            <li class="footer-city">${I.pin}${CONTACT.city}</li>
          </ul>
        </div>
        <div class="footer-col"><h4>PRODUCTS</h4><ul>${families.map((f) => `<li><a href="products.html?family=${f.slug}">${esc(f.name)}</a></li>`).join("")}</ul></div>
        <div class="footer-col"><h4>COMPANY</h4><ul>
          <li><a href="index.html">Home</a></li><li><a href="about.html">About us</a></li><li><a href="made-to-drawing.html">Made to drawing</a></li>
          <li><a href="industries.html">Industries</a></li><li><a href="about.html#quality">Quality</a></li><li><a href="contact.html">Contact</a></li></ul></div>
        <div class="footer-col"><h4>RESOURCES</h4><ul>
          <li><a href="catalogue.html">Catalogue PDF</a></li><li><a href="search.html">Search parts</a></li>
          <li><a href="quote.html">Quote list</a></li><li><a href="products.html">All products</a></li></ul></div>
        <div class="footer-card">
          <h4>Full catalogue, offline</h4>
          <p>All ${products.length} parts with sizes, materials and finishes in one printable PDF.</p>
          <a class="btn btn-primary btn-sm" href="catalogue.html">${I.download} Get the catalogue</a>
        </div>
      </div>
      <div class="footer-bottom">
        <span>© ${new Date().getFullYear()} Sapphire Enterprise. All rights reserved.</span>
        <nav aria-label="Legal"><a href="contact.html">Privacy</a><a href="contact.html">Terms</a><a href="#top">Back to top ↑</a></nav>
      </div>
    </div>
    `;
  }

  /* ---------- ⌘K command palette ---------- */
  function initCmdk() {
    const root = document.createElement("div");
    root.className = "cmdk";
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-modal", "true");
    root.setAttribute("aria-label", "Search parts");
    root.innerHTML = `<div class="cmdk-panel">
        <div class="cmdk-input">${I.search}<input type="search" placeholder="Search by part no., name, material…" aria-label="Search parts" autocomplete="off" role="combobox" aria-expanded="true" aria-controls="cmdk-list"><span class="kbd">ESC</span></div>
        <div class="cmdk-list" id="cmdk-list" role="listbox"></div>
        <div class="cmdk-foot"><span><span class="kbd">↑↓</span> navigate</span><span><span class="kbd">↵</span> open</span><span><span class="kbd">ESC</span> close</span></div>
      </div>`;
    document.body.appendChild(root);
    const input = $("input", root);
    const list = $(".cmdk-list", root);
    let sel = 0, rows = [], lastFocus;

    const pages = [
      ["All products", "products.html", I.box], ["Upload a drawing", "made-to-drawing.html", I.upload],
      ["Quote list", "quote.html", I.list], ["Download catalogue", "catalogue.html", I.download], ["Contact sales", "contact.html", I.phone],
    ];
    function render() {
      const q = input.value.trim();
      let html = "";
      rows = [];
      if (!q) {
        html += `<div class="cmdk-group">Families</div>`;
        families.forEach((f) => { rows.push(`products.html?family=${f.slug}`); html += item(`<img src="${esc(f.cover)}" alt="">`, esc(f.name), `${f.count} parts`); });
        html += `<div class="cmdk-group">Go to</div>`;
        pages.forEach(([l, h, ic]) => { rows.push(h); html += item(`<span class="ico">${ic}</span>`, l, ""); });
      } else {
        const res = search(q, 8);
        if (res.length) {
          html += `<div class="cmdk-group">Parts</div>`;
          res.forEach((p) => { rows.push(`product.html?id=${encodeURIComponent(p.id)}`); html += item(`<img src="${esc(p.img)}" alt="">`, `<b>${highlight(p.part, q)}</b> &nbsp;${highlight(p.name, q)}`, esc(metaLine(p))); });
        }
        rows.push(`search.html?q=${encodeURIComponent(q)}`);
        html += `<div class="cmdk-group">${res.length ? "More" : "No exact match"}</div>` + item(`<span class="ico">${I.search}</span>`, `See all results for “${esc(q)}”`, "");
        rows.push("made-to-drawing.html");
        html += item(`<span class="ico">${I.upload}</span>`, "Can’t find it? Send us the drawing", "We make custom parts");
      }
      list.innerHTML = html;
      sel = Math.min(sel, rows.length - 1);
      paint();
    }
    function item(media, title, sub) {
      const i = rows.length - 1;
      return `<a class="cmdk-item" role="option" id="cmdk-${i}" data-i="${i}" href="${rows[i]}">${media}<div><p>${title}</p>${sub ? `<small>${sub}</small>` : ""}</div></a>`;
    }
    function paint() {
      $$(".cmdk-item", list).forEach((el, i) => el.setAttribute("aria-selected", i === sel));
      const cur = $(`#cmdk-${sel}`, list);
      if (cur) { cur.scrollIntoView({ block: "nearest" }); input.setAttribute("aria-activedescendant", cur.id); }
    }
    function open() {
      lastFocus = document.activeElement;
      root.classList.add("is-open");
      document.body.style.overflow = "hidden";
      sel = 0; render();
      setTimeout(() => input.focus(), 30);
    }
    function close() {
      root.classList.remove("is-open");
      document.body.style.overflow = "";
      if (lastFocus) lastFocus.focus();
    }
    input.addEventListener("input", () => { sel = 0; render(); });
    input.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") { e.preventDefault(); sel = (sel + 1) % rows.length; paint(); }
      else if (e.key === "ArrowUp") { e.preventDefault(); sel = (sel - 1 + rows.length) % rows.length; paint(); }
      else if (e.key === "Enter") { e.preventDefault(); if (rows[sel]) location.href = rows[sel]; }
    });
    list.addEventListener("mousemove", (e) => { const it = e.target.closest(".cmdk-item"); if (it && +it.dataset.i !== sel) { sel = +it.dataset.i; paint(); } });
    root.addEventListener("click", (e) => { if (e.target === root) close(); });
    root.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
    document.addEventListener("click", (e) => { if (e.target.closest("[data-cmdk-open]")) { e.preventDefault(); open(); } });
    document.addEventListener("keydown", (e) => {
      const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) { e.preventDefault(); root.classList.contains("is-open") ? close() : open(); }
    });
  }

  /* ---------- WebGL shaders (ported 1:1 from shaders/*.glsl in the design file) ---------- */
  const HEAD = "precision mediump float;uniform vec2 u_resolution;uniform float u_time;uniform vec2 u_mouse;uniform vec3 u_base,u_deep,u_accent,u_glow,u_beam,u_core;uniform float u_speed,u_grid,u_cx,u_cy;\n";
  const FRAG = {
    flow: HEAD + `
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p);vec2 f=fract(p);vec2 u=f*f*(3.0-2.0*f);
return mix(mix(hash(i),hash(i+vec2(1.0,0.0)),u.x),mix(hash(i+vec2(0.0,1.0)),hash(i+vec2(1.0,1.0)),u.x),u.y);}
float fbm(vec2 p){float v=0.0;float a=0.5;for(int i=0;i<5;i++){v+=a*noise(p);p=p*2.02+vec2(1.7,9.2);a*=0.5;}return v;}
void main(){vec2 frag=gl_FragCoord.xy;vec2 uv=frag/u_resolution.y;float y=frag.y/u_resolution.y;float t=u_time*u_speed;
vec2 q=vec2(fbm(uv*1.3+vec2(0.0,t*0.05)),fbm(uv*1.3+vec2(5.2,1.3)-vec2(t*0.04,0.0)));
float f=fbm(uv*1.7+2.2*q+vec2(t*0.03,0.0));
vec3 col=mix(u_base,u_deep,smoothstep(0.2,0.75,f));col=mix(col,u_accent,smoothstep(0.55,0.9,f)*0.75);
col+=u_glow*pow(smoothstep(0.72,1.0,f),3.0)*0.55;
vec2 g=abs(fract(frag/56.0)-0.5);float line=1.0-smoothstep(0.0,0.02,min(g.x,g.y));col+=vec3(line*u_grid);
float d=length(frag-u_mouse)/u_resolution.y;col+=u_accent*0.18*exp(-d*d*18.0);
col=mix(u_base,col,smoothstep(0.0,0.45,y));vec2 c=frag/u_resolution-0.5;col*=1.0-dot(c,c)*0.6;
gl_FragColor=vec4(col,1.0);}`,
    beam: HEAD + `
void main(){vec2 frag=gl_FragCoord.xy;vec2 c=vec2(u_cx,u_cy)*u_resolution;vec2 p=(frag-c)/u_resolution.y;
float r=length(p);float a=atan(p.y,p.x);float t=u_time*u_speed;
float rays=0.5+0.5*sin(a*9.0+t*0.35);rays*=0.5+0.5*sin(a*5.0-t*0.22+1.3);rays=pow(rays,3.0)*exp(-r*2.2);
float halo=exp(-r*r*9.0);float ring=exp(-pow((r-0.34-0.01*sin(t*0.8))*40.0,2.0))*0.35;
vec3 col=u_base;col+=u_beam*rays*0.55;col+=u_beam*halo*0.55;col+=u_core*pow(halo,4.0)*0.35;col+=u_core*ring;
vec2 g=abs(fract(frag/64.0)-0.5);float line=1.0-smoothstep(0.0,0.015,min(g.x,g.y));col+=vec3(line*0.035)*(1.0-smoothstep(0.2,0.9,r));
gl_FragColor=vec4(col,1.0);}`,
  };
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

  function initShader(canvas) {
    const kind = canvas.dataset.shader;
    const gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
    if (!gl || !FRAG[kind]) { canvas.remove(); return; }
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, "attribute vec2 p;void main(){gl_Position=vec4(p,0.0,1.0);}"));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG[kind]));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { canvas.remove(); return; }
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = (n) => gl.getUniformLocation(prog, n);
    const set3 = (n, h) => gl.uniform3fv(U(n), hex(h));
    set3("u_base", kind === "beam" ? "#04070F" : "#050913");
    set3("u_deep", "#0D1A3F"); set3("u_accent", "#2F5BFF"); set3("u_glow", "#9DB8FF");
    set3("u_beam", "#2F5BFF"); set3("u_core", "#A9C1FF");
    gl.uniform1f(U("u_speed"), parseFloat(canvas.dataset.speed || 1));
    gl.uniform1f(U("u_grid"), 0.05);
    gl.uniform1f(U("u_cx"), parseFloat(canvas.dataset.cx || 0.68));
    gl.uniform1f(U("u_cy"), parseFloat(canvas.dataset.cy || 0.5));
    const uRes = U("u_resolution"), uTime = U("u_time"), uMouse = U("u_mouse");
    // Render at reduced resolution: the fields are soft, and this keeps phones cool.
    const scale = Math.min(devicePixelRatio || 1, 1.5) * (innerWidth < 720 ? 0.5 : 0.75);
    let w = 0, h = 0, mouse = [-9999, -9999], visible = true, raf;
    const resize = () => {
      const r = canvas.getBoundingClientRect();
      w = Math.max(1, Math.round(r.width * scale)); h = Math.max(1, Math.round(r.height * scale));
      canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h);
    };
    new ResizeObserver(resize).observe(canvas);
    resize();
    canvas.parentElement.addEventListener("pointermove", (e) => {
      const r = canvas.getBoundingClientRect();
      mouse = [(e.clientX - r.left) * scale, (r.bottom - e.clientY) * scale];
    });
    const start = performance.now();
    const frame = (now) => {
      gl.uniform2f(uRes, w, h);
      gl.uniform1f(uTime, reduceMotion ? 8 : (now - start) / 1000);
      gl.uniform2f(uMouse, mouse[0], mouse[1]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (visible && !reduceMotion) raf = requestAnimationFrame(frame);
    };
    new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible) raf = requestAnimationFrame(frame);
    }).observe(canvas);
    frame(performance.now());
  }

  /* ---------- Scroll reveals + counters ---------- */
  function initReveal() {
    const els = $$(".reveal");
    if (!("IntersectionObserver" in window) || reduceMotion) { els.forEach((el) => el.classList.add("is-in")); return; }
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
    }), { rootMargin: "0px 0px -8% 0px" });
    els.forEach((el) => io.observe(el));
  }
  function initCounters() {
    const els = $$("[data-count]");
    const run = (el) => {
      const end = parseFloat(el.dataset.count);
      if (reduceMotion) { el.textContent = fmt(end); return; }
      const t0 = performance.now(), dur = 1400;
      const step = (t) => {
        const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
        el.textContent = fmt(Math.round(end * e));
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    const io = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { run(e.target); io.unobserve(e.target); } }), { threshold: 0.4 });
    els.forEach((el) => io.observe(el));
  }

  /* ---------- Shared bits used by several pages ---------- */
  function bindDropzone(zone, listEl, onChange) {
    const input = zone.querySelector("input[type=file]");
    const files = [];
    const MAX = 25 * 1024 * 1024;
    const paint = () => {
      listEl.innerHTML = files.map((f, i) => `<li><span class="ext">${esc((f.name.split(".").pop() || "FILE").toUpperCase().slice(0, 4))}</span>${esc(f.name)}<span>${(f.size / 1048576).toFixed(1)} MB</span><button type="button" class="remove" data-i="${i}" aria-label="Remove ${esc(f.name)}">${I.close.replace("<svg", '<svg width="16" height="16"')}</button></li>`).join("");
      onChange && onChange(files);
    };
    const addFiles = (list) => {
      for (const f of list) {
        if (f.size > MAX) { toast(null, `${f.name} is over 25 MB`); continue; }
        files.push(f);
      }
      paint();
    };
    zone.addEventListener("click", (e) => { if (e.target !== input) input.click(); });
    zone.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); input.click(); } });
    input.addEventListener("change", () => { addFiles(input.files); input.value = ""; });
    ["dragenter", "dragover"].forEach((t) => zone.addEventListener(t, (e) => { e.preventDefault(); zone.classList.add("is-drag"); }));
    ["dragleave", "drop"].forEach((t) => zone.addEventListener(t, (e) => { e.preventDefault(); zone.classList.remove("is-drag"); }));
    zone.addEventListener("drop", (e) => addFiles(e.dataTransfer.files));
    listEl.addEventListener("click", (e) => { const b = e.target.closest("[data-i]"); if (b) { files.splice(+b.dataset.i, 1); paint(); } });
    return files;
  }

  function validate(form) {
    let ok = true, first;
    $$("[required]", form).forEach((el) => {
      const valid = el.type === "email" ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value.trim()) : el.value.trim().length > 0;
      el.setAttribute("aria-invalid", !valid);
      const err = el.parentElement.querySelector(".err");
      if (err) err.textContent = valid ? "" : el.type === "email" ? "Enter a valid email address" : "This field is required";
      if (!valid) { ok = false; first = first || el; }
    });
    if (first) first.focus();
    return ok;
  }

  /**
   * Sends a quote / drawing / contact request.
   * With CONTACT.formEndpoint set, posts multipart form data (files included).
   * Without it, opens WhatsApp in a new tab pre-filled, so no request is ever silently dropped.
   * Resolves to { ref, via: "web" | "whatsapp" } and keeps a copy for the confirmation page.
   */
  async function sendRequest({ kind, fields, items = [], files = [] }) {
    const d = new Date();
    const ref = `${{ quote: "SQ", drawing: "DR", contact: "MSG" }[kind]}-${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, "0")}-${String(Math.floor(1000 + Math.random() * 9000))}`;
    const lines = items.map((i) => {
      const p = byId.get(i.id);
      const opts = Object.entries(i.opts || {}).map(([k, v]) => `${k} ${v}`).join(", ");
      return `${p.part} — ${p.name}${opts ? ` (${opts})` : ""} × ${i.qty} pcs${i.note ? ` — note: ${i.note}` : ""}`;
    });
    const record = { ref, kind, fields, items, files: files.map((f) => f.name), at: d.toISOString() };
    try { sessionStorage.setItem("sapphire.lastRequest", JSON.stringify(record)); } catch (e) { /* ignore */ }

    if (CONTACT.formEndpoint) {
      const fd = new FormData();
      fd.append("reference", ref);
      fd.append("type", kind);
      Object.entries(fields).forEach(([k, v]) => fd.append(k, v));
      if (lines.length) fd.append("parts", lines.join("\n"));
      files.forEach((f) => fd.append("attachments", f, f.name));
      const res = await fetch(CONTACT.formEndpoint, { method: "POST", body: fd, headers: { Accept: "application/json" } });
      if (!res.ok) throw new Error(`Request failed (${res.status})`);
      return { ref, via: "web" };
    }
    const subject = `${{ quote: "Quote request", drawing: "Drawing review", contact: "Website enquiry" }[kind]} ${ref}`;
    const body = [
      subject,
      ...Object.entries(fields).filter(([, v]) => v).map(([k, v]) => `${k.replace(/_/g, " ")}: ${v}`),
      lines.length ? `\nParts:\n${lines.join("\n")}` : "",
      files.length ? `\nI will send these files in this chat: ${files.map((f) => f.name).join(", ")}` : "",
    ].join("\n");
    window.open(`${CONTACT.whatsapp}?text=${encodeURIComponent(body)}`, "_blank", "noopener");
    return { ref, via: "whatsapp" };
  }

  window.S = { sendRequest, DATA, products, families, byId, familyBySlug, CONTACT, I, $, $$, esc, params, fmt, highlight, search, quote, toast, card, metaLine, shortMaterial, splitList, variantOptions, bindDropzone, validate, reduceMotion, updateCount };

  /* ---------- Boot ---------- */
  renderHeader();
  renderFooter();
  initCmdk();
  document.addEventListener("DOMContentLoaded", () => {
    updateCount(false);
    $$("canvas[data-shader]").forEach(initShader);
    initReveal();
    initCounters();
  });
})();
