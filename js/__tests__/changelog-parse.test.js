import { describe, expect, test } from 'bun:test';
import { parseChangelog } from '../changelog-parse.js';

const SAMPLE = `# Changelog

## 3.0.0 - 2026-11-26

The stable release.

- First item
  wraps here.
- Second item

## 3.0.0-beta.1 - 2026-11-10

### Added

- **Active tags.** Fields.

![Field types](docs/releases/x.svg)

Some text
on two lines.
`;

describe('parseChangelog', () => {
  const entries = parseChangelog(SAMPLE);

  test('reads each release with its version and date', () => {
    expect(entries.map((e) => [e.version, e.date])).toEqual([['3.0.0', '2026-11-26'], ['3.0.0-beta.1', '2026-11-10']]);
  });

  test('joins wrapped list items and paragraphs', () => {
    expect(entries[0].blocks).toEqual([
      { type: 'paragraph', text: 'The stable release.' },
      { type: 'list', items: ['First item wraps here.', 'Second item'] },
    ]);
    expect(entries[1].blocks.at(-1)).toEqual({ type: 'paragraph', text: 'Some text on two lines.' });
  });

  test('keeps headings and images as their own blocks', () => {
    expect(entries[1].blocks[0]).toEqual({ type: 'heading', text: 'Added' });
    expect(entries[1].blocks[2]).toEqual({ type: 'image', alt: 'Field types', src: 'docs/releases/x.svg' });
  });

  test('handles CRLF line endings', () => {
    expect(parseChangelog(SAMPLE.replace(/\n/g, '\r\n'))).toEqual(entries);
  });
});
