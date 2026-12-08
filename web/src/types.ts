export type StockStatus = "ok" | "low" | "out";
export type OrderStatus = "done" | "pay" | "refund";
export type MemberLevel = "L1" | "L2" | "L3";

export interface Baby {
  name: string;
  age: string;
  gender: "女" | "男";
  feeding: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  level: MemberLevel;
  baby: Baby;
  tags: string[];
  missing: string[];
  budget: string;
  focus: string;
  brandPreference: string;
  lastVisit: string;
  totalSpend: number;
  points: number;
  tone: "peach" | "blue" | "sage";
  note: string;
}

export interface Product {
  id: string;
  sku?: string;
  name: string;
  spec: string;
  price: number;
  stock: number;
  stockStatus: StockStatus;
  match: number;
  category: "奶粉" | "纸尿裤" | "湿巾" | "襁褓毯" | "辅食" | "奶瓶";
  brand: string;
  stage: string;
  tags: string[];
  tone: "milk" | "diaper" | "wipe" | "blanket" | "food" | "bottle";
  reason: string;
}

export interface QueueEntry {
  customerId: string;
  status: "serving" | "waiting" | "booked" | "absent";
  time: string;
  note: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  spec: string;
  price: number;
  qty: number;
  tone: Product["tone"];
  stock?: number;
}

export interface Order {
  id: string;
  customerId: string;
  customerName: string;
  customerLevel: MemberLevel;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  total: number;
  status: OrderStatus;
  payment: string;
  pickup: string;
  cashier: string;
  createdAt: string;
  timeLabel: string;
  timeline: { label: string; time: string; done: boolean }[];
}

export interface FollowupTask {
  id: string;
  customerId: string;
  title: string;
  due: string;
  detail: string;
  done: boolean;
}

export interface ChatMessage {
  id: string;
  role: "user" | "ai" | "system";
  content: string;
  meta?: string;
}

export interface AgentStep {
  id: string;
  label: string;
  tool: string;
  status: "done" | "running" | "queued" | "failed";
  duration?: string;
}
