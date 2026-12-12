/* Modulo «Immersioni, assetto e marche» (lezioni 15 e 16).
   Lezione 15: TRIM = TA − TF, positivo con la poppa più immersa, nullo «on even keel» (slide 21);
   Tm = (TA + TF) / 2 (slide 22); scale dei pescaggi con numeri ogni 20 cm, alti 10 cm, la base indica il valore (slide 24).
   Lezione 16: marche del pettine rispetto alla S, d = TS / 48, WNA 50 mm sotto la W per navi fino a 100 m (slide 18);
   FWA (mm) = Δ / (4 · TPC), DWA (mm) = FWA · (1025 − ρ) / 25 (slide 19); zone e periodi (slide 26–29);
   la marca non va mai sommersa (slide 30). La nave di esempio della slide 20 (90 m, TS = 6,00 m, bordo libero
   estivo 1200 mm) ha le stesse misure dello scafo comune del libro.
   Calcolato dalla forma dello scafo disegnato, non dalle slide: l'assetto (la nave trova da sola l'immersione per cui
   la spinta uguaglia il peso e il centro di carena sta sulla verticale del baricentro, lezione 18 slide 4) e la sua FWA.
   Scelti da me: nave scarica dritta a 3 m (come nella lezione 18) e le tre stive sotto le boccaporte del disegno. */
(function () {
  'use strict';
  var LZ = (window.LAB_LIBRO && window.LAB_LIBRO.immersioni) || { dim: 15, bordo: 16 };
  var L = Lab, I = L.Idro, S = L.S, f = L.f, fs = L.fs, mig = L.mig, clamp = L.clamp, $ = L.$;
  var RHO = I.RHO, TS = 6, PONTE = Scafo.PONTE, FP = Scafo.ascissa(1, TS), MP = FP / 2;
  var STIVE = [
    { id: 's1', nome: 'Stiva di poppa', X: 31, a: 26, b: 36 },
    { id: 's2', nome: 'Stiva centrale', X: 45, a: 40, b: 50 },
    { id: 's3', nome: 'Stiva di prua', X: 59, a: 54, b: 64 }
  ];
  var MAX = 1500, OLTRE = 6000;

  /* ---------- la carena a celle: volume e posizione, per qualsiasi galleggiamento inclinato ---------- */
  var DY = 0.05, NU = 160, celle = null;
  function griglia() {
    if (celle) return celle;
    var x = [], y = [], v = [];
    for (var j = 0; j * DY < 10; j++) {
      var ya = j * DY, ym = ya + DY / 2;
      for (var i = 0; i < NU; i++) {
        var u0 = i / NU, u1 = (i + 1) / NU, um = (u0 + u1) / 2;
        if (ym > Scafo.insellatura(um)) continue;              // sopra il ponte lo scafo finisce
        var b = Scafo.mezza(um, ym); if (b <= 0) continue;
        x.push(Scafo.ascissa(um, ym)); y.push(ya); v.push(2 * b * (Scafo.ascissa(u1, ym) - Scafo.ascissa(u0, ym)) * DY);
      }
    }
    celle = { x: new Float64Array(x), y: new Float64Array(y), v: new Float64Array(v) };
    return celle;
  }
  // immersione lineare fra AP (x = 0) e FP: T(x) = TA + (TF − TA) · x / FP
  function carena(TA, TF) {
    var c = griglia(), V = 0, M = 0, k = (TF - TA) / FP;
    for (var n = 0; n < c.v.length; n++) {
      var fr = (TA + k * c.x[n] - c.y[n]) / DY;
      if (fr <= 0) continue;
      var dv = c.v[n] * (fr > 1 ? 1 : fr); V += dv; M += dv * c.x[n];
    }
    return { V: V, X: V ? M / V : MP };
  }
  var VUOTA = null;
  function vuota() { if (!VUOTA) { var c = carena(3, 3); VUOTA = { D: c.V * RHO, X: c.X }; } return VUOTA; }
  var sol = { Tm: 3, t: 0 };
  function equilibrio(D, XG, rho) {
    var Tm = sol.Tm, t = sol.t, ok = false;
    function err(a, b) { var c = carena(a + b / 2, a - b / 2); return [rho * c.V - D, c.X - XG]; }
    for (var it = 0; it < 20; it++) {
      var e = err(Tm, t);
      if (Math.abs(e[0]) < 0.3 && Math.abs(e[1]) < 0.001) { ok = true; break; }
      var h = 0.01, a = err(Tm + h, t), b = err(Tm, t + h);
      var j11 = (a[0] - e[0]) / h, j12 = (b[0] - e[0]) / h, j21 = (a[1] - e[1]) / h, j22 = (b[1] - e[1]) / h, det = j11 * j22 - j12 * j21;
      if (!det) break;
      Tm = clamp(Tm + clamp((-e[0] * j22 + e[1] * j12) / det, -1, 1), 0.2, 9.8);
      t = clamp(t + clamp((-j11 * e[1] + j21 * e[0]) / det, -1, 1), -7, 7);
    }
    sol = { Tm: Tm, t: t };
    return { TA: Tm + t / 2, TF: Tm - t / 2, Tm: Tm, t: t, ok: ok };
  }

  /* ---------- marche del pettine (lezione 16) ---------- */
  var D_S = I.disl(TS), TPC_S = I.tpc(TS);
  var FWA = Math.round(D_S / (4 * TPC_S));          // mm, slide 19, dallo scafo disegnato
  var d = TS * 1000 / 48;                           // mm, slide 18
  var MARCA = { S: 0, T: d, W: -d, WNA: -d - 50, F: FWA, TF: FWA + d };
  var BLS = Math.round((PONTE - TS) * 1000);        // bordo libero estivo, mm
  var MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
  var FINE = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  function nomePeriodo(i) { var m = Math.floor(i / 2); return i % 2 ? '16-' + (m === 1 ? '28/29' : FINE[m]) + ' ' + MESI[m] : '1-15 ' + MESI[m]; }
  // come nella lezione 16 (slide 26, 27, 28, 37); da/a: quindicine comprese
  var ZONE = [
    { id: 'estiva', nome: 'Zona estiva', tutto: 'S' },
    { id: 'rosso', nome: 'Mar Rosso (zona tropicale)', tutto: 'T' },
    { id: 'na1', nome: 'Nord Atlantico, zona I', marca: 'W', da: 19, a: 6, wna: true },
    { id: 'na2', nome: 'Nord Atlantico, zona II', marca: 'W', da: 20, a: 5 },
    { id: 'australe', nome: 'Zona invernale australe', marca: 'W', da: 7, a: 18 },
    { id: 'baltico', nome: 'Mar Baltico', marca: 'W', da: 20, a: 5 },
    { id: 'arabico', nome: 'Mar Arabico', marca: 'T', da: 16, a: 9 },
    { id: 'bengala', nome: 'Golfo del Bengala', marca: 'T', da: 22, a: 7 },
    { id: 'leone', nome: 'Golfo del Leone', marca: 'W', da: 23, a: 4 },
    { id: 'nero', nome: 'Mar Nero, a nord di 44° N', marca: 'W', da: 22, a: 3 }
  ];

  var stato = { q: { s1: 0, s2: 0, s3: 0 }, rho: RHO, zona: ZONE[0], periodo: 12, vis: null, giu: 0 };
  var calc = null;

  function marcaInMare() {
    var z = stato.zona;
    if (z.tutto) return z.tutto;
    var p = stato.periodo, dentro = z.da <= z.a ? p >= z.da && p <= z.a : p >= z.da || p <= z.a;
    if (!dentro) return 'S';
    return z.wna ? 'WNA' : z.marca;        // la nave è lunga 90 m: valgono WNA e le aree per navi fino a 100 m
  }
  function ricalcola() {
    var s = stato, V0 = vuota(), D = V0.D, M = V0.D * V0.X, rho = s.rho;
    STIVE.forEach(function (q) { D += s.q[q.id]; M += s.q[q.id] * q.X; });
    var XG = M / D, e = equilibrio(D, XG, rho);
    // il ponte va sott'acqua in qualche punto: la nave affonda
    var minBordo = Infinity;
    for (var i = 0; i <= 40; i++) { var u = i / 40, x = Scafo.ascissa(u, 6); minBordo = Math.min(minBordo, Scafo.insellatura(u) - (e.TA + (e.TF - e.TA) * x / FP)); }
    var affonda = !e.ok || minBordo < 0;
    var base = marcaInMare(), dwa = FWA * (1025 - Math.round(rho * 1000)) / 25, sigla = base;
    if (Math.abs(dwa - FWA) < 0.5 && base === 'S') sigla = 'F';
    else if (Math.abs(dwa - FWA) < 0.5 && base === 'T') sigla = 'TF';
    else if (dwa > 0.5) sigla = base + ' + DWA';
    var livello = (e.Tm - TS) * 1000, limite = MARCA[base] + dwa;
    calc = {
      D: D, XG: XG, TA: e.TA, TF: e.TF, Tm: e.Tm, trim: e.t, affonda: affonda,
      base: base, sigla: sigla, evid: MARCA[sigla] !== undefined ? sigla : base, dwa: dwa, limite: limite, livello: livello,
      margine: limite - livello, bordo: BLS - livello, carico: D - V0.D
    };
    L.sporca();
    return calc;
  }
  function imposta(id, p) { stato.q[id] = Math.round(clamp(p, 0, OLTRE) / 10) * 10; ricalcola(); sincronizza(); }
  function situazione(n) {
    var q = stato.q;
    if (n === 'scarica') { q.s1 = q.s2 = q.s3 = 0; }
    if (n === 'poppa') { q.s1 = 1200; q.s2 = 0; q.s3 = 0; }
    if (n === 'prua') { q.s1 = 0; q.s2 = 0; q.s3 = 1200; }
    if (n === 'uniforme') { q.s1 = q.s2 = q.s3 = 800; }
    ricalcola(); sincronizza();
  }
  function acqua(r) { stato.rho = r; ricalcola(); sincronizza(); }
  function sincronizza() {
    STIVE.forEach(function (q) { var e = $('c-' + q.id); if (e && document.activeElement !== e) e.value = stato.q[q.id]; });
    var r = $('c-rho'); if (r && document.activeElement !== r) r.value = stato.rho;
    var z = $('zona'); if (z) z.value = stato.zona.id;
    var p = $('periodo'); if (p) p.value = stato.periodo;
  }

  function passo(dt) {
    if (!calc) return;
    var s = stato, k = 1 - Math.exp(-dt / 0.8), mosso = false;
    if (!s.vis) { s.vis = { Tm: calc.Tm, t: calc.trim }; mosso = true; }
    var Tt = calc.affonda ? s.vis.Tm : calc.Tm, tt = calc.affonda ? s.vis.t : calc.trim;
    if (Math.abs(Tt - s.vis.Tm) > 1e-4 || Math.abs(tt - s.vis.t) > 1e-4) { s.vis.Tm += (Tt - s.vis.Tm) * k; s.vis.t += (tt - s.vis.t) * k; mosso = true; }
    var giuT = calc.affonda ? 1.6 / S - 2 : 0;
    if (Math.abs(giuT - s.giu) > 0.01) { s.giu += clamp(giuT - s.giu, -dt * 3, dt * 3); mosso = true; }
    if (mosso) L.sporca();
  }

  /* ---------- scena ---------- */
  var mod = L.modello, blocchi = {}, eti = {}, eTA, eTF, barre = {}, pPettine;
  function creaSegni() {
    var g = new THREE.BoxGeometry(1, 1, 1); g.translate(0, 0.5, 0);
    STIVE.forEach(function (q) {
      var m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0x5B6B7C, roughness: 0.8 }));
      m.position.set(q.X, 8.02, 0); mod.add(m); blocchi[q.id] = m;
      eti[q.id] = L.etichetta(q.nome, '#93a7ba', L.scafo, 0.04);
    });
    // perpendicolari AP, MP, FP (lezione 15)
    [[0, 'AP'], [MP, 'MP'], [FP, 'FP']].forEach(function (r) {
      var b = new THREE.Mesh(new THREE.BoxGeometry(0.25, 14, 0.25), new THREE.MeshBasicMaterial({ color: 0xC9A227 }));
      b.position.set(r[0], 7, 0); mod.add(b);
      var e = L.etichetta(r[1], '#C9A227', L.scafo, 0.035); e.position.copy(L.daScafo(r[0], 16.5, 0));
    });
    eTA = L.etichetta('TA', '#3fa6dc', L.scafo, 0.045);
    eTF = L.etichetta('TF', '#3fa6dc', L.scafo, 0.045);
    // pettine sulla murata di dritta, a centro nave: misure vere della lezione 16, le barre un po' più lunghe per vederle
    var z = Scafo.mezza(0.5, TS) + 0.03, bianco = function () { return new THREE.MeshBasicMaterial({ color: 0xFBF9F1 }); };
    var anello = new THREE.Mesh(new THREE.TorusGeometry(0.1375, 0.0125, 8, 40), bianco()); anello.position.set(MP - 0.54, TS - 0.0125, z); mod.add(anello);
    var linea = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.025, 0.02), bianco()); linea.position.set(MP - 0.54, TS - 0.0125, z); mod.add(linea);
    var rif = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.025, 0.02), bianco()); rif.position.set(MP - 0.54, PONTE - 0.0125, z); mod.add(rif);
    var asta = new THREE.Mesh(new THREE.BoxGeometry(0.025, (MARCA.TF - MARCA.WNA) / 1000 + 0.025, 0.02), bianco()); asta.position.set(MP, TS + (MARCA.TF + MARCA.WNA) / 2000 - 0.0125, z); mod.add(asta);
    Object.keys(MARCA).forEach(function (k) {
      var verso = k === 'F' || k === 'TF' ? -1 : 1;
      var b = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.025, 0.02), bianco());
      b.position.set(MP + verso * 0.115, TS + MARCA[k] / 1000 - 0.0125, z); mod.add(b); barre[k] = b;
    });
    pPettine = L.punto(0xC9A227, 0.02, L.scafo); pPettine.position.copy(L.daScafo(MP, TS + 0.5, z + 0.6));
  }
  function aggiornaScena() {
    if (!calc) ricalcola();
    var s = stato, v = s.vis || { Tm: calc.Tm, t: calc.trim };
    // l'assetto ruota intorno a centro nave (45 m), non a MP: lì l'immersione è T(45) = Tm + TRIM · (MP − 45) / FP
    var T45 = v.Tm + v.t * (MP - Scafo.L / 2) / FP;
    L.assetto.position.set(0, -(T45 + s.giu) * S, 0);
    L.assetto.rotation.set(-Math.atan2(v.t, FP), 0, 0);
    L.scafo.position.set(0, 0, 0);
    STIVE.forEach(function (q) {
      var p = s.q[q.id], h = 0.3 + Math.min(p, OLTRE) / MAX * 3, b = blocchi[q.id];
      b.visible = p > 0; b.scale.set(q.b - q.a, h, 9.6);
      eti[q.id].cambia(q.nome + ' · ' + mig(p) + ' t'); eti[q.id].position.copy(L.daScafo(q.X, 8 + h + 3, 0));
    });
    var ta = v.Tm + v.t / 2, tf = v.Tm - v.t / 2;
    eTA.cambia('TA ' + f(ta, 2) + ' m'); eTA.position.copy(L.daScafo(-3, Scafo.insellatura(0) + 4, 0));
    eTF.cambia('TF ' + f(tf, 2) + ' m'); eTF.position.copy(L.daScafo(FP + 3, Scafo.insellatura(1) + 4, 0));
    Object.keys(barre).forEach(function (k) {
      barre[k].visible = true;
      barre[k].material.color.setHex(k === calc.evid ? 0xC9A227 : 0xFBF9F1);
    });
  }

  /* ---------- parole ---------- */
  function statoAssetto(t) { return Math.abs(t) < 0.005 ? 'on even keel' : t > 0 ? 'appoppata' : 'appruata'; }
  function descrivi() {
    var c = calc;
    if (c.affonda) return { t: 'LA NAVE AFFONDA', c: '#f0605d', frase: 'Il ponte è andato sott\'acqua: con ' + mig(c.carico) + ' t di carico la riserva di spinta non basta. Scarica.' };
    if (c.margine < -0.5) return { t: 'MARCA ' + c.sigla + ' SOMMERSA DI ' + f(-c.margine / 10, 1) + ' cm', c: '#f08a3d', frase: 'La Convenzione vieta di sommergere la marca della zona e della stagione: sanzione per ogni centimetro di troppo (slide 30). Scarica o cambia acqua.' };
    var tr = 'TRIM ' + fs(c.trim, 2) + ' m · ' + statoAssetto(c.trim);
    if (!c.carico) return { t: 'NAVE SCARICA · ' + tr, c: '#93a7ba', frase: 'Carica le stive con i cursori o trascinando i carichi, e leggi le immersioni a poppa e a prua.' };
    return { t: tr, c: Math.abs(c.margine) <= 15 ? '#5fe0a0' : '#3fa6dc', frase: 'Marca in vigore: ' + c.sigla + ' (' + stato.zona.nome + ', ' + nomePeriodo(stato.periodo) + '). ' + (c.margine <= 15 ? 'La nave è alla marca.' : 'Si possono ancora caricare circa ' + mig(c.margine / 10 * I.tpc(c.Tm, stato.rho)) + ' t prima di raggiungerla.') };
  }

  /* ---------- lente: scale dei pescaggi e pettine ---------- */
  function tela(id) {
    var t = $(id), dpr = Math.min(window.devicePixelRatio || 1, 2), W = t.clientWidth, H = t.clientHeight;
    if (!W) return null;
    if (t.width !== Math.round(W * dpr)) { t.width = Math.round(W * dpr); t.height = Math.round(H * dpr); }
    var x = t.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, H);
    return { x: x, W: W, H: H };
  }
  function testo(x, s, px, py, col, size, al, peso) { x.fillStyle = col; x.font = (peso || '') + ' ' + size + 'px Atkinson, sans-serif'; x.textAlign = al || 'left'; x.textBaseline = 'alphabetic'; x.fillText(s, px, py); }
  function scalaPescaggi(x, X0, Y0, W, H, k, nome, T) {
    var pxm = H * 0.8, ym = Y0 + H * 0.55, y = function (v) { return ym - (v - T) * pxm; };
    var base = Math.round(T * 5) / 5;
    for (var i = -3; i <= 3; i++) {
      var v = base + i * 0.2, dm = Math.round(v * 10), yy = y(v);
      if (yy < Y0 + 16 * k || yy > Y0 + H) continue;
      testo(x, dm % 10 === 0 ? (dm / 10) + ' m' : String(dm % 10), X0 + W * 0.3, yy, '#0B2545', Math.round(0.1 * pxm * 1.25), 'left', '700');
    }
    x.fillStyle = 'rgba(46,125,181,0.35)'; x.fillRect(X0, ym, W, Y0 + H - ym);
    x.fillStyle = '#2E7DB5'; x.fillRect(X0, ym - 1.5 * k, W, 3 * k);
    testo(x, nome, X0 + 4 * k, Y0 + 14 * k, '#5B6B7C', 12 * k);
    testo(x, f(T, 2) + ' m', X0 + W - 4 * k, Y0 + 14 * k, '#2E7DB5', 14 * k, 'right', '700');
  }
  function pettine(x, X0, Y0, W, H, k) {
    var c = calc, sc = H / 520, ym = function (mm) { return Y0 + H * 0.62 - mm * sc; }, xp = X0 + W * 0.55;
    testo(x, 'pettine, ingrandito', X0 + 4 * k, Y0 + 14 * k, '#5B6B7C', 12 * k);
    x.fillStyle = '#0B2545'; x.fillRect(xp - 12 * sc, ym(MARCA.TF), 25 * sc, (MARCA.TF - MARCA.WNA) * sc + 25 * sc);
    Object.keys(MARCA).forEach(function (m) {
      var verso = m === 'F' || m === 'TF' ? -1 : 1, yy = ym(MARCA[m]);
      x.fillStyle = m === c.evid ? '#C9A227' : '#0B2545';
      x.fillRect(verso > 0 ? xp : xp - 230 * sc, yy, 230 * sc, 25 * sc);
      testo(x, m, verso > 0 ? xp + 236 * sc : xp - 236 * sc, yy + 22 * sc, m === c.evid ? '#8C7020' : '#0B2545', 13 * k, verso > 0 ? 'left' : 'right', '700');
    });
    if (MARCA[c.sigla] === undefined) { x.strokeStyle = '#C9A227'; x.lineWidth = 2 * k; x.setLineDash([7 * k, 5 * k]); x.beginPath(); x.moveTo(X0, ym(c.limite)); x.lineTo(X0 + W, ym(c.limite)); x.stroke(); x.setLineDash([]); }
    var yl = clamp(ym(c.livello), Y0 + 18 * k, Y0 + H);
    x.fillStyle = 'rgba(46,125,181,0.35)'; x.fillRect(X0, yl, W, Y0 + H - yl);
    x.fillStyle = '#2E7DB5'; x.fillRect(X0, yl - 1.5 * k, W, 3 * k);
    testo(x, (c.livello >= 0 ? '+' : '−') + mig(Math.abs(c.livello)) + ' mm dalla S', X0 + 4 * k, Math.min(Y0 + H - 4 * k, yl + 15 * k), '#0B2545', 12 * k, 'left', '700');
  }
  function disegnaLente(x, X0, Y0, W, H, k) {
    var c = calc;
    x.fillStyle = '#FBFAF4'; x.fillRect(X0, Y0, W, H);
    var w3 = W / 3;
    scalaPescaggi(x, X0, Y0, w3 - 4 * k, H, k, 'a poppa (TA)', c.TA);
    scalaPescaggi(x, X0 + w3, Y0, w3 - 4 * k, H, k, 'a prua (TF)', c.TF);
    pettine(x, X0 + 2 * w3, Y0, w3, H, k);
    x.strokeStyle = '#0B2545'; x.lineWidth = 2 * k; x.strokeRect(X0 + 1, Y0 + 1, W - 2, H - 2);
    x.beginPath(); x.moveTo(X0 + w3 - 2 * k, Y0); x.lineTo(X0 + w3 - 2 * k, Y0 + H); x.moveTo(X0 + 2 * w3 - 2 * k, Y0); x.lineTo(X0 + 2 * w3 - 2 * k, Y0 + H); x.stroke();
  }

  function aggiornaDOM() {
    var c = calc, s = stato, d = descrivi();
    var st = $('stato'); st.textContent = d.t; st.style.color = d.c; $('frase').textContent = d.frase;
    $('v-ta').textContent = f(c.TA, 2) + ' m'; $('v-tf').textContent = f(c.TF, 2) + ' m';
    $('v-trim').textContent = fs(c.trim, 2) + ' m'; $('v-bl').textContent = c.affonda ? '—' : mig(c.bordo) + ' mm';
    STIVE.forEach(function (q) { $('o-' + q.id).textContent = mig(s.q[q.id]) + ' t'; });
    $('o-rho').textContent = mig(s.rho * 1000) + ' kg/m³';
    document.querySelectorAll('[data-rho]').forEach(function (b) { b.classList.toggle('attivo', parseFloat(b.dataset.rho) === s.rho); });
    $('calc-a').innerHTML = 'Letture sulle scale: T<sub>A</sub> = ' + f(c.TA, 2) + ' m, T<sub>F</sub> = ' + f(c.TF, 2) + ' m<br>' +
      'TRIM = T<sub>A</sub> − T<sub>F</sub> = ' + f(c.TA, 2) + ' − ' + f(c.TF, 2) + ' = <strong>' + fs(c.trim, 2) + ' m</strong> · ' + statoAssetto(c.trim) + '<br>' +
      'T<sub>m</sub> = (T<sub>A</sub> + T<sub>F</sub>) / 2 = <strong>' + f(c.Tm, 3) + ' m</strong><br>' +
      'Δ = ' + mig(vuota().D) + ' (nave scarica) + ' + mig(c.carico) + ' (carico) = <strong>' + mig(c.D) + ' t</strong>';
    $('calc-m').innerHTML = 'd = TS / 48 = 6000 / 48 = <strong>' + mig(d) + ' mm</strong> · FWA = Δ / (4 · TPC) = ' + mig(D_S) + ' / (4 · ' + f(TPC_S, 2) + ') = <strong>' + FWA + ' mm</strong><br>' +
      'Marca in mare: <strong>' + c.base + '</strong> (' + s.zona.nome + ', ' + nomePeriodo(s.periodo) + ')' +
      (c.dwa > 0.5 ? '<br>DWA = FWA · (1025 − ρ) / 25 = ' + FWA + ' · (1025 − ' + mig(s.rho * 1000) + ') / 25 = <strong>' + mig(c.dwa) + ' mm</strong> → si carica fino a <strong>' + c.sigla + '</strong>' : '') +
      '<br>Limite: ' + fs(c.limite, 0) + ' mm dalla S · acqua a ' + fs(c.livello, 0) + ' mm · ' + (c.margine < -0.5 ? '<span class="no">marca sommersa di ' + mig(-c.margine) + ' mm</span>' : 'margine <strong>' + mig(c.margine) + ' mm</strong>') +
      '<br>Bordo libero a MP = ' + mig(BLS) + ' − (' + fs(c.livello, 0) + ') = <strong>' + mig(c.bordo) + ' mm</strong>';
    var t = tela('lente'); if (t) disegnaLente(t.x, 0, 0, t.W, t.H, 1);
  }

  /* ---------- visore ---------- */
  var sel = 0;
  var BOT = L.righeBottoni([
    [['ps', '◀ Stiva', function () { sel = (sel + 2) % 3; }], ['ns', 'Stiva ▶', function () { sel = (sel + 1) % 3; }]],
    [['m1', '−100 t', function () { var q = STIVE[sel]; imposta(q.id, stato.q[q.id] - 100); }], ['p1', '+100 t', function () { var q = STIVE[sel]; imposta(q.id, stato.q[q.id] + 100); }]],
    [['ma', 'Mare', function () { acqua(RHO); }], ['do', 'Dolce', function () { acqua(1); }]],
    [['esci', 'Esci dal visore', function () { L.esci(); }, '#7a2330']]
  ], 640);
  function disegnaComandi(p) {
    var x = p.x, d = descrivi(), c = calc, q = STIVE[sel];
    L.fondoPannello(p);
    x.fillStyle = '#e6edf3'; x.font = '700 46px Bitter, serif'; x.textAlign = 'left'; x.textBaseline = 'alphabetic';
    x.fillText('Immersioni e marche', 40, 72);
    x.strokeStyle = d.c; x.lineWidth = 4; L.rr(x, 40, 96, 920, 62, 14); x.stroke();
    x.fillStyle = d.c; x.font = '700 25px Atkinson, sans-serif'; x.textBaseline = 'middle'; x.fillText(d.t, 60, 128);
    x.fillStyle = '#b8c7d4'; x.font = '24px Atkinson, sans-serif';
    L.righeTesto(x, d.frase, 920).slice(0, 3).forEach(function (r, i) { x.fillText(r, 40, 188 + i * 30); });
    x.fillStyle = '#f4b63f'; x.font = '700 32px Atkinson, sans-serif'; x.fillText('▸ ' + q.nome + ': ' + mig(stato.q[q.id]) + ' t', 40, 300);
    [['TA', f(c.TA, 2) + ' m'], ['TF', f(c.TF, 2) + ' m'], ['TRIM', fs(c.trim, 2) + ' m'], ['Marca', c.sigla]].forEach(function (r, i) {
      var cx = 40 + (i % 2) * 470, cy = 360 + Math.floor(i / 2) * 64;
      x.font = '25px Atkinson, sans-serif'; x.fillStyle = '#93a7ba'; x.fillText(r[0], cx, cy);
      x.font = '700 30px Atkinson, sans-serif'; x.fillStyle = '#e6edf3'; x.fillText(r[1], cx, cy + 30);
    });
    L.disegnaBottoni(p);
    p.tex.needsUpdate = true;
  }
  function disegnaGrafico(p) {
    var x = p.x, W = p.canvas.width, H = p.canvas.height;
    L.fondoPannello(p);
    x.fillStyle = '#e6edf3'; x.font = '700 40px Bitter, serif'; x.textAlign = 'left'; x.textBaseline = 'alphabetic';
    x.fillText('Scale dei pescaggi e pettine', 34, 62);
    disegnaLente(x, 24, 84, W - 48, H - 120, 2.6);
    p.tex.needsUpdate = true;
  }

  var HTML = [
    '<div class="stato" id="stato">—</div>',
    '<p class="frase nota vivo" id="frase"></p>',
    '<dl class="valori">',
    '<div><dt>T<sub>A</sub> (poppa)</dt><dd id="v-ta"></dd></div><div><dt>T<sub>F</sub> (prua)</dt><dd id="v-tf"></dd></div><div><dt>TRIM</dt><dd id="v-trim"></dd></div><div><dt>Bordo libero</dt><dd id="v-bl"></dd></div>',
    '</dl>',
    '<canvas class="lente-lab" id="lente"></canvas>',
    '<p class="nota">Numeri ogni 20 cm, alti 10 cm: la base indica il valore (slide 24 della lezione ' + LZ.dim + '). A destra il pettine della lezione ' + LZ.bordo + ', ingrandito: in ocra la marca in vigore.</p>',
    '<h2>Carico</h2>',
    '<div class="griglia-btn"><button data-sit="scarica">Nave scarica</button><button data-sit="poppa">Tutto a poppa</button><button data-sit="prua">Tutto a prua</button><button data-sit="uniforme">Uniforme</button></div>',
    STIVE.map(function (q) { return '<div class="cursore"><label for="c-' + q.id + '">' + q.nome + ' · X ' + q.X + ' m <output id="o-' + q.id + '"></output></label><input id="c-' + q.id + '" type="range" min="0" max="' + MAX + '" step="10"></div>'; }).join(''),
    '<h2>Dove e quando</h2>',
    '<div class="cursore"><label for="zona">Zona</label><select id="zona" class="btn">' + ZONE.map(function (z) { return '<option value="' + z.id + '">' + z.nome + '</option>'; }).join('') + '</select></div>',
    '<div class="cursore"><label for="periodo">Periodo</label><select id="periodo" class="btn">' + Array.apply(null, { length: 24 }).map(function (_, i) { return '<option value="' + i + '">' + nomePeriodo(i) + '</option>'; }).join('') + '</select></div>',
    '<div class="griglia-btn"><button data-rho="1.025">Mare 1025</button><button data-rho="1.01">Salmastra 1010</button><button data-rho="1">Dolce 1000</button></div>',
    '<div class="cursore"><label for="c-rho">Densità dell\'acqua <output id="o-rho"></output></label><input id="c-rho" type="range" min="1" max="1.025" step="0.001"></div>',
    '<h2>1 · Immersioni e assetto</h2><div class="riquadro" id="calc-a"></div>',
    '<h2>2 · Marche e bordo libero</h2><div class="riquadro" id="calc-m"></div>',
    '<details><summary>Come si calcola</summary><ul>',
    '<li><span class="formula">TRIM = T<sub>A</sub> − T<sub>F</sub></span>: positivo con la poppa più immersa, nullo «on even keel» (lezione ' + LZ.dim + ', slide 21). <span class="formula">T<sub>m</sub> = (T<sub>A</sub> + T<sub>F</sub>) / 2</span> (slide 22).</li>',
    '<li>Le marche si misurano dalla S: T e W a d = TS / 48, F a una FWA sopra la S, TF a d sopra la F, WNA 50 mm sotto la W per navi fino a 100 m (lezione ' + LZ.bordo + ', slide 18).</li>',
    '<li><span class="formula">FWA = Δ / (4 · TPC)</span> in mm; in acqua salmastra <span class="formula">DWA = FWA · (1025 − ρ) / 25</span> (slide 19). Zone e periodi dalle slide 26–29.</li>',
    '<li>La nave di esempio della slide 20 (90 m, TS = 6,00 m, bordo libero estivo 1200 mm) ha le misure dello scafo del libro. La sua FWA nella slide è 110 mm; quella dello scafo disegnato, dalla sua forma, è ' + FWA + ' mm.</li>',
    '<li>Non dalle slide: l\'assetto è calcolato dalla forma dello scafo (la spinta uguaglia il peso, il centro di carena sta sulla verticale del baricentro). Nave scarica dritta a 3 m e stive sotto le boccaporte del disegno: scelte per il laboratorio.</li>',
    '</ul></details>'
  ].join('\n');
  var LEGENDA = ['<span style="--c:#5B6B7C">carico</span>', '<span style="--c:#C9A227">AP, MP, FP · marca in vigore</span>', '<span style="--c:#3fa6dc">immersioni</span>'].join('');
  var GUIDA = [
    '<li><strong>Carico:</strong> tre stive; caricando a poppa o a prua la nave cambia assetto. Leggi T<sub>A</sub> e T<sub>F</sub> sulle scale della lente.</li>',
    '<li><strong>Dove e quando:</strong> scegli zona, periodo e acqua: il pettine mostra in ocra la marca fino a cui si può caricare.</li>',
    '<li><strong>Vista sul pettine:</strong> avvicinati al centro nave, sul fianco di dritta: le marche sono disegnate a grandezza vera.</li>',
    '<li><strong>Nel visore:</strong> scegli la stiva con le frecce, poi ±100 t; mare o acqua dolce.</li>'
  ].join('');

  L.registra({
    id: 'immersioni', lezione: String(LZ.dim), menu: 'Lezioni ' + LZ.dim + (LZ.bordo === LZ.dim + 1 ? '–' : ' e ') + LZ.bordo + ' · Immersioni, assetto e marche',
    titolo: 'Immersioni e marche', sottotitolo: 'TA, TF, TRIM, bordo libero e pettine',
    html: HTML, legenda: LEGENDA, guida: GUIDA, largo: true,
    bottoni: BOT, vrComandi: disegnaComandi, vrGrafico: disegnaGrafico,
    tocchi: 'trascina un carico in su o in giù per caricare o scaricare quella stiva',
    vistaIniziale: 'fianco', oltre: function (id) { return /^c-s\d$/.test(id) ? OLTRE : 0; },
    avvia: function () {
      creaSegni(); ricalcola(); sincronizza();
      STIVE.forEach(function (q, i) {
        var p0 = 0, az = L.trascina({
          priorita: 1,
          perno: function () { return blocchi[q.id].getWorldPosition(new THREE.Vector3()); },
          inizio: function () { p0 = stato.q[q.id]; sel = i; },
          muovi: function (dd) { imposta(q.id, p0 + dd.y * 200); }   // 1 m di trascinamento (in metri di nave) = 200 t
        });
        L.afferrabile([blocchi[q.id]], az);
        L.info(eti[q.id], function () { return q.nome + ': trascina in su per caricare, in giù per scaricare'; }, az);
      });
      L.info(eTA, function () { return 'TA: immersione sulla perpendicolare addietro AP (lezione ' + LZ.dim + ', slide 20)'; });
      L.info(eTF, function () { return 'TF: immersione sulla perpendicolare avanti FP (lezione ' + LZ.dim + ', slide 20)'; });
      L.info(pPettine, function () { return 'Pettine: marca in vigore ' + calc.sigla + ', margine ' + mig(calc.margine) + ' mm'; });
      STIVE.forEach(function (q) { $('c-' + q.id).addEventListener('input', function () { imposta(q.id, parseFloat($('c-' + q.id).value)); }); });
      $('c-rho').addEventListener('input', function () { acqua(Math.round(parseFloat($('c-rho').value) * 1000) / 1000); });
      $('zona').addEventListener('change', function () { stato.zona = ZONE.filter(function (z) { return z.id === $('zona').value; })[0]; ricalcola(); });
      $('periodo').addEventListener('change', function () { stato.periodo = parseInt($('periodo').value, 10); ricalcola(); });
      document.querySelectorAll('[data-sit]').forEach(function (b) { b.addEventListener('click', function () { situazione(b.dataset.sit); }); });
      document.querySelectorAll('[data-rho]').forEach(function (b) { b.addEventListener('click', function () { acqua(parseFloat(b.dataset.rho)); }); });
    },
    viste: {
      fianco: { z: L.Z_SEZ, yaw: -1.3, pitch: 0.16, r: 9.6, t: new THREE.Vector3(0, L.ACQUA_Y + 0.3, L.Z_SEZ) },
      pettine: { z: L.Z_SEZ, yaw: -Math.PI / 2, pitch: 0.04, r: 0.75, t: new THREE.Vector3(-0.63, L.ACQUA_Y + 0.02, L.Z_SEZ + (MP - Scafo.L / 2) * S) }
    },
    scena: aggiornaScena, dom: aggiornaDOM, passo: passo,
    ar: function () { var dd = descrivi(), e = $('ar-stato'); if (e) { e.textContent = dd.t; e.style.color = dd.c; } },
    verifica: {
      poppa: function (s) { return s.calc.trim > 0.05 && s.stato.q.s1 > s.stato.q.s3; },
      dritta: function (s) { return s.calc.carico >= 1000 && Math.abs(s.calc.trim) < 0.01 && !s.calc.affonda; },
      estiva: function (s) { return s.stato.zona.id === 'estiva' && s.stato.rho === RHO && s.calc.margine >= -0.5 && s.calc.margine <= 15; },
      dolce: function (s, mem) {
        if (s.stato.zona.id !== 'estiva') return false;
        if (s.stato.rho === 1 && s.calc.sigla === 'F' && s.calc.margine >= -0.5 && s.calc.margine <= 15) mem.f = s.calc.carico;
        return mem.f !== undefined && s.stato.rho === RHO && Math.abs(s.calc.carico - mem.f) < 1 && Math.abs(s.calc.livello) <= 20;
      },
      rosso: function (s) { return s.stato.zona.id === 'rosso' && s.stato.rho === RHO && s.calc.margine >= -0.5 && s.calc.margine <= 15; },
      leone: function (s) { return s.stato.zona.id === 'leone' && s.stato.periodo === 0 && s.stato.rho === RHO && s.calc.margine >= -0.5 && s.calc.margine <= 15; }
    },
    stato: function () { return { stato: stato, calc: calc, imposta: imposta, acqua: acqua, situazione: situazione, FWA: FWA, MARCA: MARCA, ricalcola: ricalcola }; }
  });
})();
