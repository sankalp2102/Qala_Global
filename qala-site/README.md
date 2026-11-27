# Qala Global site (Next.js, frontend only)

## Run it on your computer (needs Node 18+)
1. Open Terminal in this folder.
2. `npm install`
3. `npm run sync:content`  (one time, BEFORE Shopify closes. Needs internet. Copies collection pages, product order and FAQ/policy pages from the live site into the data folder.)
4. `npm run dev`  then open http://localhost:3100 (or the port shown).
5. `npm run build` to test the production build.

## Images
- Default: images load from Shopify's CDN (works only while Shopify is live).
- After the bucket copy finishes: set NEXT_PUBLIC_MEDIA_MODE=bucket and NEXT_PUBLIC_MEDIA_BASE=<bucket URL> in a .env.local file, and add data/media_map.json.

## Notes
- No cart, checkout, forms, wishlist or login. Contact is by email.
- Currency converter is built in (footer and Bulk Price tab).
- Prices shown are the same public "Landed Price" as the live site. Internal cost and margin fields are not in this folder.
