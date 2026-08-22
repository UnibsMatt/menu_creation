import React from "react";
import {
  CATEGORY_LABELS_PLURAL,
  CATEGORY_ORDER,
  Dish,
  DishCategory,
  MenuDishInputItem,
} from "../types";

interface MenuDishSelectorProps {
  dishes: Dish[];
  selected: MenuDishInputItem[];
  onChange: (selected: MenuDishInputItem[]) => void;
  categories?: DishCategory[];
}

export function MenuDishSelector({
  dishes,
  selected,
  onChange,
  categories = CATEGORY_ORDER,
}: MenuDishSelectorProps) {
  const dishById = new Map(dishes.map((d) => [d.id, d]));
  const selectedIds = new Set(selected.map((s) => s.dish_id));

  function toggle(dish: Dish) {
    if (selectedIds.has(dish.id)) {
      onChange(selected.filter((s) => s.dish_id !== dish.id));
    } else {
      const maxOrder = selected.reduce((max, s) => Math.max(max, s.display_order), -1);
      onChange([...selected, { dish_id: dish.id, display_order: maxOrder + 1 }]);
    }
  }

  function move(dish: Dish, direction: -1 | 1) {
    const categoryDishIds = selected
      .filter((s) => dishById.get(s.dish_id)?.category === dish.category)
      .sort((a, b) => a.display_order - b.display_order)
      .map((s) => s.dish_id);

    const index = categoryDishIds.indexOf(dish.id);
    const swapIndex = index + direction;
    if (index === -1 || swapIndex < 0 || swapIndex >= categoryDishIds.length) return;

    const otherId = categoryDishIds[swapIndex];
    const current = selected.find((s) => s.dish_id === dish.id)!;
    const other = selected.find((s) => s.dish_id === otherId)!;

    onChange(
      selected.map((s) => {
        if (s.dish_id === current.dish_id) return { ...s, display_order: other.display_order };
        if (s.dish_id === other.dish_id) return { ...s, display_order: current.display_order };
        return s;
      })
    );
  }

  return (
    <div>
      {categories.map((category) => {
        const categoryDishes = dishes.filter((d) => d.category === category);
        if (categoryDishes.length === 0) return null;

        const selectedInCategory = categoryDishes
          .filter((d) => selectedIds.has(d.id))
          .sort((a, b) => {
            const orderA = selected.find((s) => s.dish_id === a.id)?.display_order ?? 0;
            const orderB = selected.find((s) => s.dish_id === b.id)?.display_order ?? 0;
            return orderA - orderB;
          });
        const unselectedInCategory = categoryDishes
          .filter((d) => !selectedIds.has(d.id))
          .sort((a, b) => a.name.localeCompare(b.name));

        return (
          <div className="category-block" key={category}>
            <h3>{CATEGORY_LABELS_PLURAL[category].toUpperCase()}</h3>

            {selectedInCategory.map((dish, idx) => (
              <div className="menu-dish-row" key={dish.id}>
                <div className="order-controls">
                  <button
                    type="button"
                    onClick={() => move(dish, -1)}
                    disabled={idx === 0}
                    aria-label="Sposta su"
                  >
                    ▲
                  </button>
                  <button
                    type="button"
                    onClick={() => move(dish, 1)}
                    disabled={idx === selectedInCategory.length - 1}
                    aria-label="Sposta giù"
                  >
                    ▼
                  </button>
                </div>
                <label className="checkbox-row" style={{ flex: 1 }}>
                  <input type="checkbox" checked onChange={() => toggle(dish)} />
                  <span className="dish-name">
                    {idx + 1}. {dish.name}
                  </span>
                </label>
                <span className="dish-price">€{dish.price.toFixed(2)}</span>
              </div>
            ))}

            {unselectedInCategory.map((dish) => (
              <div className="menu-dish-row" key={dish.id}>
                <div className="order-controls" style={{ visibility: "hidden" }}>
                  <button type="button" tabIndex={-1}>▲</button>
                  <button type="button" tabIndex={-1}>▼</button>
                </div>
                <label className="checkbox-row" style={{ flex: 1 }}>
                  <input type="checkbox" checked={false} onChange={() => toggle(dish)} />
                  <span className="dish-name text-muted">{dish.name}</span>
                </label>
                <span className="dish-price">€{dish.price.toFixed(2)}</span>
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
}
