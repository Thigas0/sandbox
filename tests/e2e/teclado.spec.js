import { test, expect } from '@playwright/test';
import { PAGINAS } from '../../paginas.config.js';

for (const caminho of PAGINAS) {
  test(`todo elemento focado pelo teclado mostra o foco: ${caminho}`, async ({ page }) => {
    test.skip(test.info().project.name !== 'desktop', 'Teclado físico só no desktop.');
    await page.goto(caminho);
    const vistos = new Set();
    for (let i = 0; i < 40; i += 1) {
      await page.keyboard.press('Tab');
      const foco = await page.evaluate(() => {
        const el = document.activeElement;
        if (!el || el === document.body) return null;
        const s = getComputedStyle(el);
        return {
          chave: `${el.tagName}|${el.getAttribute('href') || el.className}|${el.textContent.trim()}`,
          estilo: s.outlineStyle,
          largura: parseFloat(s.outlineWidth),
        };
      });
      if (!foco || vistos.has(foco.chave)) break;
      vistos.add(foco.chave);
      expect(foco.estilo, foco.chave).not.toBe('none');
      expect(foco.largura, foco.chave).toBeGreaterThanOrEqual(2);
    }
    // O starter tem o link de pular e os três da navegação; um site real costuma ter bem mais.
    expect(vistos.size).toBeGreaterThanOrEqual(4);
  });
}
