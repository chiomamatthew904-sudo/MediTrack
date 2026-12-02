import { supabase } from '../config/supabase.js';
import { sendAppointmentReminderEmail } from './emailservice.js';
import {
  getReminderTime,
  isReminderDue
} from './reminderTiming.js';

function getTodayInNigeria() {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Lagos',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(new Date());

  const values = {};
  parts.forEach((part) => {
    values[part.type] = part.value;
  });

  return `${values.year}-${values.month}-${values.day}`;
}

function addDays(dateString, numberOfDays) {
  const date = new Date(`${dateString}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + numberOfDays);
  return date.toISOString().slice(0, 10);
}

// Fetch appointments and create due reminders
async function processAppointments(appointments) {
  const now = new Date();
  const schedulesByAppointmentId = new Map();

  // Find upcoming appointments whose two-minute reminder window has opened
  const dueAppointments = appointments.filter((appointment) => {
    const status = (appointment.status || '').trim().toLowerCase();

    if (status !== 'upcoming') return false;

    try {
      const reminderTime = getReminderTime(
        appointment.appointment_date,
        appointment.appointment_time
      );
      schedulesByAppointmentId.set(appointment.id, reminderTime);

      return isReminderDue(
        appointment.appointment_date,
        appointment.appointment_time,
        now
      );
    } catch (error) {
      console.error(
        `Appointment ${appointment.id} has an invalid date or time; its reminder was skipped.`,
        error.message
      );
      return false;
    }
  });

  if (dueAppointments.length === 0) return 0;

  // Get unique patient IDs and retrieve notification settings before creating reminders
  const userIds = [
    ...new Set(dueAppointments.map((appointment) => appointment.user_id))
  ];

  const { data: settings, error: settingsError } = await supabase
    .from('notification_settings')
    .select('user_id, enabled, channels')
    .in('user_id', userIds);

  if (settingsError) throw settingsError;

  const settingsByUser = new Map(
    (settings || []).map((setting) => [setting.user_id, setting])
  );

  const enabledDueAppointments = dueAppointments.filter((appointment) => {
    const patientSettings = settingsByUser.get(appointment.user_id);
    if (patientSettings?.enabled === false) return false;
    // Skip if both in-app and email reminder channels are disabled
    if (
      patientSettings?.channels?.inApp === false &&
      patientSettings?.channels?.email === false
    ) {
      return false;
    }
    return true;
  });

  if (enabledDueAppointments.length === 0) return 0;

  const appointmentIds = enabledDueAppointments.map(
    (appointment) => appointment.id
  );

  // Check which reminder notifications already exist
  const { data: existingReminders, error: reminderError } =
    await supabase
      .from('notifications')
      .select('id, appointment_id, message, scheduled_for')
      .eq('notification_type', 'appointment_reminder')
      .in('appointment_id', appointmentIds);

  if (reminderError) throw reminderError;

  const existingByAppointmentId = new Map(
    (existingReminders || []).map((reminder) => [reminder.appointment_id, reminder])
  );

  const buildReminderPayload = (appointment) => {
    return {
      message: `Your appointment at ${appointment.facility_name} is scheduled for ${appointment.appointment_date} at ${appointment.appointment_time}.`,
      scheduled_for: schedulesByAppointmentId
        .get(appointment.id)
        .toISOString()
    };
  };

  // Refresh existing reminders if the appointment details or reminder time changed
  for (const appointment of enabledDueAppointments) {
    const existing = existingByAppointmentId.get(appointment.id);
    if (!existing) continue;

    const payload = buildReminderPayload(appointment);
    if (
      existing.message !== payload.message ||
      !existing.scheduled_for ||
      new Date(existing.scheduled_for).getTime() !==
        new Date(payload.scheduled_for).getTime()
    ) {
      const { error: refreshError } = await supabase
        .from('notifications')
        .update({
          message: payload.message,
          scheduled_for: payload.scheduled_for,
          created_at: now.toISOString(),
          is_read: false,
          email_sent: false
        })
        .eq('id', existing.id);

      if (refreshError) throw refreshError;
    }
  }

  // Create reminder records for appointments without one
  const newNotifications = enabledDueAppointments
    .filter((appointment) => !existingByAppointmentId.has(appointment.id))
    .map((appointment) => {
      const payload = buildReminderPayload(appointment);

      return {
        user_id: appointment.user_id,
        appointment_id: appointment.id,
        title: 'Appointment Reminder',
        message: payload.message,
        notification_type: 'appointment_reminder',
        scheduled_for: payload.scheduled_for
      };
    });

  if (newNotifications.length > 0) {
    const { error: insertError } = await supabase
      .from('notifications')
      .insert(newNotifications);

    if (insertError) throw insertError;

    console.log(`${newNotifications.length} in-app reminder(s) created.`);
  }

  // Retrieve all reminder records, including existing ones
  const { data: reminderRecords, error: recordsError } =
    await supabase
      .from('notifications')
      .select('id, appointment_id, user_id, email_sent')
      .eq('notification_type', 'appointment_reminder')
      .in('appointment_id', appointmentIds);

  if (recordsError) throw recordsError;

  // Retrieve patient email addresses
  const { data: profiles, error: profileError } = await supabase
    .from('profiles')
    .select('id, email')
    .in('id', userIds);

  if (profileError) throw profileError;

  // Send emails independently of in-app notification creation
  for (const reminder of reminderRecords || []) {
    if (reminder.email_sent === true) continue;

    const appointment = enabledDueAppointments.find(
      (item) => item.id === reminder.appointment_id
    );

    if (!appointment) continue;

    const patientSettings = settingsByUser.get(reminder.user_id);

    const patientProfile = (profiles || []).find(
      (profile) => profile.id === reminder.user_id
    );

    // Match the enabled email defaults shown in the patient settings UI.
    if (
      patientSettings?.enabled === false ||
      patientSettings?.channels?.email === false
    ) {
      continue;
    }

    try {
      let recipientEmail = patientProfile?.email;

      if (!recipientEmail) {
        const {
          data: { user },
          error: userError
        } = await supabase.auth.admin.getUserById(reminder.user_id);

        if (userError) throw userError;

        recipientEmail = user?.email;
      }

      if (!recipientEmail) {
        console.error('Appointment reminder skipped: no patient email address is available.');
        continue;
      }

      // Send the appointment reminder email
      await sendAppointmentReminderEmail({
        to: recipientEmail,
        facilityName: appointment.facility_name,
        appointmentDate: appointment.appointment_date,
        appointmentTime: appointment.appointment_time
      });

      // Mark the email as sent only after successful delivery
      const { error: updateError } = await supabase
        .from('notifications')
        .update({ email_sent: true })
        .eq('id', reminder.id);

      if (updateError) throw updateError;

      console.log(
        `Appointment reminder email sent to ${recipientEmail}`
      );

    } catch (emailError) {
      console.error(
        'Appointment reminder email failed:',
        emailError.message
      );
    }
  }

  return newNotifications.length;
}


// Fetch appointments for one patient
async function fetchUpcomingAppointments(userId = null) {
  const today = getTodayInNigeria();
  const lastDate = addDays(today, 7);

  let query = supabase
    .from('appointments')
    .select(`
      id,
      user_id,
      facility_name,
      appointment_date,
      appointment_time,
      reminder_preference,
      status
    `)
    .gte('appointment_date', today)
    .lte('appointment_date', lastDate);

  if (userId) {
    query = query.eq('user_id', userId);
  }

  const { data, error } = await query;

  if (error) throw error;

  return data || [];
}

// Check reminders for one patient
export async function generateDueReminders(userId) {
  if (!userId) {
    throw new Error('A valid patient user ID is required.');
  }

  const appointments = await fetchUpcomingAppointments(userId);

  return processAppointments(appointments);
}

// Automatically check all patients' two-minute reminders
export async function generateTwoMinuteRemindersForAllPatients() {
  const appointments = await fetchUpcomingAppointments();

  if (appointments.length === 0) {
    return 0;
  }

  return processAppointments(appointments);
}

