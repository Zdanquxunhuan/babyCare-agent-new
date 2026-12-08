import { z } from "zod";
import { contextHeaders } from "./context";
import { authHeaders, handleUnauthorized } from "./auth";

const productSchema = z.object({
  id: z.number(),
  sku: z.string(),
  name: z.string(),
  spec: z.string(),
  price: z.number(),
  category: z.string(),
  brand: z.string(),
  stage: z.string(),
  tags: z.array(z.string()),
  status: z.string(),
});

const inventorySchema = z.object({
  storeId: z.string(),
  productId: z.number(),
  sku: z.string(),
  productName: z.string(),
  available: z.number(),
  locked: z.number(),
  inTransit: z.number(),
  asOf: z.string(),
});

const customerSchema = z.object({
  id: z.string(),
  name: z.string(),
  phone: z.string(),
  level: z.string(),
  babyName: z.string(),
  babyAge: z.string(),
  babyGender: z.string(),
  feeding: z.string(),
  tags: z.array(z.string()),
  missing: z.array(z.string()),
  budget: z.string(),
  focus: z.string(),
  brandPreference: z.string(),
  lastVisit: z.string(),
  totalSpend: z.number(),
  points: z.number(),
  tone: z.string(),
  note: z.string(),
});

const orderItemSchema = z.object({
  productId: z.string(),
  name: z.string(),
  spec: z.string(),
  price: z.number(),
  qty: z.number(),
  tone: z.string(),
});

const orderSchema = z.object({
  id: z.string(),
  customerId: z.string(),
  customerName: z.string(),
  customerLevel: z.string(),
  items: z.array(orderItemSchema),
  subtotal: z.number(),
  discount: z.number(),
  total: z.number(),
  status: z.string(),
  payment: z.string(),
  pickup: z.string(),
  cashier: z.string(),
  createdAt: z.string(),
  timeLabel: z.string(),
});

export type ApiCustomer = z.infer<typeof customerSchema>;
export type ApiOrderItem = z.infer<typeof orderItemSchema>;
export type ApiOrder = z.infer<typeof orderSchema>;

export type ApiProduct = z.infer<typeof productSchema>;
export type ApiInventory = z.infer<typeof inventorySchema>;

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function requestJson(path: string): Promise<unknown> {
  const response = await fetch(path, {
    headers: { Accept: "application/json", ...contextHeaders(), ...authHeaders() },
  });
  if (response.status === 401) {
    handleUnauthorized();
    throw new ApiError(401, "authentication required");
  }
  if (!response.ok) {
    throw new ApiError(response.status, `API ${response.status}: ${path}`);
  }
  return response.json();
}

export async function getProducts(params: { category?: string; q?: string } = {}): Promise<ApiProduct[]> {
  const query = new URLSearchParams();
  if (params.category) query.set("category", params.category);
  if (params.q) query.set("q", params.q);
  const suffix = query.toString() ? `?${query.toString()}` : "";
  return productSchema.array().parse(await requestJson(`/api/products${suffix}`));
}

export async function getInventory(storeId: string): Promise<ApiInventory[]> {
  if (!storeId.trim()) throw new ApiError(400, "storeId is required");
  return inventorySchema.array().parse(await requestJson(`/api/inventory?storeId=${encodeURIComponent(storeId)}`));
}

const followupSchema = z.object({
  id: z.string(),
  orderId: z.string(),
  customerId: z.string(),
  title: z.string(),
  detail: z.string(),
  channel: z.string(),
  dueAt: z.string(),
  status: z.string(),
  completedAt: z.string().nullable(),
});

export type ApiFollowup = z.infer<typeof followupSchema>;

export async function getFollowups(customerId: string, status?: string): Promise<ApiFollowup[]> {
  const query = new URLSearchParams({ customerId });
  if (status) query.set("status", status);
  return followupSchema.array().parse(await requestJson(`/api/followups?${query.toString()}`));
}

export async function completeFollowup(id: string): Promise<ApiFollowup> {
  const response = await fetch(`/api/followups/${encodeURIComponent(id)}/complete`, {
    method: "POST",
    headers: { Accept: "application/json", ...contextHeaders(), ...authHeaders() },
  });
  if (response.status === 401) {
    handleUnauthorized();
    throw new ApiError(401, "authentication required");
  }
  if (!response.ok) {
    throw new ApiError(response.status, "complete followup failed");
  }
  return followupSchema.parse(await response.json());
}

export async function getCustomers(): Promise<ApiCustomer[]> {
  return customerSchema.array().parse(await requestJson("/api/customers"));
}

export async function getCustomer(id: string): Promise<ApiCustomer> {
  return customerSchema.parse(await requestJson(`/api/customers/${encodeURIComponent(id)}`));
}

export async function getOrders(status?: string): Promise<ApiOrder[]> {
  const suffix = status ? `?status=${encodeURIComponent(status)}` : "";
  return orderSchema.array().parse(await requestJson(`/api/orders${suffix}`));
}

export async function getOrder(id: string): Promise<ApiOrder> {
  return orderSchema.parse(await requestJson(`/api/orders/${encodeURIComponent(id)}`));
}

export async function refundOrder(id: string, reason: string): Promise<ApiOrder> {
  const response = await fetch(`/api/orders/${encodeURIComponent(id)}/refund`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      ...contextHeaders(),
      ...authHeaders(),
    },
    body: JSON.stringify({ reason }),
  });
  if (response.status === 401) {
    handleUnauthorized();
    throw new ApiError(401, "authentication required");
  }
  if (response.status === 403) {
    throw new ApiError(403, "只有店长可以退款");
  }
  if (response.status === 409) {
    throw new ApiError(409, "该订单已退款");
  }
  if (!response.ok) {
    throw new ApiError(response.status, "refund failed");
  }
  return orderSchema.parse(await response.json());
}
