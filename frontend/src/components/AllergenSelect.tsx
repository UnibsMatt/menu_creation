import React from "react";
import { Allergen } from "../types";
import { getAllergenIcon } from "../utils/allergenIcons";

interface AllergenSelectProps {
  allergens: Allergen[];
  selectedIds: number[];
  onChange: (ids: number[]) => void;
}

export function AllergenSelect({ allergens, selectedIds, onChange }: AllergenSelectProps) {
  function toggle(id: number) {
    if (selectedIds.includes(id)) {
      onChange(selectedIds.filter((existing) => existing !== id));
    } else {
      onChange([...selectedIds, id]);
    }
  }

  return (
    <div className="allergen-grid">
      {allergens.map((allergen) => (
        <label key={allergen.id} className="checkbox-row">
          <input
            type="checkbox"
            checked={selectedIds.includes(allergen.id)}
            onChange={() => toggle(allergen.id)}
          />
          <span aria-hidden="true">{getAllergenIcon(allergen.name)}</span> {allergen.name}
        </label>
      ))}
    </div>
  );
}
