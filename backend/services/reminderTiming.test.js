import assert from 'node:assert/strict';
import test from 'node:test';
import {
  getReminderTime,
  isReminderDue,
  parseAppointmentDateTime
} from './reminderTiming.js';

test('parses appointment time in Nigeria local time', () => {
  assert.equal(
    parseAppointmentDateTime('2026-12-03', '10:00 AM').toISOString(),
    '2026-12-03T09:00:00.000Z'
  );
  assert.equal(
    parseAppointmentDateTime('2026-12-03', '14:30').toISOString(),
    '2026-12-03T13:30:00.000Z'
  );
});

test('schedules the reminder two minutes before the appointment', () => {
  assert.equal(
    getReminderTime('2026-12-03', '10:00 AM').toISOString(),
    '2026-12-03T08:58:00.000Z'
  );
});

test('only reports a reminder due from two minutes before until the appointment', () => {
  assert.equal(
    isReminderDue(
      '2026-12-03',
      '10:00 AM',
      new Date('2026-12-03T08:58:00.000Z')
    ),
    true
  );
  assert.equal(
    isReminderDue(
      '2026-12-03',
      '10:00 AM',
      new Date('2026-12-03T08:57:59.000Z')
    ),
    false
  );
  assert.equal(
    isReminderDue(
      '2026-12-03',
      '10:00 AM',
      new Date('2026-12-03T09:00:00.000Z')
    ),
    false
  );
});

test('rejects invalid appointment dates and times', () => {
  assert.throws(() => parseAppointmentDateTime('2026-02-30', '10:00'));
  assert.throws(() => parseAppointmentDateTime('2026-12-03', '25:00'));
  assert.throws(() => parseAppointmentDateTime('2026-12-03', '13:00 PM'));
});
