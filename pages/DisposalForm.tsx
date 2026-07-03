import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { Disposal, Product } from '../types';
import { supabaseService } from '../services/supabaseService';
import { Loader2 } from 'lucide-react';
import { useDebounce } from '../hooks/useDebounce';
import { VoucherFormLayout } from '../components/VoucherFormLayout';
import { DisposalProductSearch } from '../components/disposal-form/DisposalProductSearch';
import { DisposalItemsTable } from '../components/disposal-form/DisposalItemsTable';
import { InfoSection } from '../components/disposal-form/DisposalSidebar/InfoSection';
import { ReasonSection } from '../components/disposal-form/DisposalSidebar/ReasonSection';
import { NoteSection } from '../components/disposal-form/DisposalSidebar/NoteSection';
import { ActionFooter } from '../components/disposal-form/DisposalSidebar/ActionFooter';
import { FormDisposalItem } from '../components/disposal-form/DisposalItemRow';

const DISPOSAL_REASONS = [
  'Hàng hỏng',
  'Hàng hết hạn',
  'Hàng vỡ',
  'Hàng mất',
  'Hàng lỗi',
  'Khác',
];

export const DisposalForm: React.FC = () => {
  const { id } = useParams<{ id?: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const mode = location.pathname.endsWith('/edit') ? 'edit' : id ? 'view' : 'create';

  const [loading, setLoading] = useState(!!id);
  const [disposal, setDisposal] = useState<Disposal | null>(null);
  const [items, setItems] = useState<FormDisposalItem[]>([]);
  const [reason, setReason] = useState('');
  const [note, setNote] = useState('');
  const [submitLoading, setSubmitLoading] = useState(false);

  // Search — server-side via searchProducts RPC
  const [searchTerm, setSearchTerm] = useState('');
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const debouncedSearchTerm = useDebounce(searchTerm, 300);
  const searchReqId = useRef(0);

  // Product cache for lot lookups (validate + table) — avoids full product load
  const productCacheRef = useRef<Map<string, Product>>(new Map());
  const [cacheVersion, setCacheVersion] = useState(0);
  const upsertCache = useCallback((products: Product[]) => {
    let changed = false;
    products.forEach((p) => {
      if (!productCacheRef.current.has(p.id)) {
        productCacheRef.current.set(p.id, p);
        changed = true;
      }
    });
    if (changed) setCacheVersion((v) => v + 1);
  }, []);
  const cachedProducts = useMemo(
    () => Array.from(productCacheRef.current.values()),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [cacheVersion]
  );

  // Server-side search effect
  useEffect(() => {
    const reqId = ++searchReqId.current;
    const term = debouncedSearchTerm.trim();
    if (!term) {
      setSearchResults([]);
      setIsSearching(false);
      setShowSearchResults(false);
      return;
    }
    setIsSearching(true);
    setShowSearchResults(true);
    supabaseService
      .searchProducts(term, 50)
      .then((results) => {
        if (reqId !== searchReqId.current) return;
        setSearchResults(results);
        upsertCache(results);
      })
      .catch((err) => {
        console.error('DisposalForm: searchProducts error', err);
        if (reqId === searchReqId.current) setSearchResults([]);
      })
      .finally(() => {
        if (reqId === searchReqId.current) setIsSearching(false);
      });
  }, [debouncedSearchTerm, upsertCache]);

  // Fetch data — only fetch disposal + its items' products (no full product load)
  useEffect(() => {
    const fetchData = async () => {
      try {
        if (id) {
          const disposalId = id.split('/')[0];
          const fetchedDisposal = await supabaseService.getDisposalById(disposalId);
          if (fetchedDisposal) {
            setDisposal(fetchedDisposal);
            const productIds = fetchedDisposal.items.map((it) => it.productId).filter(Boolean);
            const products = productIds.length
              ? await supabaseService.getProductsByIds(productIds)
              : [];
            upsertCache(products);
            const productMap = new Map(products.map((p) => [p.id, p]));
            setItems(
              fetchedDisposal.items.map((item) => {
                const product = productMap.get(item.productId);
                const selectedLot = product?.lots?.find((l) => l.id === item.lotId) || null;
                return {
                  ...item,
                  availableQuantity: product?.quantity || 0,
                  selectedLot,
                };
              })
            );
            setReason(fetchedDisposal.reason || '');
            setNote(fetchedDisposal.note || '');
          }
        }
      } catch (error) {
        console.error('Error fetching data:', error);
        alert('Lỗi tải dữ liệu');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id, upsertCache]);

  // Search products — controlled input; debounced useEffect performs server search
  const handleSearch = useCallback((term: string) => {
    setSearchTerm(term);
    if (!term.trim()) {
      setShowSearchResults(false);
    }
  }, []);

  // Add product
  const handleAddProduct = (product: Product) => {
    const existing = items.find((item) => item.productId === product.id);

    if (existing) {
      document.getElementById(`qty-${product.id}`)?.focus();
    } else {
      const newItem: FormDisposalItem = {
        productId: product.id,
        productCode: product.code,
        productName: product.name || '',
        categoryId: product.categoryId,
        categoryName: product.category,
        brandId: product.brandId,
        brandName: product.brand,
        quantity: 1,
        costPrice: product.cost || 0,
        totalValue: product.cost || 0,
        availableQuantity: product.quantity || 0,
        selectedLot: null,
        note: '',
      };
      setItems([...items, newItem]);
      upsertCache([product]);
    }

    setSearchTerm('');
    setShowSearchResults(false);
  };

  // Delete item
  const handleDeleteItem = (idx: number) => {
    setItems(items.filter((_, i) => i !== idx));
  };

  // Update item
  const handleUpdateItem = (idx: number, patch: Partial<FormDisposalItem>) => {
    const newItems = [...items];
    newItems[idx] = { ...newItems[idx], ...patch };
    setItems(newItems);
  };

  // Calculate stats
  const stats = useMemo(() => {
    return {
      productCount: items.length,
      totalQuantity: items.reduce((sum, item) => sum + item.quantity, 0),
      totalValue: items.reduce((sum, item) => sum + item.totalValue, 0),
    };
  }, [items]);

  // Validate
  const validateForm = (): string | null => {
    if (items.length === 0) return 'Phải thêm ít nhất 1 sản phẩm';

    const today = new Date().toISOString().slice(0, 10);

    for (const item of items) {
      if (item.quantity <= 0) return 'Số lượng hủy phải > 0';
      if (item.quantity > (item.availableQuantity || 0)) return `SL hủy vượt tồn kho`;

      if (!item.categoryId && !item.categoryName) {
        return `Sản phẩm "${item.productName}" chưa có danh mục`;
      }

      const product = productCacheRef.current.get(item.productId);
      const productLots = product?.lots || [];
      const hasLots = product?.hasBatches && productLots.length > 0;

      if (reason === 'Hàng hết hạn') {
        if (!hasLots) {
          return `Sản phẩm "${item.productName}" không quản lý lô, không thể xuất hủy vì lý do hết hạn`;
        }
        if (hasLots && !item.selectedLot) {
          return `Sản phẩm "${item.productName}" hết hạn phải chọn lô hết hạn`;
        }
        if (item.selectedLot) {
          const expiry = item.selectedLot.expiryDate?.slice(0, 10);
          if (expiry && expiry >= today) {
            return `Lô "${item.selectedLot.code}" của "${item.productName}" chưa hết hạn (HSD: ${expiry})`;
          }
          if (item.quantity !== item.selectedLot.quantity) {
            return `Lý do hết hạn phải xuất hủy toàn bộ lô "${item.selectedLot.code}" (${item.selectedLot.quantity} sản phẩm)`;
          }
        }
      }

      if (reason === 'Hàng mất') {
        if (productLots.length >= 2) {
          return `Sản phẩm "${item.productName}" có ${productLots.length} lô. Vui lòng thực hiện Kiểm kê để xác định lô bị mất, sau đó mới xuất hủy.`;
        }
        if (hasLots && !item.selectedLot) {
          return `Sản phẩm "${item.productName}" bắt buộc chọn lô khi xuất hủy vì lý do mất`;
        }
      }

      if (hasLots && !item.selectedLot) {
        return `Sản phẩm "${item.productName}" bắt buộc chọn lot`;
      }
    }

    if (reason === 'Khác' && !note.trim()) {
      return 'Vui lòng ghi chú lý do "Khác"';
    }

    return null;
  };

  // Save Draft
  const handleSaveDraft = async () => {
    const error = validateForm();
    if (error) {
      alert(error);
      return;
    }

    setSubmitLoading(true);
    try {
      const disposalData = {
        items,
        reason,
        note,
        status: 'DRAFT' as const,
      };

      if (mode === 'edit' && disposal) {
        await supabaseService.updateDisposalWithItems(disposal.id, disposalData);
      } else {
        await supabaseService.createDisposal(disposalData);
      }

      alert('Lưu tạm thành công');
      navigate('/inventory/disposals');
    } catch (error) {
      console.error('Error saving draft:', error);
      alert('Lỗi lưu tạm');
    } finally {
      setSubmitLoading(false);
    }
  };

  // Complete disposal
  const handleComplete = async () => {
    const error = validateForm();
    if (error) {
      alert(error);
      return;
    }

    if (!confirm('Hoàn thành phiếu xuất hủy này? Tồn kho sẽ được cập nhật.')) return;

    setSubmitLoading(true);
    try {
      const disposalData = {
        items,
        reason,
        note,
        status: 'COMPLETED' as const,
      };

      if (mode === 'edit' && disposal) {
        await supabaseService.updateDisposalWithItems(disposal.id, disposalData);
        await supabaseService.completeDisposal(disposal.id);
      } else {
        const created = await supabaseService.createDisposal(disposalData);
        await supabaseService.completeDisposal(created.id);
      }

      alert('Xuất hủy thành công');
      navigate('/inventory/disposals');
    } catch (error) {
      console.error('Error completing disposal:', error);
      alert('Lỗi hoàn thành xuất hủy');
    } finally {
      setSubmitLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <Loader2 className="animate-spin text-green-600" size={40} />
      </div>
    );
  }

  const isReadonly = mode === 'view' || (disposal ? disposal.status !== 'DRAFT' : false);

  return (
    <VoucherFormLayout
      title="Xuất hủy"
      onBack={() => navigate('/inventory/disposals')}
      searchValue={searchTerm}
      onSearchChange={handleSearch}
      searchSlot={
        <>
          <DisposalProductSearch
            products={searchResults}
            searchValue={searchTerm}
            open={showSearchResults}
            onRequestClose={() => setShowSearchResults(false)}
            onSelectProduct={(p) => {
              handleAddProduct(p);
            }}
          />
          {isSearching && (
            <div className="absolute left-0 right-0 top-full mt-1 z-40 px-3 py-2 bg-white border border-slate-200 rounded shadow-sm text-xs text-slate-500 flex items-center gap-2">
              <Loader2 className="w-3 h-3 animate-spin" /> Đang tìm sản phẩm…
            </div>
          )}
        </>
      }
      main={
        <DisposalItemsTable
          items={items}
          products={cachedProducts}
          reason={reason}
          onUpdateItem={handleUpdateItem}
          onRemoveItem={handleDeleteItem}
        />
      }
      sidebar={
        <>
          <InfoSection disposal={disposal} />
          <ReasonSection
            reason={reason}
            onReasonChange={setReason}
            disabled={isReadonly}
          />
          <NoteSection
            note={note}
            onNoteChange={setNote}
            disabled={isReadonly}
          />
        </>
      }
      actions={
        <ActionFooter
          isReadonly={isReadonly}
          isSubmitting={submitLoading}
          onSaveDraft={handleSaveDraft}
          onComplete={handleComplete}
        />
      }
    />
  );
};
