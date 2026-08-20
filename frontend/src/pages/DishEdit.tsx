import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { DishForm } from "../components/DishForm";
import { allergensApi, dishesApi } from "../services/resources";
import { Allergen, Dish, DishInput } from "../types";

export function DishEdit() {
  const { id } = useParams();
  const isNew = !id;
  const navigate = useNavigate();

  const [dish, setDish] = useState<Dish | null>(null);
  const [allergens, setAllergens] = useState<Allergen[]>([]);
  const [loading, setLoading] = useState(!isNew);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    allergensApi.list().then(setAllergens).catch(() => setError("Unable to load allergens."));
  }, []);

  useEffect(() => {
    if (isNew) return;
    dishesApi
      .get(Number(id))
      .then(setDish)
      .catch(() => setError("Unable to load this dish."))
      .finally(() => setLoading(false));
  }, [id, isNew]);

  async function handleSubmit(data: DishInput) {
    if (isNew) {
      const created = await dishesApi.create(data);
      navigate(`/dishes`, { state: { message: `"${created.name}" was created.` } });
    } else {
      const updated = await dishesApi.update(Number(id), data);
      navigate(`/dishes`, { state: { message: `"${updated.name}" was updated.` } });
    }
  }

  return (
    <div>
      <div className="page-header">
        <h1>{isNew ? "New Dish" : "Edit Dish"}</h1>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="loading-state">Loading...</div>
      ) : (
        <DishForm
          initial={dish ?? undefined}
          allergens={allergens}
          onSubmit={handleSubmit}
          onCancel={() => navigate("/dishes")}
          submitLabel={isNew ? "Create Dish" : "Save Changes"}
        />
      )}
    </div>
  );
}
