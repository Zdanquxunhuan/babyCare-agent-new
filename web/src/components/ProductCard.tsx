import { Eye, Plus, Truck } from "lucide-react";
import type { CSSProperties } from "react";
import type { Product } from "../types";
import { money } from "../data/mock";

interface ProductCardProps {
  product: Product;
  selected?: boolean;
  onAdd?: (product: Product) => void;
  onView?: (product: Product) => void;
  compact?: boolean;
}

export function ProductCard({ product, selected, onAdd, onView, compact }: ProductCardProps) {
  const out = product.stockStatus === "out";
  return (
    <article className={`product-card${selected ? " selected" : ""}${out ? " out" : ""}`}>
      <div className={`product-visual tone-${product.tone}`}>
        <div className={`pack ${product.tone}`} />
        <div
          className="match-badge"
          style={{ "--match": product.match } as CSSProperties}
          aria-label={`匹配度 ${product.match}`}
        >
          <span>{product.match}</span>
        </div>
      </div>
      <div className="product-body">
        <div className="product-name" title={product.name}>
          {product.name}
        </div>
        <div className="product-sub">{product.spec}</div>
        <div className="product-tags">
          {selected ? <span className="tag blue">已选</span> : null}
          {product.tags.slice(0, compact ? 2 : 3).map((tag) => (
            <span key={tag} className="tag">
              {tag}
            </span>
          ))}
        </div>
        <div className="product-price-row">
          <span className="product-price">{money(product.price)}</span>
          <span className={`product-stock ${product.stockStatus}`}>
            {product.stockStatus === "ok" ? `本店 ${product.stock}` : product.stockStatus === "low" ? `偏低 ${product.stock}` : "无货"}
          </span>
        </div>
      </div>
      <div className="product-foot">
        <button type="button" data-product-id={product.id} data-action="view" onClick={() => onView?.(product)}>
          <Eye size={10} />
          查看详情
        </button>
        <button
          type="button"
          data-product-id={product.id}
          data-action="add"
          className={out ? "" : "primary"}
          onClick={() => onAdd?.(product)}
          aria-label={out ? `${product.name} 无货，查看调货或替代` : `把 ${product.name} 加入方案`}
        >
          {out ? <Truck size={10} /> : <Plus size={10} />}
          {out ? "调货 / 替代" : selected ? "已选 · 移除" : "加入方案"}
        </button>
      </div>
    </article>
  );
}
