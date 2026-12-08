const appointmentEvents = require('../events/appointmentEvents');

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

appointmentEvents.on('appointment-booked', async (payload) => {
  try {
    const { appointmentNo, doctorName, date, timeSlot } = payload || {};
    const startTs = new Date().toISOString();
    console.log(
      `[REMINDER] start | ${startTs} | Sending SMS for ${appointmentNo} (${doctorName}, ${new Date(date).toISOString().slice(0, 10)} ${timeSlot})`
    );

    await delay(2000);

    const doneTs = new Date().toISOString();
    console.log(
      `[REMINDER] done  | ${doneTs} | SMS reminder delivered for ${appointmentNo}`
    );
  } catch (err) {
    console.error('[REMINDER] error | Failed to process reminder:', err.message);
  }
});
