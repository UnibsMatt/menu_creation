import React, { useEffect, useRef, useState } from "react";
import { restaurantApi } from "../services/resources";
import { Restaurant, RestaurantInput } from "../types";

export function Settings() {
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [form, setForm] = useState<RestaurantInput | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    restaurantApi
      .get()
      .then((r) => {
        setRestaurant(r);
        setForm({
          name: r.name,
          address: r.address,
          phone: r.phone,
          email: r.email,
          website: r.website,
          description: r.description,
          image_url: r.image_url,
        });
      })
      .catch(() => setError("Impossibile caricare le impostazioni del ristorante."))
      .finally(() => setLoading(false));
  }, []);

  function updateField<K extends keyof RestaurantInput>(field: K, value: RestaurantInput[K]) {
    setForm((prev) => (prev ? { ...prev, [field]: value } : prev));
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const { url } = await restaurantApi.uploadImage(file);
      updateField("image_url", url);
    } catch {
      setError("Impossibile caricare l'immagine. Riprova.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    setError(null);
    setSuccess(null);
    setSaving(true);
    try {
      const updated = await restaurantApi.update(form);
      setRestaurant(updated);
      setSuccess("Impostazioni del ristorante salvate.");
    } catch {
      setError("Impossibile salvare le impostazioni del ristorante. Riprova.");
    } finally {
      setSaving(false);
    }
  }

  if (loading || !form) return <div className="loading-state">Caricamento...</div>;

  return (
    <div>
      <div className="page-header">
        <h1>Impostazioni Ristorante</h1>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <form className="card" onSubmit={handleSubmit}>
        <div className="grid grid-2">
          <div className="form-field">
            <label htmlFor="r-name">Nome del Ristorante</label>
            <input
              id="r-name"
              type="text"
              value={form.name}
              onChange={(e) => updateField("name", e.target.value)}
              required
            />
          </div>
          <div className="form-field">
            <label htmlFor="r-phone">Telefono</label>
            <input
              id="r-phone"
              type="text"
              value={form.phone ?? ""}
              onChange={(e) => updateField("phone", e.target.value)}
            />
          </div>
        </div>

        <div className="form-field">
          <label htmlFor="r-address">Indirizzo</label>
          <input
            id="r-address"
            type="text"
            value={form.address ?? ""}
            onChange={(e) => updateField("address", e.target.value)}
          />
        </div>

        <div className="grid grid-2">
          <div className="form-field">
            <label htmlFor="r-email">Email</label>
            <input
              id="r-email"
              type="email"
              value={form.email ?? ""}
              onChange={(e) => updateField("email", e.target.value)}
            />
          </div>
          <div className="form-field">
            <label htmlFor="r-website">Sito Web</label>
            <input
              id="r-website"
              type="text"
              value={form.website ?? ""}
              onChange={(e) => updateField("website", e.target.value)}
            />
          </div>
        </div>

        <div className="form-field">
          <label htmlFor="r-description">Breve Descrizione</label>
          <textarea
            id="r-description"
            value={form.description ?? ""}
            onChange={(e) => updateField("description", e.target.value)}
          />
        </div>

        <div className="form-field">
          <label>Immagine / Logo del Ristorante</label>
          {form.image_url && (
            <div style={{ marginBottom: "0.75rem" }}>
              <img
                src={form.image_url}
                alt="Ristorante"
                style={{ maxHeight: "120px", borderRadius: "var(--radius)", border: "1px solid var(--color-border)" }}
              />
            </div>
          )}
          <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageUpload} />
          {uploading && <div className="text-muted">Caricamento in corso...</div>}
          <div className="form-field" style={{ marginTop: "0.75rem" }}>
            <label htmlFor="r-image-url" className="text-muted" style={{ fontWeight: "normal" }}>
              Oppure incolla un URL immagine
            </label>
            <input
              id="r-image-url"
              type="url"
              value={form.image_url ?? ""}
              onChange={(e) => updateField("image_url", e.target.value)}
              placeholder="https://..."
            />
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn" disabled={saving}>
            {saving ? "Salvataggio..." : "Salva Impostazioni"}
          </button>
        </div>
      </form>
    </div>
  );
}
