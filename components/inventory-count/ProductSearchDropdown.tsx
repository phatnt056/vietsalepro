import React, { useRef } from 'react';
import { Search, Plus, X } from 'lucide-react';
import type { Product } from '../../types';
import './ProductSearchDropdown.css';

interface ProductSearchDropdownProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  results: Product[];
  onSelectProduct: (product: Product) => void;
  disabled?: boolean;
}

/**
 * ProductSearchDropdown — Ô tìm kiếm sản phẩm kèm dropdown kết quả.
 * Styles được quản lý tập trung trong ProductSearchDropdown.css theo BEM + design tokens.
 */
export const ProductSearchDropdown: React.FC<ProductSearchDropdownProps> = ({
  searchTerm,
  onSearchChange,
  results,
  onSelectProduct,
  disabled = false,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="product-search-dropdown">
      {/* Search box */}
      <label
        className={`product-search-dropdown__label${
          disabled ? ' product-search-dropdown__label--disabled' : ''
        }`}
        onClick={() => inputRef.current?.focus()}
      >
        {/* Icon kính lúp — flex item, không absolute, không bị đè */}
        <Search
          className="product-search-dropdown__icon"
          aria-hidden="true"
        />

        {/* Input chiếm phần còn lại */}
        <input
          ref={inputRef}
          type="text"
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Tìm tên hoặc mã sản phẩm..."
          autoComplete="off"
          spellCheck={false}
          disabled={disabled}
          className="product-search-dropdown__input"
        />

        {/* Nút xóa khi có text */}
        {searchTerm && !disabled && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            className="product-search-dropdown__clear"
            tabIndex={-1}
          >
            <X />
          </button>
        )}
      </label>

      {/* Dropdown kết quả */}
      {searchTerm && results.length > 0 && (
        <div className="product-search-dropdown__results">
          {results.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => onSelectProduct(p)}
              className="product-search-dropdown__result"
            >
              {/* Icon sản phẩm */}
              <div className="product-search-dropdown__result-icon">
                <Search />
              </div>

              <div className="product-search-dropdown__result-info">
                <p className="product-search-dropdown__result-name">
                  {p.name}
                </p>
                <p className="product-search-dropdown__result-meta">
                  Mã: <span className="product-search-dropdown__result-code">{p.code || '---'}</span>
                  {' · '}
                  Tồn kho: <span className="product-search-dropdown__result-qty">{p.quantity}</span>
                </p>
              </div>

              <Plus className="product-search-dropdown__result-add" />
            </button>
          ))}
        </div>
      )}

      {/* Không tìm thấy */}
      {searchTerm && results.length === 0 && (
        <div className="product-search-dropdown__empty">
          <div className="product-search-dropdown__empty-inner">
            <Search className="product-search-dropdown__empty-icon" />
            <p className="product-search-dropdown__empty-text">Không tìm thấy sản phẩm</p>
            <p className="product-search-dropdown__empty-term">"{searchTerm}"</p>
          </div>
        </div>
      )}
    </div>
  );
};
