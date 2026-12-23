# ASIF Essentials (Next.js 14)

1. `npm install`
2. `.env.local` e `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `MONGODB_URI`, WhatsApp number, phone, address set korun
3. `npm run dev` -> http://localhost:3000
4. Admin: http://localhost:3000/admin

Product photos are in `public/products/`; homepage slides are in `public/hero/`.

Product details and image paths are stored in `data/products.js`.

Orders are stored in MongoDB. Create a MongoDB Atlas cluster, add the deployment network access rule, and create a database user. Set `MONGODB_URI` to the Atlas connection string and optionally set `MONGODB_DB` (defaults to `asif_essentials`). Set `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `MONGODB_URI`, `NEXT_PUBLIC_WHATSAPP`, `NEXT_PUBLIC_PHONE`, and `NEXT_PUBLIC_ADDRESS` in the Vercel project environment settings, then redeploy. Do not commit database credentials.
# asif-essentials
