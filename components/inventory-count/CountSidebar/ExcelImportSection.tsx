import React from 'react';
import { Download, Upload, FileSpreadsheet } from 'lucide-react';
import './ExcelImportSection.css';

interface ExcelImportSectionProps {
  onDownloadSample: () => void;
  onImport: (e: React.ChangeEvent<HTMLInputElement>) => void;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  disabled?: boolean;
}

/**
 * ExcelImportSection — Import danh sách sản phẩm kiểm kê từ Excel.
 * Gồm 2 nút: Tải mẫu + Nhập file.
 * Style matching các button trong sidebar của phiếu nhập hàng.
 */
export const ExcelImportSection: React.FC<ExcelImportSectionProps> = ({
  onDownloadSample,
  onImport,
  fileInputRef,
  disabled = false,
}) => {
  return (
    <div className="ig-section excel-import-section">
      <span className="excel-import-section__title">
        <FileSpreadsheet className="excel-import-section__title-icon" /> Nhập từ Excel
      </span>
      <div className="excel-import-section__grid">
        <button
          type="button"
          onClick={onDownloadSample}
          disabled={disabled}
          className="excel-import-section__btn excel-import-section__btn--template"
        >
          <Download className="excel-import-section__btn-icon" /> Tải mẫu
        </button>
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={disabled}
          className="excel-import-section__btn excel-import-section__btn--import"
        >
          <Upload className="excel-import-section__btn-icon" /> Nhập file
        </button>
      </div>
      <input
        type="file"
        ref={fileInputRef}
        onChange={onImport}
        hidden
        accept=".xlsx, .xls"
      />
    </div>
  );
};