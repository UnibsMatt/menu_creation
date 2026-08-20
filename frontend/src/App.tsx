import React from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { AuthProvider } from "./context/AuthContext";
import { Dashboard } from "./pages/Dashboard";
import { DishEdit } from "./pages/DishEdit";
import { Dishes } from "./pages/Dishes";
import { Login } from "./pages/Login";
import { MenuFormPage } from "./pages/MenuFormPage";
import { MenuView } from "./pages/MenuView";
import { Menus } from "./pages/Menus";
import { PrintMenu } from "./pages/PrintMenu";
import { Settings } from "./pages/Settings";

function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<Login />} />

        <Route
          path="/print/menu/:id"
          element={
            <ProtectedRoute>
              <PrintMenu />
            </ProtectedRoute>
          }
        />

        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Layout>
                <Dashboard />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/dishes"
          element={
            <ProtectedRoute>
              <Layout>
                <Dishes />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/dishes/new"
          element={
            <ProtectedRoute>
              <Layout>
                <DishEdit />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/dishes/:id/edit"
          element={
            <ProtectedRoute>
              <Layout>
                <DishEdit />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/menus"
          element={
            <ProtectedRoute>
              <Layout>
                <Menus />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/menus/new"
          element={
            <ProtectedRoute>
              <Layout>
                <MenuFormPage />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/menus/:id/edit"
          element={
            <ProtectedRoute>
              <Layout>
                <MenuFormPage />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/menus/:id"
          element={
            <ProtectedRoute>
              <Layout>
                <MenuView />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/settings"
          element={
            <ProtectedRoute>
              <Layout>
                <Settings />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  );
}

export default App;
