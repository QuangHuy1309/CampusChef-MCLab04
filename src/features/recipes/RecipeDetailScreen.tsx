import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { AppButton } from "@/components/AppButton";
import { EmptyState } from "@/components/EmptyState";
import { DIFFICULTY_LABEL } from "@/constants/options";
import { theme } from "@/constants/theme";
import type { Recipe } from "@/types/recipe";
import { formatTotalTime, isQuickRecipe } from "@/utils/formatTime";
import { useRecipe } from "./hooks/useRecipe";

type RecipeDetailScreenProps = {
  id: number;
};

export function RecipeDetailScreen({ id }: RecipeDetailScreenProps) {
  const { state, retry } = useRecipe(id);

  switch (state.status) {
    case "loading":
      return (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={styles.muted}>Đang tải công thức #{id}...</Text>
        </View>
      );
    case "error":
      return (
        <View style={styles.center}>
          <EmptyState
            icon="📡"
            title="Không tải được công thức"
            message={state.message}
            action={<AppButton title="Thử lại" onPress={retry} />}
          />
        </View>
      );
    case "success":
      return <RecipeDetailView recipe={state.recipe} />;
  }
}

function RecipeDetailView({ recipe }: { recipe: Recipe }) {
  const isQuick = isQuickRecipe(recipe.prepTimeMinutes, recipe.cookTimeMinutes);
  const totalTime = formatTotalTime(
    recipe.prepTimeMinutes,
    recipe.cookTimeMinutes,
  );

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.imageWrap}>
        <Image source={{ uri: recipe.image }} style={styles.image} />
        {isQuick && (
          <View style={styles.quickBadge}>
            <Text style={styles.quickText}>⚡ Nhanh</Text>
          </View>
        )}
      </View>

      <Text style={styles.title}>{recipe.name}</Text>
      <Text style={styles.subtitle}>
        {recipe.cuisine} ·{" "}
        <Text style={styles.star}>★ {recipe.rating.toFixed(1)}</Text> (
        {recipe.reviewCount} đánh giá)
      </Text>

      <View style={styles.statsCard}>
        <StatItem label="Tổng thời gian" value={totalTime} />
        <StatItem label="Khẩu phần" value={`${recipe.servings} người`} />
        <StatItem label="Độ khó" value={DIFFICULTY_LABEL[recipe.difficulty]} />
        <StatItem label="Calo/phần" value={`${recipe.caloriesPerServing} kcal`} />
      </View>

      <Text style={styles.timeBreakdown}>
        Chuẩn bị: {recipe.prepTimeMinutes} phút · Nấu: {recipe.cookTimeMinutes}{" "}
        phút
      </Text>

      {recipe.tags.length > 0 && (
        <View style={styles.tagsWrap}>
          {recipe.tags.map((tag) => (
            <View key={tag} style={styles.tag}>
              <Text style={styles.tagText}>#{tag}</Text>
            </View>
          ))}
        </View>
      )}

      <Text style={styles.section}>
        Nguyên liệu ({recipe.ingredients.length})
      </Text>
      <View style={styles.card}>
        {recipe.ingredients.map((ingredient, index) => (
          <Text key={`${index}-${ingredient}`} style={styles.ingredientItem}>
            • {ingredient}
          </Text>
        ))}
      </View>

      <Text style={styles.section}>
        Cách làm ({recipe.instructions.length} bước)
      </Text>
      <View style={styles.stepsList}>
        {recipe.instructions.map((step, index) => (
          <View key={`${index}-${step}`} style={styles.stepRow}>
            <View style={styles.stepBadge}>
              <Text style={styles.stepNumber}>{index + 1}</Text>
            </View>
            <Text style={styles.stepText}>{step}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

function StatItem({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.statItem}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  content: {
    padding: theme.spacing.lg,
    gap: theme.spacing.sm + 2,
    paddingBottom: 48,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: theme.spacing.md,
    backgroundColor: theme.colors.background,
  },
  imageWrap: {
    position: "relative",
    width: "100%",
    height: 240,
    borderRadius: theme.radius.md,
    overflow: "hidden",
    backgroundColor: theme.colors.skeleton,
  },
  image: {
    width: "100%",
    height: 240,
  },
  quickBadge: {
    position: "absolute",
    top: theme.spacing.md,
    right: theme.spacing.md,
    backgroundColor: theme.colors.fast,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: 4,
    borderRadius: theme.radius.pill,
  },
  quickText: {
    color: theme.colors.surface,
    fontSize: 12,
    fontWeight: "700",
  },
  title: {
    fontSize: 22,
    fontWeight: "800",
    color: theme.colors.text,
    marginTop: theme.spacing.xs,
  },
  subtitle: {
    fontSize: 14,
    color: theme.colors.muted,
  },
  star: {
    color: theme.colors.star,
    fontWeight: "700",
  },
  statsCard: {
    flexDirection: "row",
    flexWrap: "wrap",
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.sm,
    marginTop: theme.spacing.xs,
  },
  statItem: {
    width: "50%",
    alignItems: "center",
    paddingVertical: theme.spacing.xs + 2,
    gap: 2,
  },
  statValue: {
    fontSize: 14,
    fontWeight: "700",
    color: theme.colors.text,
  },
  statLabel: {
    fontSize: 12,
    color: theme.colors.muted,
  },
  timeBreakdown: {
    fontSize: 12,
    color: theme.colors.muted,
    textAlign: "center",
  },
  tagsWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: theme.spacing.sm,
    marginTop: theme.spacing.xs,
  },
  tag: {
    backgroundColor: theme.colors.primarySoft,
    paddingHorizontal: theme.spacing.sm + 2,
    paddingVertical: 4,
    borderRadius: theme.radius.pill,
  },
  tagText: {
    fontSize: 12,
    color: theme.colors.primary,
    fontWeight: "600",
  },
  section: {
    fontSize: 18,
    fontWeight: "800",
    color: theme.colors.text,
    marginTop: theme.spacing.md,
  },
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  ingredientItem: {
    fontSize: 14,
    lineHeight: 20,
    color: theme.colors.text,
  },
  stepsList: {
    gap: theme.spacing.sm + 2,
  },
  stepRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: theme.spacing.md,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing.md,
  },
  stepBadge: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: theme.colors.primary,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 1,
  },
  stepNumber: {
    color: theme.colors.surface,
    fontSize: 13,
    fontWeight: "700",
  },
  stepText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    color: theme.colors.text,
  },
  muted: {
    color: theme.colors.muted,
  },
});
