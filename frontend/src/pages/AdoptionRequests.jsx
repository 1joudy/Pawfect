
import { useEffect, useState } from 'react';
import { API } from '../config';
import { useAuth } from '../context/AuthContext';

export default function AdoptionRequests() {
  const { token } = useAuth();

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Load adoption requests received by the owner
  const getRequests = async () => {
    try {
      const response = await fetch(`${API}/owner/requests`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Could not load requests.');
      }

      setRequests(data.requests);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      getRequests();
    } else {
      setLoading(false);
      setError('Please log in first.');
    }
  }, [token]);

  // Accept or reject an adoption request
  const updateRequest = async (id, action) => {
    try {
      const response = await fetch(
        `${API}/owner/requests/${id}/${action}`,
        {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Something went wrong.');
      }

      alert(data.message);
      await getRequests();

    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) {
    return <main><p>Loading requests...</p></main>;
  }

  return (
    <main>
      <h2>Adoption Requests</h2>

      {error && <p className="error">{error}</p>}

      {requests.length === 0 ? (
        <p className="muted">
          You have no adoption requests yet.
        </p>
      ) : (
        <div>
          {requests.map((request) => (
            <div key={request._id}>
              <h3>{request.pet?.name || 'Pet'}</h3>

              <p>
                Applicant: {request.applicant?.name || 'Unknown'}
              </p>

              <p>
                Email: {request.applicant?.email || 'Not available'}
              </p>

              <p>
                Message: {request.message || 'No message provided.'}
              </p>

              <p>
                Status: <span className="badge">{request.status}</span>
              </p>

              {request.status === 'pending' && (
                <div>
                  <button
                    onClick={() => updateRequest(request._id, 'accept')}
                  >
                    Accept
                  </button>

                  <button
                    onClick={() => updateRequest(request._id, 'reject')}
                  >
                    Reject
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
