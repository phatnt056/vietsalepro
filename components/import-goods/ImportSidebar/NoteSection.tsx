import React from 'react';
import { SectionBox, SectionHeader, SectionContent } from '../../SectionBox';
import { FormTextarea } from '../../FormTextarea';

interface NoteSectionProps {
  note: string;
  onNoteChange: (value: string) => void;
  placeholder?: string;
}

/**
 * NoteSection — Ghi chú nội bộ về phiếu nhập.
 * Textarea 3 dòng, không resize, viền slate-200.
 *
 * V2: SectionBox + FormTextarea.
 */
export const NoteSection: React.FC<NoteSectionProps> = ({
  note,
  onNoteChange,
  placeholder = 'Ghi chú nội bộ về phiếu nhập (tuỳ chọn)...',
}) => {
  return (
    <SectionBox className="import-note-section">
      <SectionHeader title="Ghi chú" />
      <SectionContent>
        <FormTextarea
          value={note}
          onChange={(e) => onNoteChange(e.target.value)}
          placeholder={placeholder}
          rows={3}
          resize="none"
        />
      </SectionContent>
    </SectionBox>
  );
};
