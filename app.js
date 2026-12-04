/* ============================================================
   Planilha Personalizada — comportamento da página
   Tudo roda no navegador: sem backend e sem nenhuma requisição
   para fora (a única saída é o link de checkout e o direct).
   ============================================================ */
(function () {
  'use strict';

  // ------------------------------------------------------------------
  // Troque apenas estas constantes.
  // Enquanto CHECKOUT estiver vazia, a página mostra o aviso de prévia.
  // ------------------------------------------------------------------
  const CHECKOUT = "https://link.infinitepay.io/enzzo-othavio/VC05LTktUg-d7iy6JWmQe-9,90";
  const WHATSAPP = ""; // ex.: "5511999999999" — com DDI e DDD, só números

  const CHAVE_RASCUNHO = 'planilha-personalizada:rascunho:v1';

  const $ = (id) => document.getElementById(id);

  const form = $('form');
  if (!form) return; // página sem formulário: nada a fazer

  const out = $('out');
  const outText = $('out-text');
  const erro = $('form-erro');
  const copyHint = $('copy-hint');
  const copyBtn = $('btn-copy');
  const saude = $('saude');
  const saudeAviso = $('saude-aviso');
  const waLink = $('btn-wa');
  const consent = $('consent');
  const consentErro = $('consent-erro');

  // ---------------------------------------------------------------- leitura

  const val = (id) => {
    const el = $(id);
    return el ? String(el.value || '').trim() : '';
  };

  const marcados = (id) => {
    const box = $(id);
    if (!box) return [];
    return Array.from(box.querySelectorAll('input:checked')).map((i) => i.value);
  };

  const reduzirMovimento = () =>
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------------------------------------------------------------- @ do Instagram

  /**
   * Aceita "@nome", "nome", "instagram.com/nome", "https://www.instagram.com/nome/".
   * Devolve sempre "@nome" (ou '' quando não sobra nada).
   */
  function normalizarInsta(bruto) {
    let s = String(bruto || '').trim();
    if (!s) return '';
    s = s.replace(/\s+/g, '');                       // "@ nome" / "@nome extra"
    s = s.replace(/^https?:\/\//i, '');
    s = s.replace(/^www\./i, '');
    s = s.replace(/^(?:m\.)?instagram\.com\//i, '');
    s = s.replace(/^ig\.me\/m\//i, '');
    s = s.replace(/^ig\.me\//i, '');
    s = s.split(/[?#]/)[0];                           // ?igsh=… e #fragmento
    s = s.split('/')[0];                              // caminho extra
    s = s.replace(/^@+/, '');                         // @/@@nome
    return s ? '@' + s : '';
  }

  const instaValido = (h) => /^@[a-z0-9._]{1,30}$/i.test(h);

  // ---------------------------------------------------------------- pedido

  /* Ordem fixa dos campos. `grupo` = bloco de chips; `vazio` = texto quando a
     pessoa não respondeu. A saúde entra no pedido, mas nunca é gravada. */
  const CAMPOS = [
    { id: 'nome',   rotulo: 'NOME' },
    { id: 'insta',  rotulo: 'INSTAGRAM' },
    { id: 'codigo', rotulo: 'PAGAMENTO' },
    { id: 'idade',  rotulo: 'IDADE' },
    { id: 'peso',   rotulo: 'PESO' },
    { id: 'altura', rotulo: 'ALTURA' },
    { id: 'sexo',   rotulo: 'SEXO' },
    { id: 'tempo',  rotulo: 'CORRE HÁ' },
    { id: 'nivel',  rotulo: 'COMO ESTÁ HOJE' },
    { id: 'km',     rotulo: 'KM POR SEMANA' },
    { id: 'dias',   rotulo: 'DIAS QUE TEM', grupo: 'dias' },
    { id: 'min',    rotulo: 'TEMPO POR TREINO' },
    { id: 'meta',   rotulo: 'META' },
    { id: 'prazo',  rotulo: 'PRAZO' },
    { id: 'dor',    rotulo: 'DOR OU LESÃO' },
    { id: 'tentou', rotulo: 'JÁ TENTOU', grupo: 'tentou', vazio: 'nada' },
    { id: 'saude',  rotulo: 'SAÚDE', grupo: 'saude', vazio: 'nada a declarar' },
  ];

  const NUNCA_GRAVAR = ['saude']; // dado de saúde não vai para o localStorage

  function agoraLocal() {
    const d = new Date();
    const p = (n) => String(n).padStart(2, '0');
    return p(d.getDate()) + '/' + p(d.getMonth() + 1) + '/' + d.getFullYear() +
      ' às ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }

  function valorDe(campo) {
    if (campo.grupo) return marcados(campo.grupo).join(', ');
    if (campo.id === 'insta') return normalizarInsta(val('insta'));
    return val(campo.id);
  }

  function montar() {
    const linhas = [
      'PEDIDO DE PLANILHA PERSONALIZADA — R$ 9,90',
      'Emitido em ' + agoraLocal(),
      '',
    ];
    CAMPOS.forEach((c) => {
      linhas.push(c.rotulo + ': ' + (valorDe(c) || c.vazio || 'não disse'));
    });
    const obs = val('obs').replace(/\s+/g, ' ').trim();
    linhas.push('', 'OBSERVAÇÕES:', obs || '', '');
    linhas.push('Consentimento para uso dos dados de saúde: aceito em ' + agoraLocal());
    return linhas.join('\n');
  }

  // ---------------------------------------------------------------- rascunho

  function avisoRascunho() {
    let el = $('rascunho-aviso');
    if (el) return el;
    el = document.createElement('p');
    el.id = 'rascunho-aviso';
    el.className = 'hint';
    el.hidden = true;
    el.style.marginTop = '0.6rem';
    const alvo = form.querySelector(':scope > .out-actions');
    form.insertBefore(el, alvo || null);
    return el;
  }

  function salvarRascunho() {
    try {
      const campos = {};
      CAMPOS.forEach((c) => {
        if (NUNCA_GRAVAR.indexOf(c.id) !== -1) return; // saúde fica de fora
        campos[c.id] = c.grupo ? marcados(c.grupo) : val(c.id);
      });
      window.localStorage.setItem(CHAVE_RASCUNHO, JSON.stringify({ v: 1, campos: campos }));
    } catch (e) {
      /* modo privado, storage cheio ou bloqueado: segue sem rascunho */
    }
  }

  function limparRascunho() {
    try { window.localStorage.removeItem(CHAVE_RASCUNHO); } catch (e) { /* idem */ }
  }

  function restaurarRascunho() {
    let dados;
    try {
      const cru = window.localStorage.getItem(CHAVE_RASCUNHO);
      if (!cru) return false;
      dados = JSON.parse(cru);
    } catch (e) {
      return false;
    }
    const campos = dados && dados.campos;
    if (!campos || typeof campos !== 'object') return false;

    let achou = false;
    CAMPOS.forEach((c) => {
      if (NUNCA_GRAVAR.indexOf(c.id) !== -1) return; // saúde nunca é restaurada
      const v = campos[c.id];
      if (c.grupo) {
        const lista = Array.isArray(v) ? v : [];
        if (!lista.length) return;
        document.querySelectorAll('#' + c.grupo + ' input').forEach((i) => {
          if (lista.indexOf(i.value) !== -1) { i.checked = true; achou = true; }
        });
      } else if (typeof v === 'string' && v) {
        const el = $(c.id);
        if (el) { el.value = v; achou = true; }
      }
    });
    return achou;
  }

  let timerSalvar = 0;
  function agendarSalvar() {
    window.clearTimeout(timerSalvar);
    timerSalvar = window.setTimeout(salvarRascunho, 300);
  }

  form.addEventListener('input', agendarSalvar);
  form.addEventListener('change', agendarSalvar);

  if (restaurarRascunho()) {
    const aviso = avisoRascunho();
    aviso.textContent = 'Guardei as respostas que você já marcou. Continue daqui.';
    aviso.hidden = false;
  }

  // ---------------------------------------------------------------- resultado

  if (out) {
    out.setAttribute('aria-live', 'polite');
    out.setAttribute('role', 'status');
    out.setAttribute('aria-atomic', 'false');
  }

  function esconderResultado() {
    if (out) out.classList.remove('on');
    if (erro) erro.hidden = true;
    if (copyHint) copyHint.hidden = true;
  }

  function mostrarAviso(msg) {
    if (!copyHint) return;
    copyHint.hidden = false;          // visível antes da mutação: o leitor anuncia
    copyHint.textContent = msg;
  }

  // ---------------------------------------------------------------- erro de campos

  function mostrarErro(msg, campo) {
    if (!erro) return;
    erro.hidden = false;          // visível antes da mutação: o leitor anuncia
    erro.textContent = msg;
    if (campo) {
      campo.setAttribute('aria-invalid', 'true');
      campo.focus();
    }
  }

  if (erro) {
    erro.setAttribute('aria-live', 'polite');
    ['nome', 'insta'].forEach((id) => {
      const el = $(id);
      if (el) el.setAttribute('aria-describedby', 'form-erro');
    });
  }

  // ---------------------------------------------------------------- ação principal

  function normalizarCampoInsta() {
    const el = $('insta');
    if (!el) return '';
    const normal = normalizarInsta(el.value);
    if (normal !== el.value) el.value = normal;
    return normal;
  }

  const instaEl = $('insta');
  if (instaEl) {
    instaEl.addEventListener('blur', () => {
      const n = normalizarCampoInsta();
      if (n && instaValido(n)) instaEl.removeAttribute('aria-invalid');
    });
  }

  function gerarPedido() {
    if (!val('nome')) {
      esconderResultado();
      mostrarErro('Falta o seu nome, para eu saber de quem é a planilha.', $('nome'));
      return false;
    }
    const insta = normalizarCampoInsta();
    if (!insta) {
      esconderResultado();
      mostrarErro('Falta o seu @ do Instagram, é por ele que eu te acho no direct.', $('insta'));
      return false;
    }
    if (!instaValido(insta)) {
      esconderResultado();
      mostrarErro('Esse @ parece incompleto: use letras, números, ponto ou underscore — por exemplo @enzzo.othavio.', $('insta'));
      return false;
    }
    if (erro) erro.hidden = true;
    if ($('insta')) $('insta').removeAttribute('aria-invalid');

    if (!consent || !consent.checked) {
      esconderResultado();
      if (consentErro) consentErro.hidden = false;
      if (consent) consent.focus();
      return false;
    }
    if (consentErro) consentErro.hidden = true;

    if (val('codigo').length < 6) {
      esconderResultado();
      mostrarErro('Falta o código da transação do InfinitePay — ele está no comprovante do pagamento.', $('codigo'));
      return false;
    }

    const texto = montar();
    if (outText) outText.textContent = texto;
    if (out) out.classList.add('on');
    if (copyHint) { copyHint.hidden = true; copyHint.textContent = 'Pedido copiado. Cole no direct e eu recebo tudo de uma vez.'; }

    window.clearTimeout(timerSalvar);
    salvarRascunho();
    atualizarWhats(texto);

    if (outText && typeof outText.focus === 'function') {
      try { outText.focus({ preventScroll: true }); } catch (e) { outText.focus(); }
    }
    if (out) {
      out.scrollIntoView({
        behavior: reduzirMovimento() ? 'auto' : 'smooth',
        block: 'nearest',
      });
    }
    return true;
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    gerarPedido();
  });

  form.addEventListener('reset', () => {
    window.clearTimeout(timerSalvar);
    limparRascunho();
    esconderResultado();
    if (saudeAviso) saudeAviso.hidden = true;
    if (consentErro) consentErro.hidden = true;
    const aviso = $('rascunho-aviso');
    if (aviso) aviso.hidden = true;
    ['nome', 'insta'].forEach((id) => {
      const el = $(id);
      if (el) el.removeAttribute('aria-invalid');
    });
  });

  if (saude && saudeAviso) {
    saude.addEventListener('change', () => {
      saudeAviso.hidden = marcados('saude').length === 0;
    });
  }

  // ---------------------------------------------------------------- copiar

  async function copiarTexto(texto) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(texto);
        return true;
      } catch (e) { /* cai para a seleção */ }
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = texto;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-1000px';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      ta.setSelectionRange(0, texto.length);
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      if (ok) return true;
    } catch (e) { /* segue para a seleção manual */ }
    return false;
  }

  function selecionarPedido() {
    if (!outText) return;
    const r = document.createRange();
    r.selectNodeContents(outText);
    const s = window.getSelection();
    if (!s) return;
    s.removeAllRanges();
    s.addRange(r);
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      // Regera: o que é copiado é sempre o que está na tela agora.
      const texto = montar();
      if (outText) outText.textContent = texto;
      if (out) out.classList.add('on');

      if (await copiarTexto(texto)) {
        mostrarAviso('Pedido copiado. Cole no direct e eu recebo tudo de uma vez.');
      } else {
        selecionarPedido();
        mostrarAviso('Não consegui copiar sozinho. O texto ficou selecionado: aperte Ctrl+C (ou segure e copie no celular).');
      }
    });
  }

  // ---------------------------------------------------------------- WhatsApp

  function atualizarWhats(texto) {
    if (!waLink || !WHATSAPP) return;
    const corpo = texto || montar();
    waLink.href = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(corpo);
  }

  if (waLink) {
    if (WHATSAPP) {
      waLink.hidden = false;
      waLink.style.display = ''; // devolve o inline-flex do .btn-ghost
      atualizarWhats();
      // O link carrega o pedido do momento do clique, não o de quando foi montado.
      ['pointerdown', 'touchstart', 'focus', 'click'].forEach((ev) => {
        waLink.addEventListener(ev, () => atualizarWhats(), { passive: true });
      });
      form.addEventListener('input', () => atualizarWhats());
      form.addEventListener('change', () => atualizarWhats());
    } else {
      // `.btn-ghost { display: inline-flex }` vence o atributo `hidden` da folha
      // do navegador: sem WHATSAPP o botão apareceria vazio do lado do direct.
      waLink.hidden = true;
      waLink.style.display = 'none';
      waLink.removeAttribute('href');
    }
  }

  // ---------------------------------------------------------------- volta do pagamento

  function destacar(el) {
    if (!el) return;
    el.style.transition = 'box-shadow 0.35s ease, border-color 0.35s ease';
    el.style.borderColor = 'var(--amarelo)';
    el.style.boxShadow = '0 0 0 3px rgba(255, 210, 74, 0.55)';
    window.setTimeout(() => {
      el.style.borderColor = '';
      el.style.boxShadow = '';
    }, 2800);
  }

  function irParaPedido() {
    if (!/^#pedido$/i.test(window.location.hash || '')) return;
    const secao = $('pedido');
    if (secao) {
      secao.scrollIntoView({ behavior: reduzirMovimento() ? 'auto' : 'smooth', block: 'start' });
    }
    destacar(form);
  }

  window.addEventListener('hashchange', irParaPedido);
  if (/^#pedido$/i.test(window.location.hash || '')) {
    // O navegador já saltou no carregamento; aqui é só o destaque.
    window.setTimeout(irParaPedido, 60);
  }

  // ---------------------------------------------------------------- topo

  const badge = $('preview-badge');
  const ctaTop = $('cta-top');
  if (ctaTop) {
    if (CHECKOUT) {
      ctaTop.href = CHECKOUT;
      ctaTop.textContent = 'Pagar R$ 9,90 e montar meu treino';
    } else if (badge) {
      badge.hidden = false;
      badge.classList.add('on');
    }
  }
})();
