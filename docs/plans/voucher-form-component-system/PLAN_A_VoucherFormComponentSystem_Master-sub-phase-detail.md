# PLAN A — Voucher Form Component System: Sub-phase Detail
## Chia nhỏ phase để vừa context limit 250K tokens

> **Project:** VietSales Pro v7
> **Path:** `C:\Users\SUACAUBA\Downloads\Project\vietsale-pro-v7`
> **Source plan:** `docs/plans/voucher-form-component-system/PLAN_A_VoucherFormComponentSystem_Master.md`
> **Context limit:** 250K tokens / chat
> **Created:** 2026-07-03
> **Version:** 1.0

---

## 1. Phương pháp ước tính context

### 1.1. Giả định token

| Loại nội dung | Tỷ lệ ước tính | Ghi chú |
|---------------|----------------|---------|
| Code TSX / TS | ~1 token / 3-4 ký tự | Tiếng Việt + JSX nhiều token hơn tiếng Anh thuần |
| CSS | ~1 token / 3-4 ký tự | Class names + comments |
| Prompt + plan | Trực tiếp | Toàn bộ plan phase phải đưa vào prompt |
| Lịch sử chat | Cộng dồn | Mỗi turn read/edit trả về nội dung file |
| Tool output | Cộng dồn | `npm run lint`, `grep`, `exec` trả về text |

Sử dụng tỷ lệ **bảo thủ: 1 token ≈ 3 ký tự**.

### 1.2. Ngân sách context cho code

| Hạng mục | Tokens | Bytes (3 chars/token) |
|----------|--------|----------------------|
| Context limit | 250K | 750K |
| Buffer prompt + plan | ~40K | ~120K |
| Buffer lịch sử + output | ~50K | ~150K |
| Safety margin | ~20K | ~60K |
| **Ngân sách còn lại cho code files** | **~140K** | **~420K** |

Để an toàn, ta lấy **ngưỡng cảnh báo 400K bytes** và **ngưỡng bắt buộc chia sub-phase 500K bytes** cho tổng kích thước file code cần đọc/sửa trong 1 phase.

### 1.3. Dữ liệu kích thước file tham chiếu

| File / Nhóm | Bytes | Tokens ước tính |
|-------------|-------|-----------------|
| `pages/ImportGoods.tsx` | 78,329 | ~26K |
| `pages/InventoryCount.tsx` | 60,223 | ~20K |
| `pages/SupplierExchanges.tsx` | 67,239 | ~22K |
| `pages/DisposalForm.tsx` | 13,289 | ~4.4K |
| `components/import-goods/*` (9 files) | ~52K | ~17K |
| `components/inventory-count/*` (5 files) | ~26K | ~9K |
| `components/disposal-form/*` (5 files) | ~22K | ~7K |
| `components/supplier-exchanges/*` | 0 (inline) | 0 |
| `components/VoucherFormLayout.tsx` | 5,100 | ~1.7K |
| `components/VoucherFormLayout.css` | 13,300 | ~4.4K |
| `components/SectionBox.tsx` | 3,900 | ~1.3K |
| `components/SectionBox.css` | 3,300 | ~1.1K |
| `design-system-tokens.css` | 19,800 | ~6.6K |
| **Layout baseline (chung)** | **~45K** | **~15K** |
| `pages/ImportGoods.css` | 22,400 | ~7.5K |
| `pages/InventoryCount.css` | 31,200 | ~10K |
| `pages/SupplierExchanges.css` | 31,400 | ~10K |
| `pages/Disposals.css` | 1,865 | ~0.6K |
| `components/import-goods/*.css` | ~21K | ~7K |
| `components/inventory-count/*.css` | ~34K | ~11K |
| `components/disposal-form/*.css` | ~17K | ~6K |

---

## 2. Kết quánh giá từng phase gốc

| Phase gốc | Scope | Tổng bytes code cần load | Tokens ước tính | Vượt 250K? | Quyết định |
|-----------|-------|--------------------------|-----------------|------------|------------|
| **Phase 0** | Audit toàn bộ 4 màn + component con + CSS | ~700K | ~233K | **CÓ** | Chia 4 sub-phase |
| **Phase 1** | Foundation: tạo folder, layout, header, sidebar, actions, banner, scroll | ~80K | ~27K | Không | Giữ nguyên |
| **Phase 2** | Core controls: button, input, textarea, select, label, field, toggle | ~70K | ~23K | Không | Giữ nguyên |
| **Phase 3** | Data components: search, table, pagination, empty, totals, badge | ~90K | ~30K | Không | Giữ nguyên |
| **Phase 4** | Layout sub-components: section, header, content | ~40K | ~13K | Không | Giữ nguyên |
| **Phase 5** | Overlays: dropdown, context menu, popover, click-outside | ~50K | ~17K | Không | Giữ nguyên |
| **Phase 6** | Pilot DisposalForm | ~120K | ~40K | Không | Giữ nguyên |
| **Phase 7** | Rollout ImportGoods | ~300K+ | ~100K+ | **CÓ** | Chia 3 sub-phase |
| **Phase 8** | Rollout InventoryCount | ~230K | ~77K | Gần ngưỡng | Chia 2 sub-phase |
| **Phase 9** | Rollout SupplierExchanges | ~180K | ~60K | Gần ngưỡng | Chia 2 sub-phase |
| **Phase 10** | Cleanup & Verification | ~600K+ | ~200K+ | **CÓ** | Chia 4 sub-phase |

---

## 3. Sub-phase chi tiết

### 3.1 Phase 0 — Audit & Setup (chia 4 sub-phase)

**Lý do chia:** Phase 0 yêu cầu "Inventory toàn bộ file UI/CSS liên quan 4 màn phiếu". Nếu đọc cả 4 page + component con + CSS trong 1 lượt, tổng load >700K bytes, vượt quá ngân sách an toàn.

#### Phase 0.1 — Audit ImportGoods
**Mục tiêu:** Inventory file UI/CSS của màn Nhập hàng.

**Files cần đọc:**
- `pages/ImportGoods.tsx` (78K)
- `pages/ImportGoods.css` (22K)
- `components/import-goods/ImportProductSearch.tsx` + `.css` (~11K)
- `components/import-goods/ImportItemsTable.tsx` + `.css` (~7K)
- `components/import-goods/ImportItemRow.tsx` + `.css` (~9K)
- `components/import-goods/LotExpiryPopover.tsx` + `.css` (~7K)
- `components/import-goods/ImportSidebar/*` (~21K)
- `components/VoucherFormLayout.tsx` + `.css` (~18K)
- `components/SectionBox.tsx` + `.css` (~7K)
- `design-system-tokens.css` (~20K)

**Tổng bytes:** ~200K | **Tokens:** ~67K

**Acceptance criteria:**
- [ ] Có danh sách UI patterns lặp lại trong ImportGoods.
- [ ] Có danh sách dead code riêng của ImportGoods.
- [ ] Có ghi chú các components cần thay thế bằng Voucher Form System.

**Cấm kỵ:** Không sửa code.

---

#### Phase 0.2 — Audit InventoryCount
**Mục tiêu:** Inventory file UI/CSS của màn Kiểm kê.

**Files cần đọc:**
- `pages/InventoryCount.tsx` (60K)
- `pages/InventoryCount.css` (31K)
- `components/inventory-count/CountFormLayout.tsx` (3.5K)
- `components/inventory-count/CountItemsTable.tsx` + `.css` (~20K)
- `components/inventory-count/ProductSearchDropdown.tsx` + `.css` (~5K)
- `components/inventory-count/CountSidebar/*` (~7K)
- Layout baseline (~45K)

**Tổng bytes:** ~172K | **Tokens:** ~57K

**Acceptance criteria:**
- [ ] Có danh sách UI patterns lặp lại trong InventoryCount.
- [ ] Có danh sách dead code riêng của InventoryCount (CountFormLayout.css nếu còn).
- [ ] Có ghi chú về Excel import / scanner / diff calculation (không sửa logic).

**Cấm kỵ:** Không sửa code.

---

#### Phase 0.3 — Audit SupplierExchanges
**Mục tiêu:** Inventory file UI/CSS của màn Đổi hàng NCC.

**Files cần đọc:**
- `pages/SupplierExchanges.tsx` (67K)
- `pages/SupplierExchanges.css` (31K)
- Layout baseline (~45K)
- `components/supplier-exchanges/*` (nếu có)

**Tổng bytes:** ~143K | **Tokens:** ~48K

**Acceptance criteria:**
- [ ] Có danh sách UI patterns lặp lại trong SupplierExchanges.
- [ ] Có đề xuất tách phần create form thành `components/supplier-exchanges/ExchangeForm.tsx` (nếu cần).
- [ ] Có ghi chú về exchange flow / lot selection grid (không sửa logic).

**Cấm kỵ:** Không sửa code.

---

#### Phase 0.4 — Audit DisposalForm + Tổng hợp + Backup
**Mục tiêu:** Inventory màn Xuất hủy, tổng hợp kết quả 4 màn, backup project.

**Files cần đọc:**
- `pages/DisposalForm.tsx` (13K)
- `pages/Disposals.css` (2K)
- `components/disposal-form/DisposalProductSearch.tsx` + `.css` (~11K)
- `components/disposal-form/DisposalItemsTable.tsx` + `.css` (~7K)
- `components/disposal-form/DisposalItemRow.tsx` + `.css` (~9K)
- `components/disposal-form/DisposalLotSelector.tsx` + `.css` (~13K)
- `components/disposal-form/DisposalSidebar/*` (~7K)
- Layout baseline (~45K)

**Tổng bytes:** ~107K | **Tokens:** ~36K

**Acceptance criteria:**
- [ ] Có danh sách UI patterns lặp lại trong DisposalForm.
- [ ] Có danh sách dead code tổng hợp từ cả 4 màn.
- [ ] Có quyết định Option A1 (Minimal) được xác nhận.
- [ ] Project đã được backup.

**Cấm kỵ:** Không sửa code trừ việc backup.

---

### 3.2 Phase 1 — Foundation (giữ nguyên)

**Mục tiêu:** Tạo nền tảng folder, container layout, utility nhỏ.

**Files cần đọc:**
- `components/VoucherFormLayout.tsx` + `.css` (~18K)
- `components/SectionBox.tsx` + `.css` (~7K)
- `design-system-tokens.css` (~20K)
- `docs/plans/voucher-form-component-system/PLAN_A_VoucherFormComponentSystem_Master.md` (~40K)

**Files cần tạo:**
- `components/voucher-form/index.ts`
- `components/voucher-form/VoucherFormLayout.tsx` + `.css`
- `components/voucher-form/VoucherHeader.tsx` + `.css`
- `components/voucher-form/VoucherSidebar.tsx` + `.css`
- `components/voucher-form/VoucherActions.tsx` + `.css`
- `components/voucher-form/VoucherBanner.tsx` + `.css`
- `components/voucher-form/VoucherScrollArea.tsx` + `.css`
- `utils/classNames.ts`

**Tổng bytes:** ~80K | **Tokens:** ~27K

**Kết luận:** Không cần chia sub-phase.

---

### 3.3 Phase 2 — Core Controls (giữ nguyên)

**Mục tiêu:** Tạo button, input, textarea, select, label, field, toggle.

**Files cần đọc:**
- `design-system-tokens.css` (~20K)
- Phase 1 components đã tạo (~30K)

**Files cần tạo:**
- `components/voucher-form/VoucherButton.tsx` + `.css`
- `components/voucher-form/VoucherInput.tsx` + `.css`
- `components/voucher-form/VoucherTextarea.tsx` + `.css`
- `components/voucher-form/VoucherSelect.tsx` + `.css`
- `components/voucher-form/VoucherLabel.tsx` + `.css`
- `components/voucher-form/VoucherField.tsx` + `.css`
- `components/voucher-form/VoucherToggle.tsx` + `.css`
- `components/voucher-form/__demo.tsx` (tạm, xóa sau Phase 10)

**Tổng bytes:** ~70K | **Tokens:** ~23K

**Kết luận:** Không cần chia sub-phase.

---

### 3.4 Phase 3 — Data Components (đã tinh gọn)

**Mục tiêu:** Tạo search shell, product dropdown, table, row, empty, totals.

**Files cần đọc:**
- `design-system-tokens.css` (~20K)
- Phase 1 + Phase 2 components (~60K)
- `components/import-goods/ImportProductSearch.tsx` (~11K) — tham khảo behavior keyboard navigation
- `components/disposal-form/DisposalProductSearch.tsx` (~11K) — tham khảo behavior

**Files cần tạo:**
- `components/voucher-form/VoucherSearch.tsx` + `.css` (input shell)
- `components/voucher-form/VoucherProductDropdown.tsx` + `.css` (autocomplete phức tạp)
- `components/voucher-form/VoucherAddButton.tsx` + `.css`
- `components/voucher-form/VoucherTable.tsx` + `.css`
- `components/voucher-form/VoucherTableRow.tsx` + `.css`
- `components/voucher-form/VoucherEmpty.tsx` + `.css`
- `components/voucher-form/VoucherTotals.tsx` + `.css`
- `components/voucher-form/__demo.tsx` (cập nhật)

**Files KHÔNG tạo:**
- `VoucherPagination` — form voucher không phân trang.
- `VoucherStatusBadge` — dùng `StatusBadge` hiện tại.

**Tổng bytes:** ~95K | **Tokens:** ~32K

**Kết luận:** Không cần chia sub-phase.

---

### 3.5 Phase 4 — Layout Sub-components hoàn chỉnh (giữ nguyên)

**Mục tiêu:** Hoàn thiện section, section header, section content.

**Files cần đọc:**
- `components/SectionBox.tsx` + `.css` (~7K)
- Phases 1-3 components (~80K)

**Files cần tạo:**
- `components/voucher-form/VoucherSection.tsx` + `.css`
- `components/voucher-form/VoucherSectionHeader.tsx` + `.css`
- `components/voucher-form/VoucherSectionContent.tsx` + `.css`
- `components/voucher-form/__demo.tsx` (cập nhật)

**Tổng bytes:** ~40K | **Tokens:** ~13K

**Kết luận:** Không cần chia sub-phase.

---

### 3.6 Phase 5 — Overlays (tùy chọn / delay)

**Mục tiêu:** Chỉ tạo overlays nếu thực sự cần sau khi các phase chính hoàn thành.

**Files cần đọc:**
- Phases 1-4 components (~90K)
- `components/import-goods/LotExpiryPopover.tsx` + `.css` (~7K) — nếu quyết định thay

**Files cần tạo (nếu thực hiện):**
- `hooks/useClickOutside.ts` (nếu cần)
- `components/voucher-form/VoucherPopover.tsx` + `.css`
- `components/voucher-form/__demo.tsx` (cập nhật)

**Files KHÔNG tạo:**
- `VoucherDropdown` — đã được `VoucherProductDropdown` đảm nhiệm.
- `VoucherContextMenu` — không cần thiết cho form voucher.

**Tổng bytes:** ~25K | **Tokens:** ~8K

**Kết luận:** Có thể bỏ qua hoặc delay sang phase sau. Nếu làm, không cần chia sub-phase.

---

### 3.7 Phase 6 — Pilot Refactor: DisposalForm (giữ nguyên)

**Mục tiêu:** Áp dụng system lên màn Xuất hủy — màn đơn giản nhất.

**Files cần đọc:**
- Phases 1-4 components (~100K) (Phase 5 tùy chọn)
- `pages/DisposalForm.tsx` (13K)
- `components/disposal-form/DisposalProductSearch.tsx` + `.css` (~11K)
- `components/disposal-form/DisposalItemsTable.tsx` + `.css` (~7K)
- `components/disposal-form/DisposalItemRow.tsx` + `.css` (~9K)
- `components/disposal-form/DisposalLotSelector.tsx` + `.css` (~13K)
- `components/disposal-form/DisposalSidebar/*` (~7K)
- `pages/Disposals.css` (2K)

**Files cần sửa:**
- `pages/DisposalForm.tsx`
- `pages/Disposals.css`

**Files cần xóa:**
- CSS của `DisposalProductSearch`, `DisposalItemsTable`, `DisposalItemRow` nếu không còn dùng
- **Không xóa** `DisposalFormLayout.tsx` / `.css` vì đã không còn tồn tại.

**Lưu ý quan trọng:**
- `VoucherSearch` chỉ là input shell trong header.
- `VoucherProductDropdown` mount trong `searchSlot` để thay `DisposalProductSearch`.
- Test keyboard navigation (↑ ↓ Enter Esc) sau phase.

**Tổng bytes:** ~120K | **Tokens:** ~40K

**Kết luận:** Không cần chia sub-phase.

---

### 3.8 Phase 7 — Rollout: ImportGoods (chia 3 sub-phase)

**Lý do chia:** ImportGoods là page lớn nhất (78K) với nhiều component con phức tạp (lot, popover, supplier, totals). Tổng load nếu làm 1 lần >300K bytes, cộng buffer sẽ vượt ngưỡng an toàn. `LotExpiryPopover` giữ nguyên trong phase này.

#### Phase 7.1 — ImportGoods Sidebar Refactor
**Mục tiêu:** Thay thế các sidebar sections bằng Voucher system trước.

**Files cần đọc:**
- Phases 1-4 components (~100K) (Phase 5 tùy chọn)
- `components/import-goods/ImportSidebar/SupplierSection.tsx` + `.css` (~13K)
- `components/import-goods/ImportSidebar/ReceiptInfoSection.tsx` + `.css` (~3.5K)
- `components/import-goods/ImportSidebar/TotalsSection.tsx` + `.css` (~5.7K)
- `components/import-goods/ImportSidebar/NoteSection.tsx` (~1.5K)
- `components/import-goods/ImportSidebar/ActionFooter.tsx` + `.css` (~3.1K)
- `pages/ImportGoods.tsx` (phần JSX sử dụng sidebar) (~78K)
- `pages/ImportGoods.css` (~22K)

**Files cần tạo/sửa:**
- Tạo wrapper components nếu cần
- Sửa `pages/ImportGoods.tsx` để dùng `VoucherSection`, `VoucherField`, `VoucherInput`, `VoucherSelect`, `VoucherTextarea`, `VoucherActions`, `VoucherButton`, `VoucherTotals`
- Cập nhật `pages/ImportGoods.css` xóa CSS sidebar create form

**Tổng bytes:** ~227K | **Tokens:** ~76K

**Acceptance criteria:**
- [ ] Sidebar Nhập hàng dùng toàn bộ components từ `components/voucher-form/`.
- [ ] `npm run lint` pass.
- [ ] `npm run build` pass.
- [ ] Tạo/sửa/hoàn thành phiếu nhập vẫn đúng (tính tiền, công nợ, NCC).

**Cấm kỵ:** Không thay đổi logic tính tiền, công nợ, API.

---

#### Phase 7.2 — ImportGoods Main Area Refactor
**Mục tiêu:** Thay thế search, table, row bằng Voucher system. Giữ nguyên `LotExpiryPopover`.

**Files cần đọc:**
- Phases 1-4 components (~100K)
- `components/import-goods/ImportProductSearch.tsx` + `.css` (~11K)
- `components/import-goods/ImportItemsTable.tsx` + `.css` (~7K)
- `components/import-goods/ImportItemRow.tsx` + `.css` (~9K)
- `components/import-goods/LotExpiryPopover.tsx` + `.css` (~7K)
- `pages/ImportGoods.tsx` (phần JSX main area) (~78K)
- `pages/ImportGoods.css` (~22K)
- `components/VoucherFormLayout.tsx` + `.css` (~18K)

**Files cần tạo/sửa:**
- Sửa `pages/ImportGoods.tsx` để dùng `VoucherSearch` (input shell) + `VoucherProductDropdown` (dropdown), `VoucherTable`, `VoucherTableRow`
- **Giữ nguyên `LotExpiryPopover`** — ghi chú cho phase nâng cấp sau
- Xóa CSS của `ImportProductSearch`, `ImportItemsTable`, `ImportItemRow` nếu không còn dùng

**Tổng bytes:** ~252K | **Tokens:** ~84K

**Acceptance criteria:**
- [ ] Main area Nhập hàng dùng `VoucherSearch`, `VoucherProductDropdown`, `VoucherTable`, `VoucherTableRow`.
- [ ] `LotExpiryPopover` vẫn hoạt động đúng.
- [ ] `npm run lint` pass.
- [ ] `npm run build` pass.
- [ ] Thêm/xóa sản phẩm, nhập lô/HSD hoạt động đúng.

**Cấm kỵ:** Không thay đổi logic tìm kiếm, API, lot management.

---

#### Phase 7.3 — ImportGoods Page Integration & Dead Code Cleanup
**Mục tiêu:** Tích hợp hoàn chỉnh, dọn CSS.

**Files cần đọc:**
- `pages/ImportGoods.tsx` (~78K)
- `pages/ImportGoods.css` (~22K)
- `components/voucher-form/*` đã tạo (~100K)

**Files cần sửa/xóa:**
- `pages/ImportGoods.tsx`: final pass, imports cleanup
- `pages/ImportGoods.css`: giữ CSS cho list view, xóa CSS create form
- **Không xóa** `components/import-goods/ImportFormLayout.tsx` / `.css` vì đã không còn tồn tại.

**Tổng bytes:** ~200K | **Tokens:** ~67K

**Acceptance criteria:**
- [ ] `pages/ImportGoods.tsx` dùng toàn bộ components từ `components/voucher-form/`.
- [ ] Không còn import components cũ trong ImportGoods.
- [ ] `npm run lint` pass.
- [ ] `npm run build` pass.
- [ ] Tạo/sửa/hoàn thành phiếu nhập hoạt động đúng.

**Cấm kỵ:** Không thay đổi business logic.

---

### 3.9 Phase 8 — Rollout: InventoryCount (chia 2 sub-phase)

**Lý do chia:** InventoryCount có form view + list view DataGrid phức tạp, Excel import, scanner. Tổng load ~230K bytes, gần ngưỡng. Chia để an toàn. `CountFormLayout` không xóa mà refactor.

#### Phase 8.1 — InventoryCount Form View Refactor
**Mục tiêu:** Refactor `CountFormLayout`, thay `CountItemsTable`, `ProductSearchDropdown`, `CountSidebar` bằng Voucher system.

**Files cần đọc:**
- Phases 1-4 components (~100K) (Phase 5 tùy chọn)
- `components/inventory-count/CountFormLayout.tsx` (~3.5K)
- `components/inventory-count/CountItemsTable.tsx` + `.css` (~20K)
- `components/inventory-count/ProductSearchDropdown.tsx` + `.css` (~5K)
- `components/inventory-count/CountSidebar/CountInfoSection.tsx` + `.css` (~4.5K)
- `components/inventory-count/CountSidebar/CountSummary.tsx` + `.css` (~2.3K)
- `components/inventory-count/CountSidebar/ExcelImportSection.tsx` + `.css` (~4.4K)
- `pages/InventoryCount.tsx` (phần form view) (~60K)
- `pages/InventoryCount.css` (~31K)

**Files cần sửa:**
- `components/inventory-count/CountFormLayout.tsx` (refactor bên trong, giữ file)
- `pages/InventoryCount.tsx` (form view JSX)
- `pages/InventoryCount.css` (xóa CSS form view)

**Lưu ý quan trọng:**
- `CountFormLayout.tsx` vẫn giữ lại, chỉ thay nội dung bên trong bằng `VoucherFormLayout` + `VoucherSection` + `VoucherField` + `VoucherTotals`.
- `ProductSearchDropdown` thay bằng `VoucherSearch` + `VoucherProductDropdown`.
- `CountItemsTable` có logic hiển thị chênh lệch tăng/giảm — cần giữ lại trong render row.

**Tổng bytes:** ~230K | **Tokens:** ~77K

**Acceptance criteria:**
- [ ] Form view Kiểm kê dùng `VoucherFormLayout`, `VoucherSearch`, `VoucherProductDropdown`, `VoucherTable`, `VoucherSection`, `VoucherField`, `VoucherTotals`.
- [ ] `CountFormLayout.tsx` vẫn tồn tại sau refactor.
- [ ] `npm run lint` pass.
- [ ] `npm run build` pass.
- [ ] Tạo/lưu nháp/hoàn thành phiếu kiểm kê hoạt động đúng.
- [ ] Chênh lệch hiển thị đúng.

**Cấm kỵ:** Không thay đổi logic tính chênh lệch, Excel import, scanner, API.

---

#### Phase 8.2 — InventoryCount List View & Cleanup
**Mục tiêu:** Đảm bảo list view đồng nhất, dọn CSS, xóa file cũ sau khi xác nhận không còn import.

**Files cần đọc:**
- `pages/InventoryCount.tsx` (~60K)
- `pages/InventoryCount.css` (~31K)
- `components/inventory-count/CountFormLayout.tsx` (~3.5K)
- `components/voucher-form/*` (~100K)

**Files cần sửa/xóa:**
- `pages/InventoryCount.tsx`: final pass, cleanup imports
- `pages/InventoryCount.css`: giữ CSS list view, xóa CSS form view
- Xóa `components/inventory-count/CountFormLayout.css` nếu còn
- Xóa CSS của `CountItemsTable`, `ProductSearchDropdown` nếu không còn dùng
- **Không xóa** `components/inventory-count/CountFormLayout.tsx` vì vẫn đang được import.

**Tổng bytes:** ~195K | **Tokens:** ~65K

**Acceptance criteria:**
- [ ] List view DataGrid vẫn hoạt động đúng.
- [ ] Không còn import components cũ trong InventoryCount.
- [ ] `CountFormLayout.tsx` vẫn tồn tại hoặc đã được refactor an toàn.
- [ ] `npm run lint` pass.
- [ ] `npm run build` pass.

**Cấm kỵ:** Không thay đổi DataGrid toàn cục.

---

### 3.10 Phase 9 — Rollout: SupplierExchanges (chia 2 sub-phase)

**Lý do chia:** SupplierExchanges page lớn (67K) và inline logic phức tạp (exchange flow, lot selection, item cards). Chia để giảm cognitive load và context. Không ép table template.

#### Phase 9.1 — SupplierExchanges Create Form Refactor
**Mục tiêu:** Tách/refactor phần create form, thay UI bằng Voucher system. Giữ cấu trúc wizard.

**Files cần đọc:**
- Phases 1-4 components (~100K) (Phase 5 tùy chọn)
- `pages/SupplierExchanges.tsx` (phần create form) (~67K)
- `pages/SupplierExchanges.css` (~31K)

**Files cần tạo/sửa:**
- Tạo `components/supplier-exchanges/ExchangeForm.tsx` (tùy chọn)
- Sửa `pages/SupplierExchanges.tsx` để dùng `VoucherFormLayout`, `VoucherSearch`, `VoucherProductDropdown`, `VoucherSection`, `VoucherField`, `VoucherButton`, `VoucherBanner`, `VoucherEmpty`
- Cập nhật `pages/SupplierExchanges.css` xóa CSS create form

**Lưu ý quan trọng:**
- Không dùng `VoucherTable` / `VoucherTableRow` — màn này là wizard, không phải table.
- Giữ nguyên cấu trúc: lot selection grid, receipt selection list, exchange item cards.
- Chỉ thay input/button/section styling bằng Voucher components.

**Tổng bytes:** ~198K | **Tokens:** ~66K

**Acceptance criteria:**
- [ ] Phần create form dùng components từ `components/voucher-form/` (không bao gồm table).
- [ ] Cấu trúc wizard (lot grid, receipt list, item cards) vẫn hoạt động đúng.
- [ ] `npm run lint` pass.
- [ ] `npm run build` pass.
- [ ] Chọn NCC, phiếu nhập gốc, lô, hoàn thành đúng.

**Cấm kỵ:** Không thay đổi logic đổi hàng NCC, API. Không ép table template.

---

#### Phase 9.2 — SupplierExchanges List View & Cleanup
**Mục tiêu:** Đảm bảo list view đồng nhất, cleanup CSS và imports.

**Files cần đọc:**
- `pages/SupplierExchanges.tsx` (~67K)
- `pages/SupplierExchanges.css` (~31K)
- `components/voucher-form/*` (~100K)

**Files cần sửa:**
- `pages/SupplierExchanges.tsx`: final pass, cleanup imports
- `pages/SupplierExchanges.css`: giữ CSS list view, xóa CSS create form

**Tổng bytes:** ~198K | **Tokens:** ~66K

**Acceptance criteria:**
- [ ] List view phiếu đổi trả vẫn hoạt động đúng.
- [ ] Không còn import components cũ trong SupplierExchanges.
- [ ] Wizard create form vẫn hoạt động đúng.
- [ ] `npm run lint` pass.
- [ ] `npm run build` pass.

**Cấm kỵ:** Không thay đổi DataGrid toàn cục.

---

### 3.11 Phase 10 — Cleanup & Verification (chia 4 sub-phase)

**Lý do chia:** Phase 10 cần grep toàn project + đọc nhiều file cũ/mới để xác nhận dead code + manual test 4 flow. Context quá lớn.

#### Phase 10.1 — Dead Code Cleanup: import-goods & disposal-form
**Mục tiêu:** Xóa CSS/components cũ không còn dùng trong Nhập hàng và Xuất hủy.

**Files cần đọc:**
- `pages/ImportGoods.tsx`, `pages/ImportGoods.css`
- `pages/DisposalForm.tsx`, `pages/Disposals.css`
- `components/import-goods/*`
- `components/disposal-form/*`
- `components/voucher-form/*`

**Tổng bytes:** ~280K | **Tokens:** ~93K

**Acceptance criteria:**
- [ ] Grep không còn import `ImportProductSearch|ImportItemsTable|ImportItemRow|DisposalProductSearch|DisposalItemsTable|DisposalItemRow`.
- [ ] Xóa file CSS/components cũ nếu không còn import.
- [ ] `ImportFormLayout` / `DisposalFormLayout` không còn tồn tại hoặc đã được xác nhận không còn import.
- [ ] `npm run lint` pass.
- [ ] `npm run build` pass.

---

#### Phase 10.2 — Dead Code Cleanup: inventory-count & supplier-exchanges
**Mục tiêu:** Xóa CSS/components cũ không còn dùng trong Kiểm kê và Đổi hàng NCC.

**Files cần đọc:**
- `pages/InventoryCount.tsx`, `pages/InventoryCount.css`
- `pages/SupplierExchanges.tsx`, `pages/SupplierExchanges.css`
- `components/inventory-count/*`
- `components/supplier-exchanges/*` (nếu có)
- `components/voucher-form/*`

**Tổng bytes:** ~300K | **Tokens:** ~100K

**Acceptance criteria:**
- [ ] Grep không còn import `ProductSearchDropdown|CountItemsTable`.
- [ ] `CountFormLayout` vẫn được import (vì vẫn dùng) hoặc đã refactor hoàn toàn vào page.
- [ ] Xóa file CSS/components cũ nếu không còn import.
- [ ] Xóa demo page `components/voucher-form/__demo.tsx`.
- [ ] `npm run lint` pass.
- [ ] `npm run build` pass.

---

#### Phase 10.3 — Build Verification & Type Fixes
**Mục tiêu:** Chạy `npm run lint` + `npm run build`, fix lỗi nếu có.

**Files cần đọc:**
- Output của `npm run lint` + `npm run build`
- Các file báo lỗi (thường <10 file)

**Tổng bytes:** phụ thuộc lỗi, nhưng thấp (~50K-100K)

**Acceptance criteria:**
- [ ] `npm run lint` pass.
- [ ] `npm run build` pass.
- [ ] Không còn lỗi TypeScript liên quan Voucher Form System.
- [ ] Không còn file/components đã đánh dấu dead nhưng vẫn còn import.

---

#### Phase 10.4 — Manual Test & Responsive
**Mục tiêu:** Manual test 4 flow nghiệp vụ + responsive desktop/tablet/mobile + keyboard navigation.

**Files cần tham khảo:**
- `pages/ImportGoods.tsx`
- `pages/InventoryCount.tsx`
- `pages/DisposalForm.tsx`
- `pages/SupplierExchanges.tsx`
- `components/voucher-form/*`

**Tổng bytes:** ~240K | **Tokens:** ~80K

**Acceptance criteria:**
- [ ] Tạo phiếu nhập → hoàn thành.
- [ ] Tạo phiếu kiểm kê → lưu nháp → hoàn thành.
- [ ] Tạo phiếu xuất hủy → hoàn thành.
- [ ] Tạo phiếu đổi hàng NCC → hoàn thành.
- [ ] Keyboard navigation trong search dropdown (Nhập hàng / Xuất hủy / Kiểm kê) vẫn hoạt động: ↑ ↓ Enter Esc.
- [ ] Responsive desktop (>1024px) OK.
- [ ] Responsive tablet (768–1023px) OK.
- [ ] Responsive mobile (<768px) OK.

**Cấm kỵ:** Không sửa code ngoài fix lỗi UI nhỏ.

---

## 4. Bảng tổng hợp plan mới

| Phase gốc | Sub-phase mới | Tên | Bytes ước tính | Tokens ước tính | Vượt 250K? |
|-----------|-----------------|-----|----------------|-----------------|------------|
| 0 | 0.1 | Audit ImportGoods | ~200K | ~67K | Không |
| 0 | 0.2 | Audit InventoryCount | ~172K | ~57K | Không |
| 0 | 0.3 | Audit SupplierExchanges | ~143K | ~48K | Không |
| 0 | 0.4 | Audit DisposalForm + Tổng hợp + Backup | ~107K | ~36K | Không |
| 1 | 1.0 | Foundation | ~80K | ~27K | Không |
| 2 | 2.0 | Core Controls | ~70K | ~23K | Không |
| 3 | 3.0 | Data Components | ~95K | ~32K | Không |
| 4 | 4.0 | Layout Sub-components | ~40K | ~13K | Không |
| 5 | 5.0 | Overlays (tùy chọn) | ~25K | ~8K | Không |
| 6 | 6.0 | Pilot DisposalForm | ~120K | ~40K | Không |
| 7 | 7.1 | ImportGoods Sidebar Refactor | ~227K | ~76K | Không |
| 7 | 7.2 | ImportGoods Main Area Refactor | ~252K | ~84K | Không |
| 7 | 7.3 | ImportGoods Page Integration | ~200K | ~67K | Không |
| 8 | 8.1 | InventoryCount Form View Refactor | ~230K | ~77K | Không |
| 8 | 8.2 | InventoryCount List View & Cleanup | ~195K | ~65K | Không |
| 9 | 9.1 | SupplierExchanges Create Form Refactor | ~198K | ~66K | Không |
| 9 | 9.2 | SupplierExchanges List View & Cleanup | ~198K | ~66K | Không |
| 10 | 10.1 | Dead Code Cleanup: import-goods & disposal-form | ~280K | ~93K | Không |
| 10 | 10.2 | Dead Code Cleanup: inventory-count & supplier-exchanges | ~300K | ~100K | Không |
| 10 | 10.3 | Build Verification & Type Fixes | ~50K-100K | ~17K-33K | Không |
| 10 | 10.4 | Manual Test & Responsive | ~240K | ~80K | Không |

---

## 5. Lưu ý quan trọng khi chạy từng sub-phase

### 5.1. Mỗi sub-phase phải là một đoạn chat riêng biệt

Không gộp nhiều sub-phase vào 1 đoạn chat. Ngay cả khi tổng bytes 2 sub-phase <250K, lịch sử chat sẽ cộng dồn và nhanh chóng vượt limit.

### 5.2. Đọc file theo nhu cầu, không đọc toàn bộ project

Trong mỗi sub-phase, chỉ đưa vào prompt các file thuộc scope đó. Ví dụ Phase 7.1 không cần đọc `ImportProductSearch.tsx`.

### 5.3. Chạy lint/build sau mỗi sub-phase

Dù plan gốc yêu cầu sau mỗi phase lớn, với sub-phase vẫn nên chạy `npm run lint` và `npm run build` nếu đã sửa code. Riêng Phase 0.x chỉ đọc, không cần chạy.

### 5.4. Backup trước mỗi phase lớn đã chia

Nên backup trước Phase 7.1, 8.1, 9.1, 10.1 vì đây là các điểm bắt đầu refactor page lớn.

### 5.5. Handoff giữa các sub-phase

Sau mỗi sub-phase, ghi lại:
- Những file đã sửa
- Những component cũ chưa xóa (để sub-phase sau xóa)
- Lỗi/lưu ý phát hiện ngoài scope

### 5.6. Không xóa file đang được import

Đặc biệt `components/inventory-count/CountFormLayout.tsx` vẫn đang được import trong `pages/InventoryCount.tsx`. Chỉ xóa sau khi đã chạy `grep` xác nhận không còn import.

### 5.7. Search dropdown phải giữ keyboard navigation

Khi thay `ImportProductSearch`, `DisposalProductSearch`, `ProductSearchDropdown` bằng `VoucherProductDropdown`, đảm bảo test:
- Arrow Up / Down di chuyển highlight
- Enter chọn
- Esc đóng
- Click outside đóng
- Scroll into view khi di chuyển highlight

### 5.8. SupplierExchanges không dùng table template

Màn này là wizard: lot selection grid → receipt list → exchange item cards. Không dùng `VoucherTable` / `VoucherTableRow`. Chỉ đồng nhất input/button/section styling.

### 5.9. LotExpiryPopover giữ nguyên trong phase này

`LotExpiryPopover` xử lý logic nhập lô/HSD phức tạp. Không thay bằng `VoucherPopover` trong phase này. Ghi chú cho phase nâng cấp sau.

---

## 6. Kế hoạch thực hiện đề xuất

| Thứ tự | Sub-phase | Lý do ưu tiên |
|--------|-----------|---------------|
| 1 | 0.1 - 0.4 | Audit trước để hiểu rõ scope |
| 2 | 1.0 | Tạo foundation |
| 3 | 2.0 | Tạo core controls |
| 4 | 3.0 | Tạo data components |
| 5 | 4.0 | Tạo layout sub-components |
| 6 | 5.0 | Tạo overlays (tùy chọn / delay) |
| 7 | 6.0 | Pilot trên màn đơn giản nhất |
| 8 | 7.1 - 7.3 | Màn phức tạp nhất, chia 3 sub |
| 9 | 8.1 - 8.2 | Màn kiểm kê, chia 2 sub |
| 10 | 9.1 - 9.2 | Màn đổi hàng NCC, chia 2 sub |
| 11 | 10.1 - 10.4 | Cleanup & verification |

---

## 7. Giải thích các số liệu ước tính

- **Bytes** được đo từ filesystem thực tế bằng PowerShell `Get-ChildItem`.
- **Tokens** được ước tính bằng `bytes / 3` (bảo thủ cho tiếng Việt + JSX).
- **Ngưỡng an toàn** là 400K bytes cho tổng file code trong 1 sub-phase, giữ lại buffer cho prompt, lịch sử, tool output.
- Các sub-phase có bytes >300K đã được đánh dấu "gần ngưỡng" và phải đọc cẩn thận, tránh đọc thêm file không cần thiết.

---

## 8. Các điều chỉnh cần thiết trước khi thực hiện plan

Trước khi bắt đầu Phase 1, cần thực hiện các bước sau:

1. **Xác nhận dead code thực tế**
   - `ImportFormLayout.tsx` / `.css`: kiểm tra xem còn tồn tại không.
   - `DisposalFormLayout.tsx` / `.css`: kiểm tra xem còn tồn tại không.
   - `CountFormLayout.tsx`: xác nhận vẫn đang được import trong `pages/InventoryCount.tsx`.
   - `CountFormLayout.css`: kiểm tra xem tồn tại không.

2. **Định nghĩa props API trước khi code**
   - Ghi chú trong `components/voucher-form/README.md` hoặc `index.ts`:
     - `VoucherFormLayoutProps` giữ nguyên.
     - `VoucherButtonProps` variants.
     - `VoucherFieldProps` generic.
     - `VoucherTableProps` generic.
     - `VoucherProductDropdownProps` tương thích với các search dropdown hiện tại.

3. **Xác định rõ components cần tạo / không cần tạo**
   - Tạo: layout, controls, section, button, table, row, totals, search shell, product dropdown.
   - Không tạo: pagination, status badge, dropdown, context menu, popover (trừ khi delay).

4. **Backup project**
   - Vì không có git, backup toàn bộ folder trước Phase 1.

5. **Chuẩn bị test plan**
   - 4 flow nghiệp vụ.
   - Keyboard navigation trong search dropdown.
   - Responsive desktop/tablet/mobile.

---

*File này được tạo tự động để giúp chia nhỏ PLAN_A_VoucherFormComponentSystem_Master.md thành các sub-phase vừa với context limit 250K tokens.*
