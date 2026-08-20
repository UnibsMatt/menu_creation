import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { dishesApi, menusApi, restaurantApi } from "../services/resources";
import { ApiError } from "../services/api";
import { Menu, MenuSummary, Restaurant } from "../types";

function todayIso(): string {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  const local = new Date(now.getTime() - offset * 60000);
  return local.toISOString().slice(0, 10);
}

function formatDate(iso: string): string {
  return new Date(iso + "T00:00:00").toLocaleDateString(undefined, {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function Dashboard() {
  const [todayMenu, setTodayMenu] = useState<Menu | null | undefined>(undefined);
  const [recentMenus, setRecentMenus] = useState<MenuSummary[]>([]);
  const [dishCount, setDishCount] = useState<number | null>(null);
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [error, setError] = useState<string | null>(null);

  const today = todayIso();

  useEffect(() => {
    let cancelled = false;

    menusApi
      .getByDate(today)
      .then((menu) => !cancelled && setTodayMenu(menu))
      .catch((err) => {
        if (cancelled) return;
        if (err instanceof ApiError && err.status === 404) {
          setTodayMenu(null);
        } else {
          setError("Unable to load today's menu.");
        }
      });

    menusApi
      .list()
      .then((menus) => !cancelled && setRecentMenus(menus.slice(0, 6)))
      .catch(() => !cancelled && setError("Unable to load recent menus."));

    dishesApi
      .list()
      .then((dishes) => !cancelled && setDishCount(dishes.length))
      .catch(() => undefined);

    restaurantApi
      .get()
      .then((r) => !cancelled && setRestaurant(r))
      .catch(() => undefined);

    return () => {
      cancelled = true;
    };
  }, [today]);

  return (
    <div>
      <div className="page-header">
        <h1>Restaurant Menu</h1>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card">
        <h2 style={{ marginTop: 0 }}>Today's Menu</h2>
        <p className="text-muted">{formatDate(today)}</p>

        {todayMenu === undefined && <p className="text-muted">Loading...</p>}

        {todayMenu === null && (
          <>
            <p>No menu has been created for today yet.</p>
            <Link className="btn" to={`/menus/new?date=${today}`}>
              Create Today's Menu
            </Link>
          </>
        )}

        {todayMenu && (
          <>
            <p>{todayMenu.dishes.length} dishes selected</p>
            <div className="btn-row">
              <Link className="btn" to={`/menus/${todayMenu.id}`}>
                Open Menu
              </Link>
              <Link className="btn btn-secondary" to={`/print/menu/${todayMenu.id}`}>
                Print
              </Link>
            </div>
          </>
        )}
      </div>

      <div className="grid grid-3">
        <div className="card">
          <div className="text-muted">Dishes in Library</div>
          <div className="dashboard-stat">{dishCount ?? "—"}</div>
          <Link to="/dishes">Manage Dishes</Link>
        </div>
        <div className="card">
          <div className="text-muted">Restaurant</div>
          <div style={{ fontWeight: 700, fontSize: "1.1rem", margin: "0.4rem 0" }}>
            {restaurant?.name ?? "—"}
          </div>
          <Link to="/settings">Restaurant Settings</Link>
        </div>
        <div className="card">
          <div className="text-muted">Recent Menus</div>
          <div className="dashboard-stat">{recentMenus.length}</div>
          <Link to="/menus">View All Menus</Link>
        </div>
      </div>

      <div className="card">
        <h2 style={{ marginTop: 0 }}>Recent Menus</h2>
        {recentMenus.length === 0 && <p className="text-muted">No menus created yet.</p>}
        {recentMenus.map((menu) => (
          <div className="card-row" key={menu.id} style={{ padding: "0.5rem 0", borderBottom: "1px solid #f0ece6" }}>
            <div>
              <strong>{formatDate(menu.date)}</strong>{" "}
              <span className="text-muted">{menu.title}</span>
              <span className="text-muted"> · {menu.dish_count} dishes</span>
            </div>
            <Link className="btn btn-secondary btn-sm" to={`/menus/${menu.id}`}>
              Open
            </Link>
          </div>
        ))}
      </div>

      <div className="btn-row">
        <Link className="btn btn-secondary" to="/dishes">
          Manage Dishes
        </Link>
        <Link className="btn btn-secondary" to="/settings">
          Restaurant Settings
        </Link>
      </div>
    </div>
  );
}
