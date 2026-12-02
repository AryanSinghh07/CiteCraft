import { describe, expect, it } from 'vitest';
import { safeUrl } from './safeUrl';

describe('safeUrl', () => {
  it('keeps http and https links', () => {
    expect(safeUrl('https://doi.org/10.1000/xyz')).toBe('https://doi.org/10.1000/xyz');
    expect(safeUrl('http://example.com')).toBe('http://example.com/');
  });

  it('trims spaces around the link', () => {
    expect(safeUrl('  https://orcid.org/0000-0002-1825-0097  ')).toBe('https://orcid.org/0000-0002-1825-0097');
  });

  it.each([
    'javascript:alert(1)',
    'JaVaScRiPt:alert(1)',
    'data:text/html,<script>alert(1)</script>',
    'vbscript:msgbox(1)',
    'file:///etc/passwd',
    'ftp://example.com',
  ])('blocks %s', value => {
    expect(safeUrl(value)).toBeUndefined();
  });

  it.each(['', null, undefined, 'not a url', '/relative/path'])('returns undefined for %s', value => {
    expect(safeUrl(value)).toBeUndefined();
  });
});
