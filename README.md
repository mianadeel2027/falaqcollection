# Falaq Collection: online store

*Elegance in Every Thread*

The Falaq Collection online store for Pakistan sells ladies suits, gents suits, bedsheets, razai and comforters, and bed covers. It is built mobile-first, with a full admin panel, Cash on Delivery checkout and WhatsApp ordering.

**Stack:** Next.js 16 (App Router, server actions) · React 19 · Tailwind CSS 4 · PostgreSQL · Prisma 7 · Recharts · Cloudinary image storage
**Hosting (free to start):** Netlify (website) + Neon (PostgreSQL) + Cloudinary (images)

---

## Features

**Storefront**
- Homepage: editable announcement bar, sticky header, hero banner, shop by category, new arrivals, featured Ladies, Gents and Bedroom collections, promo banner, best sellers, "Why shop with us", testimonials, Instagram gallery, newsletter, full footer
- Category pages at `/collections/<slug>`, plus `/shop`, `/new-arrivals`, `/sale`, `/best-sellers` and `/search`
- Filters for price range, size, colour, fabric, category, in stock, new arrivals and best sellers. Sorting by popularity, latest, and price low to high or high to low. Pagination.
- Product cards show a discount label, a NEW badge, rating, availability, a wishlist heart, quick view and add to cart
- Product pages: gallery with hover zoom and a full-screen viewer, size and colour (or dimensions) selection with per-option stock, quantity, Add to Cart, Buy Now, wishlist, a WhatsApp enquiry with the product name and link, delivery and return information, specifications (fabric, pieces, dimensions, filling, thickness…), customer reviews (moderated) and related products
- Cart and checkout: prices are always recalculated on the server, with a delivery charge and a free-delivery threshold. Guest checkout collects name, mobile, WhatsApp, email, address, city, province, postal code and notes. The order is validated on the server, and stock is reserved in a database transaction.
- Payment methods: Cash on Delivery, Bank Transfer, Easypaisa and JazzCash. Each appears **only when it is switched on and its account details are filled in** under Admin → Settings. An online card gateway has an integration point in `src/lib/payments.ts` and stays hidden until a provider is implemented.
- Order confirmation shows a unique order ID (`FC-YYMMDD-XXXXX`), a private order link, the summary, payment instructions and the delivery address. Confirmation emails are sent when SMTP is configured.
- Order tracking with the order number and mobile number, a device-saved wishlist, and policy and contact pages
- A floating WhatsApp button on every page once a number is set in Admin → Settings. No number is hard-coded.

**Admin panel** (`/admin`)
- Secure sign-in: bcrypt password hashes, a signed httpOnly session cookie, rate-limited login, and server-side checks on every page and action
- Dashboard: total sales, total, pending and completed orders, customers, low stock, recent orders and a monthly sales chart
- Products: add, edit and delete, upload multiple images (reorderable), regular and sale price, SKU, fabric, category-specific attributes, size/colour options with stock, featured and best-seller flags, SEO fields
- Categories: name, URL, product type, image, menu order, SEO fields, visibility
- Orders: filter by status, search, order details, one-click Confirm → Processing → Shipped → Delivered, cancel (stock is returned automatically), payment status and reference, history notes, a WhatsApp confirmation message to the customer, and a printable invoice
- Customers: search, contact details, order history and total spend
- Product review moderation, testimonials, homepage banners, the Instagram gallery and newsletter subscribers (with CSV export)
- Settings: store name, tagline, logo, announcement messages, contact details, WhatsApp number, social links, delivery charges, payment accounts, About and policy texts, and Google Analytics, Search Console and Meta Pixel IDs
- Reports: daily, weekly, monthly and yearly sales, product performance, orders by status and sales by payment method

**SEO:** per-page titles, descriptions and canonical URLs, Open Graph tags, Product, Organization and BreadcrumbList JSON-LD, `sitemap.xml` (with images), `robots.txt`, clean category URLs and image alt text. Analytics and the Meta Pixel load only after their IDs are entered.

---

## Run it locally

Requirements: Node.js 22+, PostgreSQL 15+ (a local install, Docker, or a free Neon database).

```bash
git clone https://github.com/adnan267/falaqcollection.git
cd falaqcollection
npm install                 # also generates the Prisma client
cp .env.example .env        # then fill in DATABASE_URL, AUTH_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD
npm run db:migrate          # creates the tables
npm run db:seed             # categories, sample products, banners, settings and your admin account
npm run dev                 # http://localhost:3000  ·  admin at http://localhost:3000/admin
```

`npm run db:seed -- --demo` also adds sample testimonials and reviews, so you can preview those sections locally. Don't use `--demo` on the live site.

### Environment variables

See [`.env.example`](.env.example) for the full list with comments. The essentials:

| Variable | Required | Purpose |
|---|---|---|
| `DATABASE_URL` | yes | PostgreSQL connection the app uses (Neon: the **pooled** string) |
| `DIRECT_URL` | for migrations | Direct connection for `prisma migrate` (Neon: the string without `-pooler`) |
| `AUTH_SECRET` | yes | 32+ random characters that sign admin sessions (`openssl rand -base64 48`) |
| `NEXT_PUBLIC_SITE_URL` | yes | e.g. `https://falaqcollection.com` (no trailing slash) |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | for seeding | First admin account created by `npm run db:seed` |
| `CLOUDINARY_*` | yes on Netlify | Image uploads from the admin panel |
| `SMTP_*`, `ORDER_NOTIFY_EMAIL` | optional | Order confirmation and new-order emails |

### Admin accounts

- The first admin is created by `npm run db:seed` from `ADMIN_EMAIL` and `ADMIN_PASSWORD` (at least 10 characters).
- To add another admin or reset a password: `npm run admin:create -- name@example.com "a-strong-password" "Full Name"`

### Useful scripts

| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build / server |
| `npm run lint` · `npm run typecheck` | ESLint · TypeScript |
| `npm run db:migrate` | Create/apply migrations in development |
| `npm run db:deploy` | Apply migrations in production |
| `npm run db:seed` | Seed categories, sample products, settings and the admin |
| `npm run admin:create` | Create an admin or reset an admin password |

---

## Deploy for free: Neon + Cloudinary + Netlify

### 1. Database (Neon)
1. Create a free account at [neon.com](https://neon.com) and a project (choose the region closest to your users, e.g. Singapore or Frankfurt).
2. From **Connect**, copy two connection strings: the **pooled** one (host contains `-pooler`) for `DATABASE_URL`, and the **direct** one for `DIRECT_URL`.
3. From your computer, with those values in `.env`, run once:
   ```bash
   npx prisma migrate deploy
   npm run db:seed
   ```

### 2. Images (Cloudinary)
1. Create a free account at [cloudinary.com](https://cloudinary.com).
2. On the dashboard, copy the **Cloud name**, **API key** and **API secret** into `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY` and `CLOUDINARY_API_SECRET`.
3. Uploaded images are served with automatic format and quality (`f_auto,q_auto`) at the right width for each screen.

### 3. Website (Netlify)
1. At [app.netlify.com](https://app.netlify.com), choose **Add new site → Import an existing project → GitHub**, and pick `adnan267/falaqcollection`.
2. Netlify reads `netlify.toml` (it runs `prisma migrate deploy`, then `npm run build`). Leave the build settings as they are.
3. Under **Site configuration → Environment variables**, add every variable from the table above with your real values. Set `NEXT_PUBLIC_SITE_URL` to your domain.
4. Deploy. Sign in at `https://<your-site>/admin`.

### 4. Domain (falaqcollection.com)
1. In Netlify: **Domain management → Add a domain** → `falaqcollection.com`.
2. At your domain registrar, either switch the nameservers to Netlify DNS (simplest), or add the records Netlify shows: an `A`/`ALIAS` record for the root and a `CNAME` for `www`.
3. Netlify issues a free HTTPS certificate automatically. Then set `NEXT_PUBLIC_SITE_URL=https://falaqcollection.com` and redeploy.
4. In [Google Search Console](https://search.google.com/search-console), add the domain, paste the verification code into Admin → Settings, and submit `https://falaqcollection.com/sitemap.xml`.

> **Free-plan limits:** Netlify's free plan gives a monthly allowance of credits that deploys, bandwidth and requests draw from. Cloudinary serving the images keeps bandwidth low. When the store gets busy, upgrade Netlify (or Neon) and nothing else changes. Vercel's free Hobby plan is for non-commercial projects only, so it isn't suitable for a shop.

---

## Before launch: checklist for the store owner

The code ships with sample content so it looks complete. Replace these in the admin panel before going live:

- [ ] **Product photos.** The seeded products use brand-coloured *placeholder* patterns from `public/placeholders/`. Upload real photos (portrait 4:5, about 1200×1500) or delete the sample products and add your own.
- [ ] **Hero and promo banners** (Admin → Homepage content), **category images** (Admin → Categories) and the **Instagram gallery**.
- [ ] **WhatsApp number, phone, email, address and social links** (Admin → Settings). The WhatsApp button and contact links stay hidden until these are set.
- [ ] **Delivery charge and free-delivery amount.** The seed uses Rs. 250 and Rs. 5,000 as examples.
- [ ] **Payment accounts** for Bank Transfer, Easypaisa and JazzCash, if you want to offer them. Only Cash on Delivery is on by default.
- [ ] **Policies:** the seeded About, Shipping, Return, Privacy and Terms texts are drafts. Review them, ideally with legal advice.
- [ ] **Testimonials:** the samples are hidden by default. Publish only genuine customer feedback.
- [ ] Change the admin password from the one used for seeding, and keep `AUTH_SECRET` private.
- [ ] Add your Google Analytics and Meta Pixel IDs if you use them.

---

## Project structure

```
prisma/              schema, migrations, seed
public/brand/        logo files from the Falaq brand guide, OG image
public/placeholders/ sample textile-pattern images (replace before launch)
scripts/             create-admin, placeholder generator
src/app/(store)/     storefront routes
src/app/admin/       admin login, panel pages, server actions, invoice
src/app/actions/     storefront server actions (checkout, reviews, newsletter, tracking)
src/components/      store/ (storefront UI), admin/ (admin UI), ui/ (icons, image)
src/lib/             db, catalog queries, order placement, settings, auth, storage, payments, reports
src/proxy.ts         redirects signed-out visitors away from /admin
```

## Security notes

- Prices, discounts, delivery fees and stock are always computed on the server from the database. Browser-sent prices are ignored.
- Stock is decremented in a transaction with a `stock >= quantity` guard, so two customers can't buy the last item twice. Cancelling an order returns stock.
- Order pages need the private key from the confirmation link. Tracking needs the order number and the matching mobile number.
- Uploads are limited to JPG, PNG, WebP and AVIF up to 5 MB, and are checked by their file contents, not their extension.
- Rate limits protect admin login, checkout, reviews, newsletter and tracking. They are kept in memory per server instance. For heavy traffic, move them to Redis (for example Upstash).
- Security headers (`X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy`) are set in `next.config.ts`, and admin pages are `noindex`.

## What was tested

- Navigation across every storefront and admin route, plus 404 handling
- Filtering by size, price, category and stock, sorting, search and pagination
- Cart maths (line totals, the free-delivery threshold, delivery charges) against the stored order
- Checkout validation (required fields, Pakistani mobile format, province, postal code) and order creation with stock deduction
- Admin sign-in (wrong password rejected, rate limiting), product create/edit with image upload and options, order confirm, cancel with restock, and settings validation for payment methods
- Layout at mobile (390 px), tablet and desktop widths, with no horizontal overflow
- `npm run lint`, `npm run typecheck` and `npm run build`
