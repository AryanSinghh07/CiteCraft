import { describe, expect, it } from 'vitest';
import type { Publication } from '@/types';
import { citationsByPublicationYear, hIndex, i10Index, rank, researchMetrics, yearSeries } from './metrics';

let id = 0;
const pub = (citations: number | undefined, year = 2024, title = `Paper ${++id}`): Publication => ({
  id: String(id),
  title,
  authors: ['A. Author'],
  year,
  type: 'journal',
  citations,
});
const pubs = (...counts: number[]) => counts.map(c => pub(c));

describe('hIndex', () => {
  it('is 0 with no publications', () => {
    expect(hIndex([])).toBe(0);
  });

  it('is 0 when nothing is cited', () => {
    expect(hIndex(pubs(0, 0, 0))).toBe(0);
  });

  it('finds the largest h with h papers cited at least h times', () => {
    // sorted: 10, 8, 5, 4, 3 → 4 papers have ≥ 4 citations, but not 5 with ≥ 5
    expect(hIndex(pubs(3, 10, 5, 8, 4))).toBe(4);
  });

  it('is limited by the number of papers', () => {
    expect(hIndex(pubs(100, 100))).toBe(2);
  });

  it('counts a paper with exactly h citations', () => {
    expect(hIndex(pubs(3, 3, 3))).toBe(3);
  });

  it('treats a missing citation count as 0', () => {
    expect(hIndex([pub(undefined), pub(5)])).toBe(1);
  });
});

describe('i10Index', () => {
  it('counts papers with at least 10 citations', () => {
    expect(i10Index(pubs(9, 10, 11, 0, 250))).toBe(3);
  });

  it('is 0 with no publications', () => {
    expect(i10Index([])).toBe(0);
  });
});

describe('researchMetrics', () => {
  it('adds up totals and the average', () => {
    const m = researchMetrics(pubs(10, 20, 0));
    expect(m.totalCitations).toBe(30);
    expect(m.averageCitations).toBe(10);
    expect(m.hIndex).toBe(2);
    expect(m.i10Index).toBe(2);
  });

  it('picks the most cited paper', () => {
    const list = [pub(4), pub(40, 2024, 'Top paper'), pub(7)];
    expect(researchMetrics(list).mostCited?.title).toBe('Top paper');
  });

  it('has no most-cited paper when nothing is cited', () => {
    expect(researchMetrics(pubs(0, 0)).mostCited).toBeNull();
  });

  it('does not divide by zero with an empty library', () => {
    expect(researchMetrics([])).toEqual({ hIndex: 0, i10Index: 0, totalCitations: 0, averageCitations: 0, mostCited: null });
  });
});

describe('citationsByPublicationYear and yearSeries', () => {
  const list = [pub(5, 2020), pub(3, 2020), pub(10, 2023)];

  it('groups citations by year, oldest first', () => {
    expect(citationsByPublicationYear(list)).toEqual([
      { year: 2020, citations: 8, publications: 2 },
      { year: 2023, citations: 10, publications: 1 },
    ]);
  });

  it('fills the years in between with zeros', () => {
    expect(yearSeries(list).map(y => [y.year, y.publications, y.citations])).toEqual([
      [2020, 2, 8],
      [2021, 0, 0],
      [2022, 0, 0],
      [2023, 1, 10],
    ]);
  });

  it('is empty for an empty library', () => {
    expect(yearSeries([])).toEqual([]);
  });
});

describe('rank', () => {
  it('counts case-insensitively, most common first, keeping the first spelling', () => {
    expect(rank(['Nature', 'nature', 'Science', ' ', 'NATURE', 'Cell', 'Science'])).toEqual([
      { name: 'Nature', count: 3 },
      { name: 'Science', count: 2 },
      { name: 'Cell', count: 1 },
    ]);
  });

  it('breaks ties alphabetically and respects the limit', () => {
    expect(rank(['b', 'a', 'c'], 2).map(r => r.name)).toEqual(['a', 'b']);
  });
});
