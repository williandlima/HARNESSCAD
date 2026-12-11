/* HarnessCAD - ACABAMENTO DA INTERFACE (v1.9.14, revisão de design com o plugin design-critique):
   - carrega css/ui3.css (tokens nos dois temas, foco visível, alvos >= 24 px, fonte 11/12/14);
   - AVISOS: no máximo 3 na tela, aviso repetido vira contador (×3), papel status/alert para leitor de tela;
   - BARRA ATIVA EM UMA LINHA: o que não cabe na largura vai para o botão "Mais ▾" (menu), em vez de quebrar e cobrir a folha;
   - NOMES ACESSÍVEIS: todo botão só-ícone ganha aria-label (do title); barra ativa com role="toolbar" e setas ←/→. */
(function (G) {
  'use strict';
  var HX = G.HX, UI = HX.UI; if (!UI) return;
  if (G.document && !document.getElementById('hxUi3')) { var l = document.createElement('link'); l.id = 'hxUi3'; l.rel = 'stylesheet'; l.href = 'css/ui3.css'; document.head.appendChild(l); }
  /* avisos */
  var live = [];
  function restack() { live.forEach(function (t, i) { t.style.bottom = (34 + (live.length - 1 - i) * 44) + 'px'; }); }
  function kill(t) { var i = live.indexOf(t); if (i >= 0) live.splice(i, 1); clearTimeout(t._t); if (t.parentNode) t.parentNode.removeChild(t); restack(); }
  UI.toast = function (msg, err, ms) { msg = String(msg == null ? '' : msg); var dur = ms || (err ? 5000 : 2200), same = live.filter(function (t) { return t._m === msg; })[0];
    if (same) { same._n++; same.textContent = msg + '  (×' + same._n + ')'; clearTimeout(same._t); same._t = setTimeout(function () { kill(same); }, dur); return same; }
    var t = UI.h('div', { class: 'toast' + (err ? ' err' : '') }, HX.esc(msg)); t._m = msg; t._n = 1; t.setAttribute('role', err ? 'alert' : 'status'); document.body.appendChild(t); live.push(t);
    while (live.length > 3) kill(live[0]); restack(); t._t = setTimeout(function () { kill(t); }, dur); return t; };
  UI.toastCount = function () { return live.length; };
  /* nomes acessíveis */
  function names(root) { [].forEach.call((root || document).querySelectorAll('button'), function (b) { if (b.getAttribute('aria-label') || b.textContent.trim()) return; var t = b.title || b.getAttribute('data-tip'); if (t) b.setAttribute('aria-label', t); }); }
  /* barra ativa em uma linha */
  var busy = false;
  function fitBar() { var bar = document.getElementById('hxAB'); if (!bar || busy || bar.classList.contains('min')) return; busy = true;
    try { var host = bar.parentElement, mv = bar.querySelector('.abmore'); if (mv) mv.classList.add('abhid'); /* reaproveita o botão: recriar gerava mutação e laço */
      [].forEach.call(bar.querySelectorAll('.abhid'), function (b) { if (b !== mv) b.classList.remove('abhid'); }); /* classe CSS: a barra (ui_active2) não reexibe */
      var main = [].slice.call(bar.querySelectorAll('button[data-i]')), ctx = [].filter.call(bar.querySelectorAll('button[data-a]'), function (b) { return b.style.display !== 'none'; }), hid = [];
      /* espaço livre: até a borda do desenho ou até o painel flutuante aberto (Propriedades) */
      var hr = host.getBoundingClientRect(), right = hr.right; [].forEach.call(document.querySelectorAll('aside.hxPeek'), function (a) { var r = a.getBoundingClientRect(); if (r.left > hr.left + hr.width / 2) right = Math.min(right, r.left); });
      var free = bar.style.transform !== 'none'; /* barra no lugar padrão (não arrastada): centraliza na área livre */
      if (free) bar.style.left = Math.round((hr.left + 40 + right) / 2 - hr.left) + 'px';
      var room = free ? right - hr.left - 56 : right - bar.getBoundingClientRect().left - 16;
      var C = main.slice(6).reverse().concat(ctx.slice().reverse()), k = 0;
      function over() { var r = bar.getBoundingClientRect(); return r.width > room || r.right > right - 8 || r.left < hr.left + 34; }
      while (over() && k < C.length) { var x = C[k++]; x.classList.add('abhid'); hid.unshift(x);
        if (!mv) { mv = document.createElement('button'); mv.className = 'abmore'; mv.textContent = 'Mais ▾'; mv.title = 'Mais ferramentas e ações'; main[Math.min(5, main.length - 1)].insertAdjacentElement('afterend', mv); }
        mv.classList.remove('abhid'); }
      var lastVis = main.filter(function (b) { return !b.classList.contains('abhid'); }).pop(); if (hid.length && lastVis && lastVis.nextSibling !== mv) lastVis.insertAdjacentElement('afterend', mv);
      hid.sort(function (a, c) { return (a.hasAttribute('data-a') ? 1 : 0) - (c.hasAttribute('data-a') ? 1 : 0); }); var more = hid.length ? mv : null; if (more) { more.onclick = function (e) { e.stopPropagation(); var r = more.getBoundingClientRect();
        UI.ctxMenu ? UI.ctxMenu(r.left, r.bottom + 2, ['Mais ferramentas'].concat(hid.map(function (b) { return [b.title, function () { b.click(); }]; }))) : hid.forEach(function (b) { b.style.display = ''; }); }; }
      bar.setAttribute('role', 'toolbar'); bar.setAttribute('aria-label', 'Ferramentas de desenho'); names(bar);
    } finally { busy = false; } }
  var A = HX.App.prototype, init0 = A.init;
  A.init = function () { init0.apply(this, arguments); var tm = null, go = function () { clearTimeout(tm); tm = setTimeout(function () { fitBar(); names(); }, 60); };
    if (G.MutationObserver) new MutationObserver(function (R) { if (busy) return; for (var i = 0; i < R.length; i++) { var r = R[i], n = [].slice.call(r.addedNodes).concat([].slice.call(r.removedNodes));
      if (!(r.target.id === 'hxAB' && n.length && n.every(function (x) { return x.className === 'abmore'; }))) return go(); } }).observe(document.body, { childList: true, subtree: true });
    G.addEventListener('resize', go); go(); var app = this; app.doc.on('select', function () { setTimeout(go, 150); }); /* o painel de Propriedades abre depois da seleção */
    /* setas ←/→ andam entre os botões da barra ativa */
    document.addEventListener('keydown', function (e) { var b = document.activeElement, bar = document.getElementById('hxAB'); if (!bar || !b || !bar.contains(b) || (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft')) return;
      var L = [].filter.call(bar.querySelectorAll('button'), function (x) { return x.offsetParent; }), i = L.indexOf(b); if (i < 0) return; e.preventDefault(); var n = L[(i + (e.key === 'ArrowRight' ? 1 : -1) + L.length) % L.length]; if (n) n.focus(); }, true); };
  UI.fitActiveBar = fitBar;
})(typeof window !== 'undefined' ? window : globalThis);
