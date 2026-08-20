import React from "react";
import { useNavigate } from "react-router-dom";
import { CATEGORY_LABELS, Dish } from "../types";

interface DishTableProps {
  dishes: Dish[];
  onDelete: (dish: Dish) => void;
}

export function DishTable({ dishes, onDelete }: DishTableProps) {
  const navigate = useNavigate();

  if (dishes.length === 0) {
    return <div className="empty-state">No dishes match your filters yet.</div>;
  }

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Category</th>
            <th>Price</th>
            <th>Cost</th>
            <th>Margin</th>
            <th>Allergens</th>
            <th>Status</th>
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
                  {dish.allergens.length > 0
                    ? dish.allergens.map((a) => a.name).join(", ")
                    : <span className="text-muted">None</span>}
                </td>
                <td>
                  <span className={dish.active ? "badge badge-success" : "badge badge-muted"}>
                    {dish.active ? "Active" : "Inactive"}
                  </span>
                </td>
                <td>
                  <div className="btn-row">
                    <button className="btn btn-secondary btn-sm" onClick={() => navigate(`/dishes/${dish.id}/edit`)}>
                      Edit
                    </button>
                    <button className="btn btn-danger btn-sm" onClick={() => onDelete(dish)}>
                      Delete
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
