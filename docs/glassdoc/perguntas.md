# Perguntas abertas: migração do glassdoc

Atualizado em 2026-12-11, no Portão 1. **B** = bloqueante (muda conteúdo, segurança, destino ou escopo); **NB** = não bloqueante.

## Respostas do dono (2026-12-11)

- Q1: produção é `https://www.glassdoc.com.br`.
- Q2: modo `stack-sandbox`.
- Q3: destino é este repositório, substituindo o site inicial.
- Q4: o CRM fica só na auditoria.
- Assunto da cena 3D: um celular com a captura de um site de cliente. Orçamento de imagens: 1300 KB.
  Fonte: Hanken Grotesk do sandbox (os itens `global-fonte-01` e `-02` viram ausência aprovada).
- Q5 a Q15: remontar idêntico ao original enquanto não houver resposta: os três telefones como estão,
  404 com o mesmo texto em inglês, mesma imagem OG, mesmo `twitter:title` nas subpáginas, "Sua foto
  aqui" como reserva, "+20 negócios", sem redirect para `/previa-gratis`, sem política de privacidade,
  sem Meta Pixel e sem o script de captura. Cada uma volta no relatório final.

## Respostas e decisões, segunda rodada (2026-12-11)

O dono respondeu Q5, Q7, Q11 e Q12 e pediu para resolver as outras do jeito que eu achasse melhor.

| # | Decisão | Quem decidiu |
| :- | :- | :- |
| Q5 | Um telefone só, `+55 19 99895-7098`, no rodapé e no JSON-LD | Dono |
| Q6 | 404 em pt-BR ("Página não encontrada."), com link para a home e `noindex` | Claude, com aval do dono |
| Q7 | Não se sabe se o CRM está publicado; C1 segue pendente e tratado como se estivesse | Dono (não sabe) |
| Q8 | Imagem de compartilhamento mantida: o texto ainda descreve o serviço, e trocar pede arte nova | Claude, com aval do dono |
| Q9 | `/trabalhos/` e `/videos/` têm os próprios `twitter:title` e `twitter:description`, iguais aos `og:*` de cada uma | Claude, com aval do dono |
| Q10 | "Sua foto aqui" sai; a reserva mostra só o monograma GD | Claude, com aval do dono |
| Q11 | "+20 negócios" fica | Dono |
| Q12 | Não se sabe se `/previa-gratis` existiu; ela redireciona (temporário) para a home, para não perder quem tiver o link antigo | Claude, com aval do dono |
| Q13 | Política de privacidade em rascunho (`politica-privacidade-rascunho.md`), fora do site até o dono e um advogado revisarem | Claude, com aval do dono |
| Q14 | Sem Meta Pixel | Claude, com aval do dono |
| Q15 | Sem o script de captura; as capturas atuais vieram prontas | Claude, com aval do dono |
| Reels | Os 3 vídeos (cerca de 16 MB) ficam em `public/reels/`, servidos pela Vercel | Claude, com aval do dono |

## Bloqueantes (respondidas acima)

| # | Pergunta | Por que importa | O que eu faria se você não responder |
| :- | :- | :- | :- |
| Q1 | Qual é a URL de produção: `https://www.glassdoc.com.br` (código, `app/layout.tsx:29`), `https://glassdoc.vercel.app` (homepage do GitHub), as duas ou nenhuma? | Sem ela não marco o que é "so-em-producao" nem confiro os headers reais | Nada: a comparação com produção fica de fora e aparece como "não rodou" no relatório |
| Q2 | Modo: `stack-sandbox` (Vite + depth-scene, conteúdo idêntico, visual novo) ou `clone-fiel` (mesmo visual)? | Decide o plano inteiro da Fase 3 | Paro no Portão 2 sem plano |
| Q3 | Destino do código: este repositório (`thigas0/sandbox`, branch `thigas0/elegant-allen-ec2caz`), substituindo o site inicial, ou outro lugar? | Escopo e onde ficam as páginas e o `paginas.config.js` | Paro no Portão 2 sem plano |
| Q4 | O CRM (`crm-glassdoc`) entra na remontagem, ou fica só na auditoria? | C1 e C2 são os achados mais graves e estão no CRM | Fica só na auditoria; o site não depende dele |

## Não bloqueantes (conteúdo)

| # | Pergunta | Evidência |
| :- | :- | :- |
| Q5 | **Três telefones diferentes.** Os botões vão para o WhatsApp `+55 19 99895-7098` (`lib/constants.ts:1`); o rodapé e o JSON-LD mostram `(19) 99223-4764` (`lib/constants.ts:3`, `lib/seo.ts:40`), e o comentário diz que este é "o mesmo do perfil no Google"; o histórico tem um terceiro, `+55 19 98996-0327`. Qual está certo em cada lugar? | Remonto idêntico até você dizer o contrário |
| Q6 | A página 404 hoje é a padrão do Next, em inglês ("404: This page could not be found."). Remonto em pt-BR? Se sim, com que texto? Não vou inventar um. | `next.config.ts:4`, sem `not-found.tsx` |
| Q7 | O CRM está publicado em algum lugar (VPS, Render, Railway, outra máquina na rede)? | Se estiver, C1 é crítico e a correção é urgente, antes da migração |
| Q8 | A imagem de compartilhamento (OG) diz "Sua presença digital, do jeito que você merece." e "Landing pages premium para profissionais e negócios": o posicionamento antigo. Mantenho igual ou troco? | `app/opengraph-image.tsx:46`, `:57` |
| Q9 | Hoje `/trabalhos/` e `/videos/` herdam o `twitter:title` e o `twitter:description` da home (limitação do Next). Mantenho igual ou cada página leva os próprios? | `app/layout.tsx:41-45` |
| Q10 | Se a foto do fundador não carrega, aparece "GD" e o texto de rascunho "Sua foto aqui". Levo esse texto para a remontagem ou tiro? | `components/sections/Fundador.tsx:106` |
| Q11 | "+20 negócios de Campinas e região já estão no ar", mas a vitrine lista 12. O número está certo? (afirmação de propaganda, CDC art. 37) | `components/sections/Hero.tsx:105`, `lib/trabalhos.ts:17-30` |
| Q12 | Um comentário cita um quiz em `/previa-gratis` que nunca existiu neste repositório. Ele existe em produção ou em outro lugar? Se existe, a rota precisa de redirect na remontagem. | `lib/trabalhos.ts:3` |
| Q13 | Crio uma página de política de privacidade? Eu escrevo um RASCUNHO descrevendo o que o código realmente faz, e você revisa. Sem seu sim, não entra. | Achado S1 |
| Q14 | O Meta Pixel (desligado) vem junto? Minha recomendação: não, até existir consentimento e política. | Achado S3 |
| Q15 | O `scripts/capturar-trabalhos.js` (captura dos sites de cliente) vem junto, reescrito com o Playwright do sandbox, ou fica de fora? | Achado S5 |

## Não bloqueantes (forma, dependem do modo)

- No original, as perguntas do FAQ da home só entram no HTML depois que o visitante rola até elas (`components/sections/FAQ.tsx:110`),
  e as respostas das duas páginas só existem quando abertas. Na remontagem elas ficam no HTML desde o início (`<details>`), o que
  muda a forma e melhora o SEO sem mudar o texto. Aviso agora porque o teste de paridade vai contar com isso.
- O sitemap original tem `changefreq` e `priority` por página (`app/sitemap.ts:9-11`). Confiro na Fase 3 se o gerador do sandbox
  aceita isso ou se muda de forma.
