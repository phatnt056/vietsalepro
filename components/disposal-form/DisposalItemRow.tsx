import React, { useEffect } from 'react';
import { Trash2 } from 'lucide-react';
import { DisposalItem, Product, ProductLot } from '../../types';
import { DisposalLotSelector } from './DisposalLotSelector';
import { TextInput } from '../TextInput';
import { ActionButton } from '../ActionButton';
import './DisposalItemRow.css';

export interface FormDisposalItem extends DisposalItem {
  availableQuantity?: number;
  selectedLot?: ProductLot | null;
  note?: string;
}

interface DisposalItemRowProps {
  item: FormDisposalItem;
  index: number;
  product?: Product;
  reason?: string;
  onUpdate: (index: number, patch: Partial<FormDisposalItem>) => void;
  onRemove: (index: number) => void;
}

/**
 * DisposalItemRow — Hiển thị 1 dòng sản phẩm xuất hủy trong bảng.
 *
 * TextInput for quantity + ActionButton for delete.
 */
export const DisposalItemRow: React.FC<DisposalItemRowProps> = ({
  item,
  index,
  product,
  reason,
  onUpdate,
  onRemove,
}) => {
  const isLotQuantityLocked = reason === 'Hàng hết hạn' && !!item.selectedLot;

  useEffect(() => {
    if (reason === 'Hàng hết hạn' && item.selectedLot && item.quantity !== item.selectedLot.quantity) {
      onUpdate(index, {
        quantity: item.selectedLot.quantity,
        totalValue: item.selectedLot.quantity * (item.costPrice || 0),
      });
    }
  }, [reason, item.selectedLot?.id, item.selectedLot?.quantity, item.costPrice, index, onUpdate]);

  const formatQty = (n: number) => n.toLocaleString('vi-VN');
  const parseQty = (raw: string) => {
    const digits = raw.replace(/\./g, '').replace(/\D/g, '');
    return digits === '' ? 0 : parseInt(digits, 10);
  };

  const handleQtyChange = (value: string) => {
    const qty = parseQty(value);
    if (qty <= 0 || qty > (item.availableQuantity || 0)) return;
    onUpdate(index, { quantity: qty, totalValue: qty * (item.costPrice || 0) });
  };

  return (
    <tr className="disposal-item-row ig-row">
      {/* Xóa */}
      <td className="disposal-item-row__cell disposal-item-row__cell--action">
        <ActionButton
          variant="danger"
          size="sm"
          icon={<Trash2 className="disposal-item-row__delete-icon" />}
          onClick={() => onRemove(index)}
          aria-label="Xóa dòng này"
          title="Xóa dòng này"
        />
      </td>

      {/* STT */}
      <td className="disposal-item-row__cell disposal-item-row__cell--center">{index + 1}</td>

      {/* Mã hàng */}
      <td className="disposal-item-row__cell disposal-item-row__cell--code">{item.productCode || item.productId}</td>

      {/* Tên hàng + Lot Selector */}
      <td className="disposal-item-row__cell disposal-item-row__cell--product">
        <div className="disposal-item-row__product-name">{item.productName}</div>
        <div className="disposal-item-row__meta">Tồn: {item.availableQuantity}</div>
        {item.categoryName && (
          <div className="disposal-item-row__meta">Danh mục: {item.categoryName}</div>
        )}
        {item.brandName && (
          <div className="disposal-item-row__meta">Thương hiệu: {item.brandName}</div>
        )}
        
        {/* Hiển thị Lot Selector nếu sản phẩm có quản lý lô */}
        {product?.hasBatches && product?.lots && product.lots.length > 0 && (
          <div className="disposal-item-row__lot-selector">
            <DisposalLotSelector
              lots={product.lots}
              selectedLot={item.selectedLot}
              onSelectLot={(lot) => {
                const patch: Partial<FormDisposalItem> = {
                  selectedLot: lot,
                  lotId: lot?.id,
                  lotCode: lot?.code,
                  expiryDate: lot?.expiryDate,
                };
                if (reason === 'Hàng hết hạn' && lot) {
                  patch.quantity = lot.quantity;
                  patch.totalValue = lot.quantity * (item.costPrice || 0);
                }
                onUpdate(index, patch);
              }}
              productName={item.productName}
              productCode={item.productCode}
            />
          </div>
        )}
        
        {/* Hiển thị lô đã chọn (tạo mới) HOẶC lô đã lưu (view phiếu completed) */}
        {item.selectedLot ? (
          <div className="disposal-item-row__lot-selected">
            ✓ LOT: {item.selectedLot.code}
            {item.selectedLot.expiryDate && ` | HSD: ${item.selectedLot.expiryDate}`}
          </div>
        ) : item.lotCode ? (
          <div className="disposal-item-row__lot-selected">
            ✓ LÔ ĐÃ HỦY: {item.lotCode}
          </div>
        ) : null}
      </td>

      {/* ĐVT */}
      <td className="disposal-item-row__cell disposal-item-row__cell--center">-</td>

      {/* SL hủy */}
      <td className="disposal-item-row__cell disposal-item-row__cell--quantity">
        <div className="disposal-item-row__qty-input">
          <TextInput
            id={`qty-${item.productId}`}
            type="text"
            inputMode="numeric"
            value={formatQty(item.quantity)}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleQtyChange(e.target.value)}
            disabled={isLotQuantityLocked}
            size="sm"
          />
        </div>
      </td>

      {/* Giá vốn */}
      <td className="disposal-item-row__cell disposal-item-row__cell--right">
        {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(
          item.costPrice || 0
        )}
      </td>

      {/* Giá trị hủy */}
      <td className="disposal-item-row__cell disposal-item-row__cell--right disposal-item-row__cell--value">
        {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(
          item.totalValue || 0
        )}
      </td>
    </tr>
  );
};
