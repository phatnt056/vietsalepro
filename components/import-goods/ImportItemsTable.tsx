import React from 'react';
import { Package } from 'lucide-react';
import { ImportItemInput, Product } from '../../types';
import { EmptyState } from '../EmptyState';
import { ImportItemRow } from './ImportItemRow';
import './ImportItemsTable.css';

interface ImportItemsTableProps {
  items: ImportItemInput[];
  getProduct?: (id?: string) => Product | undefined;
  onUpdateItem: (index: number, patch: Partial<ImportItemInput>) => void;
  onRemoveItem: (index: number) => void;
}

/**
 * ImportItemsTable — Bảng hiển thị danh sách sản phẩm nhập.
 *
 * Layout:
 *   - Header sticky bên trong card
 *   - Body scroll dọc; mỗi dòng dùng <ImportItemRow>
 *   - Footer: hiển thị tổng số mặt hàng + tổng SL + tổng tiền sau giảm giá theo dòng.
 *   - Empty state khi chưa có dòng nào.
 *
 * V2: EmptyState component + token-based CSS classes.
 */
export const ImportItemsTable: React.FC<ImportItemsTableProps> = ({
  items,
  getProduct,
  onUpdateItem,
  onRemoveItem,
}) => {
  const totalQuantity = items.reduce((sum, it) => sum + (it.quantity || 0), 0);
  const totalGoods = items.reduce(
    (sum, it) => sum + Math.max(0, it.quantity * it.cost - (it.discount || 0)),
    0
  );
  const totalDiscount = items.reduce((sum, it) => sum + (it.discount || 0), 0);

  return (
    <div className="import-items-table ig-card flex flex-col h-full min-h-0 overflow-hidden">
      {items.length === 0 ? (
        <EmptyState
          icon={<Package className="import-items-empty__icon" />}
          title="Chưa có sản phẩm nào trong phiếu nhập"
          description="Tìm sản phẩm ở khung tìm kiếm phía trên và chọn để thêm vào danh sách. Bạn có thể điều chỉnh số lượng, đơn giá và giảm giá cho từng dòng."
          className="import-items-empty"
        />
      ) : (
        <>
          {/* Scroll body */}
          <div className="import-items-table__scroll flex-1 overflow-auto">
            <table className="import-items-table__table ig-table">
              <thead className="import-items-table__head ig-table-head sticky top-0 z-10">
                <tr>
                  <th className="import-items-table__col--action text-center">
                    <span className="sr-only">Xóa</span>
                  </th>
                  <th className="import-items-table__col--index text-center">#</th>
                  <th className="import-items-table__col--code">Mã hàng</th>
                  <th className="import-items-table__col--name">Tên hàng</th>
                  <th className="import-items-table__col--unit text-center">ĐVT</th>
                  <th className="import-items-table__col--lot text-center">Số lô</th>
                  <th className="import-items-table__col--expiry text-center">Hạn sử dụng</th>
                  <th className="import-items-table__col--qty text-center">Số lượng</th>
                  <th className="import-items-table__col--price text-right">Đơn giá</th>
                  <th className="import-items-table__col--discount text-right">Giảm giá</th>
                  <th className="import-items-table__col--total text-right">Thành tiền</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item, idx) => {
                  const product = getProduct?.(item.productId);
                  return (
                    <ImportItemRow
                      key={`${item.productId}-${idx}`}
                      item={item}
                      index={idx}
                      product={product}
                      onUpdate={onUpdateItem}
                      onRemove={onRemoveItem}
                    />
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Footer tổng */}
          <div className="import-items-table__footer">
            <div className="import-items-table__footer-stats">
              <span className="import-items-table__footer-stat">
                Mặt hàng: <strong>{items.length}</strong>
              </span>
              <span className="import-items-table__footer-stat">
                Tổng SL: <strong>{totalQuantity.toLocaleString('vi-VN')}</strong>
              </span>
              {totalDiscount > 0 && (
                <span className="import-items-table__footer-stat">
                  Giảm giá dòng: <strong>{totalDiscount.toLocaleString('vi-VN')} ₫</strong>
                </span>
              )}
            </div>
            <div className="import-items-table__footer-total">
              <span className="import-items-table__footer-label">Tổng tiền hàng</span>
              <span className="import-items-table__footer-amount">
                {totalGoods.toLocaleString('vi-VN')} ₫
              </span>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
