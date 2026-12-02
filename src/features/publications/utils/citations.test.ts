import { describe, expect, it } from 'vitest';
import type { Publication } from '@/types';
import { formatBibliography, formatCitation, parseName } from './citations';

const journal: Publication = {
  id: '1',
  title: 'Deep learning for crop disease detection',
  authors: ['John Adam Smith', 'Jane Doe', 'Priya Rao'],
  type: 'journal',
  journal: 'Computers in Agriculture',
  year: 2023,
  doi: '10.1016/j.compag.2023.1',
};

const conference: Publication = {
  id: '2',
  title: 'A CBT chatbot for students',
  authors: ['Kartik Mitra'],
  type: 'conference',
  conference: 'Proc. of HCI',
  year: 2024,
};

const thesis: Publication = {
  id: '3',
  title: 'On graphs',
  authors: ['Lee, Min'],
  type: 'thesis',
  venue: 'IIT Delhi',
  year: 2022,
  url: 'https://example.edu/thesis.pdf',
};

describe('parseName', () => {
  it('reads "First Middle Last"', () => {
    expect(parseName('John Adam Smith')).toEqual({ first: ['John', 'Adam'], last: 'Smith' });
  });

  it('reads "Last, First"', () => {
    expect(parseName('Smith,  John   Adam')).toEqual({ first: ['John', 'Adam'], last: 'Smith' });
  });

  it('handles a single name', () => {
    expect(parseName('Plato')).toEqual({ first: [], last: 'Plato' });
  });
});

describe('formatCitation', () => {
  it('APA', () => {
    expect(formatCitation(journal, 'apa')).toBe(
      'Smith, J. A., Doe, J., & Rao, P. (2023). Deep learning for crop disease detection. Computers in Agriculture. https://doi.org/10.1016/j.compag.2023.1',
    );
  });

  it('APA marks student work types', () => {
    expect(formatCitation(thesis, 'apa')).toBe('Lee, M. (2022). On graphs [Thesis]. IIT Delhi. https://example.edu/thesis.pdf');
  });

  it('MLA', () => {
    expect(formatCitation(journal, 'mla')).toBe(
      'Smith, John Adam, et al. “Deep learning for crop disease detection.” Computers in Agriculture, 2023, https://doi.org/10.1016/j.compag.2023.1.',
    );
  });

  it('IEEE', () => {
    expect(formatCitation(journal, 'ieee')).toBe(
      'J. A. Smith, J. Doe, and P. Rao, “Deep learning for crop disease detection,” Computers in Agriculture, 2023, doi: 10.1016/j.compag.2023.1.',
    );
    expect(formatCitation(conference, 'ieee')).toBe('K. Mitra, “A CBT chatbot for students,” in Proc. of HCI, 2024.');
  });

  it('Harvard', () => {
    expect(formatCitation(journal, 'harvard')).toBe(
      "Smith, J.A., Doe, J. and Rao, P. (2023) 'Deep learning for crop disease detection', Computers in Agriculture. doi:10.1016/j.compag.2023.1.",
    );
  });

  it('Chicago', () => {
    expect(formatCitation(journal, 'chicago')).toBe(
      'Smith, John Adam, Jane Doe, and Priya Rao. 2023. “Deep learning for crop disease detection.” Computers in Agriculture. https://doi.org/10.1016/j.compag.2023.1.',
    );
  });

  it('shortens long author lists', () => {
    const many = { ...journal, authors: Array.from({ length: 8 }, (_, i) => `Author${i} Name${i}`) };
    expect(formatCitation(many, 'ieee')).toMatch(/^A\. Name0 et al\., /);
    expect(formatCitation(many, 'harvard')).toMatch(/^Name0, A\. et al\. \(2023\)/);
  });

  it('does not double a full stop when the title already ends with one', () => {
    expect(formatCitation({ ...conference, title: 'Why?' }, 'apa')).toBe('Mitra, K. (2024). Why? Proc. of HCI.');
  });
});

describe('formatBibliography', () => {
  it('numbers IEEE references in the given order', () => {
    const list = formatBibliography([conference, journal], 'ieee').split('\n');
    expect(list[0]).toMatch(/^\[1\] K\. Mitra/);
    expect(list[1]).toMatch(/^\[2\] J\. A\. Smith/);
  });

  it('sorts other styles alphabetically', () => {
    const list = formatBibliography([journal, conference, thesis], 'apa').split('\n\n');
    expect(list.map(c => c.split(',')[0])).toEqual(['Lee', 'Mitra', 'Smith']);
  });
});
