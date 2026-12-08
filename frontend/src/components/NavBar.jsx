import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NavBar = () => {
  const { user, token, role, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const homePath = !token ? '/' : role === 'doctor' ? '/doctor' : '/my-appointments';

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to={homePath} className="navbar-brand">
          <svg
            width="34"
            height="34"
            viewBox="0 0 34 34"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <rect width="34" height="34" rx="6" fill="#153B5B" />
            <path
              d="M17 8V26M8 17H26"
              stroke="#FFFFFF"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            <circle cx="25.5" cy="8.5" r="2.5" fill="#16858A" />
          </svg>
          <div className="brand-wordmark">
            <span className="brand-title">MediSlot</span>
            <span className="brand-sub">Multi-Speciality Clinic Portal</span>
          </div>
        </Link>

        <nav className="navbar-links" aria-label="Primary navigation">
          {!token ? (
            <Link to="/" className={`nav-link${pathname === '/' ? ' active' : ''}`}>
              Patient &amp; Doctor Portal
            </Link>
          ) : (
            <>
              {role === 'patient' && (
                <>
                  <Link
                    to="/book"
                    className={`nav-link${pathname === '/book' ? ' active' : ''}`}
                  >
                    Book Appointment
                  </Link>
                  <Link
                    to="/my-appointments"
                    className={`nav-link${
                      pathname === '/my-appointments' ? ' active' : ''
                    }`}
                  >
                    My Appointments
                  </Link>
                </>
              )}

              {role === 'doctor' && (
                <Link
                  to="/doctor"
                  className={`nav-link${pathname === '/doctor' ? ' active' : ''}`}
                >
                  Doctor Panel
                </Link>
              )}

              <div className="navbar-user">
                <div className="user-meta">
                  <span className="user-name">{user?.name}</span>
                  <span className="user-role">{role}</span>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="btn btn-outline btn-sm"
                >
                  Sign Out
                </button>
              </div>
            </>
          )}
        </nav>
      </div>
    </header>
  );
};

export default NavBar;
