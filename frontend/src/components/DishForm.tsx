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

export function DishForm({ initial, allergens, onSubmit, onCancel, submitLabel = "Salva Piatto" }: DishFormProps) {
  const [name, setName] = useState(initial?.name ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [nameEn, setNameEn] = useState(initial?.name_en ?? "");
  const [descriptionEn, setDescriptionEn] = useState(initial?.description_en ?? "");
  const [nameDe, setNameDe] = useState(initial?.name_de ?? "");
  const [descriptionDe, setDescriptionDe] = useState(initial?.description_de ?? "");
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
      setError("Il nome del piatto è obbligatorio.");
      return;
    }
    if (Number.isNaN(priceNumber) || priceNumber < 0) {
      setError("Inserisci un prezzo valido.");
      return;
    }

    setSaving(true);
    try {
      await onSubmit({
        name: name.trim(),
        description: description.trim() || null,
        name_en: nameEn.trim() || null,
        description_en: descriptionEn.trim() || null,
        name_de: nameDe.trim() || null,
        description_de: descriptionDe.trim() || null,
        category,
        price: Math.round(priceNumber * 100) / 100,
        cost: Math.round(costNumber * 100) / 100,
        active,
        allergen_ids: allergenIds,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Impossibile salvare il piatto. Riprova.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card">
      {error && <div className="alert alert-error">{error}</div>}

      <div className="grid grid-2">
        <div className="form-field">
          <label htmlFor="dish-name">Nome</label>
          <input
            id="dish-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>

        <div className="form-field">
          <label htmlFor="dish-category">Categoria</label>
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
        <label htmlFor="dish-description">Descrizione (Italiano)</label>
        <textarea
          id="dish-description"
          value={description ?? ""}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Breve descrizione mostrata sul menu stampato"
        />
      </div>

      <fieldset className="dish-form-translations">
        <legend>Traduzioni (opzionale — se lasciato vuoto verrà usato l'italiano)</legend>

        <div className="grid grid-2">
          <div className="form-field">
            <label htmlFor="dish-name-en">Nome (Inglese)</label>
            <input id="dish-name-en" type="text" value={nameEn} onChange={(e) => setNameEn(e.target.value)} />
          </div>
          <div className="form-field">
            <label htmlFor="dish-name-de">Nome (Tedesco)</label>
            <input id="dish-name-de" type="text" value={nameDe} onChange={(e) => setNameDe(e.target.value)} />
          </div>
        </div>

        <div className="grid grid-2">
          <div className="form-field">
            <label htmlFor="dish-description-en">Descrizione (Inglese)</label>
            <textarea
              id="dish-description-en"
              value={descriptionEn}
              onChange={(e) => setDescriptionEn(e.target.value)}
            />
          </div>
          <div className="form-field">
            <label htmlFor="dish-description-de">Descrizione (Tedesco)</label>
            <textarea
              id="dish-description-de"
              value={descriptionDe}
              onChange={(e) => setDescriptionDe(e.target.value)}
            />
          </div>
        </div>
      </fieldset>

      <div className="grid grid-3">
        <div className="form-field">
          <label htmlFor="dish-price">Prezzo (€)</label>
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
          <label htmlFor="dish-cost">Costo (€)</label>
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
          <label>Margine</label>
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
          Attivo (visibile nella creazione dei menu giornalieri)
        </label>
      </div>

      <div className="form-field">
        <label>Allergeni</label>
        <AllergenSelect allergens={allergens} selectedIds={allergenIds} onChange={setAllergenIds} />
      </div>

      <div className="form-actions">
        <button type="submit" className="btn" disabled={saving}>
          {saving ? "Salvataggio..." : submitLabel}
        </button>
        <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={saving}>
          Annulla
        </button>
      </div>
    </form>
  );
}
