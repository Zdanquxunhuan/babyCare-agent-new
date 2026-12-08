import { Check, Lock, ReceiptText } from "lucide-react";
import { useEffect, useState } from "react";
import { Modal } from "./Modal";
import type { OrderItem } from "../types";
import { money } from "../data/mock";

interface CheckoutModalProps {
  open: boolean;
  onClose: () => void;
  customerName: string;
  customerMeta: string;
  items: OrderItem[];
  onConfirmed?: (total: number) => void;
}

export function CheckoutModal({
  open,
  onClose,
  customerName,
  customerMeta,
  items,
  onConfirmed,
}: CheckoutModalProps) {
  const [payment, setPayment] = useState("微信支付");
  const [printReceipt, setPrintReceipt] = useState(true);
  const [followup, setFollowup] = useState(true);
  const [gift, setGift] = useState(false);

  useEffect(() => {
    if (!open) return;
    setPayment("微信支付");
    setPrintReceipt(true);
    setFollowup(true);
    setGift(false);
  }, [open]);

  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const discount = subtotal >= 599 ? 80 : 0;
  const total = subtotal - discount;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="确认开单"
      subtitle="SO-DRAFT-018 · 门店自提"
      icon={<ReceiptText size={15} />}
      footer={
        <>
          <div className="checkout-lock">
            <Lock />
            <span>
              库存锁定 <b>04:59</b>
            </span>
          </div>
          <span className="checkout-foot-meta">12:06 同步 · 未支付 15 分钟释放</span>
          <div className="foot-actions" style={{ marginLeft: "auto", display: "flex", gap: 8 }}>
            <button className="btn" type="button" onClick={onClose}>
              取消
            </button>
            <button
              className="btn btn-primary"
              type="button"
              onClick={() => {
                onConfirmed?.(total);
                onClose();
              }}
            >
              确认收款 <span style={{ fontFamily: "var(--a-font-data)", marginLeft: 4 }}>{money(total)}</span>
            </button>
          </div>
        </>
      }
    >
      <div className="checkout-grid">
        <div className="checkout-left">
          <div className="checkout-cust">
            <span className="context-avatar" style={{ width: 30, height: 30, fontSize: 12 }}>
              {customerName.slice(0, 1)}
            </span>
            <div>
              <strong>{customerName}</strong>
              <span style={{ marginLeft: 6 }}>{customerMeta}</span>
            </div>
            <span className="tag blue">L2 金卡</span>
          </div>

          <div className="checkout-items">
            <div className="checkout-items-head">
              <span>商品 / {items.length} 件</span>
              <span style={{ marginLeft: "auto" }}>数量</span>
              <span style={{ width: 54 }}>小计</span>
            </div>
            {items.map((item) => (
              <div className="checkout-item" key={item.productId}>
                <div className={`iv ${item.tone}`} />
                <div>
                  <strong>{item.name}</strong>
                  <span>{item.spec}</span>
                </div>
                <div className="qty-control" aria-label={`${item.name} 数量 ${item.qty}`}>
                  <button type="button" disabled aria-label="减少数量">
                    -
                  </button>
                  {item.qty}
                  <button type="button" disabled aria-label="增加数量">
                    +
                  </button>
                </div>
                <span className={`stock ${(item.stock ?? 6) <= 3 ? "low" : "ok"}`}>
                  {item.stock == null ? "本店" : `本店 ${item.stock}`}
                </span>
                <span className="amt">{money(item.price * item.qty)}</span>
              </div>
            ))}
            <div className="checkout-total-items">
              <span>共 {items.reduce((sum, item) => sum + item.qty, 0)} 件 · 库存均来自本店</span>
              <strong>{money(subtotal)}</strong>
            </div>
          </div>

          <div className="checkout-promo">
            <div className="checkout-promo-top">
              <span className="check">✓</span>
              <span>满 599 减 80 · 门店券</span>
              <span className="off">-{money(discount)}</span>
            </div>
            <p>已满足门槛 {money(subtotal)} / 599；与会员 95 折不可叠加，系统已选更优方案。</p>
            <p>AI 建议：湿巾为凑单建议项，已由导购确认加入；不自动加购。</p>
          </div>

          <div className="checkout-note">
            <b>售后：</b>奶粉类商品按门店政策不支持无理由退换；如宝宝不适，先联系门店做喂养评估。
          </div>
        </div>

        <div className="checkout-right">
          <div className="checkout-totals">
            <div className="checkout-total-row">
              商品合计 <strong>{money(subtotal)}</strong>
            </div>
            <div className="checkout-total-row discount">
              门店满减 <strong>-{money(discount)}</strong>
            </div>
            <div className="checkout-total-row">
              积分抵扣 <strong>¥0</strong>
            </div>
            <div className="checkout-total-row grand">
              应付 <strong>{money(total)}</strong>
            </div>
          </div>

          <div className="pay-box">
            <div className="pay-label">PAYMENT</div>
            {["微信支付", "支付宝", "现金 / 银行卡"].map((option) => (
              <button
                key={option}
                type="button"
                className={`pay-option${payment === option ? " on" : ""}`}
                onClick={() => setPayment(option)}
                aria-pressed={payment === option}
              >
                <span className="radio" />
                {option}
                {option === "微信支付" ? <span>推荐</span> : null}
              </button>
            ))}
          </div>

          <div className="checkout-options">
            <button type="button" className="checkout-option" onClick={() => setPrintReceipt((v) => !v)} aria-pressed={printReceipt}>
              <span className={`box${printReceipt ? " on" : ""}`}>{printReceipt ? "✓" : ""}</span>
              打印小票
              <span>默认</span>
            </button>
            <button type="button" className="checkout-option" onClick={() => setFollowup((v) => !v)} aria-pressed={followup}>
              <span className={`box${followup ? " on" : ""}`}>{followup ? "✓" : ""}</span>
              7 天后回访任务
              <span>自动</span>
            </button>
            <button type="button" className="checkout-option" onClick={() => setGift((v) => !v)} aria-pressed={gift}>
              <span className={`box${gift ? " on" : ""}`}>{gift ? "✓" : ""}</span>
              礼盒包装
              <span>+¥0</span>
            </button>
          </div>

          <div className="checkout-note">
            <b>确认后：</b>生成订单、扣减库存、积分 +{Math.round(total)}；未支付超过 15 分钟自动释放库存。
          </div>
        </div>
      </div>
    </Modal>
  );
}
