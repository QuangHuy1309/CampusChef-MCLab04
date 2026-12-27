import { Pressable, ScrollView, StyleSheet, Text } from "react-native";
import { theme } from "@/constants/theme";

export type ChipOption<T extends string> = {
  value: T;
  label: string;
};

type ChipGroupProps<T extends string> = {
  options: ChipOption<T>[];
  selected: T;
  onSelect: (value: T) => void;
  size?: "md" | "sm";
};

export function ChipGroup<T extends string>({
  options,
  selected,
  onSelect,
  size = "md",
}: ChipGroupProps<T>) {
  const isSmall = size === "sm";

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
      keyboardShouldPersistTaps="handled"
    >
      {options.map((option) => {
        const isActive = option.value === selected;
        return (
          <Pressable
            key={option.value}
            onPress={() => onSelect(option.value)}
            style={({ pressed }) => [
              styles.chip,
              isSmall && styles.chipSmall,
              isActive && styles.chipActive,
              pressed && styles.pressed,
            ]}
          >
            <Text
              style={[
                styles.label,
                isSmall && styles.labelSmall,
                isActive && styles.labelActive,
              ]}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: {
    gap: theme.spacing.sm,
    alignItems: "center",
  },
  chip: {
    paddingHorizontal: theme.spacing.md + 2,
    paddingVertical: 7,
    borderRadius: theme.radius.pill,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  chipSmall: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: 5,
  },
  chipActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  pressed: {
    opacity: 0.65,
  },
  label: {
    fontSize: 13,
    color: theme.colors.text,
    fontWeight: "600",
  },
  labelSmall: {
    fontSize: 12,
  },
  labelActive: {
    color: theme.colors.surface,
  },
});
