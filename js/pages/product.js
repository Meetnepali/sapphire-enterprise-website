(function () {
  const { $, $$, esc, params, products, byId, familyBySlug, card, quote, variantOptions, shortMaterial, updateCount } = window.S;
  const p = byId.get(params.get("id") || "");
  if (!p) { location.replace("404.html"); return; }
  const fam = familyBySlug.get(p.family);

  document.title = `${p.part} ${p.name} — Sapphire Enterprise`;
  $('meta[name="description"]').setAttribute("content", `${p.part} ${p.name}: ${[p.material, p.size, p.cutout, p.finish].filter(Boolean).join(", ")}.`);
  $("[data-crumbs]").innerHTML = `<a href="products.html">Products</a><span aria-hidden="true">/</span><a href="products.html?family=${fam.slug}">${esc(fam.name)}</a><span aria-hidden="true">/</span><span>${esc(p.part)}</span>`;
  $("[data-part]").textContent = p.part;
  $("[data-name]").textContent = p.name;
  $("[data-mb-part]").textContent = p.part;

  const desc = [`${p.name} from our ${fam.name.toLowerCase()} range`];
  if (p.material) desc.push(`made in ${p.material.replace(/ - /g, " ").toLowerCase()}`);
  if (p.finish && !/as per/i.test(p.finish)) desc.push(`finished in ${p.finish.toLowerCase()}`);
  $("[data-desc]").textContent = desc.join(", ") + ".";

  // Gallery: this part plus sibling variants (SEH-11, SEH-11-1, SEH-11-SS…).
  const base = p.id.replace(/-(\d|ss)$/i, "").replace(/-\d$/, "");
  const views = [p, ...products.filter((x) => x !== p && x.family === p.family && x.img !== p.img && (x.id.startsWith(base + "-") || x.id === base))].slice(0, 5);
  const main = $("[data-main]");
  const show = (v, img = v.img, label = "") => {
    if (main.getAttribute("src") !== img) { main.classList.remove("is-swap"); void main.offsetWidth; main.classList.add("is-swap"); }
    main.src = img; main.alt = `${v.part} ${v.name}${label ? ` — ${label}` : ""}`;
  };
  show(p);
  $("[data-thumbs]").innerHTML = views.length > 1 ? views.map((v, i) => `<button type="button" aria-pressed="${i === 0}" data-view="${i}" aria-label="View ${esc(v.part)}"><img src="${esc(v.img)}" alt=""></button>`).join("") : "";
  $("[data-thumbs]").addEventListener("click", (e) => {
    const b = e.target.closest("[data-view]");
    if (!b) return;
    $$("[data-view]").forEach((x) => x.setAttribute("aria-pressed", x === b));
    show(views[+b.dataset.view]);
  });

  // Click-to-zoom that follows the pointer.
  const stage = $("[data-stage]");
  const toggleZoom = () => { stage.classList.toggle("is-zoom"); $("[data-hint]").textContent = stage.classList.contains("is-zoom") ? "Click to reset" : "Click to zoom"; if (!stage.classList.contains("is-zoom")) main.style.transformOrigin = ""; };
  stage.addEventListener("click", toggleZoom);
  stage.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggleZoom(); } });
  stage.addEventListener("pointermove", (e) => {
    if (!stage.classList.contains("is-zoom")) return;
    const r = stage.getBoundingClientRect();
    main.style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`;
  });
  // Floating callouts on the image.
  [[p.cutout && `${p.cutout.replace(/mm/g, "").replace(/ X /g, " × ")} cut-out`, "8%", "10%"], [p.finish && !/as per/i.test(p.finish) && p.finish, "56%", "84%"], [shortMaterial(p), "60%", "14%"]]
    .filter(([t]) => t)
    .forEach(([t, x, y], i) => stage.insertAdjacentHTML("beforeend", `<span class="pdp-callout" style="left:${x};top:${y};animation-delay:${-i * 2}s" aria-hidden="true">${esc(t)}</span>`));

  // Key facts.
  const facts = [["MATERIAL", p.material], [p.cutout ? "CUT-OUT" : "SIZE", p.cutout || p.size], ["FINISH", p.finish]].filter(([, v]) => v);
  $("[data-keyfacts]").innerHTML = facts.map(([k, v]) => `<div><small>${k}</small><p>${esc(v.replace(/ X /g, " × "))}</p></div>`).join("");
  $("[data-keyfacts]").style.setProperty("--cols", facts.length);
  if (!facts.length) $("[data-keyfacts]").remove();

  // Variant picker.
  const v = variantOptions(p);
  let chosen = v ? v.values[Math.min(1, v.values.length - 1)] : null;
  const optLabel = () => (v ? `${v.label}: ${chosen}` : fam.name);
  function renderOptions() {
    if (!v) { $("[data-options]").innerHTML = ""; $("[data-mb-opt]").textContent = optLabel(); return; }
    $("[data-options]").innerHTML = `<div class="option-head"><b>${v.label}</b><span>Selected: ${esc(chosen)}</span></div>
      <div class="options" role="radiogroup" aria-label="${v.label}">${v.values.map((x) => `<button type="button" class="chip" role="radio" aria-checked="${x === chosen}" aria-pressed="${x === chosen}" data-opt="${esc(x)}">${esc(x)}</button>`).join("")}</div>`;
    $("[data-mb-opt]").textContent = optLabel();
  }
  renderOptions();
  // Selected size drives the photo: a per-size photo when one exists (img/products/variants/<PART>/<size>.jpg),
  // otherwise the main photo with the chosen size labelled on it.
  const slug = (x) => String(x).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const badge = $("[data-size-badge]");
  function showChosen(animate) {
    if (!v) return;
    const img = (p.sizeImgs || {})[slug(chosen)];
    show(p, img || p.img, chosen);
    $$("[data-view]").forEach((x) => x.setAttribute("aria-pressed", x.dataset.view === "0"));
    badge.hidden = false;
    badge.innerHTML = `<small>${esc(v.label)}</small>${esc(chosen)}`;
    if (animate) { badge.classList.remove("is-pop"); void badge.offsetWidth; badge.classList.add("is-pop"); }
  }
  showChosen(false);
  $("[data-options]").addEventListener("click", (e) => { const b = e.target.closest("[data-opt]"); if (b) { chosen = b.dataset.opt; renderOptions(); showChosen(true); } });

  // Quantity + add.
  const qtyInput = $("[data-qty-input]");
  $$("[data-qty]").forEach((b) => b.addEventListener("click", () => {
    const cur = parseInt(qtyInput.value, 10) || 0;
    qtyInput.value = Math.max(1, cur + (+b.dataset.qty) * (cur >= 100 ? 50 : 10));
  }));
  qtyInput.addEventListener("change", () => { qtyInput.value = Math.max(1, parseInt(qtyInput.value, 10) || 1); });
  $$("[data-add-main]").forEach((b) => b.addEventListener("click", () => {
    quote.add(p.id, Math.max(1, parseInt(qtyInput.value, 10) || 100), v ? { [v.label]: chosen } : {});
  }));

  // Mobile sticky bar shows once the main add button scrolls away.
  const mainBtn = $(".pdp-info [data-add-main]");
  new IntersectionObserver(([e]) => $("[data-mobile-buy]").classList.toggle("is-shown", !e.isIntersecting && e.boundingClientRect.top < 0)).observe(mainBtn);

  // Spec table.
  const specs = [["Part no.", p.part], ["Description", p.name], ["Family", fam.name], ["Material", p.material], ["Size", p.size], ["Height", p.height],
    ["Cut-out size", p.cutout], ["Finish", p.finish], ["Busbar size", p.busbar]].filter(([, x]) => x);

  // Pairing: locks ↔ keys that share the drive type.
  const KINDS = ["triangle", "square", "pin", "screw"];
  const kind = KINDS.find((k) => p.name.toLowerCase().includes(k));
  let pairs = [];
  if (kind && p.family === "panel-locks") pairs = products.filter((x) => x.family === "panel-keys" && x.name.toLowerCase().includes(kind)).concat(byId.get("sek-16"));
  if (kind && p.family === "panel-keys") pairs = products.filter((x) => x.family === "panel-locks" && x.name.toLowerCase().includes(kind));
  if (pairs.length) {
    specs.push(["Operated by", pairs.filter((x) => x.family === "panel-keys").slice(0, 2).map((x) => `${x.name} · ${x.part}`).join(", ") || "—"]);
    if (p.family === "panel-keys") specs.pop();
    const pr = $("[data-pair]");
    pr.hidden = false;
    pr.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="7.5" cy="15.5" r="4.5"/><path d="m10.7 12.3 9.3-9.3M17 6l3 3M14 9l2 2"/></svg> Pairs with <a class="link-arrow" href="product.html?id=${pairs[0].id}">${esc(pairs[0].part)} ${esc(pairs[0].name.toLowerCase())}</a>`;
  }
  $("[data-specs]").innerHTML = specs.map(([k, x]) => `<tr><th scope="row">${k}</th><td>${esc(x.replace(/ X /g, " × "))}</td></tr>`).join("");

  // Drawing: cut-out profile when we know it, otherwise a dimension sketch.
  $("[data-drawing]").innerHTML = drawing(p);
  if (!p.cutout) $("[data-drawing-title]").textContent = "Dimension sketch";

  // Related rail.
  const seen = new Set([p.id]);
  const related = [...pairs, ...products.filter((x) => x.family === p.family)].filter((x) => x && !seen.has(x.id) && seen.add(x.id)).slice(0, 8);
  $("[data-related-title]").textContent = pairs.length ? `Works with ${p.part}` : `More ${fam.name.toLowerCase()}`;
  $("[data-related-link]").href = `products.html?family=${fam.slug}`;
  $("[data-related-link]").textContent = `See all ${fam.name.toLowerCase()} →`;
  $("[data-related]").innerHTML = related.map((x) => card(x)).join("");
  updateCount(false);

  function drawing(p) {
    const stroke = 'stroke="#9DB8FF" fill="none" stroke-width="1.4"';
    const label = (x, y, t, rot) => `<text x="${x}" y="${y}" fill="#9DB8FF" font-family="JetBrains Mono" font-size="12" text-anchor="middle"${rot ? ` transform="rotate(-90 ${x} ${y})"` : ""}>${esc(t)}</text>`;
    const m = p.cutout.match(/∅\s*([\d.]+)mm(?:\s*X\s*(SQ|Flat)\s*([\d.]+)mm)?/i);
    if (m) {
      const d = parseFloat(m[1]), flat = m[3] ? parseFloat(m[3]) : null, kindFlat = (m[2] || "").toLowerCase();
      const R = 90, cx = 200, cy = 150, f = flat ? (flat / d) * R : R;
      let path;
      if (!flat) path = `<circle cx="${cx}" cy="${cy}" r="${R}" ${stroke}/>`;
      else {
        const dy = Math.sqrt(R * R - f * f);
        path = kindFlat === "flat"
          ? `<path d="M${cx + f} ${cy - dy} A${R} ${R} 0 1 0 ${cx + f} ${cy + dy} Z" ${stroke}/>`
          : `<path d="M${cx - f} ${cy - dy} A${R} ${R} 0 0 1 ${cx + f} ${cy - dy} L${cx + f} ${cy + dy} A${R} ${R} 0 0 1 ${cx - f} ${cy + dy} Z" ${stroke}/>`;
      }
      return `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid meet" aria-label="Cut-out drawing ${esc(p.cutout)}" role="img">
        <path d="M${cx} 30v240M80 ${cy}h240" stroke="#4F7CFF" stroke-opacity=".5" stroke-dasharray="10 4 2 4"/>
        ${path}
        <path d="M${cx - R} 270h${2 * R}M${cx - R} 264v12M${cx + R} 264v12" stroke="#9DB8FF" stroke-opacity=".7"/>${label(cx, 290, "∅" + d.toFixed(1))}
        ${flat ? `<path d="M${cx + R + 30} ${cy - f}v${2 * f}M${cx + R + 24} ${cy - f}h12M${cx + R + 24} ${cy + f}h12" stroke="#9DB8FF" stroke-opacity=".7" transform="rotate(${kindFlat === "flat" ? 0 : 0})"/>` : ""}
        ${flat ? label(cx + R + 48, cy, (kindFlat === "flat" ? "FLAT " : "SQ ") + flat.toFixed(1), true) : ""}
        ${label(70, 40, p.part + " · REV A")}
      </svg>`;
    }
    const dims = (p.size || p.height || "As per drawing").split(/,\s*/).slice(0, 3).join(" · ");
    return `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid meet" aria-label="Dimension sketch" role="img">
      <rect x="110" y="70" width="180" height="140" rx="6" ${stroke}/>
      <rect x="150" y="100" width="100" height="80" rx="40" ${stroke} stroke-dasharray="5 4"/>
      <path d="M110 240h180M110 234v12M290 234v12M80 70v140M74 70h12M74 210h12" stroke="#9DB8FF" stroke-opacity=".7"/>
      ${label(200, 262, dims.length > 38 ? dims.slice(0, 36) + "…" : dims)}
      ${label(66, 140, p.part, true)}
    </svg>`;
  }
})();
