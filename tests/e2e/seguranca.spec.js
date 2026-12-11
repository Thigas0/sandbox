import { readFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';
import { PAGINAS } from '../../paginas.config.js';

// Os cabeçalhos de produção (vercel.json) também valem no `vite preview` que roda os testes. Aqui cada
// página precisa recebê-los e abrir, rolar e montar a cena sem nenhuma violação da CSP nem erro no
// console: um script, estilo ou recurso que a CSP bloquearia em produção falha aqui primeiro.
const { headers } = JSON.parse(readFileSync(new URL('../../vercel.json', import.meta.url), 'utf8'));
const ESPERADOS = headers.find((regra) => regra.source === '/(.*)').headers;

for (const caminho of PAGINAS) {
  test(`cabeçalhos de segurança e nenhuma violação da CSP: ${caminho}`, async ({ page }) => {
    const problemas = [];
    page.on('console', (msg) => msg.type() === 'error' && problemas.push(`console: ${msg.text()}`));
    page.on('pageerror', (erro) => problemas.push(`erro: ${erro.message}`));
    await page.addInitScript(() => {
      window.__violacoes = [];
      document.addEventListener('securitypolicyviolation', (e) =>
        window.__violacoes.push(`${e.violatedDirective} ${e.blockedURI}`),
      );
    });

    const resposta = await page.goto(caminho);
    for (const { key, value } of ESPERADOS) {
      expect(resposta.headers()[key.toLowerCase()], key).toBe(value);
    }

    // Uma interação de verdade monta a cena 3D e a pintura de luz, e a rolagem passa pela página toda.
    await page.mouse.move(200, 200);
    await page.mouse.move(400, 300);
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += window.innerHeight / 2) {
        window.scrollTo(0, y);
        await new Promise((pronto) => setTimeout(pronto, 40));
      }
    });
    await page.waitForTimeout(800);

    const violacoes = await page.evaluate(() => window.__violacoes);
    expect([...violacoes, ...problemas]).toEqual([]);
  });
}
