/* global document, window, getComputedStyle, Image */
// Captura a versão de computador dos sites de clientes (a 1440 px, até 3600 px de altura) para a vitrine,
// e a do celular do site do hero, a página inteira a 390 px. As URLs vêm de docs/glassdoc/inventario.json
// (os links "ver site" de /trabalhos/). Saída em WebP, codificado pelo próprio Chromium, sem dependência
// nova: public/trabalhos/pc/<nome>.webp e public/assets/assunto/tela-longa.webp.
// Uso: node scripts/capturar-trabalhos.mjs [nome ...]   (sem nomes, captura todos)
// Rede: abre os sites públicos dos clientes. Nada é clicado; um aviso que cubra o site é escondido só na
// captura, por CSS (OCULTAR abaixo).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from '@playwright/test';

const raiz = process.cwd();
const inventario = JSON.parse(readFileSync(join(raiz, 'docs/glassdoc/inventario.json'), 'utf8'));

// Nome de cada site, o mesmo das capturas de celular em public/trabalhos/.
const NOMES = {
  'barbeariadocampus.com.br': 'barbearia',
  'choupanapedreira.com.br': 'choupana',
  'fazendacafezal.com': 'cafezal',
  'lufroespresentes.com.br': 'lufroes',
  'kequeijo.com.br': 'kequeijo',
  'kadusantanadancas.com.br': 'kadusantana',
  'giordanocolattoconsultor.com.br': 'giordano',
  'gustavomelloconsorcios.com.br': 'gustavomello',
  'fernandouoya.com.br': 'fernandouoya',
  'vipview.com.br': 'vipview',
  'duda-flame.vercel.app': 'eduarda',
  'www.luizsoarespsico.com.br': 'luiz',
};
// Avisos fixos que cobrem o conteúdo (cookies, pop-ups), escondidos só na captura.
const OCULTAR = {};

const sites = inventario
  .filter((item) => item.id.startsWith('trabalhos-sites-') && item.tipo === 'link')
  .map((item) => ({ url: item.valor, nome: NOMES[new URL(item.valor).host] }))
  .filter((site) => site.nome);
const pedidos = process.argv.slice(2);
const alvo = pedidos.length ? sites.filter((s) => pedidos.includes(s.nome)) : sites;

const navegador = await chromium.launch(
  process.env.PLAYWRIGHT_CHROMIUM_PATH
    ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH }
    : {},
);

// Codifica um PNG como WebP numa largura dada, num canvas do próprio navegador.
async function paraWebp(pagina, png, largura, qualidade) {
  const dados = await pagina.evaluate(
    async ({ base64, largura, qualidade }) => {
      const imagem = new Image();
      imagem.src = `data:image/png;base64,${base64}`;
      await imagem.decode();
      const altura = Math.round((imagem.height * largura) / imagem.width);
      const canvas = document.createElement('canvas');
      canvas.width = largura;
      canvas.height = altura;
      const ctx = canvas.getContext('2d');
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(imagem, 0, 0, largura, altura);
      return canvas.toDataURL('image/webp', qualidade).split(',')[1];
    },
    { base64: png.toString('base64'), largura, qualidade },
  );
  return Buffer.from(dados, 'base64');
}

async function capturar(
  { url, nome },
  { largura, altura, escala, maxAltura, saida, larguraFinal },
) {
  const contexto = await navegador.newContext({
    viewport: { width: largura, height: altura },
    deviceScaleFactor: escala,
    reducedMotion: 'reduce',
  });
  const pagina = await contexto.newPage();
  await pagina.goto(url, { waitUntil: 'load', timeout: 60000 });
  // Rola até o fim e volta, para as imagens preguiçosas e as animações de entrada terminarem.
  await pagina.evaluate(async (max) => {
    for (let y = 0; y < Math.min(document.body.scrollHeight, max); y += 400) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 120));
    }
    window.scrollTo(0, 0);
  }, maxAltura);
  if (OCULTAR[nome])
    await pagina.addStyleTag({ content: `${OCULTAR[nome]}{display:none!important}` });
  // Na captura da página inteira, o que é fixo no rodapé da tela (barra de abas, botão flutuante de
  // WhatsApp) apareceria parado no meio da página. Some só na captura; o header fixo do topo fica.
  await pagina.evaluate(() => {
    for (const el of document.querySelectorAll('body *')) {
      const estilo = getComputedStyle(el);
      if (estilo.position !== 'fixed' && estilo.position !== 'sticky') continue;
      const caixa = el.getBoundingClientRect();
      if (caixa.top > window.innerHeight / 2) el.style.setProperty('display', 'none', 'important');
    }
  });
  await pagina.waitForTimeout(1500);
  const total = await pagina.evaluate(() => document.documentElement.scrollHeight);
  const png = await pagina.screenshot({
    fullPage: true,
    clip: { x: 0, y: 0, width: largura, height: Math.min(total, maxAltura) },
  });
  const webp = await paraWebp(pagina, png, larguraFinal, 0.72);
  writeFileSync(saida, webp);
  await contexto.close();
  return Math.round(webp.length / 1024);
}

mkdirSync(join(raiz, 'public/trabalhos/pc'), { recursive: true });
let falhas = 0;
for (const site of alvo) {
  try {
    const kb = await capturar(site, {
      largura: 1440,
      altura: 900,
      escala: 1,
      maxAltura: 3600,
      larguraFinal: 1200,
      saida: join(raiz, `public/trabalhos/pc/${site.nome}.webp`),
    });
    console.log(`pc ${site.nome}: ${kb} KB`);
    if (site.nome === 'barbearia') {
      const kbTela = await capturar(site, {
        largura: 390,
        altura: 844,
        escala: 2,
        maxAltura: 2600,
        larguraFinal: 600,
        saida: join(raiz, 'public/assets/assunto/tela-longa.webp'),
      });
      console.log(`celular ${site.nome} (tela do hero): ${kbTela} KB`);
    }
  } catch (erro) {
    falhas += 1;
    console.log(`FALHOU ${site.nome} (${site.url}): ${erro.message.split('\n')[0]}`);
  }
}
await navegador.close();
process.exit(falhas ? 1 : 0);
