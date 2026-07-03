import React from 'react';
import { X, Minus, Plus } from 'lucide-react';
import { ImportItemInput, Product } from '../../types';
import { TextInput } from '../TextInput';
import { ActionButton } from '../ActionButton';
import './ImportItemRow.css';

interface ImportItemRowProps {
  item: ImportItemInput;
  index: number;
  product?: Product;
  onUpdate: (index: number, patch: Partial<ImportItemInput>) => void;
  onRemove: (index: number) => void;
}

/**
 * ImportItemRow — Một dòng sản phẩm trong bảng nhập.
 *
 * 11 cột:
 *   1. ✕ (xóa)
 *   2. STT
 *   3. Mã hàng
 *   4. Tên hàng
 *   5. ĐVT
 *   6. Số lô - input
 *   7. Hạn sử dụng - input date
 *   8. Số lượng (input + stepper)
 *   9. Đơn giá (giá vốn) — input
 *   10. Giảm giá — input
 *   11. Thành tiền — read-only
 *
 * V2: TextInput cho các trường nhập + ActionButton cho các nút hành động.
 */
export const ImportItemRow: React.FC<ImportItemRowProps> = ({ item, index, product, onUpdate, onRemove }) => {
  const lineTotal = Math.max(0, item.quantity * item.cost - (item.discount || 0));
  const existingLots = product?.lots || [];
  const datalistId = `ig-lots-row-${product?.id || 'x'}-${index}`;

  const formatQty = (n: number) => n.toLocaleString('vi-VN');
  const parseQty = (raw: string) => {
    const digits = raw.replace(/\./g, '').replace(/\D/g, '');
    return digits === '' ? 0 : parseInt(digits, 10);
  };

  const handleQtyChange = (value: string) => {
    const qty = Math.max(1, parseQty(value) || 1);
    onUpdate(index, { quantity: qty });
  };

  return (
    <tr className="ig-row">
      {/* 1. Xóa */}
      <td className="import-item-row__cell import-item-row__cell--action">
        <ActionButton
          variant="danger"
          size="sm"
          icon={<X className="import-item-row__delete-icon" />}
          onClick={() => onRemove(index)}
          title="Xóa dòng"
          aria-label="Xóa dòng"
        />
      </td>

      {/* 2. STT */}
      <td className="import-item-row__cell import-item-row__cell--center import-item-row__cell--muted">
        {index + 1}
      </td>

      {/* 3. Mã hàng */}
      <td className="import-item-row__cell">
        <span className="import-item-row__code">{product?.code || (item as any).code || '—'}</span>
      </td>

      {/* 4. Tên hàng */}
      <td className="import-item-row__cell">
        <span className="import-item-row__name">{item.name}</span>
      </td>

      {/* 5. ĐVT */}
      <td className="import-item-row__cell import-item-row__cell--center import-item-row__cell--muted">
        {item.unit || '—'}
      </td>

      {/* 6. Số lô */}
      <td className="import-item-row__cell">
        {product?.hasBatches ? (
          <>
            <TextInput
              list={datalistId}
              type="text"
              value={item.lotCode || ''}
              onChange={(e) => {
                const v = e.target.value;
                const matched = existingLots.find((l) => l.code === v);
                if (matched && matched.expiryDate) {
                  onUpdate(index, { lotCode: v, expiryDate: matched.expiryDate });
                } else {
                  onUpdate(index, { lotCode: v });
                }
              }}
              placeholder="Nhập số lô"
              size="sm"
            />
            {existingLots.length > 0 && (
              <datalist id={datalistId}>
                {existingLots.map((l) => (
                  <option key={l.id} value={l.code}>
                    {l.expiryDate ? `${l.code} (${l.expiryDate})` : l.code}
                  </option>
                ))}
              </datalist>
            )}
          </>
        ) : (
          <TextInput
            type="text"
            value=""
            disabled
            placeholder="Không dùng lô"
            size="sm"
          />
        )}
      </td>

      {/* 7. Hạn sử dụng */}
      <td className="import-item-row__cell">
        {product?.hasBatches ? (
          <TextInput
            type="date"
            value={item.expiryDate || ''}
            onChange={(e) => onUpdate(index, { expiryDate: e.target.value })}
            size="sm"
          />
        ) : (
          <TextInput
            type="text"
            value=""
            disabled
            placeholder="N/A"
            size="sm"
          />
        )}
      </td>

      {/* 8. Số lượng — stepper inline */}
      <td className="import-item-row__cell">
        <div className="import-item-row__qty">
          <ActionButton
            variant="ghost"
            size="sm"
            icon={<Minus className="import-item-row__step-icon" />}
            onClick={() => onUpdate(index, { quantity: Math.max(1, item.quantity - 1) })}
            disabled={item.quantity <= 1}
            title="Giảm"
            aria-label="Giảm số lượng"
          />
          <div className="import-item-row__qty-input">
            <TextInput
              type="text"
              inputMode="numeric"
              value={formatQty(item.quantity)}
              onChange={(e) => handleQtyChange(e.target.value)}
              size="sm"
              aria-label="Số lượng"
            />
          </div>
          <ActionButton
            variant="ghost"
            size="sm"
            icon={<Plus className="import-item-row__step-icon" />}
            onClick={() => onUpdate(index, { quantity: item.quantity + 1 })}
            title="Tăng"
            aria-label="Tăng số lượng"
          />
        </div>
      </td>

      {/* 9. Đơn giá */}
      <td className="import-item-row__cell">
        <div className="import-item-row__price-input">
          <TextInput
            type="number"
            min={0}
            value={item.cost}
            onChange={(e) => onUpdate(index, { cost: Math.max(0, Number(e.target.value) || 0) })}
            size="sm"
            aria-label="Đơn giá (giá vốn)"
          />
        </div>
      </td>

      {/* 10. Giảm giá */}
      <td className="import-item-row__cell">
        <div className="import-item-row__discount-input">
          <TextInput
            type="number"
            min={0}
            value={item.discount || 0}
            onChange={(e) => onUpdate(index, { discount: Math.max(0, Number(e.target.value) || 0) })}
            size="sm"
            aria-label="Giảm giá"
            placeholder="0"
          />
        </div>
      </td>

      {/* 11. Thành tiền */}
      <td className="import-item-row__cell import-item-row__cell--right">
        <span className="import-item-row__total">
          {lineTotal.toLocaleString('vi-VN')}
        </span>
      </td>
    </tr>
  );
};
