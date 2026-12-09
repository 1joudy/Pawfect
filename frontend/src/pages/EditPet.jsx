import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { API } from '../config';
import { useAuth } from '../context/AuthContext';

const SPECIES = ['Cat', 'Dog', 'Bird', 'Rabbit', 'Other'];

// Use case 3 — the page where the owner edits a pet's details.
export default function EditPet() {
  const { id } = useParams();
  const [form, setForm] = useState(null);
  const [petName, setPetName] = useState('');
  const [loadError, setLoadError] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const { token, user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoadError('');
      try {
        const res = await fetch(`${API}/pets/${id}`);
        const data = await res.json();
        if (cancelled) return;
        if (!res.ok) {
          setLoadError(data.message || 'We could not find that pet.');
        } else if (String(data.pet.owner?._id) !== String(user?.id)) {
          setLoadError('You can only edit pets you posted.');
        } else {
          const pet = data.pet;
          setPetName(pet.name);
          setForm({
            name: pet.name || '',
            species: pet.species || '',
            ageYears: pet.ageYears ?? '',
            description: pet.description || '',
            imageUrl: pet.imageUrl || '',
          });
        }
      } catch {
        if (!cancelled) setLoadError('We could not reach the server. Is the backend running?');
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [id, user]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.name.trim()) {
      setError("Please enter the pet's name.");
      return;
    }
    if (!form.species) {
      setError('Please choose a species.');
      return;
    }

    setSaving(true);
    try {
      const res = await fetch(`${API}/pets/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: form.name.trim(),
          species: form.species,
          ageYears: form.ageYears === '' ? '' : Number(form.ageYears),
          description: form.description.trim(),
          imageUrl: form.imageUrl.trim(),
        }),
      });
      const data = await res.json();

      if (res.ok) {
        // Show the updated pet.
        navigate(`/pets/${data.pet._id}`);
      } else if (res.status === 401) {
        logout();
        navigate('/login');
      } else {
        setError(data.message || 'We could not save your changes. Please try again.');
      }
    } catch {
      setError('We could not reach the server. Is the backend running?');
    } finally {
      setSaving(false);
    }
  };

  if (loadError) {
    return (
      <main>
        <h2>Edit pet</h2>
        <p className="error">{loadError}</p>
        <Link to="/my-pets">Back to my pets</Link>
      </main>
    );
  }

  if (!form) {
    return (
      <main>
        <p>Loading the pet…</p>
      </main>
    );
  }

  return (
    <main>
      <Link to="/my-pets">← Back to my pets</Link>
      <h2>Edit {petName}</h2>

      <form onSubmit={handleSubmit} className="pet-form">
        <label>
          Name
          <input
            name="name"
            placeholder="e.g. Simba"
            value={form.name}
            onChange={handleChange}
            maxLength={80}
            required
          />
        </label>

        <label>
          Species
          <select name="species" value={form.species} onChange={handleChange} required>
            <option value="">Choose a species</option>
            {SPECIES.map((species) => (
              <option key={species} value={species}>
                {species}
              </option>
            ))}
          </select>
        </label>

        <label>
          Age in years
          <input
            name="ageYears"
            type="number"
            min="0"
            step="0.5"
            placeholder="e.g. 2"
            value={form.ageYears}
            onChange={handleChange}
          />
        </label>

        <label>
          Description
          <textarea
            name="description"
            rows="4"
            placeholder="Temperament, health, what the pet needs…"
            value={form.description}
            onChange={handleChange}
            maxLength={2000}
          />
        </label>

        <label>
          Image link (optional)
          {/* A plain text box, so pictures stored in the app can still be edited. */}
          <input
            name="imageUrl"
            type="text"
            placeholder="https://example.com/simba.jpg"
            value={form.imageUrl}
            onChange={handleChange}
          />
        </label>

        <div className="form-actions">
          <button type="submit" disabled={saving}>
            {saving ? 'Saving…' : 'Save changes'}
          </button>
          <Link to="/my-pets">Cancel</Link>
        </div>

        {error && <p className="error">{error}</p>}
      </form>
    </main>
  );
}
