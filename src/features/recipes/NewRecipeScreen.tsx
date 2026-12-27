import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { AppButton } from "@/components/AppButton";
import { ChipGroup } from "@/components/ChipGroup";
import { QuantityStepper } from "@/components/QuantityStepper";
import { DIFFICULTY_OPTIONS } from "@/constants/options";
import { theme } from "@/constants/theme";
import type { Difficulty } from "@/types/recipe";
import { useCreateRecipe } from "./hooks/useCreateRecipe";
import {
  type RecipeFormErrors,
  validateRecipeForm,
} from "./utils/validateRecipe";

export function NewRecipeScreen() {
  const [name, setName] = useState("");
  const [prepTimeText, setPrepTimeText] = useState("10");
  const [cookTimeText, setCookTimeText] = useState("20");
  const [servings, setServings] = useState(2);
  const [difficulty, setDifficulty] = useState<Difficulty>("Easy");
  const [ingredientsText, setIngredientsText] = useState("");
  const [instructionsText, setInstructionsText] = useState("");
  const [errors, setErrors] = useState<RecipeFormErrors>({});

  const { state, submit, reset } = useCreateRecipe();
  const isSubmitting = state.status === "submitting";

  function clearFieldError(field: keyof RecipeFormErrors) {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  }

  async function handleSubmit() {
    if (isSubmitting) return;
    reset();

    const result = validateRecipeForm({
      name,
      ingredientsText,
      instructionsText,
      prepTimeText,
      cookTimeText,
      servings,
      difficulty,
    });

    if (!result.ok) {
      setErrors(result.errors);
      return;
    }

    setErrors({});
    await submit(result.value);
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.field}>
          <Text style={styles.label}>Tên món</Text>
          <TextInput
            value={name}
            onChangeText={(text) => {
              setName(text);
              clearFieldError("name");
            }}
            placeholder="Ví dụ: Phở bò"
            placeholderTextColor={theme.colors.muted}
            style={[styles.input, errors.name && styles.inputError]}
          />
          {errors.name ? <Text style={styles.errorText}>{errors.name}</Text> : null}
        </View>

        <View style={styles.row}>
          <View style={[styles.field, styles.flex]}>
            <Text style={styles.label}>Chuẩn bị (phút)</Text>
            <TextInput
              value={prepTimeText}
              onChangeText={(text) => {
                setPrepTimeText(text);
                clearFieldError("prepTimeMinutes");
              }}
              keyboardType="number-pad"
              placeholder="0–240"
              placeholderTextColor={theme.colors.muted}
              style={[styles.input, errors.prepTimeMinutes && styles.inputError]}
            />
            {errors.prepTimeMinutes ? (
              <Text style={styles.errorText}>{errors.prepTimeMinutes}</Text>
            ) : null}
          </View>

          <View style={[styles.field, styles.flex]}>
            <Text style={styles.label}>Nấu (phút)</Text>
            <TextInput
              value={cookTimeText}
              onChangeText={(text) => {
                setCookTimeText(text);
                clearFieldError("cookTimeMinutes");
              }}
              keyboardType="number-pad"
              placeholder="1–480"
              placeholderTextColor={theme.colors.muted}
              style={[styles.input, errors.cookTimeMinutes && styles.inputError]}
            />
            {errors.cookTimeMinutes ? (
              <Text style={styles.errorText}>{errors.cookTimeMinutes}</Text>
            ) : null}
          </View>
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Khẩu phần (1–12 người)</Text>
          <QuantityStepper
            value={servings}
            min={1}
            max={12}
            onChange={(next) => {
              setServings(next);
              clearFieldError("servings");
            }}
          />
          {errors.servings ? (
            <Text style={styles.errorText}>{errors.servings}</Text>
          ) : null}
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Độ khó</Text>
          <ChipGroup
            options={DIFFICULTY_OPTIONS}
            selected={difficulty}
            onSelect={setDifficulty}
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Nguyên liệu (mỗi dòng một)</Text>
          <TextInput
            value={ingredientsText}
            onChangeText={(text) => {
              setIngredientsText(text);
              clearFieldError("ingredients");
            }}
            placeholder={"Bánh phở\nThịt bò\nHành lá"}
            placeholderTextColor={theme.colors.muted}
            multiline
            textAlignVertical="top"
            style={[
              styles.input,
              styles.textarea,
              errors.ingredients && styles.inputError,
            ]}
          />
          {errors.ingredients ? (
            <Text style={styles.errorText}>{errors.ingredients}</Text>
          ) : null}
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Các bước (mỗi dòng một)</Text>
          <TextInput
            value={instructionsText}
            onChangeText={(text) => {
              setInstructionsText(text);
              clearFieldError("instructions");
            }}
            placeholder={"Ninh xương bò 6 giờ\nTrụng bánh, xếp thịt, chan nước dùng"}
            placeholderTextColor={theme.colors.muted}
            multiline
            textAlignVertical="top"
            style={[
              styles.input,
              styles.textarea,
              errors.instructions && styles.inputError,
            ]}
          />
          {errors.instructions ? (
            <Text style={styles.errorText}>{errors.instructions}</Text>
          ) : null}
        </View>

        <AppButton
          title={isSubmitting ? "Đang gửi..." : "Gửi công thức"}
          onPress={handleSubmit}
          disabled={isSubmitting}
        />

        {state.status === "success" && (
          <View style={styles.successBox}>
            <Text style={styles.successTitle}>
              ✓ Server đã tạo công thức #{state.recipe.id} "{state.recipe.name}" (
              {state.httpStatus} Created).
            </Text>
            <Text style={styles.successNote}>
              DummyJSON chỉ giả lập nên món này không xuất hiện trong danh sách.
            </Text>
          </View>
        )}

        {state.status === "error" && (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{state.message}</Text>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  screen: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  content: {
    padding: theme.spacing.lg,
    gap: theme.spacing.md,
    paddingBottom: 48,
  },
  row: {
    flexDirection: "row",
    gap: theme.spacing.md,
  },
  field: {
    gap: theme.spacing.xs + 2,
  },
  label: {
    fontSize: 14,
    fontWeight: "700",
    color: theme.colors.text,
  },
  input: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: 11,
    fontSize: 15,
    color: theme.colors.text,
  },
  inputError: {
    borderColor: theme.colors.danger,
  },
  textarea: {
    minHeight: 96,
  },
  errorText: {
    fontSize: 12,
    color: theme.colors.danger,
    fontWeight: "500",
  },
  successBox: {
    backgroundColor: theme.colors.successSoft,
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
    gap: 4,
    borderWidth: 1,
    borderColor: theme.colors.primary,
  },
  successTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: theme.colors.success,
    lineHeight: 20,
  },
  successNote: {
    fontSize: 12,
    color: theme.colors.success,
    lineHeight: 18,
  },
  errorBox: {
    backgroundColor: theme.colors.dangerSoft,
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.danger,
  },
});
