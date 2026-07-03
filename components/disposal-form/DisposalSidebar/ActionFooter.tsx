import React from 'react';
import { Save, Check } from 'lucide-react';
import { SectionBox, SectionContent } from '../../SectionBox';
import { ActionButton } from '../../ActionButton';
import './ActionFooter.css';

interface ActionFooterProps {
  isReadonly: boolean;
  isSubmitting: boolean;
  onSaveDraft: () => void;
  onComplete: () => void;
}

/**
 * ActionFooter — Section thứ 5 (cuối cùng) của sidebar.
 *
 * Nút hành động:
 *   - Lưu tạm (secondary): lưu phiếu với status='draft'
 *   - Hoàn thành (primary): commit phiếu, cập nhật tồn kho
 *   - Hoặc display "Phiếu này đã khóa" nếu readonly
 */
export const ActionFooter: React.FC<ActionFooterProps> = ({
  isReadonly,
  isSubmitting,
  onSaveDraft,
  onComplete,
}) => {
  if (isReadonly) {
    return (
      <SectionBox className="disposal-action-footer">
        <SectionContent>
          <div className="flex items-center gap-2 text-green-600">
            <Check size={20} />
            <span className="text-sm">Phiếu này đã khóa</span>
          </div>
        </SectionContent>
      </SectionBox>
    );
  }

  return (
    <SectionBox className="disposal-action-footer">
      <SectionContent>
        <div className="disposal-action-footer__actions">
          <ActionButton
            variant="secondary"
            size="md"
            fullWidth
            loading={isSubmitting}
            disabled={isSubmitting}
            icon={<Save className="disposal-action-icon" />}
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
            disabled={isSubmitting}
            icon={<Check className="disposal-action-icon" />}
            onClick={onComplete}
            title="Hoàn thành — ghi nhận tồn kho"
          >
            Hoàn thành
          </ActionButton>
        </div>
      </SectionContent>
    </SectionBox>
  );
};
