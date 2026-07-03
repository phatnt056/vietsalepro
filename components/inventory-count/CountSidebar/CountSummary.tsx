import React from 'react';
import { SummaryRow } from '../../SummaryRow';
import { SectionBox, SectionHeader, SectionContent } from '../../SectionBox';
import './CountSummary.css';

interface CountSummaryProps {
  totalItems: number;
  totalDiff: number;
  totalDiffValue: number;
}

/**
 * CountSummary — Tổng kết phiếu kiểm kê.
 * SectionBox + SectionHeader + SectionContent + SummaryRow.
 */
export const CountSummary: React.FC<CountSummaryProps> = ({
  totalItems,
  totalDiff,
  totalDiffValue,
}) => {
  const diffLabel = `${totalDiff > 0 ? '+' : ''}${totalDiff.toLocaleString('vi-VN')}`;
  const diffAccent = totalDiff > 0
    ? 'summary-row-value--success'
    : totalDiff < 0
    ? 'summary-row-value--danger'
    : 'summary-row-value--neutral';

  const valueAccent = totalDiffValue >= 0
    ? 'summary-row-value--success'
    : 'summary-row-value--danger';

  const summaryRows = (
    <div className="count-summary-rows">
      <SummaryRow
        label="Tổng sản phẩm"
        value={totalItems.toLocaleString('vi-VN')}
        accent="summary-row-value--neutral"
      />
      <SummaryRow
        label="Chênh lệch số lượng"
        value={diffLabel}
        accent={diffAccent}
      />
      <SummaryRow
        label="Giá trị chênh lệch"
        value={`${totalDiffValue.toLocaleString('vi-VN')} ₫`}
        accent={valueAccent}
        bold
      />
    </div>
  );

  return (
    <SectionBox className="count-summary-section">
      <SectionHeader title="Tổng kết kiểm kê" />
      <SectionContent>
        {summaryRows}
      </SectionContent>
    </SectionBox>
  );
};
