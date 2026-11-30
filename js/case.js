/* Térri: páginas de case. Depende de js/comum.js. */

// cronograma: cada etapa abre o detalhe no lugar
document.querySelectorAll('.case-method__plus').forEach((btn) => {
  btn.addEventListener('click', () => {
    const item = btn.closest('.case-method__item');
    const aberto = item.classList.toggle('is-open');
    btn.setAttribute('aria-expanded', aberto ? 'true' : 'false');
  });
});
// a régua do cronograma enche em sequência
document.querySelectorAll('.case-method__grid').forEach((g) => {
  [...g.children].forEach((item, n) => item.style.setProperty('--n', n));
});

if (temGsap) {
  gsap.timeline({ defaults: { ease: 'expo.out' } })
    .from('.topo', { y: -24, opacity: 0, duration: 0.9 }, 0.1)
    .from('.case-back, .case-hero__meta', { y: 14, opacity: 0, duration: 0.9, stagger: 0.08 }, 0.3)
    .from('.case-hero__desc', { y: 18, opacity: 0, duration: 1 }, 0.8);
}

iniciarWhats([document.querySelector('.case-hero'), document.querySelector('.case-cta')]);
revelarTitulos('.case-hero__title, .case-story__title, .case-gallery__title, .case-cta__title, .case-more__title, .case-intro__kicker, .case-band__text, .rodape__mote');
revelarArtes('.case-media:not(.case-more__media)');
iniciarSurgimento(
  '.case-method__panel, .case-intro__text, .case-story__card, .case-metrics__item, .case-spec__card, .case-gallery__caption, '
  + '.case-summary, .case-swatch, .case-more__card, .rodape__carimbo'
  + (temGsap ? '' : ', .case-media')
);
// sem animação, a régua do cronograma já aparece cheia
if (semMovimento) document.querySelectorAll('.case-method__panel').forEach((p) => p.classList.add('ja'));
