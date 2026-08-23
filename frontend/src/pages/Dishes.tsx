import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Download, Upload } from "lucide-react";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { DishTable } from "../components/DishTable";
import { ApiError } from "../services/api";
import { dishesApi } from "../services/resources";
import { CATEGORY_LABELS, CATEGORY_ORDER, Dish, DishCategory, DishInput } from "../types";
import { parseCsv, toCsv } from "../utils/csv";

const CSV_HEADERS = [
  "id",
  "name",
  "description",
  "name_en",
  "description_en",
  "name_de",
  "description_de",
  "category",
  "price",
  "cost",
  "active",
];

export function Dishes() {
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<DishCategory | "">("");
  const [activeOnly, setActiveOnly] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<Dish | null>(null);
  const [importing, setImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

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

  function exportCsv() {
    const rows = dishes.map((dish) => [
      String(dish.id),
      dish.name,
      dish.description ?? "",
      dish.name_en ?? "",
      dish.description_en ?? "",
      dish.name_de ?? "",
      dish.description_de ?? "",
      dish.category,
      dish.price.toFixed(2),
      dish.cost.toFixed(2),
      String(dish.active),
    ]);
    const csv = toCsv(CSV_HEADERS, rows);
    const blob = new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `piatti-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  function triggerImport() {
    fileInputRef.current?.click();
  }

  async function handleImportFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    const text = await file.text();
    const rows = parseCsv(text);
    if (rows.length === 0) return;

    const [header, ...dataRows] = rows;
    const colIndex = (name: string) => header.findIndex((h) => h.trim().toLowerCase() === name);
    const idx = {
      id: colIndex("id"),
      name: colIndex("name"),
      description: colIndex("description"),
      name_en: colIndex("name_en"),
      description_en: colIndex("description_en"),
      name_de: colIndex("name_de"),
      description_de: colIndex("description_de"),
      category: colIndex("category"),
      price: colIndex("price"),
      cost: colIndex("cost"),
      active: colIndex("active"),
    };

    if (idx.name === -1 || idx.category === -1 || idx.price === -1 || idx.cost === -1) {
      setError("Il file CSV deve contenere almeno le colonne name, category, price e cost.");
      return;
    }

    const field = (row: string[], i: number) => (i >= 0 && i < row.length ? row[i].trim() : "");

    setImporting(true);
    setError(null);
    try {
      for (const row of dataRows) {
        const name = field(row, idx.name);
        if (!name) continue;
        const idValue = field(row, idx.id);
        const id = idValue ? Number(idValue) : NaN;
        const input: DishInput = {
          name,
          description: field(row, idx.description) || null,
          name_en: field(row, idx.name_en) || null,
          description_en: field(row, idx.description_en) || null,
          name_de: field(row, idx.name_de) || null,
          description_de: field(row, idx.description_de) || null,
          category: (field(row, idx.category) || "MAIN_COURSE") as DishCategory,
          price: Number(field(row, idx.price)) || 0,
          cost: Number(field(row, idx.cost)) || 0,
          active: field(row, idx.active).toLowerCase() !== "false",
          allergen_ids: [],
        };

        const existing = Number.isFinite(id) && dishes.some((d) => d.id === id);
        if (existing) {
          await dishesApi.update(id, input);
        } else {
          await dishesApi.create(input);
        }
      }
      load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Impossibile importare il file CSV.");
    } finally {
      setImporting(false);
    }
  }

  return (
    <div>
      <div className="page-header">
        <h1>Piatti</h1>
        <div className="btn-row">
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,text/csv"
            style={{ display: "none" }}
            onChange={handleImportFile}
          />
          <button className="btn btn-secondary" onClick={triggerImport} disabled={importing}>
            <Upload size={16} />
            {importing ? "Importazione..." : "Importa CSV"}
          </button>
          <button className="btn btn-secondary" onClick={exportCsv} disabled={dishes.length === 0}>
            <Download size={16} />
            Esporta CSV
          </button>
          <Link className="btn" to="/dishes/new">
            + Nuovo Piatto
          </Link>
        </div>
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
