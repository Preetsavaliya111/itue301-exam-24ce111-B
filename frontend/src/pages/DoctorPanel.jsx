import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

const STATUS_COLOR_MAP = {
  booked: {
    backgroundColor: '#EFF6FF',
    color: '#1D4ED8',
    borderColor: '#BFDBFE',
  },
  'checked-in': {
    backgroundColor: '#EAF6F6',
    color: '#16858A',
    borderColor: '#B2DFDB',
  },
  'in-consultation': {
    backgroundColor: '#FFF7ED',
    color: '#C2410C',
    borderColor: '#FED7AA',
  },
  completed: {
    backgroundColor: '#F0FDF4',
    color: '#15803D',
    borderColor: '#BBF7D0',
  },
  cancelled: {
    backgroundColor: '#F1F5F9',
    color: '#475569',
    borderColor: '#CBD5E1',
  },
};

const NEXT_STATUS_ACTION = {
  booked: { next: 'checked-in', label: 'Mark Checked-In' },
  'checked-in': { next: 'in-consultation', label: 'Start Consultation' },
  'in-consultation': { next: 'completed', label: 'Mark Completed' },
};

const formatDateDDMMYYYY = (dateValue) => {
  if (!dateValue) return '';
  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.getTime())) return String(dateValue);
  const day = String(parsed.getUTCDate()).padStart(2, '0');
  const month = String(parsed.getUTCMonth() + 1).padStart(2, '0');
  const year = parsed.getUTCFullYear();
  return `${day}/${month}/${year}`;
};

const DoctorPanel = () => {
  const [appointments, setAppointments] = useState([]);
  const [doctorProfile, setDoctorProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  const { token, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDoctorAppointments = async () => {
      setLoading(true);
      setError('');

      try {
        const res = await fetch(`${API_URL}/appointments/doctor`, {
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
          setError(data.message || 'Unable to load assigned appointments.');
          return;
        }

        setDoctorProfile(data.doctor || null);
        setAppointments(Array.isArray(data.data) ? data.data : []);
      } catch {
        setError('Unable to load assigned appointments. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchDoctorAppointments();
  }, [token, logout, navigate]);

  const handleAdvanceStatus = async (appointmentId, nextStatus) => {
    setError('');
    setUpdatingId(appointmentId);

    try {
      const res = await fetch(`${API_URL}/appointments/${appointmentId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: nextStatus }),
      });

      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Failed to update appointment status.');
        return;
      }

      setAppointments((prev) =>
        prev.map((item) => (item._id === appointmentId ? data.data : item))
      );
    } catch {
      setError('Network error while updating appointment status.');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <span className="eyebrow">Clinical Staff Workspace</span>
          <h1 className="page-title">Doctor Panel</h1>
          <p className="page-subtitle">
            {doctorProfile
              ? `${doctorProfile.name} · ${doctorProfile.specialization} — Manage assigned patient visits.`
              : 'Manage outpatient visit progression from check-in through consultation completion.'}
          </p>
        </div>
      </div>

      <div className="clinical-panel" style={{ marginBottom: '1.5rem' }}>
        <div className="workflow-track" style={{ margin: 0 }} aria-label="Visit status progression">
          <div className="workflow-stage">
            <div className="workflow-stage-num">Stage 1</div>
            <div className="workflow-stage-name">booked</div>
          </div>
          <div className="workflow-stage">
            <div className="workflow-stage-num">Stage 2</div>
            <div className="workflow-stage-name">checked-in</div>
          </div>
          <div className="workflow-stage">
            <div className="workflow-stage-num">Stage 3</div>
            <div className="workflow-stage-name">in-consultation</div>
          </div>
          <div className="workflow-stage">
            <div className="workflow-stage-num">Stage 4</div>
            <div className="workflow-stage-name">completed</div>
          </div>
        </div>
      </div>

      {loading && (
        <div className="state-panel">
          <div className="spinner" aria-hidden="true" />
          <span>Loading assigned appointments...</span>
        </div>
      )}

      {!loading && error && <div className="alert alert-error">{error}</div>}

      {!loading && !error && appointments.length === 0 && (
        <div className="state-panel">
          <strong style={{ color: 'var(--medical-blue)', fontSize: '1rem' }}>
            No assigned appointments
          </strong>
          <span>There are currently no appointments scheduled for your profile.</span>
        </div>
      )}

      {!loading && appointments.length > 0 && (
        <div className="appointments-grid">
          {appointments.map((appt) => {
            const badgeStyle = STATUS_COLOR_MAP[appt.status] || {
              backgroundColor: '#F1F5F9',
              color: '#475569',
              borderColor: '#CBD5E1',
            };
            const action = NEXT_STATUS_ACTION[appt.status];

            return (
              <article key={appt._id || appt.appointmentNo} className="appointment-card">
                <div className="appointment-card-top">
                  <span className="appointment-no">{appt.appointmentNo}</span>
                  <span className="badge" style={badgeStyle}>
                    {appt.status}
                  </span>
                </div>

                <div className="appointment-doctor">
                  {appt.patientId?.name || 'Patient'}
                </div>

                <div className="appointment-details-box">
                  <div className="detail-item">
                    <span className="detail-label">Date</span>
                    <span className="detail-value">{formatDateDDMMYYYY(appt.date)}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Time Slot</span>
                    <span className="detail-value">{appt.timeSlot}</span>
                  </div>
                  <div className="detail-item" style={{ gridColumn: '1 / -1' }}>
                    <span className="detail-label">Visit Type</span>
                    <span className="detail-value" style={{ textTransform: 'capitalize' }}>
                      {appt.visitType}
                      {appt.visitType === 'video' && (
                        <span className="video-tag">VIDEO</span>
                      )}
                    </span>
                  </div>
                </div>

                <div className="appointment-card-footer">
                  <div>
                    <span className="detail-label" style={{ display: 'block' }}>
                      Status Action
                    </span>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      {action ? `Next: ${action.next}` : 'Finalized'}
                    </span>
                  </div>

                  {action && (
                    <button
                      type="button"
                      className="btn btn-teal btn-sm"
                      disabled={updatingId === appt._id}
                      onClick={() => handleAdvanceStatus(appt._id, action.next)}
                    >
                      {updatingId === appt._id ? 'Updating...' : action.label}
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default DoctorPanel;
