# The Runway Edit — AI Fashion Showroom

[**Explore the live showroom ↗**](https://www.samizai.com/showroom/runway)

An independent, English-language fashion portfolio concept exploring a more visual way to browse clothing. It is a product experience demonstration, **not a real store**.

## What the demo does

- Explore 10 garments and 20 AI-assisted model presentations.
- Move through the runway with mouse drag, touchscreen gestures or arrow controls.
- Filter the catalog, switch model presentations and inspect garment details with zoom.
- Select a size, add items to a browser-local demo bag and edit quantities.
- No prices, checkout, order placement, payment details, accounts or backend.

## Run locally

This repository contains only the isolated showroom interface and demo-bag logic. Garment visuals are loaded from the publicly available live Samiz AI demo; an internet connection is required for images. There is no private business code or configuration.

```sh
npm install
npm run dev
```

Open http://localhost:3000. Use Node.js 22 or newer.

## Structure

| File | Purpose |
| --- | --- |
| `app/Runway.tsx` | Interactive runway, gestures, detail viewer, demo bag |
| `app/PurchaseOptions.tsx` | Size selection and demo shopping interaction |
| `app/catalog.ts` | Fictional sample catalog |
| `app/cart.ts` | Pure functions for quantity limits, storage validation and basket state |
| `app/runway.module.css` | Responsive styling |
| `app/cart.test.mjs` | Automated cart tests |

Run `npm test` to verify cart logic. The full dependency installation and compilation are not part of the isolated test suite; the corresponding public site is deployed separately.

## AI-assisted product development

I defined the product concept, designed the interaction flows, directed AI-assisted implementation and visual generation, and iterated on the public experience. This is an independent design study; imagery is illustrative, not a verified fit or product offer, and no affiliation with depicted clothing brands is implied.

**Hamed Samizadeh** · [Samiz AI](https://www.samizai.com/) · [LinkedIn](https://www.linkedin.com/in/hamed-samizadeh-b0b22b176/)
