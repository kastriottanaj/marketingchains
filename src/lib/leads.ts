import { getDb } from './db';
import { consentText, type ContactValues, type SubmissionMeta } from './contact';

/**
 * Leads: every contact-form message, stored with the same consent record the
 * notification email carries (time, wording shown, IP address, browser, page).
 * Privacy Policy section 2 describes exactly this; change them together.
 */

export const leadStatuses = ['new', 'contacted', 'closed'] as const;
export type LeadStatus = (typeof leadStatuses)[number];
export type EmailStatus = 'sent' | 'failed' | 'unconfigured' | 'pending';

export interface Lead {
  id: number;
  created_at: string;
  updated_at: string;
  name: string;
  email: string;
  phone: string;
  service: string;
  message: string;
  consent: number;
  consent_text: string;
  ip: string;
  user_agent: string;
  page_url: string;
  email_status: EmailStatus;
  status: LeadStatus;
  notes: string;
}

export const isLeadStatus = (value: unknown): value is LeadStatus =>
  typeof value === 'string' && (leadStatuses as readonly string[]).includes(value);

/** Saves a submission and returns its id. */
export function saveLead(values: ContactValues, meta: SubmissionMeta): number {
  const now = meta.submittedAt.toISOString();
  const result = getDb()
    .prepare(
      `INSERT INTO leads (created_at, updated_at, name, email, phone, service, message, consent, consent_text, ip, user_agent, page_url)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      now,
      now,
      values.name,
      values.email,
      values.phone,
      values.service,
      values.message,
      values.consent ? 1 : 0,
      consentText,
      meta.ip,
      meta.userAgent.slice(0, 300),
      meta.pageUrl,
    );
  return Number(result.lastInsertRowid);
}

export function setEmailStatus(id: number, status: EmailStatus) {
  getDb().prepare('UPDATE leads SET email_status = ? WHERE id = ?').run(status, id);
}

/** Newest first, optionally only one status. */
export function listLeads(status?: LeadStatus): Lead[] {
  const db = getDb();
  const rows = status
    ? db.prepare('SELECT * FROM leads WHERE status = ? ORDER BY created_at DESC, id DESC').all(status)
    : db.prepare('SELECT * FROM leads ORDER BY created_at DESC, id DESC').all();
  return rows as unknown as Lead[];
}

export function getLead(id: number): Lead | undefined {
  return getDb().prepare('SELECT * FROM leads WHERE id = ?').get(id) as unknown as Lead | undefined;
}

export function countLeads(): Record<LeadStatus | 'all', number> {
  const rows = getDb().prepare('SELECT status, COUNT(*) AS n FROM leads GROUP BY status').all() as { status: string; n: number }[];
  const counts = { all: 0, new: 0, contacted: 0, closed: 0 };
  for (const row of rows) {
    if (isLeadStatus(row.status)) counts[row.status] = row.n;
    counts.all += row.n;
  }
  return counts;
}

export function updateLead(id: number, changes: { status: LeadStatus; notes: string }) {
  getDb()
    .prepare('UPDATE leads SET status = ?, notes = ?, updated_at = ? WHERE id = ?')
    .run(changes.status, changes.notes, new Date().toISOString(), id);
}

/**
 * Permanent: used to honour deletion requests (Privacy Policy section 9).
 * secure_delete (src/lib/db.ts) overwrites the row; the checkpoint then empties
 * the write-ahead log, which would otherwise still hold the old page for a while.
 */
export function deleteLead(id: number) {
  const db = getDb();
  db.prepare('DELETE FROM leads WHERE id = ?').run(id);
  db.exec('PRAGMA wal_checkpoint(TRUNCATE)');
}

/** "30 Nov 2026, 14:05 UTC": admin pages show UTC so times are never ambiguous. */
export const formatTime = (iso: string) =>
  `${new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'UTC' })} UTC`;

export const emailStatusLabel: Record<EmailStatus, string> = {
  sent: 'Emailed',
  failed: 'Email failed',
  unconfigured: 'Email not set up',
  pending: 'Not emailed yet',
};
