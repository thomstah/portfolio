'use client';

import { useEffect } from 'react';

/**
 * Tells the server a real person opened the page.
 *
 * Reports the visit once per browser session so a reload or a return visit in
 * the same tab stays quiet, and requires JavaScript to run, which already
 * filters the simpler crawlers before the server-side check sees them. A
 * ?ref= tag on the address, from a link I shared, rides along with it.
 */
export function VisitBeacon() {
  useEffect(() => {
    const KEY = 'visit-reported';
    let reported = false;
    try {
      reported = Boolean(sessionStorage.getItem(KEY));
      sessionStorage.setItem(KEY, '1');
    } catch {
      // Private browsing can refuse storage; reporting twice is harmless.
    }

    if (!reported) {
      send({
        referrer: document.referrer,
        path: window.location.pathname,
        ref: new URLSearchParams(window.location.search).get('ref'),
      });
    }

    // One listener for the whole page, so no link needs wiring up by hand.
    const onClick = (e: MouseEvent) => {
      const click = describeClick(e.target);
      if (click) send({ ...click, path: window.location.pathname });
    };
    document.addEventListener('click', onClick, { capture: true });
    return () => document.removeEventListener('click', onClick, { capture: true });
  }, []);

  return null;
}

function send(body: Record<string, unknown>) {
  void fetch('/api/visit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    // keepalive lets the report finish even when the click leaves the page.
    keepalive: true,
  }).catch(() => {
    // Never let analytics surface as an error to a visitor.
  });
}

/**
 * Which clicks are worth a report: the ones that say what a visitor came for.
 * An email link, a link that leaves my sites, or anything marked with
 * data-track="name". Moving between my own subdomains is left out, since the
 * page it lands on reports the visit anyway.
 */
function describeClick(target: EventTarget | null): { event: string; label: string } | null {
  if (!(target instanceof Element)) return null;
  const tracked = target.closest<HTMLElement>('[data-track]');
  if (tracked?.dataset.track) return { event: 'custom', label: tracked.dataset.track };

  const link = target.closest('a[href]');
  if (!(link instanceof HTMLAnchorElement)) return null;
  if (link.protocol === 'mailto:') return { event: 'email', label: '' };
  if (!/^https?:$/.test(link.protocol)) return null;

  const host = link.hostname.replace(/^www\./, '');
  if (host === 'thommyxay.com' || host.endsWith('.thommyxay.com') || link.hostname === window.location.hostname) {
    return null;
  }
  return { event: 'outbound', label: `${host}${link.pathname.replace(/\/$/, '')}` };
}
