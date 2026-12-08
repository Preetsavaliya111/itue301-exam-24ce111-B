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

const formatDateDDMMYYYY = (dateValue) => {
  if (!dateValue) return '';
  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.getTime())) return String(dateValue);
  const day = String(parsed.getUTCDate()).padStart(2, '0');
  const month = String(parsed.getUTCMonth() + 1).padStart(2, '0');
  const year = parsed.getUTCFullYear();
  return `${day}/${month}/${year}`;
};

const AppointmentCard = ({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) => {
  const badgeStyle = STATUS_COLOR_MAP[status] || {
    backgroundColor: '#F1F5F9',
    color: '#475569',
    borderColor: '#CBD5E1',
  };

  return (
    <article className="appointment-card">
      <div className="appointment-card-top">
        <span className="appointment-no">{appointmentNo}</span>
        <span className="badge" style={badgeStyle}>
          {status}
        </span>
      </div>

      <div className="appointment-doctor">{doctorName}</div>

      <div className="appointment-details-box">
        <div className="detail-item">
          <span className="detail-label">Date</span>
          <span className="detail-value">{formatDateDDMMYYYY(date)}</span>
        </div>
        <div className="detail-item">
          <span className="detail-label">Time Slot</span>
          <span className="detail-value">{timeSlot}</span>
        </div>
        <div className="detail-item" style={{ gridColumn: '1 / -1' }}>
          <span className="detail-label">Visit Type</span>
          <span className="detail-value" style={{ textTransform: 'capitalize' }}>
            {visitType}
            {visitType === 'video' && <span className="video-tag">VIDEO</span>}
          </span>
        </div>
      </div>

      <div className="appointment-card-footer">
        <div>
          <span className="detail-label" style={{ display: 'block' }}>
            Consultation Fee
          </span>
          <span className="appointment-fee">₹{fee}</span>
        </div>

        {status === 'booked' && (
          <button
            type="button"
            className="btn btn-danger-outline btn-sm"
            onClick={() => onCancel(appointmentNo)}
          >
            Cancel
          </button>
        )}
      </div>
    </article>
  );
};

export default AppointmentCard;
