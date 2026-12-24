import { z } from "zod";
import { type Method } from "./cart";
import { readReceipt, receiptKey, type Receipt } from "./demo-order";

export const orderStatuses = [
  "new",
  "accepted",
  "preparing",
  "ready",
  "out_for_delivery",
  "completed",
  "cancelled",
] as const;
export type OrderStatus = (typeof orderStatuses)[number];

export const cancelReasons = [
  "customer_request",
  "out_of_stock",
  "closed",
] as const;
export type CancelReason = (typeof cancelReasons)[number];

const statusRecordSchema = z.strictObject({
  status: z.enum(orderStatuses),
  updatedAt: z.iso.datetime(),
  reason: z.enum(cancelReasons).optional(),
  history: z.array(
    z.strictObject({
      status: z.enum(orderStatuses),
      at: z.iso.datetime(),
    }),
  ),
});
export type StatusRecord = z.infer<typeof statusRecordSchema>;

export const statusKey = (token: string) => "forn.status.v1." + token;

export function flowForMethod(method: Method): readonly OrderStatus[] {
  return method === "pickup"
    ? ["new", "accepted", "preparing", "ready", "completed"]
    : ["new", "accepted", "preparing", "ready", "out_for_delivery", "completed"];
}

export function nextStatusFor(
  current: OrderStatus,
  method: Method,
): OrderStatus | null {
  if (current === "completed" || current === "cancelled") return null;
  const flow = flowForMethod(method);
  const idx = flow.indexOf(current);
  if (idx === -1 || idx + 1 >= flow.length) return null;
  return flow[idx + 1];
}

export function canCancel(current: OrderStatus) {
  return current === "new" || current === "accepted" || current === "preparing";
}

export function canTransition(
  current: OrderStatus,
  next: OrderStatus,
  method: Method,
) {
  if (next === "cancelled") return canCancel(current);
  return nextStatusFor(current, method) === next;
}

export function defaultStatusRecord(createdAt?: string): StatusRecord {
  const at = createdAt ?? new Date().toISOString();
  return {
    status: "new",
    updatedAt: at,
    history: [{ status: "new", at }],
  };
}

export function readOrderStatus(
  token: string,
  createdAt?: string,
): StatusRecord {
  try {
    const raw = sessionStorage.getItem(statusKey(token));
    if (!raw) return defaultStatusRecord(createdAt);
    return statusRecordSchema.parse(JSON.parse(raw));
  } catch {
    return defaultStatusRecord(createdAt);
  }
}

export function updateOrderStatus(
  token: string,
  method: Method,
  next: OrderStatus,
  reason?: CancelReason,
): StatusRecord | null {
  const current = readOrderStatus(token);
  if (!canTransition(current.status, next, method)) return null;
  const now = new Date().toISOString();
  const updated: StatusRecord = {
    status: next,
    updatedAt: now,
    reason: next === "cancelled" ? reason : undefined,
    history: [...current.history, { status: next, at: now }],
  };
  try {
    sessionStorage.setItem(statusKey(token), JSON.stringify(updated));
    window.dispatchEvent(new Event("forn:staff"));
    return updated;
  } catch {
    return null;
  }
}

export type StaffOrderItem = {
  receipt: Receipt;
  record: StatusRecord;
};

export function listDemoOrders(): StaffOrderItem[] {
  const items: StaffOrderItem[] = [];
  try {
    const prefix = receiptKey("");
    for (let i = 0; i < sessionStorage.length; i++) {
      const key = sessionStorage.key(i);
      if (!key || !key.startsWith(prefix)) continue;
      const token = key.slice(prefix.length);
      const receipt = readReceipt(token);
      if (!receipt) continue;
      items.push({
        receipt,
        record: readOrderStatus(token, receipt.created),
      });
    }
  } catch {
    return [];
  }
  return items.sort((a, b) =>
    b.receipt.created.localeCompare(a.receipt.created),
  );
}

export function clearDemoOrders() {
  try {
    const keys: string[] = [];
    for (let i = 0; i < sessionStorage.length; i++) {
      const k = sessionStorage.key(i);
      if (
        k &&
        (k.startsWith("forn.receipt.v1.") || k.startsWith("forn.status.v1."))
      ) {
        keys.push(k);
      }
    }
    keys.forEach((k) => sessionStorage.removeItem(k));
    window.dispatchEvent(new Event("forn:staff"));
  } catch {
    // ignore storage errors
  }
}
