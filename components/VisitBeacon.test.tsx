import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { VisitBeacon } from './VisitBeacon';

function sentBodies(fetchMock: ReturnType<typeof vi.fn>) {
  return fetchMock.mock.calls.map(([, init]) => JSON.parse((init as RequestInit).body as string));
}

// jsdom cannot follow a clicked link; stopping it here, after the beacon's
// capture-phase listener has run, keeps that error out of the test output.
const stayOnPage = (e: Event) => e.preventDefault();

describe('VisitBeacon', () => {
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeAll(() => document.addEventListener('click', stayOnPage));
  afterAll(() => document.removeEventListener('click', stayOnPage));

  beforeEach(() => {
    sessionStorage.clear();
    fetchMock = vi.fn().mockResolvedValue(new Response('{}'));
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    cleanup();
    document.body.innerHTML = '';
    window.history.replaceState(null, '', '/');
    vi.unstubAllGlobals();
  });

  it('reports the visit with the ?ref= tag from the address', () => {
    window.history.replaceState(null, '', '/?ref=resume');
    render(<VisitBeacon />);
    expect(sentBodies(fetchMock)).toEqual([
      expect.objectContaining({ path: '/', ref: 'resume' }),
    ]);
  });

  it('reports the visit only once per session', () => {
    render(<VisitBeacon />);
    cleanup();
    render(<VisitBeacon />);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('reports an email click', () => {
    render(<VisitBeacon />);
    document.body.insertAdjacentHTML('beforeend', '<a href="mailto:me@example.com"><span>mail</span></a>');
    fireEvent.click(document.querySelector('span')!);
    expect(sentBodies(fetchMock)[1]).toMatchObject({ event: 'email' });
  });

  it('reports a link that leaves the site, by destination', () => {
    render(<VisitBeacon />);
    document.body.insertAdjacentHTML('beforeend', '<a href="https://github.com/thomstah/resume-studio/">repo</a>');
    fireEvent.click(document.querySelector('a')!);
    expect(sentBodies(fetchMock)[1]).toMatchObject({ event: 'outbound', label: 'github.com/thomstah/resume-studio' });
  });

  it('stays quiet for links between my own sites and within the page', () => {
    render(<VisitBeacon />);
    document.body.insertAdjacentHTML(
      'beforeend',
      '<a id="a" href="https://gallery.thommyxay.com/">g</a><a id="b" href="#projects">p</a><button id="c">x</button>',
    );
    for (const id of ['a', 'b', 'c']) fireEvent.click(document.getElementById(id)!);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('reports anything marked with data-track by its name', () => {
    render(<VisitBeacon />);
    document.body.insertAdjacentHTML('beforeend', '<button data-track="resume">Resume</button>');
    fireEvent.click(document.querySelector('button')!);
    expect(sentBodies(fetchMock)[1]).toMatchObject({ event: 'custom', label: 'resume' });
  });
});
