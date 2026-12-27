import { useCallback, useRef, useState } from "react";
import { toMessage } from "@/lib/errors";
import type { CreatedRecipe, NewRecipeInput } from "@/types/recipe";
import { recipeService } from "../services/recipeService";

export type CreateRecipeState =
  | { status: "idle" }
  | { status: "submitting" }
  | { status: "success"; recipe: CreatedRecipe; httpStatus: number }
  | { status: "error"; message: string };

export function useCreateRecipe() {
  const [state, setState] = useState<CreateRecipeState>({ status: "idle" });
  const isSubmittingRef = useRef(false);

  const submit = useCallback(async (input: NewRecipeInput) => {
    if (isSubmittingRef.current) return;
    isSubmittingRef.current = true;
    setState({ status: "submitting" });

    try {
      const result = await recipeService.create(input);
      setState({
        status: "success",
        recipe: result.recipe,
        httpStatus: result.status,
      });
    } catch (e: unknown) {
      setState({ status: "error", message: toMessage(e) });
    } finally {
      isSubmittingRef.current = false;
    }
  }, []);

  const reset = useCallback(() => {
    setState({ status: "idle" });
  }, []);

  return { state, submit, reset };
}
