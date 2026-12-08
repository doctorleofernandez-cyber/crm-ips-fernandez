/* ════════ Voz de Leo IA ════════
   Habla con la voz natural "Gonzalo" (colombiano, Azure) a través de la función segura de
   Supabase. Si la voz natural no está disponible, usa la voz del aparato (prefiere voces de
   hombre y las "Premium/Naturales").
   Uso: VozLeo.desbloquear() dentro de un toque; VozLeo.decir(texto, alTerminar); VozLeo.callar(). */
(function () {
  if (window.VozLeo) return;
  var FUNCION = 'https://wqgzgauhwlneozeoiflt.supabase.co/functions/v1/asistente';
  var CLAVE_PUBLICA = 'sb_publishable_wUuqTGnHEIaE4y1ukLFmKQ_Ic-3uIpu';
  // Silencio de verdad (WAV en ceros): el MP3 anterior traía un chasquido que sonaba como un golpe en cada módulo
  var SILENCIO = 'data:audio/wav;base64,UklGRkQDAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YSADAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA==';
  var audio = null, sinNube = false, turno = 0;

  function sesion() { try { return window.Nube && Nube.sesion && Nube.sesion(); } catch (e) { return null; } }
  function aparato() { return window.speechSynthesis || null; }

  function vozDelAparato() {
    var vs = (aparato() && speechSynthesis.getVoices()) || [], es = vs.filter(function (v) { return /^es/i.test(v.lang); });
    var hombre = es.filter(function (v) { return /carlos|jorge|juan|diego|andr[eé]s|pablo|enrique|[aá]lvaro|gonzalo|jos[eé]|antonio|ra[uú]l|gerardo|federico|rodrigo|eddy|reed|rocko|male|hombre/i.test(v.name); });
    var natural = hombre.filter(function (v) { return /premium|mejorada|enhanced|neural|natural|online/i.test(v.name); });
    var l = natural.length ? natural : hombre.length ? hombre : es;
    return l.filter(function (v) { return /^es[-_]CO/i.test(v.lang); })[0] || l.filter(function (v) { return /^es[-_](419|MX|US)/i.test(v.lang); })[0] || l[0] || null;
  }
  // Todas las cifras del sistema son pesos colombianos: el signo $ se lee «pesos», nunca «dólares»
  function pesos(t) {
    var dePesos = function (n, mag) { mag = (mag || '').trim(); if (/^M$/i.test(mag)) mag = 'millones'; return n + (mag ? ' ' + mag + ' de pesos' : ' pesos'); };
    return String(t || '')
      .replace(/(?:\b(?:COP|US)\s?)?\$\s?(\d[\d.,]*)(\s*(?:mil millones|millones|millón|mil|M)\b)?(?:\s*(?:COP|pesos(?: colombianos)?)\b)?/gi, function (m, n, mag) { return dePesos(n, mag); })
      .replace(/\bCOP\s?(\d[\d.,]*)(\s*(?:mil millones|millones|millón|mil)\b)?/g, function (m, n, mag) { return dePesos(n, mag); })
      .replace(/\bCOP\b/g, 'pesos').replace(/\bd[oó]lar(?:es)?\b/gi, 'pesos').replace(/\bUSD\b/g, 'pesos');
  }
  function limpiar(t) { t = pesos(t); return String(t || '').replace(/[*#_`|>]/g, ' ').replace(/[\u{1F300}-\u{1FAFF}☀-➿]/gu, '').replace(/\s+/g, ' ').trim(); }

  function decirConAparato(texto, fin) {
    if (!aparato()) { fin(false); return; }
    var u = new SpeechSynthesisUtterance(texto), v = vozDelAparato();
    if (v) u.voice = v; u.lang = v ? v.lang : 'es-CO'; u.rate = 1.03;
    var hecho = false, cerrar = function (ok) { if (!hecho) { hecho = true; fin(ok); } };
    u.onend = function () { cerrar(true); }; u.onerror = function () { cerrar(false); };
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  }

  function decir(texto, alTerminar, alEmpezar) {
    var fin = function (ok) { alTerminar && alTerminar(ok); };
    texto = limpiar(texto); if (!texto) { fin(true); return; }
    callar(); var mio = ++turno;
    var s = sesion();
    if (sinNube || !s || !s.access_token) { decirConAparato(texto, fin); alEmpezar && alEmpezar(); return; }
    var pedir = function (tok) {
      fetch(FUNCION, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: CLAVE_PUBLICA, Authorization: 'Bearer ' + tok }, body: JSON.stringify({ accion: 'voz', texto: texto }) })
        .then(function (r) {
          if (r.status === 501) sinNube = true;   // todavía no hay llave de Azure
          if (!r.ok) throw new Error('voz');
          return r.blob();
        })
        .then(function (b) {
          if (mio !== turno) return;   // ya se pidió otra cosa
          audio = audio || new Audio();
          audio.src = URL.createObjectURL(b);
          audio.onended = function () { fin(true); };
          audio.onerror = function () { fin(false); };
          var p = audio.play();
          if (p && p.then) p.then(function () { alEmpezar && alEmpezar(); }, function () { fin(false); });
          else if (alEmpezar) alEmpezar();
        })
        .catch(function () { if (mio === turno) { decirConAparato(texto, fin); alEmpezar && alEmpezar(); } });
    };
    if (window.Nube && Nube.renovarSiHaceFalta) Nube.renovarSiHaceFalta(function () { var s2 = sesion(); pedir((s2 || s).access_token); });
    else pedir(s.access_token);
  }

  function callar() {
    turno++;
    try { if (audio) { audio.pause(); audio.onended = null; } } catch (e) {}
    try { aparato() && speechSynthesis.cancel(); } catch (e) {}
  }

  // Dentro de un toque: deja "abierto" el sonido para poder hablar después sin otro toque
  function desbloquear() {
    try { audio = audio || new Audio(); audio.src = SILENCIO; var p = audio.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {}
    try { if (aparato()) { var u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } } catch (e) {}
  }

  function hablando() {
    try { if (audio && !audio.paused && !audio.ended && audio.src !== SILENCIO) return true; } catch (e) {}
    try { return !!(aparato() && speechSynthesis.speaking); } catch (e) { return false; }
  }
  window.VozLeo = { decir: decir, callar: callar, desbloquear: desbloquear, hablando: hablando };
})();
