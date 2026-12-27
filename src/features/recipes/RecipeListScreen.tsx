import { router } from "expo-router";
import { useMemo, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { AppButton } from "@/components/AppButton";
import { ChipGroup } from "@/components/ChipGroup";
import { EmptyState } from "@/components/EmptyState";
import { SearchBar } from "@/components/SearchBar";
import { MEAL_TYPES, SORT_OPTIONS } from "@/constants/options";
import { theme } from "@/constants/theme";
import { useDebounce } from "@/hooks/useDebounce";
import type { MealType, RecipeQuery, SortOption } from "@/types/recipe";
import { ListFooter } from "./components/ListFooter";
import { RecipeCard } from "./components/RecipeCard";
import { RecipeSkeleton } from "./components/RecipeSkeleton";
import { useRecipes } from "./hooks/useRecipes";

export function RecipeListScreen() {
  const [keyword, setKeyword] = useState("");
  const [mealType, setMealType] = useState<MealType>("all");
  const [sort, setSort] = useState<SortOption>("default");

  const trimmedKeyword = keyword.trim();
  const isTooShort = trimmedKeyword.length === 1;
  // BR-02: chỉ tìm kiếm khi từ khóa >= 2 ký tự
  const effectiveKeyword = trimmedKeyword.length >= 2 ? trimmedKeyword : "";
  const debouncedKeyword = useDebounce(effectiveKeyword, 400);

  // useMemo: chỉ tạo object query mới khi điều kiện lọc/sắp xếp thật sự thay đổi
  const query = useMemo<RecipeQuery>(() => {
    if (debouncedKeyword.length >= 2) {
      return { kind: "search", keyword: debouncedKeyword, sort };
    }
    if (mealType !== "all") {
      return { kind: "mealType", mealType, sort };
    }
    return { kind: "all", sort };
  }, [debouncedKeyword, mealType, sort]);

  const {
    items,
    total,
    status,
    error,
    isRefreshing,
    isLoadingMore,
    loadMoreError,
    hasMore,
    retry,
    refresh,
    loadMore,
  } = useRecipes(query);

  // BR-03: tìm kiếm và lọc bữa ăn không kết hợp; luôn giữ sort
  function handleKeywordChange(text: string) {
    setKeyword(text);
    if (text.trim().length > 0) {
      setMealType("all");
    }
  }

  function handleMealTypeSelect(nextMealType: MealType) {
    setMealType(nextMealType);
    setKeyword("");
  }

  function clearFilters() {
    setKeyword("");
    setMealType("all");
    setSort("default");
  }

  function openRecipe(id: number) {
    router.push({ pathname: "/recipe/[id]", params: { id: String(id) } });
  }

  function openNewRecipe() {
    router.push("/new");
  }

  const isTyping = effectiveKeyword !== debouncedKeyword;

  let statusLine = " ";
  if (isTooShort) {
    statusLine = "Nhập ít nhất 2 ký tự để tìm";
  } else if (isTyping) {
    statusLine = "Đang chờ bạn gõ xong...";
  } else if (status === "success") {
    statusLine = `Hiển thị ${items.length}/${total} công thức`;
  }

  function renderEmpty() {
    if (status === "loading") {
      return <RecipeSkeleton rows={3} />;
    }
    if (status === "error") {
      return (
        <EmptyState
          icon="📡"
          title="Không tải được công thức"
          message={error ?? undefined}
          action={<AppButton title="Thử lại" onPress={retry} />}
        />
      );
    }
    return (
      <EmptyState
        icon="🍳"
        title="Không có công thức phù hợp"
        message={
          query.kind === "search"
            ? `Không tìm thấy kết quả cho "${query.keyword}".`
            : "Chưa có công thức nào cho bộ lọc này."
        }
        action={
          <AppButton
            title="Xóa bộ lọc"
            variant="outline"
            onPress={clearFilters}
          />
        }
      />
    );
  }

  const displayItems = status === "success" ? items : [];

  return (
    <FlatList
      style={styles.screen}
      contentContainerStyle={styles.list}
      data={displayItems}
      numColumns={2}
      columnWrapperStyle={styles.columnWrapper}
      keyExtractor={(item) => String(item.id)}
      renderItem={({ item, index }) => {
        const isLastOdd =
          displayItems.length % 2 === 1 && index === displayItems.length - 1;
        if (isLastOdd) {
          return (
            <View style={styles.oddRow}>
              <RecipeCard recipe={item} onPress={openRecipe} />
              <View style={styles.placeholder} />
            </View>
          );
        }
        return <RecipeCard recipe={item} onPress={openRecipe} />;
      }}
      ItemSeparatorComponent={() => <View style={styles.separator} />}
      keyboardShouldPersistTaps="handled"
      // Truyền phần tử JSX (không phải hàm component) để SearchBar không bị tạo lại
      ListHeaderComponent={
        <View style={styles.header}>
          <SearchBar value={keyword} onChangeText={handleKeywordChange} />

          <ChipGroup
            options={MEAL_TYPES}
            selected={mealType}
            onSelect={handleMealTypeSelect}
          />

          <View style={styles.sortRow}>
            <Text style={styles.sortLabel}>Sắp xếp</Text>
            <View style={styles.sortChips}>
              <ChipGroup
                options={SORT_OPTIONS}
                selected={sort}
                onSelect={setSort}
                size="sm"
              />
            </View>
          </View>

          <View style={styles.summaryRow}>
            <Text
              style={[styles.muted, isTooShort && styles.warningText]}
              numberOfLines={1}
            >
              {statusLine}
            </Text>
            <Pressable
              onPress={openNewRecipe}
              style={({ pressed }) => [
                styles.addLink,
                pressed && styles.pressed,
              ]}
              hitSlop={8}
            >
              <Text style={styles.addLinkText}>+ Thêm món</Text>
            </Pressable>
          </View>
        </View>
      }
      ListEmptyComponent={renderEmpty()}
      ListFooterComponent={
        status === "success" && items.length > 0 ? (
          <ListFooter
            isLoadingMore={isLoadingMore}
            hasMore={hasMore}
            error={loadMoreError}
            onRetry={loadMore}
          />
        ) : undefined
      }
      onEndReached={loadMore}
      onEndReachedThreshold={0.5}
      refreshing={isRefreshing}
      onRefresh={refresh}
      initialNumToRender={6}
    />
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  list: {
    padding: theme.spacing.lg,
    flexGrow: 1,
  },
  columnWrapper: {
    gap: theme.spacing.md,
  },
  separator: {
    height: theme.spacing.md,
  },
  oddRow: {
    flex: 1,
    flexDirection: "row",
    gap: theme.spacing.md,
  },
  placeholder: {
    flex: 1,
  },
  header: {
    gap: theme.spacing.sm + 2,
    marginBottom: theme.spacing.md,
  },
  sortRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.sm,
  },
  sortLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: theme.colors.muted,
  },
  sortChips: {
    flex: 1,
  },
  summaryRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: theme.spacing.sm,
    paddingTop: 2,
  },
  muted: {
    fontSize: 13,
    color: theme.colors.muted,
    flexShrink: 1,
  },
  warningText: {
    color: theme.colors.fast,
    fontWeight: "600",
  },
  addLink: {
    paddingVertical: 4,
    paddingHorizontal: theme.spacing.sm,
  },
  addLinkText: {
    fontSize: 13,
    fontWeight: "700",
    color: theme.colors.primary,
  },
  pressed: {
    opacity: 0.65,
  },
});
