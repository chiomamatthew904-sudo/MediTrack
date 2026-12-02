const reminderLeadTimeMs = 2 * 60 * 1000;

export function parseAppointmentDateTime(date, time) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new Error('Appointment date must use YYYY-MM-DD format.');
  }

  const dateCheck = new Date(`${date}T00:00:00.000Z`);
  if (
    Number.isNaN(dateCheck.getTime()) ||
    dateCheck.toISOString().slice(0, 10) !== date
  ) {
    throw new Error('Appointment date is invalid.');
  }

  const timeMatch = String(time || '').trim().match(
    /^(\d{1,2})(?::([0-5]\d))?(?::([0-5]\d))?\s*([ap]m)?$/i
  );

  if (!timeMatch) {
    throw new Error('Appointment time must be a valid 12-hour or 24-hour time.');
  }

  let hour = Number(timeMatch[1]);
  const minute = Number(timeMatch[2] || 0);
  const meridiem = timeMatch[4]?.toLowerCase();

  if (meridiem) {
    if (hour < 1 || hour > 12) {
      throw new Error('Appointment time has an invalid hour.');
    }

    hour = (hour % 12) + (meridiem === 'pm' ? 12 : 0);
  } else if (hour > 23) {
    throw new Error('Appointment time has an invalid hour.');
  }

  const localTime = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
  const appointmentAt = new Date(`${date}T${localTime}:00+01:00`);

  if (Number.isNaN(appointmentAt.getTime())) {
    throw new Error('Appointment date and time are invalid.');
  }

  return appointmentAt;
}

export function getReminderTime(date, time) {
  return new Date(parseAppointmentDateTime(date, time).getTime() - reminderLeadTimeMs);
}

export function isReminderDue(date, time, now = new Date()) {
  const appointmentAt = parseAppointmentDateTime(date, time);
  const reminderAt = new Date(appointmentAt.getTime() - reminderLeadTimeMs);

  return now >= reminderAt && now < appointmentAt;
}
