import { describe, expect, it } from 'vitest';
import type { Publication } from '@/types';
import { cleanLatex, parseBibtex, toBibtex } from './bibtex';

describe('cleanLatex', () => {
  it.each([
    ["Schr{\\\"o}dinger", 'Schrödinger'],
    ["{\\'e}cole", 'école'],
    ["\\'{e}t\\'{e}", 'été'],
    ['Erd\\H{o}s', 'Erdős'],
    ['Fran\\c{c}ois', 'François'],
    ['Stra{\\ss}e', 'Straße'],
    ['R\\&D 50\\% \\$5', 'R&D 50% $5'],
    ['pages 10--20', 'pages 10–20'],
    ['\\emph{Deep} {Learning}', 'Deep Learning'],
    ['A~B   C', 'A B C'],
  ])('%s → %s', (input, expected) => {
    expect(cleanLatex(input)).toBe(expected);
  });

  // Known bug #59: the space after \ss is kept ("Straß e"). Remove `.fails` when it is fixed.
  it.fails('drops the space after \\ss (bug #59)', () => {
    expect(cleanLatex('Stra\\ss e')).toBe('Straße');
  });
});

describe('parseBibtex', () => {
  const sample = `
@comment{this is ignored}
@string{nat = "Nature"}
@article{smith2023deep,
  title = {Deep Learning for {Crop} Disease Detection},
  author = {Smith, John A. and Doe, Jane and others},
  journal = {Computers in Agriculture},
  year = {2023},
  doi = {https://doi.org/10.1016/j.compag.2023.1},
  keywords = {deep learning; agriculture, plants},
  abstract = {We detect diseases.}
}

@inproceedings{rao2024,
  title = "A CBT Chatbot",
  author = "Priya Rao and Kartik Mitra",
  booktitle = {Proc. of HCI} # { 2024},
  year = 2024
}

@phdthesis{lee2022, title={On Graphs}, author={Lee, Min}, school={IIT Delhi}, year={2022}}
@misc{arxiv1, title={Pruning Transformers}, author={Ng, A.}, eprint={2401.00001}, year={2024}}
@book{nobody, author={X}, year={2020}}
@article{badyear, title={Old}, author={Y}, year={1066}}
`;
  const { publications, skipped } = parseBibtex(sample);

  it('imports valid entries and skips @comment / @string', () => {
    expect(publications).toHaveLength(4);
  });

  it('maps an article to a journal paper with clean fields', () => {
    const p = publications[0];
    expect(p).toMatchObject({
      title: 'Deep Learning for Crop Disease Detection',
      authors: ['John A. Smith', 'Jane Doe'],
      type: 'journal',
      journal: 'Computers in Agriculture',
      year: 2023,
      doi: '10.1016/j.compag.2023.1',
      abstract: 'We detect diseases.',
      tags: ['deep learning', 'agriculture', 'plants'],
      citations: 0,
    });
  });

  it('reads quoted values, bare years and # concatenation', () => {
    expect(publications[1]).toMatchObject({
      title: 'A CBT Chatbot',
      authors: ['Priya Rao', 'Kartik Mitra'],
      type: 'conference',
      conference: 'Proc. of HCI 2024',
      year: 2024,
    });
  });

  it('maps theses and arXiv @misc entries', () => {
    expect(publications[2]).toMatchObject({ type: 'thesis', venue: 'IIT Delhi', authors: ['Min Lee'] });
    expect(publications[3]).toMatchObject({ type: 'preprint', title: 'Pruning Transformers' });
  });

  it('reports why entries were skipped', () => {
    expect(skipped).toEqual([
      { key: 'nobody', reason: 'missing title' },
      { key: 'badyear', reason: 'missing or invalid year' },
    ]);
  });

  it('returns nothing for empty or non-BibTeX text', () => {
    expect(parseBibtex('')).toEqual({ publications: [], skipped: [] });
    expect(parseBibtex('just some text').publications).toEqual([]);
  });
});

describe('toBibtex', () => {
  const paper: Publication = {
    id: '1',
    title: 'Deep Learning for Crop Disease Detection',
    authors: ['John Smith', 'Jane Doe'],
    type: 'journal',
    journal: 'Computers & Agriculture',
    year: 2023,
    doi: '10.1016/j.compag.2023.1',
    tags: ['deep learning', 'agriculture'],
    citations: 12,
  };

  it('writes an @article entry with a readable key', () => {
    const bib = toBibtex([paper]);
    expect(bib).toMatch(/^@article\{smith2023deep,\n/);
    expect(bib).toContain('  title = {{Deep Learning for Crop Disease Detection}}');
    expect(bib).toContain('  author = {John Smith and Jane Doe}');
    expect(bib).toContain('  journal = {Computers \\& Agriculture}');
    expect(bib).toContain('  doi = {10.1016/j.compag.2023.1}');
    expect(bib).toContain('  keywords = {deep learning, agriculture}');
  });

  it('gives duplicate keys a number', () => {
    const keys = toBibtex([paper, { ...paper, id: '2' }]).match(/^@\w+\{([^,]+),/gm);
    expect(keys).toEqual(['@article{smith2023deep,', '@article{smith2023deep2,']);
  });

  // Known bug #59: the author list is escaped twice ("R\\&D"). Remove `.fails` when it is fixed.
  it.fails('escapes special characters in author names once (bug #59)', () => {
    const bib = toBibtex([{ ...paper, authors: ['R&D Group'] }]);
    expect(bib).toContain('  author = {R\\&D Group}');
  });

  it('survives a round trip through parseBibtex', () => {
    const [back] = parseBibtex(toBibtex([paper])).publications;
    expect(back).toMatchObject({
      title: paper.title,
      authors: paper.authors,
      journal: paper.journal,
      year: paper.year,
      doi: paper.doi,
      tags: paper.tags,
    });
  });
});
