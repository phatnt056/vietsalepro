import React from 'react';
import { SectionBox, SectionHeader, SectionContent } from '../../SectionBox';
import { SelectInput } from '../../SelectInput';
import './ReasonSection.css';

const DISPOSAL_REASONS = [
  'Hàng hỏng',
  'Hàng hết hạn',
  'Hàng vỡ',
  'Hàng mất',
  'Hàng lỗi',
  'Khác',
];

interface ReasonSectionProps {
  reason: string;
  onReasonChange: (value: string) => void;
  disabled?: boolean;
}

/**
 * ReasonSection — Section thứ 3 của sidebar.
 *
 * Dropdown chọn lý do hủy sản phẩm.
 */
export const ReasonSection: React.FC<ReasonSectionProps> = ({
  reason,
  onReasonChange,
  disabled,
}) => {
  const options = DISPOSAL_REASONS.map((r) => ({ value: r, label: r }));

  return (
    <SectionBox className="disposal-reason-section">
      <SectionHeader title="Lý do hủy" />
      <SectionContent>
        <SelectInput
          label=""
          placeholder="-- Chọn lý do --"
          options={options}
          value={reason}
          onChange={(e) => onReasonChange(e.target.value)}
          disabled={disabled}
          fullWidth
          size="md"
        />
      </SectionContent>
    </SectionBox>
  );
};
