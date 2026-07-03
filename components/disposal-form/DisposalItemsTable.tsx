import React from 'react';
import { Package } from 'lucide-react';
import { Product } from '../../types';
import { DisposalItemRow } from './DisposalItemRow';
import { FormDisposalItem } from './DisposalItemRow';
import { EmptyState } from '../EmptyState';
import './DisposalItemsTable.css';

interface DisposalItemsTableProps {
  items: FormDisposalItem[];
  products: Product[];
  reason?: string;
  onUpdateItem: (index: number, patch: Partial<FormDisposalItem>) => void;
  onRemoveItem: (index: number) => void;
}

/**
 * DisposalItemsTable — Bảng hiển thị danh sách sản phẩm xuất hủy.
 *
 * Layout:
 *   - Header sticky bên trong card
 *   - Body scroll dọc; mỗi dòng dùng <DisposalItemRow>
 *   - Footer: hiển thị tổng số mặt hàng + tổng SL + tổng giá trị
 *   - Empty state khi chưa có dòng nào.
 *
 * Style: EmptyState component + token-based CSS classes.
 */
export const DisposalItemsTable: React.FC<DisposalItemsTableProps> = ({
  items,
  products,
  reason,
  onUpdateItem,
  onRemoveItem,
}) => {
  const totalQuantity = items.reduce((sum, it) => sum + (it.quantity || 0), 0);
  const totalValue = items.reduce((sum, it) => sum + (it.totalValue || 0), 0);

  const emptyState = (
    <EmptyState
      icon={<Package className="disposal-items-empty__icon" />}
      title="Chưa có sản phẩm nào trong phiếu xuất hủy"
      description="Tìm sản phẩm ở khung tìm kiếm phía trên và chọn để thêm vào danh sách. Bạn có thể điều chỉnh số lượng hủy cho từng dòng."
      className="disposal-items-empty"
    />
  );

  return (
    <div className="disposal-items-table ig-card flex flex-col h-full min-h-0 overflow-hidden">
      {items.length === 0 ? (
        emptyState
      ) : (
        <>
          {/* Scroll body */}
          <div className="disposal-items-table__scroll flex-1 overflow-auto">
            <table className="disposal-items-table__table ig-table">
              <thead className="disposal-items-table__head ig-table-head sticky top-0 z-10">
                <tr>
                  <th className="disposal-items-table__col--action text-center">
                    <span className="sr-only">Xóa</span>
                  </th>
                  <th className="disposal-items-table__col--index text-center">#</th>
                  <th className="disposal-items-table__col--code">Mã hàng</th>
                  <th className="disposal-items-table__col--name">Tên hàng</th>
                  <th className="disposal-items-table__col--unit text-center">ĐVT</th>
                  <th className="disposal-items-table__col--qty text-center">Số lượng</th>
                  <th className="disposal-items-table__col--price text-right">Giá vốn</th>
                  <th className="disposal-items-table__col--value text-right">Giá trị hủy</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item, idx) => {
                  const product = products.find((p) => p.id === item.productId);
                  return (
                    <DisposalItemRow
                      key={`${item.productId}-${idx}`}
                      item={item}
                      index={idx}
                      product={product}
                      reason={reason}
                      onUpdate={onUpdateItem}
                      onRemove={onRemoveItem}
                    />
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Footer tổng */}
          <div className="disposal-items-table__footer">
            <div className="disposal-items-table__footer-stats">
              <span className="disposal-items-table__footer-stat">
                Mặt hàng: <strong>{items.length}</strong>
              </span>
              <span className="disposal-items-table__footer-stat">
                Tổng SL: <strong>{totalQuantity.toLocaleString('vi-VN')}</strong>
              </span>
            </div>
            <div className="disposal-items-table__footer-total">
              <span className="disposal-items-table__footer-label">Tổng giá trị hủy</span>
              <span className="disposal-items-table__footer-amount">
                {totalValue.toLocaleString('vi-VN')} ₫
              </span>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
