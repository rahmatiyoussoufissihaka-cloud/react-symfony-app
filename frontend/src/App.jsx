import { useEffect, useState } from 'react';

function App() {
  const [data, setData] = useState(null);

  useEffect(() => {
    fetch('http://localhost:8000/api/hello')
      .then((res) => res.json())
      .then((json) => setData(json))
      .catch((err) => console.error('Erreur API :', err));
  }, []);

  return (
    <div style={{ padding: '2rem', fontFamily: 'sans-serif' }}>
      <h1>Test React + Symfony</h1>
      {data ? <p>{data.message}</p> : <p>Chargement depuis Symfony...</p>}
    </div>
  );
}

export default App;
