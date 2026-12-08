/**
 * Seeds categories, demo products, banners and store settings.
 *   npm run db:seed            → catalogue + settings (+ admin from ADMIN_EMAIL / ADMIN_PASSWORD)
 *   npm run db:seed -- --demo  → also adds sample testimonials, reviews and orders for local previews.
 * Product images are brand-coloured placeholders: replace them with real photos in the admin panel.
 */
import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient, type CategoryKind } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });
const DEMO = process.argv.includes("--demo");
const slug = (s: string) => s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const categories: { name: string; slug: string; kind: CategoryKind; image: string; description: string; seoTitle: string; seoDesc: string }[] = [
  { name: "Ladies Suits", slug: "ladies-suits", kind: "LADIES", image: "/placeholders/cat-ladies.svg", description: "Lawn, cotton, linen and embroidered suits for every day and every occasion.", seoTitle: "Ladies Suits Online in Pakistan", seoDesc: "Shop stitched and unstitched ladies suits online in Pakistan: lawn, cotton, khaddar and embroidered collections with nationwide delivery." },
  { name: "Gents Suits", slug: "gents-suits", kind: "GENTS", image: "/placeholders/cat-gents.svg", description: "Wash & wear, cotton and karandi suits with a refined, classic finish.", seoTitle: "Gents Suits Online in Pakistan", seoDesc: "Buy gents shalwar kameez suits online in Pakistan: wash and wear, cotton and karandi fabrics, stitched and unstitched." },
  { name: "Bedsheets", slug: "bedsheets", kind: "BEDDING", image: "/placeholders/cat-bedding.svg", description: "Soft cotton bedsheets and complete bedding sets for restful nights.", seoTitle: "Bedsheets & Bedding Sets Online in Pakistan", seoDesc: "Shop cotton bedsheets and bedding sets online in Pakistan in king, queen and single sizes with cash on delivery." },
  { name: "Razai & Comforters", slug: "razai-comforters", kind: "RAZAI", image: "/placeholders/cat-razai.svg", description: "Warm razai, quilts and comforters for Pakistani winters.", seoTitle: "Razai & Comforters Online in Pakistan", seoDesc: "Buy razai, quilts and comforters online in Pakistan with cotton, polyester and fibre fillings in single and double sizes." },
  { name: "Bed Covers", slug: "bed-covers", kind: "BED_COVER", image: "/placeholders/cat-covers.svg", description: "Quilted and printed bed covers that finish a bedroom beautifully.", seoTitle: "Bed Covers Online in Pakistan", seoDesc: "Shop quilted and printed bed covers online in Pakistan for king and queen beds, delivered nationwide." },
];

type Seed = { name: string; cat: string; price: number; sale?: number; fabric: string; desc: string; attrs?: Record<string, string>; sizes?: string[]; colors?: string[]; stock?: number; featured?: boolean; best?: boolean; daysAgo?: number };

const products: Seed[] = [
  { name: "Noor Embroidered Lawn 3-Piece", cat: "ladies-suits", price: 6490, sale: 5290, fabric: "Lawn", desc: "Airy summer lawn with a finely embroidered neckline, paired with a printed chiffon dupatta and dyed cambric trouser.", attrs: { pieces: "3-piece: shirt, dupatta, trouser", stitching: "Unstitched" }, sizes: ["Unstitched"], colors: ["Dusty Rose", "Ivory", "Mint"], featured: true, best: true, daysAgo: 3 },
  { name: "Gulnaar Printed Cotton Suit", cat: "ladies-suits", price: 3990, fabric: "Cotton", desc: "Everyday printed cotton with a soft hand-feel and a coordinated printed dupatta.", attrs: { pieces: "3-piece", stitching: "Stitched" }, sizes: ["S", "M", "L", "XL"], colors: ["Plum", "Mustard"], best: true, daysAgo: 12 },
  { name: "Mehrunissa Chikankari Kurta Set", cat: "ladies-suits", price: 8990, sale: 7490, fabric: "Cotton Net", desc: "Delicate chikankari-inspired embroidery on breathable cotton net with matching trouser and dupatta.", attrs: { pieces: "3-piece", stitching: "Stitched" }, sizes: ["S", "M", "L"], colors: ["Ivory", "Powder Pink"], featured: true, daysAgo: 6 },
  { name: "Zara Khaddar Winter Suit", cat: "ladies-suits", price: 5490, fabric: "Khaddar", desc: "Warm khaddar shirt and trouser with a woven shawl dupatta, made for winter days.", attrs: { pieces: "3-piece", stitching: "Unstitched" }, sizes: ["Unstitched"], colors: ["Maroon", "Teal", "Charcoal"], best: true, daysAgo: 20 },
  { name: "Saba Linen 2-Piece", cat: "ladies-suits", price: 4290, sale: 3490, fabric: "Linen", desc: "Textured linen shirt with straight trouser, a clean and modern silhouette.", attrs: { pieces: "2-piece: shirt, trouser", stitching: "Stitched" }, sizes: ["S", "M", "L", "XL"], colors: ["Sand", "Olive"], daysAgo: 40 },
  { name: "Ayesha Festive Chiffon Suit", cat: "ladies-suits", price: 12990, fabric: "Chiffon", desc: "Festive chiffon with sequin and thread embroidery, organza dupatta and raw silk trouser.", attrs: { pieces: "3-piece", stitching: "Unstitched" }, sizes: ["Unstitched"], colors: ["Plum", "Champagne"], featured: true, daysAgo: 2 },
  { name: "Hiba Daily Lawn Kurti", cat: "ladies-suits", price: 2290, fabric: "Lawn", desc: "Single printed lawn kurti, easy to style for work and home.", attrs: { pieces: "1-piece kurti", stitching: "Stitched" }, sizes: ["S", "M", "L", "XL"], colors: ["Blue", "Rose"], daysAgo: 70 },
  { name: "Classic Wash & Wear Shalwar Kameez", cat: "gents-suits", price: 4990, sale: 4290, fabric: "Wash & Wear", desc: "Crease-resistant wash & wear in a classic cut, ideal for office and everyday wear.", attrs: { pieces: "2-piece", stitching: "Stitched" }, sizes: ["S", "M", "L", "XL", "XXL"], colors: ["White", "Grey", "Navy"], featured: true, best: true, daysAgo: 5 },
  { name: "Premium Egyptian Cotton Suit", cat: "gents-suits", price: 6990, fabric: "Cotton", desc: "Fine cotton with a crisp finish and a comfortable, breathable feel.", attrs: { pieces: "2-piece", stitching: "Unstitched" }, sizes: ["Unstitched"], colors: ["Off White", "Sky Blue", "Beige"], best: true, daysAgo: 15 },
  { name: "Karandi Winter Suit", cat: "gents-suits", price: 7490, fabric: "Karandi", desc: "Textured karandi for cooler days with a rich, structured drape.", attrs: { pieces: "2-piece", stitching: "Unstitched" }, sizes: ["Unstitched"], colors: ["Brown", "Black", "Olive"], daysAgo: 8 },
  { name: "Boski Blend Festive Suit", cat: "gents-suits", price: 9990, sale: 8490, fabric: "Boski Blend", desc: "A lustrous boski-blend suit for weddings and Eid gatherings.", attrs: { pieces: "2-piece", stitching: "Stitched" }, sizes: ["M", "L", "XL"], colors: ["Cream", "Gold"], featured: true, daysAgo: 30 },
  { name: "Everyday Latha Suit", cat: "gents-suits", price: 3590, fabric: "Latha", desc: "Bright white latha, a timeless choice for Fridays and formal occasions.", attrs: { pieces: "2-piece", stitching: "Unstitched" }, sizes: ["Unstitched"], colors: ["White"], daysAgo: 55 },
  { name: "Rahat Pure Cotton Bedsheet Set", cat: "bedsheets", price: 4490, sale: 3790, fabric: "100% Cotton", desc: "Soft pure cotton bedsheet with two matching pillow covers, colourfast and easy to wash.", attrs: { pieces: "3 (1 bedsheet, 2 pillow covers)", threadCount: "180" }, sizes: ["King 90×100 in", "Queen 78×90 in"], colors: ["Ivory Paisley", "Rose Floral"], featured: true, best: true, daysAgo: 4 },
  { name: "Shahi 7-Piece Bedding Set", cat: "bedsheets", price: 9990, fabric: "Cotton Sateen", desc: "A complete set with bedsheet, quilt cover, pillow covers and cushion covers in a royal jaali print.", attrs: { pieces: "7 (bedsheet, quilt cover, 2 pillow covers, 3 cushion covers)", threadCount: "250" }, sizes: ["King 90×100 in"], colors: ["Plum Jaali", "Gold Jaali"], featured: true, daysAgo: 9 },
  { name: "Sukoon Printed Bedsheet", cat: "bedsheets", price: 2990, fabric: "Cotton Blend", desc: "An everyday printed bedsheet with two pillow covers at an easy price.", attrs: { pieces: "3", threadCount: "144" }, sizes: ["King 90×100 in", "Single 60×90 in"], colors: ["Blue Buti", "Beige Check"], best: true, daysAgo: 25 },
  { name: "Ruby Fitted Sheet Set", cat: "bedsheets", price: 3690, fabric: "Jersey Cotton", desc: "Elasticated fitted sheet that stays in place, with two pillow covers.", attrs: { pieces: "3", threadCount: "200" }, sizes: ["King 72×78 in", "Queen 60×78 in"], colors: ["Dusty Rose", "Grey"], daysAgo: 60 },
  { name: "Garam Cotton Filled Razai", cat: "razai-comforters", price: 7990, sale: 6990, fabric: "Cotton shell", desc: "Traditional hand-stitched razai filled with pure cotton for deep winter warmth.", attrs: { filling: "Pure cotton (desi rui)", thickness: "Heavy, approx. 3.5 kg", dimensions: "Double 90×100 in" }, sizes: ["Double", "Single"], colors: ["Plum Floral", "Rose Floral"], featured: true, best: true, daysAgo: 7 },
  { name: "Cloud Microfibre Comforter", cat: "razai-comforters", price: 6490, fabric: "Microfibre", desc: "Lightweight, fluffy comforter with hollow-fibre filling that keeps you warm without the weight.", attrs: { filling: "Hollow microfibre", thickness: "Medium, 300 GSM", dimensions: "King 92×102 in" }, sizes: ["King", "Single"], colors: ["Ivory", "Champagne"], best: true, daysAgo: 14 },
  { name: "Velvet Quilted Razai", cat: "razai-comforters", price: 9490, fabric: "Velvet", desc: "Rich velvet razai with diamond quilting and soft fibre filling.", attrs: { filling: "Polyester fibre", thickness: "Medium-heavy, approx. 2.5 kg", dimensions: "Double 90×100 in" }, sizes: ["Double"], colors: ["Maroon", "Bottle Green"], daysAgo: 18 },
  { name: "Summer AC Quilt", cat: "razai-comforters", price: 3990, fabric: "Cotton", desc: "Thin, breathable quilt for air-conditioned rooms and mild nights.", attrs: { filling: "Light polyester wadding", thickness: "Light", dimensions: "Single 60×90 in" }, sizes: ["Single", "Double"], colors: ["Rose", "Sky"], daysAgo: 90 },
  { name: "Mehfil Quilted Bed Cover", cat: "bed-covers", price: 6990, sale: 5990, fabric: "Cotton Satin", desc: "Quilted bed cover with matching pillow shams that dresses up any bedroom.", attrs: { dimensions: "King 100×108 in", pieces: "3 (bed cover, 2 pillow shams)" }, sizes: ["King"], colors: ["Plum", "Ivory Gold"], featured: true, best: true, daysAgo: 10 },
  { name: "Jaal Print Bed Spread", cat: "bed-covers", price: 4490, fabric: "Cotton", desc: "Lightweight printed bed spread in a traditional jaal pattern.", attrs: { dimensions: "King 90×100 in", pieces: "1" }, sizes: ["King", "Queen"], colors: ["Rust", "Sage"], daysAgo: 35 },
  { name: "Velvet Bed Runner & Cushion Set", cat: "bed-covers", price: 2990, fabric: "Velvet", desc: "A velvet bed runner with two cushion covers for a finished, hotel-style look.", attrs: { dimensions: "Runner 20×90 in", pieces: "3" }, colors: ["Plum", "Gold"], daysAgo: 22 },
];

const testimonials = [
  { name: "Sana A.", city: "Lahore", rating: 5, text: "The lawn suit was exactly like the pictures and the stitching was neat. Delivery took three days." },
  { name: "Ahmed R.", city: "Karachi", rating: 5, text: "Ordered a razai for my parents. Very warm and well packed. Cash on delivery made it easy." },
  { name: "Mehwish K.", city: "Islamabad", rating: 4, text: "Beautiful bedsheet set, soft cotton. The team confirmed my order on WhatsApp quickly." },
];

async function main() {
  await db.setting.upsert({
    where: { id: "store" },
    create: {
      id: "store",
      announcements: ["Free Delivery on Selected Orders", "New Collection Available", "Secure Shopping Across Pakistan"],
      deliveryFee: 250,
      freeDeliveryThreshold: 5000,
      aboutText:
        "Falaq Collection brings together fashion and home textiles chosen with care: ladies and gents suits, bedsheets, razai, comforters and bed covers.\n\nFalaq means the sky. Like the sky, we want to be a constant you can trust: honest pictures, fair prices, careful packing and friendly support from order to delivery, anywhere in Pakistan.",
      shippingPolicy:
        "## Delivery areas\nWe deliver to all major cities and towns across Pakistan through trusted courier partners.\n\n## Delivery time\nOrders are usually dispatched within 1–2 working days and delivered within 3–5 working days. Remote areas may take longer.\n\n## Delivery charges\nThe delivery charge is shown at checkout before you place your order. Orders above the free-delivery amount shown at checkout are delivered free.\n\n## Order confirmation\nFor Cash on Delivery orders our team may call or WhatsApp you to confirm your order before dispatch.",
      returnPolicy:
        "## Exchanges\nYou can request an exchange within 7 days of delivery for unused items in their original packaging with tags attached.\n\n## How to request\nContact us on WhatsApp or by phone with your order number and photos of the item.\n\n## Non-returnable items\nFor hygiene reasons, opened bedding fillings and items marked final sale cannot be returned.\n\n## Damaged or incorrect items\nIf you receive a damaged or incorrect item, tell us within 48 hours and we will replace it at no extra cost.",
      privacyPolicy:
        "## What we collect\nWhen you order, we collect your name, phone number, address and (optionally) email so we can deliver your order and contact you about it.\n\n## How we use it\nWe use your details only to process and deliver orders, provide support and, if you subscribe, send our newsletter. We do not sell your data.\n\n## Sharing\nWe share your delivery details with courier partners only to deliver your order.\n\n## Your choices\nYou can ask us to correct or delete your details at any time by contacting us.",
      termsText:
        "## Orders\nPlacing an order is an offer to buy. We may cancel an order if an item is out of stock or details cannot be confirmed; any payment made will be refunded.\n\n## Prices\nAll prices are in Pakistani Rupees (PKR). Prices and availability can change without notice, but the price confirmed at checkout applies to your order.\n\n## Product images\nWe try to show colours accurately. Slight variations may occur due to screen settings and photography lighting.\n\n## Contact\nFor any questions about these terms, please contact our customer support.",
    },
    update: {},
  });

  for (const [i, c] of categories.entries()) {
    await db.category.upsert({ where: { slug: c.slug }, create: { ...c, sortOrder: i }, update: {} });
  }
  const catIds = Object.fromEntries((await db.category.findMany()).map((c) => [c.slug, c.id]));

  let img = 0;
  for (const p of products) {
    const s = slug(p.name);
    if (await db.product.findUnique({ where: { slug: s } })) continue;
    const sizes = p.sizes ?? [null];
    const colors = p.colors ?? [null];
    const variants = sizes.flatMap((size) => colors.map((color, k) => ({ size, color, stock: (k + 3) * 2 + (size?.length ?? 1) })));
    const stock = variants.reduce((n, v) => n + v.stock, 0);
    const images = [0, 1, 2].map((k) => ({ url: `/placeholders/p${String(((img + k) % 32) + 1).padStart(2, "0")}.svg`, alt: `${p.name}${k ? ` view ${k + 1}` : ""}`, sortOrder: k }));
    img += 3;
    await db.product.create({
      data: {
        name: p.name,
        slug: s,
        description: p.desc,
        categoryId: catIds[p.cat],
        price: p.price,
        salePrice: p.sale ?? null,
        finalPrice: p.sale ?? p.price,
        fabric: p.fabric,
        attributes: p.attrs ?? {},
        stock,
        isFeatured: p.featured ?? false,
        isBestSeller: p.best ?? false,
        soldCount: p.best ? 40 + (img % 25) : img % 12,
        createdAt: new Date(Date.now() - (p.daysAgo ?? 30) * 86400000),
        images: { create: images },
        variants: { create: variants },
      },
    });
  }

  if (!(await db.banner.count())) {
    await db.banner.createMany({
      data: [
        { placement: "HERO", title: "Elegance That Feels Like Home", subtitle: "Discover thoughtfully selected fashion and home essentials for every lifestyle.", image: "/placeholders/hero.svg", ctaLabel: "Shop Fashion", ctaHref: "/collections/ladies-suits", cta2Label: "Explore Home Collection", cta2Href: "/collections/bedsheets" },
        { placement: "PROMO", title: "The Winter Edit", subtitle: "Up to 20% off razai, comforters and khaddar suits, for a limited time.", image: "/placeholders/promo.svg", ctaLabel: "Shop the Sale", ctaHref: "/sale" },
      ],
    });
  }

  if (!(await db.instagramPost.count())) {
    await db.instagramPost.createMany({ data: [1, 2, 3, 4, 5, 6].map((i) => ({ image: `/placeholders/insta${i}.svg`, alt: "Falaq Collection on Instagram", sortOrder: i })) });
  }

  if (!(await db.testimonial.count())) {
    // Sample testimonials stay hidden unless --demo: publish only real customer feedback.
    await db.testimonial.createMany({ data: testimonials.map((t, i) => ({ ...t, sortOrder: i, isActive: DEMO })) });
  }

  if (DEMO && !(await db.review.count())) {
    const ps = await db.product.findMany({ where: { isBestSeller: true } });
    for (const [i, p] of ps.entries()) {
      const rs = [5, 4, 5].slice(0, 1 + (i % 3));
      await db.review.createMany({ data: rs.map((rating, k) => ({ productId: p.id, name: ["Ayesha", "Bilal", "Fatima"][k], city: ["Lahore", "Multan", "Peshawar"][k], rating, comment: "Sample review for preview: lovely quality and quick delivery.", approved: true })) });
      await db.product.update({ where: { id: p.id }, data: { rating: rs.reduce((a, b) => a + b, 0) / rs.length, reviewCount: rs.length } });
    }
  }

  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (email && password && !(await db.adminUser.findUnique({ where: { email } }))) {
    if (password.length < 10) throw new Error("ADMIN_PASSWORD must be at least 10 characters");
    await db.adminUser.create({ data: { email, name: "Store Admin", passwordHash: await bcrypt.hash(password, 12) } });
    console.log(`Admin created: ${email}`);
  }
  console.log(`Seed complete${DEMO ? " (with demo content)" : ""}.`);
}

main().finally(() => db.$disconnect());
