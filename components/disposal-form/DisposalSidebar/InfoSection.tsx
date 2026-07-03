import React from 'react';
import { Disposal } from '../../../types';
import { SectionBox, SectionHeader, SectionContent } from '../../SectionBox';
import { ModalInfoGrid } from '../../MasterModal';
import { StatusBadge } from '../../StatusBadge';
import './InfoSection.css';

interface InfoSectionProps {
  disposal: Disposal | null;
}

/**
 * InfoSection — Section thứ 1 của sidebar.
 *
 * Hiển thị:
 *   - Ngày giờ tạo
 *   - Mã xuất hủy
 *   - Trạng thái (DRAFT / COMPLETED / CANCELLED)
 */
export const InfoSection: React.FC<InfoSectionProps> = ({ disposal }) => {
  const getStatusVariant = (status?: string) => {
    switch (status) {
      case 'DRAFT':
        return 'warning';
      case 'COMPLETED':
        return 'success';
      case 'CANCELLED':
        return 'default';
      default:
        return 'default';
    }
  };

  const getStatusLabel = (status?: string) => {
    switch (status) {
      case 'DRAFT':
        return 'Phiếu tạm';
      case 'COMPLETED':
        return 'Đã hoàn thành';
      case 'CANCELLED':
        return 'Đã hủy';
      default:
        return 'Không xác định';
    }
  };

  const statusVariant = getStatusVariant(disposal?.status);
  const statusLabel = getStatusLabel(disposal?.status);
  const currentDate = new Date().toLocaleDateString('vi-VN');
  const currentTime = new Date().toLocaleTimeString('vi-VN');

  const gridItems = [
    {
      label: 'Ngày giờ tạo',
      value: (
        <span className="disposal-info-value">
          {currentDate} {currentTime}
        </span>
      ),
    },
    ...(disposal
      ? [
          {
            label: 'Mã xuất hủy',
            value: <span className="disposal-info-code">{disposal.code}</span>,
          },
        ]
      : []),
    {
      label: 'Trạng thái',
      value: <StatusBadge label={statusLabel} type={statusVariant} size="sm" />,
    },
  ];

  return (
    <SectionBox className="disposal-info-section">
      <SectionHeader title="Thông tin phiếu" />
      <SectionContent>
        <ModalInfoGrid items={gridItems} />
      </SectionContent>
    </SectionBox>
  );
};
