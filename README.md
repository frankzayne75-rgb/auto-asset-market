# Auto Asset Market

Standalone rebuild of the Auto Asset Market marketplace: nationwide repossessed inventory, vehicle pages, saved lists, inquiries, financing, reviews, shipping, buyer guides, and an admin console.

Listings ship in `data/vehicles.json` (50 vehicles). The admin can add/edit/delete vehicles in the browser; export JSON when you are ready to deploy permanent changes.

## Run locally

```bash
python3 -m http.server 8877 --bind 127.0.0.1
```

Open http://127.0.0.1:8877/ and http://127.0.0.1:8877/admin.html

Default admin password: `aam-admin` (change in `js/config.js` or Admin → Settings).

## Admin

`admin.html` manages:

- Dashboard stats
- Vehicles (add / edit / delete, photos, video, homepage featured/recent flags, title, state, damage notes)
- Inquiries and financing leads from the public site
- Reviews (delete locally posted reviews)
- Settings (password, sales email, form endpoint)
- Import / export `vehicles.json` for deployment

Admin changes update the live site immediately in the same browser via local storage. For hosting, export vehicles JSON and replace `data/vehicles.json`.

## Deploy

Static site — upload the project root to Netlify, Vercel, Cloudflare Pages, Hostinger, or GitHub Pages. No build step.

## Forms

Set `formEndpoint` in `js/config.js` (or Admin → Settings) to FlowForm/Formspree to email submissions. Without it, inquiries still confirm and appear in Admin → Inquiries.

## Performance

Remote photos are resized via Pexels/Unsplash/Cloudinary URL params, cards use aspect-ratio placeholders, scripts are deferred, and CDN hosts are preconnected.
