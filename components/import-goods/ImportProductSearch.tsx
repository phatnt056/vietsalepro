import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Package } from 'lucide-react';
import { Product } from '../../types';
import './ImportProductSearch.css';

interface ImportProductSearchProps {
  /** Danh sách toàn bộ sản phẩm để search */
  products: Product[];
  /** Giá trị ô search (controlled bởi parent — chính là searchTerm trong ImportGoods) */
  searchValue: string;
  /** Có hiển thị dropdown hay không — parent control để biết khi nào đóng */
  open: boolean;
  /** Yêu cầu đóng dropdown */
  onRequestClose: () => void;
  /** Khi chọn 1 SP (click hoặc Enter) */
  onSelectProduct: (product: Product) => void;
  /** Anchor element để tính chiều rộng popover (tuỳ chọn) — nếu không truyền, popover sẽ full width của parent */
  maxItems?: number;
}

/**
 * ImportProductSearch — Popover autocomplete sản phẩm.
 *
 * Cấu trúc:
 * - Mount bên trong VoucherFormLayout search slot để nằm sát dưới ô search.
 * - Hiển thị danh sách sản phẩm lọc theo `searchValue` (name / code / barcode).
 * - Hỗ trợ keyboard: ArrowUp/Down để di chuyển highlight, Enter chọn, Esc đóng.
 *
 * Style: dùng class `.ig-popover` (slate-neutral, không màu mè).
 */
export const ImportProductSearch: React.FC<ImportProductSearchProps> = ({
  products,
  searchValue,
  open,
  onRequestClose,
  onSelectProduct,
  maxItems = 8,
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // Lọc sản phẩm theo từ khoá. Bỏ qua dấu cách thừa.
  const filtered = useMemo(() => {
    const q = searchValue.trim().toLowerCase();
    if (!q) return products.slice(0, maxItems);
    return products
      .filter((p) => {
        return (
          (p.name || '').toLowerCase().includes(q) ||
          (p.code || '').toLowerCase().includes(q) ||
          (p.barcode || '').toLowerCase().includes(q)
        );
      })
      .slice(0, maxItems);
  }, [products, searchValue, maxItems]);

  // Reset highlight về 0 khi từ khoá thay đổi
  useEffect(() => {
    setActiveIndex(0);
  }, [searchValue]);

  // Cuộn item active vào view
  useEffect(() => {
    const el = itemRefs.current[activeIndex];
    if (el) el.scrollIntoView({ block: 'nearest' });
  }, [activeIndex]);

  // Click ngoài popover -> đóng
  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (!popoverRef.current) return;
      if (popoverRef.current.contains(e.target as Node)) return;
      // Cho phép click vào ô search (parent) mà không đóng
      const target = e.target as HTMLElement;
      if (target.closest('.ig-search')) return;
      onRequestClose();
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open, onRequestClose]);

  // Keyboard navigation — gắn vào document khi mở
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (filtered.length === 0) {
        if (e.key === 'Escape') onRequestClose();
        return;
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((i) => Math.min(i + 1, filtered.length - 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((i) => Math.max(i - 1, 0));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const p = filtered[activeIndex];
        if (p) onSelectProduct(p);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        onRequestClose();
      }
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [open, filtered, activeIndex, onSelectProduct, onRequestClose]);

  if (!open) return null;

  return (
    <div
      ref={popoverRef}
      className="ig-popover import-product-search absolute left-0 right-0 top-full z-30"
      role="listbox"
    >
      {filtered.length === 0 ? (
        <div className="import-product-search__empty">
          <Package className="import-product-search__empty-icon" />
          <p className="ig-muted">Không tìm thấy sản phẩm phù hợp.</p>
        </div>
      ) : (
        <ul className="import-product-search__list">
          {filtered.map((p, idx) => {
            const active = idx === activeIndex;
            const stock = typeof p.quantity === 'number' ? p.quantity : 0;
            return (
              <li key={p.id} role="option" aria-selected={active}>
                <button
                  ref={(el) => {
                    itemRefs.current[idx] = el;
                  }}
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => onSelectProduct(p)}
                  className={`import-product-search__item${
                    active ? ' import-product-search__item--active' : ''
                  }`}
                >
                  {/* REBUILD V2: Thay thế toàn bộ đoạn render ảnh bằng icon mặc định để giao diện đồng bộ, không tải ảnh từ link ngoài */}
                  <div className="import-product-search__thumb">
                    <Package className="import-product-search__thumb-icon" />
                  </div>
                  <div className="import-product-search__body">
                    <div className="import-product-search__name-row">
                      <span className="import-product-search__name">
                        {p.name}
                      </span>
                      {p.code && (
                        <span className="ig-mono import-product-search__code">{p.code}</span>
                      )}
                    </div>
                    <div className="import-product-search__meta">
                      <span className="ig-muted">Tồn: <span className="ig-num import-product-search__meta-value">{stock.toLocaleString('vi-VN')}</span> {p.unit || ''}</span>
                      {p.cost !== undefined && p.cost > 0 && (
                        <span className="ig-muted">Giá vốn: <span className="ig-num import-product-search__meta-value">{p.cost.toLocaleString('vi-VN')}</span> ₫</span>
                      )}
                    </div>
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <div className="import-product-search__footer">
        <span className="ig-muted import-product-search__footer-hint">
          {filtered.length} kết quả · <kbd className="ig-search-kbd">↑</kbd> <kbd className="ig-search-kbd">↓</kbd> di chuyển · <kbd className="ig-search-kbd">Enter</kbd> chọn · <kbd className="ig-search-kbd">Esc</kbd> đóng
        </span>
      </div>
    </div>
  );
};
