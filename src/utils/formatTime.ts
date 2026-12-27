export const QUICK_RECIPE_MINUTES = 30;

export function getTotalMinutes(prepMinutes: number, cookMinutes: number): number {
  return prepMinutes + cookMinutes;
}

export function isQuickRecipe(prepMinutes: number, cookMinutes: number): boolean {
  return getTotalMinutes(prepMinutes, cookMinutes) <= QUICK_RECIPE_MINUTES;
}

/**
 * Formats total minutes into Vietnamese readable text:
 * - 25 -> "25 phút"
 * - 60 -> "1 giờ"
 * - 95 -> "1 giờ 35 phút"
 */
export function formatTotalTime(prepMinutes: number, cookMinutes: number): string {
  const total = Math.max(0, Math.round(getTotalMinutes(prepMinutes, cookMinutes)));
  if (total < 60) {
    return `${total} phút`;
  }
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  if (minutes === 0) {
    return `${hours} giờ`;
  }
  return `${hours} giờ ${minutes} phút`;
}
