import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar.jsx';
import BlobField from './components/BlobField.jsx';
import CursorGlow from './components/CursorGlow.jsx';
import PageTransition from './components/PageTransition.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';

import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Products from './pages/Products.jsx';
import Categories from './pages/Categories.jsx';
import Suppliers from './pages/Suppliers.jsx';
import Purchases from './pages/Purchases.jsx';
import Sales from './pages/Sales.jsx';

function AppShell({ children }) {
  return (
    <div className="grid grid-cols-[76px_1fr] lg:grid-cols-[264px_1fr] min-h-screen">
      <Sidebar />
      <main className="px-6 lg:px-10 pt-8 pb-14 min-w-0">
        <PageTransition>{children}</PageTransition>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <>
      <BlobField />
      <CursorGlow />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <AppShell>
                <Dashboard />
              </AppShell>
            </ProtectedRoute>
          }
        />
        <Route
          path="/products"
          element={
            <ProtectedRoute>
              <AppShell>
                <Products />
              </AppShell>
            </ProtectedRoute>
          }
        />
        <Route
          path="/categories"
          element={
            <ProtectedRoute>
              <AppShell>
                <Categories />
              </AppShell>
            </ProtectedRoute>
          }
        />
        <Route
          path="/suppliers"
          element={
            <ProtectedRoute>
              <AppShell>
                <Suppliers />
              </AppShell>
            </ProtectedRoute>
          }
        />
        <Route
          path="/purchases"
          element={
            <ProtectedRoute>
              <AppShell>
                <Purchases />
              </AppShell>
            </ProtectedRoute>
          }
        />
        <Route
          path="/sales"
          element={
            <ProtectedRoute>
              <AppShell>
                <Sales />
              </AppShell>
            </ProtectedRoute>
          }
        />
      </Routes>
    </>
  );
}
