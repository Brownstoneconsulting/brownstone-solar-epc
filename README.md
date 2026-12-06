# Brownstone Solar EPC Company — Pure Static Multi-Page Website

A corporate-grade, 13-page Indian Solar EPC website for **Brownstone Solar EPC Company** (Mumbai, Maharashtra, India), built with **Pure Static HTML5 + Tailwind CSS (CDN) + Lucide Icons (CDN) + Vanilla JavaScript + jsPDF (CDN)**.

- **Zero Node.js / Zero npm / Zero Build Step**
- **Works directly on `file://`** — just double-click `index.html` in Chrome or Edge!
- **GitHub Pages Ready** — upload this folder directly to any GitHub repository and enable GitHub Pages on the root branch.

## Pages Included
- `index.html` — Home (Animated Hero, Happy Indian Family PM Surya Ghar Video, Services, Industries, Brand Partners, FAQ)
- `about.html` — Company Overview, MNRE/ISO/DISCOM Credentials & 6-Step Workflow
- `leadership.html` — Ali Shaikh & Sayyed Ayaan Khalid + Green Energy Vision
- `services-residential.html` — Residential Solar EPC + PM Surya Ghar 540W Panel & Subsidy Table
- `services-commercial.html` — Commercial & Industrial Solar EPC (Capex/Opex, 40% AD, 3-Yr ROI)
- `services-ev-battery.html` — EV Charging & LiFePO4 Battery Storage (BESS)
- `services-installation.html` — Wind-Tested Installation, Earthing, DISCOM Net-Metering & O&M
- `industries-manufacturing.html`, `industries-commercial.html`, `industries-housing.html`, `industries-warehouses.html`
- `calculator.html` — Interactive Solar & Subsidy Calculator + Client-Side PDF Quotation (`jsPDF`)
- `book-survey.html` — 14-Day Interactive Date Picker + Time Slot Grid + WhatsApp Booking (`918652168748`)

## Phase 2 Config Files
- `./js/solarRateConfig.js` — All per-kW rates, 540W panel specs, DISCOM tariffs, subsidy slabs, and WhatsApp number.
- `./js/bookingConfig.js` — 14-day schedule generator, demo booked slots, and WhatsApp booking link builder.
- `./js/layout.js` — Shared Top PM Surya Ghar Government Bar, Sticky Dropdown Navbar, Mobile Drawer, and Corporate Footer (injected without `fetch()` so `file://` works cleanly).
- `./media/MEDIA_CHECKLIST.md` — Exact filenames for dropping in your local portraits, photos, and MP4 videos.
