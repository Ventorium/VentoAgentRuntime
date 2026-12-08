// Page-attribution markers (`<!-- @source page=N -->`) in generated Markdown.
//
// Paged formats (PDF, PPT, PPTX, ODP) must emit one marker before each
// page's/slide's content — including the first — so LLM citations can trace
// text back to its source page. Flow formats (docx, html, csv, ...) carry
// no page concept and must stay marker-free.
const { describe, test, expect } = require('bun:test');
const fs = require('node:fs');
const path = require('node:path');
const { convertBytes, supportedFormats } = require('../index.js');

const FIXTURES = path.resolve(__dirname, '../../../crates/file-parser/tests/fixtures');
const fixture = (name) => fs.readFileSync(path.join(FIXTURES, name));

function markerOrder(md, ...pairs) {
  // For each [marker, content] pair the marker must exist and come first.
  for (const [marker, content] of pairs) {
    const m = md.indexOf(marker);
    expect(m, `marker ${marker} missing from:\n${md.slice(0, 400)}`).toBeGreaterThan(-1);
    const c = md.indexOf(content);
    expect(c, `content ${content} missing from:\n${md.slice(0, 400)}`).toBeGreaterThan(-1);
    expect(
      m < c,
      `${marker} must precede its content:\n${md.slice(Math.max(0, Math.min(m, c) - 80), Math.max(m, c) + 120)}`,
    ).toBe(true);
  }
}

describe('supportedFormats', () => {
  test('lists the paged formats', () => {
    const entries = JSON.parse(supportedFormats());
    for (const ext of ['pdf', 'pptx', 'ppt', 'odp']) {
      const entry = entries.find((e) => e.extensions.includes(ext));
      expect(entry, `no category registered for .${ext}`).toBeTruthy();
    }
  });
});

describe('pdf', () => {
  test('marks each page before its content', async () => {
    const md = await convertBytes(fixture('pdf/text.pdf'), 'text.pdf');
    markerOrder(
      md,
      ['<!-- @source page=1 -->', '# Fixture Document'],
      ['<!-- @source page=2 -->', 'i Endnote body text.'],
    );
    expect(md.indexOf('<!-- @source page=1 -->')).toBeLessThan(
      md.indexOf('<!-- @source page=2 -->'),
    );
  });
});

describe('pptx', () => {
  test('marks each slide before its content', async () => {
    const md = await convertBytes(fixture('pptx/pres.pptx'), 'pres.pptx');
    markerOrder(
      md,
      ['<!-- @source page=1 -->', 'Deck Title Slide'],
      ['<!-- @source page=2 -->', 'Numbers Slide'],
    );
    expect(md.indexOf('<!-- @source page=1 -->')).toBeLessThan(
      md.indexOf('<!-- @source page=2 -->'),
    );
  });
});

describe('ppt', () => {
  test('marks each slide before its content', async () => {
    const md = await convertBytes(fixture('ppt/pres.ppt'), 'pres.ppt');
    markerOrder(
      md,
      ['<!-- @source page=1 -->', 'Deck Title Slide'],
      ['<!-- @source page=2 -->', 'Numbers Slide'],
    );
  });
});

describe('odp', () => {
  test('marks each page before its content', async () => {
    const md = await convertBytes(fixture('odp/pres.odp'), 'pres.odp');
    markerOrder(
      md,
      ['<!-- @source page=1 -->', 'Deck Title Slide'],
      ['<!-- @source page=2 -->', 'Numbers Slide'],
    );
  });
});

describe('flow formats stay marker-free', () => {
  test('docx carries no page markers', async () => {
    const md = await convertBytes(
      fixture('docx/handmade-blockstyle.docx'),
      'handmade-blockstyle.docx',
    );
    expect(md).not.toContain('<!-- @source page=');
  });
});
