import { SORT_PARAMS } from "@/constants/options";
import { getJson, postJson } from "@/lib/http";
import { withRetry } from "@/lib/retry";
import {
  isCreatedRecipe,
  isRecipe,
  isRecipeSummary,
  type CreatedRecipe,
  type NewRecipeInput,
  type Recipe,
  type RecipeListResponse,
  type RecipeQuery,
  type RecipeSummary,
  type SortOption,
} from "@/types/recipe";

export const PAGE_SIZE = 10;

const LIST_FIELDS =
  "name,image,cuisine,difficulty,prepTimeMinutes,cookTimeMinutes,caloriesPerServing,rating";

export type RecipePage = {
  items: RecipeSummary[];
  total: number;
};

export type CreateRecipeResult = {
  recipe: CreatedRecipe;
  status: number;
};

function pathFor(query: RecipeQuery): string {
  switch (query.kind) {
    case "all":
      return "/recipes?";
    case "search":
      return `/recipes/search?q=${encodeURIComponent(query.keyword)}&`;
    case "mealType":
      return `/recipes/meal-type/${encodeURIComponent(query.mealType)}?`;
    default: {
      const _exhaustive: never = query;
      return _exhaustive;
    }
  }
}

function sortQuery(sort: SortOption): string {
  if (sort === "default") return "";
  const { sortBy, order } = SORT_PARAMS[sort];
  return `&sortBy=${encodeURIComponent(sortBy)}&order=${order}`;
}

export const recipeService = {
  async list(
    query: RecipeQuery,
    skip: number,
    signal?: AbortSignal,
  ): Promise<RecipePage> {
    const url = `${pathFor(query)}limit=${PAGE_SIZE}&skip=${skip}&select=${LIST_FIELDS}${sortQuery(query.sort)}`;
    const data = await withRetry(() => getJson<RecipeListResponse>(url, signal));
    if (!Array.isArray(data.recipes)) {
      throw new Error("Dữ liệu công thức không đúng định dạng.");
    }
    return {
      items: data.recipes.filter(isRecipeSummary),
      total: typeof data.total === "number" ? data.total : 0,
    };
  },

  async get(id: number, signal?: AbortSignal): Promise<Recipe> {
    const data = await withRetry(() => getJson<unknown>(`/recipes/${id}`, signal));
    if (!isRecipe(data)) {
      throw new Error("Dữ liệu công thức chi tiết không đúng định dạng.");
    }
    return data;
  },

  // POST không tự thử lại (BR-07) để tránh tạo trùng công thức
  async create(input: NewRecipeInput): Promise<CreateRecipeResult> {
    const response = await postJson<unknown>("/recipes/add", input);
    if (!isCreatedRecipe(response.data)) {
      throw new Error("Phản hồi tạo công thức không đúng định dạng.");
    }
    return {
      recipe: response.data,
      status: response.status,
    };
  },
};
