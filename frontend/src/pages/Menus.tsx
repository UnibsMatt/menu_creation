import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { menusApi } from "../services/resources";
import { MENU_TYPE_LABELS, MenuSummary, MenuType } from "../types";

function formatDate(iso: string): string {
  return new Date(iso + "T00:00:00").toLocaleDateString(undefined, {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function Menus() {
  const [menus, setMenus] = useState<MenuSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [typeFilter, setTypeFilter] = useState<MenuType | "">("");

  useEffect(() => {
    menusApi
      .list()
      .then(setMenus)
      .catch(() => setError("Impossibile caricare i menu."))
      .finally(() => setLoading(false));
  }, []);

  const filtered = menus.filter((m) => !typeFilter || m.menu_type === typeFilter);

  return (
    <div>
      <div className="page-header">
        <h1>Menu Giornalieri</h1>
        <div className="btn-row">
          <Link className="btn" to="/menus/new">
            + Nuovo Menu
          </Link>
          <Link className="btn btn-secondary" to="/menus/new?type=BAR">
            + Nuovo Menu Bar
          </Link>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card">
        <div className="form-field" style={{ marginBottom: 0, maxWidth: "260px" }}>
          <label htmlFor="menu-type-filter">Tipo</label>
          <select
            id="menu-type-filter"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as MenuType | "")}
          >
            <option value="">Tutti</option>
            <option value="FOOD">Cucina</option>
            <option value="BAR">Bar</option>
          </select>
        </div>
      </div>

      <div className="card">
        {loading ? (
          <div className="loading-state">Caricamento menu...</div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            Nessun menu ancora. Crea il tuo primo menu giornaliero per iniziare.
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Data</th>
                  <th>Titolo</th>
                  <th>Tipo</th>
                  <th>Piatti</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((menu) => (
                  <tr key={menu.id}>
                    <td>{formatDate(menu.date)}</td>
                    <td>{menu.title}</td>
                    <td>
                      <span className={menu.menu_type === "BAR" ? "badge badge-muted" : "badge badge-success"}>
                        {MENU_TYPE_LABELS[menu.menu_type]}
                      </span>
                    </td>
                    <td>{menu.dish_count}</td>
                    <td>
                      <Link className="btn btn-secondary btn-sm" to={`/menus/${menu.id}`}>
                        Apri
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
