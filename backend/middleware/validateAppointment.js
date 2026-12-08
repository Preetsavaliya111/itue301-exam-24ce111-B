const mongoose = require('mongoose');
const { ALLOWED_TIME_SLOTS, VISIT_TYPES } = require('../models/Appointment');

const parseUtcMidnight = (dateInput) => {
  if (!dateInput) return null;
  const parsed = new Date(dateInput);
  if (Number.isNaN(parsed.getTime())) return null;

  return new Date(
    Date.UTC(parsed.getUTCFullYear(), parsed.getUTCMonth(), parsed.getUTCDate())
  );
};

const validateAppointment = (req, res, next) => {
  const { doctorId, date, timeSlot, visitType } = req.body;

  if (!doctorId || !mongoose.isValidObjectId(doctorId)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid or missing doctorId.',
    });
  }

  const utcDate = parseUtcMidnight(date);
  if (!utcDate) {
    return res.status(400).json({
      success: false,
      message: 'Invalid or missing appointment date.',
    });
  }

  const now = new Date();
  const todayUtc = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
  );
  if (utcDate < todayUtc) {
    return res.status(400).json({
      success: false,
      message: 'Appointment date cannot be in the past.',
    });
  }

  if (!timeSlot || !ALLOWED_TIME_SLOTS.includes(timeSlot)) {
    return res.status(400).json({
      success: false,
      message: `Invalid timeSlot. Allowed values: ${ALLOWED_TIME_SLOTS.join(', ')}`,
    });
  }

  const normalizedVisitType = visitType || 'in-person';
  if (!VISIT_TYPES.includes(normalizedVisitType)) {
    return res.status(400).json({
      success: false,
      message: `Invalid visitType. Allowed values: ${VISIT_TYPES.join(', ')}`,
    });
  }

  req.validatedAppointment = {
    doctorId,
    date: utcDate,
    timeSlot,
    visitType: normalizedVisitType,
  };

  next();
};

module.exports = validateAppointment;
