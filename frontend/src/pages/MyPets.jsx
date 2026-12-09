import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { API } from '../config';
import { useAuth } from '../context/AuthContext';

// Use case 3 — the "My pets" page: your pets, each with Edit and Delete.
export default function MyPets() {
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [deletingId, setDeletingId] = useState(null);
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const res = await fetch(`${API}/pets/mine`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (cancelled) return;
        if (res.ok) setPets(data.pets || []);
        else if (res.status === 401) {
          logout();
          navigate('/login');
        } else setError(data.message || 'We could not load your pets.');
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
  }, [token, logout, navigate]);

  const handleDelete = async (pet) => {
    if (!window.confirm(`Delete ${pet.name}? This removes the post and cannot be undone.`)) return;
    setError('');
    setNotice('');
    setDeletingId(pet._id);
    try {
      const res = await fetch(`${API}/pets/${pet._id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) {
        // Remove the deleted pet from the list.
        setPets((list) => list.filter((p) => p._id !== pet._id));
        setNotice(data.message || `${pet.name} was deleted.`);
      } else if (res.status === 401) {
        logout();
        navigate('/login');
      } else {
        setError(data.message || 'We could not delete this pet. Please try again.');
      }
    } catch {
      setError('We could not reach the server. Is the backend running?');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <main>
      <div className="page-head">
        <h2>My pets</h2>
        <Link className="button-link" to="/pets/new">Post a pet</Link>
      </div>

      {loading && <p>Loading your pets…</p>}
      {error && <p className="error">{error}</p>}
      {notice && <p className="notice">{notice}</p>}

      {!loading && !error && pets.length === 0 && (
        <p className="muted">
          You have not posted any pets yet. <Link to="/pets/new">Post your first pet.</Link>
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
                <p>
                  <span className={`badge ${pet.status === 'adopted' ? 'badge-adopted' : 'badge-available'}`}>
                    {pet.status === 'adopted' ? 'Adopted' : 'Available'}
                  </span>
                </p>
              </Link>
              <div className="pet-card-actions">
                <Link className="button-link" to={`/my-pets/${pet._id}/edit`}>Edit</Link>
                <button
                  type="button"
                  className="button-danger"
                  onClick={() => handleDelete(pet)}
                  disabled={deletingId === pet._id}
                >
                  {deletingId === pet._id ? 'Deleting…' : 'Delete'}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
