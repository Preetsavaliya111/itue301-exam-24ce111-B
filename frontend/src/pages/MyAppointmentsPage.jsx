import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AppointmentCard from '../components/AppointmentCard';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

const getInitials = (name) => {
  if (!name) return 'P';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

const MyAppointmentsPage = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [visitTypeFilter, setVisitTypeFilter] = useState('All');

  const { user, role, token, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchAppointments = async () => {
      setLoading(true);
      setError('');

      try {
        const res = await fetch(`${API_URL}/appointments/my`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (res.status === 401) {
          logout();
          navigate('/');
          return;
        }

        if (!res.ok) {
          setError('Unable to load your appointments. Please try again.');
          return;
        }

        const data = await res.json();
        setAppointments(Array.isArray(data.data) ? data.data : []);
      } catch {
        setError('Unable to load your appointments. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchAppointments();
  }, [token, logout, navigate]);

  const handleCancel = async (appointmentNo) => {
    const target = appointments.find((a) => a.appointmentNo === appointmentNo);
    if (!target) return;

    try {
      const res = await fetch(`${API_URL}/appointments/${target._id}/cancel`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Failed to cancel appointment.');
        return;
      }

      // Update that appointment in state from the response (no full re-fetch)
      setAppointments((prev) =>
        prev.map((item) => (item._id === target._id ? data.data : item))
      );
    } catch {
      setError('Unable to cancel appointment. Please try again.');
    }
  };

  const filteredAppointments = appointments.filter(
    (a) =>
      (statusFilter === 'All' || a.status === statusFilter) &&
      (visitTypeFilter === 'All' || a.visitType === visitTypeFilter)
  );

  return (
    <div className="container">
      <div className="appointments-workspace">
        {/* LEFT SIDEBAR: Compact Patient Profile Card */}
        <aside className="patient-profile-card">
          <div className="patient-avatar-circle" aria-hidden="true">
            {getInitials(user?.name)}
          </div>
          <div>
            <div className="patient-profile-name">{user?.name || 'Patient'}</div>
            <div style={{ marginTop: '0.35rem' }}>
              <span className="patient-role-badge">{role || 'patient'}</span>
            </div>
          </div>
        </aside>

        {/* MAIN CONTENT */}
        <main>
          <div className="page-header">
            <div>
              <span className="eyebrow">Patient Portal</span>
              <h1 className="page-title">My Appointments</h1>
              <p className="page-subtitle">
                View your scheduled consultations and track your appointment status.
              </p>
            </div>

            <Link to="/book" className="btn btn-teal">
              Book Appointment
            </Link>
          </div>

          <div className="filters-panel">
            <div className="form-group">
              <label htmlFor="statusFilter">Status</label>
              <select
                id="statusFilter"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="All">All</option>
                <option value="booked">booked</option>
                <option value="checked-in">checked-in</option>
                <option value="in-consultation">in-consultation</option>
                <option value="completed">completed</option>
                <option value="cancelled">cancelled</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="visitTypeFilter">Visit Type</label>
              <select
                id="visitTypeFilter"
                value={visitTypeFilter}
                onChange={(e) => setVisitTypeFilter(e.target.value)}
              >
                <option value="All">All</option>
                <option value="in-person">in-person</option>
                <option value="video">video</option>
              </select>
            </div>

            {!loading && !error && (
              <div className="records-count">
                Showing <strong>{filteredAppointments.length}</strong> of{' '}
                <strong>{appointments.length}</strong>
              </div>
            )}
          </div>

          {loading && (
            <div className="state-panel">
              <div className="spinner" aria-hidden="true" />
              <span>Loading your appointments...</span>
            </div>
          )}

          {!loading && error && <div className="alert alert-error">{error}</div>}

          {!loading && !error && filteredAppointments.length === 0 && (
            <div className="state-panel">
              <strong style={{ color: 'var(--medical-blue)', fontSize: '1rem' }}>
                No appointments found
              </strong>
              <span>
                {appointments.length === 0
                  ? 'You do not have any scheduled consultations yet.'
                  : 'No appointments match the selected status or visit-type filters.'}
              </span>
            </div>
          )}

          {!loading && !error && filteredAppointments.length > 0 && (
            <div className="appointments-grid">
              {filteredAppointments.map((appt) => (
                <AppointmentCard
                  key={appt._id || appt.appointmentNo}
                  appointmentNo={appt.appointmentNo}
                  doctorName={appt.doctorId?.name || 'Assigned Doctor'}
                  date={appt.date}
                  timeSlot={appt.timeSlot}
                  visitType={appt.visitType}
                  status={appt.status}
                  fee={appt.fee}
                  onCancel={handleCancel}
                />
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default MyAppointmentsPage;
