import { z } from "zod";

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
    headers: { Accept: "application/json" },
  });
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
