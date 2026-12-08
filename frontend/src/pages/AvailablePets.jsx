import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { API } from '../config';
import { useAuth } from '../context/AuthContext';

export default function AvailablePets() {
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { user } = useAuth();

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const res = await fetch(`${API}/pets`);
        const data = await res.json();
        if (cancelled) return;
        if (res.ok) setPets(data.pets || []);
        else setError(data.message || 'We could not load the pets.');
      } catch {
        if (!cancelled) setError('We could not reach the server. Is the backend running?');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <main>
      <div className="page-head">
        <h2>Pets looking for a home</h2>
        {user && <Link className="button-link" to="/pets/new">Post a pet</Link>}
      </div>

      {loading && <p>Loading pets…</p>}
      {error && <p className="error">{error}</p>}

      {!loading && !error && pets.length === 0 && (
        <p className="muted">
          No pets are looking for a home yet.{' '}
          {user ? (
            <Link to="/pets/new">Post the first one.</Link>
          ) : (
            <Link to="/login">Log in to post a pet.</Link>
          )}
        </p>
      )}

      {pets.length > 0 && (
        <ul className="pet-grid">
          {pets.map((pet) => (
            <li key={pet._id} className="pet-card">
              <Link to={`/pets/${pet._id}`}>
                {pet.imageUrl ? (
                  <img
                    className="pet-card-img"
                    src={pet.imageUrl}
                    alt={pet.name}
                    onError={(e) => {
                      e.currentTarget.replaceWith(
                        Object.assign(document.createElement('div'), {
                          className: 'pet-card-img pet-card-img-empty',
                          textContent: 'No photo',
                        }),
                      );
                    }}
                  />
                ) : (
                  <div className="pet-card-img pet-card-img-empty">No photo</div>
                )}
                <h3>{pet.name}</h3>
                <p className="muted">
                  {pet.species}
                  {pet.ageLabel ? ` · ${pet.ageLabel}` : ''}
                </p>
                {pet.description && <p className="pet-card-desc">{pet.description}</p>}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
