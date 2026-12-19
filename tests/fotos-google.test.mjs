// Testes de scripts/fotos-google.mjs com um fetch falso (nenhuma chamada sai para o Google).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { TextEncoder } from 'node:util';
import { executar } from '../scripts/fotos-google.mjs';

const CHAVE = 'chave-de-teste-123';

function resposta({ status = 200, json, bytes, tipo = 'image/jpeg' }) {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: { get: (k) => (k.toLowerCase() === 'content-type' ? tipo : null) },
    json: async () => {
      if (json === undefined) throw new Error('sem json');
      return json;
    },
    arrayBuffer: async () => new TextEncoder().encode(bytes || 'img').buffer,
  };
}

function googleFalso({ fotos = 3, fotoQuebrada = -1, semLugar = false } = {}) {
  const chamadas = [];
  const fetch = async (url, opcoes = {}) => {
    chamadas.push({ url, opcoes });
    if (url.endsWith('places:searchText'))
      return resposta({
        json: semLugar ? {} : { places: [{ id: 'abc', displayName: { text: 'InaBê' } }] },
      });
    if (url.includes('/places/abc?')) {
      return resposta({
        json: {
          id: 'abc',
          displayName: { text: 'InaBê Estilo' },
          formattedAddress: 'Galeria Portuga, Pedreira - SP',
          nationalPhoneNumber: '(19) 99990-5546',
          regularOpeningHours: { weekdayDescriptions: ['segunda-feira: 09:00–18:00'] },
          rating: 5,
          userRatingCount: 11,
          reviews: [
            {
              rating: 5,
              text: { text: 'Atendimento maravilhoso' },
              authorAttribution: { displayName: 'Ana' },
              relativePublishTimeDescription: 'há 2 meses',
            },
          ],
          photos: Array.from({ length: fotos }, (_, i) => ({
            name: `places/abc/photos/p${i}`,
            widthPx: 1200,
            heightPx: 800,
            authorAttributions: [
              { displayName: `Autor ${i}`, uri: `https://maps.google.com/u${i}` },
            ],
          })),
        },
      });
    }
    const m = url.match(/photos\/p(\d+)\/media/);
    if (m)
      return Number(m[1]) === fotoQuebrada
        ? resposta({ status: 403, json: { error: { message: 'negado' } } })
        : resposta({ json: { photoUri: `https://lh3.googleusercontent.com/f${m[1]}` } });
    if (url.startsWith('https://lh3.googleusercontent.com/'))
      return resposta({ bytes: `foto ${url}` });
    throw new Error(`url inesperada: ${url}`);
  };
  fetch.chamadas = chamadas;
  return fetch;
}

const quieto = { escrever: () => {}, avisar: () => {} };

test('salva as fotos, o google.json com horário, avaliações e autores, e manda a chave só no cabeçalho', async () => {
  const saida = await mkdtemp(path.join(tmpdir(), 'fotos-'));
  const fetch = googleFalso({ fotos: 3 });
  const d = await executar(['InaBê', 'Estilo', 'Pedreira', '--saida', saida], {
    env: { GOOGLE_PLACES_API_KEY: CHAVE },
    fetch,
    ...quieto,
  });
  assert.equal(d.fotos.length, 3);
  assert.deepEqual(await readdir(path.join(saida, 'fotos')), [
    'google-01.jpg',
    'google-02.jpg',
    'google-03.jpg',
  ]);
  const salvo = JSON.parse(await readFile(path.join(saida, 'google.json'), 'utf8'));
  assert.equal(salvo.telefone, '(19) 99990-5546');
  assert.deepEqual(salvo.horario, ['segunda-feira: 09:00–18:00']);
  assert.equal(salvo.avaliacoes[0].texto, 'Atendimento maravilhoso');
  assert.equal(salvo.fotos[0].autor, 'Autor 0');
  assert.equal(JSON.parse(fetch.chamadas[0].opcoes.body).textQuery, 'InaBê Estilo Pedreira');
  for (const c of fetch.chamadas)
    assert.ok(!c.url.includes(CHAVE), `a chave vazou na url ${c.url}`);
  assert.ok(!JSON.stringify(salvo).includes(CHAVE));
});

test('respeita --max e pula a foto que falhar sem derrubar as outras', async () => {
  const saida = await mkdtemp(path.join(tmpdir(), 'fotos-'));
  const avisos = [];
  const d = await executar(['x', '--max', '2', '--saida', saida], {
    env: { GOOGLE_PLACES_API_KEY: CHAVE },
    fetch: googleFalso({ fotos: 5, fotoQuebrada: 0 }),
    escrever: () => {},
    avisar: (s) => avisos.push(s),
  });
  assert.equal(d.fotos.length, 1);
  assert.match(avisos.join('\n'), /foto 1 pulada: endereço da foto: negado/);
});

test('sem foto no Google: sai sem erro e avisa que a prévia fica tipográfica', async () => {
  const saida = await mkdtemp(path.join(tmpdir(), 'fotos-'));
  const avisos = [];
  const d = await executar(['x', '--saida', saida], {
    env: { GOOGLE_PLACES_API_KEY: CHAVE },
    fetch: googleFalso({ fotos: 0 }),
    escrever: () => {},
    avisar: (s) => avisos.push(s),
  });
  assert.equal(d.fotos.length, 0);
  assert.match(avisos.join('\n'), /tipográfica/);
});

test('erros claros: sem chave, sem busca, lugar não achado, --max fora do limite', async () => {
  await assert.rejects(
    executar(['x'], { env: {}, fetch: googleFalso(), ...quieto }),
    /GOOGLE_PLACES_API_KEY/,
  );
  await assert.rejects(
    executar([], { env: { GOOGLE_PLACES_API_KEY: CHAVE }, fetch: googleFalso(), ...quieto }),
    /uso:/,
  );
  await assert.rejects(
    executar(['x', '--max', '11'], {
      env: { GOOGLE_PLACES_API_KEY: CHAVE },
      fetch: googleFalso(),
      ...quieto,
    }),
    /--max/,
  );
  const saida = await mkdtemp(path.join(tmpdir(), 'fotos-'));
  await assert.rejects(
    executar(['x', '--saida', saida], {
      env: { GOOGLE_PLACES_API_KEY: CHAVE },
      fetch: googleFalso({ semLugar: true }),
      ...quieto,
    }),
    /não achou nenhum lugar/,
  );
});
