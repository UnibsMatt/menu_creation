import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { DishTable } from "../components/DishTable";
import { ApiError } from "../services/api";
import { dishesApi } from "../services/resources";
import { CATEGORY_LABELS, CATEGORY_ORDER, Dish, DishCategory } from "../types";

export function Dishes() {
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<DishCategory | "">("");
  const [activeOnly, setActiveOnly] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<Dish | null>(null);

  function load() {
    setLoading(true);
    setError(null);
    dishesApi
      .list()
      .then(setDishes)
      .catch(() => setError("Impossibile caricare i piatti."))
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  const filtered = dishes.filter((dish) => {
    if (category && dish.category !== category) return false;
    if (activeOnly && !dish.active) return false;
    if (search && !dish.name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  async function confirmDelete() {
    if (!pendingDelete) return;
    try {
      await dishesApi.remove(pendingDelete.id);
      setDishes((prev) => prev.filter((d) => d.id !== pendingDelete.id));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Impossibile eliminare il piatto. Riprova.");
    } finally {
      setPendingDelete(null);
    }
  }

  return (
    <div>
      <div className="page-header">
        <h1>Piatti</h1>
        <Link className="btn" to="/dishes/new">
          + Nuovo Piatto
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card">
        <div className="grid grid-3">
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label htmlFor="search">Cerca</label>
            <input
              id="search"
              type="text"
              placeholder="Cerca per nome..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label htmlFor="category-filter">Categoria</label>
            <select
              id="category-filter"
              value={category}
              onChange={(e) => setCategory(e.target.value as DishCategory | "")}
            >
              <option value="">Tutte le categorie</option>
              {CATEGORY_ORDER.map((c) => (
                <option key={c} value={c}>
                  {CATEGORY_LABELS[c]}
                </option>
              ))}
            </select>
          </div>
          <div className="form-field" style={{ marginBottom: 0, display: "flex", alignItems: "flex-end" }}>
            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={activeOnly}
                onChange={(e) => setActiveOnly(e.target.checked)}
              />
              Solo attivi
            </label>
          </div>
        </div>
      </div>

      <div className="card">
        {loading ? (
          <div className="loading-state">Caricamento piatti...</div>
        ) : (
          <DishTable dishes={filtered} onDelete={setPendingDelete} />
        )}
      </div>

      {pendingDelete && (
        <ConfirmDialog
          title="Elimina Piatto"
          message={`Sei sicuro di voler eliminare "${pendingDelete.name}"? Questa azione non può essere annullata.`}
          confirmLabel="Elimina"
          danger
          onConfirm={confirmDelete}
          onCancel={() => setPendingDelete(null)}
        />
      )}
    </div>
  );
}
