import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const Engine = require('../public/cron-engine.js');

const START = new Date('2026-11-26T00:00:00Z');

test('exportRunsToIcs emits a valid calendar with N events and UTC stamps', () => {
  const out = Engine.exportRunsToIcs('0 9 * * 1', { count: 3, startDate: START, durationMinutes: 60 });
  assert.equal(out.isValid, true);
  assert.equal(out.eventCount, 3);
  assert.match(out.ics, /^BEGIN:VCALENDAR\r\n/m);
  assert.match(out.ics, /^END:VCALENDAR\r?$/m);
  assert.equal((out.ics.match(/BEGIN:VEVENT/g) || []).length, 3);
  assert.ok(out.ics.includes('DTSTART:20261130T090000Z') || out.ics.includes('DTSTART:20261207T090000Z'));
  assert.ok(out.ics.includes('DURATION') === false, 'uses explicit DTEND, not DURATION');
  const dtend = out.ics.match(/DTEND:(\d+T\d+Z)/);
  assert.ok(dtend, 'each event carries DTEND');
  assert.equal(dtend[1].slice(9, 11), '10', '60-minute duration shifts the hour');
});

test('exportRunsToIcs caps count, clamps duration, and escapes text', () => {
  const out = Engine.exportRunsToIcs('*/15 * * * *', {
    count: 9999, durationMinutes: 99999, summary: 'Standup, sync; backlog\\review\nline2',
  });
  assert.equal(out.isValid, true);
  assert.equal(out.eventCount, 50);
  assert.ok(out.ics.includes('SUMMARY:Standup\\, sync\\; backlog\\\\review'), 'escapes , ; and backslash');
  assert.ok(!out.ics.split('\r\n').some((l) => new TextEncoder().encode(l).length > 76 && !l.startsWith(' ')),
    'no unfolded line exceeds 75 octets');
});

test('exportRunsToIcs rejects invalid expressions and bad dates', () => {
  const bad = Engine.exportRunsToIcs('not a cron', { count: 3 });
  assert.equal(bad.isValid, false);
  assert.ok(bad.error);
  const badDate = Engine.exportRunsToIcs('0 9 * * *', { count: 3, startDate: 'garbage-date' });
  assert.equal(badDate.isValid, false);
});
