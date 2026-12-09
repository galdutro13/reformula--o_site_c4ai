import { test } from 'node:test';
import assert from 'node:assert/strict';
import { teamSize } from '../../src/content/teams.ts';
import { searchSegments } from '../../src/search/segments.ts';
import expected from '../e2e/team-requirements.json' with { type: 'json' };

test('a rolagem começa na 11ª pessoa, inclusive em equipes agrupadas', () => {
  const ten = { names: expected.proindl.slice(0, 10) };
  const next = { names: expected.proindl.slice(10, 11) };
  assert.deepEqual(teamSize([ten]), { count: 10, scrollable: false });
  assert.deepEqual(teamSize([ten, next]), { count: 11, scrollable: true });
});

test('a busca extrai nomes dos blocos de equipe, inclusive por função', async () => {
  const result = await searchSegments(
    [
      { type: 'team', project: 'NLP2' },
      { type: 'team', project: 'HarpIA' },
    ],
    async () => [],
  );
  assert.deepEqual(result[0], {
    format: 'text',
    value: expected.nlp2.join(' '),
  });
  assert.equal(result.at(-1)?.value, 'André Paulino de Lima');
});
