import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { MenuDishSelector } from "../components/MenuDishSelector";
import { ApiError } from "../services/api";
import { dishesApi, menusApi } from "../services/resources";
import { categoriesForMenuType, Dish, MenuDishInputItem, MenuSummary, MenuType } from "../types";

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

  const initialMenuType: MenuType = searchParams.get("type") === "BAR" ? "BAR" : "FOOD";

  const [date, setDate] = useState(searchParams.get("date") || todayIso());
  const [menuType, setMenuType] = useState<MenuType>(initialMenuType);
  const [title, setTitle] = useState(initialMenuType === "BAR" ? "Menu Bar" : "Menu Giornaliero");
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
        const effectiveType = currentMenu?.menu_type ?? menuType;
        setDishes(allDishes);
        setPreviousMenus(
          menuList.filter((m) => (isNew || m.id !== Number(id)) && m.menu_type === effectiveType)
        );
        if (currentMenu) {
          setMenuType(currentMenu.menu_type);
          setDate(currentMenu.date);
          setTitle(currentMenu.title);
          setSelected(
            currentMenu.dishes.map((d) => ({ dish_id: d.dish_id, display_order: d.display_order }))
          );
        }
      })
      .catch(() => !cancelled && setError("Impossibile caricare i dati del menu."))
      .finally(() => !cancelled && setLoading(false));

    return () => {
      cancelled = true;
    };
  }, [id, isNew]);

  const totalPrice = useMemo(() => {
    const dishById = new Map(dishes.map((d) => [d.id, d]));
    return selected.reduce((sum, s) => sum + (dishById.get(s.dish_id)?.price ?? 0), 0);
  }, [selected, dishes]);

  const menuCategories = useMemo(() => categoriesForMenuType(menuType), [menuType]);
  const visibleDishes = useMemo(
    () => dishes.filter((d) => menuCategories.includes(d.category)),
    [dishes, menuCategories]
  );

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
      setError("Impossibile caricare il menu selezionato da copiare.");
    }
  }

  async function handleSave() {
    setError(null);
    if (!date) {
      setError("Scegli una data per questo menu.");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        date,
        title: title.trim() || (menuType === "BAR" ? "Menu Bar" : "Menu Giornaliero"),
        menu_type: menuType,
        dish_ids: selected,
      };
      const menu = isNew ? await menusApi.create(payload) : await menusApi.update(Number(id), payload);
      setDirty(false);
      navigate(`/menus/${menu.id}`, { state: { message: "Menu salvato." } });
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        setError("Esiste già un menu per questa data. Scegli una data diversa.");
      } else {
        setError(err instanceof Error ? err.message : "Impossibile salvare il menu. Riprova.");
      }
    } finally {
      setSaving(false);
    }
  }

  function handleCancel() {
    if (dirty && !window.confirm("Ci sono modifiche non salvate. Vuoi scartarle?")) {
      return;
    }
    navigate("/menus");
  }

  if (loading) {
    return <div className="loading-state">Caricamento...</div>;
  }

  return (
    <div>
      <div className="page-header">
        <h1>
          {isNew
            ? menuType === "BAR"
              ? "Nuovo Menu Bar"
              : "Nuovo Menu Giornaliero"
            : menuType === "BAR"
            ? "Modifica Menu Bar"
            : "Modifica Menu Giornaliero"}
        </h1>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card sticky-toolbar">
        <div className="grid grid-3">
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label htmlFor="menu-date">Data</label>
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
            <label htmlFor="menu-title">Titolo</label>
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
          {isNew ? (
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label htmlFor="menu-type">Tipo di Menu</label>
              <select
                id="menu-type"
                value={menuType}
                onChange={(e) => {
                  const nextType = e.target.value as MenuType;
                  setMenuType(nextType);
                  setSelected([]);
                  if (!title.trim() || title === "Menu Giornaliero" || title === "Menu Bar") {
                    setTitle(nextType === "BAR" ? "Menu Bar" : "Menu Giornaliero");
                  }
                  setDirty(true);
                }}
              >
                <option value="FOOD">Cucina</option>
                <option value="BAR">Bar</option>
              </select>
            </div>
          ) : (
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Tipo di Menu</label>
              <div style={{ paddingTop: "0.5rem" }}>{menuType === "BAR" ? "Bar" : "Cucina"}</div>
            </div>
          )}
          {isNew && (
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label htmlFor="copy-source">Copia da un menu precedente</label>
              <select
                id="copy-source"
                value={copySourceId}
                onChange={(e) => handleCopyFromPrevious(e.target.value)}
              >
                <option value="">Seleziona un menu...</option>
                {previousMenus.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.date} — {m.title} ({m.dish_count} piatti)
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div className="form-actions" style={{ marginTop: "1rem" }}>
          <button className="btn" onClick={handleSave} disabled={saving}>
            {saving ? "Salvataggio..." : "Salva Menu"}
          </button>
          <button className="btn btn-secondary" onClick={handleCancel} disabled={saving}>
            Annulla
          </button>
        </div>
      </div>

      <div className="card">
        {visibleDishes.length === 0 ? (
          <div className="empty-state">
            {menuType === "BAR"
              ? "Nessun piatto Bar attivo disponibile. Aggiungi prima dei piatti con categoria Bar nella sezione Piatti."
              : "Nessun piatto attivo disponibile. Aggiungi prima dei piatti nella sezione Piatti."}
          </div>
        ) : (
          <MenuDishSelector
            dishes={visibleDishes}
            selected={selected}
            onChange={handleSelectionChange}
            categories={menuCategories}
          />
        )}
      </div>

      <div className="card card-row">
        <div>
          <strong>Piatti selezionati: {selected.length}</strong>
          <div className="text-muted">Totale stimato: €{totalPrice.toFixed(2)}</div>
        </div>
        <div className="btn-row">
          <button className="btn" onClick={handleSave} disabled={saving}>
            {saving ? "Salvataggio..." : "Salva Menu"}
          </button>
        </div>
      </div>
    </div>
  );
}
