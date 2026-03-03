/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import Home from './pages/Home';
import Reservation from './pages/Reservation';
import RestaurateurDashboard from './pages/RestaurateurDashboard';

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<MainLayout />}>
          <Route index element={<Home />} />
          <Route path="reservation" element={<Reservation />} />
          <Route path="restaurateur" element={<RestaurateurDashboard />} />
          {/* Placeholders for other routes */}
          <Route path="menu" element={<div className="p-12 text-center text-2xl font-serif">Menu en construction...</div>} />
          <Route path="admin" element={<div className="p-12 text-center text-2xl font-serif">Admin en construction...</div>} />
        </Route>
      </Routes>
    </Router>
  );
}
