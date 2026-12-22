import { useEffect, useState } from 'react';
import { Input } from './Components/Input';

const API_URL = 'http://localhost:8000/api/categories';

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
   const [selectedCategorie, setSelectedCategorie] = useState(null);
  const [nom, setNom] = useState('');
  const [description, setDescription] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [open, setOpen] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const notification = (message) => {
      setSuccess(message);
      
      // Masquer la notification après 3 secondes
      const minuteur = setTimeout(() => {
        setSuccess('');
      }, 3000);
      return () => clearTimeout(minuteur);
  }

  const loadCategories = async () => {
    try {
      const res = await fetch(API_URL);
      const data = await res.json();
      setCategories(data);
    } catch {
      setError('Impossible de charger les catégories.');
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const method = editingId ? 'PUT' : 'POST';
    const url = editingId ? `${API_URL}/${editingId}` : API_URL;

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nom, description }),
    });

    const data = await res.json();
    if (!res.ok) {
      setError(data.error || 'Une erreur est survenue.');
      return;
    }

    setNom('');
    setDescription('');
    setEditingId(null);
    loadCategories();
    notification('Categorie ajouté avec succès !');
  };

  const handleEdit = (cat) => {
    setEditingId(cat.id);
    setNom(cat.nom);
    setDescription(cat.description || '');
    notification('Categorie  modifiée avec succès !');
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Supprimer cette catégorie ?')) return;
    setError('');

    const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
    if (!res.ok) {
      const data = await res.json();
      setError(data.error || 'Suppression impossible.');
      return;
    }
    loadCategories();
    notification('Categorie suprimée avec succès !');
  };
  // Fonction pour charger les détails d'une catégorie :
  const handleShow = async (id) => {
    setError('');
    try {
      const res = await fetch(`${API_URL}/${id}`);
      if (!res.ok) throw new Error();
      const data = await res.json();
      setSelectedCategorie(data);
    } catch {
      setError('Impossible de charger les détails de cette catégorie.');
    }
  };

  return (
    <div className="container mt-4">
      {success && (
        <div className="alert d-flex alert-success border-0 shadow" role="alert"> 
           <svg xmlns="http://www.w3.org/2000/svg"  fill="currentColor" className="bi bi-check-circle-fill flex-shrink-0 me-2" width="24" height="24" role="img" viewBox="0 0 16 16">
              <path d="M16 8A8 8 0 1 1 0 8a8 8 0 0 1 16 0zm-3.97-3.03a.75.75 0 0 0-1.08.022L7.477 9.417 5.384 7.323a.75.75 0 0 0-1.06 1.06L6.97 11.03a.75.75 0 0 0 1.079-.02l3.992-4.99a.75.75 0 0 0-.01-1.05z"/>
           </svg> 
          <div>{success}</div>
        </div>
      )}
      <h2 className="mb-4">Gestion des Catégories</h2>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="card shadow-sm mb-4">
        <div className="card-header bg-primary text-white">
          {editingId ? 'Modifier la catégorie' : 'Ajouter une catégorie'}
        </div>
        <div className="card-body">
          <form onSubmit={handleSubmit} className="row g-3">
            <div className="col-md-4">
              <Input
                type="text"
                placeholder="Nom (ex: Ordinateur)"
                value={nom}
                onChange={setNom}
                required
              />
            </div>
            <div className="col-md-5">
              <Input
                type="text"
                placeholder="Description (facultative)"
                value={description}
                onChange={setDescription}
              />
            </div>
            <div className="col-md-3 d-flex gap-2">
              <button type="submit" className={`btn ${editingId ? 'btn-warning' : 'btn-success'} w-100`}>
                {editingId ? 'Mettre à jour' : 'Ajouter'}
              </button>
              {editingId && (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => { setEditingId(null); setNom(''); setDescription(''); }}
                >
                  Annuler
                </button>
              )}
            </div>
          </form>
        </div>
      </div>

      <div className="card shadow-sm">
        <div className="table-responsive">
          <table className="table table-bordered table-striped table-hover mb-0 align-middle">
            <thead className="table-primary">
              <tr>
                <th>Nom</th>
                <th>Description</th>
                <th className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((cat) => (
                <tr key={cat.id}>
                  <td className="fw-semibold">{cat.nom}</td>
                  <td>{cat.description || <span className="text-muted">-</span>}</td>
                  <td className="text-end">
                    <div className="position-relative d-inline-block dropdown">
                      <button
                        className={`btn btn-light border rounded-pill px-3 shadow-sm  ${open=== cat.id ? "active" : ""}`}
                        type="button"
                        aria-expanded={open === cat.id}
                        onClick={() =>
                        setOpen(
                            open === cat.id ? null : cat.id
                        )
                        }
                        aria-label="Ouvrir le menu des actions">
                         ⋮
                      </button>
                      { open === cat.id &&(
                        <div className="dropdown-menu show dropdown-menu-end menu-actions">
                          <button onClick={() =>{ handleShow(cat.id);  setOpen(null);}} className="dropdown-item">
                            <svg xmlns="http://www.w3.org/2000/svg"
                                 
                                width="20" height="20" viewBox="0 0 24 24"
                                fill="none" stroke="currentColor" strokeWidth="1.8"
                                strokeLinecap="round" strokeLinejoin="round">
                                <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/>
                                <circle cx="12" cy="12" r="3"/>
                              </svg>
                            Consulter
                          </button>
                          <button onClick={() => {handleEdit(cat);  setOpen(null);}} className="dropdown-item">
                            <svg xmlns="http://www.w3.org/2000/svg"
                                width="20" height="20" viewBox="0 0 24 24"
                                fill="none" stroke="currentColor" strokeWidth="1.8"
                                strokeLinecap="round" strokeLinejoin="round">
                                <path d="M12 20h9"/>
                                <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z"/>
                              </svg>
                            Modifier
                          </button>
                          <button onClick={() =>{ handleDelete(cat.id); setOpen(null); }}  className="dropdown-item text-danger action-danger">
                            <svg xmlns="http://www.w3.org/2000/svg"
                                    
                              width="20" height="20" viewBox="0 0 24 24"
                              fill="none" stroke="currentColor" strokeWidth="1.8"
                              strokeLinecap="round" strokeLinejoin="round">
                              <path d="M3 6h18"/>
                              <path d="M8 6V4h8v2"/>
                              <path d="m19 6-1 14H6L5 6"/>
                              <path d="M10 11v5M14 11v5"/>
                            </svg>
                            Supprimer
                          </button>

                        </div>
                      )

                      }

                    </div>           
                  </td>
                </tr>
              ))}
              {categories.length === 0 && (
                <tr>
                  <td colSpan="3" className="text-center text-muted py-3">
                    Aucune catégorie enregistrée.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
          {selectedCategorie && (
            <div className="card border-info shadow-sm mb-4">
              <div className="card-header bg-info text-dark d-flex justify-content-between align-items-center">
                <strong>Détails de la catégorie : {selectedCategorie.nom}</strong>
                <button className="btn btn-sm btn-dark" onClick={() => setSelectedCategorie(null)}>
                  Fermer
                </button>
              </div>
              <div className="card-body">
                <p><strong>Description :</strong> {selectedCategorie.description || 'Aucune description'}</p>
                <p className="mb-1"><strong>Matériels associés ({selectedCategorie.materiels?.length || 0}) :</strong></p>
                {selectedCategorie.materiels?.length > 0 ? (
                  <ul className="list-group list-group-flush">
                    {selectedCategorie.materiels.map((m) => (
                      <li key={m.id} className="list-group-item d-flex justify-content-between">
                        <span>{m.reference} — {m.nom}</span>
                        <span className="badge bg-secondary">{m.statut}</span>
                      </li>
                     ))
                    }
                  </ul>
                  ) : (
                   <p className="text-muted mb-0">Aucun matériel dans cette catégorie pour le moment.</p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
