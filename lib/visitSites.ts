/**
 * The sites allowed to report visits to /api/visit.
 *
 * Every subdomain sends its beacon here so there is one ntfy topic, one bot
 * filter and one cooldown to maintain. The browser sets the Origin header on
 * these requests, so it decides which site the alert is for; anything not
 * listed is dropped, which keeps strangers' pages from spamming the topic.
 */
export type VisitSite = { name: string; url: string };

const SITES: Record<string, VisitSite> = {
  'thommyxay.com': { name: 'Hub', url: 'https://thommyxay.com' },
  'www.thommyxay.com': { name: 'Hub', url: 'https://www.thommyxay.com' },
  'portfolio.thommyxay.com': { name: 'Portfolio', url: 'https://portfolio.thommyxay.com' },
  'gallery.thommyxay.com': { name: 'Gallery', url: 'https://gallery.thommyxay.com' },
  'links.thommyxay.com': { name: 'Links', url: 'https://links.thommyxay.com' },
};

export function siteForOrigin(origin: string | null | undefined): VisitSite | null {
  if (!origin) return null;
  try {
    const { protocol, hostname } = new URL(origin);
    if (protocol !== 'https:') return null;
    return SITES[hostname] ?? null;
  } catch {
    return null;
  }
}
