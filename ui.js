/* ============================================================
   Movimento da página: revelação ao rolar e barra de compra.
   Sem JS, nada disso roda — e a página aparece inteira.
   ============================================================ */
(function () {
  'use strict';

  var raiz = document.documentElement;
  raiz.classList.add('js');

  var movimentoReduzido = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------------------------------------------------- revelação */
  var alvos = document.querySelectorAll('.sec-head, .card, .step, .fails li, .folio, section > .hint');
  Array.prototype.forEach.call(alvos, function (el) { el.classList.add('reveal'); });

  if (movimentoReduzido || !('IntersectionObserver' in window)) {
    Array.prototype.forEach.call(alvos, function (el) { el.classList.add('in'); });
  } else {
    var observador = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (entrada) {
        if (entrada.isIntersecting) {
          entrada.target.classList.add('in');
          observador.unobserve(entrada.target);
        }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
    Array.prototype.forEach.call(alvos, function (el) { observador.observe(el); });
  }

  /* ---------------------------------------------------------- barra de compra */
  var barra = document.getElementById('barra-compra');
  var ctaTopo = document.getElementById('cta-top');
  var ctaBarra = document.getElementById('cta-barra');
  var pedido = document.getElementById('pedido');
  var hero = document.querySelector('.hero');

  if (!barra || !ctaTopo || !ctaBarra) return;

  ctaBarra.href = ctaTopo.href;
  ctaBarra.target = ctaTopo.target;
  ctaBarra.rel = ctaTopo.rel;

  var pedidoNaTela = false;
  var heroPassou = false;

  function atualizar() {
    var mostrar = heroPassou && !pedidoNaTela;
    if (mostrar) {
      barra.classList.add('on');
      barra.setAttribute('aria-hidden', 'false');
    } else {
      barra.classList.remove('on');
      barra.setAttribute('aria-hidden', 'true');
    }
  }

  function medirHero() {
    var alturaHero = hero ? hero.getBoundingClientRect().height : 600;
    heroPassou = window.scrollY > Math.max(320, alturaHero * 0.7);
    atualizar();
  }

  if ('IntersectionObserver' in window && pedido) {
    var obsPedido = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) { pedidoNaTela = e.isIntersecting; });
      atualizar();
    }, { threshold: 0.02, rootMargin: '0px 0px -20% 0px' });
    obsPedido.observe(pedido);
  }

  var agendado = false;
  window.addEventListener('scroll', function () {
    if (agendado) return;
    agendado = true;
    window.requestAnimationFrame(function () {
      agendado = false;
      medirHero();
    });
  }, { passive: true });

  window.addEventListener('resize', medirHero);
  medirHero();
})();
