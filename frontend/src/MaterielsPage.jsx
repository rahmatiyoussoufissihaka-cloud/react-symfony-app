import { useEffect, useState } from 'react';
import { Input } from './Components/Input';

const API_MATERIELS = 'http://localhost:8000/api/materiels';
const API_CATEGORIES = 'http://localhost:8000/api/categories';

const ETATS = ['neuf', 'bon état', 'endommagé', 'hors service'];
const STATUTS = ['disponible', 'affecté', 'en maintenance'];

export default function MaterielsPage() {
    const [materiels, setMateriels] = useState([]);
    const [categories, setCategories] = useState([]);
    const [selectedMateriel, setSelectedMateriel] = useState(null);
    const [editingId, setEditingId] = useState(null);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [open, setOpen] = useState(null);

  // États pour la recherche et les filtres
  const [search, setSearch] = useState('');
  const [filterCategorie, setFilterCategorie] = useState('');
  const [filterStatut, setFilterStatut] = useState('');

  const [form, setForm] = useState({
    reference: '',
    nom: '',
    categorieId: '',
    numeroSerie: '',
    dateAcquisition: '',
    etatPhysique: 'neuf',
    statut: 'disponible',
    observations: '',
  });

  const showSuccess = (msg) => {
    setSuccess(msg);
    setTimeout(() => setSuccess(''), 4000);
  };

  // Charge les catégories une fois au démarrage
  useEffect(() => {
    fetch(API_CATEGORIES)
      .then((res) => res.json())
      .then((data) => setCategories(data))
      .catch(() => setError('Impossible de charger les catégories.'));
  }, []);

  // Charge les matériels à chaque changement de recherche ou de filtre
  const loadMateriels = async () => {
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.append('search', search.trim());
      if (filterCategorie) params.append('categorie', filterCategorie);
      if (filterStatut) params.append('statut', filterStatut);

      const url = params.toString() ? `${API_MATERIELS}?${params.toString()}` : API_MATERIELS;
      const res = await fetch(url);
      if (!res.ok) throw new Error();
      setMateriels(await res.json());
    } catch {
      setError('Impossible de charger la liste des matériels.');
    }
  };

  useEffect(() => {
    loadMateriels();
  }, [search, filterCategorie, filterStatut]);

  const resetForm = () => {
    setEditingId(null);
    setForm({
      reference: '',
      nom: '',
      categorieId: '',
      numeroSerie: '',
      dateAcquisition: '',
      etatPhysique: 'neuf',
      statut: 'disponible',
      observations: '',
    });
  };

  const resetFilters = () => {
    setSearch('');
    setFilterCategorie('');
    setFilterStatut('');
  };
    const handleChangeForm = ({ name, value }) => {
            setForm((prev) => {
                return {
                    ...prev,
                    [name]: value
                };
            });
        };
    const handleChangeFormSelect =(e)=>{
        setForm(e.target.value)
    }    
    const handleChangeSearch = (e)=>{
        setSearch(e.target.value)

    }
    const handleChangeFiltreCategorie = (e) => {
    setFilterCategorie(e.target.value) 
    }
    const handleChangeFiltreStatut = (e) => {
    setFilterStatut(e.target.value) 
    }
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        const isEditing = Boolean(editingId);
        const url = isEditing ? `${API_MATERIELS}/${editingId}` : API_MATERIELS;
        const method = isEditing ? 'PUT' : 'POST';

        try {
        const res = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(form),
        });
        const data = await res.json();

        if (!res.ok) {
            setError(data.error || 'Erreur lors de l’enregistrement.');
            return;
        }

        resetForm();
        loadMateriels();
        showSuccess(isEditing ? 'Équipement modifié avec succès !' : 'Équipement ajouté avec succès !');
        } catch {
        setError('Erreur de communication avec le serveur.');
        }
    };

    const handleEdit = (mat) => {
        setError('');
        setSuccess('');
        setEditingId(mat.id);
        setForm({
        reference: mat.reference,
        nom: mat.nom,
        categorieId: mat.categorieId || '',
        numeroSerie: mat.numeroSerie,
        dateAcquisition: mat.dateAcquisition || '',
        etatPhysique: mat.etatPhysique,
        statut: mat.statut,
        observations: mat.observations || '',
        });
    };

  const handleShow = async (id) => {
    setError('');
    try {
      const res = await fetch(`${API_MATERIELS}/${id}`);
      if (!res.ok) throw new Error();
      setSelectedMateriel(await res.json());
    } catch {
      setError('Impossible de charger les détails de cet équipement.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Voulez-vous vraiment supprimer cet équipement ?')) return;
    setError('');
    setSuccess('');

    try {
      const res = await fetch(`${API_MATERIELS}/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        const data = await res.json();
        setError(data.error || 'Suppression impossible.');
        return;
      }
      loadMateriels();
      if (selectedMateriel?.id === id) setSelectedMateriel(null);
        showSuccess('Équipement supprimé avec succès !');
    } catch {
      setError('Erreur de communication avec le serveur.');
    }
  };

  const getStatutBadge = (statut) => {
    if (statut === 'disponible') return 'bg-success';
    if (statut === 'affecté') return 'bg-warning text-dark';
    return 'bg-danger';
  };

  return (
    <div className="container mt-4">
      <h2 className="mb-4">Gestion des Matériels</h2>

      {error && (
        <div className="alert alert-danger alert-dismissible fade show">
          {error}
          <button type="button" className="btn-close" onClick={() => setError('')}></button>
        </div>
      )}

      {success && (
        <div className="alert alert-success alert-dismissible fade show">
          {success}
          <button type="button" className="btn-close" onClick={() => setSuccess('')}></button>
        </div>
      )}

      {/* Formulaire Ajout / Modification */}
      <div className="card shadow-sm mb-4">
        <div className="card-header bg-primary text-white">
          {editingId ? 'Modifier l’équipement' : 'Ajouter un équipement'}
        </div>
        <div className="card-body">
          <form onSubmit={handleSubmit} className="row g-3">
            <div className="col-md-3">
              <label className="form-label">Référence unique *</label>
              <Input
                type="text"
                placeholder="ex: MAT-2026-001"
                value={form.reference}
                onChange={(value) => handleChangeForm({ name: "reference", value })} 
                required
              />
            </div>

            <div className="col-md-5">
              <label className="form-label">Nom de l’équipement *</label>
              <Input
                type="text"
                placeholder="ex: PC Portable Dell"
                value={form.nom}
               onChange={(value) => handleChangeForm({ name: "nom", value })} 
                required
              />
            </div>

            <div className="col-md-4">
              <label className="form-label">Catégorie *</label>
              <select
                className="form-select"
                value={form.categorieId}
                onChange={handleChangeFormSelect} 
                required
              >
                <option value="">-- Choisir une catégorie --</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>{cat.nom}</option>
                ))}
              </select>
            </div>

            <div className="col-md-3">
              <label className="form-label">Numéro de série *</label>
              <Input
                type="text"
                value={form.numeroSerie}
                onChange={(value) => handleChangeForm({ name: "numeroSerie", value })} 
                required
              />
            </div>

            <div className="col-md-3">
              <label className="form-label">Date d’acquisition *</label>
              <input
                type="date"
                className="form-control"
                value={form.dateAcquisition}
                onChange={handleChangeFormSelect}
                required
              />
            </div>

            <div className="col-md-3">
              <label className="form-label">État physique *</label>
              <select
                className="form-select"
                value={form.etatPhysique}
                onChange={handleChangeFormSelect}
              >
                {ETATS.map((etat) => (
                  <option key={etat} value={etat}>{etat}</option>
                ))}
              </select>
            </div>

            <div className="col-md-3">
              <label className="form-label">Statut *</label>
              <select
                className="form-select"
                value={form.statut}
                onChange={handleChangeFormSelect}
              >
                {STATUTS.map((st) => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </select>
            </div>

            <div className="col-md-9">
              <label className="form-label">Observations (facultatif)</label>
              <Input
                type="text"
                placeholder="Remarques éventuelles..."
                value={form.observations}
               onChange={ handleChangeFormSelect}
              />
            </div>

            <div className="col-md-3 d-flex align-items-end gap-2">
              <button type="submit" className={`btn ${editingId ? 'btn-warning' : 'btn-success'} w-100`}>
                {editingId ? 'Mettre à jour' : 'Ajouter'}
              </button>
              {editingId && (
                <button type="button" className="btn btn-secondary" onClick={resetForm}>
                  Annuler
                </button>
              )}
            </div>
          </form>
        </div>
      </div>

      {/* Barre de recherche et filtres */}
       
      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <div className="row g-3 align-items-end">
            <div className="col-md-4">
              <label className="form-label">Rechercher (nom ou référence)</label>
              <Input
                type="text"
                placeholder="Taper un nom ou une référence..."
                value={search}
                onChange={handleChangeSearch}
              />
            </div>

            <div className="col-md-3">
              <label className="form-label">Filtrer par catégorie</label>
              <select
                className="form-select"
                value={filterCategorie}
                onChange={handleChangeFiltreCategorie}
              >
                <option value="">Toutes les catégories</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>{cat.nom}</option>
                ))}
              </select>
            </div>

            <div className="col-md-3">
              <label className="form-label">Filtrer par statut</label>
              <select
                className="form-select"
                value={filterStatut}
                onChange={handleChangeFiltreStatut}
              >
                <option value="">Tous les statuts</option>
                {STATUTS.map((st) => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </select>
            </div>

            <div className="col-md-2">
              <button type="button" className="btn btn-outline-secondary w-100" onClick={resetFilters}>
                Réinitialiser
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Fiche de consultation détaillée + Historique des affectations */}
      {selectedMateriel && (
        <div className="card border-info shadow-sm mb-4">
          <div className="card-header bg-info text-dark d-flex justify-content-between align-items-center">
            <strong>Détails de l’équipement : {selectedMateriel.reference} — {selectedMateriel.nom}</strong>
            <button className="btn btn-sm btn-dark" onClick={() => setSelectedMateriel(null)}>
              Fermer
            </button>
          </div>
          <div className="card-body">
            <div className="row mb-3">
              <div className="col-md-4"><strong>Catégorie :</strong> {selectedMateriel.categorieNom}</div>
              <div className="col-md-4"><strong>Numéro de série :</strong> {selectedMateriel.numeroSerie}</div>
              <div className="col-md-4"><strong>Date d’acquisition :</strong> {selectedMateriel.dateAcquisition}</div>
              <div className="col-md-4 mt-2"><strong>État physique :</strong> {selectedMateriel.etatPhysique}</div>
              <div className="col-md-4 mt-2"><strong>Statut :</strong> {selectedMateriel.statut}</div>
              <div className="col-md-4 mt-2"><strong>Observations :</strong> {selectedMateriel.observations || '-'}</div>
            </div>

            <hr />
            <h6>Historique des affectations :</h6>
            {selectedMateriel.historique?.length > 0 ? (
              <ul className="list-group list-group-flush">
                {selectedMateriel.historique.map((h) => (
                  <li key={h.id} className="list-group-item">
                    <strong>{h.employe}</strong> — Du {h.dateAffectation} au {h.dateRestitution || 'En cours'}
                    {h.observation && <span className="text-muted"> ({h.observation})</span>}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted mb-0">Aucune affectation enregistrée pour cet équipement.</p>
            )}
          </div>
        </div>
      )}

      {/* Tableau des équipements */}
      <div className="card shadow-sm">
        <div className="table-responsive">
          <table className="table table-bordered  table-striped table-hover mb-0 align-middle">
            <thead className="table-primary">
              <tr>
                <th>Référence</th>
                <th>Nom</th>
                <th>Catégorie</th>
                <th>État</th>
                <th>Statut</th>
                <th className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {materiels.map((mat) => (
                <tr key={mat.id}>
                  <td className="fw-bold">{mat.reference}</td>
                  <td>{mat.nom}</td>
                  <td><span className="badge bg-secondary">{mat.categorieNom}</span></td>
                  <td>{mat.etatPhysique}</td>
                  <td>
                    <span className={`badge ${getStatutBadge(mat.statut)}`}>
                      {mat.statut}
                    </span>
                  </td>
                  <td className="text-end">
                    <div className="position-relative d-inline-block dropdown">
                        <button
                        className={`btn btn-light border rounded-pill px-3 shadow-sm  ${open=== mat.id ? "active" : ""}`}
                        type="button"
                        aria-expanded={open === mat.id}
                        onClick={() =>
                        setOpen(
                            open === mat.id ? null : mat.id
                        )
                        }
                        aria-label="Ouvrir le menu des actions">
                         ⋮
                      </button>
                      {open === mat.id && (
                        <div className="dropdown-menu show dropdown-menu-end menu-actions">
                            <button onClick={() => {handleShow(mat.id); setOpen(null);} }  className="dropdown-item">
                                <svg xmlns="http://www.w3.org/2000/svg"     
                                    width="20" height="20" viewBox="0 0 24 24"
                                    fill="none" stroke="currentColor" strokeWidth="1.8"
                                    strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/>
                                    <circle cx="12" cy="12" r="3"/>
                                </svg>
                                Consulter
                            </button>
                            <button onClick={() =>{ handleEdit(mat); setOpen(null);}} className="dropdown-item">
                                <svg xmlns="http://www.w3.org/2000/svg"
                                    width="20" height="20" viewBox="0 0 24 24"
                                    fill="none" stroke="currentColor" strokeWidth="1.8"
                                    strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M12 20h9"/>
                                    <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z"/>
                                </svg>
                                 Modifier
                            </button>
                            <button onClick={() => {handleDelete(mat.id); setOpen(null);}} className="dropdown-item text-danger action-danger">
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
              {materiels.length === 0 && (
                <tr>
                  <td colSpan="6" className="text-center text-muted py-3">
                    Aucun équipement trouvé.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
