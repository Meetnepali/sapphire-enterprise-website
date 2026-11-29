(function () {
  const { $, $$, esc, params, products, families, familyBySlug, card, byId, toast, updateCount } = window.S;
  const slug = params.get("family");
  const fam = slug && familyBySlug.get(slug);

  // Family tabs (both views).
  $("[data-tabs]").innerHTML = `<a class="chip${fam ? "" : " is-active"}" href="products.html">All <span class="count">${products.length}</span></a>` +
    families.map((f) => `<a class="chip${fam === f ? " is-active" : ""}" href="products.html?family=${f.slug}">${esc(f.name)} <span class="count">${f.count}</span></a>`).join("");
  const activeTab = $(".chip.is-active", $("[data-tabs]"));
  if (activeTab) activeTab.scrollIntoView({ block: "nearest", inline: "center" });

  if (!fam) return renderIndex();
  renderCategory();

  /* ---------- All families ---------- */
  function renderIndex() {
    $("[data-view=index]").hidden = false;
    $("[data-crumbs]").innerHTML = `<a href="index.html">Home</a><span aria-hidden="true">/</span><span>Products</span>`;
    $("[data-family-count]").textContent = families.length;
    const sizes = ["big", "", "", "", "", "wide", "", "", "wide"];
    const tiles = families.map((f, i) => `<a class="tile ${sizes[i] || ""} reveal" style="--d:${(i % 4) * 0.05}s" href="products.html?family=${f.slug}">
        <div class="tile-text"><span class="tile-count">${String(i + 1).padStart(2, "0")} · ${f.count} PARTS</span><h3>${esc(f.name)}</h3><p>${esc(f.blurb)}</p></div>
        <div class="tile-img"><img src="${esc(f.cover)}" alt="" loading="lazy"></div>
      </a>`);
    tiles.push(`<a class="tile wide reveal" href="made-to-drawing.html" style="background:linear-gradient(140deg,#2F5BFF,#10206A)">
        <div class="tile-text" style="max-width:70%"><span class="tile-count" style="color:#fff">CUSTOM</span><h3>Made to your drawing</h3><p style="color:#D6E0FF">Turned, cast or moulded — send a PDF, DWG or STEP.</p></div>
        <span class="btn btn-ghost btn-sm" style="align-self:flex-start;position:relative">Upload drawing →</span>
      </a>`);
    $("[data-bento]").innerHTML = tiles.join("");
  }

  /* ---------- One family ---------- */
  function renderCategory() {
    document.title = `${fam.name} — Sapphire Enterprise`;
    $("[data-view=category]").hidden = false;
    $("[data-crumbs]").innerHTML = `<a href="index.html">Home</a><span aria-hidden="true">/</span><a href="products.html">Products</a><span aria-hidden="true">/</span><span>${esc(fam.name)}</span>`;
    $("[data-title]").textContent = fam.name;
    $("[data-lede]").textContent = `${fam.count} parts. ${fam.blurb} Filter by material, finish and cut-out, compare up to four, and add any of them to a quote.`;

    const items = products.filter((p) => p.family === fam.slug);
    const FACETS = [
      { key: "material", label: "Material", groups: [
        ["Zinc die-cast", /zinc die/i], ["Mild steel", /mild steel|\bms\b|ms free/i], ["Stainless steel", /stainless|s\.s/i],
        ["Brass", /brass/i], ["Aluminium", /alumin/i], ["Polyamide", /polyamide|\bpa\b/i], ["Bakelite", /bakelite/i],
        ["DMC", /dmc/i], ["Polymer", /polymer/i], ["Rubber", /rubber/i], ["Any, to drawing", /all materials/i]] },
      { key: "finish", label: "Finish", groups: [
        ["Chrome plated", /chrome/i], ["White / zinc plated", /white plating|zinc white/i], ["Zinc yellow", /yellow/i],
        ["Powder coated", /powder|black$/i], ["Nickel", /nickel/i], ["Polished", /polish/i], ["Sand blasted", /sand/i], ["Polyamide", /^polyamide/i]] },
      { key: "cutout", label: "Cut-out", groups: [...new Set(items.map((p) => p.cutout).filter(Boolean))].map((c) => [c.replace(/ X /g, " × "), new RegExp("^" + c.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "$")]) },
    ].map((f) => ({ ...f, groups: f.groups.filter(([, re]) => items.some((p) => re.test(p[f.key]))) }))
     .filter((f) => f.groups.length > 1);

    const state = { sel: Object.fromEntries(FACETS.map((f) => [f.key, new Set()])), sort: "part", shown: 12, compare: [] };
    const matchFacet = (p, f, set) => !set.size || [...set].some((label) => f.groups.find((g) => g[0] === label)[1].test(p[f.key]));
    const filtered = (skipKey) => items.filter((p) => FACETS.every((f) => f.key === skipKey || matchFacet(p, f, state.sel[f.key])));

    function filtersHTML(prefix) {
      if (!FACETS.length) return `<p class="muted" style="font-size:14px">All ${fam.count} parts in this family share the same spec — no filters needed.</p>`;
      return FACETS.map((f) => {
        const base = filtered(f.key);
        return `<fieldset class="filter-group" style="border:0;padding:0;margin:0"><legend><h4>${f.label}</h4></legend><div class="filter-opts">${f.groups.map(([label, re]) => {
          const n = base.filter((p) => re.test(p[f.key])).length;
          const id = `${prefix}-${f.key}-${label.replace(/\W+/g, "")}`;
          return `<label class="check" for="${id}"><input type="checkbox" id="${id}" data-facet="${f.key}" value="${esc(label)}"${state.sel[f.key].has(label) ? " checked" : ""}${n ? "" : " disabled"}> ${esc(label)} <span class="count">${n}</span></label>`;
        }).join("")}</div></fieldset>`;
      }).join("") + (prefix === "d" ? `<button class="btn btn-ghost btn-sm" type="button" data-clear-filters>Clear filters</button>` : "");
    }

    function render() {
      $("[data-filters]").innerHTML = filtersHTML("d");
      $("[data-filters-mobile]").innerHTML = filtersHTML("m");
      let list = filtered();
      list = list.slice().sort((a, b) => state.sort === "name" ? a.name.localeCompare(b.name) : a.part.localeCompare(b.part, undefined, { numeric: true }));
      const active = Object.values(state.sel).reduce((s, x) => s + x.size, 0);
      const ac = $("[data-active-count]");
      ac.textContent = active; ac.dataset.empty = active === 0;
      $("[data-result-count]").textContent = `${list.length} of ${items.length} parts`;
      $("[data-show-results]").textContent = `Show ${list.length} results`;
      $("[data-grid]").innerHTML = list.length
        ? list.slice(0, state.shown).map((p) => card(p, { compare: true })).join("")
        : `<div class="empty" style="grid-column:1/-1"><p>No parts match these filters.</p><button class="btn btn-ghost btn-sm" type="button" data-clear-filters>Clear filters</button></div>`;
      const more = $("[data-more]");
      more.hidden = list.length <= state.shown;
      more.textContent = `Load more · ${list.length - state.shown} left`;
      $$("[data-compare]").forEach((cb) => { cb.checked = state.compare.includes(cb.dataset.compare); });
      updateCount(false);
      renderDock();
    }

    document.addEventListener("change", (e) => {
      const cb = e.target.closest("[data-facet]");
      if (cb) {
        const set = state.sel[cb.dataset.facet];
        cb.checked ? set.add(cb.value) : set.delete(cb.value);
        state.shown = 12;
        render();
        const again = document.getElementById(cb.id);
        if (again) again.focus();
        return;
      }
      const cmp = e.target.closest("[data-compare]");
      if (cmp) {
        const id = cmp.dataset.compare;
        if (cmp.checked) {
          if (state.compare.length >= 4) { cmp.checked = false; toast(null, "You can compare up to 4 parts"); return; }
          state.compare.push(id);
        } else state.compare = state.compare.filter((x) => x !== id);
        renderDock();
      }
    });
    document.addEventListener("click", (e) => {
      if (e.target.closest("[data-clear-filters]")) { Object.values(state.sel).forEach((s) => s.clear()); render(); }
    });
    $("[data-sort]").addEventListener("change", (e) => { state.sort = e.target.value; render(); });
    $("[data-more]").addEventListener("click", () => { state.shown += 12; render(); });

    // Compare dock + table.
    function renderDock() {
      const dock = $("[data-dock]");
      dock.classList.toggle("is-open", state.compare.length > 0);
      $("[data-dock-thumbs]").innerHTML = state.compare.map((id) => `<img src="${esc(byId.get(id).img)}" alt="${esc(byId.get(id).part)}">`).join("");
      $("[data-dock-label]").textContent = `${state.compare.length} of 4 selected`;
      $("[data-dock-open]").disabled = state.compare.length < 2;
    }
    $("[data-dock-clear]").addEventListener("click", () => { state.compare = []; render(); });
    $("[data-dock-open]").addEventListener("click", () => {
      const ps = state.compare.map((id) => byId.get(id));
      const rows = [["", (p) => `<img src="${esc(p.img)}" alt="">`], ["Part no.", (p) => `<b class="mono" style="color:var(--accent-light)">${esc(p.part)}</b>`],
        ["Name", (p) => `<a href="product.html?id=${p.id}">${esc(p.name)}</a>`], ["Material", (p) => esc(p.material || "—")], ["Size", (p) => esc(p.size || "—")],
        ["Height", (p) => esc(p.height || "—")], ["Cut-out", (p) => esc(p.cutout || "—")], ["Finish", (p) => esc(p.finish || "—")],
        ["", (p) => `<button class="add-btn" type="button" data-add="${p.id}"></button>`]];
      $("[data-compare-table]").innerHTML = `<table class="compare-table"><tbody>${rows.map(([h, fn]) => `<tr><th scope="row">${h}</th>${ps.map((p) => `<td>${fn(p)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
      updateCount(false);
      openSheet("compare");
    });

    // Bottom sheets.
    const backdrop = $("[data-backdrop]");
    let openName = null, opener = null;
    function openSheet(name) {
      opener = document.activeElement;
      openName = name;
      $(`[data-sheet=${name}]`).classList.add("is-open");
      backdrop.classList.add("is-open");
      document.body.style.overflow = "hidden";
      $(`[data-sheet=${name}] [data-sheet-close]`).focus();
    }
    function closeSheet() {
      if (!openName) return;
      $(`[data-sheet=${openName}]`).classList.remove("is-open");
      backdrop.classList.remove("is-open");
      document.body.style.overflow = "";
      openName = null;
      if (opener) opener.focus();
    }
    $("[data-filter-open]").addEventListener("click", () => openSheet("filters"));
    $$("[data-sheet-close]").forEach((b) => b.addEventListener("click", closeSheet));
    backdrop.addEventListener("click", closeSheet);
    addEventListener("keydown", (e) => { if (e.key === "Escape") closeSheet(); });

    render();
  }
})();
