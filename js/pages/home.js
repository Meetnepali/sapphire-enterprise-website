(function () {
  const { $, $$, byId, families, card, esc } = window.S;

  // Floating parts around the hero headline (positions follow the D1 design).
  const floaters = [
    ["set-14", "6%", "22%", "-6deg", "0s"], ["sel-16", "84%", "18%", "6deg", "-2s"],
    ["sei-11", "10%", "62%", "5deg", "-4s"], ["seh-27", "82%", "60%", "-5deg", "-1s"],
    ["7starknobfemale", "22%", "80%", "8deg", "-3s"], ["sek-16", "70%", "80%", "-8deg", "-5s"],
  ];
  $("[data-floaters]").innerHTML = floaters.map(([id, x, y, r, d]) => {
    const p = byId.get(id);
    return `<div class="floater" style="left:${x};top:${y};--r:${r};animation-delay:${d}"><img src="${esc(p.img)}" alt=""><span>${esc(p.part)}</span></div>`;
  }).join("");
  // Small parallax on pointer move (desktop only).
  if (matchMedia("(pointer: fine)").matches && !window.S.reduceMotion) {
    const els = $$(".floater");
    addEventListener("pointermove", (e) => {
      const dx = e.clientX / innerWidth - 0.5, dy = e.clientY / innerHeight - 0.5;
      els.forEach((el, i) => { el.style.translate = `${dx * (12 + i * 4)}px ${dy * (12 + i * 4)}px`; });
    }, { passive: true });
  }

  // Ticker (duplicated once so the -50% loop is seamless).
  const tick = ["sel-11", "seh-14", "set-17", "sei-12", "sek-16", "seb-13", "sel-27", "seh-33", "set-23", "sei-16", "sek-21", "seb-24", "sel-43"]
    .map((id) => `<a href="product.html?id=${id}">${esc(byId.get(id).part)} · ${esc(byId.get(id).name)}</a>`).join("");
  $("[data-ticker]").innerHTML = tick + tick.replace(/<a /g, '<a aria-hidden="true" tabindex="-1" ');

  // Sticky family stage: the list item nearest the viewport centre drives the image.
  const list = $("[data-families]");
  const stage = $("[data-stage]");
  list.innerHTML = families.map((f, i) => `<li data-i="${i}"><a href="products.html?family=${f.slug}">${esc(f.name)}<span class="count">${f.count} PARTS</span></a></li>`).join("");
  stage.innerHTML = families.map((f, i) => `<img src="${esc(f.cover)}" alt="" data-i="${i}" loading="lazy">`).join("");
  const items = $$("li", list), imgs = $$("img", stage);
  function activate(i) {
    items.forEach((el, k) => el.classList.toggle("is-active", k === i));
    imgs.forEach((el, k) => el.classList.toggle("is-active", k === i));
    const f = families[i];
    $("[data-stage-label]").textContent = `${f.name.toUpperCase()} · ${f.count} PARTS`;
    $("[data-stage-index]").textContent = `${String(i + 1).padStart(2, "0")} / ${String(families.length).padStart(2, "0")}`;
    $("[data-stage-progress]").style.width = `${((i + 1) / families.length) * 100}%`;
  }
  activate(0);
  const io = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) activate(+e.target.dataset.i); }), { rootMargin: "-45% 0px -45% 0px" });
  items.forEach((el) => { io.observe(el); el.addEventListener("pointerenter", () => activate(+el.dataset.i)); });

  // Most requested rail.
  const track = $("[data-rail-track]");
  track.innerHTML = ["sel-19", "set-14", "seh-14", "sei-13", "sek-14", "sel-16", "seh-11", "sei-12"].map((id) => card(byId.get(id))).join("");
  $$("[data-rail]").forEach((b) => b.addEventListener("click", () => track.scrollBy({ left: +b.dataset.rail * track.clientWidth * 0.8, behavior: "smooth" })));

  // Blueprint → part morph, loops while visible.
  const morph = $("[data-morph]");
  let timer;
  new IntersectionObserver(([e]) => {
    clearInterval(timer);
    if (e.isIntersecting) timer = setInterval(() => morph.classList.toggle("is-part"), 2600);
  }, { threshold: 0.4 }).observe(morph);
})();
