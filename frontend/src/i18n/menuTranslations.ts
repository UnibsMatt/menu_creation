import { DishCategory } from "../types";

export type PrintLanguage = "it" | "en" | "de";

export const PRINT_LANGUAGES: { code: PrintLanguage; label: string }[] = [
  { code: "it", label: "IT" },
  { code: "en", label: "EN" },
  { code: "de", label: "DE" },
];

export const PRINT_LANGUAGE_STORAGE_KEY = "menuPrintLanguage";

export const DATE_LOCALES: Record<PrintLanguage, string> = {
  it: "it-IT",
  en: "en-GB",
  de: "de-DE",
};

export const CATEGORY_LABELS_PLURAL_I18N: Record<PrintLanguage, Record<DishCategory, string>> = {
  it: {
    APPETIZER: "Antipasti",
    MAIN_COURSE: "Primi e Secondi",
    SIDE: "Contorni",
    DESSERT: "Dolci",
    BAR: "Bar",
  },
  en: {
    APPETIZER: "Appetizers",
    MAIN_COURSE: "Main Courses",
    SIDE: "Sides",
    DESSERT: "Desserts",
    BAR: "Bar",
  },
  de: {
    APPETIZER: "Vorspeisen",
    MAIN_COURSE: "Hauptgerichte",
    SIDE: "Beilagen",
    DESSERT: "Desserts",
    BAR: "Bar",
  },
};

export const UI_STRINGS: Record<
  PrintLanguage,
  {
    backToMenu: string;
    print: string;
    language: string;
    noDishes: string;
    allergensTitle: string;
  }
> = {
  it: {
    backToMenu: "← Torna al Menu",
    print: "Stampa",
    language: "Lingua",
    noDishes: "Nessun piatto selezionato per questo menu.",
    allergensTitle: "Allergeni",
  },
  en: {
    backToMenu: "← Back to Menu",
    print: "Print",
    language: "Language",
    noDishes: "No dishes selected for this menu.",
    allergensTitle: "Allergens",
  },
  de: {
    backToMenu: "← Zurück zum Menü",
    print: "Drucken",
    language: "Sprache",
    noDishes: "Für dieses Menü wurden keine Gerichte ausgewählt.",
    allergensTitle: "Allergene",
  },
};

const ALLERGEN_TRANSLATIONS: Record<string, Record<PrintLanguage, string>> = {
  Gluten: { it: "Glutine", en: "Gluten", de: "Gluten" },
  Crustaceans: { it: "Crostacei", en: "Crustaceans", de: "Krebstiere" },
  Eggs: { it: "Uova", en: "Eggs", de: "Eier" },
  Fish: { it: "Pesce", en: "Fish", de: "Fisch" },
  Peanuts: { it: "Arachidi", en: "Peanuts", de: "Erdnüsse" },
  Soy: { it: "Soia", en: "Soy", de: "Soja" },
  Milk: { it: "Latte", en: "Milk", de: "Milch" },
  Nuts: { it: "Frutta a guscio", en: "Nuts", de: "Schalenfrüchte" },
  Celery: { it: "Sedano", en: "Celery", de: "Sellerie" },
  Mustard: { it: "Senape", en: "Mustard", de: "Senf" },
  Sesame: { it: "Sesamo", en: "Sesame", de: "Sesam" },
  Sulphites: { it: "Solfiti", en: "Sulphites", de: "Sulfite" },
  Lupin: { it: "Lupini", en: "Lupin", de: "Lupinen" },
  Molluscs: { it: "Molluschi", en: "Molluscs", de: "Weichtiere" },
};

export function translateAllergenName(name: string, lang: PrintLanguage): string {
  return ALLERGEN_TRANSLATIONS[name]?.[lang] ?? name;
}

interface TranslatableDish {
  name: string;
  description: string | null;
  name_en: string | null;
  description_en: string | null;
  name_de: string | null;
  description_de: string | null;
}

export function localizeDish(
  dish: TranslatableDish,
  lang: PrintLanguage
): { name: string; description: string | null } {
  if (lang === "en") {
    return { name: dish.name_en || dish.name, description: dish.description_en || dish.description };
  }
  if (lang === "de") {
    return { name: dish.name_de || dish.name, description: dish.description_de || dish.description };
  }
  return { name: dish.name, description: dish.description };
}
