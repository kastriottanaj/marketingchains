import type { AstroGlobal } from 'astro';
import { emptyValues, sendContactEmail, validateContact, type ContactState } from './contact';

/**
 * Runs the contact form for the page it appears on (the home page and /contact).
 *
 * The form posts back to the same page. Success redirects, so a refresh never
 * resends it; problems re-render the page with the entered values and errors.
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
  const result = await sendContactEmail(values, {
    ip,
    userAgent: Astro.request.headers.get('user-agent') ?? 'unknown',
    pageUrl: new URL(page.path, Astro.url).href,
    submittedAt: new Date(),
  });
  if (result.ok) {
    return Astro.redirect(sentUrl, 303);
  }
  Astro.response.status = 503;
  return { status: result.reason === 'unconfigured' ? 'unavailable' : 'failed', values, errors: {} };
}
