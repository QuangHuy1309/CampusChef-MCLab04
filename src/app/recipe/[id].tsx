import { Redirect, useLocalSearchParams } from "expo-router";
import { RecipeDetailScreen } from "@/features/recipes/RecipeDetailScreen";

export default function RecipeDetailRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const recipeId = Number(id);

  if (!Number.isInteger(recipeId) || recipeId <= 0) {
    return <Redirect href="/" />;
  }

  return <RecipeDetailScreen id={recipeId} />;
}
