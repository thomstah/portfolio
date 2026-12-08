/**
 * Deciding whether a page view is worth a phone notification.
 *
 * Most traffic to a public site is crawlers, and a real visitor reloads or
 * navigates back. Alerting on all of it means muting the alerts within a day,
 * so the filtering here is the feature rather than an optimisation.
 */
const BOT_MARKERS = [
  'bot', 'crawler', 'spider', 'slurp', 'headless', 'lighthouse', 'preview',
  'curl', 'wget', 'python-requests', 'axios', 'httpx', 'go-http-client',
  'facebookexternalhit', 'embedly', 'quora link preview', 'whatsapp',
  'monitoring', 'pingdom', 'uptime', 'scrapy', 'phantomjs',
];

export function isBot(userAgent: string | undefined | null): boolean {
  // A real browser always sends one, so its absence is the strongest signal.
  if (!userAgent) return true;
  const agent = userAgent.toLowerCase();
  return BOT_MARKERS.some((marker) => agent.includes(marker));
}

export const COOLDOWN_MS = 30 * 60 * 1000;

/**
 * One alert per visitor per cooldown window. The store is a plain map held in
 * memory: nothing is persisted, so at worst a restart lets one extra alert
 * through, which is a better failure than a database to look after.
 */
export function shouldAlert(
  visitorKey: string,
  seen: Map<string, number>,
  now: number = Date.now(),
): boolean {
  for (const [key, at] of seen) {
    if (now - at >= COOLDOWN_MS) seen.delete(key);
  }

  const last = seen.get(visitorKey);
  if (last !== undefined && now - last < COOLDOWN_MS) return false;

  seen.set(visitorKey, now);
  return true;
}

function browserOf(userAgent: string): string {
  if (/edg\//i.test(userAgent)) return 'Edge';
  if (/opr\/|opera/i.test(userAgent)) return 'Opera';
  if (/firefox/i.test(userAgent)) return 'Firefox';
  if (/chrome|crios/i.test(userAgent)) return 'Chrome';
  if (/safari/i.test(userAgent)) return 'Safari';
  return 'a browser';
}

function platformOf(userAgent: string): string {
  if (/iphone/i.test(userAgent)) return 'iPhone';
  if (/ipad/i.test(userAgent)) return 'iPad';
  if (/android/i.test(userAgent)) return 'Android';
  if (/mac os x|macintosh/i.test(userAgent)) return 'Mac';
  if (/windows/i.test(userAgent)) return 'Windows';
  if (/linux/i.test(userAgent)) return 'Linux';
  return '';
}

/**
 * The notification text. Referrer first, because "someone came from LinkedIn"
 * is the part worth reading on a lock screen. No IP address ever appears: it is
 * personal data and adds nothing a location does not already say.
 */
export function describeVisit(visit: {
  ref?: string | null;
  referer?: string | null;
  userAgent?: string | null;
  city?: string | null;
  country?: string | null;
}): string {
  const parts: string[] = [];

  // A tag on a link I shared beats the referrer: it survives apps and browsers
  // that strip the referrer, and it says which of my links did the work.
  if (visit.ref) parts.push(`via ?ref=${visit.ref}`);

  if (visit.referer) {
    try {
      parts.push(`from ${new URL(visit.referer).hostname.replace(/^www\./, '')}`);
    } catch {
      parts.push('from an unknown link');
    }
  } else {
    parts.push('direct visit');
  }

  const place = [visit.city, visit.country].filter(Boolean).join(', ');
  if (place) parts.push(place);

  if (visit.userAgent) {
    parts.push([browserOf(visit.userAgent), platformOf(visit.userAgent)].filter(Boolean).join(' on '));
  }

  return parts.join(' · ');
}

/**
 * The ?ref= tag from a link I shared, such as ?ref=resume or ?ref=linkedin.
 * It is a label I chose, not something about the visitor, so it is kept only
 * if it looks like one: a short word, nothing a stranger could smuggle into a
 * notification.
 */
export function cleanRef(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const ref = raw.trim().toLowerCase();
  return /^[a-z0-9_-]{1,40}$/.test(ref) ? ref : null;
}

/**
 * The destination of a clicked link, as the beacon reports it. Only the
 * characters a hostname and path need survive, so the text that reaches the
 * phone is always a plain link description.
 */
export function cleanLabel(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw.replace(/[^a-zA-Z0-9._/@-]/g, '').slice(0, 80);
}

/**
 * Clicks worth knowing about, because they say what a visitor came for. The
 * list is closed: an unknown event is dropped rather than forwarded, so the
 * route cannot be used to send arbitrary text to the topic.
 */
const EVENTS: Record<string, (label: string) => string | null> = {
  email: () => 'clicked your email',
  outbound: (label) => (label ? `opened ${label}` : null),
  custom: (label) => (label ? `clicked ${label}` : null),
};

export function describeEvent(event: unknown, label: string): string | null {
  if (typeof event !== 'string' || !Object.hasOwn(EVENTS, event)) return null;
  return EVENTS[event](label);
}
