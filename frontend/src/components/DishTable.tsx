import React from "react";
import { useNavigate } from "react-router-dom";
import { Pencil, Trash2 } from "lucide-react";
import { CATEGORY_LABELS, Dish } from "../types";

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
            <th>Stato</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {dishes.map((dish) => (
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
              <td>
                <span className={dish.active ? "badge badge-success" : "badge badge-muted"}>
                  {dish.active ? "Attivo" : "Non attivo"}
                </span>
              </td>
              <td>
                <div className="btn-row">
                  <button
                    className="btn btn-secondary btn-sm btn-icon"
                    title="Modifica"
                    aria-label="Modifica"
                    onClick={() => navigate(`/dishes/${dish.id}/edit`)}
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    className="btn btn-danger btn-sm btn-icon"
                    title="Elimina"
                    aria-label="Elimina"
                    onClick={() => onDelete(dish)}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
