/* Térri: base de todas as páginas. Topo, menu, rolagem suave, entradas, curvas de nível e WhatsApp.
   GSAP, ScrollTrigger e Lenis ficam em js/vendor/; sem eles (ou com movimento reduzido) a página fica completa e parada. */

const semMovimento = matchMedia('(prefers-reduced-motion: reduce)').matches;
const temGsap = !semMovimento && !!(window.gsap && window.ScrollTrigger);
let lenis = null;

/* Curvas de nível: anéis orgânicos em volta de morros. É o símbolo do site, da logo ao rodapé. */
function gerarCurvas(g, morros) {
  let i = 0;
  let html = '';
  for (const m of morros) {
    let n = 0;
    for (let r = m.de; r <= m.ate; r += m.passo, n++) {
      const pts = [];
      for (let k = 0; k <= 120; k++) {
        const a = (k / 120) * Math.PI * 2;
        const deriva = r * 0.0025; // anéis externos giram um pouco: parece relevo, não alvo
        const f = 1
          + 0.11 * Math.sin(2 * a + m.fase + deriva)
          + 0.05 * Math.sin(3 * a + m.fase * 1.7)
          + 0.025 * Math.sin(5 * a - m.fase + deriva * 2);
        pts.push(`${(m.x + Math.cos(a) * r * f * 1.08).toFixed(1)} ${(m.y + Math.sin(a) * r * f * 0.9).toFixed(1)}`);
      }
      const mestra = n % 5 === 4 ? ' class="mestra"' : ''; // a cada 5, a curva mestra, como nos mapas
      html += `<path${mestra} pathLength="1" style="--i:${i++}" d="M${pts.join(' L')}Z"/>`;
    }
  }
  g.innerHTML = html;
}

function iniciarRolagem() {
  if (!temGsap) return;
  gsap.registerPlugin(ScrollTrigger);
  if (!window.Lenis) return;
  lenis = new Lenis({ lerp: 0.1 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);

  // âncoras da mesma página rolam pelo Lenis, descontando o topo fixo, e levam o foco junto
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href*="#"]');
    if (!a) return;
    const url = new URL(a.href);
    if (url.pathname !== location.pathname) return;
    e.preventDefault();
    if (!url.hash || url.hash === '#') { lenis.scrollTo(0); return; }
    const alvo = document.querySelector(url.hash);
    if (!alvo) return;
    lenis.scrollTo(alvo, { offset: -88 });
    alvo.setAttribute('tabindex', '-1');
    alvo.focus({ preventScroll: true });
    history.replaceState(null, '', url.hash);
  });
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  addEventListener('load', () => ScrollTrigger.refresh());
}

function iniciarTopo() {
  const topo = document.getElementById('topo');
  const menu = document.getElementById('menu');
  const nav = document.getElementById('nav');
  const fundo = document.querySelectorAll('main, footer, .whats');
  const marcar = () => topo.classList.toggle('topo--rolou', scrollY > 40);
  marcar();
  addEventListener('scroll', marcar, { passive: true });

  const aberto = () => topo.classList.contains('topo--aberto');
  const fechar = (devolverFoco) => {
    if (!aberto()) return;
    topo.classList.remove('topo--aberto');
    menu.setAttribute('aria-expanded', 'false');
    menu.setAttribute('aria-label', 'Abrir menu');
    fundo.forEach((el) => { el.inert = false; });
    document.body.style.overflow = '';
    lenis?.start();
    if (devolverFoco) menu.focus();
  };
  menu.addEventListener('click', () => {
    if (aberto()) return fechar(true);
    topo.classList.add('topo--aberto');
    menu.setAttribute('aria-expanded', 'true');
    menu.setAttribute('aria-label', 'Fechar menu');
    fundo.forEach((el) => { el.inert = true; }); // o Tab não escapa para o conteúdo coberto
    document.body.style.overflow = 'hidden';
    lenis?.stop();
    nav.querySelector('a').focus();
  });
  nav.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => fechar(false)));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') fechar(true); });
}

/* O botão flutuante some enquanto algum destes elementos ocupa a tela (o hero, que já convida; a ficha de contato). */
function iniciarWhats(escondeEm) {
  const whats = document.getElementById('whats');
  const visiveis = new Set();
  const obs = new IntersectionObserver((itens) => {
    itens.forEach((it) => (it.isIntersecting ? visiveis.add(it.target) : visiveis.delete(it.target)));
    whats.classList.toggle('visivel', visiveis.size === 0);
  }, { rootMargin: '0px 0px -40% 0px' });
  escondeEm.filter(Boolean).forEach((el) => obs.observe(el));
}

/* Títulos sobem palavra por palavra. O texto inteiro fica para o leitor de tela; as palavras soltas ficam escondidas dele. */
function revelarTitulos(seletor) {
  if (!temGsap) return;
  document.querySelectorAll(seletor).forEach((el) => {
    if (el.children.length) return; // nunca quebra links ou marcação dentro do título
    const texto = el.textContent.trim();
    el.innerHTML = `<span class="so-leitor">${texto}</span><span aria-hidden="true">${
      texto.split(/\s+/).map((p) => `<span class="palavra"><span>${p}</span></span>`).join(' ')
    }</span>`;
    gsap.from(el.querySelectorAll('.palavra > span'), {
      yPercent: 115, duration: 1.1, ease: 'expo.out', stagger: 0.055,
      scrollTrigger: { trigger: el, start: 'top 90%', once: true },
    });
  });
}

/* Molduras de arte: abrem como uma janela e a imagem desliza devagar dentro delas.
   data-acender: a cena começa no escuro e acende conforme chega ao meio da tela. */
function revelarArtes(seletor) {
  if (!temGsap) return;
  document.querySelectorAll(seletor).forEach((fig) => {
    const img = fig.querySelector('img');
    gsap.fromTo(fig, { clipPath: 'inset(14% 10% 14% 10% round 28px)' }, {
      clipPath: 'inset(0% 0% 0% 0% round 28px)', duration: 1.4, ease: 'expo.out',
      scrollTrigger: { trigger: fig, start: 'top 88%', once: true },
    });
    if (!img) return;
    gsap.set(img, { scale: 1.12 });
    gsap.fromTo(img, { yPercent: -5 }, {
      yPercent: 5, ease: 'none',
      scrollTrigger: { trigger: fig, start: 'top bottom', end: 'bottom top', scrub: true },
    });
    if (fig.hasAttribute('data-acender')) {
      gsap.fromTo(img, { filter: 'brightness(.28) saturate(.5)' }, {
        filter: 'brightness(1) saturate(1)', ease: 'none',
        scrollTrigger: { trigger: fig, start: 'top 85%', end: 'center 55%', scrub: true },
      });
    }
  });
}

/* Entradas simples (opacidade e deslocamento), em cascata de 80 ms para quem entra junto. */
function iniciarSurgimento(seletor) {
  if (semMovimento || !('IntersectionObserver' in window)) return;
  const obs = new IntersectionObserver((itens) => {
    itens.filter((it) => it.isIntersecting).forEach((it, n) => {
      const el = it.target;
      el.style.setProperty('--n', n);
      el.classList.add('visivel');
      // terminada a entrada, devolve ao elemento a transição dele (hover das pranchas, placas)
      const fim = (e) => {
        if (e.target !== el) return;
        el.classList.remove('surge');
        el.removeEventListener('transitionend', fim);
      };
      el.addEventListener('transitionend', fim);
      obs.unobserve(el);
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll(seletor).forEach((el) => { el.classList.add('surge'); obs.observe(el); });
}

/* Rodapé: o site termina onde começou, com o terreno se desenhando atrás do mote. */
function iniciarRodape() {
  const g = document.getElementById('curvasRodape');
  if (!g) return;
  gerarCurvas(g, [
    { x: 800, y: 300, de: 30, ate: 520, passo: 26, fase: 1.3 },
    { x: 120, y: 60, de: 20, ate: 160, passo: 26, fase: 3.2 },
  ]);
  const svg = g.closest('svg');
  const obs = new IntersectionObserver(([it]) => {
    if (!it.isIntersecting) return;
    svg.classList.add('desenhando');
    obs.disconnect();
  }, { rootMargin: '0px 0px -15% 0px' });
  obs.observe(svg);
}

/* Fundos em CSS baixam mesmo fora da tela; aqui só carregam quando a seção está a uns 800px de aparecer. */
function adiarFundos() {
  const els = document.querySelectorAll('.fundo-adiado');
  if (!('IntersectionObserver' in window)) { els.forEach((el) => el.classList.add('perto')); return; }
  const obs = new IntersectionObserver((itens) => itens.forEach((it) => {
    if (!it.isIntersecting) return;
    it.target.classList.add('perto');
    obs.unobserve(it.target);
  }), { rootMargin: '800px 0px' });
  els.forEach((el) => obs.observe(el));
}

iniciarRolagem();
iniciarTopo();
iniciarRodape();
adiarFundos();
