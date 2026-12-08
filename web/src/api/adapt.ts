import type { Product } from "../types";
import { products as fallbackProducts } from "../data/mock";
import type { ApiInventory, ApiProduct } from "./client";

const toneByCategory: Record<string, Product["tone"]> = {
  奶粉: "milk",
  纸尿裤: "diaper",
  湿巾: "wipe",
  襁褓毯: "blanket",
  辅食: "food",
  奶瓶: "bottle",
};

function stockStatus(available: number): Product["stockStatus"] {
  if (available <= 0) return "out";
  if (available <= 3) return "low";
  return "ok";
}

export function toProduct(api: ApiProduct, inventory?: ApiInventory): Product {
  const base = fallbackProducts.find((product) => product.name === api.name);
  const available = inventory?.available ?? base?.stock ?? 0;

  return {
    id: base?.id ?? api.sku,
    name: api.name,
    spec: api.spec,
    price: api.price,
    stock: available,
    stockStatus: stockStatus(available),
    match: base?.match ?? 70,
    category: api.category as Product["category"],
    brand: api.brand,
    stage: api.stage,
    tags: api.tags,
    tone: base?.tone ?? toneByCategory[api.category] ?? "milk",
    reason: base?.reason ?? "",
  };
}
