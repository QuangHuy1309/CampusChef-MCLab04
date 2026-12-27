import type { Difficulty, NewRecipeInput } from "@/types/recipe";

export type RecipeFormDraft = {
  name: string;
  ingredientsText: string;
  instructionsText: string;
  prepTimeText: string;
  cookTimeText: string;
  servings: number;
  difficulty: Difficulty;
};

export type RecipeFormErrors = Partial<{
  name: string;
  ingredients: string;
  instructions: string;
  prepTimeMinutes: string;
  cookTimeMinutes: string;
  servings: string;
}>;

export type ValidationResult =
  | { ok: true; value: NewRecipeInput }
  | { ok: false; errors: RecipeFormErrors };

export function parseLines(raw: string): string[] {
  return raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

function parseStrictInteger(raw: string): number | null {
  const trimmed = raw.trim();
  if (!/^\d+$/.test(trimmed)) return null;
  const num = Number(trimmed);
  return Number.isSafeInteger(num) ? num : null;
}

/**
 * Pure validation function following BR-06:
 * - name >= 3 chars
 * - >= 2 non-empty ingredients
 * - >= 1 non-empty instruction step
 * - prepTimeMinutes: 0..240
 * - cookTimeMinutes: 1..480
 * - servings: 1..12
 */
export function validateRecipeForm(draft: RecipeFormDraft): ValidationResult {
  const errors: RecipeFormErrors = {};

  const name = draft.name.trim();
  if (name.length < 3) {
    errors.name = "Tên món tối thiểu 3 ký tự.";
  }

  const ingredients = parseLines(draft.ingredientsText);
  if (ingredients.length < 2) {
    errors.ingredients = "Cần ít nhất 2 nguyên liệu.";
  }

  const instructions = parseLines(draft.instructionsText);
  if (instructions.length < 1) {
    errors.instructions = "Cần ít nhất 1 bước làm.";
  }

  const prepTime = parseStrictInteger(draft.prepTimeText);
  if (prepTime === null || prepTime < 0 || prepTime > 240) {
    errors.prepTimeMinutes = "Thời gian chuẩn bị từ 0 đến 240 phút.";
  }

  const cookTime = parseStrictInteger(draft.cookTimeText);
  if (cookTime === null || cookTime < 1 || cookTime > 480) {
    errors.cookTimeMinutes = "Thời gian nấu từ 1 đến 480 phút.";
  }

  if (
    !Number.isInteger(draft.servings) ||
    draft.servings < 1 ||
    draft.servings > 12
  ) {
    errors.servings = "Khẩu phần từ 1 đến 12 người.";
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    value: {
      name,
      ingredients,
      instructions,
      prepTimeMinutes: prepTime as number,
      cookTimeMinutes: cookTime as number,
      servings: draft.servings,
      difficulty: draft.difficulty,
    },
  };
}
