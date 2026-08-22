export type DishCategory = "APPETIZER" | "MAIN_COURSE" | "SIDE" | "DESSERT" | "BAR";

export const CATEGORY_ORDER: DishCategory[] = [
  "APPETIZER",
  "MAIN_COURSE",
  "SIDE",
  "DESSERT",
  "BAR",
];

export const CATEGORY_LABELS: Record<DishCategory, string> = {
  APPETIZER: "Antipasto",
  MAIN_COURSE: "Piatto Principale",
  SIDE: "Contorno",
  DESSERT: "Dolce",
  BAR: "Bar",
};

export const CATEGORY_LABELS_PLURAL: Record<DishCategory, string> = {
  APPETIZER: "Antipasti",
  MAIN_COURSE: "Piatti Principali",
  SIDE: "Contorni",
  DESSERT: "Dolci",
  BAR: "Bar",
};

export type MenuType = "FOOD" | "BAR";

export const MENU_TYPE_LABELS: Record<MenuType, string> = {
  FOOD: "Cucina",
  BAR: "Bar",
};

export const FOOD_CATEGORY_ORDER: DishCategory[] = CATEGORY_ORDER.filter((c) => c !== "BAR");
export const BAR_CATEGORY_ORDER: DishCategory[] = ["BAR"];

export function categoriesForMenuType(menuType: MenuType): DishCategory[] {
  return menuType === "BAR" ? BAR_CATEGORY_ORDER : FOOD_CATEGORY_ORDER;
}

export interface Allergen {
  id: number;
  name: string;
}

export interface Dish {
  id: number;
  name: string;
  description: string | null;
  name_en: string | null;
  description_en: string | null;
  name_de: string | null;
  description_de: string | null;
  category: DishCategory;
  price: number;
  cost: number;
  active: boolean;
  created_at: string;
  updated_at: string;
  allergens: Allergen[];
}

export interface DishInput {
  name: string;
  description: string | null;
  name_en: string | null;
  description_en: string | null;
  name_de: string | null;
  description_de: string | null;
  category: DishCategory;
  price: number;
  cost: number;
  active: boolean;
  allergen_ids: number[];
}

export interface MenuDishEntry {
  dish_id: number;
  display_order: number;
  dish: Dish;
}

export interface Menu {
  id: number;
  date: string;
  title: string;
  menu_type: MenuType;
  created_at: string;
  updated_at: string;
  dishes: MenuDishEntry[];
}

export interface MenuSummary {
  id: number;
  date: string;
  title: string;
  menu_type: MenuType;
  dish_count: number;
}

export interface MenuDishInputItem {
  dish_id: number;
  display_order: number;
}

export interface MenuInput {
  date: string;
  title: string;
  menu_type: MenuType;
  dish_ids: MenuDishInputItem[];
}

export interface Restaurant {
  id: number;
  name: string;
  address: string | null;
  phone: string | null;
  email: string | null;
  website: string | null;
  description: string | null;
  image_url: string | null;
}

export interface RestaurantInput {
  name: string;
  address: string | null;
  phone: string | null;
  email: string | null;
  website: string | null;
  description: string | null;
  image_url: string | null;
}
