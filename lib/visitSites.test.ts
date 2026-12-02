import { describe, expect, it } from 'vitest';
import { siteForOrigin } from './visitSites';

describe('siteForOrigin', () => {
  it.each([
    ['https://thommyxay.com', 'Hub'],
    ['https://www.thommyxay.com', 'Hub'],
    ['https://portfolio.thommyxay.com', 'Portfolio'],
    ['https://gallery.thommyxay.com', 'Gallery'],
    ['https://links.thommyxay.com', 'Links'],
  ])('names %s as %s', (origin, name) => {
    expect(siteForOrigin(origin)?.name).toBe(name);
  });

  it.each([
    null,
    '',
    'null',
    'https://evil.com',
    'https://thommyxay.com.evil.com',
    'https://evilthommyxay.com',
    'http://portfolio.thommyxay.com',
  ])('rejects %s', (origin) => {
    expect(siteForOrigin(origin)).toBeNull();
  });
});
