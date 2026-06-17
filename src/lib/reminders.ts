// ============================================================================
// Deadline reminders — .ics generator with email alarms
//
// Architecture: Northstar is frontend-only. Real email delivery happens via
// Google Calendar after you subscribe this .ics. The VALARMs below request
// both DISPLAY (in-app notification) and EMAIL (mailto attendee) alarms.
//
// Setup required (once):
//   1. Click "Download .ics" → import into Google Calendar (or host the file
//      and use "Add by URL" for live updates).
//   2. In Google Calendar settings for this calendar, set default notification
//      to Email at 1 week / 1 day / 1 hour. Some clients honor the embedded
//      ACTION:EMAIL alarms directly; Google Calendar honors per-calendar
//      defaults more reliably than per-event ACTION:EMAIL.
// ============================================================================

import type { College, Opportunity } from '../types';

export const NOTIFICATION_EMAIL = 'dayeon603@gmail.com';

export type TriggerUnit = 'W' | 'D' | 'H' | 'M';

export interface ReminderTrigger {
  amount: number;
  unit: TriggerUnit;
}

export const OPPORTUNITY_REMINDERS: ReminderTrigger[] = [
  { amount: 1, unit: 'W' },
  { amount: 1, unit: 'D' },
  { amount: 1, unit: 'H' },
];

export const COLLEGE_REMINDERS: ReminderTrigger[] = [
  { amount: 60, unit: 'D' },
  { amount: 30, unit: 'D' },
  { amount: 14, unit: 'D' },
  { amount: 1, unit: 'D' },
  { amount: 1, unit: 'H' },
];

export interface DeadlineItem {
  uid: string;
  summary: string;
  date: string;          // ISO date (YYYY-MM-DD) treated as KST 23:59:59, or full ISO datetime
  description?: string;
  url?: string;
  category: 'College' | 'Opportunity';
  reminderTriggers: ReminderTrigger[];
}

export function collectDeadlines(colleges: College[], opportunities: Opportunity[]): DeadlineItem[] {
  const out: DeadlineItem[] = [];

  for (const c of colleges) {
    for (const [plan, date] of Object.entries(c.deadlines)) {
      if (!date || (date as string).startsWith('[')) continue;
      out.push({
        uid: `college-${c.id}-${plan}`,
        summary: `${c.shortName} · ${plan} deadline`,
        date: date as string,
        description: `Priority plan: ${c.priorityPlan}\nPlatform: ${c.applicationFormat.platform}\nTier: ${c.tier}`,
        category: 'College',
        reminderTriggers: COLLEGE_REMINDERS,
      });
    }
  }

  for (const o of opportunities) {
    if (!o.deadline || o.deadline.startsWith('[')) continue;
    out.push({
      uid: `opp-${o.id}`,
      summary: `${o.title} — ${o.type} (${o.prestige})`,
      date: o.deadline,
      description: `${o.organizer}\n${o.description}\n\nApply: ${o.registrationLink}\nDetails: ${o.officialLink}`,
      url: o.registrationLink,
      category: 'Opportunity',
      reminderTriggers: OPPORTUNITY_REMINDERS,
    });
  }

  out.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  return out;
}

// ----------------------------------------------------------------------------
// .ics generator — timed events (KST end-of-day default) so 1H triggers work
// ----------------------------------------------------------------------------
function toIcsUtc(d: Date): string {
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  const hh = String(d.getUTCHours()).padStart(2, '0');
  const mm = String(d.getUTCMinutes()).padStart(2, '0');
  const ss = String(d.getUTCSeconds()).padStart(2, '0');
  return `${y}${m}${day}T${hh}${mm}${ss}Z`;
}

function deadlineToUtc(iso: string): { dtstart: string; dtend: string } {
  // Date-only YYYY-MM-DD is treated as KST 23:59:59 (deadline end-of-day).
  // KST = UTC+9, so 23:59:59 KST = 14:59:59 UTC same date.
  const start = /^\d{4}-\d{2}-\d{2}$/.test(iso)
    ? new Date(`${iso}T23:59:59+09:00`)
    : new Date(iso);
  const end = new Date(start.getTime() + 60 * 60 * 1000); // 1-hour event window
  return { dtstart: toIcsUtc(start), dtend: toIcsUtc(end) };
}

function icsStamp(): string {
  return toIcsUtc(new Date());
}

function esc(s: string): string {
  return s.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');
}

function triggerToDuration(t: ReminderTrigger): string {
  switch (t.unit) {
    case 'W': return `-P${t.amount}W`;
    case 'D': return `-P${t.amount}D`;
    case 'H': return `-PT${t.amount}H`;
    case 'M': return `-PT${t.amount}M`;
  }
}

function triggerLabel(t: ReminderTrigger): string {
  const unitName = t.unit === 'W' ? 'week' : t.unit === 'D' ? 'day' : t.unit === 'H' ? 'hour' : 'min';
  return `${t.amount} ${unitName}${t.amount === 1 ? '' : 's'}`;
}

export function buildIcs(items: DeadlineItem[]): string {
  const now = icsStamp();
  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Northstar OS//Deadline Reminders//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:Northstar OS — Deadlines',
    'X-WR-TIMEZONE:Asia/Seoul',
    'X-APPLE-CALENDAR-COLOR:#FF6B35',
  ];

  for (const it of items) {
    const { dtstart, dtend } = deadlineToUtc(it.date);
    lines.push('BEGIN:VEVENT');
    lines.push(`UID:${it.uid}@northstar.os`);
    lines.push(`DTSTAMP:${now}`);
    lines.push(`DTSTART:${dtstart}`);
    lines.push(`DTEND:${dtend}`);
    lines.push(`SUMMARY:${esc(it.summary)}`);
    if (it.description) lines.push(`DESCRIPTION:${esc(it.description)}`);
    if (it.url) lines.push(`URL:${it.url}`);
    lines.push(`CATEGORIES:${it.category}`);

    for (const trig of it.reminderTriggers) {
      const dur = triggerToDuration(trig);
      const label = triggerLabel(trig);
      const alarmText = `${it.summary} in ${label}`;

      // EMAIL alarm — Google/Apple support varies. Honored when the calendar
      // client routes ACTION:EMAIL alarms (some respect per-event, others
      // override with calendar defaults).
      lines.push('BEGIN:VALARM');
      lines.push(`TRIGGER:${dur}`);
      lines.push('ACTION:EMAIL');
      lines.push(`ATTENDEE:mailto:${NOTIFICATION_EMAIL}`);
      lines.push(`SUMMARY:${esc(alarmText)}`);
      lines.push(`DESCRIPTION:${esc(`${alarmText}\n${it.url || ''}`)}`);
      lines.push('END:VALARM');

      // DISPLAY alarm — universally supported in-app notification fallback.
      lines.push('BEGIN:VALARM');
      lines.push(`TRIGGER:${dur}`);
      lines.push('ACTION:DISPLAY');
      lines.push(`DESCRIPTION:${esc(alarmText)}`);
      lines.push('END:VALARM');
    }

    lines.push('END:VEVENT');
  }
  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}

export function downloadIcs(items: DeadlineItem[], filename = 'northstar-deadlines.ics'): void {
  const ics = buildIcs(items);
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
}

// ----------------------------------------------------------------------------
// mailto: summary — open Gmail compose with next 60 days of deadlines
// ----------------------------------------------------------------------------
export function buildMailto(items: DeadlineItem[], to: string = NOTIFICATION_EMAIL, windowDays = 60): string {
  const cutoff = Date.now() + windowDays * 86_400_000;
  const soon = items.filter(i => {
    const t = new Date(i.date).getTime();
    return t >= Date.now() && t <= cutoff;
  });
  const subject = `Northstar — next ${windowDays}d deadlines (${soon.length})`;
  const bodyLines = [
    `Deadline summary generated ${new Date().toLocaleDateString()}.`,
    ``,
    ...soon.map(i => {
      const d = new Date(i.date);
      const days = Math.ceil((d.getTime() - Date.now()) / 86_400_000);
      return `• ${d.toISOString().slice(0, 10)} (in ${days}d) — ${i.summary}${i.url ? `\n    ${i.url}` : ''}`;
    }),
    ``,
    `Subscribe the .ics feed to get auto reminders in Gmail / Google Calendar.`,
  ];
  const body = bodyLines.join('\n');
  return `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
