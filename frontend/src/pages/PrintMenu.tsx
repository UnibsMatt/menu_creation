import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import "../styles/print.css";
import { menusApi, restaurantApi } from "../services/resources";
import { CATEGORY_LABELS_PLURAL, CATEGORY_ORDER, Menu, Restaurant } from "../types";

function formatDate(iso: string): string {
  return new Date(iso + "T00:00:00").toLocaleDateString(undefined, {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function PrintMenu() {
  const { id } = useParams();
  const [menu, setMenu] = useState<Menu | null>(null);
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([menusApi.get(Number(id)), restaurantApi.get()])
      .then(([m, r]) => {
        setMenu(m);
        setRestaurant(r);
      })
      .catch(() => setError("Unable to load this menu."))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="loading-state">Loading...</div>;
  if (error) return <div className="alert alert-error">{error}</div>;
  if (!menu || !restaurant) return null;

  return (
    <div className="print-page-outer">
      <div className="print-toolbar no-print">
        <Link className="btn btn-secondary" to={`/menus/${menu.id}`}>
          ← Back to Menu
        </Link>
        <div className="btn-row">
          <button className="btn" onClick={() => window.print()}>
            Print
          </button>
        </div>
      </div>

      <div className="a4-sheet">
        <div className="menu-header">
          {restaurant.image_url && <img src={restaurant.image_url} alt={restaurant.name} />}
          <div className="restaurant-name">{restaurant.name}</div>
          {restaurant.address && <div className="restaurant-meta">{restaurant.address}</div>}
          {(restaurant.phone || restaurant.website || restaurant.email) && (
            <div className="restaurant-meta">
              {[restaurant.phone, restaurant.website || restaurant.email]
                .filter(Boolean)
                .join(" · ")}
            </div>
          )}
          <div className="menu-title">{menu.title}</div>
          <div className="menu-date">{formatDate(menu.date)}</div>
        </div>

        {menu.dishes.length === 0 && <div className="menu-empty-note">No dishes selected for this menu.</div>}

        {CATEGORY_ORDER.map((category) => {
          const items = menu.dishes.filter((d) => d.dish.category === category);
          if (items.length === 0) return null;
          return (
            <div className="menu-category" key={category}>
              <h2>{CATEGORY_LABELS_PLURAL[category]}</h2>
              {items.map((item) => (
                <div className="menu-dish" key={item.dish_id}>
                  <div className="menu-dish-main">
                    <div className="menu-dish-name-row">
                      <span className="menu-dish-name">{item.dish.name}</span>
                      <span className="menu-dish-price">€{item.dish.price.toFixed(2)}</span>
                    </div>
                    {item.dish.description && (
                      <div className="menu-dish-description">{item.dish.description}</div>
                    )}
                    {item.dish.allergens.length > 0 && (
                      <div className="menu-dish-allergens">
                        Contains: {item.dish.allergens.map((a) => a.name).join(", ")}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}
