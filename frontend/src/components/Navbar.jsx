import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="navbar">
      <Link to="/" className="brand">Pawfect</Link>
      <nav>
        <Link to="/pets">Browse pets</Link>
        {user ? (
          <>
            <Link to="/pets/new">Post a pet</Link>
            <Link to="/my-pets">My pets</Link>
            <Link to="/adoption-requests">Adoption Requests</Link>
            <Link to="/requests">My requests</Link>
            <span>Hello, {user.name}</span>
            <button onClick={handleLogout}>Log out</button>
          </>
        ) : (
          <>
            <Link to="/login">Log in</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </nav>
    </header>
  );
}