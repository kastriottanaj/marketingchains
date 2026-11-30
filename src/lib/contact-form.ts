import type { AstroGlobal } from 'astro';
import { emptyValues, sendContactEmail, validateContact, type ContactState, type SubmissionMeta } from './contact';
import { saveLead, setEmailStatus } from './leads';

/**
 * Runs the contact form for the page it appears on (the home page and /contact).
 *
 * The form posts back to the same page. Each message is saved as a lead in the
 * website's database (src/lib/leads.ts, viewed at /admin) and then emailed to
 * the company mailbox. It counts as received when either step works, so a
 * mail outage loses nothing. Success redirects, so a refresh never resends it;
 * problems re-render the page with the entered values and errors.
 * Returns either the redirect to send or the state to render the form with:
 *
 *   const contact = await handleContactForm(Astro, { path: '/contact', anchor: 'form' });
 *   if (contact instanceof Response) return contact;
 */
export async function handleContactForm(
  Astro: AstroGlobal,
  page: { path: string; anchor: string },
): Promise<ContactState | Response> {
  const sentUrl = `${page.path}?sent=1#${page.anchor}`;

  if (Astro.request.method !== 'POST') {
    return { status: Astro.url.searchParams.get('sent') === '1' ? 'sent' : 'idle', values: emptyValues, errors: {} };
  }

  const data = await Astro.request.formData().catch(() => undefined);
  if (!data) {
    Astro.response.status = 400;
    return { status: 'invalid', values: emptyValues, errors: { message: 'The form could not be read. Please try again.' } };
  }

  const { values, errors, spam } = validateContact(data);
  if (spam) {
    // Pretend it worked so bots learn nothing, but send nothing.
    return Astro.redirect(sentUrl, 303);
  }
  if (Object.keys(errors).length > 0) {
    Astro.response.status = 400;
    return { status: 'invalid', values, errors };
  }

  let ip = 'unknown';
  try {
    ip = Astro.clientAddress;
  } catch {
    // Not every host exposes the visitor's address.
  }
  const meta: SubmissionMeta = {
    ip,
    userAgent: Astro.request.headers.get('user-agent') ?? 'unknown',
    pageUrl: new URL(page.path, Astro.url).href,
    submittedAt: new Date(),
  };

  let leadId: number | undefined;
  try {
    leadId = saveLead(values, meta);
    meta.leadUrl = new URL(`/admin/leads/${leadId}`, Astro.url).href;
  } catch (error) {
    console.error('contact form: could not save the lead', error instanceof Error ? error.message : 'unknown error');
  }

  const result = await sendContactEmail(values, meta);
  if (leadId !== undefined) {
    try {
      setEmailStatus(leadId, result.ok ? 'sent' : result.reason);
    } catch {
      // The lead is saved; only its email status is missing.
    }
  }
  if (result.ok || leadId !== undefined) {
    return Astro.redirect(sentUrl, 303);
  }
  Astro.response.status = 503;
  return { status: result.reason === 'unconfigured' ? 'unavailable' : 'failed', values, errors: {} };
}
