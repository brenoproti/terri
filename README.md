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
fonts/                fontes servidas pelo próprio site (recorte latino do Google Fonts)
arte/                 PROMPTS.md e originais das artes
publicar.sh           monta e sobe a prévia ou a produção
```

## SEO e desempenho (01/12/2026)
- Fontes no próprio site (`fonts/`, `@font-face` no topo de `css/home.css`), com preload das duas principais: sem ida ao Google antes de pintar. O eixo de peso foi cortado ao usado (Bricolage 500 a 700, Geist 400 a 600) com `fontTools.varLib.instancer`; o eixo `opsz` da Bricolage ficou inteiro de propósito (fixar pouparia 30 KB, mas muda o desenho nos textos pequenos).
- Imagens em WebP, com versão `-800.webp` para celular via `srcset`. Os `.jpg` continuam no repositório como originais e para `og:image` (o WhatsApp lê JPG). Imagem nova: gerar `.webp` e `-800.webp` com `magick x.jpg -quality 78 -strip x.webp` e `magick x.jpg -resize 800x -quality 76 -strip x-800.webp`.
- Links internos sem `.html` (`portfolio/rarus-by-salles`, `../#contato`): o Cloudflare redireciona `.html` com 307, então link e canonical já apontam para a URL final.
- Cada página tem canonical, `og:url` e JSON-LD (home: Organization + WebSite; cases: CreativeWork). Escritos com a URL da prévia; o `publicar.sh producao` troca pela do domínio.
- `robots.txt`, `sitemap.xml` e `llms.txt` são gerados pelo `publicar.sh` (não ficam no repositório). Case novo entra sozinho no sitemap e no llms.txt, a partir do `<title>` e da description.
- Scripts com `defer` e sem CDN (nenhuma conexão a outro domínio antes de pintar).
- Fundos em CSS (tapume, capas das placas, faixa do Rarus) levam a classe `fundo-adiado` e só baixam quando a seção chega a 800px da tela (`adiarFundos` em `comum.js`; depende da classe `js` posta no `<html>` por um script inline no `<head>`).
- O `publicar.sh` põe `?v=<hash>` em todo CSS e JS, então o cache deles é de 1 ano sem risco de HTML novo com CSS velho. Fontes 1 ano, imagens 1 semana. Cabeçalhos de segurança no `_headers`.
- Lighthouse celular em 01/12/2026 (mediana de 3): home 75 → 91, case Rarus 89 → 91; computador 98 a 100. O que sobra é o índice de velocidade (a cena do hero conta como "ainda carregando" enquanto anima) e o GSAP iniciando: tirar isso seria tirar a animação.


## Movimento
GSAP 3.12.5 + ScrollTrigger + Lenis 1.1.13, servidos do próprio site (`js/vendor/`, baixados de cdnjs e jsdelivr). Sem eles, ou com `prefers-reduced-motion`, a página fica completa e parada (a cena do hero aparece pronta). Lenis é o único motor de rolagem suave; a cena do hero não suaviza de novo quando ele está ativo. O título do hero sobe palavra por palavra só com CSS (`.etapa__titulo--abre`, palavras já quebradas no HTML), para começar no primeiro quadro sem esperar o JS; o texto abaixo dele só desliza, sem fade.

## Rodar localmente
```bash
npx --yes serve@14 -l 8765
```
Abrir http://localhost:8765. Site estático, sem build. Precisa de um servidor que entenda URL sem `.html` (o `serve` entende; o `python3 -m http.server` não abre os cases).

## Publicar
**Prévia no ar:** https://preview-terri.brenomproti.workers.dev (Worker próprio no Cloudflare, com `noindex`). Publicado em 30/11/2026 a partir da branch `v2`.

```bash
./publicar.sh previa                               # preview-terri, com noindex e robots bloqueando
./publicar.sh producao https://terri.com.br        # domínio final (Worker "terri"; 3º argumento muda o nome)
SECO=1 ./publicar.sh producao https://terri.com.br # só monta em /tmp/dist-terri, para conferir
```
Na produção o script troca a URL da prévia pela do domínio em canonical, `og:url`, `og:image` e JSON-LD, liga o `ABRIR_WHATSAPP`, tira o `noindex` e gera robots com sitemap. `arte/`, README e CLAUDE.md ficam fora.

Para ligar o domínio: depois do primeiro `producao`, no painel do Cloudflare, Worker `terri` → Settings → Domains & Routes → Custom domain (o domínio precisa estar na conta Cloudflare do Breno; se estiver com a Térri em outro registrador, trocar os nameservers). Depois, enviar `https://<domínio>/sitemap.xml` no Google Search Console.

## Artes
As 5 peças de `arte/PROMPTS.md` foram geradas no ChatGPT (saíram melhores que no Gemini: luz laranja de verdade). O material saiu bege, não branco: peças novas devem seguir esse tom, anexando `img/territorio.jpg` como referência. Originais em `arte/*-orig.png`, tratadas em `img/` (fundo igualado a `#141210` só pelos cantos escuros; o script padrão pintaria o terreno quando ele encosta no canto).
- O tapume (`img/tapume.jpg`) é esticado só na altura: as emendas ficam em 12,1 / 32 / 51,5 / 70,3 / 89,5% da largura e a grade de logos usa as 4 chapas entre elas. Trocar a foto exige remedir as emendas.

## Status (30/11/2026)
- Prévia enviada à Dani com o vídeo (`MENSAGEM-DANI.md`). Ela amou ("achei o site super interativo").
- A Dani e a Lilian estão revendo os serviços da Térri para 2027; vão usar a prévia como base e mandar ajustes aos poucos.
- Combinado: subir o site o quanto antes, mesmo incompleto, para começar a contar para busca e SEO, e ir atualizando.
- Produção pronta no `publicar.sh producao` (01/12/2026). Falta só a Dani dizer onde está o domínio da Térri e quem tem acesso. Na fonte, `ABRIR_WHATSAPP` segue `false` para a prévia mostrar a animação da ficha; o script liga na produção.

## Pendências
- Villa Laguna e Alto da Serra não têm nenhuma foto: os cases mostram espaços desenhados no lugar. Pedir material à Térri.
- Alto da Serra mostra métricas (85% vendido em 60 dias, R$ 22 por lead, 1.200+ leads): confirmar se são reais antes de publicar.
- Confirmar com a Térri: e-mail, número de WhatsApp, se os números do Alto da Serra podem aparecer e as frases das placas de obra ("Aqui a Térri deu nome e marca ao Rarus" etc.).

## Segredos
Nenhum. O site não tem backend; o formulário só monta uma mensagem e abre o WhatsApp.
