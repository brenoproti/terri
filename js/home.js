/* Térri: home. Depende de js/comum.js. */

const ANDARES = 14;
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const trecho = (p, de, ate) => clamp01((p - de) / (ate - de));
const saida = (x) => 1 - (1 - x) ** 3;     // traço que assenta, como caneta
const suave = (x) => x * x * (3 - 2 * x);  // câmera e subida do prédio

function montarPredio() {
  const predio = document.getElementById('predio');
  // ordem em que as janelas acendem: embaralhada, mas sempre a mesma
  const ordem = [5, 2, 9, 0, 12, 7, 3, 11, 1, 8, 13, 4, 10, 6];
  predio.innerHTML = '<i class="predio__sombra"></i>' + Array.from({ length: ANDARES }, (_, i) =>
    `<i class="laje${i === ANDARES - 1 ? ' laje--topo' : ''}" style="--i:${i};--o:${ordem[i]}"></i>`
  ).join('');
}

function iniciarCena() {
  const cena = document.getElementById('cena');
  const palco = cena.querySelector('.cena__palco');
  const etapas = cena.querySelectorAll('.etapa');
  const marcas = cena.querySelectorAll('.regua li');
  const cortes = [0, 0.16, 0.38, 0.66, 1];

  if (semMovimento) {
    cena.classList.add('cena--estatica');
    Object.entries({ '--b': 1, '--c': 1, '--t': 1, '--d': 1, '--e': 1 }).forEach(([k, v]) => palco.style.setProperty(k, v));
    return;
  }

  let atual = 0;
  let alvo = 0;   // onde a rolagem está
  let feito = 0;  // onde a cena está; sem o Lenis, persegue o alvo para a rolagem aos pulos do mouse virar movimento contínuo
  let rodando = false;
  let antes = 0;

  function lerAlvo() {
    const caixa = cena.getBoundingClientRect();
    alvo = clamp01(-caixa.top / (caixa.height - innerHeight));
    if (!rodando) { rodando = true; requestAnimationFrame(quadro); }
  }

  function aplicar(p) {
    palco.style.setProperty('--b', saida(trecho(p, 0.16, 0.36)).toFixed(4));
    palco.style.setProperty('--c', saida(trecho(p, 0.38, 0.54)).toFixed(4));
    palco.style.setProperty('--t', suave(trecho(p, 0.44, 0.66)).toFixed(4));
    palco.style.setProperty('--d', suave(trecho(p, 0.62, 0.84)).toFixed(4));
    palco.style.setProperty('--e', trecho(p, 0.82, 0.96).toFixed(4));
    marcas.forEach((m, i) => m.style.setProperty('--p', trecho(p, cortes[i], cortes[i + 1]).toFixed(3)));

    const etapa = p < cortes[1] ? 0 : p < cortes[2] ? 1 : p < cortes[3] ? 2 : 3;
    if (etapa !== atual) {
      etapas[atual].classList.remove('ativa');
      marcas[atual].classList.remove('ativa');
      etapas[etapa].classList.add('ativa');
      marcas[etapa].classList.add('ativa');
      atual = etapa;
    }
  }

  function quadro(agora) {
    if (lenis) {
      feito = alvo; // o Lenis já suaviza a rolagem; suavizar de novo deixaria a cena atrasada
    } else {
      // amortecimento pelo tempo, não por quadro: igual em tela de 60 e de 120 Hz
      const dt = antes ? Math.min(agora - antes, 64) : 16.7;
      antes = agora;
      feito += (alvo - feito) * (1 - Math.pow(0.88, dt / 16.7));
      if (Math.abs(alvo - feito) < 0.0005) feito = alvo;
    }
    aplicar(feito);
    if (feito !== alvo) requestAnimationFrame(quadro);
    else { rodando = false; antes = 0; }
  }

  addEventListener('scroll', lerAlvo, { passive: true });
  addEventListener('resize', lerAlvo);
  lerAlvo();
  feito = alvo; // ao abrir a página no meio da cena, não anima do zero
  aplicar(feito);

  // a maquete acompanha o mouse de leve, como se estivesse na mesa; só com mouse de verdade
  if (temGsap && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    let pedido = false;
    let ultimo;
    palco.addEventListener('pointermove', (e) => {
      ultimo = e;
      if (pedido) return;
      pedido = true;
      requestAnimationFrame(() => {
        pedido = false;
        gsap.to(palco, {
          '--mx': (ultimo.clientX / innerWidth - 0.5) * 2,
          '--my': (ultimo.clientY / innerHeight - 0.5) * 2,
          duration: 1.1, ease: 'power3.out', overwrite: 'auto',
        });
      });
    });
    const soltar = () => gsap.to(palco, { '--mx': 0, '--my': 0, duration: 1.2, ease: 'power3.out', overwrite: 'auto' });
    palco.addEventListener('pointerleave', soltar);
    addEventListener('blur', soltar);
  }
}

/* Abertura: topo desce, título sobe palavra por palavra, depois texto, botões e régua. */
function abrirHero() {
  if (!temGsap) return;
  const linha = gsap.timeline({ defaults: { ease: 'expo.out' } });
  linha.from('.topo', { y: -24, opacity: 0, duration: 0.9 }, 0.1)
    // o texto principal só desliza, sem sumir: fica legível desde o primeiro quadro (e conta como pintado logo)
    .from('.etapa.ativa .etapa__texto', { y: 18, duration: 1 }, 0.75)
    .from('.etapa.ativa .botao', { y: 14, opacity: 0, duration: 0.9, stagger: 0.08 }, 0.9)
    .from('.regua li', { opacity: 0, duration: 0.8, stagger: 0.06 }, 1.1);
}

/* Placas de obra: brotam do chão conforme a rolagem, pernas primeiro. */
function erguerPlacas() {
  if (!temGsap) return;
  document.querySelectorAll('.placa').forEach((placa) => {
    gsap.fromTo(placa, { '--sobe': 240 }, {
      '--sobe': 0, ease: 'power2.out',
      scrollTrigger: { trigger: placa, start: 'top 105%', end: 'top 50%', scrub: 0.6 },
    });
  });
}

// Desligado por enquanto para ver a animação da ficha enviada; o link do cartão continua levando ao WhatsApp.
const ABRIR_WHATSAPP = false;

function iniciarFicha() {
  const form = document.getElementById('ficha');
  const { nome, whats } = form.elements;
  const enviada = document.getElementById('fichaEnviada');
  const hoje = new Date();
  document.getElementById('fichaData').textContent =
    hoje.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
  // número da ficha: o dia do ano, como num bloco de plantão que vira a folha todo dia
  const diaDoAno = Math.floor((hoje - new Date(hoje.getFullYear(), 0, 0)) / 864e5);
  document.getElementById('fichaNumero').textContent = String(diaDoAno).padStart(4, '0');

  const regras = {
    nome: (v) => (v.trim() ? '' : 'Informe o seu nome.'),
    whats: (v) => (v.replace(/\D/g, '').length >= 10 ? '' : 'Informe o WhatsApp com DDD, por exemplo (31) 99999-0000.'),
  };
  const conferir = (campo) => {
    const msg = regras[campo.name](campo.value);
    campo.setAttribute('aria-invalid', msg ? 'true' : 'false');
    document.getElementById(campo.getAttribute('aria-describedby')).textContent = msg;
    return !msg;
  };
  // valida ao sair do campo; depois do primeiro erro, corrige enquanto digita
  [nome, whats].forEach((campo) => {
    campo.addEventListener('blur', () => { if (campo.value) conferir(campo); });
    campo.addEventListener('input', () => { if (campo.getAttribute('aria-invalid') === 'true') conferir(campo); });
  });
  // máscara: (31) 99999-0000
  whats.addEventListener('input', () => {
    const d = whats.value.replace(/\D/g, '').slice(0, 11);
    const resto = d.slice(2);
    const corte = resto.length > 8 ? 5 : 4; // celular tem 9 dígitos depois do DDD, fixo tem 8
    whats.value = d.length <= 2 ? (d ? `(${d}` : '')
      : `(${d.slice(0, 2)}) ${resto.slice(0, corte)}${resto.length > corte ? '-' + resto.slice(corte) : ''}`;
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const ok = [nome, whats].map(conferir);
    if (!ok[0]) return nome.focus();
    if (!ok[1]) return whats.focus();

    const d = new FormData(form);
    const linhas = [
      `Olá, Térri! Sou ${d.get('nome').trim()}${d.get('empresa') ? `, da ${d.get('empresa').trim()}` : ''}.`,
      d.get('cidade') ? `Empreendimento em ${d.get('cidade').trim()}.` : '',
      d.getAll('interesse').length ? `Interesse: ${d.getAll('interesse').join(', ')}.` : '',
      (d.get('msg') || '').trim(),
      `Meu WhatsApp: ${d.get('whats').trim()}`,
    ].filter(Boolean);
    const url = `https://wa.me/5531992520403?text=${encodeURIComponent(linhas.join('\n'))}`;
    document.getElementById('fichaLink').href = url; // se o navegador bloquear a janela, o link abre
    if (ABRIR_WHATSAPP) open(url, '_blank', 'noopener');
    enviada.hidden = false;
    enviada.focus();
  });

  document.getElementById('fichaNova').addEventListener('click', () => {
    form.reset();
    [nome, whats].forEach((c) => c.removeAttribute('aria-invalid'));
    enviada.hidden = true;
    nome.focus();
  });
}

gerarCurvas(document.getElementById('curvas'), [
  { x: 600, y: 470, de: 34, ate: 470, passo: 30, fase: 0.4 },
  { x: 150, y: 880, de: 22, ate: 150, passo: 26, fase: 2.1 },
  { x: 110, y: 110, de: 20, ate: 130, passo: 26, fase: 4.0 },
]);
montarPredio();
iniciarCena();
iniciarWhats([document.getElementById('cena'), document.getElementById('contato')]);
document.querySelectorAll('.tapume__marcas li').forEach((li, i) => li.style.setProperty('--i', i));
revelarTitulos('h1.etapa__titulo, .titulo, .tapume__titulo, .rodape__mote');
revelarArtes('.arte');
abrirHero();
erguerPlacas();
iniciarSurgimento(
  '.estudio__intro > p:not(.rotulo), .ficha > div, .cabeca__folha, .prancha, .memorial__sub, .artigo__corpo, .artigo__margem, '
  + '.tapume__marcas, .contato__chamada, .ficha-visita, .rodape__carimbo'
  + (temGsap ? '' : ', .placa') // com GSAP, as placas brotam do chão em vez de só aparecer
);
iniciarFicha();

/* O menu marca a seção que está na tela. */
(function marcarSecao() {
  const links = new Map([...document.querySelectorAll('.topo__nav a[href^="#"]')].map((a) => [a.hash.slice(1), a]));
  const obs = new IntersectionObserver((itens) => {
    itens.forEach((it) => {
      const link = links.get(it.target.id);
      if (!link || !it.isIntersecting) return;
      links.forEach((a) => a.removeAttribute('aria-current'));
      link.setAttribute('aria-current', 'location');
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  links.forEach((_, id) => { const el = document.getElementById(id); if (el) obs.observe(el); });
})();
