# MC-Lab04 — CampusChef

Ứng dụng tra cứu và gửi công thức nấu ăn **CampusChef** cho sinh viên ở ký túc xá (React Native + Expo SDK 58 + Expo Router + TypeScript Strict Mode), sử dụng dữ liệu REST API công khai từ [DummyJSON Recipes](https://dummyjson.com/recipes).

## Tính năng chính

- **Danh sách công thức (`/`)**:
  - Lưới 2 cột (`FlatList` với `numColumns={2}`): ảnh, tên, ẩm thực, độ khó (tiếng Việt), tổng thời gian, kcal/phần, điểm đánh giá, nhãn **Nhanh** (≤ 30 phút).
  - Phân trang & cuộn vô hạn (`limit=10`, `skip = items.length`), cờ chặn `useRef` tránh tải trùng trang.
  - Skeleton khi tải lần đầu, Error state có nút **Thử lại**, kéo để làm mới (`refreshing` / `onRefresh`).
  - Tìm kiếm theo tên trên server (chỉ gọi API khi ≥ 2 ký tự, debounce `400 ms`, hủy request cũ bằng `AbortController`).
  - Lọc theo bữa ăn (Tất cả, Bữa sáng, Bữa trưa, Bữa tối, Ăn vặt, Tráng miệng, Khai vị, Đồ uống) và sắp xếp (Mặc định, Tên A→Z, Ít calo, Điểm cao).
  - Tìm kiếm và lọc bữa ăn không kết hợp; lựa chọn sắp xếp luôn được giữ nguyên.
  - Trạng thái rỗng có nút **Xóa bộ lọc**, dòng tổng kết `"Hiển thị x/y công thức"`.
- **Chi tiết công thức (`/recipe/[id]`)**:
  - Hiển thị ảnh, tổng thời gian, khẩu phần, độ khó, calo, tags, danh sách nguyên liệu và các bước làm đánh số.
  - Tham số `id` không hợp lệ sẽ tự động `<Redirect href="/" />`.
- **Thêm công thức (`/new`)**:
  - Form nhập tên, phút chuẩn bị (0–240), phút nấu (1–480), khẩu phần (1–12 qua `QuantityStepper`), độ khó (qua `ChipGroup`), nguyên liệu (≥ 2 dòng) và các bước (≥ 1 dòng).
  - Kiểm tra dữ liệu trước khi gửi, báo lỗi dưới từng ô; gửi `POST /recipes/add` (**không** tự thử lại).
  - Khóa nút khi đang gửi, chặn bấm trùng bằng `useRef`; hiển thị `id` và mã `201 Created` khi thành công (DummyJSON chỉ giả lập nên món mới không xuất hiện trong danh sách).

## Kiến trúc thư mục

```text
src/
├── app/                          # Khai báo route & Stack header
│   ├── _layout.tsx
│   ├── index.tsx
│   ├── new.tsx
│   └── recipe/[id].tsx
├── components/                   # Component tái sử dụng có typed props
│   ├── AppButton.tsx
│   ├── ChipGroup.tsx             # Generic <T extends string>
│   ├── EmptyState.tsx
│   ├── QuantityStepper.tsx
│   └── SearchBar.tsx
├── constants/
│   ├── options.ts                # MEAL_TYPES, SORT_OPTIONS, SORT_PARAMS, DIFFICULTY_LABEL
│   └── theme.ts
├── hooks/
│   └── useDebounce.ts
├── lib/                          # Tầng HTTP, xử lý lỗi và retry
│   ├── errors.ts
│   ├── http.ts                   # Nơi duy nhất gọi fetch, kiểm tra res.ok, ném ApiError
│   └── retry.ts                  # Exponential backoff 500–1000–2000 ms (chỉ GET, lỗi mạng / 5xx)
├── types/
│   └── recipe.ts                 # Types + type guards (isRecipeSummary, isRecipe, isCreatedRecipe)
├── utils/
│   └── formatTime.ts             # Định dạng thời gian & kiểm tra món Nhanh
└── features/recipes/
    ├── components/               # RecipeCard, RecipeSkeleton, ListFooter
    ├── hooks/                    # useRecipes, useRecipe, useCreateRecipe
    ├── services/                 # recipeService (list, get, create; pathFor có never check)
    ├── utils/                    # validateRecipe (hàm thuần kiểm tra form)
    ├── NewRecipeScreen.tsx
    ├── RecipeDetailScreen.tsx
    └── RecipeListScreen.tsx
```

## Endpoint API sử dụng

Base URL: `process.env.EXPO_PUBLIC_API_URL ?? "https://dummyjson.com"`

| Chức năng | Request |
| --- | --- |
| Danh sách | `GET /recipes?limit=10&skip={skip}&select=...` |
| Tìm kiếm | `GET /recipes/search?q={keyword}&limit=10&skip={skip}&select=...` |
| Lọc bữa ăn | `GET /recipes/meal-type/{type}?limit=10&skip={skip}&select=...` |
| Sắp xếp | Thêm `&sortBy={caloriesPerServing\|name\|rating}&order={asc\|desc}` |
| Chi tiết | `GET /recipes/{id}` |
| Thêm món | `POST /recipes/add` (`Content-Type: application/json`) |

## Cách chạy dự án

```bash
cd Lab04/campus-chef
npm install
npx tsc --noEmit
npx expo start
```

- Nhấn `a` (Android Emulator), `i` (iOS Simulator), `w` (Web) hoặc quét mã QR bằng Expo Go.
- Thiết bị chạy app cần có kết nối Internet để gọi API DummyJSON.
