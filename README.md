# ASIF Essentials (Next.js 14)

1. `npm install`
2. `.env.local` e ADMIN_PASSWORD, WhatsApp number, phone, address change korun
3. `npm run dev` -> http://localhost:3000
4. Admin: http://localhost:3000/admin

Product photos are in `public/products/`; homepage slides are in `public/hero/`.

Product details and image paths are stored in `data/products.js`.

Orders are stored in `data/orders.json` for local/VPS use. This file is excluded from Git. Before deploying to Vercel, connect a persistent database and update `lib/orders.js`; Vercel's function filesystem is not a persistent order store. Set `ADMIN_PASSWORD`, `NEXT_PUBLIC_WHATSAPP`, `NEXT_PUBLIC_PHONE`, and `NEXT_PUBLIC_ADDRESS` in the Vercel project environment settings.
# asif-essentials
