import { describe, expect, it } from 'vitest';
import { isHeading, quickSummary, splitSentences, splitUnits } from './quickSummary';

const paper = `Crop Disease Detection with Deep Learning

Plant diseases cause major losses for farmers across India every year. Early detection of crop disease can reduce these losses and the use of pesticides.
In this paper we propose a lightweight convolutional neural network for detecting leaf diseases from smartphone photos. The model was trained on a dataset of 54,000 leaf images covering 38 disease classes.
We used transfer learning from MobileNetV3 and evaluated the approach with five-fold cross validation. Training took four hours on a single GPU.

Results show that the proposed model achieves 97.4% accuracy, outperforming the baseline ResNet-50 by 3.1% while being eight times smaller. The model runs in under 200 ms on a mid-range phone.
Figure 2: accuracy per class.
Farmers in a pilot study found the app easy to use. However, accuracy dropped to 81% on photos taken in poor lighting, which is a key limitation.
Future work will collect more field images and add support for regional languages. The team should also release the dataset by next week for other researchers.

References
[1] He et al. Deep residual learning. 2016.`;

const resume = `ARYAN SINGH
aryan@example.com | +91 98765 43210 | github.com/aryan

EDUCATION
B.Tech in Computer Science and Engineering, National Institute of Technology, 2021-2025

PROJECTS
Crop Disease Detection App
- Built a deep learning model that detects 38 leaf diseases from smartphone photos with 97% accuracy
- Deployed the model in a React Native app used by 1,200 farmers in a pilot study

SKILLS
Python, TypeScript, React, Node.js, TensorFlow, SQL, Git`;

describe('splitting text', () => {
  it('splits sentences and bullet lines', () => {
    expect(splitSentences('First line here.\n- bullet one is here.\n- bullet two is here.\n\nNext. Another one?')).toHaveLength(5);
  });

  it('re-joins words hyphenated across lines', () => {
    expect(splitSentences('The detec-\ntion works well.')[0]).toBe('The detection works well.');
  });

  it('re-joins a sentence wrapped over two lines', () => {
    expect(splitSentences('The model was trained on a dataset of\n54,000 leaf images.')).toEqual(['The model was trained on a dataset of 54,000 leaf images.']);
  });

  it('recognises section headings', () => {
    expect(isHeading('PROJECTS')).toBe(true);
    expect(isHeading('Key Results')).toBe(true);
    expect(isHeading('This is a normal sentence.')).toBe(false);
  });

  it('keeps each line of a résumé under its nearest heading', () => {
    const units = splitUnits(resume);
    expect(units.find(u => u.text.startsWith('B.Tech'))?.section).toBe('Education');
    // a project's own title line works as a sub-heading
    expect(units.find(u => u.text.startsWith('Deployed'))?.section).toBe('Crop Disease Detection App');
    expect(units.find(u => u.text.startsWith('Python'))?.section).toBe('Skills');
  });
});

describe('quickSummary', () => {
  const general = quickSummary(paper, { length: 'standard', focus: 'general' });

  it('has an overview, key points, keywords and a footer', () => {
    expect(general.markdown).toMatch(/^## Overview\n/);
    expect(general.markdown).toContain('## Key points');
    expect(general.markdown).toContain('## Keywords');
    expect(general.markdown).toMatch(/_About \d+ words · \d+ min read/);
  });

  it('leaves out the reference list and figure captions', () => {
    expect(general.markdown).not.toContain('Deep residual');
    expect(general.markdown).not.toContain('Figure 2');
  });

  it('picks keywords about the topic', () => {
    expect(general.keywords.some(k => /model|disease|accuracy|leaf/i.test(k))).toBe(true);
  });

  it('gives fewer points for a brief summary', () => {
    const points = (md: string) => (md.match(/^- /gm) ?? []).length;
    expect(points(quickSummary(paper, { length: 'brief', focus: 'general' }).markdown)).toBeLessThan(points(general.markdown));
  });

  it('follows the chosen focus', () => {
    const findings = quickSummary(paper, { length: 'brief', focus: 'key_findings' }).markdown;
    expect(findings).toContain('## Key findings');
    expect(findings).toContain('97.4%');
    expect(quickSummary(paper, { length: 'brief', focus: 'methods' }).markdown).toMatch(/transfer learning|dataset/i);
    expect(quickSummary(paper, { length: 'brief', focus: 'action_items' }).markdown).toMatch(/release the dataset|Future work/);
  });

  it('groups a résumé by its own sections and skips contact details', () => {
    const md = quickSummary(resume, { length: 'standard', focus: 'general' }).markdown;
    expect(md).toContain('**Education**');
    expect(md).toContain('**Skills**');
    expect(md).not.toContain('@example.com');
    expect(md).not.toContain('98765');
  });

  it('gives a friendly error when there is too little text', () => {
    expect(() => quickSummary('Too short.', { length: 'brief', focus: 'general' })).toThrow(/enough readable text/);
  });
});
