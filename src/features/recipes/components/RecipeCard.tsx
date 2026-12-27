import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { DIFFICULTY_LABEL } from "@/constants/options";
import { theme } from "@/constants/theme";
import type { RecipeSummary } from "@/types/recipe";
import { formatTotalTime, isQuickRecipe } from "@/utils/formatTime";

type RecipeCardProps = {
  recipe: RecipeSummary;
  onPress: (id: number) => void;
};

export function RecipeCard({ recipe, onPress }: RecipeCardProps) {
  const isQuick = isQuickRecipe(recipe.prepTimeMinutes, recipe.cookTimeMinutes);
  const timeLabel = formatTotalTime(recipe.prepTimeMinutes, recipe.cookTimeMinutes);

  return (
    <Pressable
      onPress={() => onPress(recipe.id)}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.imageWrap}>
        <Image source={{ uri: recipe.image }} style={styles.image} />
        {isQuick && (
          <View style={styles.quickBadge}>
            <Text style={styles.quickText}>⚡ Nhanh</Text>
          </View>
        )}
      </View>

      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={2}>
          {recipe.name}
        </Text>
        <Text style={styles.meta} numberOfLines={1}>
          {recipe.cuisine} · {DIFFICULTY_LABEL[recipe.difficulty]}
        </Text>

        <View style={styles.infoRow}>
          <Text style={styles.infoText} numberOfLines={1}>
            ⏱ {timeLabel}
          </Text>
          <Text style={styles.rating}>★ {recipe.rating.toFixed(1)}</Text>
        </View>

        <Text style={styles.calories}>{recipe.caloriesPerServing} kcal/phần</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    overflow: "hidden",
  },
  pressed: {
    opacity: 0.75,
  },
  imageWrap: {
    position: "relative",
    width: "100%",
    height: 128,
    backgroundColor: theme.colors.skeleton,
  },
  image: {
    width: "100%",
    height: 128,
  },
  quickBadge: {
    position: "absolute",
    top: theme.spacing.sm,
    right: theme.spacing.sm,
    backgroundColor: theme.colors.fast,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 3,
    borderRadius: theme.radius.pill,
  },
  quickText: {
    color: theme.colors.surface,
    fontSize: 11,
    fontWeight: "700",
  },
  body: {
    padding: theme.spacing.sm + 2,
    gap: 4,
    flex: 1,
    justifyContent: "space-between",
  },
  title: {
    fontSize: 14,
    fontWeight: "700",
    color: theme.colors.text,
    lineHeight: 19,
  },
  meta: {
    fontSize: 12,
    color: theme.colors.muted,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: theme.spacing.xs,
    marginTop: 2,
  },
  infoText: {
    fontSize: 12,
    color: theme.colors.text,
    fontWeight: "500",
    flexShrink: 1,
  },
  rating: {
    fontSize: 12,
    color: theme.colors.star,
    fontWeight: "700",
  },
  calories: {
    fontSize: 11,
    color: theme.colors.muted,
    fontWeight: "600",
  },
});
