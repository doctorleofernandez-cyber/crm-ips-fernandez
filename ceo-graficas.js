/* ════════ PANEL DEL CEO · GRÁFICAS INTERACTIVAS ════════
   Tablero visual en crema y dorado (estilo de tablero moderno):
     · mini-gráficas de tendencia (6 meses) dentro de las tarjetas de cifras;
     · línea de ventas por empresa con guía y detalle al pasar el dedo o el ratón;
     · dona de publicidad por canal con el total al centro;
     · barras de cumplimiento por área (marketing, aseo, unidades, calidad clínica).
   Paleta validada (dataviz): dorado #b08a3e, azul #3f72a8, terracota #c0613f, violeta #8a63b5, verde #4f9d6e.
   La usa ceo.html: CeoGraficas.pintar(contenedor, { PM, PE, mesMenos, mesTxt, mesCorto, plata, plataC, CANAL_PUB }). */
(function () {
  var C = ['#b08a3e', '#3f72a8', '#c0613f', '#8a63b5', '#4f9d6e'];
  var TXT = '#2b2a26', TXT2 = '#8a867c', GRID = 'rgba(180,154,98,0.16)', BASE = 'rgba(120,100,60,0.35)';
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var estilo = false;
  function css() {
    if (estilo) return; estilo = true;
    var s = document.createElement('style');
    s.textContent = '.cg-grid{display:grid;grid-template-columns:minmax(0,1.7fr) minmax(0,1fr);gap:16px;margin-bottom:16px}' +
      '@media(max-width:980px){.cg-grid{grid-template-columns:1fr}}' +
      '.cg-card{background:#fff;border:1px solid rgba(180,154,98,.22);border-radius:18px;padding:16px 18px;box-shadow:0 6px 22px rgba(90,65,25,.06);position:relative}' +
      '.cg-card h3{font-family:"Playfair Display",serif;font-size:17px;color:#3a362e;margin:0 0 2px}' +
      '.cg-sub{font-size:12px;color:#8a867c;margin-bottom:10px}' +
      '.cg-ley{display:flex;gap:14px;flex-wrap:wrap;font-size:12px;color:#5a564d;margin-bottom:6px}.cg-ley i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:5px;vertical-align:-1px}' +
      '.cg-tip{position:absolute;pointer-events:none;background:#fffdf8;border:1px solid #ead9b0;border-radius:10px;padding:8px 10px;font-size:12px;color:#2b2a26;box-shadow:0 8px 20px rgba(90,65,25,.14);display:none;z-index:5;white-space:nowrap}' +
      '.cg-spark{display:block;margin-top:6px}' +
      '.cg-bar{display:grid;grid-template-columns:minmax(120px,190px) 1fr 52px;gap:10px;align-items:center;padding:7px 0;border-bottom:1px solid rgba(180,154,98,.12);font-size:13px;cursor:pointer;text-decoration:none;color:#2b2a26}' +
      '.cg-bar:hover{background:#fffaf0}.cg-pista{height:12px;background:#f3ecdc;border-radius:6px;overflow:hidden}.cg-pista span{display:block;height:100%;border-radius:6px}' +
      '.cg-don{display:flex;gap:16px;align-items:center;flex-wrap:wrap}.cg-don-l{flex:1;min-width:150px}.cg-don-l div{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:12.5px;padding:6px 0;border-bottom:1px solid rgba(180,154,98,.12)}.cg-don-l b{white-space:nowrap;font-variant-numeric:tabular-nums}' +
      '.cg-don path{cursor:pointer;transition:opacity .15s}.cg-don path:hover{opacity:.82}' +
      '.cg-tabla{margin-top:8px;font-size:12px}.cg-tabla summary{cursor:pointer;color:#8a6a2a;font-weight:600}.cg-tabla table{width:100%;border-collapse:collapse;margin-top:6px}.cg-tabla td,.cg-tabla th{padding:5px;border-top:1px solid rgba(180,154,98,.15);text-align:right}.cg-tabla td:first-child,.cg-tabla th:first-child{text-align:left}';
    document.head.appendChild(s);
  }

  /* Mini-gráfica de tendencia (línea fina y punto final) */
  function sparkline(vals, color) {
    var W = 120, H = 30, mx = Math.max.apply(null, vals.concat([1])), mn = Math.min.apply(null, vals.concat([0])), r = (mx - mn) || 1;
    var pts = vals.map(function (v, i) { return [i * (W - 6) / Math.max(1, vals.length - 1) + 3, H - 4 - (v - mn) / r * (H - 8)]; });
    var d = pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join('');
    var a = d + 'L' + pts[pts.length - 1][0] + ',' + H + 'L' + pts[0][0] + ',' + H + 'Z', u = pts[pts.length - 1];
    return '<svg class="cg-spark" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true"><path d="' + a + '" fill="' + color + '" opacity=".12"/><path d="' + d + '" fill="none" stroke="' + color + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="' + u[0] + '" cy="' + u[1] + '" r="3" fill="' + color + '" stroke="#fff" stroke-width="1.5"/></svg>';
  }

  function pintar(cont, o) {
    if (!cont || !window.TableroEmpresas) return; css();
    var meses = []; for (var i = 5; i >= 0; i--) meses.push(o.mesMenos(o.PM, i));
    var IND = meses.map(function (m) { return TableroEmpresas.indicadores(m); });
    var E = o.PE === 'ambas' ? ['ips', 'lab'] : [o.PE], NOM = { ips: 'IPS O&M', lab: 'Laboratorio' }, COL = { ips: C[0], lab: C[1] };
    var serie = function (k) { return IND.map(function (I) { return E.reduce(function (s, e) { return s + (Number(I[e][k]) || 0); }, 0); }); };
    var pubDe = function (m) { return E.reduce(function (s, e) { var d = {}; try { d = JSON.parse(localStorage.getItem(e === 'ips' ? 'mkt_inversion' : 'lab_mkt_inversion')) || {}; } catch (x) {} return s + (d.lista || []).filter(function (x) { return x && String(x.fecha).slice(0, 7) === m; }).reduce(function (a, x) { return a + (Number(x.valor) || 0); }, 0); }, 0); };
    var sV = serie('ventasMes'), sC = serie('compras'), sP = meses.map(pubDe), sR = sV.map(function (v, i) { return v - sC[i] - sP[i]; }), sCa = serie('cartera');

    // 1) Mini-gráficas dentro de las tarjetas de cifras que ya existen
    var kp = document.querySelectorAll('#v-panel .pn-kpi');
    [[sV, C[0]], [sC, C[1]], [sP, C[2]], [sR, C[3]], [sCa, C[4]]].forEach(function (x, i) { if (kp[i] && !kp[i].querySelector('.cg-spark')) kp[i].insertAdjacentHTML('beforeend', sparkline(x[0], x[1])); });

    // 2) Línea: ventas por empresa (o de la empresa elegida), 6 meses
    var W = 640, H = 240, L = 54, R = 16, T = 14, B = 34, iw = W - L - R, ih = H - T - B;
    var lineas = E.map(function (e) { return { e: e, v: IND.map(function (I) { return Number(I[e].ventasMes) || 0; }) }; });
    var mxReal = Math.max.apply(null, [0].concat.apply([0], lineas.map(function (l) { return l.v; }))), mx = mxReal > 0 ? mxReal : 1000000;   // sin ventas: escala de referencia de 1 millón
    var paso = Math.pow(10, Math.floor(Math.log10(mx))), tope = Math.ceil(mx / paso) * paso; if (tope / paso <= 2) paso /= 2;
    var x = function (i) { return L + i * iw / (meses.length - 1); }, y = function (v) { return T + ih - v / tope * ih; };
    var svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" role="img" aria-label="Ventas por empresa de los últimos 6 meses">';
    for (var g = 0; g <= tope + 1e-9; g += paso) svg += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y(g) + '" y2="' + y(g) + '" stroke="' + (g === 0 ? BASE : GRID) + '"/><text x="' + (L - 8) + '" y="' + (y(g) + 4) + '" text-anchor="end" font-size="11" fill="' + TXT2 + '" font-family="Inter">' + esc(o.plataC(g)) + '</text>';
    meses.forEach(function (m, i) { svg += '<text x="' + x(i) + '" y="' + (H - 10) + '" text-anchor="middle" font-size="11.5" font-family="Inter" fill="' + (m === o.PM ? '#6b5428' : TXT2) + '" font-weight="' + (m === o.PM ? 700 : 400) + '">' + o.mesCorto(m) + '</text>'; });
    lineas.forEach(function (l) {
      var d = l.v.map(function (v, i) { return (i ? 'L' : 'M') + x(i).toFixed(1) + ',' + y(v).toFixed(1); }).join('');
      svg += '<path d="' + d + 'L' + x(meses.length - 1) + ',' + y(0) + 'L' + x(0) + ',' + y(0) + 'Z" fill="' + COL[l.e] + '" opacity=".08"/>';
      svg += '<path d="' + d + '" fill="none" stroke="' + COL[l.e] + '" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>';
    });
    svg += '<line class="cg-cruz" x1="0" x2="0" y1="' + T + '" y2="' + (T + ih) + '" stroke="#b49a62" stroke-dasharray="3 3" style="display:none"/>';
    lineas.forEach(function (l) { svg += '<circle class="cg-pt" data-e="' + l.e + '" r="5" fill="' + COL[l.e] + '" stroke="#fff" stroke-width="2" style="display:none"/>'; });
    svg += '<rect class="cg-hit" x="' + L + '" y="0" width="' + iw + '" height="' + H + '" fill="transparent" style="cursor:crosshair"/></svg>';

    // 3) Dona: publicidad por canal del mes elegido
    var porCanal = {}; E.forEach(function (e) { var d = {}; try { d = JSON.parse(localStorage.getItem(e === 'ips' ? 'mkt_inversion' : 'lab_mkt_inversion')) || {}; } catch (x2) {} (d.lista || []).filter(function (z) { return z && String(z.fecha).slice(0, 7) === o.PM; }).forEach(function (z) { porCanal[z.canal || 'otro'] = (porCanal[z.canal || 'otro'] || 0) + (Number(z.valor) || 0); }); });
    var can = Object.keys(porCanal).map(function (k) { return [k, porCanal[k]]; }).sort(function (a, b) { return b[1] - a[1]; });
    if (can.length > 5) { var otros = can.slice(4).reduce(function (s, c) { return s + c[1]; }, 0); can = can.slice(0, 4).concat([['__otros', otros]]); }
    var totP = can.reduce(function (s, c) { return s + c[1]; }, 0), dona = '';
    if (totP) {
      var cx = 90, cy = 90, r1 = 82, r0 = 56, ang = -Math.PI / 2;
      var arco = function (a0, a1) { var gap = can.length > 1 ? 0.025 : 0; a0 += gap / 2; a1 -= gap / 2; var lg = a1 - a0 > Math.PI ? 1 : 0, p = function (r, a) { return (cx + r * Math.cos(a)).toFixed(2) + ',' + (cy + r * Math.sin(a)).toFixed(2); };
        return 'M' + p(r1, a0) + 'A' + r1 + ',' + r1 + ' 0 ' + lg + ' 1 ' + p(r1, a1) + 'L' + p(r0, a1) + 'A' + r0 + ',' + r0 + ' 0 ' + lg + ' 0 ' + p(r0, a0) + 'Z'; };
      dona = '<svg viewBox="0 0 180 180" width="180" height="180" role="img" aria-label="Publicidad por canal">';
      can.forEach(function (c, i) { var a1 = ang + c[1] / totP * Math.PI * 2; if (can.length === 1) a1 = ang + Math.PI * 2 - 0.0001; dona += '<path d="' + arco(ang, a1) + '" fill="' + C[i % C.length] + '" data-i="' + i + '"><title>' + esc(nomCanal(c[0], o)) + ': ' + esc(o.plata(c[1])) + '</title></path>'; ang = a1; });
      dona += '<text x="90" y="86" text-anchor="middle" font-family="Playfair Display,serif" font-size="20" font-weight="700" fill="' + TXT + '">' + esc(o.plataC(totP)) + '</text><text x="90" y="104" text-anchor="middle" font-size="11" fill="' + TXT2 + '" font-family="Inter">en el mes</text></svg>';
    }

    // 4) Cumplimiento por área (barras horizontales, de 0 a 100 %)
    var I0 = IND[IND.length - 1], areas = [];
    var add = function (nom, p, href) { if (p == null || isNaN(p)) return; areas.push({ nom: nom, p: Math.max(0, Math.min(1, p)), href: href }); };
    if (E.indexOf('ips') >= 0) {
      add('📣 Marketing · clínica', I0.mkt.ips.plan ? I0.mkt.ips.pub / I0.mkt.ips.plan : null, 'marketing.html');
      add('🩺 Calidad clínica', I0.audc.prom == null ? null : I0.audc.prom / 100, 'auditoria-clinica.html');
      if (window.AseoResumen) add('🧹 Aseo · clínica', AseoResumen.mes('ips', o.PM).cumplimiento, 'aseo.html');
      if (window.UnidadesResumen) add('🦷 Protocolo de unidades', UnidadesResumen.mes(o.PM).completitud, 'unidades.html');
    }
    if (E.indexOf('lab') >= 0) {
      add('📣 Marketing · laboratorio', I0.mkt.lab.plan ? I0.mkt.lab.pub / I0.mkt.lab.plan : null, 'marketing.html?esp=lab');
      if (window.AseoResumen) add('🧹 Aseo · laboratorio', AseoResumen.mes('lab', o.PM).cumplimiento, 'aseo.html?esp=lab');
    }
    var semaforo = function (p) { return p >= 0.8 ? ['#4f9d6e', '#2f7a2a'] : p >= 0.6 ? ['#d9a441', '#9a6b0c'] : ['#c0613f', '#a5372b']; };

    var tit = o.PE === 'ambas' ? 'Las dos empresas' : o.PE === 'ips' ? 'IPS Fernández O&amp;M' : 'Laboratorio Fernández';
    cont.innerHTML = '<div class="cg-grid">' +
      '<div class="cg-card"><h3>📈 Ventas por empresa</h3><div class="cg-sub">' + tit + ' · últimos 6 meses. Pase el dedo o el ratón por la gráfica; toque un mes para analizarlo.</div>' +
        '<div class="cg-ley">' + lineas.map(function (l) { return '<span><i style="background:' + COL[l.e] + '"></i>' + NOM[l.e] + ' · <b>' + esc(o.plataC(l.v[l.v.length - 1])) + '</b></span>'; }).join('') + '</div>' +
        '<div style="position:relative" id="cgLinea">' + svg + '<div class="cg-tip" id="cgTip"></div>' + (mxReal > 0 ? '' : '<div style="position:absolute;inset:0 0 30px 54px;display:flex;align-items:center;justify-content:center;pointer-events:none"><span style="background:#fffaf0;border:1px solid #ead9b0;border-radius:12px;padding:8px 14px;font-size:12.5px;color:#8a6a2a">Todavía no hay ventas facturadas en estos meses</span></div>') + '</div>' +
        '<details class="cg-tabla"><summary>Ver como tabla</summary><table><tr><th>Mes</th>' + lineas.map(function (l) { return '<th>' + NOM[l.e] + '</th>'; }).join('') + '</tr>' + meses.map(function (m, i) { return '<tr><td>' + o.mesTxt(m) + '</td>' + lineas.map(function (l) { return '<td>' + esc(o.plata(l.v[i])) + '</td>'; }).join('') + '</tr>'; }).join('') + '</table></details></div>' +
      '<div class="cg-card"><h3>📣 Publicidad por canal</h3><div class="cg-sub">' + o.mesTxt(o.PM) + ' · ' + tit + '</div>' +
        (totP ? '<div class="cg-don">' + dona + '<div class="cg-don-l">' + can.map(function (c, i) { return '<div><span><i style="display:inline-block;width:10px;height:10px;border-radius:3px;background:' + C[i % C.length] + ';margin-right:6px"></i>' + esc(nomCanal(c[0], o)) + '</span><b>' + Math.round(c[1] / totP * 100) + ' %</b></div>'; }).join('') + '</div></div>'
          : '<div style="text-align:center;color:#8a867c;font-size:13px;padding:40px 10px">Marketing no ha registrado inversión en publicidad este mes.</div>') +
        '<div style="margin-top:8px"><a href="marketing.html' + (o.PE === 'lab' ? '?esp=lab' : '') + '#inversion" style="font-size:12px;color:#8a6a2a;font-weight:600;text-decoration:none">Ver los pagos ›</a></div></div>' +
      '</div>' +
      '<div class="cg-card" style="margin-bottom:16px"><h3>🎯 Cumplimiento por área</h3><div class="cg-sub">' + o.mesTxt(o.PM) + '. Verde 80 % o más · ámbar 60 a 79 % · rojo menos de 60 %. Toque un área para entrar.</div>' +
        (areas.length ? areas.map(function (a) { var s = semaforo(a.p); return '<a class="cg-bar" href="' + a.href + '"><span>' + a.nom + '</span><span class="cg-pista"><span style="width:' + Math.max(2, a.p * 100) + '%;background:' + s[0] + '"></span></span><b style="text-align:right;color:' + s[1] + '">' + Math.round(a.p * 100) + ' %</b></a>'; }).join('')
          : '<div style="text-align:center;color:#8a867c;font-size:13px;padding:20px">Todavía no hay datos de cumplimiento este mes.</div>') + '</div>';

    // Interacción de la línea: guía vertical, puntos y detalle del mes
    var box = cont.querySelector('#cgLinea'), tip = cont.querySelector('#cgTip'), el = box.querySelector('svg'), cruz = el.querySelector('.cg-cruz'), hit = el.querySelector('.cg-hit');
    var idx = function (ev) { var b = el.getBoundingClientRect(), px = ((ev.touches ? ev.touches[0].clientX : ev.clientX) - b.left) / b.width * W; return Math.max(0, Math.min(meses.length - 1, Math.round((px - L) / (iw / (meses.length - 1))))); };
    var mover = function (ev) {
      var i = idx(ev), b = el.getBoundingClientRect(), k = b.width / W;
      cruz.setAttribute('x1', x(i)); cruz.setAttribute('x2', x(i)); cruz.style.display = '';
      el.querySelectorAll('.cg-pt').forEach(function (c) { var l = lineas.filter(function (z) { return z.e === c.dataset.e; })[0]; c.setAttribute('cx', x(i)); c.setAttribute('cy', y(l.v[i])); c.style.display = ''; });
      tip.innerHTML = '<b>' + o.mesTxt(meses[i]) + '</b>' + lineas.map(function (l) { return '<br><i style="display:inline-block;width:9px;height:9px;border-radius:2px;background:' + COL[l.e] + ';margin-right:5px"></i>' + NOM[l.e] + ': <b>' + esc(o.plata(l.v[i])) + '</b>'; }).join('') + '<br><span style="color:#8a867c">Compras: ' + esc(o.plata(sC[i])) + ' · Publicidad: ' + esc(o.plata(sP[i])) + '</span>';
      tip.style.display = 'block';
      var left = x(i) * k + 12; if (left + tip.offsetWidth > b.width) left = x(i) * k - tip.offsetWidth - 12;
      tip.style.left = Math.max(0, left) + 'px'; tip.style.top = '8px';
    };
    var salir = function () { tip.style.display = 'none'; cruz.style.display = 'none'; el.querySelectorAll('.cg-pt').forEach(function (c) { c.style.display = 'none'; }); };
    hit.addEventListener('mousemove', mover); hit.addEventListener('touchstart', mover, { passive: true }); hit.addEventListener('touchmove', mover, { passive: true });
    hit.addEventListener('mouseleave', salir);
    hit.addEventListener('click', function (ev) { var m = meses[idx(ev)]; if (m !== o.PM && o.alElegirMes) o.alElegirMes(m); });
  }
  function nomCanal(k, o) { if (k === '__otros') return 'Otros canales'; var c = (o.CANAL_PUB || {})[k]; return c ? c[0] + ' ' + String(c[1]).replace(/\s*\(.*\)\s*$/, '') : k; }
  window.CeoGraficas = { pintar: pintar, sparkline: sparkline };
})();
