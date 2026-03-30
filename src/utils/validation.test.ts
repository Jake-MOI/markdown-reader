import { describe, it, expect } from 'vitest';
import {
  hasMarkdownExtension,
  validateFile,
  readFileAsText,
  ACCEPTED_EXTENSIONS,
  MAX_RECOMMENDED_SIZE,
} from './validation';

describe('hasMarkdownExtension', () => {
  it('returns true for .md files', () => {
    expect(hasMarkdownExtension('readme.md')).toBe(true);
  });

  it('returns true for .markdown files', () => {
    expect(hasMarkdownExtension('doc.markdown')).toBe(true);
  });

  it('is case-insensitive', () => {
    expect(hasMarkdownExtension('README.MD')).toBe(true);
    expect(hasMarkdownExtension('file.Markdown')).toBe(true);
    expect(hasMarkdownExtension('file.MARKDOWN')).toBe(true);
  });

  it('returns false for non-markdown extensions', () => {
    expect(hasMarkdownExtension('file.txt')).toBe(false);
    expect(hasMarkdownExtension('file.html')).toBe(false);
    expect(hasMarkdownExtension('file.js')).toBe(false);
  });

  it('returns false for empty string', () => {
    expect(hasMarkdownExtension('')).toBe(false);
  });

  it('returns true for bare .md extension', () => {
    expect(hasMarkdownExtension('.md')).toBe(true);
  });

  it('returns false for partial matches', () => {
    expect(hasMarkdownExtension('file.md.txt')).toBe(false);
    expect(hasMarkdownExtension('filemd')).toBe(false);
  });
});

describe('validateFile', () => {
  function makeFile(name: string, sizeBytes: number): File {
    const content = new Uint8Array(sizeBytes);
    return new File([content], name);
  }

  it('rejects non-markdown files', () => {
    const result = validateFile(makeFile('file.txt', 100));
    expect(result.valid).toBe(false);
    expect(result.error).toBe('Only .md and .markdown files are accepted.');
  });

  it('accepts valid .md files under 5MB with no warning', () => {
    const result = validateFile(makeFile('readme.md', 1000));
    expect(result.valid).toBe(true);
    expect(result.error).toBeUndefined();
    expect(result.warning).toBeUndefined();
  });

  it('accepts files exactly at 5MB with no warning', () => {
    const result = validateFile(makeFile('big.md', MAX_RECOMMENDED_SIZE));
    expect(result.valid).toBe(true);
    expect(result.warning).toBeUndefined();
  });

  it('accepts files over 5MB with a warning', () => {
    const result = validateFile(makeFile('huge.md', MAX_RECOMMENDED_SIZE + 1));
    expect(result.valid).toBe(true);
    expect(result.warning).toBe(
      'This file is large (>5MB). Rendering may take a moment.',
    );
  });
});

describe('readFileAsText', () => {
  it('reads a file as UTF-8 text', async () => {
    const content = 'Hello, world!';
    const file = new File([content], 'test.md', { type: 'text/markdown' });
    const result = await readFileAsText(file);
    expect(result).toBe(content);
  });

  it('reads an empty file', async () => {
    const file = new File([''], 'empty.md');
    const result = await readFileAsText(file);
    expect(result).toBe('');
  });

  it('reads UTF-8 content with special characters', async () => {
    const content = '# Héllo Wörld 🌍\n\nSome émojis: 🎉🚀';
    const file = new File([content], 'unicode.md');
    const result = await readFileAsText(file);
    expect(result).toBe(content);
  });
});

describe('constants', () => {
  it('ACCEPTED_EXTENSIONS contains .md and .markdown', () => {
    expect(ACCEPTED_EXTENSIONS).toContain('.md');
    expect(ACCEPTED_EXTENSIONS).toContain('.markdown');
  });

  it('MAX_RECOMMENDED_SIZE is 5MB', () => {
    expect(MAX_RECOMMENDED_SIZE).toBe(5 * 1024 * 1024);
  });
});
