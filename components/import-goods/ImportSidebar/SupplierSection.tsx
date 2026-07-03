import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Search, Plus, Phone, Trash2 } from 'lucide-react';
import { Supplier } from '../../../types';
import { SectionBox, SectionHeader, SectionContent } from '../../SectionBox';
import { TextInput } from '../../TextInput';
import { ActionButton } from '../../ActionButton';
import { EmptyState } from '../../EmptyState';
import './SupplierSection.css';

interface SupplierSectionProps {
  suppliers: Supplier[];
  selectedSupplierId: string;
  onSelectSupplier: (id: string) => void;
  onOpenCreateSupplier: () => void;
  /** Xóa NCC đã chọn để nhập thông tin NCC khác. */
  onClearSupplier: () => void;
}

/**
 * SupplierSection — Section đầu tiên của sidebar bên phải.
 *
 * UX:
 * - Combobox tìm NCC: input search + dropdown filter.
 * - Hiển thị card mini NCC đã chọn (Tên + SĐT) với nút "Thay đổi" để mở lại dropdown.
 * - Dòng "Công nợ hiện tại" với màu động: slate khi 0, đỏ đậm khi > 0.
 * - Nút "+" mở modal tạo NCC mới (xử lý ở parent).
 *
 * V2: SectionBox + TextInput + ActionButton + EmptyState.
 */
export const SupplierSection: React.FC<SupplierSectionProps> = ({
  suppliers,
  selectedSupplierId,
  onSelectSupplier,
  onOpenCreateSupplier,
  onClearSupplier,
}) => {
  const selected = suppliers.find((s) => s.id === selectedSupplierId);
  const [isPicking, setIsPicking] = useState(!selected);
  const [query, setQuery] = useState('');
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Đồng bộ: nếu parent xóa NCC (selectedSupplierId rỗng) thì luôn hiện ô tìm kiếm.
  useEffect(() => {
    if (!selected) setIsPicking(true);
  }, [selected]);

  // Đóng dropdown khi click ngoài
  useEffect(() => {
    if (!isPicking) return;
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        // Chỉ đóng nếu đã chọn rồi (tránh kẹt khi chưa có NCC)
        if (selected) setIsPicking(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [isPicking, selected]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    // Không show sẵn danh sách NCC — chỉ hiện kết quả khi user đã gõ tìm kiếm.
    if (!q) return [];
    return suppliers
      .filter(
        (s) =>
          (s.name || '').toLowerCase().includes(q) ||
          (s.phone || '').toLowerCase().includes(q) ||
          ((s as any).code || '').toLowerCase().includes(q)
      )
      .slice(0, 8);
  }, [suppliers, query]);

  const debt = selected?.debt || 0;

  // Xóa NCC đã chọn: reset selection ở parent + mở lại ô tìm kiếm để nhập NCC khác.
  const handleClear = () => {
    onClearSupplier();
    setQuery('');
    setIsPicking(true);
  };

  const v2HeaderAction = selected && !isPicking && (
    <div className="import-supplier-header-actions">
      <ActionButton
        variant="ghost"
        size="sm"
        onClick={() => { setIsPicking(true); setQuery(''); }}
        title="Thay đổi nhà cung cấp"
      >
        Thay đổi
      </ActionButton>
      <ActionButton
        variant="ghost"
        size="sm"
        onClick={handleClear}
        title="Xóa nhà cung cấp đã chọn"
      >
        Xóa
      </ActionButton>
    </div>
  );

  const v2Content = selected && !isPicking ? (
    <div className="import-supplier-card">
      <div className="import-supplier-card-info">
        <p className="import-supplier-card-name">{selected.name}</p>
        {selected.phone && (
          <p className="import-supplier-card-phone">
            <Phone className="import-supplier-card-icon" /> {selected.phone}
          </p>
        )}
      </div>
      <div className="import-supplier-card-actions">
        <ActionButton
          variant="danger"
          size="sm"
          icon={<Trash2 className="import-supplier-card-action-icon" />}
          onClick={handleClear}
          title="Xóa nhà cung cấp đã chọn"
          aria-label="Xóa nhà cung cấp đã chọn"
        />
        <ActionButton
          variant="ghost"
          size="sm"
          icon={<Plus className="import-supplier-card-action-icon" />}
          onClick={onOpenCreateSupplier}
          title="Thêm NCC mới"
          aria-label="Thêm nhà cung cấp mới"
        />
      </div>
    </div>
  ) : (
    <div className="import-supplier-picker">
      <div className="import-supplier-search-row">
        <div className="import-supplier-search-input">
          <TextInput
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm nhà cung cấp..."
            autoFocus
            prefixIcon={<Search className="import-supplier-search-icon" />}
            size="md"
          />
        </div>
        <ActionButton
          variant="ghost"
          size="sm"
          icon={<Plus className="import-supplier-search-action-icon" />}
          onClick={onOpenCreateSupplier}
          title="Thêm NCC mới"
          aria-label="Thêm nhà cung cấp mới"
        />
      </div>

      {/* Dropdown kết quả — chỉ hiện khi user đã gõ tìm kiếm */}
      {query.trim() && (
        <div className="import-supplier-dropdown">
          {filtered.length === 0 ? (
            <EmptyState
              icon={<Search className="import-supplier-empty-icon" />}
              title="Không tìm thấy nhà cung cấp"
              description="Thử tìm kiếm bằng tên, số điện thoại hoặc mã NCC khác."
              compact
            />
          ) : (
            <ul className="import-supplier-list">
              {filtered.map((s) => {
                const active = s.id === selectedSupplierId;
                return (
                  <li key={s.id}>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectSupplier(s.id);
                        setIsPicking(false);
                      }}
                      className={`import-supplier-list-item ${active ? 'import-supplier-list-item--active' : ''}`}
                    >
                      <div className="import-supplier-list-item-info">
                        <p className="import-supplier-list-item-name">{s.name}</p>
                        {s.phone && <p className="import-supplier-list-item-phone">{s.phone}</p>}
                      </div>
                      {s.debt > 0 && (
                        <span className="import-supplier-list-item-debt">
                          {s.debt.toLocaleString('vi-VN')} ₫
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );

  return (
    <div ref={containerRef}>
      <SectionBox className="import-supplier-section">
        <SectionHeader title="Nhà cung cấp" action={v2HeaderAction} />
        <SectionContent>
          {v2Content}
          {selected && (
            <div className="import-supplier-debt">
              <span className="import-supplier-debt-label">Công nợ hiện tại</span>
              <span className={`import-supplier-debt-value ${debt > 0 ? 'import-supplier-debt-value--positive' : ''}`}>
                {debt.toLocaleString('vi-VN')} ₫
              </span>
            </div>
          )}
        </SectionContent>
      </SectionBox>
    </div>
  );
};
