import React from 'react';
import { ModalInfoGrid } from '../../MasterModal';
import { SectionBox, SectionHeader, SectionContent } from '../../SectionBox';
import { StatusBadge } from '../../StatusBadge';
import { TextInput } from '../../TextInput';
import './CountInfoSection.css';

interface CountInfoSectionProps {
  code: string;
  date: string;
  status: 'draft' | 'completed' | 'cancelled';
  totalItems: number;
  totalDiff: number;
  totalDiffValue: number;
  onDateChange: (value: string) => void;
}

/**
 * CountInfoSection — Section thông tin phiếu kiểm kê.
 * V1: ModalSection + MasterModal StatusBadge.
 * V2: SectionBox + SectionHeader + SectionContent + ModalInfoGrid + standalone StatusBadge.
 */
export const CountInfoSection: React.FC<CountInfoSectionProps> = ({
  code,
  date,
  status,
  totalItems,
  totalDiff,
  totalDiffValue,
  onDateChange,
}) => {
  const statusVariant = status === 'completed'
    ? 'success'
    : status === 'cancelled'
    ? 'default'
    : 'warning';

  const statusLabel = status === 'completed'
    ? 'Hoàn thành'
    : status === 'cancelled'
    ? 'Đã huỷ'
    : 'Bản nháp';

  const diffLabel = `${totalDiff > 0 ? '+' : ''}${totalDiff.toLocaleString('vi-VN')}`;
  const diffModifier = totalDiff > 0
    ? 'count-info-diff--positive'
    : totalDiff < 0
    ? 'count-info-diff--negative'
    : '';

  const gridItems = [
    {
      label: 'Mã phiếu kiểm',
      value: <span className="count-info-code">{code}</span>,
    },
    {
      label: 'Ngày kiểm',
      value: (
        <TextInput
          type="date"
          value={date ? date.slice(0, 10) : ''}
          onChange={(e) => onDateChange(e.target.value)}
          disabled={status === 'completed'}
          size="md"
          fullWidth
        />
      ),
      span: true,
    },
    {
      label: 'Trạng thái',
      value: <StatusBadge label={statusLabel} type={statusVariant} />,
      span: true,
    },
    {
      label: 'Số sản phẩm',
      value: <span className="count-info-value">{totalItems}</span>,
    },
    {
      label: 'Chênh lệch SL',
      value: <span className={`count-info-diff ${diffModifier}`}>{diffLabel}</span>,
    },
    {
      label: 'Giá trị chênh lệch',
      value: (
        <span className="count-info-value">
          {totalDiffValue.toLocaleString('vi-VN')} ₫
        </span>
      ),
      span: true,
    },
  ];

  return (
    <SectionBox className="count-info-section">
      <SectionHeader title="Thông tin phiếu kiểm" />
      <SectionContent>
        <ModalInfoGrid items={gridItems} />
      </SectionContent>
    </SectionBox>
  );
};
