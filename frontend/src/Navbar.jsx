export default function Navbar({ activeTab, setActiveTab }) {
  const navItems = [
    { id: 'dashboard', label: 'Tableau de bord' },
    { id: 'materiels', label: 'Matériels' },
    { id: 'categories', label: 'Catégories' },
    { id: 'employes', label: 'Employés' },
    { id: 'affectations', label: 'Affectations' },
  ];

  return (
    <nav className="navbar_nav navbar navbar-expand-lg navbar-dark bg-dark shadow-sm">
      <div className="container">
        <button
          className="navbar-brand btn btn-link text-decoration-none fw-bold"
          onClick={() => setActiveTab('dashboard')}
        >
          Gestion Des Matériels
        </button>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#mainNavbar"
          aria-controls="mainNavbar"
          aria-expanded="false"
          aria-label="Afficher le menu"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="mainNavbar">
          <ul className="navbar-nav ms-auto mb-2 mb-lg-0">
            {navItems.map((item) => (
              <li className="nav-item" key={item.id}>
                <button
                  className={`nav-link btn btn-link ${activeTab === item.id ? 'active fw-bold text-white' : ''}`}
                  onClick={() => setActiveTab(item.id)}
                >
                  {item.label}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </nav>
  );
}
