import React from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import Items from './Items';
import ItemDetail from './ItemDetail';
import { DataProvider } from '../state/DataContext';

function App() {
  return (
    <DataProvider>
      <div className="app-shell">
        <nav className="topnav">
          <div className="container" style={{display: 'flex', alignItems: 'center', gap: 16}}>
            <Link to="/" className="brand">Catalog</Link>
          </div>
        </nav>
        <main className="container">
          <Routes>
            <Route path="/" element={<Items />} />
            <Route path="/items/:id" element={<ItemDetail />} />
          </Routes>
        </main>
      </div>
    </DataProvider>
  );
}

export default App;