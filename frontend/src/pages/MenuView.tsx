import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { ApiError } from "../services/api";
import { menusApi } from "../services/resources";
import { categoriesForMenuType, CATEGORY_LABELS_PLURAL, Menu, MENU_TYPE_LABELS } from "../types";

function formatDate(iso: string): string {
  return new Date(iso + "T00:00:00").toLocaleDateString(undefined, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function MenuView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [menu, setMenu] = useState<Menu | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(
    (location.state as { message?: string })?.message ?? null
  );

  const [showCopyDialog, setShowCopyDialog] = useState(false);
  const [copyTargetDate, setCopyTargetDate] = useState("");
  const [copyError, setCopyError] = useState<string | null>(null);
  const [pendingOverwrite, setPendingOverwrite] = useState(false);
  const [copying, setCopying] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  function load() {
    setLoading(true);
    menusApi
      .get(Number(id))
      .then(setMenu)
      .catch(() => setError("Impossibile caricare questo menu."))
      .finally(() => setLoading(false));
  }

  useEffect(load, [id]);

  async function runCopy(overwrite: boolean) {
    if (!menu || !copyTargetDate) return;
    setCopying(true);
    setCopyError(null);
    try {
      const created = await menusApi.copy(menu.id, copyTargetDate, overwrite);
      setShowCopyDialog(false);
      setPendingOverwrite(false);
      navigate(`/menus/${created.id}`, { state: { message: `Menu copiato al ${copyTargetDate}.` } });
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        setPendingOverwrite(true);
      } else {
        setCopyError(err instanceof Error ? err.message : "Impossibile copiare il menu.");
      }
    } finally {
      setCopying(false);
    }
  }

  async function handleDelete() {
    if (!menu) return;
    try {
      await menusApi.remove(menu.id);
      navigate("/menus");
    } catch {
      setError("Impossibile eliminare questo menu.");
      setShowDeleteConfirm(false);
    }
  }

  if (loading) return <div className="loading-state">Caricamento...</div>;
  if (error) return <div className="alert alert-error">{error}</div>;
  if (!menu) return null;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 style={{ marginBottom: "0.2rem" }}>
            {menu.title}{" "}
            <span className={menu.menu_type === "BAR" ? "badge badge-muted" : "badge badge-success"}>
              {MENU_TYPE_LABELS[menu.menu_type]}
            </span>
          </h1>
          <div className="text-muted">{formatDate(menu.date)}</div>
        </div>
        <div className="btn-row">
          <Link className="btn btn-secondary" to={`/menus/${menu.id}/edit`}>
            Modifica
          </Link>
          <button className="btn btn-secondary" onClick={() => setShowCopyDialog(true)}>
            Duplica in un'Altra Data
          </button>
          <Link className="btn btn-secondary" to={`/print/menu/${menu.id}`}>
            Anteprima / Stampa
          </Link>
          <button className="btn btn-danger" onClick={() => setShowDeleteConfirm(true)}>
            Elimina
          </button>
        </div>
      </div>

      {message && <div className="alert alert-success">{message}</div>}

      <div className="card">
        <strong>{menu.dishes.length} piatti selezionati</strong>
      </div>

      {categoriesForMenuType(menu.menu_type).map((category) => {
        const items = menu.dishes.filter((d) => d.dish.category === category);
        if (items.length === 0) return null;
        return (
          <div className="card" key={category}>
            <h3 style={{ marginTop: 0 }}>{CATEGORY_LABELS_PLURAL[category]}</h3>
            {items.map((item) => (
              <div className="menu-dish-row" key={item.dish_id}>
                <span className="dish-name">{item.dish.name}</span>
                <span className="dish-price">€{item.dish.price.toFixed(2)}</span>
              </div>
            ))}
          </div>
        );
      })}

      {showCopyDialog && (
        <div className="modal-backdrop" onClick={() => setShowCopyDialog(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ marginTop: 0 }}>Copia Menu</h3>
            {copyError && <div className="alert alert-error">{copyError}</div>}

            <div className="form-field">
              <label>Origine</label>
              <div>{formatDate(menu.date)} — {menu.title}</div>
            </div>

            <div className="form-field">
              <label htmlFor="copy-target-date">Data di destinazione</label>
              <input
                id="copy-target-date"
                type="date"
                value={copyTargetDate}
                onChange={(e) => {
                  setCopyTargetDate(e.target.value);
                  setPendingOverwrite(false);
                }}
              />
            </div>

            {pendingOverwrite && (
              <div className="alert alert-error">
                Esiste già un menu per il {copyTargetDate}. La copia lo sostituirà. Continuare?
              </div>
            )}

            <div className="form-actions">
              {pendingOverwrite ? (
                <button className="btn btn-danger" onClick={() => runCopy(true)} disabled={copying}>
                  {copying ? "Copia in corso..." : "Sovrascrivi e Copia"}
                </button>
              ) : (
                <button className="btn" onClick={() => runCopy(false)} disabled={copying || !copyTargetDate}>
                  {copying ? "Copia in corso..." : "Copia Menu"}
                </button>
              )}
              <button className="btn btn-secondary" onClick={() => setShowCopyDialog(false)} disabled={copying}>
                Annulla
              </button>
            </div>
          </div>
        </div>
      )}

      {showDeleteConfirm && (
        <ConfirmDialog
          title="Elimina Menu"
          message={`Eliminare il menu del ${formatDate(menu.date)}? Questa azione non può essere annullata.`}
          confirmLabel="Elimina"
          danger
          onConfirm={handleDelete}
          onCancel={() => setShowDeleteConfirm(false)}
        />
      )}
    </div>
  );
}
