import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { MenuDishSelector } from "../components/MenuDishSelector";
import { ApiError } from "../services/api";
import { dishesApi, menusApi } from "../services/resources";
import { Dish, MenuDishInputItem, MenuSummary } from "../types";

function todayIso(): string {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  const local = new Date(now.getTime() - offset * 60000);
  return local.toISOString().slice(0, 10);
}

export function MenuFormPage() {
  const { id } = useParams();
  const isNew = !id;
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [date, setDate] = useState(searchParams.get("date") || todayIso());
  const [title, setTitle] = useState("Daily Menu");
  const [selected, setSelected] = useState<MenuDishInputItem[]>([]);
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [previousMenus, setPreviousMenus] = useState<MenuSummary[]>([]);
  const [copySourceId, setCopySourceId] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (!dirty) return;
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);

  useEffect(() => {
    let cancelled = false;

    Promise.all([
      dishesApi.list({ active: true }),
      menusApi.list(),
      isNew ? Promise.resolve(null) : menusApi.get(Number(id)),
    ])
      .then(([allDishes, menuList, currentMenu]) => {
        if (cancelled) return;
        setDishes(allDishes);
        setPreviousMenus(menuList.filter((m) => isNew || m.id !== Number(id)));
        if (currentMenu) {
          setDate(currentMenu.date);
          setTitle(currentMenu.title);
          setSelected(
            currentMenu.dishes.map((d) => ({ dish_id: d.dish_id, display_order: d.display_order }))
          );
        }
      })
      .catch(() => !cancelled && setError("Unable to load menu data."))
      .finally(() => !cancelled && setLoading(false));

    return () => {
      cancelled = true;
    };
  }, [id, isNew]);

  const totalPrice = useMemo(() => {
    const dishById = new Map(dishes.map((d) => [d.id, d]));
    return selected.reduce((sum, s) => sum + (dishById.get(s.dish_id)?.price ?? 0), 0);
  }, [selected, dishes]);

  function handleSelectionChange(next: MenuDishInputItem[]) {
    setSelected(next);
    setDirty(true);
  }

  async function handleCopyFromPrevious(sourceId: string) {
    setCopySourceId(sourceId);
    if (!sourceId) return;
    try {
      const source = await menusApi.get(Number(sourceId));
      setSelected(
        source.dishes.map((d) => ({ dish_id: d.dish_id, display_order: d.display_order }))
      );
      setDirty(true);
    } catch {
      setError("Unable to load the selected menu to copy from.");
    }
  }

  async function handleSave() {
    setError(null);
    if (!date) {
      setError("Please choose a date for this menu.");
      return;
    }
    setSaving(true);
    try {
      const payload = { date, title: title.trim() || "Daily Menu", dish_ids: selected };
      const menu = isNew ? await menusApi.create(payload) : await menusApi.update(Number(id), payload);
      setDirty(false);
      navigate(`/menus/${menu.id}`, { state: { message: "Menu saved." } });
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        setError("A menu already exists for this date. Choose a different date.");
      } else {
        setError(err instanceof Error ? err.message : "Unable to save the menu. Please try again.");
      }
    } finally {
      setSaving(false);
    }
  }

  function handleCancel() {
    if (dirty && !window.confirm("You have unsaved changes. Discard them?")) {
      return;
    }
    navigate("/menus");
  }

  if (loading) {
    return <div className="loading-state">Loading...</div>;
  }

  return (
    <div>
      <div className="page-header">
        <h1>{isNew ? "New Daily Menu" : "Edit Daily Menu"}</h1>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card sticky-toolbar">
        <div className="grid grid-3">
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label htmlFor="menu-date">Date</label>
            <input
              id="menu-date"
              type="date"
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                setDirty(true);
              }}
            />
          </div>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label htmlFor="menu-title">Title</label>
            <input
              id="menu-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setDirty(true);
              }}
            />
          </div>
          {isNew && (
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label htmlFor="copy-source">Copy from previous menu</label>
              <select
                id="copy-source"
                value={copySourceId}
                onChange={(e) => handleCopyFromPrevious(e.target.value)}
              >
                <option value="">Select a menu...</option>
                {previousMenus.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.date} — {m.title} ({m.dish_count} dishes)
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div className="form-actions" style={{ marginTop: "1rem" }}>
          <button className="btn" onClick={handleSave} disabled={saving}>
            {saving ? "Saving..." : "Save Menu"}
          </button>
          <button className="btn btn-secondary" onClick={handleCancel} disabled={saving}>
            Cancel
          </button>
        </div>
      </div>

      <div className="card">
        {dishes.length === 0 ? (
          <div className="empty-state">
            No active dishes available. Add dishes in the Dishes section first.
          </div>
        ) : (
          <MenuDishSelector dishes={dishes} selected={selected} onChange={handleSelectionChange} />
        )}
      </div>

      <div className="card card-row">
        <div>
          <strong>Selected dishes: {selected.length}</strong>
          <div className="text-muted">Estimated total: €{totalPrice.toFixed(2)}</div>
        </div>
        <div className="btn-row">
          <button className="btn" onClick={handleSave} disabled={saving}>
            {saving ? "Saving..." : "Save Menu"}
          </button>
        </div>
      </div>
    </div>
  );
}
