import type { APIRoute } from 'astro';
import { isLeadStatus, listLeads } from '../../lib/leads';

/**
 * Admin: all leads (or one status, ?status=new) as a CSV file for a
 * spreadsheet or CRM. Password-protected by src/middleware.ts.
 */
const columns = [
  ['id', 'ID'],
  ['created_at', 'Received (UTC)'],
  ['name', 'Name'],
  ['email', 'Email'],
  ['phone', 'Phone'],
  ['service', 'Service'],
  ['message', 'Message'],
  ['consent', 'SMS/email consent'],
  ['status', 'Status'],
  ['notes', 'Notes'],
  ['email_status', 'Notification email'],
  ['consent_text', 'Consent wording shown'],
  ['ip', 'IP address'],
  ['user_agent', 'Browser'],
  ['page_url', 'Page'],
] as const;

/**
 * Quotes every cell. A cell that a spreadsheet would run as a formula (it
 * starts with = + - @ or a tab or carriage return) gets a leading apostrophe,
 * so a lead named "=HYPERLINK(...)" stays plain text.
 */
const cell = (value: unknown) => {
  let text = String(value ?? '');
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
};

export const GET: APIRoute = ({ url }) => {
  const filter = url.searchParams.get('status');
  const status = isLeadStatus(filter) ? filter : undefined;
  const leads = listLeads(status);

  const lines = [
    columns.map(([, label]) => cell(label)).join(','),
    ...leads.map((lead) =>
      columns.map(([key]) => cell(key === 'consent' ? (lead.consent ? 'Yes' : 'No') : lead[key])).join(','),
    ),
  ];

  const date = new Date().toISOString().slice(0, 10);
  // The byte-order mark makes Excel read the file as UTF-8 (names with accents).
  return new Response(`﻿${lines.join('\r\n')}\r\n`, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="leads-${status ?? 'all'}-${date}.csv"`,
    },
  });
};
