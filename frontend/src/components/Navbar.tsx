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
        Restaurant Menu
      </NavLink>
      <div className="navbar-links">
        <NavLink to="/" end className={({ isActive }) => (isActive ? "active" : "")}>
          Dashboard
        </NavLink>
        <NavLink to="/dishes" className={({ isActive }) => (isActive ? "active" : "")}>
          Dishes
        </NavLink>
        <NavLink to="/menus" className={({ isActive }) => (isActive ? "active" : "")}>
          Menus
        </NavLink>
        <NavLink to="/settings" className={({ isActive }) => (isActive ? "active" : "")}>
          Settings
        </NavLink>
        <button onClick={handleLogout} title={username ? `Logged in as ${username}` : undefined}>
          Logout
        </button>
      </div>
    </nav>
  );
}
