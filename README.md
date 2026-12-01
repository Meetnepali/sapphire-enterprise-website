# Sapphire Enterprise website

The Sapphire Motion (direction D) design from `../sapphire-website.pen`, built as a static site:
plain HTML, CSS and JavaScript with no build step or framework. It works on any static host
(Netlify, Vercel, Cloudflare Pages, GitHub Pages, cPanel).

## Run locally

```bash
cd website
python3 -m http.server 8765
# open http://127.0.0.1:8765
```

## Pages

| Page | File | Design |
|---|---|---|
| Home | `index.html` | D1 / M1 |
| All products · category | `products.html`, `products.html?family=panel-locks` | D4, D5 / M3, M4 |
| Product | `product.html?id=sel-16` | D6 / M5 |
| Search, ⌘K / `/` palette | `search.html?q=…`, on every page | D7, D7b / M6 |
| Quote list → sent | `quote.html` → `quote-sent.html` | D8, D9 / M7, M8 |
| Made to drawing | `made-to-drawing.html` | D10 / M9 |
| Industries | `industries.html` | D11 / M10 |
| About | `about.html` | D12 / M11 |
| Contact | `contact.html` | D13 / M12 |
| Catalogue + printable PDF | `catalogue.html`, `catalogue-print.html[?family=…]` | D14 / M13 |
| 404 | `404.html` | D15 / M14 |

## Files

- `css/styles.css`: all styles. Design tokens live in `:root`. Breakpoints are 1180, 960, 720 and 380px.
- `js/app.js`: shared header and footer, ⌘K search, quote list (kept in `localStorage`), toasts,
  form sending, scroll reveals, and the two WebGL shaders ported 1:1 from `../shaders/*.glsl`.
- `js/pages/*.js`: logic for the home, products, product and quote pages.
- `js/data.js`: **generated** from the catalogue CSV (185 parts, 9 families). Don't edit it by hand.
  To regenerate it, run `python3 website/tools/build-data.py` from the `Sapphire Enterprise Work` folder.
- `img/products/`: product photos.
- `img/products/variants/<PART>/<size>.jpg`: optional photo per size, e.g. `variants/SEL-11/35mm.jpg`.
  The file name must match the size shown on the product page (`35mm`, `40mm Length`, …; case and spaces don't matter).
  Re-run `build-data.py` after adding photos; the product page then swaps to that photo when the size is picked.

## Before launch

1. **Forms.** Set `CONTACT.formEndpoint` in `js/app.js` to a form backend that accepts a multipart POST
   (Formspree, Getform, or your own API). Until then, the quote, drawing and contact forms open
   WhatsApp (+91 83479 17271) with the request filled in, and drawings must be attached in that chat.
2. **Contact details** live in `CONTACT` in `js/app.js`: phone/WhatsApp +91 83479 17271,
   sapphireenterprise30@gmail.com, Vadodara. The full street address and pincode are still to come
   (search `TODO(client)` in `contact.html`).
3. **Claims to confirm:** ±0.05 mm tolerance, 48h drawing review, quote within a working day,
   ~7 days for samples, 2–4 weeks for production.
4. **Photos** still carry the Sky Engineering watermark, and part numbers keep the `SE-` prefix. Reshoot
   or replace both before going live.
5. **Domain.** Add `<link rel="canonical">`, a sitemap and Open Graph images once the domain is known.
