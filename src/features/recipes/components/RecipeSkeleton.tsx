import { StyleSheet, View } from "react-native";
import { theme } from "@/constants/theme";

function SkeletonCard() {
  return (
    <View style={styles.card}>
      <View style={styles.image} />
      <View style={styles.body}>
        <View style={[styles.line, { width: "85%" }]} />
        <View style={[styles.line, { width: "60%" }]} />
        <View style={[styles.line, { width: "70%" }]} />
        <View style={[styles.line, { width: "45%" }]} />
      </View>
    </View>
  );
}

export function RecipeSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <View style={styles.grid}>
      {Array.from({ length: rows }, (_, rowIndex) => (
        <View key={rowIndex} style={styles.row}>
          <SkeletonCard />
          <SkeletonCard />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    gap: theme.spacing.md,
  },
  row: {
    flexDirection: "row",
    gap: theme.spacing.md,
  },
  card: {
    flex: 1,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    overflow: "hidden",
  },
  image: {
    width: "100%",
    height: 128,
    backgroundColor: theme.colors.skeleton,
  },
  body: {
    padding: theme.spacing.sm + 2,
    gap: theme.spacing.sm,
  },
  line: {
    height: 12,
    borderRadius: 6,
    backgroundColor: theme.colors.skeleton,
  },
});
