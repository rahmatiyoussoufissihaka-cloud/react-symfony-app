import { useState } from 'react';
import Navbar from './Navbar';
import CategoriesPage from './CategoriesPage';
import MaterielsPage from './MaterielsPage';

function App() {
  const [activeTab, setActiveTab] = useState('categories');

  return (
    <div className="bg-light min-vh-100 pb-5">
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />

      <main>
        {activeTab === 'dashboard' && (
          <div className="container mt-4">
            <div className="alert alert-info">Tableau de bord — Bientôt disponible</div>
          </div>
        )}

        {activeTab === 'materiels' && <MaterielsPage/>}

        {activeTab === 'categories' && <CategoriesPage />}

        {activeTab === 'employes' && (
          <div className="container mt-4">
            <div className="alert alert-info">Gestion des Employés — Bientôt disponible</div>
          </div>
        )}

        {activeTab === 'affectations' && (
          <div className="container mt-4">
            <div className="alert alert-info">Gestion des Affectations — Bientôt disponible</div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
