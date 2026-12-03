import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// Os quatro estudos de caso, na ordem dos quadros. O último aponta de volta para o primeiro.
const PROJETOS = [
  { slug: 'glaux', nome: 'Glaux', repo: 'https://github.com/minneh8/Residence_AI_Challenge-2' },
  {
    slug: 'stroj',
    nome: 'Stroj',
    repo: 'https://github.com/GuiGuedes10/Stroj---Resindecia-IA-Puc-Eldorado',
  },
  { slug: 'kineo', nome: 'Kineo', repo: 'https://github.com/FlavioDario0/PIV---Grupo-12' },
  { slug: 'chase', nome: 'Chase', repo: 'https://github.com/JoaoGiatti/PI_IV_ES_TIME12' },
];

for (const [i, { slug, nome, repo }] of PROJETOS.entries()) {
  test.describe(`estudo de caso: ${nome}`, () => {
    test('tem título, problema, decisão, resultado, repositório e navegação', async ({ page }) => {
      await page.goto(`/projetos/${slug}/`);
      await expect(page).toHaveTitle(new RegExp(`^${nome} · Thiago V\\. Cosmo`));
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(nome);
      const titulos = (await page.locator('main h2').allTextContents()).map((t) => t.trim());
      expect(titulos).toEqual(['Problema', 'Decisão', 'Resultado', 'Stack do projeto']);
      await expect(page.getByRole('link', { name: 'Repositório no GitHub' })).toHaveAttribute(
        'href',
        repo,
      );
      const quadros = page.getByRole('navigation', { name: 'Quadros' });
      await expect(quadros.getByRole('link', { name: 'Todos os quadros' })).toHaveAttribute(
        'href',
        '/#projetos',
      );
      const proximo = PROJETOS[(i + 1) % PROJETOS.length];
      await expect(quadros.locator('a[rel="next"]')).toHaveAttribute(
        'href',
        `/projetos/${proximo.slug}/`,
      );
    });

    test('o índice do painel marca o projeto da página', async ({ page }, testInfo) => {
      test.skip(testInfo.project.name !== 'desktop', 'O painel só aparece em telas largas.');
      await page.goto(`/projetos/${slug}/`);
      const indice = page.getByRole('navigation', { name: 'Os quatro projetos' });
      await expect(indice.locator('[aria-current="page"]')).toHaveText(nome);
    });

    test('tem Open Graph e JSON-LD de código-fonte com o repositório', async ({ page }) => {
      await page.goto(`/projetos/${slug}/`);
      await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
        'content',
        `${nome} · Thiago V. Cosmo`,
      );
      await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /\.webp$/);
      const jsonLd = JSON.parse(
        await page.locator('script[type="application/ld+json"]').textContent(),
      );
      expect(jsonLd['@type']).toBe('SoftwareSourceCode');
      expect(jsonLd.name).toBe(nome);
      expect(jsonLd.codeRepository).toBe(repo);
      expect(jsonLd.contributor.name).toBe('Thiago V. Cosmo');
    });

    test('não há problemas de acessibilidade detectáveis (WCAG A/AA)', async ({ page }) => {
      await page.goto(`/projetos/${slug}/`);
      const resultado = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze();
      expect(resultado.violations).toEqual([]);
    });
  });
}

test('o texto dos projetos fica em voz neutra, sem atribuir trabalho a uma pessoa', async ({
  page,
}) => {
  const primeiraPessoa =
    /\b(eu|fiz|desenvolvi|implementei|criei|construí|meu|minha|meus|minhas)\b/i;
  for (const { slug } of PROJETOS) {
    await page.goto(`/projetos/${slug}/`);
    const texto = await page.locator('main').innerText();
    expect(texto, `primeira pessoa em /projetos/${slug}/`).not.toMatch(primeiraPessoa);
  }
  await page.goto('/');
  expect(await page.locator('#projetos').innerText()).not.toMatch(primeiraPessoa);
});

test.describe('sem JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('os estudos de caso são legíveis e navegáveis', async ({ page }) => {
    for (const { slug, nome } of PROJETOS) {
      await page.goto(`/projetos/${slug}/`);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(nome);
      await expect(page.getByRole('heading', { name: 'Resultado', exact: true })).toBeVisible();
      await expect(page.getByRole('navigation', { name: 'Principal' })).toBeVisible();
    }
  });
});
