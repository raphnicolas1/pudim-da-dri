(() => {
  'use strict';
  const L = window.LOJA, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calmo = matchMedia('(prefers-reduced-motion: reduce)');
  const esc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const reais = n => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const semAcento = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\W+/g, '-');
  const zap = txt => `https://wa.me/${L.whatsapp}?text=${encodeURIComponent(txt)}`;
  const MAX = 99, CHAVE = 'pudim-da-dri:pedido';

  /* ---------- catálogo ---------- */
  const catalogo = new Map();
  L.produtos.forEach(p => catalogo.set(p.id, {
    ...p, titulo: p.grupo === 'pote' ? p.nome : `Mini pudim ${p.nome}`
  }));
  L.grande.sabores.forEach(s => catalogo.set('kg-' + semAcento(s), {
    id: 'kg-' + semAcento(s), grupo: 'kg', nome: s, titulo: `${L.grande.nome} ${s}`, preco: L.grande.preco, img: 'ilustracao.webp'
  }));
  const grupo = g => [...catalogo.values()].filter(p => p.grupo === g);
  const textoPreco = p => p.preco == null ? 'Consulte o valor' : reais(p.preco);
  const foto = (p, extra = '') => `<img src="assets/img/${p.img}" width="${p.w}" height="${p.h}" alt="${esc(p.titulo)}" ${extra}>`;
  const ctrl = p => `<div class="ctrl" data-ctrl="${p.id}"></div>`;

  $('#minis').innerHTML = grupo('mini').map((p, i) => `
    <article class="card rev" style="--cor:${p.cor};--d:${i * .08}s" data-prod="${p.id}">
      <div class="foto">${foto(p, 'loading="lazy"')}</div>
      <h3>${esc(p.nome)}</h3><p>${esc(p.desc)}</p>
      <span class="preco">${textoPreco(p)}</span>${ctrl(p)}
    </article>`).join('');
  $('#extra').innerHTML = grupo('extra').map(p => `
    <div data-prod="${p.id}"><h3>Tem de ${esc(p.nome.toLowerCase())} também</h3><p>${esc(p.desc)} ${textoPreco(p)}.</p></div>${ctrl(p)}`).join('');
  $('#extra').hidden = !grupo('extra').length;
  $('#potes').innerHTML = grupo('pote').map(p => `
    <article class="pote ${p.claro ? 'claro' : ''}" style="--cor:${p.cor}" data-prod="${p.id}">
      <div class="rev">${foto(p, 'loading="lazy"')}</div>
      <div><h2>${esc(p.nome)}</h2><p>${esc(p.desc)}</p><div class="preco">${textoPreco(p)}</div>${ctrl(p)}</div>
    </article>`).join('');
  $('#preco-grande').textContent = textoPreco(L.grande);
  $('#chips').innerHTML = grupo('kg').map((p, i) => `
    <label><input type="radio" name="kg" value="${p.id}" ${i ? '' : 'checked'}><span>${esc(p.nome)}</span></label>`).join('');

  /* ---------- pedido ---------- */
  let pedido = {};
  const guardar = () => { try { localStorage.setItem(CHAVE, JSON.stringify(pedido)); } catch { /* navegação privada */ } };
  try {
    const salvo = JSON.parse(localStorage.getItem(CHAVE)) || {};
    for (const [id, n] of Object.entries(salvo))
      if (catalogo.has(id) && !catalogo.get(id).esgotado && Number.isInteger(n) && n > 0) pedido[id] = Math.min(n, MAX);
  } catch { /* começa vazio */ }

  const passo = p => `<div class="qtd"><button type="button" data-menos="${p.id}" aria-label="Tirar um ${esc(p.titulo)}">−</button><b aria-label="Quantidade">${pedido[p.id]}</b><button type="button" data-mais="${p.id}" aria-label="Mais um ${esc(p.titulo)}">+</button></div>`;

  function desenhar() {
    $$('[data-ctrl]').forEach(el => {
      const p = catalogo.get(el.dataset.ctrl);
      el.innerHTML = p.esgotado ? '<button class="btn vazado" type="button" disabled>Esgotado</button>'
        : pedido[p.id] ? passo(p)
        : `<button class="btn escuro" type="button" data-mais="${p.id}" aria-label="Adicionar ${esc(p.titulo)}">Adicionar</button>`;
    });
    const linhas = Object.keys(pedido).map(id => catalogo.get(id));
    const n = linhas.reduce((s, p) => s + pedido[p.id], 0);
    const soma = linhas.reduce((s, p) => s + (p.preco || 0) * pedido[p.id], 0);
    const consultar = linhas.some(p => p.preco == null);
    $$('[data-conta]').forEach(e => { e.textContent = n; });
    $('.sacola .conta').hidden = !n;
    $('.sacola').setAttribute('aria-label', n ? `Meu pedido, ${n} ${n === 1 ? 'item' : 'itens'}` : 'Meu pedido');
    $('.barra').hidden = !n;
    document.body.classList.toggle('com-itens', n > 0);
    $('#vazio').hidden = n > 0;
    ['#itens', '#dados', '#pe'].forEach(s => { $(s).hidden = !n; });
    $('#itens').innerHTML = linhas.map(p => `
      <li><span class="mini" style="--cor:${p.cor || '#f6d6ae'}">${`<img src="assets/img/${p.img || 'ilustracao.webp'}" alt="">`}</span>
      <span><strong>${esc(p.titulo)}</strong><span>${p.preco == null ? 'Valor a confirmar' : reais(p.preco * pedido[p.id])}</span></span>${passo(p)}</li>`).join('');
    $('#total').innerHTML = !soma ? 'A Dri confirma o valor pelo WhatsApp.'
      : `<b>${reais(soma)}</b>${consultar ? ' + itens com valor a confirmar' : ''}`;
  }

  function mudar(id, delta, origem) {
    const p = catalogo.get(id);
    if (!p || p.esgotado) return;
    const novo = Math.min(MAX, Math.max(0, (pedido[id] || 0) + delta));
    if (novo) pedido[id] = novo; else delete pedido[id];
    guardar();
    const caixa = origem && origem.closest('#itens') ? '#itens' : `[data-ctrl="${id}"]`;
    desenhar();
    if (origem) { // o botão foi redesenhado: devolve o foco ao equivalente
      const alvo = $(`${caixa} [data-${delta > 0 ? 'mais' : 'menos'}="${id}"]`) || $(`${caixa} button`) || $('[data-ver]');
      if (alvo) alvo.focus({ preventScroll: true });
    }
    $('#aviso').textContent = novo ? `${p.titulo}: ${novo} no pedido` : `${p.titulo} saiu do pedido`;
  }

  function voar(img) {
    if (!img || calmo.matches || !img.animate) return;
    const a = img.getBoundingClientRect();
    const alvo = innerWidth <= 700 ? $('.barra') : $('.sacola'), b = alvo.getBoundingClientRect();
    if (!a.width || !b.width) return;
    const c = img.cloneNode(); c.className = 'voa'; c.alt = '';
    Object.assign(c.style, { left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px' });
    document.body.append(c);
    const x = b.left + b.width / 2 - a.left - a.width / 2, y = b.top + b.height / 2 - a.top - a.height / 2;
    c.animate([
      { transform: 'none', opacity: 1 },
      { transform: `translate(${x * .45}px,${y * .45 - 90}px) scale(.55)`, opacity: 1, offset: .5 },
      { transform: `translate(${x}px,${y}px) scale(.08)`, opacity: .3 }
    ], { duration: 650, easing: 'cubic-bezier(.4,0,.5,1)' }).finished.catch(() => {}).then(() => c.remove());
  }

  function animar(el, classe) {
    if (!el) return;
    el.classList.remove('gelatina', 'cai'); void el.offsetWidth; el.classList.add(classe);
  }

  /* ---------- gaveta ---------- */
  const gaveta = $('#gaveta');
  const abrir = () => {
    const h = new Date(); // data local, não UTC
    $('#data').min = `${h.getFullYear()}-${String(h.getMonth() + 1).padStart(2, '0')}-${String(h.getDate()).padStart(2, '0')}`;
    fecharMenu();
    if (!gaveta.open) gaveta.showModal();
    document.body.classList.add('trava');
  };
  gaveta.addEventListener('close', () => document.body.classList.remove('trava'));
  gaveta.addEventListener('click', e => { if (e.target === gaveta) gaveta.close(); });

  document.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.mais) {
      const img = b.closest('#itens') ? null : $('img', b.closest('[data-prod]') || document.createElement('i'));
      mudar(b.dataset.mais, 1, b);
      animar(img, 'gelatina'); voar(img);
    } else if (b.dataset.menos) mudar(b.dataset.menos, -1, b);
    else if ('abrir' in b.dataset) abrir();
    else if ('fechar' in b.dataset) gaveta.close();
    else if ('ver' in b.dataset) { gaveta.close(); $('#sabores').scrollIntoView(); }
  });

  $('#form-grande').addEventListener('submit', e => {
    e.preventDefault();
    const id = new FormData(e.target).get('kg');
    if (id) { mudar(id, 1); abrir(); }
  });

  const erro = (campo, msg) => {
    $('#erro-' + campo).textContent = msg;
    msg ? $('#' + campo).setAttribute('aria-invalid', 'true') : $('#' + campo).removeAttribute('aria-invalid');
  };
  ['nome', 'data'].forEach(c => $('#' + c).addEventListener('input', () => erro(c, '')));

  function mensagem(d) {
    const linhas = Object.keys(pedido).map(id => catalogo.get(id));
    const soma = linhas.reduce((s, p) => s + (p.preco || 0) * pedido[p.id], 0);
    const m = [`Oi, Dri! Aqui é ${d.nome}. Quero fazer um pedido pelo site:`, ''];
    linhas.forEach(p => m.push(`• ${pedido[p.id]}x ${p.titulo} (${p.preco == null ? 'valor a confirmar' : reais(p.preco * pedido[p.id])})`));
    if (soma) m.push('', `${linhas.some(p => p.preco == null) ? 'Subtotal dos itens com preço' : 'Total'}: ${reais(soma)}`);
    const resto = [];
    if (d.data) resto.push(`Para: ${d.data.split('-').reverse().join('/')}`);
    if (d.onde) resto.push(`Entrega: ${d.onde}`);
    if (d.obs) resto.push(`Observações: ${d.obs}`);
    if (resto.length) m.push('', ...resto);
    return m.join('\n').replace(/\u00a0/g, ' ');
  }

  $('#pedido').addEventListener('submit', e => {
    e.preventDefault();
    if (!Object.keys(pedido).length) return;
    const d = Object.fromEntries([...new FormData(e.target)].map(([k, v]) => [k, v.trim()]));
    const campoData = $('#data');
    erro('nome', d.nome ? '' : 'Escreva seu nome para a Dri saber quem está pedindo.');
    erro('data', campoData.validity.badInput ? 'Complete a data ou deixe em branco.' : d.data && d.data < campoData.min ? 'Escolha hoje ou uma data futura.' : '');
    const invalido = $('#dados [aria-invalid]');
    if (invalido) { invalido.focus(); return; }
    const url = zap(mensagem(d));
    const aba = window.open(url, '_blank');
    if (aba) aba.opener = null; else location.href = url; // pop-up bloqueado
  });

  $$('[data-zap]').forEach(a => { a.href = zap('Oi, Dri! Vim pelo site e quero saber mais sobre os pudins.'); });

  /* ---------- hero ---------- */
  const minis = grupo('mini'), heroImg = $('#hero-img'), raiz = document.documentElement;
  $('#escolha').innerHTML = minis.map((p, i) => `<button type="button" data-sabor="${p.id}" aria-pressed="${!i}">${esc(p.nome)}</button>`).join('');
  // A cor vai direto em cada elemento (sem depender de variável herdada), para animar igual em todo navegador
  function pintar(cor) {
    raiz.style.setProperty('--sabor', cor);
    $$('.topo,.hero,.bola').forEach(e => { e.style.backgroundColor = cor; });
    $('.hero .calda path').style.fill = cor;
    const velho = $('meta[name=theme-color]'), novo = velho.cloneNode();
    novo.content = cor; velho.replaceWith(novo); // recriar a tag faz a barra do navegador acompanhar
  }
  $('#escolha').addEventListener('click', e => {
    const b = e.target.closest('[data-sabor]');
    if (!b) return;
    const p = catalogo.get(b.dataset.sabor);
    $$('[data-sabor]').forEach(x => x.setAttribute('aria-pressed', x === b));
    pintar(p.cor);
    Object.assign(heroImg, { src: 'assets/img/' + p.img, width: p.w, height: p.h, alt: p.titulo });
    animar(heroImg, 'cai');
  });
  $('#palco').addEventListener('click', () => animar(heroImg, 'gelatina'));
  animar(heroImg, 'cai');
  addEventListener('load', () => minis.forEach(p => { new Image().src = 'assets/img/' + p.img; }));

  if (matchMedia('(hover:hover)').matches) $$('.card,.pote').forEach(c => c.addEventListener('mouseenter', () => animar($('img', c), 'gelatina')));

  /* ---------- menu e rolagem ---------- */
  const hamb = $('.hamb'), menu = $('#menu');
  function fecharMenu() { menu.classList.remove('aberto'); hamb.setAttribute('aria-expanded', 'false'); hamb.setAttribute('aria-label', 'Abrir menu'); }
  hamb.addEventListener('click', () => {
    const a = menu.classList.toggle('aberto');
    hamb.setAttribute('aria-expanded', a); hamb.setAttribute('aria-label', a ? 'Fechar menu' : 'Abrir menu');
  });
  menu.addEventListener('click', e => { if (e.target.closest('a')) fecharMenu(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('aberto')) { fecharMenu(); hamb.focus(); } });
  document.addEventListener('click', e => { if (!e.target.closest('.topo')) fecharMenu(); });

  const vis = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); vis.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.rev,.passos').forEach(e => vis.observe(e));
  new IntersectionObserver(([e]) => $('#topo').classList.toggle('solto', !e.isIntersecting), { rootMargin: '-80px 0px 0px 0px' }).observe($('.hero'));
  const secoes = new IntersectionObserver(es => es.forEach(e => {
    const a = $(`#menu a[href="#${e.target.id}"]`);
    if (a) a.classList.toggle('aqui', e.isIntersecting);
  }), { rootMargin: '-45% 0px -50% 0px' });
  ['sabores', 'grande', 'como-pedir', 'sobre'].forEach(id => secoes.observe($('#' + id)));

  const noCardapio = new Set(); // no celular, o botão flutuante não pode cobrir os sabores nem o "Adicionar"
  const cardapio = new IntersectionObserver(es => {
    es.forEach(e => noCardapio[e.isIntersecting ? 'add' : 'delete'](e.target));
    document.body.classList.toggle('no-cardapio', noCardapio.size > 0);
  }, { rootMargin: '-25% 0px -10% 0px' });
  ['#inicio', '#minis', '#extra', '#potes'].forEach(s => cardapio.observe($(s)));

  $('#ano').textContent = new Date().getFullYear();
  desenhar();
})();
