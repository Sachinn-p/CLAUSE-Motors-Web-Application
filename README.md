# CLAUSE Electric Rickshaw — Web Application

Multi-page customer showroom and dealer admin application built from `CLAUSE_Developer_Assets.zip` and `CLAUSE_Website_Requirements_Rev03.docx`, designed in OpenPencil (`/home/sachinn-p/design/CLAUSE-Studio.fig`, previews in [design/previews](design/previews/)).

## Pages

### Customer Showroom
- `/` — Home (hero featuring `ASI016`, 6-model launch grid with Quick View modal, About strip, direct Contact band)
- `/models` — Full catalogue with search, photo-availability filters, price sorting, Quick View modal, and Compare toggles
- `/models/:id` — Dedicated model page with interactive gallery (thumbnails, Prev/Next, swipe & keyboard controls), confirmed specs table, and pre-filled Call / WhatsApp links
- `/compare` — Side-by-side comparison for up to 3 models
- `/about` — Verified business overview and offline buying workflow
- `/contact` — Direct `Call Now` (`tel:+917047289488`), `Open WhatsApp`, Kulpi location note, and WhatsApp message composer (`Get Directions` stays hidden until the exact showroom pin is verified in Admin)

### Dealer Admin Console (`/admin`)
- `/admin/login` — Session-based dealer sign-in (`scrypt` password hashing + HttpOnly signed cookie)
- `/admin` — Overview dashboard (published, hold/draft, missing photos, specs pending, attention queue, activity log)
- `/admin/models` — Models manager (search, status filter, reorder display order, publish/hold toggle, delete confirm)
- `/admin/models/:id` — Full model editor with identity/pricing, multipart photo upload, Asset Library picker, cover/order controls, technical specs (blank fields omitted publicly), internal notes, and live customer card preview
- `/admin/media` — Asset Library grouped by Rev 03 asset packs, E-Hold (`BL 642 YAARI`), and dealer uploads
- `/admin/settings` — Single source of truth for brand copy, featured hero model, contact numbers, working hours, email, and verified Google Maps pin toggle

## Default Admin Credentials (Local Preview)
- **Email:** `admin@clausemotors.local`
- **Password:** `ClauseAdmin@2026`
- Override via environment variables: `CLAUSE_ADMIN_EMAIL`, `CLAUSE_ADMIN_PASSWORD`, `CLAUSE_SESSION_SECRET`.

## Data & Privacy Notes
- Persists atomically to `data/store.json` (with rolling backup at `data/store.bak.json`).
- Uploaded dealer photos are saved to `data/uploads/` with MIME and magic-byte validation (PNG, JPEG, WEBP, max 8 MB).
- `BL 642 YAARI` (Asset Group E) is kept in **Hold** status and hidden from public pages. Its images under `/media/hold/...` require admin authentication until explicitly attached to a published model.
- No unverified technical specifications or unapproved poster claims (URL, test drive, certification badge) are published.

## Scripts
```bash
npm run dev      # Start Express API (port 4000) + Vite dev server (port 5173)
npm run build    # Typecheck and build production bundle to dist/
npm start        # Run production Express server serving API + dist/ on port 4000
npm run check    # Run end-to-end API, auth, hold-media, and sync smoke checks
```
