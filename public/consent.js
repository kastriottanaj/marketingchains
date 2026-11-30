// Cookie consent and Google Analytics for this website.
//
// Included only when GA_MEASUREMENT_ID is set (see src/components/CookieConsent.astro).
// Nothing is requested from Google and no cookies are set until the visitor
// clicks Accept. The choice is kept in localStorage (not a cookie) for 12
// months, then the banner asks again. Privacy Policy section 5 says all of
// this; keep them in step.
//
// Plain JavaScript in public/ on purpose: the Content Security Policy only runs
// scripts that carry the page's nonce, and Astro cannot add one to the scripts
// it bundles.

const STORAGE_KEY = 'mc-analytics-consent';
const MAX_AGE_MS = 365 * 24 * 60 * 60 * 1000;

const banner = document.getElementById('cookie-consent');
const measurementId = banner?.dataset.measurementId;

if (banner && measurementId && /^G-[A-Z0-9]+$/.test(measurementId)) {
  const current = banner.querySelector('[data-consent-current]');
  let analyticsLoaded = false;
  let returnFocusTo = null;

  /** The saved choice, or null if there is none or it is over 12 months old. */
  const readChoice = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
      const valid = saved?.choice === 'granted' || saved?.choice === 'denied';
      if (valid && Date.now() - saved.at < MAX_AGE_MS) return saved;
    } catch {
      // Storage blocked or unreadable: treat as no choice.
    }
    return null;
  };

  const saveChoice = (choice) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ choice, at: Date.now() }));
    } catch {
      // Storage blocked: the choice applies to this page only.
    }
  };

  const loadAnalytics = () => {
    // Also undoes stopAnalytics() when Reject and then Accept are clicked on one page.
    window[`ga-disable-${measurementId}`] = false;
    if (analyticsLoaded) return;
    analyticsLoaded = true;

    window.dataLayer = window.dataLayer || [];
    // gtag expects the arguments object itself, not an array.
    window.gtag = function gtag() {
      window.dataLayer.push(arguments);
    };
    // Measurement only: advertising storage and signals stay off.
    window.gtag('consent', 'default', {
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
    });
    window.gtag('js', new Date());
    window.gtag('config', measurementId, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
    });

    const script = document.createElement('script');
    script.async = true;
    script.fetchPriority = 'low';
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
    document.head.append(script);
  };

  /** Stops measuring on this page and deletes the Google Analytics cookies. */
  const stopAnalytics = () => {
    window[`ga-disable-${measurementId}`] = true;

    const names = document.cookie
      .split(';')
      .map((cookie) => cookie.split('=')[0].trim())
      .filter((name) => /^(_ga|_ga_.+|_gid|_gat.*)$/.test(name));
    // Google Analytics sets its cookies on the widest domain it can (for
    // example ".marketingchains.com"), so expire them on every level.
    const labels = location.hostname.split('.');
    const domains = [''];
    for (let i = 0; i < labels.length - 1; i++) domains.push(`; domain=.${labels.slice(i).join('.')}`);
    for (const name of names) {
      for (const domain of domains) document.cookie = `${name}=; max-age=0; path=/${domain}`;
    }
  };

  /** Shows the banner. When the visitor asked for it, focus moves into it. */
  const showBanner = (requested) => {
    const saved = readChoice();
    current.hidden = !saved;
    current.textContent = saved ? `Your current choice: ${saved.choice === 'granted' ? 'accepted' : 'rejected'}.` : '';
    banner.hidden = false;
    // The bar itself takes focus (tabindex="-1"): its title is hidden on phones.
    if (requested) banner.focus();
  };

  const hideBanner = () => {
    banner.hidden = true;
    returnFocusTo?.focus();
    returnFocusTo = null;
  };

  banner.addEventListener('click', (event) => {
    const button = event.target.closest('[data-consent]');
    if (!button) return;
    const choice = button.dataset.consent === 'granted' ? 'granted' : 'denied';
    saveChoice(choice);
    if (choice === 'granted') loadAnalytics();
    else stopAnalytics();
    hideBanner();
  });

  // "Cookie settings" in the footer: hidden until this script runs.
  for (const item of document.querySelectorAll('[data-consent-settings]')) {
    item.hidden = false;
    item.querySelector('button')?.addEventListener('click', (event) => {
      returnFocusTo = event.currentTarget;
      showBanner(true);
    });
  }

  const saved = readChoice();
  if (saved?.choice === 'granted') loadAnalytics();
  else if (saved?.choice === 'denied') stopAnalytics();
  else showBanner(false);
}
