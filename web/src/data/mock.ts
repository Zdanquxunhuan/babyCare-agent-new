import type {
  AgentStep,
  ChatMessage,
  Customer,
  FollowupTask,
  Order,
  Product,
  QueueEntry,
} from "../types";

export const store = {
  name: "杭州 · 万象城店",
  guide: "林晓",
  guideInitial: "林",
  status: "营业中",
  dateLabel: "周四 · 12 月 4 日",
};

export const customers: Customer[] = [
  {
    id: "chen",
    name: "陈女士",
    phone: "138****1234",
    level: "L2",
    baby: { name: "朵朵", age: "8 个月", gender: "女", feeding: "混合喂养" },
    tags: ["低敏关注", "近期红点 / 吐奶", "偏好温和配方", "礼盒偏好"],
    missing: ["过敏诊断", "品牌偏好"],
    budget: "280–330 元",
    focus: "低敏 / 易消化",
    brandPreference: "温和配方",
    lastVisit: "12/04 到店 · 接待中",
    totalSpend: 1286,
    points: 1286,
    tone: "peach",
    note: "对“牛奶蛋白过敏”话题敏感，先问是否就医，再谈换奶。",
  },
  {
    id: "li",
    name: "李先生",
    phone: "139****8821",
    level: "L1",
    baby: { name: "乐乐", age: "2 岁", gender: "男", feeding: "普通饮食" },
    tags: ["纸尿裤 L", "不限品牌", "价格敏感"],
    missing: ["品牌偏好"],
    budget: "100–160 元",
    focus: "轻薄 / 不红屁",
    brandPreference: "不限",
    lastVisit: "11/28 到店 · 已回访",
    totalSpend: 428,
    points: 428,
    tone: "blue",
    note: "通常一次买两包，先看库存再推荐。",
  },
  {
    id: "wang",
    name: "王女士",
    phone: "137****0092",
    level: "L1",
    baby: { name: "小满", age: "6 个月", gender: "女", feeding: "母乳为主" },
    tags: ["辅食咨询", "新客", "待回访"],
    missing: ["辅食进度", "过敏风险"],
    budget: "80–150 元",
    focus: "第一口辅食 / 易冲调",
    brandPreference: "无",
    lastVisit: "11/22 到店 · 未成交",
    totalSpend: 0,
    points: 0,
    tone: "sage",
    note: "新客，先讲添加顺序，不要一次推太多。",
  },
  {
    id: "zhang",
    name: "张女士",
    phone: "136****7702",
    level: "L3",
    baby: { name: "安安", age: "1 岁", gender: "男", feeding: "普通饮食" },
    tags: ["高价值", "进口品牌", "礼盒"],
    missing: [],
    budget: "500+ 元",
    focus: "有机 / 进口 / 礼盒",
    brandPreference: "进口有机",
    lastVisit: "11/18 到店 · 已回访",
    totalSpend: 3680,
    points: 3680,
    tone: "blue",
    note: "高价值会员，注意礼盒与积分权益。",
  },
];

export const queue: QueueEntry[] = [
  { customerId: "chen", status: "serving", time: "12:01", note: "接待中 · 12:06" },
  { customerId: "li", status: "booked", time: "15:30", note: "预约 · 等待中" },
  { customerId: "wang", status: "booked", time: "16:00", note: "预约 · 未到店" },
];

export const products: Product[] = [
  {
    id: "p1",
    name: "适度水解乳清蛋白 3 段",
    spec: "800g · 低敏设计 · 无蔗糖",
    price: 328,
    stock: 6,
    stockStatus: "ok",
    match: 92,
    category: "奶粉",
    brand: "BabyCare",
    stage: "3 段",
    tags: ["低敏", "推荐", "本店 6"],
    tone: "milk",
    reason: "适度水解 + 低敏设计，贴合“红点/吐奶”的关注点。",
  },
  {
    id: "p2",
    name: "有机 A2 β-酪蛋白 3 段",
    spec: "800g · 有机奶源 · 消化友好",
    price: 368,
    stock: 3,
    stockStatus: "low",
    match: 84,
    category: "奶粉",
    brand: "BabyCare",
    stage: "3 段",
    tags: ["有机", "本店 3"],
    tone: "milk",
    reason: "A2 蛋白更温和，适合作为第二候选；库存偏低。",
  },
  {
    id: "p3",
    name: "羊乳基配方奶粉 3 段",
    spec: "700g · 小分子脂肪 · 同城可调",
    price: 298,
    stock: 0,
    stockStatus: "out",
    match: 78,
    category: "奶粉",
    brand: "BabyCare",
    stage: "3 段",
    tags: ["调货", "本店 0"],
    tone: "milk",
    reason: "小分子脂肪方向，但本店无货；只能调货或替代。",
  },
  {
    id: "p4",
    name: "轻薄透气纸尿裤 L 码",
    spec: "L · 44 片 · 不限品牌",
    price: 129,
    stock: 24,
    stockStatus: "ok",
    match: 88,
    category: "纸尿裤",
    brand: "BabyCare",
    stage: "L",
    tags: ["热销", "本店 24"],
    tone: "diaper",
    reason: "轻薄透气，适合 2 岁宝宝；两包更划算。",
  },
  {
    id: "p5",
    name: "婴儿手口湿巾 80 抽",
    spec: "80 抽 · 无香 · 凑单常选",
    price: 28,
    stock: 36,
    stockStatus: "ok",
    match: 76,
    category: "湿巾",
    brand: "BabyCare",
    stage: "通用",
    tags: ["凑单", "本店 36"],
    tone: "wipe",
    reason: "凑单建议项；不自动加购，需导购确认。",
  },
  {
    id: "p6",
    name: "有机棉轻柔襁褓毯",
    spec: "100% 有机棉 · 低敏染色",
    price: 268,
    stock: 3,
    stockStatus: "low",
    match: 70,
    category: "襁褓毯",
    brand: "BabyCare",
    stage: "0–18 月",
    tags: ["礼盒", "本店 3"],
    tone: "blanket",
    reason: "礼盒与低敏染色，适合送礼场景；库存偏低。",
  },
  {
    id: "p7",
    name: "有机高铁米粉 6m+",
    spec: "225g · 单一谷物 · 易冲调",
    price: 68,
    stock: 18,
    stockStatus: "ok",
    match: 82,
    category: "辅食",
    brand: "BabyCare",
    stage: "6m+",
    tags: ["辅食", "本店 18"],
    tone: "food",
    reason: "单一谷物、易冲调，适合辅食第一口。",
  },
  {
    id: "p8",
    name: "宽口径玻璃奶瓶 240ml",
    spec: "240ml · 自然实感 · 防胀气",
    price: 159,
    stock: 9,
    stockStatus: "ok",
    match: 74,
    category: "奶瓶",
    brand: "BabyCare",
    stage: "0–12 月",
    tags: ["新品", "本店 9"],
    tone: "bottle",
    reason: "防胀气设计，适合混合喂养。",
  },
];

export const recommendationIds = ["p1", "p2", "p3"];

export const orders: Order[] = [
  {
    id: "SO-20261204-018",
    customerId: "chen",
    customerName: "陈女士",
    customerLevel: "L2",
    items: [
      { productId: "p1", name: "适度水解乳清蛋白 3 段", spec: "800g", price: 328, qty: 1, tone: "milk" },
      { productId: "p5", name: "婴儿手口湿巾 80 抽", spec: "80 抽", price: 28, qty: 1, tone: "wipe" },
    ],
    subtotal: 356,
    discount: 80,
    total: 276,
    status: "done",
    payment: "微信支付",
    pickup: "门店自提",
    cashier: "林晓",
    createdAt: "12/04 12:01",
    timeLabel: "12:04",
    timeline: [
      { label: "创建", time: "12:01", done: true },
      { label: "支付", time: "12:02", done: true },
      { label: "完成", time: "12:04", done: true },
    ],
  },
  {
    id: "SO-20261204-017",
    customerId: "li",
    customerName: "李先生",
    customerLevel: "L1",
    items: [{ productId: "p4", name: "轻薄透气纸尿裤 L 码", spec: "L · 44 片", price: 129, qty: 2, tone: "diaper" }],
    subtotal: 258,
    discount: 0,
    total: 258,
    status: "pay",
    payment: "待付款",
    pickup: "门店自提",
    cashier: "林晓",
    createdAt: "12/04 11:42",
    timeLabel: "11:42",
    timeline: [
      { label: "创建", time: "11:42", done: true },
      { label: "支付", time: "—", done: false },
      { label: "完成", time: "—", done: false },
    ],
  },
  {
    id: "SO-20261204-016",
    customerId: "wang",
    customerName: "王女士",
    customerLevel: "L1",
    items: [
      { productId: "p7", name: "有机高铁米粉 6m+", spec: "225g", price: 68, qty: 1, tone: "food" },
      { productId: "p5", name: "婴儿手口湿巾 80 抽", spec: "80 抽", price: 28, qty: 1, tone: "wipe" },
    ],
    subtotal: 96,
    discount: 0,
    total: 96,
    status: "done",
    payment: "支付宝",
    pickup: "门店自提",
    cashier: "林晓",
    createdAt: "12/04 11:20",
    timeLabel: "11:20",
    timeline: [
      { label: "创建", time: "11:12", done: true },
      { label: "支付", time: "11:18", done: true },
      { label: "完成", time: "11:20", done: true },
    ],
  },
  {
    id: "SO-20261204-015",
    customerId: "zhang",
    customerName: "张女士",
    customerLevel: "L3",
    items: [{ productId: "p2", name: "有机 A2 β-酪蛋白 3 段", spec: "800g", price: 368, qty: 2, tone: "milk" }],
    subtotal: 736,
    discount: 0,
    total: 736,
    status: "done",
    payment: "微信支付",
    pickup: "门店自提",
    cashier: "林晓",
    createdAt: "12/04 10:58",
    timeLabel: "10:58",
    timeline: [
      { label: "创建", time: "10:52", done: true },
      { label: "支付", time: "10:56", done: true },
      { label: "完成", time: "10:58", done: true },
    ],
  },
  {
    id: "SO-20261203-042",
    customerId: "li",
    customerName: "周先生",
    customerLevel: "L1",
    items: [{ productId: "p3", name: "羊乳基配方奶粉 3 段", spec: "700g", price: 298, qty: 1, tone: "milk" }],
    subtotal: 298,
    discount: 0,
    total: 298,
    status: "refund",
    payment: "已退款",
    pickup: "同城配送",
    cashier: "林晓",
    createdAt: "12/03 18:20",
    timeLabel: "昨天 18:20",
    timeline: [
      { label: "创建", time: "18:20", done: true },
      { label: "支付", time: "18:22", done: true },
      { label: "退款", time: "18:40", done: true },
    ],
  },
  {
    id: "SO-20261203-041",
    customerId: "chen",
    customerName: "陈女士",
    customerLevel: "L2",
    items: [{ productId: "p6", name: "有机棉轻柔襁褓毯", spec: "100% 有机棉", price: 268, qty: 1, tone: "blanket" }],
    subtotal: 268,
    discount: 0,
    total: 268,
    status: "done",
    payment: "微信支付",
    pickup: "门店自提",
    cashier: "林晓",
    createdAt: "12/03 17:55",
    timeLabel: "昨天 17:55",
    timeline: [
      { label: "创建", time: "17:51", done: true },
      { label: "支付", time: "17:54", done: true },
      { label: "完成", time: "17:55", done: true },
    ],
  },
];

export const followupTasks: FollowupTask[] = [
  { id: "t1", customerId: "chen", title: "试喂 3 天回访", due: "今天 18:00", detail: "确认红点与吐奶变化；提醒不要一次换两种配方。", done: false },
  { id: "t2", customerId: "chen", title: "过敏诊断确认", due: "明天", detail: "询问是否已就医；如未就医，建议先咨询儿科医生。", done: false },
  { id: "t3", customerId: "chen", title: "会员权益提醒", due: "12/10", detail: "告知本月会员 95 折与满减可叠加。", done: false },
  { id: "t4", customerId: "wang", title: "辅食添加回访", due: "今天 16:00", detail: "第一口米粉接受度与便便情况。", done: false },
];

export const aiBrief = [
  { id: "b1", tone: "warn", title: "3 款低敏奶粉低于安全库存", detail: "适度水解 6 罐 / 有机 A2 3 罐 / 羊乳基 0 罐", to: "/library" },
  { id: "b2", tone: "blue", title: "满 599 减 80 今天生效", detail: "可跨品类；与会员 95 折叠加，系统自动取最优", to: "/library" },
  { id: "b3", tone: "green", title: "换季红点护理话术已更新", detail: "先确认过敏风险，再谈配方；可直接生成给陈女士", to: "/customers/chen" },
];

export const inventoryAlerts = [
  { id: "i1", name: "适度水解 3 段", stock: 6, state: "可售", tone: "ok" },
  { id: "i2", name: "有机 A2 3 段", stock: 3, state: "偏低", tone: "low" },
  { id: "i3", name: "羊乳基 3 段", stock: 0, state: "无货", tone: "out" },
  { id: "i4", name: "有机棉襁褓毯", stock: 3, state: "偏低", tone: "low" },
];

export const promos = [
  { id: "pr1", off: "-80", title: "奶粉满 599 减 80", detail: "今天生效 · 至 12/31 · 不可与会员 95 折叠加", tag: "门店" },
  { id: "pr2", off: "-30", title: "新客首单券", detail: "限 3 段奶粉 · 本月有效 · 系统取最优", tag: "会员" },
];

export const initialMessages: ChatMessage[] = [
  {
    id: "m1",
    role: "ai",
    content: "已接入陈女士的档案：朵朵 8 个月，混合喂养；最近两次到店都在问低敏奶粉。宝宝有红点与吐奶，但过敏诊断还未确认。",
    meta: "12:06 · 已读档案与 2 次会话",
  },
  {
    id: "m2",
    role: "user",
    content: "她想换一款低敏的，预算 300 左右，先别一次囤太多。",
  },
  {
    id: "m3",
    role: "ai",
    content: "先推荐适度水解小罐试喂，再给一款 A2 作为备选。红点原因未确认前，不建议直接承诺“不过敏”。",
    meta: "3 款候选 · 置信度 86% · 2 个缺口",
  },
];

export const initialSteps: AgentStep[] = [
  { id: "s1", label: "读取顾客档案与历史订单", tool: "customer.profile", status: "done", duration: "0.4s" },
  { id: "s2", label: "结构化需求：月龄 / 预算 / 低敏", tool: "need.extract", status: "done", duration: "1.2s" },
  { id: "s3", label: "召回本店可售商品", tool: "product.search", status: "done", duration: "1.8s" },
  { id: "s4", label: "检查库存与促销", tool: "inventory + promo", status: "done", duration: "0.9s" },
];

export const defaultCustomerId = "chen";

export function getCustomer(id: string | undefined): Customer {
  return customers.find((c) => c.id === id) ?? customers[0];
}

export function getProduct(id: string): Product {
  return products.find((p) => p.id === id) ?? products[0];
}

export function ordersForCustomer(customerId: string): Order[] {
  return orders.filter((o) => o.customerId === customerId);
}

export function money(value: number): string {
  return `¥${value.toLocaleString("zh-CN")}`;
}
