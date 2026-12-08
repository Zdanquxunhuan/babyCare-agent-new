import type { Customer, Order, Product } from "../types";
import { products as fallbackProducts } from "../data/mock";
import type { ApiCustomer, ApiInventory, ApiOrder, ApiProduct } from "./client";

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
    sku: api.sku,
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

export function toCustomer(api: ApiCustomer): Customer {
  return {
    id: api.id,
    name: api.name,
    phone: api.phone,
    level: api.level as Customer["level"],
    baby: {
      name: api.babyName,
      age: api.babyAge,
      gender: api.babyGender as Customer["baby"]["gender"],
      feeding: api.feeding,
    },
    tags: api.tags,
    missing: api.missing,
    budget: api.budget,
    focus: api.focus,
    brandPreference: api.brandPreference,
    lastVisit: api.lastVisit,
    totalSpend: api.totalSpend,
    points: api.points,
    tone: api.tone as Customer["tone"],
    note: api.note,
  };
}

export function toOrder(api: ApiOrder): Order {
  return {
    id: api.id,
    customerId: api.customerId,
    customerName: api.customerName,
    customerLevel: api.customerLevel as Order["customerLevel"],
    items: api.items.map((item) => ({
      productId: item.productId,
      name: item.name,
      spec: item.spec,
      price: item.price,
      qty: item.qty,
      tone: item.tone as Product["tone"],
    })),
    subtotal: api.subtotal,
    discount: api.discount,
    total: api.total,
    status: api.status as Order["status"],
    payment: api.payment,
    pickup: api.pickup,
    cashier: api.cashier,
    createdAt: api.createdAt,
    timeLabel: api.timeLabel,
    timeline: [
      { label: "创建", time: api.timeLabel, done: true },
      { label: "支付", time: api.status === "pay" ? "—" : api.timeLabel, done: api.status !== "pay" },
      {
        label: api.status === "refund" ? "退款" : "完成",
        time: api.status === "pay" ? "—" : api.timeLabel,
        done: api.status !== "pay",
      },
    ],
  };
}
