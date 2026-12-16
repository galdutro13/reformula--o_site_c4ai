import assert from 'node:assert/strict';
import {
  mkdirSync,
  mkdtempSync,
  writeFileSync,
  rmSync,
  readFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import process from 'node:process';
import { test } from 'node:test';
import sharp from 'sharp';
import { readEditorialImage } from '../../scripts/editorial-images.ts';
import { validateEditorial } from '../../scripts/editorial.ts';

const models = [
  ['publicacoes/modelos/noticia.md', 'publicacoes/noticias/pt/oficina.md'],
  [
    'publicacoes/modelos/evento.yaml',
    'publicacoes/eventos/tech-law/seminario.yaml',
  ],
  ['publicacoes/modelos/imprensa.yaml', 'publicacoes/imprensa/entrevista.yaml'],
].map(([model, path]) => ({ path, content: readFileSync(model, 'utf8') }));

/** @param {()=>Promise<void>} action */
async function isolated(action) {
  const root = mkdtempSync(join(tmpdir(), 'c4ai-diagnostico-'));
  const cwd = process.cwd();
  try {
    process.chdir(root);
    for (const dir of [
      'src/content/articles',
      'publicacoes/noticias/pt',
      'publicacoes/noticias/imagens',
      'publicacoes/eventos/tech-law',
      'publicacoes/eventos/inexistente',
      'publicacoes/imprensa',
      'publicacoes/rascunhos',
    ])
      mkdirSync(dir, { recursive: true });
    writeFileSync(
      'src/content/articles/antigo.json',
      '{"id":"antigo","locale":"pt"}',
    );
    await action();
  } finally {
    process.chdir(cwd);
    rmSync(root, { recursive: true, force: true });
  }
}

test('cada modelo permite prévia, bloqueia publicação e pode ser arquivado ou liberado', async () => {
  await isolated(async () => {
    for (const { path, content } of models) {
      writeFileSync(path, content);
      await validateEditorial({ allowDrafts: true });
      await assert.rejects(
        validateEditorial({ allowDrafts: false }),
        /rascunho para false.*publicacoes\/rascunhos\//,
      );
      writeFileSync(path, content.replace('rascunho: true', 'rascunho: false'));
      await validateEditorial({ allowDrafts: false });
      rmSync(path);
      writeFileSync('publicacoes/rascunhos/guardado.md', content);
      await validateEditorial({ allowDrafts: false });
    }
  });
});

test('a prévia e a geração distinguem exemplos de código de marcação real', async () => {
  await isolated(async () => {
    const path = 'publicacoes/noticias/pt/exemplo.md';
    const news = '---\ntitulo: Teste\ndata: 2026-12-10\nresumo: Exemplo\n---\n';
    const examples = [
      '```python\n# Normalize os dados\n```',
      '~~~\nTítulo\n===\n![Imagem](/media/noticias/exemplo.jpg)\n~~~',
      '    # Código com recuo',
      'Exemplo de tag: `<b>`.',
    ].join('\n\n');
    writeFileSync(path, news + examples);
    for (const allowDrafts of [true, false])
      await validateEditorial({ allowDrafts });
    /** @type {[string, RegExp][]} */
    const invalid = [
      ['# Título', /Use ##/],
      ['Título\n===', /Use ##/],
      ['> # Título', /Use ##/],
      ['<b>Texto</b>', /tags HTML/],
      ['[Link](javascript:acao())', /destino do link/],
    ];
    for (const [body, reason] of invalid) {
      writeFileSync(path, news + examples + '\n\n' + body);
      await assert.rejects(validateEditorial({ allowDrafts: false }), reason);
    }
  });
});

test('revalida os pixels quando a imagem é substituída com o mesmo nome', async () => {
  const photo = readFileSync('public/media/06fcd48f000b.jpg');
  const images = {
    'capa.jpeg': photo,
    'grafico.png': await sharp(photo).resize(96).png().toBuffer(),
    'foto.webp': await sharp(photo).resize(96).webp().toBuffer(),
  };
  await isolated(async () => {
    for (const [name, bytes] of Object.entries(images)) {
      const path = join('publicacoes/noticias/imagens', name);
      writeFileSync(path, bytes);
      assert.deepEqual((await readEditorialImage(name)).bytes, bytes);
      writeFileSync(path, bytes.subarray(0, Math.floor(bytes.length / 2)));
      await assert.rejects(
        readEditorialImage(name),
        /incompleta ou danificada/,
      );
    }
  });
});

test('explica problemas de arquivos, campos e conteúdo em uma única execução', async () => {
  const news = '---\ntitulo: Teste\ndata: 2028-02-29\nresumo: Exemplo\n---\n';
  const record =
    'titulo_en: Test\ndata: 2026-12-10\nlink: https://example.org/video\n';
  const files = [
    ['publicacoes/noticias/pt/antigo.md', news + 'Texto', 'já existe'],
    [
      'publicacoes/noticias/pt/com espaço.md',
      news + 'Texto',
      'nome com letras',
    ],
    [
      'publicacoes/noticias/imagens/mal-colocado.md',
      news + 'Texto',
      'pasta de imagens',
    ],
    [
      'publicacoes/noticias/pt/faltam.md',
      '---\nrascunho: true\ndata: "2026-02-30"\n---\n',
      'rascunho para false',
      'titulo',
      'resumo',
      'AAAA-MM-DD',
      'texto da notícia',
    ],
    [
      'publicacoes/noticias/pt/ativo.md',
      news + '<iframe src="https://example.org"></iframe>',
      'tags HTML',
    ],
    [
      'publicacoes/noticias/pt/links.md',
      news + '[link](https://)',
      'destino do link',
    ],
    [
      'publicacoes/noticias/pt/midia.md',
      news + 'Texto\n![Cena](/media/noticias/inexistente.png)',
      'inexistente.png',
    ],
    ['publicacoes/eventos/inexistente/texto.yaml', record, 'pasta correta'],
    [
      'publicacoes/eventos/tech-law/yaml.yaml',
      'titulo: "Incompleto\n',
      'sintaxe YAML',
    ],
    [
      'publicacoes/imprensa/falta.yaml',
      'data: 2026-02-30\nlink: algo',
      'titulo_en',
      'AAAA-MM-DD',
      'https://',
    ],
    [
      'publicacoes/imprensa/campo.yaml',
      record + 'rascunhoo: true',
      'rascunhoo',
    ],
  ];
  await isolated(async () => {
    for (const [path, content] of files) writeFileSync(path, content);
    for (const suffix of ['yaml', 'yml'])
      writeFileSync('publicacoes/imprensa/duplicado.' + suffix, record);
    await assert.rejects(validateEditorial({ allowDrafts: false }), (error) => {
      assert.ok(error instanceof Error);
      assert.match(
        error.message,
        /publicacoes\/imprensa\/duplicado\.ya?ml\n• Este identificador já existe/,
      );
      for (const [path, , ...parts] of files) {
        const report = error.message
          .split('Arquivo: ' + path + '\n')[1]
          ?.split('\n\n')[0];
        assert.ok(report, 'Diagnóstico ausente para ' + path);
        for (const part of parts)
          assert.ok(
            report.includes(part),
            path + ' — ' + part + ' em ' + report,
          );
      }
      return true;
    });
  });
});
