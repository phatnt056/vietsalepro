import React from 'react';
import { SectionBox, SectionHeader, SectionContent } from '../../SectionBox';
import { TextInput } from '../../TextInput';
import './ReceiptInfoSection.css';

interface ReceiptInfoSectionProps {
  receiptCode: string;
  invoiceNumber: string;
  importDate: string; // datetime-local format: YYYY-MM-DDTHH:mm
  onReceiptCodeChange: (value: string) => void;
  onInvoiceNumberChange: (value: string) => void;
  onImportDateChange: (value: string) => void;
  /** Placeholder gợi ý cho mã phiếu (vd: PN-YYYYMMDD-001) */
  receiptCodePlaceholder?: string;
}

/**
 * ReceiptInfoSection — Section thứ 2 của sidebar.
 *
 * 3 trường:
 *   - Mã phiếu nhập (user nhập hoặc hệ thống tự sinh nếu để trống — Phase 8 xử lý)
 *   - Số hóa đơn đầu vào (NCC)
 *   - Ngày giờ nhập (datetime-local)
 *
 * V2: SectionBox + TextInput.
 */
export const ReceiptInfoSection: React.FC<ReceiptInfoSectionProps> = ({
  receiptCode,
  invoiceNumber,
  importDate,
  onReceiptCodeChange,
  onInvoiceNumberChange,
  onImportDateChange,
  receiptCodePlaceholder = 'Tự sinh nếu để trống...',
}) => {
  return (
    <SectionBox className="import-receipt-info-section">
      <SectionHeader title="Thông tin phiếu" />
      <SectionContent>
        <div className="import-receipt-info-fields">
          <TextInput
            label="Mã phiếu nhập"
            type="text"
            value={receiptCode}
            onChange={(e) => onReceiptCodeChange(e.target.value)}
            placeholder={receiptCodePlaceholder}
            autoComplete="off"
            size="md"
          />
          <TextInput
            label="Số hóa đơn đầu vào"
            type="text"
            value={invoiceNumber}
            onChange={(e) => onInvoiceNumberChange(e.target.value)}
            placeholder="VD: HD00123"
            autoComplete="off"
            size="md"
          />
          <TextInput
            label="Ngày giờ nhập"
            type="datetime-local"
            value={importDate}
            onChange={(e) => onImportDateChange(e.target.value)}
            size="md"
          />
        </div>
      </SectionContent>
    </SectionBox>
  );
};
