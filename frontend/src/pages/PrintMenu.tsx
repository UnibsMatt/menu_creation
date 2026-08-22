import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import "../styles/print.css";
import { menusApi, restaurantApi } from "../services/resources";
import { categoriesForMenuType, Menu, Restaurant, Allergen } from "../types";
import { getAllergenIcon } from "../utils/allergenIcons";
import {
  CATEGORY_LABELS_PLURAL_I18N,
  PRINT_LANGUAGES,
  PRINT_LANGUAGE_STORAGE_KEY,
  PrintLanguage,
  UI_STRINGS,
  localizeDish,
  translateAllergenName,
} from "../i18n/menuTranslations";

function getInitialLanguage(): PrintLanguage {
  const stored = localStorage.getItem(PRINT_LANGUAGE_STORAGE_KEY);
  if (stored === "it" || stored === "en" || stored === "de") return stored;
  return "it";
}

export function PrintMenu() {
  const { id } = useParams();
  const [menu, setMenu] = useState<Menu | null>(null);
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lang, setLang] = useState<PrintLanguage>(getInitialLanguage);

  useEffect(() => {
    Promise.all([menusApi.get(Number(id)), restaurantApi.get()])
      .then(([m, r]) => {
        setMenu(m);
        setRestaurant(r);
      })
      .catch(() => setError("Impossibile caricare questo menu."))
      .finally(() => setLoading(false));
  }, [id]);

  function changeLanguage(next: PrintLanguage) {
    setLang(next);
    localStorage.setItem(PRINT_LANGUAGE_STORAGE_KEY, next);
  }

  if (loading) return <div className="loading-state">Loading...</div>;
  if (error) return <div className="alert alert-error">{error}</div>;
  if (!menu || !restaurant) return null;

  const t = UI_STRINGS[lang];

  const usedAllergens = new Map<number, Allergen>();
  menu.dishes.forEach((item) => {
    item.dish.allergens.forEach((a) => usedAllergens.set(a.id, a));
  });
  const legend = Array.from(usedAllergens.values()).sort((a, b) => a.name.localeCompare(b.name));

  return (
    <div className="print-page-outer">
      <div className="print-toolbar no-print">
        <Link className="btn btn-secondary" to={`/menus/${menu.id}`}>
          {t.backToMenu}
        </Link>
        <div className="btn-row">
          <div className="print-language-switcher" role="group" aria-label={t.language}>
            {PRINT_LANGUAGES.map((option) => (
              <button
                key={option.code}
                type="button"
                className={`print-language-btn${lang === option.code ? " active" : ""}`}
                onClick={() => changeLanguage(option.code)}
              >
                {option.label}
              </button>
            ))}
          </div>
          <button className="btn" onClick={() => window.print()}>
            {t.print}
          </button>
        </div>
      </div>

      <div className="a4-sheet">
        <div className="menu-header">
          <div className="restaurant-title-row">
            {restaurant.image_url && <img src={restaurant.image_url} alt={restaurant.name} />}
            <div>

            <div className="restaurant-name">{restaurant.name}</div>
            {restaurant.address && <div className="restaurant-meta">{restaurant.address}</div>}
          {(restaurant.phone || restaurant.website || restaurant.email) && (
            <div className="restaurant-meta">
              {[restaurant.phone, restaurant.website || restaurant.email]
                .filter(Boolean)
                .join(" · ")}
            </div>
          )}
            </div>
          
          </div>
          
        </div>

        {menu.dishes.length === 0 && <div className="menu-empty-note">{t.noDishes}</div>}

        {categoriesForMenuType(menu.menu_type).map((category) => {
          const items = menu.dishes.filter((d) => d.dish.category === category);
          if (items.length === 0) return null;
          return (
            <div className="menu-category" key={category}>
              <h2>{CATEGORY_LABELS_PLURAL_I18N[lang][category]}</h2>
              <div
                className={
                  category === "SIDE" || category === "DESSERT" || category === "BAR"
                    ? "menu-dish-list menu-dish-list-compact"
                    : "menu-dish-list"
                }
              >
                {items.map((item) => {
                  const localized = localizeDish(item.dish, lang);
                  return (
                  <div className="menu-dish" key={item.dish_id}>
                    <div className="menu-dish-main">
                      <div className="menu-dish-name-row">
                        <span className="menu-dish-name">{localized.name}</span>
                        <span className="menu-dish-price">€{item.dish.price.toFixed(2)}</span>
                      </div>
                      {localized.description && (
                        <div className="menu-dish-description">{localized.description}</div>
                      )}
                      {item.dish.allergens.length > 0 && (
                        <div className="menu-dish-allergens">
                          {item.dish.allergens.map((a) => (
                            <span
                              key={a.id}
                              title={translateAllergenName(a.name, lang)}
                              aria-label={translateAllergenName(a.name, lang)}
                            >
                              {getAllergenIcon(a.name)}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                  );
                })}
              </div>
            </div>
          );
        })}

        {legend.length > 0 && (
          <div className="menu-allergen-legend">
            <h2>{t.allergensTitle}</h2>
            <div className="menu-allergen-legend-grid">
              {legend.map((a) => (
                <div className="menu-allergen-legend-item" key={a.id}>
                  <span className="menu-allergen-legend-icon" aria-hidden="true">
                    {getAllergenIcon(a.name)}
                  </span>
                  <span>{translateAllergenName(a.name, lang)}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
