export const ALLERGEN_ICONS: Record<string, string> = {
  Gluten: "🌾",
  Crustaceans: "🦐",
  Eggs: "🥚",
  Fish: "🐟",
  Peanuts: "🥜",
  Soy: "🫘",
  Milk: "🥛",
  Nuts: "🌰",
  Celery: "🥬",
  Mustard: "🟡",
  Sesame: "🔸",
  Sulphites: "🍷",
  Lupin: "🌼",
  Molluscs: "🐚",
};

const DEFAULT_ICON = "⚠️";

export function getAllergenIcon(name: string): string {
  return ALLERGEN_ICONS[name] || DEFAULT_ICON;
}
