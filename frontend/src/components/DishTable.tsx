import React from "react";
import { useNavigate } from "react-router-dom";
import { CATEGORY_LABELS, Dish } from "../types";
import { getAllergenIcon } from "../utils/allergenIcons";

interface DishTableProps {
  dishes: Dish[];
  onDelete: (dish: Dish) => void;
}

export function DishTable({ dishes, onDelete }: DishTableProps) {
  const navigate = useNavigate();

  if (dishes.length === 0) {
    return <div className="empty-state">Nessun piatto corrisponde ai filtri selezionati.</div>;
  }

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Nome</th>
            <th>Categoria</th>
            <th>Prezzo</th>
            <th>Costo</th>
            <th>Margine</th>
            <th>Allergeni</th>
            <th>Stato</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {dishes.map((dish) => {
            const margin = dish.price - dish.cost;
            const marginPct = dish.price > 0 ? (margin / dish.price) * 100 : 0;
            return (
              <tr key={dish.id}>
                <td>
                  <strong>{dish.name}</strong>
                  {dish.description && (
                    <div className="text-muted" style={{ fontSize: "0.82rem" }}>
                      {dish.description}
                    </div>
                  )}
                </td>
                <td>{CATEGORY_LABELS[dish.category]}</td>
                <td>€{dish.price.toFixed(2)}</td>
                <td>€{dish.cost.toFixed(2)}</td>
                <td className={margin >= 0 ? "margin-positive" : "margin-negative"}>
                  €{margin.toFixed(2)} ({marginPct.toFixed(0)}%)
                </td>
                <td>
                  {dish.allergens.length > 0 ? (
                    <span className="allergen-icons">
                      {dish.allergens.map((a) => (
                        <span key={a.id} title={a.name} aria-label={a.name}>
                          {getAllergenIcon(a.name)}
                        </span>
                      ))}
                    </span>
                  ) : (
                    <span className="text-muted">Nessuno</span>
                  )}
                </td>
                <td>
                  <span className={dish.active ? "badge badge-success" : "badge badge-muted"}>
                    {dish.active ? "Attivo" : "Non attivo"}
                  </span>
                </td>
                <td>
                  <div className="btn-row">
                    <button className="btn btn-secondary btn-sm" onClick={() => navigate(`/dishes/${dish.id}/edit`)}>
                      Modifica
                    </button>
                    <button className="btn btn-danger btn-sm" onClick={() => onDelete(dish)}>
                      Elimina
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
