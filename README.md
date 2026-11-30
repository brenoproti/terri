# Térri: site institucional

Site da **Térri**, estúdio de marketing imobiliário (branding, conteúdo, tráfego e landing pages para construtoras, incorporadoras e loteadoras). Presente do Breno em agradecimento à parceria: a Térri vendeu vários sites dele em 2026.

- Instagram: [@terriestudio](https://www.instagram.com/terriestudio/)
- E-mail no site: contato@terri.com.br
- Dani (dona): WhatsApp 55 31 99252-0403, o mesmo número do site e do formulário (confirmado em 30/11/2026). Sócia/equipe: Lilian.
- Repositório privado: `brenoproti/terri`

## Conceito da v2 (branch `v2`, 30/11/2026)
"Toda venda começa no território." Parte do pilar da própria Térri, "dominar território através do branding" (o nome vir de "território" é suposição nossa, não confirmada); o símbolo da logo são curvas que encontram uma linha, como curva de nível no horizonte.
- **Hero:** cena presa na tela que se constrói com a rolagem: curvas de nível → lote demarcado → planta → prédio em lajes que acende andar por andar. Tudo em SVG + CSS 3D, sem imagem. Com `prefers-reduced-motion` a cena aparece pronta e parada.
- **Cada seção é um objeto do mercado imobiliário:** estúdio = ficha técnica; serviços = pranchas de arquitetura com carimbo; processo = memorial descritivo; projetos = placas de obra; clientes = tapume com logos em estêncil; contato = ficha de visita do plantão; rodapé = carimbo de prancha.
- Paleta: fundo `#141210`, laranja `#F97316`, papel `#ECE6DA`. Laranja sobre papel usa `#A34405` (contraste AA).
- Fontes: Bricolage Grotesque (títulos), Geist (texto), IBM Plex Mono (voz técnica), Bricolage também no tapume e no carimbo (a Big Shoulders Stencil foi trocada em 30/11).

## Estrutura
```
index.html            home
portfolio/*.html      cases: Rarus by Salles, Impulsi Interlagos, Villa Laguna, Alto da Serra
css/home.css          tokens, topo, rodapé e todas as seções da home (base também dos cases)
css/case.css          blocos das páginas de case (carrega depois de home.css)
js/comum.js           base de todas as páginas: rolagem suave, menu, títulos palavra por palavra, molduras, rodapé, WhatsApp
js/home.js            cena do hero, abertura, placas que brotam, formulário
js/case.js            cronograma expansível e entradas dos cases
src/                  logos e fotos reais dos cases
img/                  artes geradas, tapume, og.jpg e logos de clientes aparados (img/clientes/)
arte/                 PROMPTS.md e originais das artes
```

## Movimento
GSAP 3.12.5 + ScrollTrigger + Lenis 1.1.13, pela CDN (cdnjs e jsdelivr). Sem eles, ou com `prefers-reduced-motion`, a página fica completa e parada (a cena do hero aparece pronta). Lenis é o único motor de rolagem suave; a cena do hero não suaviza de novo quando ele está ativo.

## Rodar localmente
```bash
python3 -m http.server 8765
```
Abrir http://localhost:8765. Site estático, sem build.

## Publicar
**Prévia no ar:** https://preview-terri.brenomproti.workers.dev (Worker próprio no Cloudflare, com `noindex`). Publicado em 30/11/2026 a partir da branch `v2`.

Para republicar, monte a pasta só com o que vai ao ar e suba:
```bash
rm -rf /tmp/dist-terri && mkdir /tmp/dist-terri
cp -r index.html favicon.ico css js img src portfolio /tmp/dist-terri/
printf '/*\n  X-Robots-Tag: noindex, nofollow\n' > /tmp/dist-terri/_headers
npx --yes wrangler@4 deploy --name preview-terri --assets /tmp/dist-terri --compatibility-date 2026-10-01
```
`arte/`, README e CLAUDE.md ficam fora (originais pesados e documentação). As `og:image` apontam para a URL da prévia: ao ir para o domínio definitivo (provável terri.com.br), trocar em `index.html` e `portfolio/*.html` e tirar o `noindex`.

## Artes
As 5 peças de `arte/PROMPTS.md` foram geradas no ChatGPT (saíram melhores que no Gemini: luz laranja de verdade). O material saiu bege, não branco: peças novas devem seguir esse tom, anexando `img/territorio.jpg` como referência. Originais em `arte/*-orig.png`, tratadas em `img/` (fundo igualado a `#141210` só pelos cantos escuros; o script padrão pintaria o terreno quando ele encosta no canto).
- O tapume (`img/tapume.jpg`) é esticado só na altura: as emendas ficam em 12,1 / 32 / 51,5 / 70,3 / 89,5% da largura e a grade de logos usa as 4 chapas entre elas. Trocar a foto exige remedir as emendas.

## Status (30/11/2026)
- Prévia enviada à Dani com o vídeo (`MENSAGEM-DANI.md`). Ela amou ("achei o site super interativo").
- A Dani e a Lilian estão revendo os serviços da Térri para 2027; vão usar a prévia como base e mandar ajustes aos poucos.
- Combinado: subir o site o quanto antes, mesmo incompleto, para começar a contar para busca e SEO, e ir atualizando.
- Antes de ir para produção: religar `ABRIR_WHATSAPP` em `js/home.js` (desligado para ver a animação da ficha), tirar o `noindex`, trocar as `og:image` pela URL final.

## Pendências
- Villa Laguna e Alto da Serra não têm nenhuma foto: os cases mostram espaços desenhados no lugar. Pedir material à Térri.
- Alto da Serra mostra métricas (85% vendido em 60 dias, R$ 22 por lead, 1.200+ leads): confirmar se são reais antes de publicar.
- Confirmar com a Térri: e-mail, número de WhatsApp, se os números do Alto da Serra podem aparecer e as frases das placas de obra ("Aqui a Térri deu nome e marca ao Rarus" etc.).

## Segredos
Nenhum. O site não tem backend; o formulário só monta uma mensagem e abre o WhatsApp.
