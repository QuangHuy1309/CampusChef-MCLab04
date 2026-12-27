import type { Difficulty, MealType, SortOption } from "@/types/recipe";

export type OptionItem<T extends string> = {
  value: T;
  label: string;
};

export const MEAL_TYPES: OptionItem<MealType>[] = [
  { value: "all", label: "Tất cả" },
  { value: "breakfast", label: "Bữa sáng" },
  { value: "lunch", label: "Bữa trưa" },
  { value: "dinner", label: "Bữa tối" },
  { value: "snack", label: "Ăn vặt" },
  { value: "dessert", label: "Tráng miệng" },
  { value: "appetizer", label: "Khai vị" },
  { value: "beverage", label: "Đồ uống" },
];

export const SORT_OPTIONS: OptionItem<SortOption>[] = [
  { value: "default", label: "Mặc định" },
  { value: "name", label: "Tên A→Z" },
  { value: "calories", label: "Ít calo" },
  { value: "rating", label: "Điểm cao" },
];

export const SORT_PARAMS: Record<
  Exclude<SortOption, "default">,
  { sortBy: string; order: "asc" | "desc" }
> = {
  name: { sortBy: "name", order: "asc" },
  calories: { sortBy: "caloriesPerServing", order: "asc" },
  rating: { sortBy: "rating", order: "desc" },
};

export const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  Easy: "Dễ",
  Medium: "Vừa",
  Hard: "Khó",
};

export const DIFFICULTY_OPTIONS: OptionItem<Difficulty>[] = [
  { value: "Easy", label: "Dễ" },
  { value: "Medium", label: "Vừa" },
  { value: "Hard", label: "Khó" },
];
