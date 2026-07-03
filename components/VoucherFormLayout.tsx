import React from 'react';
import { ArrowLeft, Search } from 'lucide-react';
import './VoucherFormLayout.css';

export interface VoucherFormLayoutProps {
  /** Tiêu đề phiếu hiển thị giữa header */
  title: string;
  /** Bấm nút back */
  onBack?: () => void;
  /** Placeholder ô tìm kiếm */
  searchPlaceholder?: string;
  /** Giá trị ô tìm kiếm */
  searchValue?: string;
  /** Khi gõ vào ô tìm kiếm */
  onSearchChange?: (value: string) => void;
  /** Nội dung bên phải ô tìm (ví dụ: dropdown kết quả) */
  searchSlot?: React.ReactNode;
  /** Vùng chính: bảng sản phẩm / danh sách items */
  main: React.ReactNode;
  /** Sidebar: các mục nhập liệu */
  sidebar: React.ReactNode;
  /** Nút hành động cuối sidebar (Lưu tạm / Hoàn thành) */
  actions?: React.ReactNode;
  /** Banner cảnh báo giữa header và body (tuỳ chọn) */
  banner?: React.ReactNode;
  /** Class thêm vào container */
  className?: string;
}

/**
 * VoucherFormLayout — Khung nhập phiếu dùng chung 4 loại:
 *   - Phiếu nhập hàng
 *   - Phiếu kiểm kê
 *   - Phiếu xuất hủy
 *   - Phiếu đổi hàng NCC
 *
 * Header tự vẽ: nút Back + Tiêu đề + Ô tìm kiếm
 * Layout: 2 cột 70% — 30% (sidebar 380px)
 * Tablet (<1024px): xếp chồng, sidebar xuống dưới
 */
export const VoucherFormLayout: React.FC<VoucherFormLayoutProps> = ({
  title,
  onBack,
  searchPlaceholder = 'Tìm sản phẩm...',
  searchValue = '',
  onSearchChange,
  searchSlot,
  main,
  sidebar,
  actions,
  banner,
  className = '',
}) => {
  const containerClass = ['voucher-layout', className].filter(Boolean).join(' ');

  return (
    <div className={containerClass}>
      {/* === Cột trái: Header + Main === */}
      <div className="voucher-layout__main">
        {/* Header tự vẽ */}
        <div className="voucher-header">
          {/* Nút quay lại */}
          {onBack ? (
            <button
              type="button"
              className="voucher-back-btn"
              onClick={onBack}
              aria-label="Quay lại"
            >
              <ArrowLeft size={18} />
            </button>
          ) : (
            <div className="voucher-back-placeholder" />
          )}

          {/* Tiêu đề căn giữa */}
          <h1 className="voucher-title-text">{title}</h1>

          {/* Ô tìm kiếm */}
          <div className="voucher-search-wrap">
            <Search size={16} className="voucher-search-icon" />
            <input
              type="text"
              className="voucher-search-input"
              placeholder={searchPlaceholder}
              value={searchValue}
              onChange={(e) => onSearchChange?.(e.target.value)}
            />
            {searchSlot}
          </div>
        </div>

        {/* Banner cảnh báo (tuỳ chọn) */}
        {banner && <div className="voucher-banner">{banner}</div>}

        {/* Main body */}
        <div className="voucher-body">
          {main}
        </div>
      </div>

      {/* === Cột phải: Sidebar === */}
      <aside className="voucher-layout__aside">
        {/* Nội dung sidebar (cuộn riêng) */}
        <div className="voucher-sidebar-scroll">
          <div className="voucher-sidebar-content">
            {sidebar}
          </div>
        </div>

        {/* Nút hành động dính chặt đáy */}
        {actions && (
          <div className="voucher-actions">
            {actions}
          </div>
        )}
      </aside>
    </div>
  );
};
