import { createHash } from 'node:crypto';
import { NextResponse } from 'next/server';
import {
  COOLDOWN_MS,
  cleanLabel,
  cleanRef,
  describeEvent,
  describeVisit,
  isBot,
  shouldAlert,
} from '../../../lib/visitAlert';
import { siteForOrigin } from '../../../lib/visitSites';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * Visitors seen recently, kept in memory only. A restart or a second instance
 * lets the occasional duplicate through, which is a fair trade for having no
 * database and storing nothing about anybody.
 */
const seen = new Map<string, number>();

/**
 * Identifies a visitor for the cooldown without keeping their address. The IP
 * is hashed with a per-process salt and never stored or sent anywhere.
 */
const SALT = createHash('sha256').update(`${process.pid}-${Date.now()}`).digest('hex');

function visitorKey(site: string, ip: string, userAgent: string, what = 'visit'): string {
  // The site is part of the key so a visitor moving from the hub to the
  // gallery is reported on both, while reloads of either stay quiet. `what`
  // gives each click its own cooldown, so opening the repo after the page
  // still arrives, while clicking it five times does not.
  return createHash('sha256').update(`${SALT}:${site}:${what}:${ip}:${userAgent}`).digest('hex').slice(0, 16);
}

/**
 * The other subdomains post here from their own origin. Echoing back only an
 * allowed origin lets their beacons through without opening the route to
 * every site on the web.
 */
function corsHeaders(origin: string | null): Record<string, string> {
  if (!origin || !siteForOrigin(origin)) return {};
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    Vary: 'Origin',
  };
}

function reply(origin: string | null, body: Record<string, unknown>) {
  return NextResponse.json(body, { headers: corsHeaders(origin) });
}

export function OPTIONS(request: Request) {
  return new NextResponse(null, { status: 204, headers: corsHeaders(request.headers.get('origin')) });
}

export async function POST(request: Request) {
  const headers = request.headers;
  const origin = headers.get('origin');
  const userAgent = headers.get('user-agent') ?? '';
  // Cheapest check first, and it keeps the filter observable without a topic.
  if (isBot(userAgent)) return reply(origin, { ok: true, skipped: 'bot' });

  const site = siteForOrigin(origin);
  if (!site) return reply(origin, { ok: true, skipped: 'unknown site' });

  const topic = process.env.NTFY_TOPIC?.trim();
  // Without a topic there is nothing to notify, and that is not an error worth
  // failing a page view over.
  if (!topic) return reply(origin, { ok: true, skipped: 'not configured' });

  const ip =
    headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    headers.get('x-real-ip') ??
    'unknown';

  // Beacons from other origins send text/plain to skip the CORS preflight, so
  // parse the raw text rather than trusting the content type.
  const body = (await request.text().then(JSON.parse).catch(() => ({}))) as {
    referrer?: string;
    path?: string;
    ref?: unknown;
    event?: unknown;
    label?: unknown;
  };

  let title = `${site.name} visit`;
  let what = 'visit';
  let message: string;

  if (body.event !== undefined) {
    const label = cleanLabel(body.label);
    const action = describeEvent(body.event, label);
    if (!action) return reply(origin, { ok: true, skipped: 'unknown event' });
    title = `${site.name} click`;
    what = `${String(body.event)}:${label}`;
    message = action;
  } else {
    message = describeVisit({
      ref: cleanRef(body.ref),
      referer: body.referrer || headers.get('referer'),
      userAgent,
      // CloudFront adds these in front of Amplify; absent locally, which is fine.
      city: headers.get('cloudfront-viewer-city'),
      country: headers.get('cloudfront-viewer-country'),
    });
  }

  if (!shouldAlert(visitorKey(site.name, ip, userAgent, what), seen)) {
    return reply(origin, { ok: true, skipped: 'cooldown' });
  }

  const path = cleanLabel(body.path);
  // A token makes the topic private: without it anyone who learns the topic
  // name can subscribe and read every visitor's city and referrer.
  const token = process.env.NTFY_TOKEN?.trim();

  try {
    await fetch(`https://ntfy.sh/${topic}`, {
      method: 'POST',
      headers: {
        Title: title,
        Tags: what === 'visit' ? 'eyes' : 'point_right',
        Click: site.url,
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: `${message}${path && path !== '/' ? ` · ${path}` : ''}`,
    });
  } catch {
    // A notification that fails to send must never break the page.
  }

  return reply(origin, { ok: true, cooldownMs: COOLDOWN_MS });
}
