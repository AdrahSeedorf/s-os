import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';

/**
 * No em dashes in anything a visitor reads.
 *
 * A house style rule: sentences use commas and full stops. Comments are free
 * to use them, so this parses the source and looks only at strings and JSX
 * text. A lone dash is allowed, because that is how a table shows "no value".
 */
const SRC = path.join(process.cwd(), 'src');

function sourceFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(directory, entry.name);
    if (entry.isDirectory()) return sourceFiles(full);
    return /\.tsx?$/.test(entry.name) && !entry.name.includes('.test.') ? [full] : [];
  });
}

function dashesIn(file: string): string[] {
  const source = ts.createSourceFile(
    file,
    readFileSync(file, 'utf8'),
    ts.ScriptTarget.Latest,
    true,
  );
  const found: string[] = [];

  const visit = (node: ts.Node): void => {
    if (
      ts.isStringLiteralLike(node) ||
      ts.isJsxText(node) ||
      ts.isTemplateHead(node) ||
      ts.isTemplateMiddleOrTemplateTail(node)
    ) {
      if (/—|&mdash;/.test(node.text) && node.text !== '—') {
        const { line } = source.getLineAndCharacterOfPosition(node.getStart(source));
        found.push(`${path.relative(SRC, file)}:${line + 1}`);
      }
    }
    ts.forEachChild(node, visit);
  };

  visit(source);
  return found;
}

describe('prose', () => {
  it('uses no em dashes in visible text', () => {
    expect(sourceFiles(SRC).flatMap(dashesIn)).toEqual([]);
  });
});
