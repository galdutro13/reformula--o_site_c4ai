import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { URL } from 'node:url';

test('Início preserva a ilustração vetorial transparente do Figma em 856 × 580', async () => {
  const file = new URL(
    '../../public/media/home-illustration-figma.svg',
    import.meta.url,
  );
  const bytes = await readFile(file);
  const svg = bytes.toString('utf8');
  const root = svg.match(/<svg\b([^>]*)>/)?.[1];
  assert.ok(root);
  assert.match(root, /\bwidth="856"/);
  assert.match(root, /\bheight="580"/);
  assert.match(root, /\bviewBox="0 0 856 580"/);
  assert.match(root, /\bfill="none"/);
  assert.doesNotMatch(svg, /<(?:image|rect|foreignObject)\b|data:image|href=/i);
  assert.match(svg, /<path\b/);
  assert.match(svg, /<ellipse\b/);
  assert.match(svg, /fill="#01484E"/);
  // Exportação de 12/12/2026 do vetor 155:637, componente 4:118.
  assert.equal(
    createHash('sha256').update(bytes).digest('hex'),
    '740b1372e0826f573914f04d442b69d4e1cf20c905802603d1a140223fa55ba0',
  );
});
