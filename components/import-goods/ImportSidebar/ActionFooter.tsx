import React from 'react';
import { Save, Check } from 'lucide-react';
import { SectionBox, SectionContent } from '../../SectionBox';
import { ActionButton } from '../../ActionButton';
import './ActionFooter.css';

interface ActionFooterProps {
  /** Disabled toàn bộ khi không có item nào */
  disabled: boolean;
  /** Trạng thái loading khi submit (chặn double-click) */
  isSubmitting?: boolean;
  /** Có phải đang sửa phiếu cũ (đổi label Hoàn thành -> Cập nhật) */
  isEditing?: boolean;
  onSaveDraft: () => void;
  onComplete: () => void;
}

/**
 * ActionFooter — 2 nút cuối sidebar (Phase 8).
 *
 * - Lưu tạm (secondary): lưu phiếu với status='draft', KHÔNG cập nhật tồn kho.
 * - Hoàn thành (primary, slate-900): commit phiếu, cập nhật tồn kho + công nợ.
 *
 * V2: SectionBox + ActionButton.
 */
export const ActionFooter: React.FC<ActionFooterProps> = ({
  disabled,
  isSubmitting = false,
  isEditing = false,
  onSaveDraft,
  onComplete,
}) => {
  const isDisabled = disabled || isSubmitting;

  return (
    <SectionBox className="import-action-footer">
      <SectionContent>
        <div className="import-action-footer__actions">
          <ActionButton
            variant="secondary"
            size="md"
            fullWidth
            loading={isSubmitting}
            disabled={isDisabled}
            icon={<Save className="import-action-footer__icon" />}
            onClick={onSaveDraft}
            title="Lưu tạm (chưa ghi nhận tồn kho)"
          >
            Lưu tạm
          </ActionButton>
          <ActionButton
            variant="primary"
            size="md"
            fullWidth
            loading={isSubmitting}
            disabled={isDisabled}
            icon={<Check className="import-action-footer__icon" />}
            onClick={onComplete}
            title={isEditing ? 'Cập nhật phiếu nhập' : 'Hoàn thành — ghi nhận tồn kho và công nợ'}
          >
            {isEditing ? 'Cập nhật' : 'Hoàn thành'}
          </ActionButton>
        </div>
      </SectionContent>
    </SectionBox>
  );
};
