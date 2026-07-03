import React from 'react';
import { VoucherFormLayout } from '../VoucherFormLayout';
import { SectionBox, SectionHeader, SectionContent } from '../SectionBox';
import { CountInfoSection } from './CountSidebar/CountInfoSection';
import { CountSummary } from './CountSidebar/CountSummary';
import { FormTextarea } from '../FormTextarea';

// InventoryCountItem type (duplicated from Inventory.tsx for module independence)
interface InventoryCountItem {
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

interface CountFormData {
  code: string;
  date: string;
  status: 'draft' | 'completed' | 'cancelled';
  items: InventoryCountItem[];
  notes?: string;
}

interface CountFormLayoutProps {
  formData: Partial<CountFormData>;
  setFormData: React.Dispatch<React.SetStateAction<Partial<CountFormData>>>;
  isEditing: boolean;
  /** Children (e.g. search dropdown + table) rendered in the main area */
  children?: React.ReactNode;
  /** Nút quay lại danh sách (giống ImportGoods) */
  onBack?: () => void;
  /** Nút hành động đáy sidebar (Lưu nháp / Hoàn thành / Hủy) */
  actions?: React.ReactNode;
}

/**
 * CountFormLayout — Khung tạo/chỉnh sửa phiếu kiểm kê.
 * Được thiết kế theo phong cách VoucherFormLayout (2 cột flex: main + sidebar).
 *
 * Layout chia 2 cột flex:
 * - Cột trái (flex: 1): Top bar + {children} (ProductSearchDropdown + CountItemsTable)
 * - Cột phải (370px): CountInfoSection + CountSummary + Notes
 */
export const CountFormLayout: React.FC<CountFormLayoutProps> = ({
  formData,
  setFormData,
  isEditing,
  children,
  onBack,
  actions,
}) => {
  const items = formData.items || [];
  const totalDiff = items.reduce((sum, it) => sum + (it.actualQuantity - it.systemQuantity), 0);
  const totalDiffValue = items.reduce((sum, it) => sum + ((it.actualQuantity - it.systemQuantity) * it.cost), 0);

  const handleDateChange = (value: string) => {
    setFormData(prev => ({ ...prev, date: value }));
  };

  const title = isEditing ? formData.code : (formData.code || 'Phiếu kiểm kê mới');

  return (
    <VoucherFormLayout
      title={title}
      onBack={onBack}
      main={children}
      sidebar={
        <>
          <CountInfoSection
            code={formData.code || '---'}
            date={formData.date || ''}
            status={formData.status || 'draft'}
            totalItems={items.length}
            totalDiff={totalDiff}
            totalDiffValue={totalDiffValue}
            onDateChange={handleDateChange}
          />
          <CountSummary
            totalItems={items.length}
            totalDiff={totalDiff}
            totalDiffValue={totalDiffValue}
          />
          {/* Ghi chú */}
          <SectionBox>
            <SectionHeader title="Ghi chú" />
            <SectionContent>
              <FormTextarea
                value={formData.notes || ''}
                onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                placeholder="Nhập ghi chú cho phiếu kiểm kê..."
                rows={3}
                disabled={formData.status === 'completed'}
              />
            </SectionContent>
          </SectionBox>
        </>
      }
      actions={actions}
    />
  );
};