#!/usr/bin/env bash
# Monta e publica o site.
#   ./publicar.sh previa                              prévia com noindex em preview-terri
#   ./publicar.sh producao https://terri.com.br [worker]   domínio final, indexável, WhatsApp ligado
#   SECO=1 ./publicar.sh ...                          só monta em /tmp/dist-terri, sem subir
set -euo pipefail
cd "$(dirname "$0")"

PREVIA=https://preview-terri.brenomproti.workers.dev
MODO=${1:?use: previa | producao <url>}
case $MODO in
  previa)   BASE=$PREVIA; WORKER=preview-terri ;;
  producao) BASE=${2:?informe a url final, ex.: https://terri.com.br}; BASE=${BASE%/}; WORKER=${3:-terri} ;;
  *) echo "modo desconhecido: $MODO" >&2; exit 1 ;;
esac

D=/tmp/dist-terri
rm -rf "$D" && mkdir "$D"
cp -r index.html favicon.ico css js img src fonts portfolio "$D/"
rm -f "$D"/img/*-v1-*   # versões substituídas das artes

# As páginas são escritas com a URL da prévia; na produção ela vira a do domínio.
if [ "$MODO" = producao ]; then
  sed -i "s#$PREVIA#$BASE#g" "$D"/index.html "$D"/portfolio/*.html
  sed -i 's/const ABRIR_WHATSAPP = false;/const ABRIR_WHATSAPP = true;/' "$D"/js/home.js
  grep -q 'ABRIR_WHATSAPP = true' "$D"/js/home.js || { echo "não achei ABRIR_WHATSAPP em js/home.js" >&2; exit 1; }
fi

# CSS e JS levam ?v=<hash do conteúdo>: cada publicação força o arquivo novo e o cache pode durar um ano
for f in css/*.css js/*.js js/vendor/*.js; do
  v=$(md5sum "$f" | cut -c1-8)
  sed -i "s#\(\"\(\.\./\)\?$f\)\"#\1?v=$v\"#g" "$D"/index.html "$D"/portfolio/*.html
done

HOJE=$(date +%F)
meta() { grep -oP "<meta name=\"description\" content=\"\K[^\"]+" "$1"; }
titulo() { grep -oP '<title>\K[^<|]+' "$1" | sed 's/ *$//'; }

{
  echo '<?xml version="1.0" encoding="UTF-8"?>'
  echo '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
  echo "  <url><loc>$BASE/</loc><lastmod>$HOJE</lastmod></url>"
  for f in portfolio/*.html; do echo "  <url><loc>$BASE/portfolio/$(basename "$f" .html)</loc><lastmod>$HOJE</lastmod></url>"; done
  echo '</urlset>'
} > "$D/sitemap.xml"

{
  echo '# Térri'
  echo
  echo "> $(meta index.html)"
  echo
  echo 'Estúdio de marketing imobiliário com mais de 9 anos e mais de R$ 1 bilhão em VGV lançado. Atende construtoras, incorporadoras e loteadoras.'
  echo
  echo '- Serviços: branding de empreendimentos, tráfego pago imobiliário, redes sociais imobiliárias e landing pages de lançamento.'
  echo '- Contato: WhatsApp +55 31 99252-0403, contato@terri.com.br, Instagram @terriestudio.'
  echo
  echo '## Páginas'
  echo
  echo "- [Início]($BASE/): o estúdio, serviços, processo, cases, clientes e contato."
  echo
  echo '## Cases'
  echo
  for f in portfolio/*.html; do echo "- [$(titulo "$f")]($BASE/portfolio/$(basename "$f" .html)): $(meta "$f")"; done
} > "$D/llms.txt"

if [ "$MODO" = previa ]; then
  printf 'User-agent: *\nDisallow: /\n' > "$D/robots.txt"
else
  printf 'User-agent: *\nAllow: /\n\nSitemap: %s/sitemap.xml\n' "$BASE" > "$D/robots.txt"
fi

{
  echo '/*'
  echo '  X-Content-Type-Options: nosniff'
  echo '  Referrer-Policy: strict-origin-when-cross-origin'
  echo '  X-Frame-Options: SAMEORIGIN'
  echo '  Permissions-Policy: camera=(), microphone=(), geolocation=()'
  [ "$MODO" = previa ] && echo '  X-Robots-Tag: noindex, nofollow'
  # fonte não muda e css/js vão versionados (?v=): um ano; imagem pode ser trocada no mesmo nome, então uma semana
  printf '/fonts/*\n  Cache-Control: public, max-age=31536000, immutable\n'
  printf '/css/*\n  Cache-Control: public, max-age=31536000, immutable\n'
  printf '/js/*\n  Cache-Control: public, max-age=31536000, immutable\n'
  printf '/img/*\n  Cache-Control: public, max-age=604800\n'
  printf '/src/*\n  Cache-Control: public, max-age=604800\n'
} > "$D/_headers"

echo "montado em $D para $BASE"
[ -n "${SECO:-}" ] && exit 0
npx --yes wrangler@4 deploy --name "$WORKER" --assets "$D" --compatibility-date 2026-10-01
