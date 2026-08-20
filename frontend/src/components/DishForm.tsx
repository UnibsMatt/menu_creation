import React, { useState } from "react";
import { AllergenSelect } from "./AllergenSelect";
import { Allergen, CATEGORY_LABELS, CATEGORY_ORDER, Dish, DishCategory, DishInput } from "../types";

interface DishFormProps {
  initial?: Dish;
  allergens: Allergen[];
  onSubmit: (data: DishInput) => Promise<void>;
  onCancel: () => void;
  submitLabel?: string;
}

export function DishForm({ initial, allergens, onSubmit, onCancel, submitLabel = "Save Dish" }: DishFormProps) {
  const [name, setName] = useState(initial?.name ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [category, setCategory] = useState<DishCategory>(initial?.category ?? "APPETIZER");
  const [price, setPrice] = useState(initial ? String(initial.price) : "");
  const [cost, setCost] = useState(initial ? String(initial.cost) : "");
  const [active, setActive] = useState(initial?.active ?? true);
  const [allergenIds, setAllergenIds] = useState<number[]>(
    initial?.allergens.map((a) => a.id) ?? []
  );
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const priceNumber = parseFloat(price);
  const costNumber = parseFloat(cost) || 0;
  const margin = !Number.isNaN(priceNumber) ? priceNumber - costNumber : null;
  const marginPct = margin !== null && priceNumber > 0 ? (margin / priceNumber) * 100 : null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError("Dish name is required.");
      return;
    }
    if (Number.isNaN(priceNumber) || priceNumber < 0) {
      setError("Please enter a valid price.");
      return;
    }

    setSaving(true);
    try {
      await onSubmit({
        name: name.trim(),
        description: description.trim() || null,
        category,
        price: Math.round(priceNumber * 100) / 100,
        cost: Math.round(costNumber * 100) / 100,
        active,
        allergen_ids: allergenIds,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save the dish. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card">
      {error && <div className="alert alert-error">{error}</div>}

      <div className="grid grid-2">
        <div className="form-field">
          <label htmlFor="dish-name">Name</label>
          <input
            id="dish-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>

        <div className="form-field">
          <label htmlFor="dish-category">Category</label>
          <select
            id="dish-category"
            value={category}
            onChange={(e) => setCategory(e.target.value as DishCategory)}
          >
            {CATEGORY_ORDER.map((c) => (
              <option key={c} value={c}>
                {CATEGORY_LABELS[c]}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="form-field">
        <label htmlFor="dish-description">Description</label>
        <textarea
          id="dish-description"
          value={description ?? ""}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Short description shown on the printed menu"
        />
      </div>

      <div className="grid grid-3">
        <div className="form-field">
          <label htmlFor="dish-price">Price (€)</label>
          <input
            id="dish-price"
            type="number"
            step="0.01"
            min="0"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            required
          />
        </div>

        <div className="form-field">
          <label htmlFor="dish-cost">Cost (€)</label>
          <input
            id="dish-cost"
            type="number"
            step="0.01"
            min="0"
            value={cost}
            onChange={(e) => setCost(e.target.value)}
          />
        </div>

        <div className="form-field">
          <label>Margin</label>
          <div style={{ paddingTop: "0.5rem" }}>
            {margin !== null ? (
              <span className={margin >= 0 ? "margin-positive" : "margin-negative"}>
                €{margin.toFixed(2)}
                {marginPct !== null ? ` (${marginPct.toFixed(1)}%)` : ""}
              </span>
            ) : (
              <span className="text-muted">—</span>
            )}
          </div>
        </div>
      </div>

      <div className="form-field">
        <label className="checkbox-row">
          <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} />
          Active (visible when building daily menus)
        </label>
      </div>

      <div className="form-field">
        <label>Allergens</label>
        <AllergenSelect allergens={allergens} selectedIds={allergenIds} onChange={setAllergenIds} />
      </div>

      <div className="form-actions">
        <button type="submit" className="btn" disabled={saving}>
          {saving ? "Saving..." : submitLabel}
        </button>
        <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={saving}>
          Cancel
        </button>
      </div>
    </form>
  );
}
