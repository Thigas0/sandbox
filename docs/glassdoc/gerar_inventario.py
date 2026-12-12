#!/usr/bin/env python3
"""Gera docs/glassdoc/inventario.json a partir do repositório glassdoc (commit fixado).

Os valores são transcritos do código-fonte; a origem (arquivo:linha) é localizada
automaticamente procurando o trecho no código. Se um trecho não for achado, o script
falha: nada entra no inventário sem origem verificada.
"""
import json
import os
import sys
from urllib.parse import quote

REPO = sys.argv[1]
SAIDA = sys.argv[2]

FONTES = []
for raiz in ("app", "components", "lib"):
    for dirpath, _, files in os.walk(os.path.join(REPO, raiz)):
        for f in files:
            if f.endswith((".ts", ".tsx", ".css")):
                FONTES.append(os.path.relpath(os.path.join(dirpath, f), REPO))
FONTES += ["vercel.json", "next.config.ts"]
LINHAS = {f: open(os.path.join(REPO, f), encoding="utf-8").read().split("\n") for f in FONTES}


def origem(trecho, arquivo=None):
    ordem = [arquivo] if arquivo else []
    ordem += [f for f in sorted(FONTES) if f != arquivo]
    for f in ordem:
        for i, linha in enumerate(LINHAS[f], 1):
            if trecho in linha:
                return f"{f}:{i}"
    raise SystemExit(f"origem não encontrada para: {trecho!r} (arquivo sugerido: {arquivo})")


ITENS = []
CONT = {}


def add(pagina, secao, tipo, valor, obs="", arquivo=None, trecho=None, local=None, ident=None):
    chave = f"{pagina}|{secao}"
    if ident is None:
        CONT[chave] = CONT.get(chave, 0) + 1
    pg = {"/": "home", "/trabalhos/": "trabalhos", "/videos/": "videos", "todas": "global", "site": "site"}[pagina]
    ITENS.append({
        "id": ident or f"{pg}-{secao}-{CONT[chave]:02d}",
        "pagina": pagina,
        "tipo": tipo,
        "valor": valor,
        "origem": "glassdoc@474f508:" + (local or origem(trecho if trecho is not None else valor, arquivo)),
        "observacao": obs,
    })


WA = "https://wa.me/5519998957098"


def wa(msg):
    # Mesmo cálculo de waMsg() em lib/constants.ts (encodeURIComponent)
    seguros = "-_.!~*'()"
    return WA + "?text=" + quote(msg, safe=seguros)


MSG_PREVIA = "Oi! Vi o site da GlassDoc e quero ver a prévia do meu site sem custo."
VIDEO_MSG = "Oi! Vi o site da GlassDoc e quero editar um vídeo pro Instagram."
DESTINO = "destino: WhatsApp +55 19 99895-7098 com mensagem pronta"

# ---------------------------------------------------------------- site inteiro
L = "app/layout.tsx"
add("todas", "meta", "meta", "pt-BR", "atributo lang do <html>", L, 'lang="pt-BR"')
add("todas", "meta", "meta", "width=device-width, initial-scale=1", "viewport", L, 'width: "device-width"')
add("todas", "meta", "meta", "https://www.glassdoc.com.br", "metadataBase: base das URLs absolutas", L, 'metadataBase: new URL("https://www.glassdoc.com.br")')
add("todas", "meta", "meta", "ghCQM9rVY7zPmV7nsTipVaEGzd7GDTQ5lxEvvlg1B5E", "google-site-verification (público por natureza, não é segredo)", L)
add("todas", "og", "og", "summary_large_image", "twitter:card; definido só no layout, então vale para as 3 páginas", L, 'card: "summary_large_image"')
add("todas", "og", "og", "GlassDoc | Site, Google e sistemas pro seu negócio", "twitter:title; herdado também por /trabalhos/ e /videos/ (comportamento atual do Next)", L, '    title: "GlassDoc | Site, Google e sistemas pro seu negócio"')
add("todas", "og", "og", "Site, Google e sistemas sob medida. Prévia sem custo antes de pagar.", "twitter:description; herdado pelas 3 páginas", L)
add("/", "og", "og", "/opengraph-image", "og:image e twitter:image (PNG 1200x630 de app/opengraph-image.tsx). Produção confirmou: só a home tem imagem de compartilhamento; /trabalhos/ e /videos/ não têm", "app/opengraph-image.tsx", "export const size", ident="global-og-04")
add("/", "og", "alt", "GlassDoc | Landing pages premium para profissionais e negócios", "og:image:alt (texto antigo, diferente do posicionamento atual: ver perguntas)", "app/opengraph-image.tsx", ident="global-og-05")
add("/", "og", "alt", "GlassDoc | Landing pages premium para profissionais e negócios", "twitter:image:alt (só na home)", "app/opengraph-image.tsx", ident="global-og-05b")
CONT["todas|og"] = CONT.get("todas|og", 0) + 2  # 04 e 05 mudaram de página mas mantêm o id
add("todas", "og", "imagem", "GlassDoc", "texto desenhado na imagem OG (linha 1); verif:manual (texto dentro do PNG)", "app/opengraph-image.tsx", "          GlassDoc")
add("todas", "og", "imagem", "Sua presença digital, do jeito que você merece.", "texto desenhado na imagem OG (título); verif:manual (texto dentro do PNG)", "app/opengraph-image.tsx")
add("todas", "og", "imagem", "Landing pages premium para profissionais e negócios", "texto desenhado na imagem OG (subtítulo); verif:manual (texto dentro do PNG)", "app/opengraph-image.tsx", "          Landing pages premium")
add("todas", "og", "og", "image/png", "verif:manual. og:image 1200x630; tamanho e tipo da imagem OG; vercel.json força Content-Type image/png em /opengraph-image", "vercel.json", '"value": "image/png"')
add("todas", "icone", "imagem", "/favicon.ico", "favicon (app/favicon.ico, 3733 bytes)", local="app/favicon.ico:1")
add("todas", "icone", "imagem", "/icon.png", "ícone 480x480 (app/icon.png)", local="app/icon.png:1")
add("todas", "icone", "imagem", "/apple-icon.png", "apple-touch-icon 180x180 (app/apple-icon.png)", local="app/apple-icon.png:1")
add("todas", "fonte", "fonte", "Bricolage Grotesque", "pesos 400, 600, 700, 800; subset latin; display swap; usada como fonte de títulos (--font-display)", L, "Bricolage_Grotesque({")
add("todas", "fonte", "fonte", "DM Sans", "pesos 300, 400, 500; subset latin; display swap; texto corrido (--font-sans)", L, "DM_Sans({")

# JSON-LD (lib/seo.ts), injetado em todas as páginas pelo layout
S = "lib/seo.ts"
add("todas", "jsonld", "jsonld", "ProfessionalService", "@type do bloco da empresa, @id https://www.glassdoc.com.br/#empresa", S, '"@type": "ProfessionalService"')
add("todas", "jsonld", "jsonld", "GlassDoc", "name (ProfessionalService e WebSite)", S, 'name: "GlassDoc"')
add("todas", "jsonld", "jsonld", "https://www.glassdoc.com.br/logo/logopng.png", "logo e image", S, "logo: `${SITE_URL}/logo/logopng.png`")
add("todas", "jsonld", "jsonld", "Criação de site, perfil no Google e sistema pra restaurante, café, oficina e comércio de Campinas e região, com prévia sem custo antes de pagar.", "description", S)
add("todas", "jsonld", "contato", "+55 19 99223-4764", "telephone (bate com o rodapé, NÃO bate com o número do WhatsApp: ver perguntas)", S)
add("todas", "jsonld", "jsonld", "Campinas", "address.addressLocality (sem rua, de propósito)", S, 'addressLocality: "Campinas"')
add("todas", "jsonld", "jsonld", "SP", "address.addressRegion", S, 'addressRegion: "SP"')
add("todas", "jsonld", "jsonld", "BR", "address.addressCountry", S, 'addressCountry: "BR"')
add("todas", "jsonld", "jsonld", '"dayOfWeek":["Monday","Tuesday","Wednesday","Thursday","Friday"],"opens":"09:00","closes":"18:00"', "openingHoursSpecification 1 (seg a sex), fragmento literal do JSON serializado", S, 'opens: "09:00",')
add("todas", "jsonld", "jsonld", '"dayOfWeek":"Saturday","opens":"09:00","closes":"12:00"', "openingHoursSpecification 2 (sábado), fragmento literal do JSON serializado", S, 'dayOfWeek: "Saturday"')
for c in ["Campinas", "Paulínia", "Hortolândia", "Sumaré", "Valinhos", "Vinhedo", "Jaguariúna", "Pedreira", "Amparo", "Serra Negra", "Águas de Lindóia", "Lindóia", "Socorro"]:
    add("todas", "jsonld", "jsonld", c, "areaServed (City)", S, f'  "{c}",')
add("todas", "jsonld", "jsonld", "Barão Geraldo, Campinas", "areaServed (Place)", S)
for k in ["Criação de sites", "Cardápio digital", "Agendamento online", "Google Meu Negócio", "Sistemas sob medida", "Instagram"]:
    add("todas", "jsonld", "jsonld", k, "knowsAbout", S, f'"{k}",')
add("todas", "jsonld", "jsonld", "https://www.instagram.com/glassdoc.co/", "sameAs", "lib/constants.ts")
add("todas", "jsonld", "jsonld", "WebSite", "segundo bloco: WebSite, @id #site, inLanguage pt-BR, publisher #empresa", S, '"@type": "WebSite"')

# Rotas, robots, sitemap, 404
add("site", "rota", "rota", "/", "home", "app/page.tsx", "export default function Home")
add("site", "rota", "rota", "/trabalhos/", "página Trabalhos (trailingSlash: true)", "app/sitemap.ts", "/trabalhos/")
add("site", "rota", "rota", "/videos/", "página Edição de Reels (trailingSlash: true)", "app/sitemap.ts", "/videos/")
add("site", "rota", "rota", "trailingSlash: true", "verif:manual. todas as URLs terminam em barra", "next.config.ts", "trailingSlash: true")
add("site", "robots", "meta", "User-Agent: *", "robots.txt: libera tudo", "app/robots.ts", 'userAgent: "*"')
add("site", "robots", "meta", "Allow: /", "robots.txt", "app/robots.ts", 'allow: "/"')
add("site", "robots", "meta", "Sitemap: https://www.glassdoc.com.br/sitemap.xml", "robots.txt", "app/robots.ts", "sitemap: `${SITE_URL}/sitemap.xml`")
add("site", "sitemap", "rota", "https://www.glassdoc.com.br/", "sitemap: changefreq weekly, priority 1", "app/sitemap.ts", 'url: `${SITE_URL}/`')
add("site", "sitemap", "rota", "https://www.glassdoc.com.br/videos/", "sitemap: changefreq monthly, priority 0.6", "app/sitemap.ts", "`${SITE_URL}/videos/`")
add("site", "sitemap", "rota", "https://www.glassdoc.com.br/trabalhos/", "sitemap: changefreq monthly, priority 0.7", "app/sitemap.ts", "`${SITE_URL}/trabalhos/`")
add("site", "404", "rota", "/404.html", "não há not-found.tsx: o export gera a 404 padrão do Next, em inglês (\"404: This page could not be found.\"). Conteúdo não está no repositório: ver perguntas", "next.config.ts", 'output: "export"')
add("site", "redirect", "redirect", "(nenhum)", "verif:manual. nenhum redirect em vercel.json nem em next.config; o comentário em lib/trabalhos.ts cita /previa-gratis, rota que nunca existiu neste repositório (ver perguntas)", "lib/trabalhos.ts", "/previa-gratis")
add("site", "terceiro", "script-terceiro", "Meta Pixel (connect.facebook.net/en_US/fbevents.js)", "verif:codigo. DESATIVADO: META_PIXEL_ID vazio, nada carrega. Se ligado, carrega para todos sem consentimento e dispara 'Lead' em clique de link wa.me. Não aparece no dist enquanto desligado", "components/ui/MetaPixel.tsx", "connect.facebook.net")
add("site", "terceiro", "outro", "META_PIXEL_ID = \"\"", "verif:codigo. configuração no código (não é variável de ambiente)", "lib/constants.ts", 'META_PIXEL_ID = ""')
add("site", "env", "env-var-nome", "(nenhuma)", "verif:manual. o site não lê nenhuma variável de ambiente (sem process.env)", "next.config.ts", "const nextConfig")

# Cabeçalho e rodapé (as 3 páginas)
N = "components/layout/Navbar.tsx"
F = "components/layout/Footer.tsx"
C = "lib/constants.ts"
add("todas", "cabecalho", "imagem", "/logo/glassdoc_wordmark.svg", "logo do cabeçalho, do rodapé e da cortina de entrada", N)
add("todas", "cabecalho", "alt", "GlassDoc", "alt do logo (cabeçalho, rodapé, cortina) e aria-label do link para /", N, 'alt="GlassDoc"')
add("todas", "cabecalho", "link", "/", "logo leva à home", N, 'href="/"')
for href, rot in [("#como-funciona", "Como funciona"), ("#servicos", "Serviços"), ("/trabalhos/", "Trabalhos"), ("/videos/", "Vídeos"), ("#sistemas", "Sistemas"), ("#duvidas", "Dúvidas")]:
    add("todas", "cabecalho", "texto", rot, "item do menu (cabeçalho, menu do celular e rodapé)", C, f'label: "{rot}"')
    add("todas", "cabecalho", "link", href, "destino do item; fora da home as âncoras viram /#...", C, f'href: "{href}"')
add("todas", "cabecalho", "texto", "Prévia sem custo", "botão do cabeçalho no computador (home e /trabalhos/)", N, '"Prévia sem custo"')
add("todas", "cabecalho", "texto", "Quero minha prévia sem custo", "botão do menu no celular (home e /trabalhos/); também é o texto do botão principal do site", N, '"Quero minha prévia sem custo"')
add("todas", "cabecalho", "link", wa(MSG_PREVIA), DESTINO, N, MSG_PREVIA)
add("todas", "cabecalho", "outro", "Abrir menu", "aria-label do botão do menu", N)
add("todas", "cabecalho", "outro", "Fechar menu", "aria-label do botão do menu aberto", N)
add("todas", "rodape", "outro", "Rodapé", "aria-label da navegação do rodapé", F, 'aria-label="Rodapé"')
add("todas", "rodape", "contato", "WhatsApp", "link do rodapé para o WhatsApp sem mensagem", F, "            WhatsApp")
add("todas", "rodape", "link", WA, "WhatsApp +55 19 99895-7098 (diferente do telefone exibido: ver perguntas)", C, 'WA_LINK = "https://wa.me/5519998957098"')
add("todas", "rodape", "contato", "Instagram", "link do rodapé", F, "            Instagram")
add("todas", "rodape", "link", "https://www.instagram.com/glassdoc.co/", "Instagram da GlassDoc", C)
add("todas", "rodape", "texto", "© ", "ano gerado na hora do build (new Date().getFullYear())", F, "© {new Date().getFullYear()}")
add("todas", "rodape", "texto", "GlassDoc. Criação de sites, Google e sistemas em Campinas e região, SP.", "", F, "GlassDoc. Criação de sites, Google e sistemas em Campinas e região, SP.")
add("todas", "rodape", "contato", "(19) 99223-4764", "telefone exibido no rodapé (mesmo do perfil do Google, segundo comentário)", C, 'TELEFONE = "(19) 99223-4764"')
add("todas", "barra", "texto", "Quero minha prévia sem custo", "barra fixa do celular (aparece após rolar 600px; some no rodapé e no CTA final). Em /videos/ o texto muda", "components/ui/StickyCTA.tsx", 'label = "Quero minha prévia sem custo"')

# ---------------------------------------------------------------- home
P = "app/page.tsx"
add("/", "meta", "titulo", "GlassDoc | Site, Google e sistema pra negócio em Campinas", "<title> (vem do layout)", L)
add("/", "meta", "meta", "Criação de site, perfil no Google e sistema pra restaurante, café, oficina e comércio de Campinas e região. Você vê uma prévia pronta do seu site antes de pagar.", "meta description", L, "Criação de site, perfil no Google e sistema pra restaurante, café, oficina e comércio de Campinas e região. Você vê")
add("/", "meta", "meta", "/", "canonical (https://www.glassdoc.com.br/)", P, 'canonical: "/"')
add("/", "og", "og", "GlassDoc | Site, Google e sistemas pro seu negócio", "og:title", L, '    title: "GlassDoc | Site, Google e sistemas pro seu negócio"')
add("/", "og", "og", "Site, Google e sistemas sob medida. Prévia sem custo antes de pagar.", "og:description", L)
add("/", "og", "og", "website", "og:type", L, 'type: "website"')
add("/", "og", "og", "pt_BR", "og:locale", L, 'locale: "pt_BR"')
add("/", "og", "og", "GlassDoc", "og:site_name", L, 'siteName: "GlassDoc"')

H = "components/sections/Hero.tsx"
add("/", "hero", "titulo", "Seu negócio merece", "h1, linha 1", H)
add("/", "hero", "titulo", "mais que um link na bio.", "h1, linha 2", H)
add("/", "hero", "texto", "Site, Google e sistema pro seu negócio.", "", H)
add("/", "hero", "texto", "Você vê a prévia pronta antes de pagar.", "em destaque", H)
add("/", "hero", "texto", "Quero minha prévia sem custo", "botão principal (BotaoPrevia) com ícone do WhatsApp", "components/ui/BotaoPrevia.tsx", 'texto = "Quero minha prévia sem custo"')
add("/", "hero", "link", wa(MSG_PREVIA), DESTINO, "components/ui/BotaoPrevia.tsx", MSG_PREVIA)
add("/", "hero", "texto", "Como funciona", "botão secundário", H, "            Como funciona")
add("/", "hero", "link", "#como-funciona", "", H, 'href="#como-funciona"')
add("/", "hero", "texto", "+20 negócios", "em negrito", H)
add("/", "hero", "texto", "de Campinas e região já estão no ar com a GlassDoc", "", H)

T = "lib/trabalhos.ts"
NOMES = ["Barbearia do Campus", "Choupana", "Fazenda Cafezal", "Lu Froes Presentes", "KéQueijo", "Kadu Santana", "Giordano Colatto", "Gustavo Mello", "Fernando Uoya", "VIP View", "Eduarda Lucena", "Luiz Soares"]
for n in NOMES:
    add("/", "faixa", "texto", n, "faixa de clientes que corre na Hero (lista duplicada, a 2ª cópia aria-hidden)", T, f'nome: "{n}"')

TC = "components/sections/TrabalhosChamada.tsx"
add("/", "trabalhos", "outro", "trabalhos", "id da seção (âncora #trabalhos)", TC, 'id="trabalhos"')
add("/", "trabalhos", "texto", "Trabalhos", "rótulo da seção", TC, ">Trabalhos</p>")
add("/", "trabalhos", "titulo", "Sites de verdade,", "h2, linha 1", TC)
add("/", "trabalhos", "titulo", "de negócios daqui.", "h2, linha 2", TC)
add("/", "trabalhos", "texto", "Barbearia, restaurante, fazenda de casamento, loja, consultor. Todos no ar, com o nome do negócio no endereço.", "", TC)
for p in ["Cada site feito do zero, com a cara do negócio", "Botão direto pro WhatsApp de quem atende", "Domínio próprio e pronto pra aparecer no Google"]:
    add("/", "trabalhos", "texto", p, "item da lista", TC)
add("/", "trabalhos", "texto", "Ver todos os trabalhos", "botão (seguido de →)", TC, "Ver todos os trabalhos <span")
add("/", "trabalhos", "link", "/trabalhos/", "botão e celular levam à página Trabalhos", TC, 'href="/trabalhos/"')
add("/", "trabalhos", "outro", "Ver todos os trabalhos", "aria-label do celular clicável", TC, 'aria-label="Ver todos os trabalhos"')
add("/", "trabalhos", "imagem", "/trabalhos/barbearia.webp", "celular que troca de site a cada 3,2 s; o HTML inicial mostra o 1º (Barbearia do Campus); os outros vêm das mesmas imagens da página Trabalhos", "components/ui/CelularTrabalhos.tsx", "src={tr.img}")
add("/", "trabalhos", "alt", "Site Barbearia do Campus", "alt da imagem da vez (alt = \"Site <nome>\")", "components/ui/CelularTrabalhos.tsx", "`Site ${tr.nome}`")
add("/", "trabalhos", "texto", "Barbearia", "segmento exibido sob o celular (1º da rotação)", T, 'segmento: "Barbearia"')

CF = "components/sections/ComoFunciona.tsx"
add("/", "como-funciona", "outro", "como-funciona", "id da seção", CF, 'id="como-funciona"')
add("/", "como-funciona", "texto", "Como funciona", "rótulo", CF, "            Como funciona")
add("/", "como-funciona", "titulo", "Você vê seu site pronto antes de pagar.", "h2", CF)
for n, t, d in [("01", "Você me chama", "Me conta do seu negócio pelo WhatsApp. Só o nome e o seu Instagram já bastam."),
                ("02", "Prévia sem custo", "Eu monto o seu site e te mando o link. Você vê no celular sem pagar nada."),
                ("03", "Ajusta e vai pro ar", "Gostou? A gente ajusta junto e em até 5 dias úteis está no ar."),
                ("04", "A gente cuida", "Mudou o cardápio, o horário ou o preço? Manda mensagem e a gente troca. Você não precisa mexer em nada.")]:
    add("/", "como-funciona", "texto", n, "número do passo", CF, f'n: "{n}"')
    add("/", "como-funciona", "titulo", t, "h3 do passo", CF, f'title: "{t}"')
    add("/", "como-funciona", "texto", d, "", CF)
add("/", "como-funciona", "texto", "Quero minha prévia sem custo", "botão (BotaoPrevia, mesma mensagem do WhatsApp)", "components/ui/BotaoPrevia.tsx", 'texto = "Quero minha prévia sem custo"')

SV = "components/sections/Servicos.tsx"
add("/", "servicos", "outro", "servicos", "id da seção", SV, 'id="servicos"')
add("/", "servicos", "texto", "Os planos", "rótulo", SV)
add("/", "servicos", "titulo", "Escolhe o que combina com o seu negócio.", "h2", SV)
add("/", "servicos", "texto", "Cada plano inclui o anterior. Você começa onde faz sentido e cresce quando quiser.", "", SV)
for pid, nome, resumo, itens in [
    ("presenca", "Presença", "Seu negócio aparecendo direito na internet.", ["Site no ar com domínio próprio", "Hospedagem e manutenção por nossa conta", "Perfil do Google sempre em dia"]),
    ("movimento", "Movimento", "Tudo do Presença, mais o Instagram sempre rodando.", ["Tudo do Presença", "4 carrosséis e 1 vídeo por mês pro Instagram", "Posts no Perfil do Google", "Relatório do mês: quantas pessoas visitaram e quantas chamaram no WhatsApp"]),
    ("temporada", "Temporada", "Tudo do Movimento, mais campanha nas datas que vendem.", ["Tudo do Movimento", "Campanha pronta no Natal, Dia das Mães e nas férias", "Vídeo e carrossel de cada campanha"])]:
    add("/", "servicos", "outro", f"plano-{pid}", "id do card do plano (âncora)", SV, f'id: "{pid}"')
    add("/", "servicos", "titulo", nome, "h3 do plano", SV, f'nome: "{nome}"')
    add("/", "servicos", "texto", resumo, "resumo do plano", SV)
    for it in itens:
        add("/", "servicos", "texto", it, f"item do plano {nome}", SV, f'"{it}"')
add("/", "servicos", "texto", "O mais escolhido", "selo do plano Movimento (sem preço em nenhum plano, de propósito)", SV)
add("/", "servicos", "texto", "Sites com painel e sistema (agenda, reservas, pedidos) a gente orça à parte.", "", SV)
add("/", "servicos", "texto", "Gostou da prévia? Você pode testar o site por 7 dias antes de decidir.", "", SV)
add("/", "servicos", "texto", "Quero minha prévia sem custo", "botão (BotaoPrevia)", "components/ui/BotaoPrevia.tsx", 'texto = "Quero minha prévia sem custo"')

PR = "components/sections/Presenca.tsx"
add("/", "antes-depois", "texto", "Antes e depois", "rótulo", PR)
add("/", "antes-depois", "titulo", "Mesmo link na bio.", "h2, linha 1", PR)
add("/", "antes-depois", "titulo", "Outra primeira impressão.", "h2, linha 2 (\"primeira impressão.\" em dourado #C4A35A)", PR, "Outra <span")
add("/", "antes-depois", "texto", "Arrasta pro lado e vê como era Luiz antes e como ele aparece hoje.", "", PR)
add("/", "antes-depois", "texto", "Com Linktree", "título da lista da esquerda", PR, 'titulo="Com Linktree"')
for t in ["Igual ao de todo mundo", "Propaganda do Linktree no seu link", "Não explica o que você faz", "Não aparece no Google"]:
    add("/", "antes-depois", "texto", t, "lista Com Linktree", PR)
add("/", "antes-depois", "texto", "Com site próprio", "título da lista da direita", PR, 'titulo="Com site próprio"')
for t in ["Seu nome no endereço", "Mostra quem você é antes do primeiro oi", "Botão de agendar logo de cara", "Aparece quando te procuram no Google"]:
    add("/", "antes-depois", "texto", t, "lista Com site próprio", PR)
add("/", "antes-depois", "texto", "← Antes", "etiqueta sobre o celular", PR)
add("/", "antes-depois", "texto", "Depois →", "etiqueta sobre o celular (dourado)", PR)
add("/", "antes-depois", "imagem", "/antes-depois/antes.webp", "captura do Linktree do Luiz; alt vazio (decorativa, o slider tem aria-label)", PR)
add("/", "antes-depois", "imagem", "/antes-depois/depois.webp", "captura do site do Luiz; alt vazio", PR)
add("/", "antes-depois", "outro", "Comparar Linktree e site próprio", "aria-label do slider (role=slider, setas do teclado movem 8%)", PR)
add("/", "antes-depois", "texto", "Sua página diz quem você é antes mesmo de você falar.", "frase final (\"antes mesmo de você falar.\" em dourado)", PR, "Sua página diz quem você é")

VC = "components/sections/VideosChamada.tsx"
add("/", "videos", "texto", "Vídeos pro Instagram", "rótulo", VC)
add("/", "videos", "titulo", "O site passa confiança.", "h2, linha 1", VC)
add("/", "videos", "titulo", "O Reels traz gente nova.", "h2, linha 2", VC)
add("/", "videos", "texto", "A gente também edita os seus vídeos pro Instagram, do jeito que prende quem está rolando o feed.", "", VC)
for p in ["Você grava no celular, a gente edita", "Gancho, cortes no ritmo, legenda e música", "Ou um vídeo animado, sem ninguém aparecer"]:
    add("/", "videos", "texto", p, "item da lista", VC)
add("/", "videos", "texto", "Conhecer a edição de vídeo", "botão (seguido de →)", VC, "Conhecer a edição de vídeo <span")
add("/", "videos", "link", "/videos/", "botão e celular levam à página de vídeos", VC, 'href="/videos/"')
add("/", "videos", "outro", "Ver a página de edição de vídeo", "aria-label do celular clicável", VC)
add("/", "videos", "outro", "/reels/giordano-corte.mp4", "vídeo no celular, mudo e em loop, só toca quando aparece", "lib/videos.ts")
add("/", "videos", "imagem", "/reels/giordano-corte.webp", "capa (poster) do vídeo", "lib/videos.ts")
add("/", "videos", "outro", "Reels de Giordano Colatto", "aria-label do vídeo", "components/ui/CelularVideo.tsx", "`Reels de ${reel.nome}`")

SI = "components/sections/Sistemas.tsx"
add("/", "sistemas", "outro", "sistemas", "id da seção", SI, 'id="sistemas"')
add("/", "sistemas", "texto", "Sistemas", "rótulo", SI, ">Sistemas</p>")
add("/", "sistemas", "titulo", "Não é só site. A gente organiza o seu dia a dia também.", "h2", SI)
add("/", "sistemas", "texto", "Além do site, a gente monta sistemas simples que tiram trabalho das suas costas. Esses são os mais pedidos.", "", SI)
for nome, desc, onde in [("Agendamento online", "O cliente marca o horário sozinho.", "Barbearia, salão, estética, clínica"),
                         ("Cartão fidelidade", "Junta visitas no celular e ganha brinde.", "Café, barbearia, lava-rápido"),
                         ("Cardápio e pedido na mesa", "QR code na mesa, pedido sem papel.", "Restaurante, lanchonete, bar"),
                         ("Painel da cozinha", "Fila de pedidos na tela e resumo do dia.", "Lanchonete, delivery, food truck"),
                         ("Catálogo com WhatsApp", "O cliente monta o pedido e te manda pronto.", "Loja, floricultura, empório, doceria"),
                         ("Reservas", "Calendário mostrando o que está livre.", "Pousada, chalé, restaurante"),
                         ("Controle de clientes", "Ficha e histórico de cada cliente.", "Oficina, serviços, consultório"),
                         ("Escala da equipe", "Quem trabalha em qual turno, num lugar só.", "Equipes, eventos, comércio")]:
    add("/", "sistemas", "titulo", nome, "h3 do sistema (com ícone de traço)", SI, f'nome: "{nome}"')
    add("/", "sistemas", "texto", desc, "", SI)
    add("/", "sistemas", "texto", onde, "onde se usa", SI)
add("/", "sistemas", "texto", "Não achou o seu? Quase todo sistema que a gente fez começou com alguém dizendo “eu queria um jeito de...”.", "aspas curvas (&ldquo; &rdquo;)", SI, "Não achou o seu?")
add("/", "sistemas", "texto", "Contar minha ideia", "botão (BotaoPrevia com outra mensagem)", SI, 'texto="Contar minha ideia"')
add("/", "sistemas", "link", wa("Oi! Tenho uma ideia de sistema pro meu negócio e queria conversar."), DESTINO, SI, "Oi! Tenho uma ideia de sistema")

FU = "components/sections/Fundador.tsx"
add("/", "fundador", "texto", "Quem faz", "rótulo", FU)
add("/", "fundador", "titulo", "Guilherme Dallari", "h2 (nome lido inteiro por leitor de tela; as palavras animadas são aria-hidden)", FU, '["Guilherme", "Dallari"]')
add("/", "fundador", "imagem", "/guilherme.webp", "foto 820x1232", FU)
add("/", "fundador", "alt", "Guilherme Dallari", "alt da foto", FU, 'alt="Guilherme Dallari"')
add("/", "fundador", "texto", "GD", "reserva se a foto não carregar (monograma)", FU, "                      GD")
add("/", "fundador", "texto", "Sua foto aqui", "reserva se a foto não carregar: texto de rascunho visível ao público (ver perguntas)", FU)
add("/", "fundador", "texto", "Fundador da GlassDoc · Cursou Engenharia de Software na PUC-Campinas", "", FU)
add("/", "fundador", "texto", "Sou de Campinas. Criei a GlassDoc pra que o pequeno negócio tenha um site e um sistema do mesmo nível das grandes marcas. Quem te atende no WhatsApp sou eu mesmo, do começo ao fim.", "", FU)
add("/", "fundador", "contato", "@guilherme_dallari", "Instagram pessoal do fundador", FU, "            @guilherme_dallari")
add("/", "fundador", "link", "https://instagram.com/guilherme_dallari", "", FU)

IN = "components/sections/Indicacao.tsx"
add("/", "indicacao", "outro", "indicacao", "id da seção (não está no menu)", IN, 'id="indicacao"')
add("/", "indicacao", "texto", "Indique e ganhe", "rótulo (dourado)", IN)
add("/", "indicacao", "titulo", "Indicou, fechou, ganhou.", "h2 (\"ganhou.\" em dourado)", IN, "Indicou, fechou, <span")
add("/", "indicacao", "texto", "Conhece alguém que tem negócio e ainda não tem site? Manda pra gente. Se fechar, você ganha. E quem foi indicado também.", "", IN)
for tag, tit, desc, cta, msg in [
    ("Qualquer pessoa", "Indicou e fechou, você ganha", "Não precisa ser cliente. Se a pessoa que você indicou fechar, o Pix cai na sua conta. Já é cliente? Pode trocar o Pix por uma mensalidade sem custo.", "Quero indicar alguém", "Oi! Quero indicar um negócio pra GlassDoc. Pode me mandar meu código?"),
    ("Parceiro", "Fala com dono de comércio todo dia?", "Contador, fotógrafo, gráfica, fornecedor. Vira parceiro GlassDoc e ganha por cada cliente que fechar. Tem balcão? A gente deixa uma plaquinha com QR code lá.", "Quero ser parceiro", "Oi! Quero ser parceiro da GlassDoc e indicar clientes.")]:
    add("/", "indicacao", "texto", tag, "etiqueta do card", IN, f'tag: "{tag}"')
    add("/", "indicacao", "titulo", tit, "h3 do card", IN)
    add("/", "indicacao", "texto", desc, "", IN)
    add("/", "indicacao", "texto", cta, "botão do card", IN, f'cta: "{cta}"')
    add("/", "indicacao", "link", wa(msg), DESTINO, IN, msg)
add("/", "indicacao", "texto", "Foi indicado por alguém?", "", IN)
add("/", "indicacao", "texto", "Fala o código de quem te indicou na primeira mensagem. Você ganha desconto na entrada ou, no plano Presença, a primeira mensalidade sai sem custo.", "", IN)
for n, t, d in [("1", "Pede seu código", "Chama no WhatsApp. O código é o seu nome, fácil de passar adiante."),
                ("2", "Manda pra quem precisa", "A pessoa fala com a gente usando seu código ou o link que você recebe."),
                ("3", "Fechou, você recebe", "Pagou, o Pix cai em até 7 dias. Você acompanha tudo com a gente.")]:
    add("/", "indicacao", "texto", n, "número do passo", IN, f'n: "{n}", t: "{t}"')
    add("/", "indicacao", "texto", t, "título do passo", IN, f't: "{t}"')
    add("/", "indicacao", "texto", d, "", IN)
add("/", "indicacao", "texto", "O valor do prêmio depende do formato que a pessoa fechar. A gente te passa certinho no WhatsApp. Vale pra quem ainda não estava conversando com a gente, e não vale indicar o próprio negócio.", "regras do programa", IN)

FQ = "components/sections/FAQ.tsx"
add("/", "faq", "outro", "duvidas", "id da seção", FQ, 'id="duvidas"')
add("/", "faq", "texto", "Dúvidas", "rótulo", FQ, ">Dúvidas</p>")
add("/", "faq", "titulo", "O que todo mundo pergunta.", "h2", FQ)
FAQS = [
    ("Quanto custa?", "Depende do plano e do tamanho do que você precisa. Me conta do seu negócio no WhatsApp que eu te passo o valor na hora, sem enrolação. Antes disso você já vê a prévia do seu site, sem custo."),
    ("Preciso pagar pra ver a prévia?", "Não. A prévia é sem custo e sem compromisso. Se não gostar, tudo bem, ninguém vai ficar te cobrando."),
    ("Quanto tempo leva?", "O site fica pronto em até 5 dias úteis depois que você aprova a prévia. Sistema depende do tamanho, e o prazo fica combinado antes de começar."),
    ("Hospedagem e domínio estão inclusos?", "Sim, em todos os planos. Você não precisa contratar nada por fora nem entender de nada técnico."),
    ("Tem fidelidade?", "Você testa o site por 7 dias antes de decidir. As condições do plano ficam combinadas por escrito antes de começar, sem letra miúda."),
    ("Preciso ter fotos e textos prontos?", "Ajuda, mas não precisa. Com o que já está no seu Instagram dá pra começar, e eu te oriento no que faltar."),
    ("Meu site vai aparecer no Google?", "Vai. A gente prepara o site pra aparecer quando procuram pelo seu nome e pelo que você faz na sua cidade."),
    ("Funciona com o que eu já uso?", "Sim. WhatsApp, Instagram, iFood, Doctoralia, agenda que você já tem. A ideia é somar, não te obrigar a trocar tudo."),
    ("Como funciona a indicação?", "Você pede seu código no WhatsApp e passa pra quem precisa de site. Se a pessoa fechar e pagar, você recebe em até 7 dias. Se já for cliente, pode trocar o Pix por uma mensalidade sem custo."),
]
for q, a in FAQS:
    add("/", "faq", "texto", q, "pergunta. No original a lista só é montada no navegador ao rolar até ela: não está no HTML entregue", FQ, f'q: "{q}"')
    add("/", "faq", "texto", a, "resposta (só aparece ao abrir a pergunta)", FQ)

CT = "components/sections/CTAFinal.tsx"
add("/", "cta-final", "texto", "Bora começar?", "rótulo", CT)
add("/", "cta-final", "titulo", "Seu próximo cliente já está procurando por você.", "h2", CT)
add("/", "cta-final", "texto", "Me conta do seu negócio. A prévia é por minha conta e você só decide depois de ver.", "", CT)
add("/", "cta-final", "texto", "Quero minha prévia sem custo", "botão (BotaoPrevia)", "components/ui/BotaoPrevia.tsx", 'texto = "Quero minha prévia sem custo"')

# ---------------------------------------------------------------- /trabalhos/
TP = "app/trabalhos/page.tsx"
TR = "components/trabalhos/TrabalhosConteudo.tsx"
add("/trabalhos/", "meta", "titulo", "Trabalhos | GlassDoc", "<title> e og:title", TP, 'title: "Trabalhos | GlassDoc"')
add("/trabalhos/", "meta", "meta", "Sites e vídeos que a GlassDoc fez pra negócios de Campinas e região: barbearia, restaurante, fazenda de casamento, loja, consultor e mais. Todos no ar.", "meta description", TP)
add("/trabalhos/", "meta", "meta", "/trabalhos/", "canonical", TP, 'canonical: "/trabalhos/"')
add("/trabalhos/", "og", "og", "Trabalhos | GlassDoc", "og:title", TP, '    title: "Trabalhos | GlassDoc"')
add("/trabalhos/", "og", "og", "Sites e vídeos de negócios de verdade, no ar com a GlassDoc.", "og:description", TP)
add("/trabalhos/", "og", "og", "website", "og:type (também og:locale pt_BR e og:site_name GlassDoc)", TP, 'type: "website"')
add("/trabalhos/", "topo", "texto", "Trabalhos", "rótulo", TR, "<Rotulo>Trabalhos</Rotulo>")
add("/trabalhos/", "topo", "titulo", "Negócios de verdade, no ar com a GlassDoc.", "h1", TR)
add("/trabalhos/", "topo", "texto", "Toca no celular da frente pra abrir o site de verdade. Cada um foi feito do zero, com a cara de quem atende.", "", TR)
add("/trabalhos/", "vitrine", "outro", "trabalhos", "id da vitrine 3D", "components/ui/VitrineClientes.tsx", 'id="trabalhos"')
add("/trabalhos/", "vitrine", "outro", "Cliente anterior", "aria-label da seta", "components/ui/VitrineClientes.tsx")
add("/trabalhos/", "vitrine", "outro", "Próximo cliente", "aria-label da seta", "components/ui/VitrineClientes.tsx")
add("/trabalhos/", "vitrine", "outro", "Site Barbearia do Campus, em destaque", "aria-label do aparelho da frente (padrão \"Site <nome>, em destaque\"; vizinhos: \"Ver o site <nome>\"; marcadores: \"Mostrar <nome>\")", "components/ui/VitrineClientes.tsx", "em destaque")
add("/trabalhos/", "vitrine", "texto", "ver site ↗", "link na legenda da vitrine e em cada card", "components/ui/VitrineClientes.tsx", "ver site ↗")
add("/trabalhos/", "sites", "outro", "sites", "id da seção", TR, 'id="sites"')
add("/trabalhos/", "sites", "texto", "Sites", "rótulo", TR, "<Rotulo>Sites</Rotulo>")
add("/trabalhos/", "sites", "titulo", "Todos os sites no ar.", "h2", TR)
add("/trabalhos/", "sites", "outro", "Filtrar por ramo", "aria-label do grupo de filtros", TR)
add("/trabalhos/", "sites", "texto", "Todos", "filtro", TR, '"Todos"')
for r in ["Beleza", "Saúde", "Comida", "Loja", "Hospedagem e eventos", "Profissional liberal"]:
    add("/trabalhos/", "sites", "texto", r, "filtro por ramo (\"outro\" não vira filtro)", TR, f': "{r}",')

TRAB = [
    ("barbearia", "Barbearia do Campus", "Barbearia", "Agendamento online e cartão fidelidade", "https://barbeariadocampus.com.br/"),
    ("choupana", "Choupana", "Restaurante", "Self-service a lenha em Pedreira, cardápio do dia no celular", "https://choupanapedreira.com.br/"),
    ("cafezal", "Fazenda Cafezal", "Casamentos", "Fazenda de 1875 para casamentos em Jaguariúna, visita agendada pelo site", "https://fazendacafezal.com/"),
    ("lufroes", "Lu Froes Presentes", "Loja de presentes", "Loja de presentes em Socorro, monte seu presente pelo WhatsApp", "https://lufroespresentes.com.br/"),
    ("kequeijo", "KéQueijo", "Empório", "Empório em Serra Negra, catálogo em 3 idiomas", "https://kequeijo.com.br/"),
    ("kadusantana", "Kadu Santana", "Professor de dança", "Professor de dança de salão em São Paulo, aula marcada pelo WhatsApp", "https://kadusantanadancas.com.br/"),
    ("giordano", "Giordano Colatto", "Consultoria", "Consultor financeiro, site com diagnóstico e painel de contatos", "https://giordanocolattoconsultor.com.br/"),
    ("gustavomello", "Gustavo Mello", "Consórcio", "Consultor de consórcio em Campinas, simulador consórcio x financiamento", "https://gustavomelloconsorcios.com.br/"),
    ("fernandouoya", "Fernando Uoya", "Aulas de bateria", "Professor de bateria em Atibaia, aula experimental pelo WhatsApp", "https://fernandouoya.com.br/"),
    ("vipview", "VIP View", "Portal de notícias", "Portal de eventos e notícias de São José dos Campos, com painel da redação", "https://vipview.com.br/"),
    ("eduarda", "Eduarda Lucena", "Estética", "Estética, sobrancelha e nanopigmentação", "https://duda-flame.vercel.app/"),
    ("luiz", "Luiz Soares", "Psicólogo", "Psicólogo, site com agendamento", "https://www.luizsoarespsico.com.br/"),
]
for arq, nome, seg, tipo, url in TRAB:
    add("/trabalhos/", "sites", "texto", nome, "nome do cliente (card, vitrine e faixa)", T, f'nome: "{nome}"')
    add("/trabalhos/", "sites", "texto", seg, f"segmento de {nome}", T, f'segmento: "{seg}"')
    add("/trabalhos/", "sites", "texto", tipo, f"descrição de {nome} (no card fica oculta em telas < 640px)", T, f'tipo: "{tipo}"')
    add("/trabalhos/", "sites", "link", url, f"site de {nome}, abre em nova aba", T, f'url: "{url}"')
    add("/trabalhos/", "sites", "imagem", f"/trabalhos/{arq}.webp", f"captura do site de {nome} (tela de iPhone 15)", T, f'"/trabalhos/{arq}.webp"')
    add("/trabalhos/", "sites", "alt", f"Site {nome}", "alt da captura no card", TR, "alt={`Site ${t.nome}`}")

add("/trabalhos/", "videos", "outro", "videos", "id da seção", TR, 'id="videos"')
add("/trabalhos/", "videos", "texto", "Vídeos", "rótulo", TR, "<Rotulo>Vídeos</Rotulo>")
add("/trabalhos/", "videos", "titulo", "Reels que a gente editou.", "h2", TR)
add("/trabalhos/", "videos", "texto", "Toca pra assistir com som.", "", TR, "Toca pra assistir com som. <a")
add("/trabalhos/", "videos", "texto", "Ver como funciona a edição", "link", TR)
add("/trabalhos/", "videos", "link", "/videos/", "", TR, 'href="/videos/"')

REELS = [("giordano-corte", "Giordano Colatto", "Corte de podcast", "Trecho do podcast virou Reels: gancho no começo, legenda palavra por palavra e nome na tela"),
         ("pedro-roma", "Pedro · Cars and Trips", "Vídeo de viagem", "Episódio de Roma com mapa, linha do tempo e colagem animados"),
         ("glassdoc-institucional", "GlassDoc", "Vídeo animado", "Vídeo animado do nosso serviço, sem ninguém precisar aparecer")]
for pagina in ("/trabalhos/", "/videos/"):
    for arq, nome, seg, tipo in REELS:
        add(pagina, "reels", "texto", nome, "nome no cartão do Reels", "lib/videos.ts", f'nome: "{nome}"')
        add(pagina, "reels", "texto", seg, "segmento do Reels", "lib/videos.ts", f'segmento: "{seg}"')
        add(pagina, "reels", "texto", tipo, "descrição do Reels", "lib/videos.ts")
        add(pagina, "reels", "outro", f"/reels/{arq}.mp4", "vídeo MP4 720x1280; toque toca com som e pausa os outros", "lib/videos.ts", f'"/reels/{arq}.mp4"')
        add(pagina, "reels", "imagem", f"/reels/{arq}.webp", "capa do vídeo (poster)", "lib/videos.ts", f'"/reels/{arq}.webp"')
        add(pagina, "reels", "outro", f"Assistir o vídeo de {nome}", "aria-label do botão de play (tocando: \"Pausar o vídeo de <nome>\")", "components/ui/GaleriaReels.tsx", "`Assistir o vídeo de ${r.nome}`")

add("/trabalhos/", "fechamento", "titulo", "O próximo pode ser o seu.", "h2", TR)
add("/trabalhos/", "fechamento", "texto", "Me conta do seu negócio. A prévia é por minha conta e você só decide depois de ver.", "", TR)
add("/trabalhos/", "fechamento", "texto", "Quero minha prévia sem custo", "botão (BotaoPrevia)", "components/ui/BotaoPrevia.tsx", 'texto = "Quero minha prévia sem custo"')
add("/trabalhos/", "fechamento", "link", wa(MSG_PREVIA), DESTINO, "components/ui/BotaoPrevia.tsx", MSG_PREVIA)

# ---------------------------------------------------------------- /videos/
VP = "app/videos/page.tsx"
VD = "components/videos/VideosConteudo.tsx"
add("/videos/", "meta", "titulo", "Edição de Reels | GlassDoc", "<title> e og:title", VP, 'title: "Edição de Reels | GlassDoc"')
add("/videos/", "meta", "meta", "Você grava no celular e a gente transforma em Reels: gancho, cortes no ritmo, legenda, música e efeitos. Também fazemos vídeo animado do seu negócio.", "meta description", VP)
add("/videos/", "meta", "meta", "/videos/", "canonical", VP, 'canonical: "/videos/"')
add("/videos/", "og", "og", "Edição de Reels | GlassDoc", "og:title", VP, '    title: "Edição de Reels | GlassDoc"')
add("/videos/", "og", "og", "Você grava. A gente transforma em Reels.", "og:description", VP)
add("/videos/", "og", "og", "website", "og:type (também og:locale pt_BR e og:site_name GlassDoc)", VP, 'type: "website"')
add("/videos/", "cabecalho", "texto", "Editar um vídeo", "botão do cabeçalho nesta página (computador e celular)", VP)
add("/videos/", "cabecalho", "link", wa(VIDEO_MSG), DESTINO + " (cabeçalho, topo, fechamento e barra fixa)", C, VIDEO_MSG)
add("/videos/", "barra", "texto", "Quero editar um vídeo", "barra fixa do celular nesta página", VP, 'label="Quero editar um vídeo"')
add("/videos/", "topo", "texto", "Vídeos pro Instagram", "rótulo", VD)
add("/videos/", "topo", "titulo", "Você grava.", "h1, linha 1", VD)
add("/videos/", "topo", "titulo", "A gente transforma em Reels.", "h1, linha 2", VD, "              A gente transforma em Reels.")
add("/videos/", "topo", "texto", "Manda o vídeo cru do celular que a gente devolve editado: gancho logo no começo, cortes no ritmo, legenda, música e efeito no volume certo. Pronto pra postar.", "", VD)
add("/videos/", "topo", "texto", "Quero editar um vídeo", "botão (seguido de →)", VD, "Quero editar um vídeo <span")
add("/videos/", "topo", "texto", "Ver o que entra", "botão secundário", VD, "                Ver o que entra")
add("/videos/", "topo", "link", "#o-que-entra", "", VD, 'href="#o-que-entra"')
add("/videos/", "topo", "outro", "/reels/giordano-corte.mp4", "vídeo no celular do topo (mudo, loop)", VD, "<CelularVideo reel={reels[0]} />")
add("/videos/", "topo", "outro", "Reels de Giordano Colatto", "aria-label do vídeo do topo", "components/ui/CelularVideo.tsx", "`Reels de ${reel.nome}`")
add("/videos/", "exemplos", "outro", "exemplos", "id da seção", VD, 'id="exemplos"')
add("/videos/", "exemplos", "texto", "Exemplos", "rótulo", VD, 'rotulo="Exemplos"')
add("/videos/", "exemplos", "titulo", "Alguns que a gente editou.", "h2", VD)
add("/videos/", "exemplos", "texto", "Toca pra assistir com som.", "", VD, 'texto="Toca pra assistir com som."')
add("/videos/", "jeitos", "texto", "Dois jeitos", "rótulo", VD)
add("/videos/", "jeitos", "titulo", "Com você na câmera ou sem ninguém aparecer.", "h2", VD)
for nome, texto, pq, msg in [
    ("Edição do seu vídeo", "Você grava do seu jeito: viagem, bastidor, atendimento, uma dica. Manda tudo cru que a gente monta o Reels.", "Criador de conteúdo, comércio, profissional que grava dica", "Oi! Quero editar um vídeo que eu gravei."),
    ("Vídeo animado", "Sem gravar nada. A gente anima seu cardápio, seu site, seu produto ou sua promoção, com narração.", "Quem não quer aparecer ou não tem tempo de gravar", "Oi! Quero um vídeo animado do meu negócio.")]:
    add("/videos/", "jeitos", "titulo", nome, "h3 do card", VD, f'nome: "{nome}"')
    add("/videos/", "jeitos", "texto", texto, "", VD)
    add("/videos/", "jeitos", "texto", pq, "pra quem", VD)
    add("/videos/", "jeitos", "texto", "Quero esse", "botão do card", VD, "                Quero esse")
    add("/videos/", "jeitos", "link", wa(msg), DESTINO, VD, msg)
add("/videos/", "o-que-entra", "outro", "o-que-entra", "id da seção", VD, 'id="o-que-entra"')
add("/videos/", "o-que-entra", "texto", "O que entra", "rótulo", VD, 'rotulo="O que entra"')
add("/videos/", "o-que-entra", "titulo", "O que faz alguém assistir até o fim.", "h2", VD)
for i, (t, d) in enumerate([
        ("Gancho logo no começo", "Os primeiros segundos decidem se a pessoa fica. A gente abre com a parte mais forte."),
        ("Cortes no ritmo", "Tira as pausas, o \"ééé\" e o que não acrescenta. Fica só o que prende."),
        ("Legenda palavra por palavra", "Muita gente assiste sem som. Com legenda, a mensagem chega do mesmo jeito."),
        ("Música e efeito na medida", "Som que acompanha sem abafar a sua voz."),
        ("Cor corrigida", "Vídeo de iPhone às vezes fica lavado no Instagram. A gente acerta antes de postar."),
        ("Mapa, texto e arte quando ajuda", "Um mapa da viagem, um preço na tela, um detalhe ampliado. Só onde a história pede.")], 1):
    add("/videos/", "o-que-entra", "texto", f"0{i}", "número da linha", VD, "0{i + 1}")
    add("/videos/", "o-que-entra", "titulo", t, "título da linha", VD, f't: "{t}"')
    add("/videos/", "o-que-entra", "texto", d, "", VD, d[:14])
add("/videos/", "como-funciona", "texto", "Como funciona", "rótulo", VD, 'rotulo="Como funciona"')
add("/videos/", "como-funciona", "titulo", "Do vídeo cru ao post em quatro passos.", "h2", VD)
for n, t, d in [("1", "Manda os vídeos", "Pelo WhatsApp mesmo, como documento, que assim não perde qualidade."),
                ("2", "Combina o estilo", "Me manda um Reels que você gosta. Cada perfil tem a sua cara, nada de modelo pronto."),
                ("3", "Recebe e ajusta", "Você vê a primeira versão e pede o que quiser mudar."),
                ("4", "Posta", "Sai no formato certo pro Reels e pro TikTok.")]:
    add("/videos/", "como-funciona", "texto", n, "número do passo", VD, f'n: "{n}", t: "{t}"')
    add("/videos/", "como-funciona", "titulo", t, "título do passo", VD, f't: "{t}"')
    add("/videos/", "como-funciona", "texto", d, "", VD)
add("/videos/", "duvidas", "texto", "Dúvidas", "rótulo", VD, ">Dúvidas</p>")
add("/videos/", "duvidas", "titulo", "Antes de mandar o vídeo.", "h2", VD)
for q, a in [("Vai viralizar?", "Ninguém pode prometer isso. O que a gente faz é o vídeo segurar a pessoa até o fim, que é o que mais pesa pro Instagram mostrar ele pra mais gente."),
             ("Preciso aparecer no vídeo?", "Não. No vídeo animado ninguém precisa aparecer. A gente usa o seu site, as suas fotos e uma narração."),
             ("Quanto custa?", "Dá pra pedir por vídeo ou fechar um pacote por mês. O vídeo animado sai avulso ou em pacote de 3. Me conta o que você quer que eu te passo o valor."),
             ("Posso gravar com o celular?", "Pode e deve. Celular de hoje grava muito bem. Só manda pelo WhatsApp como documento, não como vídeo."),
             ("Quem escolhe a música?", "A gente sugere, você aprova. Se preferir, deixa sem música e coloca a que estiver em alta na hora de postar.")]:
    add("/videos/", "duvidas", "texto", q, "pergunta", VD, f'q: "{q}"')
    add("/videos/", "duvidas", "texto", a, "resposta (só aparece ao abrir; no original não está no HTML entregue)", VD)
add("/videos/", "fechamento", "titulo", "Tem vídeo parado na galeria?", "h2", VD)
add("/videos/", "fechamento", "texto", "Manda um que a gente te mostra o que dá pra fazer com ele.", "", VD)
add("/videos/", "fechamento", "texto", "Quero editar um vídeo", "botão do fechamento (seguido de →)", VD, "            Quero editar um vídeo <span")

# Só em produção (configuração da Vercel, fora do repositório; conferido por GET em 2026-12-11)
add("site", "producao", "redirect", "https://glassdoc.com.br/ -> 308 https://www.glassdoc.com.br/", "so-em-producao. verif:manual. domínio sem www redireciona para o www (configuração de domínio na Vercel)", local="producao:https://glassdoc.com.br/")
add("site", "producao", "redirect", "http://www.glassdoc.com.br/ -> 308 https://www.glassdoc.com.br/", "so-em-producao. verif:manual. HTTP redireciona para HTTPS (padrão da Vercel)", local="producao:http://www.glassdoc.com.br/")
add("site", "producao", "outro", "strict-transport-security: max-age=63072000", "so-em-producao. verif:manual. HSTS enviado pela Vercel em todas as respostas", local="producao:https://www.glassdoc.com.br/")
add("site", "producao", "rota", "/opengraph-image?29a5953ecb845939", "so-em-producao. verif:manual. URL servida no og:image; links já compartilhados apontam para /opengraph-image", local="producao:https://www.glassdoc.com.br/")

# aria-label de cada cliente na vitrine (achados no HTML de produção)
for n in NOMES:
    if n != "Barbearia do Campus":
        add("/trabalhos/", "vitrine", "outro", f"Ver o site {n}", "aria-label do aparelho vizinho na vitrine", "components/ui/VitrineClientes.tsx", "`Ver o site ${tr.nome}`")
for n in NOMES:
    add("/trabalhos/", "vitrine", "outro", f"Mostrar {n}", "aria-label do marcador da vitrine", "components/ui/VitrineClientes.tsx", "`Mostrar ${tr.nome}`")

ids = [i["id"] for i in ITENS]
assert len(ids) == len(set(ids)), "id repetido"

# O botão do cabeçalho, o do menu do celular e a barra fixa têm outro texto em /videos/ (itens
# videos-cabecalho-* e videos-barra-01), então valem só na home e em /trabalhos/.
for item in ITENS:
    if item["id"] in ("global-cabecalho-16", "global-cabecalho-17", "global-cabecalho-18", "global-barra-01"):
        item["pagina"] = "/,/trabalhos/"

# Decisões do dono depois do Portão 2 (2026-12-11), aplicadas sobre o que o original tem.
# Q5: um telefone só, o do WhatsApp, em todo lugar.
TELEFONE = {"global-rodape-08": "(19) 99895-7098", "global-jsonld-05": "+55 19 99895-7098"}
# Q9: cada subpágina passa a ter o próprio twitter:title e twitter:description (iguais ao og:*).
SO_NA_HOME = ("global-og-02", "global-og-03")
# Reformulação (2026-12-11): a Bricolage Grotesque volta nos títulos e o texto passa para a Schibsted
# Grotesk; Q10: o texto de rascunho "Sua foto aqui" sai.
APROVADAS = {
    "global-fonte-02": "fonte do texto trocada pela Schibsted Grotesk na reformulação",
    "home-fundador-06": "Q10: texto de rascunho tirado; a reserva mostra só o monograma GD",
}
# Reformulação: o dono liberou reordenar e reescrever mantendo os fatos (docs/glassdoc/textos-reescritos.md).
# Tirados: rótulos acima dos títulos (o título já diz o assunto) e um botão repetido.
ROTULO = "rótulo acima do título tirado; o título da seção diz o mesmo"
MARCADOR = ("marcador por cliente tirado: em /trabalhos/ cada nome do índice é o botão que abre aquele cliente"
            " no palco")
REFORMULACAO = {
    "home-trabalhos-02": ROTULO,
    "home-como-funciona-02": ROTULO,
    "home-servicos-02": ROTULO,
    "home-antes-depois-01": ROTULO,
    "home-videos-01": ROTULO,
    "home-sistemas-02": ROTULO,
    "home-fundador-01": ROTULO,
    "home-indicacao-02": ROTULO,
    "home-faq-02": ROTULO,
    "home-cta-final-01": ROTULO,
    "trabalhos-topo-01": ROTULO,
    "trabalhos-sites-02": ROTULO,
    "trabalhos-videos-02": ROTULO,
    "videos-topo-01": ROTULO,
    "videos-exemplos-02": ROTULO,
    "videos-jeitos-01": ROTULO,
    "videos-o-que-entra-02": ROTULO,
    "videos-como-funciona-01": ROTULO,
    "videos-duvidas-01": ROTULO,
    "home-indicacao-05": "etiqueta tirada; o texto do card já diz que não precisa ser cliente",
    "home-indicacao-10": "etiqueta tirada; o texto do card já diz 'Vira parceiro GlassDoc'",
    "trabalhos-vitrine-17": MARCADOR,
    "trabalhos-vitrine-18": MARCADOR,
    "trabalhos-vitrine-19": MARCADOR,
    "trabalhos-vitrine-20": MARCADOR,
    "trabalhos-vitrine-21": MARCADOR,
    "trabalhos-vitrine-22": MARCADOR,
    "trabalhos-vitrine-23": MARCADOR,
    "trabalhos-vitrine-24": MARCADOR,
    "trabalhos-vitrine-25": MARCADOR,
    "trabalhos-vitrine-26": MARCADOR,
    "trabalhos-vitrine-27": MARCADOR,
    "trabalhos-vitrine-28": MARCADOR,
    "home-como-funciona-16": "botão repetido tirado; o mesmo botão (mesma mensagem) fica no hero, depois dos planos e no fim",
}
# Terceira rodada (2026-12-12): o dono pediu para tirar a faixa de clientes que corria com o scroll e a seção
# "antes e depois" inteira, com a frase que a fechava. Os nomes continuam na vitrine e em /trabalhos/.
PEDIDO_FAIXA = "faixa de clientes tirada a pedido do dono (terceira rodada); os 12 nomes estão em /trabalhos/"
PEDIDO_ANTES_DEPOIS = "seção antes e depois tirada a pedido do dono (terceira rodada), com a frase que a fechava"
for n in range(1, 13):
    REFORMULACAO[f"home-faixa-{n:02d}"] = PEDIDO_FAIXA
for n in range(1, 21):
    REFORMULACAO[f"home-antes-depois-{n:02d}"] = PEDIDO_ANTES_DEPOIS
# Reescritos: o item passa a procurar o texto novo e guarda o original na observação.
REESCRITOS = {
    "home-hero-07": ("Ver os trabalhos", "o botão secundário leva à vitrine, logo abaixo"),
    "home-hero-08": ("#trabalhos", "destino do botão secundário"),
    "home-antes-depois-15": ("Antes", "a seta virou ícone"),
    "home-antes-depois-16": ("Depois", "a seta virou ícone"),
    "trabalhos-topo-03": (
        "Escolha um negócio e veja o site dele no computador e no celular. Cada um foi feito do zero, com a cara de quem atende.",
        "a página virou um índice que abre cada site num palco",
    ),
    "trabalhos-vitrine-05": ("Ver o site", "a seta de texto virou ícone, como nos outros links externos"),
    "trabalhos-vitrine-04": ("Site Barbearia do Campus", "a vitrine nova não tem aparelho 'em destaque'; o nome vira o alt da tela"),
}
for item in ITENS:
    if item["id"] in TELEFONE:
        item["observacao"] += f'. Q5: o dono pediu um telefone só; original "{item["valor"]}"'
        item["valor"] = TELEFONE[item["id"]]
    if item["id"] in SO_NA_HOME:
        item["pagina"] = "/"
        item["observacao"] += ". Q9: as subpáginas passam a ter os próprios twitter:title e twitter:description"
    if item["id"] == "site-404-01":
        item["observacao"] += ". Q6: na remontagem a 404 é em pt-BR, com link para a home"
    if item["id"] == "site-redirect-01":
        item["observacao"] += ". Q12: a remontagem manda /previa-gratis para a home (redirect temporário)"
    if item["id"] in APROVADAS:
        item["observacao"] += ". ausencia-aprovada: " + APROVADAS[item["id"]]
    if item["id"] in ("trabalhos-vitrine-02", "trabalhos-vitrine-03"):
        item["observacao"] += (". verif:codigo. as setas do palco do portfólio são criadas por src/portfolio.js"
                               " (aria-label no JavaScript gerado, dist/assets/portfolio-*.js)")
    if item["id"] == "global-fonte-01":
        item["observacao"] += (". verif:codigo. na reformulação a Bricolage Grotesque volta nos títulos: está no CSS"
                               " gerado (dist/assets/*.css, font-family) e o arquivo da fonte é pré-carregado no head")
    if item["id"] in REFORMULACAO:
        item["observacao"] += ". reformulacao: " + REFORMULACAO[item["id"]]
    if item["id"] in REESCRITOS:
        novo, motivo = REESCRITOS[item["id"]]
        item["observacao"] += f'. reescrito na reformulação ({motivo}); original "{item["valor"]}"'
        item["valor"] = novo

with open(SAIDA, "w", encoding="utf-8") as fh:
    json.dump(ITENS, fh, ensure_ascii=False, indent=2)
    fh.write("\n")
print(len(ITENS), "itens")
