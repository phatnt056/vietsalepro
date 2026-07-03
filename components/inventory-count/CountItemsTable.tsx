import React from 'react';
import { Search, Trash2 } from 'lucide-react';
import { TextInput } from '../TextInput';
import { ActionButton } from '../ActionButton';
import './CountItemsTable.css';

// Local type definition matching what's used in Inventory.tsx
export interface InventoryCountItem {
  id: string;
  productId: string;
  productCode: string;
  productName: string;
  unit: string;
  systemQuantity: number;
  actualQuantity: number;
  cost: number;
  reason: string;
  lotId?: string;
  lotCode?: string;
  expiryDate?: string;
}

interface CountItemsTableProps {
  items: InventoryCountItem[];
  onUpdateItem: (itemId: string, field: keyof InventoryCountItem, value: any) => void;
  onRemoveItem: (itemId: string) => void;
  disabled?: boolean;
}

/**
 * CountItemsTable — Bảng danh sách sản phẩm kiểm kê.
 *
 * CSS-driven, TextInput for quantity, ActionButton for delete.
 */
export const CountItemsTable: React.FC<CountItemsTableProps> = ({
  items,
  onUpdateItem,
  onRemoveItem,
  disabled = false,
}) => {
  const totalDiff = items.reduce((sum, it) => sum + (it.actualQuantity - it.systemQuantity), 0);
  const totalDiffValue = items.reduce((sum, it) => sum + ((it.actualQuantity - it.systemQuantity) * it.cost), 0);

  const formatQty = (n: number) => n.toLocaleString('vi-VN');
  const parseQty = (raw: string) => {
    const digits = raw.replace(/\./g, '').replace(/\D/g, '');
    return digits === '' ? 0 : parseInt(digits, 10);
  };

  const diffClass = (diff: number) => {
    if (diff > 0) return 'count-table__diff--positive';
    if (diff < 0) return 'count-table__diff--negative';
    return 'count-table__diff--zero';
  };

  const valueDiffClass = (diffVal: number) => {
    if (diffVal > 0) return 'count-table__value--positive';
    if (diffVal < 0) return 'count-table__value--negative';
    return '';
  };

  return (
    <div className="ig-card count-items-table">
        {items.length === 0 ? (
          <div className="count-table-empty">
            <div className="count-table-empty__icon">
              <Search className="count-table-empty__icon-svg" />
            </div>
            <p className="count-table-empty__title">
              Chưa có sản phẩm nào trong phiếu kiểm kê
            </p>
            <p className="count-table-empty__desc">
              Tìm sản phẩm ở khung tìm kiếm phía trên và chọn để thêm vào danh sách.
              Điều chỉnh số lượng thực tế cho từng sản phẩm.
            </p>
          </div>
        ) : (
          <>
            <div className="count-table-scroll">
              <table className="count-table">
                <thead className="count-table__head">
                  <tr>
                    <th className="count-table__head-cell count-table__cell--center count-table__col--delete">
                      <span className="sr-only">Xoá</span>
                    </th>
                    <th className="count-table__head-cell count-table__cell--center count-table__col--number">#</th>
                    <th className="count-table__head-cell count-table__col--code">Mã hàng</th>
                    <th className="count-table__head-cell count-table__col--name">Tên hàng</th>
                    <th className="count-table__head-cell count-table__cell--center count-table__col--unit">ĐVT</th>
                    <th className="count-table__head-cell count-table__cell--center count-table__col--lot">Số lô</th>
                    <th className="count-table__head-cell count-table__cell--center count-table__col--expiry">Hạn sử dụng</th>
                    <th className="count-table__head-cell count-table__cell--center count-table__col--system">Hệ thống</th>
                    <th className="count-table__head-cell count-table__cell--center count-table__col--actual">Thực tế</th>
                    <th className="count-table__head-cell count-table__cell--center count-table__col--diff">Lệch</th>
                    <th className="count-table__head-cell count-table__cell--right count-table__col--value">Giá trị lệch</th>
                    <th className="count-table__head-cell count-table__col--reason">Lý do</th>
                  </tr>
                </thead>
                <tbody className="count-table__body">
                  {items.map((item, idx) => {
                    const diff = item.actualQuantity - item.systemQuantity;
                    const diffVal = diff * item.cost;
                    return (
                      <tr key={item.id} className="count-table__row">
                        <td className="count-table__cell count-table__cell--center count-table__col--delete">
                          {!disabled && (
                            <ActionButton
                              variant="danger"
                              size="sm"
                              icon={<Trash2 className="count-table__delete-icon" />}
                              onClick={() => onRemoveItem(item.id)}
                              aria-label="Xoá sản phẩm"
                            />
                          )}
                        </td>
                        <td className="count-table__cell count-table__cell--center count-table__col--number count-table__cell--muted">
                          {idx + 1}
                        </td>
                        <td className="count-table__cell count-table__col--code">{item.productCode || '---'}</td>
                        <td className="count-table__cell count-table__col--name">
                          <span className="count-table__product-name">{item.productName}</span>
                        </td>
                        <td className="count-table__cell count-table__cell--center count-table__col--unit">{item.unit || '---'}</td>
                        <td className="count-table__cell count-table__cell--center count-table__col--lot">
                          {item.lotId !== undefined || item.lotCode !== undefined ? (
                            item.lotId ? (
                              <span className="count-table__lot-badge">{item.lotCode}</span>
                            ) : (
                              <input
                                type="text"
                                value={item.lotCode || ''}
                                onChange={(e) => onUpdateItem(item.id, 'lotCode', e.target.value)}
                                disabled={disabled}
                                placeholder="Mã lô mới"
                                className="count-table__input count-table__input--lot"
                              />
                            )
                          ) : (
                            <span className="count-table__cell--placeholder">—</span>
                          )}
                        </td>
                        <td className="count-table__cell count-table__cell--center count-table__col--expiry">
                          {item.lotId !== undefined || item.lotCode !== undefined ? (
                            item.lotId ? (
                              <span className="count-table__cell--placeholder">{item.expiryDate || '—'}</span>
                            ) : (
                              <input
                                type="date"
                                value={item.expiryDate || ''}
                                onChange={(e) => onUpdateItem(item.id, 'expiryDate', e.target.value)}
                                disabled={disabled}
                                className="count-table__input"
                              />
                            )
                          ) : (
                            <span className="count-table__cell--placeholder">—</span>
                          )}
                        </td>
                        <td className="count-table__cell count-table__cell--center count-table__col--system count-table__cell--strong">
                          {item.systemQuantity}
                        </td>
                        <td className="count-table__cell count-table__cell--center count-table__col--actual">
                          <div className="count-qty-input">
                            <TextInput
                              type="text"
                              inputMode="numeric"
                              value={formatQty(item.actualQuantity)}
                              onChange={(e: React.ChangeEvent<HTMLInputElement>) => onUpdateItem(item.id, 'actualQuantity', parseQty(e.target.value))}
                              disabled={disabled}
                              size="sm"
                            />
                          </div>
                        </td>
                        <td className={`count-table__cell count-table__cell--center count-table__col--diff ${diffClass(diff)}`}>
                          {diff > 0 ? '+' : ''}{diff}
                        </td>
                        <td className="count-table__cell count-table__cell--right count-table__col--value">
                          {diffVal !== 0 ? (
                            <span className={`count-table__value ${valueDiffClass(diffVal)}`}>
                              {diffVal.toLocaleString('vi-VN')} ₫
                            </span>
                          ) : (
                            <span className="count-table__cell--placeholder">—</span>
                          )}
                        </td>
                        <td className="count-table__cell count-table__col--reason">
                          <select
                            value={item.reason}
                            onChange={(e) => onUpdateItem(item.id, 'reason', e.target.value)}
                            disabled={disabled}
                            className={`count-table__select ${diff !== 0 && (!item.reason || item.reason === 'Khớp') ? 'count-table__select--warning' : ''}`}
                          >
                            <option value="Khớp">Khớp</option>
                            <option value="Đếm thừa">Đếm thừa</option>
                            <option value="Đếm thiếu">Đếm thiếu</option>
                            <option value="Hư hỏng">Hư hỏng</option>
                            <option value="Mất hàng">Mất hàng</option>
                            <option value="Nhập sai">Nhập sai</option>
                            <option value="Khác">Khác</option>
                          </select>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="count-table__footer">
              <div className="count-table__footer-stats">
                <span className="count-table__footer-stat">
                  Sản phẩm: <strong>{items.length}</strong>
                </span>
                <span className="count-table__footer-stat">
                  Tổng chênh lệch:{' '}
                  <strong className={totalDiff > 0 ? 'count-table__diff--positive' : totalDiff < 0 ? 'count-table__diff--negative' : ''}>
                    {totalDiff > 0 ? '+' : ''}{totalDiff.toLocaleString('vi-VN')}
                  </strong>
                </span>
              </div>
              <div className="count-table__footer-total">
                <span className="count-table__footer-label">Giá trị chênh lệch</span>
                <span className="count-table__footer-amount">
                  {totalDiffValue.toLocaleString('vi-VN')} ₫
                </span>
              </div>
            </div>
          </>
        )}
      </div>
    );
};
