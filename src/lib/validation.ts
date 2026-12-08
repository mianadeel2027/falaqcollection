import { z } from "zod";
import { PROVINCES, PAYMENT_METHODS } from "./constants";
import { normalizePkMobile } from "./format";

const pkMobile = z
  .string()
  .trim()
  .transform((v, ctx) => {
    const n = normalizePkMobile(v);
    if (!n) {
      ctx.addIssue({ code: "custom", message: "Enter a valid Pakistani mobile number, e.g. 0300 1234567" });
      return z.NEVER;
    }
    return n;
  });

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((v) => (v ? v : undefined));

export const cartLineSchema = z.object({
  productId: z.string().min(1).max(40),
  variantId: z.string().max(40).nullish(),
  quantity: z.number().int().min(1).max(20),
});
export type CartLineInput = z.infer<typeof cartLineSchema>;

export const checkoutSchema = z.object({
  fullName: z.string().trim().min(3, "Please enter your full name").max(80),
  phone: pkMobile,
  whatsapp: z
    .string()
    .trim()
    .optional()
    .transform((v, ctx) => {
      if (!v) return undefined;
      const n = normalizePkMobile(v);
      if (!n) {
        ctx.addIssue({ code: "custom", message: "Enter a valid WhatsApp number or leave it empty" });
        return z.NEVER;
      }
      return n;
    }),
  email: z
    .string()
    .trim()
    .optional()
    .transform((v) => v || undefined)
    .pipe(z.email("Enter a valid email or leave it empty").max(120).optional()),
  address: z.string().trim().min(10, "Please enter your complete address (house, street, area)").max(300),
  city: z.string().trim().min(2, "Please enter your city").max(60),
  province: z.enum(PROVINCES, { message: "Please choose your province" }),
  postalCode: z
    .string()
    .trim()
    .optional()
    .transform((v) => v || undefined)
    .pipe(z.string().regex(/^\d{5}$/, "Postal code is 5 digits").optional()),
  notes: optionalText(500),
  paymentMethod: z.enum(PAYMENT_METHODS, { message: "Please choose a payment method" }),
  paymentRef: optionalText(80),
  items: z.array(cartLineSchema).min(1, "Your cart is empty").max(30),
});
export type CheckoutInput = z.infer<typeof checkoutSchema>;

export const reviewSchema = z.object({
  productId: z.string().min(1).max(40),
  name: z.string().trim().min(2, "Please enter your name").max(60),
  city: optionalText(60),
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().trim().min(10, "Please write at least a few words").max(1000),
});

export const newsletterSchema = z.object({ email: z.email("Please enter a valid email").max(120) });

export function fieldErrors(err: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of err.issues) {
    const key = issue.path.join(".") || "form";
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
