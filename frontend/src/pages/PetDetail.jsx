import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { API } from '../config';
import { useAuth } from '../context/AuthContext';
export default function PetDetail() {
  const { id } = useParams();
  const [pet, setPet] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
 
  const { token, user } = useAuth();
  const [message, setMessage] = useState('');
  const [requestError, setRequestError] = useState('');
  const [requestSent, setRequestSent] = useState(false);

  const handleRequest = async (e) => {
    e.preventDefault(); 
    setRequestError('');
    try {
      const res = await fetch(`${API}/requests`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`, 
        },
        body: JSON.stringify({ petId: id, message }),
      });
      const data = await res.json();
      if (res.ok) setRequestSent(true);
      else setRequestError(data.message); 
    } catch {
      setRequestError('We could not reach the server. Is the backend running?');
    }
  };
  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await fetch(`${API}/pets/${id}`);
        const data = await res.json();
        if (cancelled) return;
        if (res.ok) setPet(data.pet);
        else setError(data.message || 'We could not find that pet.');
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
  }, [id]);

  if (loading) {
    return (
      <main>
        <p>Loading the pet…</p>
      </main>
    );
  }

  if (error || !pet) {
    return (
      <main>
        <h2>Pet not found</h2>
        <p className="error">{error || 'We could not find that pet.'}</p>
        <Link to="/pets">Back to available pets</Link>
      </main>
    );
  }

  return (
    <main>
      <Link to="/pets">← Back to available pets</Link>

      <article className="pet-detail">
        {pet.imageUrl && (
          <img
            className="pet-detail-img"
            src={pet.imageUrl}
            alt={pet.name}
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
        )}

        <div>
          <h2>{pet.name}</h2>
          <p className="badge-line">
            <span className="badge">{pet.species}</span>
            {pet.ageLabel && <span className="badge">{pet.ageLabel}</span>}
            <span className={`badge ${pet.status === 'adopted' ? 'badge-adopted' : 'badge-available'}`}>
              {pet.status === 'adopted' ? 'Adopted' : 'Available'}
            </span>
          </p>

          {pet.description ? (
            <p>{pet.description}</p>
          ) : (
            <p className="muted">The owner has not added a description yet.</p>
          )}

          <p className="muted">
            Posted by {pet.owner?.name || 'a Pawfect user'}
            {pet.createdAt ? ` on ${new Date(pet.createdAt).toLocaleDateString()}` : ''}
          </p>
                    {/* Use case 4: only a logged-in user, on someone else's available pet */}
          {user && pet.status === 'available' && pet.owner?._id !== user.id && (
            requestSent ? (
              <p>Request sent! See it under <Link to="/requests">My requests</Link>.</p>
            ) : (
              <form onSubmit={handleRequest} className="pet-form">
                <label htmlFor="message">Why would you be a good home for {pet.name}?</label>
                <textarea
                  id="message"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={3}
                />
                <button type="submit">Send adoption request</button>
                {requestError && <p className="error">{requestError}</p>}
              </form>
            )
          )}
        </div>
      </article>
    </main>
  );
}
