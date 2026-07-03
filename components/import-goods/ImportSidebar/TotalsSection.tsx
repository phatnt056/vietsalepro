import React, { useEffect, useRef } from 'react';
import { SectionBox, SectionHeader, SectionContent } from '../../SectionBox';
import { TextInput } from '../../TextInput';
import { SummaryRow } from '../../SummaryRow';
import './TotalsSection.css';

interface TotalsSectionProps {
  /** Tổng tiền hàng (sum line totals trước phí + giảm giá phiếu) */
  totalGoods: number;
  shippingCost: number | string;
  discountTotal: number | string;
  paidAmount: number | string;
  onShippingChange: (value: string) => void;
  onDiscountChange: (value: string) => void;
  onPaidChange: (value: string) => void;
  /** Để biết user đã chạm vào field paid chưa, tránh auto-fill đè lên */
  paidTouched: boolean;
  onPaidTouched: () => void;
}

/**
 * TotalsSection — Section tổng kết tiền của sidebar (Phase 7).
 *
 * 6 dòng theo spec:
 *   1. Tổng tiền hàng (read-only)
 *   2. Phí vận chuyển (input)
 *   3. Giảm giá toàn phiếu (input)
 *   4. Cần trả nhà cung cấp (read-only, in đậm)
 *   5. Tiền trả nhà cung cấp (input, auto-fill bằng needToPay khi user chưa chạm)
 *   6. Tính vào công nợ (badge động xanh / đỏ / muted)
 *
 * Logic:
 *   needToPay = totalGoods + shipping - discountTotal
 *   debtDelta = needToPay - paidAmount
 *     > 0  → ghi nợ (đỏ)
 *     < 0  → trừ công nợ (xanh)
 *     = 0  → đã thanh toán đủ (muted)
 *
 * V2: SectionBox + SummaryRow + TextInput.
 */
export const TotalsSection: React.FC<TotalsSectionProps> = ({
  totalGoods,
  shippingCost,
  discountTotal,
  paidAmount,
  onShippingChange,
  onDiscountChange,
  onPaidChange,
  paidTouched,
  onPaidTouched,
}) => {
  const ship = Number(shippingCost) || 0;
  const disc = Number(discountTotal) || 0;
  const paid = Number(paidAmount) || 0;
  const needToPay = Math.max(0, totalGoods + ship - disc);
  const debtDelta = needToPay - paid;

  // Auto-fill paid = needToPay khi user chưa chạm vào field paid (giống POS).
  const lastAutoFillRef = useRef<number>(-1);
  useEffect(() => {
    if (paidTouched) return;
    if (needToPay !== lastAutoFillRef.current) {
      lastAutoFillRef.current = needToPay;
      onPaidChange(String(needToPay));
    }
  }, [needToPay, paidTouched, onPaidChange]);

  const formattedTotalGoods = `${totalGoods.toLocaleString('vi-VN')} ₫`;
  const formattedNeedToPay = `${needToPay.toLocaleString('vi-VN')} ₫`;
  const debtLabel = debtDelta > 0
    ? `+ ${debtDelta.toLocaleString('vi-VN')} ₫`
    : debtDelta < 0
    ? `Trừ ${Math.abs(debtDelta).toLocaleString('vi-VN')} ₫`
    : 'Đã thanh toán đủ';
  const debtAccent = debtDelta > 0
    ? 'summary-row-value--danger'
    : debtDelta < 0
    ? 'summary-row-value--success'
    : '';

  return (
    <SectionBox className="import-totals-section">
      <SectionHeader title="Tổng kết tiền" />
      <SectionContent>
        <div className="import-totals-rows">
          <SummaryRow label="Tổng tiền hàng" value={formattedTotalGoods} />
          <div className="import-totals-input-row">
            <span className="import-totals-input-label">Phí vận chuyển</span>
            <div className="import-totals-input">
              <TextInput
                type="number"
                min={0}
                value={shippingCost}
                onChange={(e) => onShippingChange(e.target.value)}
                placeholder="0"
                size="sm"
              />
            </div>
          </div>
          <div className="import-totals-input-row">
            <span className="import-totals-input-label">Giảm giá</span>
            <div className="import-totals-input">
              <TextInput
                type="number"
                min={0}
                value={discountTotal}
                onChange={(e) => onDiscountChange(e.target.value)}
                placeholder="0"
                size="sm"
              />
            </div>
          </div>
          <SummaryRow label="Cần trả nhà cung cấp" value={formattedNeedToPay} bold />
          <div className="import-totals-input-row">
            <span className="import-totals-input-label">Tiền trả nhà cung cấp</span>
            <div className="import-totals-input">
              <TextInput
                type="number"
                min={0}
                value={paidAmount}
                onChange={(e) => {
                  onPaidTouched();
                  onPaidChange(e.target.value);
                }}
                placeholder="0"
                size="sm"
              />
            </div>
          </div>
          <SummaryRow
            label="Tính vào công nợ"
            value={debtLabel}
            accent={debtAccent}
            bold={debtDelta !== 0}
          />
        </div>
      </SectionContent>
    </SectionBox>
  );
};
