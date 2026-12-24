import { z } from "zod";
import {
  lineSchema,
  lineKey,
  maxLines,
  demoModes,
  methods,
  notes,
  paymentMethods,
  quote,
  openForDemo,
} from "./cart";
import { soldOut } from "./product";

export const draftSchema = z.strictObject({
  method: z.enum(methods),
  note: z.enum(notes),
  mode: z.enum(demoModes),
  payment: z.enum(paymentMethods).optional().default("cash"),
});
export type Draft = z.infer<typeof draftSchema>;
export const defaultDraft: Draft = {
  method: "pickup",
  note: "none",
  mode: "open",
  payment: "cash",
};
export const orderSchema = draftSchema
  .extend({
    lines: z.array(lineSchema).min(1).max(maxLines),
    key: z.uuidv4(),
  })
  .refine(({ lines }) => new Set(lines.map(lineKey)).size === lines.length);
export type Attempt = z.infer<typeof orderSchema>;
const money = z.number().int().nonnegative();
export const totalsSchema = z.strictObject({
  amounts: z.array(money),
  subtotal: money,
  fee: money,
  total: money,
});
export const receiptSchema = z
  .strictObject({
    token: z.uuidv4(),
    method: z.enum(methods),
    note: z.enum(notes),
    payment: z.enum(paymentMethods).optional().default("cash"),
    created: z.iso.datetime(),
    lines: z.array(lineSchema).min(1).max(maxLines),
    price: totalsSchema,
  })
  .refine(
    ({ lines, price }) =>
      lines.length === price.amounts.length &&
      price.subtotal === price.amounts.reduce((a, b) => a + b, 0) &&
      price.total === price.subtotal + price.fee,
  );
export type Receipt = z.infer<typeof receiptSchema>;
export function orderAvailability({ mode, lines }: Attempt, now = new Date()) {
  if (!openForDemo(mode, now)) return "closed";
  if (
    lines.some(
      (line) =>
        line.id !== "custom" &&
        line.id !== "parmejano" &&
        soldOut.includes(line.id),
    )
  )
    return "unavailable";
}

export function validateOrder(input: unknown, now = new Date()) {
  const data = orderSchema.safeParse(input);
  if (!data.success) return { error: "unavailable" } as const;
  const error = orderAvailability(data.data, now);
  if (error) return { error } as const;
  try {
    return { price: quote(data.data.lines, data.data.method) } as const;
  } catch {
    return { error: "unavailable" } as const;
  }
}

export function unpackOrderItems(raw: unknown) {
  const entries = z.array(z.record(z.string(), z.unknown())).safeParse(raw);
  if (!entries.success) return null;
  const amounts: unknown[] = [];
  const lines = entries.data.map(({ line_amount_piastres, ...line }) => {
    amounts.push(line_amount_piastres);
    return line;
  });
  const validLines = z.array(lineSchema).safeParse(lines);
  if (!validLines.success) return null;
  const validAmounts = z.array(money).safeParse(amounts);
  return { lines: validLines.data, amounts: validAmounts.success ? validAmounts.data : null };
}
export const receiptKey = (token: string) => "forn.receipt.v1." + token;
export const draftKey = "forn.checkout.v1";
export const pendingKey = "forn.pending.v1";

export function getDraft(): Draft {
  try {
    return draftSchema.parse(
      JSON.parse(sessionStorage.getItem(draftKey) ?? "null"),
    );
  } catch {
    return defaultDraft;
  }
}
export function pendingAttempt(input: Omit<Attempt, "key">): Attempt {
  const signature = JSON.stringify(input);
  const previous = sessionStorage.getItem(pendingKey);
  if (previous) {
    const stored = JSON.parse(previous);
    if (
      stored.signature === signature &&
      z.uuidv4().safeParse(stored.key).success
    )
      return { ...input, key: stored.key };
  }
  // randomUUID needs a secure context. Local phone previews can also use
  // the browser's secure random bytes to create the same UUID format.
  const key =
    typeof crypto.randomUUID === "function" ? crypto.randomUUID() : localUuid();
  sessionStorage.setItem(pendingKey, JSON.stringify({ signature, key }));
  return { ...input, key };
}
function localUuid() {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 15) | 64;
  bytes[8] = (bytes[8] & 63) | 128;
  const hex = Array.from(bytes, (n) => n.toString(16).padStart(2, "0")).join(
    "",
  );
  return [
    hex.slice(0, 8),
    hex.slice(8, 12),
    hex.slice(12, 16),
    hex.slice(16, 20),
    hex.slice(20),
  ].join("-");
}
export function readReceipt(token: string) {
  if (!z.uuidv4().safeParse(token).success) return null;
  try {
    const receipt = receiptSchema.parse(
      JSON.parse(sessionStorage.getItem(receiptKey(token)) ?? "null"),
    );
    return receipt.token === token ? receipt : null;
  } catch {
    return null;
  }
}
// Cache the confirmed server receipt for this tab.
export function saveReceipt(receipt: Receipt) {
  sessionStorage.setItem(receiptKey(receipt.token), JSON.stringify(receipt));
  return receipt;
}
