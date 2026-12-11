/* v1.9.14: acabamento da interface (revisão com o plugin design-critique) — tokens nos dois temas, sem cor fixa de destaque */
'use strict';
var L = require('./lib'), test = L.test, eq = L.eq, ok = L.ok, fs = L.fs, path = L.path;
console.log('v1.9.14 — acabamento da interface');
function rd(f) { return fs.readFileSync(path.join(__dirname, '..', f), 'utf8'); }
test('ui3.css: tokens --hov/--sel/--focus no tema escuro e no claro, foco visível, barra numa linha', function () {
  var c = rd('web/css/ui3.css'); ok(/:root\{[^}]*--hov:[^}]*--sel:[^}]*--focus:/.test(c), 'escuro'); ok(/body\.light\{[^}]*--hov:[^}]*--sel:[^}]*--focus:/.test(c), 'claro');
  ok(/:focus-visible/.test(c) && /#hxAB\{flex-wrap:nowrap/.test(c)); ok(c.length < 10000);
});
test('interface sem cor de destaque fixa (fora de var()) nos painéis revisados', function () {
  ['ui_active.js', 'ui_active2.js', 'ui_layout2.js', 'ui_flow.js', 'ui_pinname.js', 'ui_edit3.js', 'ui_cabspec.js', 'ui_lib3.js'].forEach(function (f) {
    var s = rd('web/js/' + f).replace(/var\(--[a-z0-9]+,\s*#[0-9a-f]{3,6}\)/gi, ''); ok(!/#(1e6bff|c8cdd6|e8eef9|ff7a00)\b/i.test(s), f); });
});
test('ui_polish carregado por último: avisos limitados, nomes acessíveis, "Mais ▾"', function () {
  var m = rd('web/js/ui_mais.js'), p = rd('web/js/ui_polish.js'); ok(/'ui_polish'\]/.test(m)); ok(/live.length > 3/.test(p) && /aria-label/.test(p) && /role', 'toolbar'/.test(p) && /Mais ▾/.test(p));
});
test('v1.9.15: "Mais ▾" reaproveitado (sem recriar a cada ajuste nem laço com o observador)', function () {
  var p = rd('web/js/ui_polish.js'); ok(!/old\.remove\(\)/.test(p), 'não remove o botão'); ok(/lastVis\.nextSibling !== mv/.test(p), 'só move se mudou'); ok(/r\.target\.id === 'hxAB'/.test(p), 'observador ignora a barra');
});
