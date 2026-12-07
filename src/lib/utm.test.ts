import { describe, it, expect, beforeEach } from 'vitest';
import {
  parseUtmFromSearch,
  captureUtmFromUrl,
  getUtmAttribution,
  formatUtmTag,
} from './utm';

describe('UTM Attribution Utility (utm.ts)', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.history.replaceState({}, '', '/');
  });

  it('parses standard UTM parameters and ad click IDs from query string', () => {
    const parsed = parseUtmFromSearch(
      '?utm_source=google&utm_medium=cpc&utm_campaign=autoclave_q4&utm_term=jual+autoclave&utm_content=rsa_1&gclid=test123'
    );

    expect(parsed).toEqual({
      utmSource: 'google',
      utmMedium: 'cpc',
      utmCampaign: 'autoclave_q4',
      utmTerm: 'jual autoclave',
      utmContent: 'rsa_1',
      gclid: 'test123',
    });
  });

  it('infers google/cpc when gclid is present without explicit utm_source', () => {
    window.history.replaceState({}, '', '/katalog/daihan-lac-1021sv-autoclave?gclid=abc999');
    const captured = captureUtmFromUrl(1_000_000);

    expect(captured).toMatchObject({
      utmSource: 'google',
      utmMedium: 'cpc',
      gclid: 'abc999',
      landingPage: '/katalog/daihan-lac-1021sv-autoclave',
    });
  });

  it('preserves stored attribution across internal navigation and expires after 30 days', () => {
    const t0 = 1_700_000_000_000;
    window.history.replaceState({}, '', '/ready-stock?utm_source=linkedin&utm_medium=paid_social&utm_campaign=b2b_lab');
    captureUtmFromUrl(t0);

    // Navigate internally without UTM params
    window.history.replaceState({}, '', '/katalog');
    const persisted = captureUtmFromUrl(t0 + 60_000);
    expect(persisted?.utmSource).toBe('linkedin');
    expect(persisted?.utmCampaign).toBe('b2b_lab');

    // After 31 days -> expired
    const thirtyOneDaysMs = 31 * 24 * 60 * 60 * 1000;
    expect(getUtmAttribution(t0 + thirtyOneDaysMs)).toBeNull();
  });

  it('formats compact UTM tag for CRM logs and Telegram notifications', () => {
    expect(
      formatUtmTag({
        utmSource: 'google',
        utmMedium: 'cpc',
        utmCampaign: 'ready_stock',
        landingPage: '/ready-stock',
      })
    ).toBe('[UTM: google/cpc/ready_stock | lp=/ready-stock]');

    expect(formatUtmTag(null)).toBe('');
  });
});
