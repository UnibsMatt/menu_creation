import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function Navbar() {
  const { logout, username } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  return (
    <nav className="navbar no-print">
      <NavLink to="/" className="navbar-brand">
        Menu Ristorante
      </NavLink>
      <div className="navbar-links">
        <NavLink to="/" end className={({ isActive }) => (isActive ? "active" : "")}>
          Bacheca
        </NavLink>
        <NavLink to="/dishes" className={({ isActive }) => (isActive ? "active" : "")}>
          Piatti
        </NavLink>
        <NavLink to="/menus" className={({ isActive }) => (isActive ? "active" : "")}>
          Menu
        </NavLink>
        <NavLink to="/settings" className={({ isActive }) => (isActive ? "active" : "")}>
          Impostazioni
        </NavLink>
        <button onClick={handleLogout} title={username ? `Accesso effettuato come ${username}` : undefined}>
          Esci
        </button>
      </div>
    </nav>
  );
}
