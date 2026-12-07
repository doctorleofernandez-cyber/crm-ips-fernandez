/* ════════ OJITO PARA VER LA CLAVE ════════
   A cada casilla de clave le pone un ojito a la derecha: al tocarlo se ve lo escrito
   (para revisar que quedó bien) y al tocarlo otra vez se vuelve a ocultar. */
(function () {
  var OJO = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
  var OJO_NO = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3l18 18"/><path d="M10.6 5.1A10.4 10.4 0 0 1 12 5c6.4 0 10 7 10 7a17.6 17.6 0 0 1-3.2 4.1M6.6 6.6C3.8 8.4 2 12 2 12s3.6 7 10 7c1.7 0 3.2-.5 4.5-1.2"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>';
  var lista = [];
  function poner(inp) {
    if (inp.dataset.ojito) return; inp.dataset.ojito = '1';
    var caja = document.createElement('span');
    caja.style.cssText = 'position:relative;display:block;width:100%';
    inp.parentNode.insertBefore(caja, inp); caja.appendChild(inp);
    inp.style.paddingRight = '46px';
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'ojito libre'; b.setAttribute('aria-label', 'Mostrar la clave'); b.title = 'Mostrar la clave';
    b.style.cssText = 'position:absolute;right:8px;width:34px;height:34px;transform:translateY(-50%);border:0;background:none;color:#8a7444;cursor:pointer;display:flex;align-items:center;justify-content:center;border-radius:8px;padding:0;z-index:2';
    b.innerHTML = OJO;
    b.addEventListener('click', function (e) {
      e.preventDefault();
      var ver = inp.type === 'password';
      inp.type = ver ? 'text' : 'password';
      b.innerHTML = ver ? OJO_NO : OJO;
      b.title = ver ? 'Ocultar la clave' : 'Mostrar la clave'; b.setAttribute('aria-label', b.title);
      inp.focus();
    });
    caja.appendChild(b);
    lista.push([inp, b]);
    ubicar(inp, b);
  }
  // El ojito sigue a su casilla (algunas aparecen o se esconden según el paso)
  function ubicar(inp, b) {
    var visible = inp.offsetParent !== null && inp.style.display !== 'none';
    b.style.display = visible ? 'flex' : 'none';
    if (visible) b.style.top = (inp.offsetTop + inp.offsetHeight / 2) + 'px';
  }
  function revisar() {
    var ins = document.querySelectorAll('input[type="password"]:not([data-ojito])');
    for (var i = 0; i < ins.length; i++) poner(ins[i]);
    for (var j = 0; j < lista.length; j++) ubicar(lista[j][0], lista[j][1]);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', revisar); else revisar();
  setInterval(revisar, 600);
  window.addEventListener('resize', revisar);
})();
