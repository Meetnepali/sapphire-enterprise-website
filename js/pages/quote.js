(function () {
  const { $, esc, byId, quote, fmt, variantOptions, bindDropzone, validate, sendRequest, toast } = window.S;
  const files = bindDropzone($("[data-drop]"), $("[data-files]"), renderSummary);

  function render() {
    const items = quote.items;
    $("[data-heading]").textContent = items.length ? `${items.length} part${items.length === 1 ? "" : "s"}, ready to quote.` : "Your quote list is empty.";
    $("[data-items]").innerHTML = items.length ? items.map((it, i) => {
      const p = byId.get(it.id);
      const v = variantOptions(p);
      return `<div class="quote-item">
        <a href="product.html?id=${p.id}"><img src="${esc(p.img)}" alt="${esc(p.name)}"></a>
        <div>
          <span class="tag">${esc(p.part)}</span>
          <h3><a href="product.html?id=${p.id}">${esc(p.name)}</a></h3>
          <div class="opts">
            ${v ? `<label class="sr-only" for="opt-${i}">${v.label}</label><select class="select" id="opt-${i}" data-opt="${i}" data-label="${v.label}">${v.values.map((x) => `<option${(it.opts || {})[v.label] === x ? " selected" : ""}>${esc(x)}</option>`).join("")}</select>` : ""}
            ${p.finish ? `<span class="chip" style="height:40px">${esc(p.finish)}</span>` : ""}
          </div>
          <label class="sr-only" for="note-${i}">Note for ${esc(p.part)}</label>
          <input class="note" id="note-${i}" data-note="${i}" placeholder="Add a note (finish, keyed-alike, packing…)" value="${esc(it.note || "")}">
        </div>
        <div class="side">
          <div class="qty" style="height:42px"><button type="button" data-step="${i}" data-d="-1" aria-label="Decrease">−</button><input type="number" min="1" value="${it.qty}" data-qty="${i}" aria-label="Quantity of ${esc(p.part)}"><span>pcs</span><button type="button" data-step="${i}" data-d="1" aria-label="Increase">+</button></div>
          <button class="remove" type="button" data-remove="${i}">Remove</button>
        </div>
      </div>`;
    }).join("") : `<div class="empty" style="margin-top:18px"><p>Add parts from the catalogue, or just attach a drawing below and tell us what you need.</p><a class="btn btn-primary btn-sm" href="products.html">Browse 185 parts</a></div>`;
    renderSummary();
  }
  function renderSummary() {
    const n = quote.items.length;
    $("[data-summary]").textContent = n ? `${n} part${n === 1 ? "" : "s"} · ${fmt(quote.totalQty())} pcs${files.length ? ` · ${files.length} file${files.length === 1 ? "" : "s"}` : ""}` : files.length ? `${files.length} drawing${files.length === 1 ? "" : "s"} attached` : "No parts yet";
  }

  const items = $("[data-items]");
  items.addEventListener("click", (e) => {
    const step = e.target.closest("[data-step]");
    if (step) {
      const i = +step.dataset.step, cur = quote.items[i].qty;
      quote.update(i, { qty: Math.max(1, cur + (+step.dataset.d) * (cur >= 100 ? 50 : 10)) });
      render();
    }
    const rm = e.target.closest("[data-remove]");
    if (rm) { quote.remove(+rm.dataset.remove); render(); }
  });
  items.addEventListener("change", (e) => {
    const t = e.target;
    if (t.dataset.qty) { quote.update(+t.dataset.qty, { qty: Math.max(1, parseInt(t.value, 10) || 1) }); render(); }
    if (t.dataset.opt) { const i = +t.dataset.opt; quote.update(i, { opts: { ...quote.items[i].opts, [t.dataset.label]: t.value } }); }
  });
  items.addEventListener("input", (e) => {
    const t = e.target;
    if (t.dataset.note !== undefined) { quote.items[+t.dataset.note].note = t.value; clearTimeout(t._s); t._s = setTimeout(() => quote.save(), 300); }
  });

  const form = $("[data-form]");
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!quote.items.length && !files.length && !form.message.value.trim()) { toast(null, "Add a part, a drawing or a message first"); return; }
    if (!validate(form)) return;
    const btn = $("[data-submit]");
    btn.disabled = true; btn.textContent = "Sending…";
    const fields = Object.fromEntries(new FormData(form).entries());
    fields.send_catalogue = form.send_catalogue.checked ? "yes" : "no";
    try {
      const { ref, via } = await sendRequest({ kind: "quote", fields, items: quote.items, files });
      quote.clear();
      setTimeout(() => { location.href = `quote-sent.html?ref=${encodeURIComponent(ref)}&via=${via}`; }, via === "whatsapp" ? 600 : 0);
    } catch (err) {
      btn.disabled = false; btn.textContent = "Send quote request";
      toast(null, "Couldn’t send just now — please try again or call us.");
    }
  });

  render();
})();
