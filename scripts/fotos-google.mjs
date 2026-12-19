#!/usr/bin/env node
// Busca no Google (Places API, versão New) os dados e as fotos de um negócio para a prévia.
// Salva até --max fotos em public/assets/assunto/fotos/ e um google.json ao lado, com horário, telefone,
// site, nota, avaliações em texto e o autor de cada foto (para o crédito na página).
//
// Uso: node scripts/fotos-google.mjs "<nome do negócio> <cidade>" [--max 10] [--saida public/assets/assunto]
// Precisa de GOOGLE_PLACES_API_KEY no ambiente (nunca é impressa) e, na nuvem, do host
// lh3.googleusercontent.com liberado (é de lá que vêm as fotos).
//
// Decisão do Thigas (18/12/2026): guardar as fotos no repo da prévia, sabendo que as regras do Google proíbem
// guardar conteúdo da Places API e podem bloquear a chave. Se der errado, a alternativa combinada são as fotos do
// próprio negócio (Instagram ou WhatsApp). Sai com 0 e um aviso quando não acha foto: a prévia segue tipográfica.
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const BASE = 'https://places.googleapis.com/v1';
const CAMPOS_DETALHE = [
  'id',
  'displayName',
  'formattedAddress',
  'nationalPhoneNumber',
  'internationalPhoneNumber',
  'websiteUri',
  'googleMapsUri',
  'regularOpeningHours.weekdayDescriptions',
  'rating',
  'userRatingCount',
  'reviews',
  'photos',
].join(',');

export class ErroFotos extends Error {}

function cabecalhos(chave, campos) {
  return {
    'X-Goog-Api-Key': chave,
    'X-Goog-FieldMask': campos,
    'Content-Type': 'application/json',
  };
}

async function pedirJson(fetch, url, opcoes, oQue) {
  const r = await fetch(url, opcoes);
  const corpo = await r.json().catch(() => null);
  if (!r.ok) {
    const msg =
      corpo && corpo.error && corpo.error.message ? corpo.error.message : `HTTP ${r.status}`;
    throw new ErroFotos(`${oQue}: ${msg}`);
  }
  return corpo;
}

export async function buscarLugar({ busca, chave, fetch = globalThis.fetch }) {
  const corpo = await pedirJson(
    fetch,
    `${BASE}/places:searchText`,
    {
      method: 'POST',
      headers: cabecalhos(chave, 'places.id,places.displayName,places.formattedAddress'),
      body: JSON.stringify({ textQuery: busca, languageCode: 'pt-BR', regionCode: 'BR' }),
    },
    'busca no Google',
  );
  const lugar = corpo && corpo.places && corpo.places[0];
  if (!lugar) throw new ErroFotos(`o Google não achou nenhum lugar para "${busca}"`);
  return lugar;
}

export async function detalhes({ id, chave, fetch = globalThis.fetch }) {
  return pedirJson(
    fetch,
    `${BASE}/places/${encodeURIComponent(id)}?languageCode=pt-BR`,
    { headers: cabecalhos(chave, CAMPOS_DETALHE) },
    'detalhes do lugar',
  );
}

const autorDe = (foto) => {
  const a = (foto.authorAttributions || [])[0] || {};
  return { autor: a.displayName || null, autor_url: a.uri || null };
};

export async function baixarFotos({
  fotos,
  chave,
  pasta,
  max = 10,
  fetch = globalThis.fetch,
  avisar = () => {},
}) {
  await mkdir(pasta, { recursive: true });
  const salvas = [];
  for (const foto of (fotos || []).slice(0, max)) {
    try {
      const meta = await pedirJson(
        fetch,
        `${BASE}/${foto.name}/media?maxWidthPx=1600&skipHttpRedirect=true`,
        { headers: { 'X-Goog-Api-Key': chave } },
        'endereço da foto',
      );
      const r = await fetch(meta.photoUri);
      if (!r.ok) throw new ErroFotos(`download da foto: HTTP ${r.status}`);
      const tipo = r.headers.get('content-type') || '';
      const ext = tipo.includes('png') ? 'png' : tipo.includes('webp') ? 'webp' : 'jpg';
      const arquivo = `google-${String(salvas.length + 1).padStart(2, '0')}.${ext}`;
      await writeFile(path.join(pasta, arquivo), Buffer.from(await r.arrayBuffer()));
      salvas.push({
        arquivo: `fotos/${arquivo}`,
        largura: foto.widthPx || null,
        altura: foto.heightPx || null,
        ...autorDe(foto),
      });
    } catch (e) {
      avisar(`foto ${salvas.length + 1} pulada: ${e.message}`);
    }
  }
  return salvas;
}

export function resumo(lugar, fotos) {
  return {
    fonte: 'Google Places API (New)',
    place_id: lugar.id,
    nome: lugar.displayName && lugar.displayName.text,
    endereco: lugar.formattedAddress || null,
    telefone: lugar.nationalPhoneNumber || null,
    telefone_internacional: lugar.internationalPhoneNumber || null,
    site: lugar.websiteUri || null,
    maps: lugar.googleMapsUri || null,
    horario: (lugar.regularOpeningHours && lugar.regularOpeningHours.weekdayDescriptions) || [],
    nota: lugar.rating ?? null,
    avaliacoes_total: lugar.userRatingCount ?? null,
    avaliacoes: (lugar.reviews || []).map((r) => ({
      autor: (r.authorAttribution && r.authorAttribution.displayName) || null,
      nota: r.rating ?? null,
      quando: r.relativePublishTimeDescription || r.publishTime || null,
      texto: (r.text && r.text.text) || (r.originalText && r.originalText.text) || '',
    })),
    fotos,
  };
}

export async function executar(
  argv,
  {
    env = process.env,
    fetch = globalThis.fetch,
    escrever = console.log,
    avisar = console.error,
  } = {},
) {
  const pos = [];
  const o = { max: '10', saida: 'public/assets/assunto' };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--max' || argv[i] === '--saida') o[argv[i].slice(2)] = argv[++i];
    else pos.push(argv[i]);
  }
  const busca = pos.join(' ').trim();
  if (!busca)
    throw new ErroFotos(
      'uso: node scripts/fotos-google.mjs "<nome do negócio> <cidade>" [--max 10] [--saida pasta]',
    );
  const max = Number(o.max);
  if (!Number.isInteger(max) || max < 0 || max > 10)
    throw new ErroFotos('--max vai de 0 a 10 (o Google devolve até 10 fotos)');
  const chave = env.GOOGLE_PLACES_API_KEY;
  if (!chave) throw new ErroFotos('falta GOOGLE_PLACES_API_KEY no ambiente');

  const achado = await buscarLugar({ busca, chave, fetch });
  const lugar = await detalhes({ id: achado.id, chave, fetch });
  const fotos = await baixarFotos({
    fotos: lugar.photos,
    chave,
    pasta: path.join(o.saida, 'fotos'),
    max,
    fetch,
    avisar,
  });
  const dados = resumo(lugar, fotos);
  await mkdir(o.saida, { recursive: true });
  await writeFile(path.join(o.saida, 'google.json'), `${JSON.stringify(dados, null, 2)}\n`);
  escrever(
    `${dados.nome}: ${fotos.length} foto(s), ${dados.avaliacoes.length} avaliação(ões) em texto, salvo em ${path.join(o.saida, 'google.json')}`,
  );
  if (!fotos.length) avisar('nenhuma foto salva: a prévia sai tipográfica (cite em FOTOS)');
  return dados;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  executar(process.argv.slice(2)).catch((e) => {
    console.error(e instanceof ErroFotos ? e.message : e);
    process.exit(1);
  });
}
