import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { menusApi } from "../services/resources";
import { MenuSummary } from "../types";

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

  useEffect(() => {
    menusApi
      .list()
      .then(setMenus)
      .catch(() => setError("Impossibile caricare i menu."))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="page-header">
        <h1>Menu Giornalieri</h1>
        <Link className="btn" to="/menus/new">
          + Nuovo Menu
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card">
        {loading ? (
          <div className="loading-state">Caricamento menu...</div>
        ) : menus.length === 0 ? (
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
                  <th>Piatti</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {menus.map((menu) => (
                  <tr key={menu.id}>
                    <td>{formatDate(menu.date)}</td>
                    <td>{menu.title}</td>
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
