import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { API } from '../config';
import { useAuth } from '../context/AuthContext';

const SPECIES = ['Cat', 'Dog', 'Bird', 'Rabbit', 'Other'];

const EMPTY_FORM = {
  name: '',
  species: '',
  ageYears: '',
  description: '',
  imageUrl: '',
};

export default function PostPet() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const { token, logout } = useAuth();
  const navigate = useNavigate();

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
      const res = await fetch(`${API}/pets`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: form.name.trim(),
          species: form.species,
          ageYears: form.ageYears === '' ? undefined : Number(form.ageYears),
          description: form.description.trim(),
          imageUrl: form.imageUrl.trim(),
        }),
      });
      const data = await res.json();

      if (res.ok) {
        // Straight to the new pet's own page, which also proves it was saved.
        navigate(`/pets/${data.pet._id}`);
      } else if (res.status === 401) {
        logout();
        navigate('/login');
      } else {
        setError(data.message || 'We could not save this pet. Please try again.');
      }
    } catch {
      setError('We could not reach the server. Is the backend running?');
    } finally {
      setSaving(false);
    }
  };

  return (
    <main>
      <h2>Post a pet for adoption</h2>
      <p className="muted">
        Add a pet you want to rehome. It appears on the available pets page straight away.
      </p>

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
          <input
            name="imageUrl"
            type="url"
            placeholder="https://example.com/simba.jpg"
            value={form.imageUrl}
            onChange={handleChange}
          />
        </label>

        <div className="form-actions">
          <button type="submit" disabled={saving}>
            {saving ? 'Posting…' : 'Post pet'}
          </button>
          <Link to="/pets">Cancel</Link>
        </div>

        {error && <p className="error">{error}</p>}
      </form>
    </main>
  );
}
