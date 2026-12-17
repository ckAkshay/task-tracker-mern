import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <nav className="navbar">
      <Link to="/" className="brand">
        Task Tracker
      </Link>
      {user && (
        <div className="nav-right">
          <span className="nav-user">Hi, {user.name}</span>
          <button type="button" onClick={handleLogout} className="btn btn-ghost">
            Logout
          </button>
        </div>
      )}
    </nav>
  );
}
