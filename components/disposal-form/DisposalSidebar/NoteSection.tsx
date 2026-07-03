import React from 'react';
import { SectionBox, SectionHeader, SectionContent } from '../../SectionBox';
import { FormTextarea } from '../../FormTextarea';

interface NoteSectionProps {
  note: string;
  onNoteChange: (value: string) => void;
  disabled?: boolean;
  placeholder?: string;
}

/**
 * NoteSection — Section thứ 4 của sidebar.
 *
 * Textarea cho ghi chú tự do.
 */
export const NoteSection: React.FC<NoteSectionProps> = ({
  note,
  onNoteChange,
  disabled,
  placeholder = 'Ghi chú nội bộ về phiếu xuất hủy (tuỳ chọn)...',
}) => {
  return (
    <SectionBox className="disposal-note-section">
      <SectionHeader title="Ghi chú" />
      <SectionContent>
        <FormTextarea
          value={note}
          onChange={(e) => onNoteChange(e.target.value)}
          disabled={disabled}
          placeholder={placeholder}
          rows={3}
          resize="none"
        />
      </SectionContent>
    </SectionBox>
  );
};
