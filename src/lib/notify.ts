import "server-only";
import nodemailer from "nodemailer";
import { formatPKR } from "./format";
import { PAYMENT_LABELS, type PaymentMethodValue } from "./constants";

function mailer() {
  if (!process.env.SMTP_HOST || !process.env.SMTP_FROM) return null;
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT ?? 587),
    secure: Number(process.env.SMTP_PORT ?? 587) === 465,
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
  });
}

type OrderForMail = {
  orderNumber: string;
  fullName: string;
  email: string | null;
  total: number;
  paymentMethod: string;
  address: string;
  city: string;
  items: { name: string; quantity: number; lineTotal: number; size: string | null; color: string | null }[];
};

/** Sends order emails only when SMTP is configured. Never throws: a mail failure must not fail the order. */
export async function sendOrderNotifications(order: OrderForMail, link: string) {
  const t = mailer();
  if (!t) return;
  const lines = order.items
    .map((i) => `• ${i.name}${i.size ? ` / ${i.size}` : ""}${i.color ? ` / ${i.color}` : ""} × ${i.quantity} = ${formatPKR(i.lineTotal)}`)
    .join("\n");
  const body = `Order ${order.orderNumber}\n\n${lines}\n\nTotal: ${formatPKR(order.total)}\nPayment: ${
    PAYMENT_LABELS[order.paymentMethod as PaymentMethodValue]
  }\nDeliver to: ${order.address}, ${order.city}\n\nView your order: ${link}`;
  try {
    if (order.email) {
      await t.sendMail({ from: process.env.SMTP_FROM, to: order.email, subject: `Your Falaq Collection order ${order.orderNumber}`, text: `Dear ${order.fullName},\n\nThank you for shopping with Falaq Collection.\n\n${body}` });
    }
    if (process.env.ORDER_NOTIFY_EMAIL) {
      await t.sendMail({ from: process.env.SMTP_FROM, to: process.env.ORDER_NOTIFY_EMAIL, subject: `New order ${order.orderNumber} (${formatPKR(order.total)})`, text: `${order.fullName}\n\n${body}` });
    }
  } catch (err) {
    console.error("Order email failed", err);
  }
}
