import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

const CONSULTATION_PHOTO_URL =
  'https://images.unsplash.com/photo-1758691463333-c79215e8bc3b?auto=format&fit=crop&w=1400&q=80';

const LoginPage = () => {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setSubmitting(true);

    try {
      if (isRegister) {
        const res = await fetch(`${API_URL}/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, password, phone }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.message || 'Registration failed.');
          return;
        }
        setSuccessMsg('Registration successful. Please sign in with your credentials.');
        setIsRegister(false);
        setPassword('');
      } else {
        const res = await fetch(`${API_URL}/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.message || 'Invalid credentials.');
          return;
        }
        login(data.user, data.token);
        if (data.user?.role === 'doctor') {
          navigate('/doctor');
        } else {
          navigate('/my-appointments');
        }
      }
    } catch {
      setError('Network error. Please ensure the backend server is running.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page-wrap">
      <div className="auth-fullscreen">
        <div className="auth-visual-wrap">
          <section className="auth-visual">
            <img
              src={CONSULTATION_PHOTO_URL}
              alt="Physician in white coat during a clinical consultation"
              className="auth-visual-img"
            />
            <div className="auth-visual-scrim" />

            <div className="auth-visual-caption">
              <span className="eyebrow">MediSlot Multi-Speciality Clinic</span>
              <h1>Better coordination. More connected care.</h1>
              <p>
                Manage specialist appointments, clinical visits and patient schedules
                through one unified healthcare platform.
              </p>
              <div className="auth-visual-meta">
                <span>Morning OPD · 09:00 – 12:30</span>
                <span>In-Person &amp; Video Consultations</span>
              </div>
            </div>
          </section>
        </div>

        <section className="auth-panel">
          <div className="auth-form-box">
            <div className="auth-form-header">
              <span className="eyebrow">
                {isRegister ? 'Patient Registration' : 'Patient & Doctor Access'}
              </span>
              <h2>{isRegister ? 'Create Patient Account' : 'Sign in to MediSlot'}</h2>
            </div>

            {error && <div className="alert alert-error">{error}</div>}
            {successMsg && <div className="alert alert-success">{successMsg}</div>}

            <form onSubmit={handleSubmit}>
              {isRegister && (
                <>
                  <div className="form-group">
                    <label htmlFor="name">Full Name</label>
                    <input
                      id="name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      placeholder="Karan Shah"
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="phone">Phone Number (10 digits)</label>
                    <input
                      id="phone"
                      type="text"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required
                      pattern="\d{10}"
                      placeholder="9876543210"
                    />
                  </div>
                </>
              )}

              <div className="form-group">
                <label htmlFor="email">Email Address</label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="patient@medislot.com"
                />
              </div>

              <div className="form-group">
                <label htmlFor="password">Password</label>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="Enter your password"
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                style={{ width: '100%', height: '44px', marginTop: '0.5rem' }}
                disabled={submitting}
              >
                {submitting
                  ? 'Please wait...'
                  : isRegister
                  ? 'Register Patient Account'
                  : 'Sign In'}
              </button>
            </form>

            <div className="auth-switch">
              <span>
                {isRegister ? 'Already have an account?' : 'New patient at MediSlot?'}
              </span>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => {
                  setIsRegister(!isRegister);
                  setError('');
                  setSuccessMsg('');
                }}
              >
                {isRegister ? 'Sign In' : 'Register'}
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default LoginPage;
