// Paridade de conteúdo: procura cada "valor" de um inventário (docs/glassdoc/inventario.json) no site gerado.
// Uso: node scripts/paridade.mjs [pasta-do-site] [inventario.json]   (padrão: dist e docs/glassdoc/inventario.json)
// Página "/x/" é a pasta-do-site/x/index.html; "/a/,/b/" precisa estar em cada uma; "todas" nas três; "site" vale em qualquer arquivo.
// Itens com "verif:manual" ou "verif:codigo" na observação não estão no HTML (texto dentro de imagem, configuração,
// recurso desligado): saem numa lista à parte e pedem conferência à mão. Itens com "ausencia-aprovada" foram tirados
// de propósito, com o aval do dono, e também saem à parte; os com "reformulacao:" saíram na reformulação do
// design (docs/glassdoc/textos-reescritos.md) e vão para outra lista. Sai com código 1 se faltar algum outro item.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const pasta = process.argv[2] ?? 'dist';
const inventario = JSON.parse(
  readFileSync(process.argv[3] ?? 'docs/glassdoc/inventario.json', 'utf8'),
);

const ENTIDADES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
function decodificar(s) {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
    if (e[0] === '#')
      return String.fromCodePoint(
        e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : Number(e.slice(1)),
      );
    return ENTIDADES[e.toLowerCase()] ?? m;
  });
}
const espacos = (s) => s.replace(/\s+/g, ' ').trim();

// Cada arquivo vira três leituras: o fonte decodificado, o texto com as tags trocadas por espaço e sem as tags.
function leituras(conteudo) {
  const fonte = decodificar(conteudo);
  return [
    espacos(fonte),
    espacos(decodificar(conteudo.replace(/<[^>]*>/g, ' '))),
    espacos(decodificar(conteudo.replace(/<[^>]*>/g, ''))),
  ];
}

function arquivos(dir) {
  return readdirSync(dir).flatMap((nome) => {
    const caminho = join(dir, nome);
    return statSync(caminho).isDirectory() ? arquivos(caminho) : [caminho];
  });
}

const TEXTO = /\.(html|txt|xml|json|webmanifest)$/;
const todos = arquivos(pasta);
const cache = new Map();
function ler(arquivo) {
  if (!cache.has(arquivo))
    cache.set(arquivo, existsSync(arquivo) ? leituras(readFileSync(arquivo, 'utf8')) : null);
  return cache.get(arquivo);
}
const paginaArquivo = (pagina) => join(pasta, pagina, 'index.html');
const PAGINAS = ['/', '/trabalhos/', '/videos/'];

function contem(arquivo, valor) {
  const l = ler(arquivo);
  return l !== null && l.some((t) => t.includes(valor));
}
// Um caminho de arquivo (/x/y.webp) conta como achado se o arquivo existe no site gerado.
const ehArquivo = (v) => /^\/[^\s?#]+\.[a-z0-9]{2,5}$/i.test(v);

const encontrados = [];
const faltando = [];
const manuais = [];
const aprovadas = [];
const reformulacao = [];
for (const item of inventario) {
  if (/reformulacao:/.test(item.observacao)) {
    reformulacao.push(item);
    continue;
  }
  if (/ausencia-aprovada/.test(item.observacao)) {
    aprovadas.push(item);
    continue;
  }
  if (/verif:(manual|codigo)/.test(item.observacao)) {
    manuais.push(item);
    continue;
  }
  const valor = espacos(item.valor);
  let ok;
  if (ehArquivo(valor) && existsSync(join(pasta, valor))) ok = true;
  else if (item.pagina === 'site')
    ok = todos.filter((a) => TEXTO.test(a)).some((a) => contem(a, valor));
  else if (item.pagina === 'todas') ok = PAGINAS.every((p) => contem(paginaArquivo(p), valor));
  else if (item.pagina.includes(','))
    ok = item.pagina.split(',').every((p) => contem(paginaArquivo(p.trim()), valor));
  else ok = contem(paginaArquivo(item.pagina), valor);
  (ok ? encontrados : faltando).push(item);
}

console.log(`total: ${inventario.length}`);
console.log(`encontrados: ${encontrados.length}`);
console.log(`faltando: ${faltando.length}`);
for (const i of faltando)
  console.log(`  - ${i.id} [${i.pagina}] ${i.tipo}: ${i.valor.slice(0, 90)}`);
console.log(`conferência à mão (fora do HTML): ${manuais.length}`);
for (const i of manuais) console.log(`  - ${i.id}: ${i.valor.slice(0, 90)}`);
console.log(`ausências aprovadas pelo dono: ${aprovadas.length}`);
for (const i of aprovadas) console.log(`  - ${i.id}: ${i.valor.slice(0, 90)}`);
console.log(`tirados na reformulação (docs/glassdoc/textos-reescritos.md): ${reformulacao.length}`);
for (const i of reformulacao) console.log(`  - ${i.id}: ${i.valor.slice(0, 90)}`);
process.exit(faltando.length ? 1 : 0);
