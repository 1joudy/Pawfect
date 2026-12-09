import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { API } from '../config';
import { useAuth } from '../context/AuthContext';

export default function MyRequests() {
  const { token } = useAuth();
  const [requests, setRequests] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  // Load my requests once, when the page opens
  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch(`${API}/requests/mine`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (res.ok) setRequests(data.requests);
        else setError(data.message);
      } catch {
        setError('We could not reach the server. Is the backend running?');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [token]);

  // Withdraw = delete the request, then take it off the list
  const handleWithdraw = async (requestId) => {
    setError('');
    try {
      const res = await fetch(`${API}/requests/${requestId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) setRequests(requests.filter((r) => r._id !== requestId));
      else setError(data.message);
    } catch {
      setError('We could not reach the server. Is the backend running?');
    }
  };

  if (loading) {
    return (
      <main>
        <p>Loading your requests…</p>
      </main>
    );
  }

  return (
    <main>
      <h2>My requests</h2>
      {error && <p className="error">{error}</p>}
      {requests.length === 0 ? (
        <p className="muted">
          You have not sent any adoption requests yet. <Link to="/pets">Browse pets</Link>
        </p>
      ) : (
        <ul>
          {requests.map((r) => (
            <li key={r._id}>
              {r.pet ? <Link to={`/pets/${r.pet._id}`}>{r.pet.name}</Link> : 'A pet that was removed'}
              {' '}<span className="badge">{r.status}</span>
              {r.message && <p className="muted">"{r.message}"</p>}
              {r.status === 'pending' && (
                <button onClick={() => handleWithdraw(r._id)}>Withdraw</button>
              )}
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}