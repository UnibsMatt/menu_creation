import { api } from "./api";
import {
  Allergen,
  Dish,
  DishInput,
  Menu,
  MenuInput,
  MenuSummary,
  Restaurant,
  RestaurantInput,
} from "../types";

export const dishesApi = {
  list: (params?: { category?: string; active?: boolean; search?: string }) => {
    const query = new URLSearchParams();
    if (params?.category) query.set("category", params.category);
    if (params?.active !== undefined) query.set("active", String(params.active));
    if (params?.search) query.set("search", params.search);
    const qs = query.toString();
    return api.get<Dish[]>(`/api/dishes${qs ? `?${qs}` : ""}`);
  },
  get: (id: number) => api.get<Dish>(`/api/dishes/${id}`),
  create: (data: DishInput) => api.post<Dish>("/api/dishes", data),
  update: (id: number, data: DishInput) => api.put<Dish>(`/api/dishes/${id}`, data),
  remove: (id: number) => api.del<void>(`/api/dishes/${id}`),
};

export const allergensApi = {
  list: () => api.get<Allergen[]>("/api/allergens"),
};

export const menusApi = {
  list: (params?: { menu_type?: string }) => {
    const query = new URLSearchParams();
    if (params?.menu_type) query.set("menu_type", params.menu_type);
    const qs = query.toString();
    return api.get<MenuSummary[]>(`/api/menus${qs ? `?${qs}` : ""}`);
  },
  get: (id: number) => api.get<Menu>(`/api/menus/${id}`),
  getByDate: (date: string, menuType: string = "FOOD") =>
    api.get<Menu>(`/api/menus/date/${date}?menu_type=${menuType}`),
  create: (data: MenuInput) => api.post<Menu>("/api/menus", data),
  update: (id: number, data: MenuInput) => api.put<Menu>(`/api/menus/${id}`, data),
  remove: (id: number) => api.del<void>(`/api/menus/${id}`),
  copy: (id: number, targetDate: string, overwrite: boolean) =>
    api.post<Menu>(`/api/menus/${id}/copy`, { target_date: targetDate, overwrite }),
};

export const restaurantApi = {
  get: () => api.get<Restaurant>("/api/restaurant"),
  update: (data: RestaurantInput) => api.put<Restaurant>("/api/restaurant", data),
  uploadImage: (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    return api.upload<{ url: string }>("/api/uploads/image", formData);
  },
};
