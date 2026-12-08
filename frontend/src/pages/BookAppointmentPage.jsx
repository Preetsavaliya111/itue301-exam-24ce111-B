import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

const TIME_SLOTS = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
];

const getDoctorInitials = (name) => {
  if (!name) return 'DR';
  const cleaned = name.replace(/^Dr\.?\s+/i, '').trim();
  const parts = cleaned.split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

const BookAppointmentPage = () => {
  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[0]);
  const [visitType, setVisitType] = useState('in-person');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookedAppointmentNo, setBookedAppointmentNo] = useState('');

  const { token, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const res = await fetch(`${API_URL}/doctors`);
        const data = await res.json();
        if (res.ok && Array.isArray(data.data)) {
          setDoctors(data.data);
          const firstAvailable =
            data.data.find((d) => d.isAvailable) || data.data[0];
          if (firstAvailable) {
            setDoctorId(firstAvailable._id);
          }
        }
      } catch {
        setError('Unable to load doctors list.');
      } finally {
        setLoadingDoctors(false);
      }
    };

    fetchDoctors();
  }, []);

  // Derive payable fee during render (not stored in separate state)
  const selectedDoctor = doctors.find((d) => d._id === doctorId);
  const payableFee = selectedDoctor
    ? visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBookedAppointmentNo('');
    setSubmitting(true);

    try {
      const res = await fetch(`${API_URL}/appointments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          doctorId,
          date,
          timeSlot,
          visitType,
        }),
      });

      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Could not book appointment.');
        return;
      }

      setBookedAppointmentNo(data.data?.appointmentNo || 'Confirmed');
    } catch {
      setError('Network error while booking appointment.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <span className="eyebrow">Outpatient Scheduling</span>
          <h1 className="page-title">Book Appointment</h1>
          <p className="page-subtitle">
            Choose a specialist, select an available morning OPD time slot, and confirm your visit.
          </p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {bookedAppointmentNo && (
        <div className="alert alert-success">
          Appointment confirmed. Your appointment number is{' '}
          <strong>{bookedAppointmentNo}</strong>.
        </div>
      )}

      {loadingDoctors ? (
        <div className="state-panel">
          <div className="spinner" aria-hidden="true" />
          <span>Loading specialist directory...</span>
        </div>
      ) : (
        <div className="booking-grid">
          {/* LEFT COLUMN: Doctor Information Panel + Consultation Summary */}
          <div className="booking-left-col">
            <div className="doctor-profile-card">
              <div className="doctor-profile-banner">
                <div className="doctor-initials" aria-hidden="true">
                  {getDoctorInitials(selectedDoctor?.name)}
                </div>
                <div>
                  <div className="doctor-profile-name">
                    {selectedDoctor ? selectedDoctor.name : 'Select a Doctor'}
                  </div>
                  <div className="doctor-profile-spec">
                    {selectedDoctor ? selectedDoctor.specialization : '—'}
                  </div>
                </div>
              </div>

              <div className="doctor-profile-body">
                <div className="form-group" style={{ marginBottom: '0.25rem' }}>
                  <label htmlFor="doctor">Switch Specialist</label>
                  <select
                    id="doctor"
                    value={doctorId}
                    onChange={(e) => setDoctorId(e.target.value)}
                    required
                  >
                    {doctors.map((doc) => (
                      <option key={doc._id} value={doc._id}>
                        {doc.name} — {doc.specialization}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="doctor-stat-row">
                  <span>Consultation Fee</span>
                  <strong>
                    {selectedDoctor ? `₹${selectedDoctor.consultationFee}` : '—'}
                  </strong>
                </div>

                <div className="doctor-stat-row">
                  <span>Availability Status</span>
                  {selectedDoctor ? (
                    <span
                      className={`availability-pill ${
                        selectedDoctor.isAvailable ? 'available' : 'unavailable'
                      }`}
                    >
                      {selectedDoctor.isAvailable ? 'Available' : 'Unavailable'}
                    </span>
                  ) : (
                    <strong>—</strong>
                  )}
                </div>
              </div>
            </div>

            <aside className="consultation-summary-card">
              <span className="eyebrow">Outpatient Summary</span>
              <h2>Consultation Summary</h2>

              <div className="summary-row">
                <span>Selected Doctor</span>
                <strong>{selectedDoctor ? selectedDoctor.name : '—'}</strong>
              </div>
              <div className="summary-row">
                <span>Specialization</span>
                <strong>{selectedDoctor ? selectedDoctor.specialization : '—'}</strong>
              </div>
              <div className="summary-row">
                <span>Appointment Date</span>
                <strong>{date}</strong>
              </div>
              <div className="summary-row">
                <span>Selected Time Slot</span>
                <strong>{timeSlot}</strong>
              </div>
              <div className="summary-row" style={{ borderBottom: 'none' }}>
                <span>Visit Type</span>
                <strong style={{ textTransform: 'capitalize' }}>{visitType}</strong>
              </div>

              <div className="summary-total">
                <span className="summary-total-label">
                  Payable fee:
                </span>
                <span className="summary-total-value">
                  ₹{payableFee !== null ? payableFee : '___'}
                </span>
              </div>
            </aside>
          </div>

          {/* RIGHT COLUMN: Appointment Scheduling */}
          <form onSubmit={handleSubmit} className="scheduling-panel">
            <div className="scheduling-block">
              <div className="scheduling-block-title">
                <span>1. Appointment Date</span>
                <span className="scheduling-block-hint">Today or upcoming OPD day</span>
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label htmlFor="date" style={{ display: 'none' }}>
                  Appointment Date
                </label>
                <input
                  id="date"
                  type="date"
                  value={date}
                  min={new Date().toISOString().slice(0, 10)}
                  onChange={(e) => setDate(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="scheduling-block">
              <div className="scheduling-block-title">
                <span>2. Select Time Slot</span>
                <span className="scheduling-block-hint">Morning OPD · 30-min intervals</span>
              </div>
              <div className="time-slots-grid" role="group" aria-label="Available time slots">
                {TIME_SLOTS.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    className={`time-slot-btn${timeSlot === slot ? ' selected' : ''}`}
                    onClick={() => setTimeSlot(slot)}
                    aria-pressed={timeSlot === slot}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>

            <div className="scheduling-block">
              <div className="scheduling-block-title">
                <span>3. Visit Type</span>
                <span className="scheduling-block-hint">20% discount on video visits</span>
              </div>
              <div className="visit-type-grid" role="group" aria-label="Visit type">
                <button
                  type="button"
                  className={`visit-type-card${visitType === 'in-person' ? ' selected' : ''}`}
                  onClick={() => setVisitType('in-person')}
                  aria-pressed={visitType === 'in-person'}
                >
                  <span className="visit-type-title">In-person</span>
                  <span className="visit-type-desc">
                    Clinic consultation room visit
                  </span>
                </button>

                <button
                  type="button"
                  className={`visit-type-card${visitType === 'video' ? ' selected' : ''}`}
                  onClick={() => setVisitType('video')}
                  aria-pressed={visitType === 'video'}
                >
                  <span className="visit-type-title">Video</span>
                  <span className="visit-type-desc">
                    Remote consultation · 20% off
                  </span>
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', height: '46px' }}
              disabled={submitting || !doctorId}
            >
              {submitting ? 'Confirming Appointment...' : 'Confirm Appointment'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default BookAppointmentPage;
