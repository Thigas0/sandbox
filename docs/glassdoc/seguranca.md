# Segurança: glassdoc e crm-glassdoc

2026-12-11 · auditoria de código feita com a skill `condom` (modo completo) · repositórios clonados em leitura:
`packlyloja/glassdoc` no commit `474f508` (104 commits, histórico completo) e `packlyloja/crm-glassdoc` no commit `8e40f9b`
(1 commit).

> Primeira passada automática, não é parecer jurídico nem teste de invasão. Diz o que foi checado, o que foi achado e o que
> ficou de fora. Itens marcados **advogado** precisam de um.

## Situação depois da remontagem (2026-12-11)

| ID | Situação |
| :- | :- |
| C1 a C6 | Pendentes. O CRM ficou fora da remontagem (Q4) e o dono acha que ele não está publicado, sem certeza (Q7). Até confirmar, trate C1 como se estivesse: no mínimo `listen(3002, "127.0.0.1")` e senha nas rotas. C2 e C4 pedem advogado |
| S1 | Rascunho em `docs/glassdoc/politica-privacidade-rascunho.md`, **não publicado**: falta o controlador e a decisão sobre o CRM, que só o dono e um advogado dão |
| S2 | Corrigido: CSP, nosniff, X-Frame-Options, Referrer-Policy, Permissions-Policy e COOP em `vercel.json`, testados nas três páginas |
| S3 | Corrigido: o Meta Pixel não veio (Q14) |
| S4 | Corrigido: o Next saiu do site |
| S5 | Corrigido: o script de captura não veio (Q15) |

## Premissas (da auditoria, antes das respostas do dono)

- **Produção não foi consultada.** O campo `{url_producao}` veio vazio. Há duas candidatas no código (`https://www.glassdoc.com.br`
  em `app/layout.tsx:29` e `https://glassdoc.vercel.app` no campo homepage do GitHub). Tudo que depende do site no ar (headers
  reais, HSTS, conteúdo só em produção) está como **NÃO CHECADO**.
- **O CRM roda só na máquina de quem usa** (premissa cautelosa: tratado como alcançável pela rede local). Se estiver publicado
  na internet, o achado C1 sobe para crítico confirmado.
- Público: pessoas e negócios no Brasil (pt-BR, Campinas e região). Logo a **LGPD se aplica**; GDPR, CCPA e leis americanas de
  pixel não se aplicam enquanto não houver público fora do Brasil.
- Os dois repositórios são **privados** (`gh api`: `"private": true`), então o histórico git não está exposto ao público.

## O que machucaria primeiro

1. **O CRM entrega a base inteira de leads para quem alcançar a porta 3002**: nome, Instagram e WhatsApp de cada pessoa, com
   exportação em `.vcf` e edição, sem senha nenhuma. → Pôr autenticação e ouvir só em `127.0.0.1` (Claude, se o CRM entrar no
   escopo; hoje está fora).
2. **A base de leads é um tratamento de dados pessoais sem base legal registrada, sem aviso ao titular e sem como apagar
   ninguém.** → Registrar legítimo interesse (com teste de balanceamento), dar opção de saída e exclusão. Dono + **advogado**.
3. **O site não manda nenhum header de segurança** (sem CSP, sem anti-iframe, sem nosniff, sem Referrer-Policy). → A remontagem
   herda os headers do sandbox (`vercel.json`), que já cobrem isso.

## Contagem

| Severidade | Site (glassdoc) | CRM (crm-glassdoc) |
| :- | :- | :- |
| Crítica | 0 | 0 confirmada (C1 vira crítica se publicado) |
| Alta | 0 | 2 (C1, C2) |
| Média | 1 (S1) | 2 (C3, C4) |
| Baixa | 4 (S2 a S5) | 3 (C5 a C7) |

**Segredos: nenhum.** Nenhum segredo encontrado na árvore atual nem nos 104 commits do glassdoc (detalhe em "O que passou").

## Achados

| # | Sev. | O quê | Onde | Impacto | Correção |
| :- | :- | :- | :- | :- | :- |
| C1 | Alta (crítica se publicado) | API do CRM sem autenticação, CORS aberto a qualquer origem, servidor ouvindo em todas as interfaces | `crm-glassdoc/server/index.js:10` (`cors()`), `:16` (`listen` sem host); rotas sem checagem: `server/routes/leads.js:9`, `:38`, `:131`, `:163`; `server/routes/settings.js:13`, `:34`, `:55` | Qualquer um na mesma rede (ou na internet, se publicado) lê todos os leads, baixa a agenda `.vcf`, muda status e observações e troca os textos de abordagem. Vazamento de dados pessoais de terceiros é incidente reportável à ANPD | Ouvir em `127.0.0.1`, exigir senha ou token em todas as rotas, CORS só para a origem do cliente. **Quem:** Claude, se o CRM entrar no escopo |
| C2 | Alta (legal) | Base de prospecção com dados pessoais coletados do Instagram (nome, @, WhatsApp, seguidores) para abordagem ativa no WhatsApp, sem base legal registrada, sem aviso ao titular, sem rota de exclusão | `crm-glassdoc/server/db.js:10-22` (esquema), `server/import-leads.js:5` (planilha `leads_estetica_CRM.xlsx`), nenhum `DELETE` em `server/routes/*.js` | LGPD art. 18 (direitos do titular, incluindo eliminação) sem como cumprir; multa até 2% do faturamento, limitada a R$ 50 mi por infração; risco prático maior é denúncia de titular e banimento do número no WhatsApp | Documentar a base legal (legítimo interesse, art. 7º IX e art. 10, com teste de balanceamento), avisar na primeira mensagem de onde veio o contato e como sair, rota para apagar o lead, prazo de retenção para "Sem interesse" e "Recusou". **Quem:** dono + **advogado**; Claude faz a rota de exclusão |
| S1 | Média (legal) | Site sem política de privacidade | Nenhuma página além de `/`, `/trabalhos/`, `/videos/` (`app/sitemap.ts:8-12`) | Hoje o site em si não coleta dados (sem formulário, cookie, analytics ou pixel ativo; checado por busca de `fetch`, `<form`, `cookie`, `localStorage`: nada). Mas a empresa trata dados de leads (C2) e o código já tem um Meta Pixel pronto para ligar (S3). A LGPD (art. 9º) pede transparência sobre o tratamento | Página de privacidade descrevendo o que a GlassDoc realmente trata (WhatsApp, CRM, logs da hospedagem) e o contato do encarregado. **Quem:** Claude redige como RASCUNHO, dono revisa. Não invento texto sem a sua aprovação: ver perguntas |
| C3 | Média | Dependências do servidor do CRM com falhas conhecidas | `crm-glassdoc/server/package-lock.json`: `xlsx` 0.18.5 (alta, protótipo e ReDoS, **sem correção no npm**), `body-parser` (alta, DoS), `proxy-addr` (crítica no npm, só explora com `trust proxy`, que o app não liga), `qs` (moderada) | Com C1 aberto, DoS e abuso do parser ficam ao alcance de qualquer um na rede. `xlsx` só lê a planilha do próprio dono, risco baixo na prática | Atualizar `express` (puxa `body-parser`, `qs`, `proxy-addr`); trocar `xlsx` pela versão 0.20.x do CDN da SheetJS ou por `exceljs`. **Quem:** Claude |
| C4 | Média (legal) | Roteiros de abordagem com escassez e preço ("poucas vagas", "valor que não deve se repetir depois", "R$250") | `crm-glassdoc/server/db.js:41`, `:50`, `:59`, `:68`, `:77` | Se a escassez ou o preço "único" não forem verdadeiros, é publicidade enganosa (CDC art. 37). Também contradiz o site, que diz não ter preço publicado e "Quanto custa? Depende do plano" | Dono confirma que é verdade ou ajusta os textos. **Quem:** dono; **advogado** se houver dúvida |
| S2 | Baixa | Site sem headers de segurança | `glassdoc/vercel.json:1-12` define só `Content-Type` da imagem OG; `next.config.ts` não tem `headers()` | Sem `frame-ancestors`/`X-Frame-Options` o site pode ser embutido em outro (clickjacking); sem CSP não há segunda barreira contra script injetado. O site não tem entrada de usuário, então o alcance é pequeno | A remontagem usa o `vercel.json` do sandbox (CSP, nosniff, framing, referrer, permissions), testado por `tests/e2e/seguranca.spec.js`. **Quem:** Claude (já entra na Fase 4) |
| S3 | Baixa (latente) | Meta Pixel pronto para ligar sem consentimento | `glassdoc/components/ui/MetaPixel.tsx:23-50` carrega `fbevents.js` para todos assim que `META_PIXEL_ID` (`lib/constants.ts:15`) tiver valor, e dispara `Lead` em todo clique em `wa.me` | Hoje desligado: **nenhum** commit teve ID preenchido (busca no histórico). Ligado sem aviso nem opção, viola a transparência da LGPD e manda à Meta a navegação de todo visitante | Não trazer o pixel na remontagem até você decidir; se for usar, só depois de consentimento e citado na política. **Quem:** você decide |
| S4 | Baixa | Next.js 16.2.6 e ferramentas de build com avisos do `npm audit` | `glassdoc/package-lock.json`: 2 críticas (`next`, `cross-spawn`), 8 altas, 8 moderadas | As críticas do `next` são de middleware e Server Actions, que um export estático (`output: "export"`, `next.config.ts:4`) não tem em produção. O resto é ferramenta de desenvolvimento | A remontagem tira o Next; o sandbox tem o próprio `npm audit --omit=dev --audit-level=high` no `verify.sh --full`. **Quem:** resolvido pela migração |
| C5 | Baixa | Dependências do cliente do CRM | `crm-glassdoc/client/package-lock.json`: 1 crítica (`cross-spawn`, ferramenta), 11 altas (`axios`, `react-router`, `vite`, `form-data`, `follow-redirects`, outras de build), 6 moderadas | Ferramentas de desenvolvimento, na maioria; `axios` e `react-router` vão para o navegador | `npm audit fix`. **Quem:** Claude, se o CRM entrar no escopo |
| C6 | Baixa | CRM sem backup | Banco é um arquivo SQLite local, `crm-glassdoc/server/db.js:4` | Disco perdido = base perdida | Cópia periódica do `crm.sqlite`. **Quem:** dono |
| S5 | Baixa | Script de captura aponta para fora do repositório | `glassdoc/scripts/capturar-trabalhos.js:8` (`../../../mercadolivre/captacao/node_modules/puppeteer-core`) e caminho do Chrome no Windows (`:10`) | Não roda em outra máquina e revela a estrutura de pastas local. Não vai ao ar | Não migrar, ou reescrever com o Playwright do sandbox (ver perguntas). **Quem:** Claude |

## O que passou (CLEAR)

- **Segredos na árvore e no histórico** (glassdoc, 104 commits em todos os ramos; crm-glassdoc, 1 commit). Nenhum arquivo `.env`,
  `.pem`, credencial ou chave jamais commitado (busca por nome em todo o histórico). Nenhuma ocorrência dos padrões: chave AWS,
  Stripe `sk_`, JWT, token GitHub `ghp_`, chave Google `AIza`, Slack `xox`, chave privada, `api_key|secret|password|senha|token`
  com valor, URL do Supabase, Postgres ou Mongo, chave Groq `gsk_`, webhooks do Slack ou do Discord. A busca foi validada com um
  padrão conhecido (`wa.me/<número>`, achado em 2 commits). `.gitignore` dos dois ignora `.env*`; o do CRM ignora também
  `*.sqlite`, `*.xlsx` e `*.csv`.
- **Chave ou endpoint privado no cliente:** nenhum. O site não chama API nenhuma (sem `fetch`, `axios` ou `XMLHttpRequest`). O
  token `google-site-verification` (`app/layout.tsx:30`) é público por natureza.
- **Formulários:** o site não tem nenhum. Toda conversão é link `wa.me` para o WhatsApp `+55 19 99895-7098`, com mensagem pronta
  (11 mensagens diferentes, listadas no inventário como tipo `link`). Os dados de quem clica vão direto ao WhatsApp, não passam
  por servidor da GlassDoc. **O site não alimenta o CRM:** o CRM só recebe dados da planilha importada à mão.
- **Cookies e armazenamento no navegador:** nenhum (`document.cookie`, `localStorage`, `sessionStorage`: zero ocorrências).
- **Fontes:** `next/font/google` hospeda Bricolage Grotesque e DM Sans junto com o site; o visitante não faz pedido ao Google.
- **Links externos:** todos com `target="_blank"` levam `rel="noopener noreferrer"`; o `window.open` da vitrine usa `"noopener"`
  (`components/ui/VitrineClientes.tsx:102`).
- **SQL no CRM:** todas as consultas usam parâmetros; a ordenação usa lista fixa (`server/routes/leads.js:25-31`). Sem injeção.
- **Scripts de terceiros carregados hoje:** nenhum (o pixel está desligado).

## NÃO CHECADO

- Headers, HSTS e redirecionamento HTTP→HTTPS **em produção**: depende da URL (pergunta Q1). As skills que cobrem isso no ar são
  de reserva: **`web-perimeter-owasp-2025-audit`** (domínio publicado) e **`security-audit`** (auditoria completa antes do
  lançamento). Rode `/web-perimeter-owasp-2025-audit` quando confirmar a URL, se quiser essa camada.
- Configuração do projeto na Vercel (previews públicos, domínios, variáveis): não consultei a conta.
- Se o CRM está publicado em algum lugar (pergunta Q7).
- Autorização de uso de imagem: os comentários dizem que os clientes liberaram os Reels (`lib/videos.ts:1`) e que só entram
  clientes reais (`lib/trabalhos.ts:1`); não há como provar isso pelo código.

## LGPD: o que se aplica e o que não

- **Aplica-se agora:** transparência (art. 9º) e direitos do titular (art. 18) para a base de leads do CRM; política de
  privacidade para a empresa. Exposição real para um negócio pequeno: denúncia de titular, reclamação na ANPD e banimento do
  número no WhatsApp pesam mais que a multa máxima.
- **Ainda não se aplica:** consentimento para cookies e pixel, porque nada disso está ligado. Passa a se aplicar no dia em que o
  Meta Pixel (ou qualquer analytics) for ativado.
- **Fora do Brasil:** GDPR e leis americanas (CIPA, CCPA) só entram se houver público ou marketing fora do Brasil.

## Comandos que produziram esta auditoria

- `git log --all --name-only` e `git log --all -p -E -G<padrão>` nos clones (só contagem e hash, nunca o valor).
- `npm audit --package-lock-only --json` em `glassdoc/`, `crm-glassdoc/server/` e `crm-glassdoc/client/` (nada instalado): 18,
  4 e 18 avisos respectivamente.
- `gh api repos/packlyloja/<repo>` para a visibilidade.
