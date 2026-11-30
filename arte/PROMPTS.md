# Térri: peças de arte

## Conceito (aprovado em 30/11/2026)
- **Frase:** "Toda venda começa no território."
- **Símbolo:** curvas de nível, tiradas das curvas do símbolo da logo. Camadas do terreno = lajes do prédio.
- **Interação-assinatura:** no hero, o terreno (curvas de nível) vira lote, depois planta, depois prédio em lajes que acende andar por andar, conforme a rolagem.
- **Estilo da arte:** fotografia de maquete arquitetônica. Maquete branca fosca, terreno em camadas cortadas a laser, luz baixa de estúdio, um único ponto de luz laranja, fundo quase preto.

Paleta: fundo `#141210` · laranja `#F97316` · papel `#ECE6DA` · grafite `#2A2622`.

Ordem: gere a peça 1 primeiro. Se ficar boa, anexe ela nas seguintes como referência de estilo (o texto já basta se o Gemini recusar o anexo). Salve em `~/Downloads` com o nome do arquivo indicado.

---

## 1. `territorio.jpg` · 16:9 · seção "Sobre" e imagem de compartilhamento (OG)

```
Architectural scale model photography. A white matte topographic terrain model made of stacked laser-cut foam board layers, each layer a smooth organic contour line, forming a gentle hill. On one flank of the hill, a single rectangular building plot is marked by a thin glowing orange line (#F97316), and a small white minimalist residential tower model, made of thin stacked floor slabs, stands on that plot. Low-key studio lighting, one warm orange light source from the left grazing the contour layers so every step casts a soft shadow, the rest falls into deep near-black (#141210). Background is a perfectly flat seamless near-black #141210, no gradient, no floor line. Shot from a high three-quarter angle, macro lens, shallow depth of field, crisp edges on the layers, premium architecture studio feeling. Leave the left third of the frame mostly empty and dark for text. No border, no frame, no text, no letters, no logos, no people.
```

## 2. `maos-maquete.jpg` · 4:3 · pilar "Caminhar junto com você"

```
Architectural scale model photography. Two hands, seen from above and cropped at the wrists, gently placing a small white minimalist building block made of thin stacked floor slabs onto a white matte topographic terrain model made of stacked laser-cut foam board contour layers. One hand holds a thin orange pencil (#F97316). Natural skin, short clean nails, no jewelry, no watch. Low-key studio lighting, one warm orange light source from the left grazing the contour layers, deep shadows. Background is a perfectly flat seamless near-black #141210. Macro lens, shallow depth of field, calm and precise mood, premium architecture studio feeling. No faces, no border, no frame, no text, no letters, no logos.
```

## 3. `janela-acesa.jpg` · 4:5 · pilar "O sentir como acelerador de vendas"

```
Architectural scale model photography at night. Close-up of a white matte minimalist residential tower model made of thin stacked floor slabs with glass-like transparent facades. Every floor is dark except one apartment in the middle floor, lit from inside with a warm orange glow (#F97316), revealing a tiny furnished living room with a sofa and a floor lamp in miniature. The warm light spills softly onto the slab below and above. Low-key lighting, the rest of the model falls into deep near-black. Background is a perfectly flat seamless near-black #141210. Macro lens, shallow depth of field, intimate and emotional mood, premium architecture studio feeling. No people, no border, no frame, no text, no letters, no logos.
```

## 4. `tapume.jpg` · 21:9 · fundo da seção "Clientes" (tapume de obra)

```
Straight-on frontal photograph of a Brazilian construction site hoarding wall made of large plywood panels painted matte dark graphite (#2A2622), vertical seams between panels every meter, small metal screws at the seams, subtle paint roller texture, a few light scuffs and dust at the bottom edge, slightly uneven paint. Even soft overcast lighting, no strong shadows. The wall fills the entire frame edge to edge, no sky, no ground, no perspective. Calm, clean, urban. No posters, no graffiti, no border, no frame, no text, no letters, no logos, no people.
```

## 5. `plantao.jpg` · 3:2 · seção "Contato" (plantão de vendas)

```
Architectural scale model photography. A small white matte model of a contemporary Brazilian real estate sales pavilion (plantão de vendas): a low single-story box with a large glass front, a thin flat roof slab, a small garden with miniature tropical plants, at dusk. The inside is lit with a warm orange glow (#F97316) that spills onto a tiny paved entrance. The pavilion sits on a white matte topographic base made of stacked laser-cut contour layers. Low-key lighting, deep shadows. Background is a perfectly flat seamless near-black #141210. High three-quarter angle, macro lens, shallow depth of field, inviting mood, premium architecture studio feeling. Leave the right half of the frame mostly empty and dark. No people, no border, no frame, no text, no letters, no logos.
```

---

## Depois de gerar
Tratar e guardar (fundo igualado ao do site):
```bash
bash ~/.claude/skills/direcao-de-arte/scripts/tratar.sh ~/Downloads/<arquivo> img/<arquivo> --fundo '#141210'
```
Original em `arte/<nome>-orig.jpg`, tratada em `img/`. O tapume não leva `--fundo`.
