import { useRef, useState } from 'react';

// Largest width or height we keep, so photos stay small and load fast.
const MAX_SIZE = 1000;

// Shrinks the chosen photo and turns it into text we can save with the pet.
function readPhoto(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, MAX_SIZE / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = 'white';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/jpeg', 0.85));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('That file is not a photo we can open.'));
    };
    img.src = url;
  });
}

// Lets the user choose a pet photo from their computer, or paste a link to one.
export default function ImagePicker({ value, onChange }) {
  const [error, setError] = useState('');
  const fileInput = useRef(null);
  const fromComputer = value.startsWith('data:');

  const handleFile = async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    setError('');
    if (!file.type.startsWith('image/')) {
      setError('Please choose a photo (for example a .jpg or .png file).');
      return;
    }
    try {
      onChange(await readPhoto(file));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="image-picker">
      <span className="image-picker-title">Photo (optional)</span>

      {value && (
        <img
          className="image-picker-preview"
          src={value}
          alt="The pet's photo"
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
          onLoad={(e) => {
            e.currentTarget.style.display = '';
          }}
        />
      )}

      <div className="form-actions">
        <button type="button" onClick={() => fileInput.current.click()}>
          {value ? 'Choose another photo' : 'Choose a photo from your computer'}
        </button>
        {value && (
          <button type="button" className="button-plain" onClick={() => onChange('')}>
            Remove photo
          </button>
        )}
      </div>
      <input ref={fileInput} type="file" accept="image/*" onChange={handleFile} hidden />

      {!fromComputer && (
        <label>
          Or paste an image link
          <input
            name="imageUrl"
            type="text"
            placeholder="https://example.com/simba.jpg"
            value={value}
            onChange={(e) => onChange(e.target.value)}
          />
        </label>
      )}

      {error && <p className="error">{error}</p>}
    </div>
  );
}
