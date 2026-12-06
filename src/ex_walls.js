/* Τοίχοι αντιστήριξης – οι Ασκήσεις 1, 3 και 5 του τεύχους «Υποδειγματικές Ασκήσεις Φέρουσας Ικανότητας» (Δεκέμβριος 2026).
   Ίδια δεδομένα και ίδια βήματα με το τεύχος. Κάθε ενδιάμεσο στρογγυλεύεται όπως τυπώνεται και τα επόμενα βήματα
   χρησιμοποιούν τη στρογγυλεμένη τιμή, ώστε κάθε τυπωμένη πράξη να επαληθεύεται ακριβώς. */
'use strict';
var EX = [];
var GRP_W = 'Τοίχοι αντιστήριξης (λείος τοίχος, Rankine)';
var GC = 24;          // γc σκυροδέματος (kN/m³)
TEXSYM.xbar = '<i>x̄</i>';
var fmt0 = fmt;
fmt = function (x, d) { return fmt0(x, d).replace(/^-/, '−'); };   // αρνητικοί με «−» (U+2212)

/* ---------- βοηθητικά ---------- */
function rd(x, d) { var k = Math.pow(10, d); return Math.round(x * k + (x >= 0 ? 1e-7 : -1e-7)) / k; }   // στρογγύλευση όπως τυπώνεται
function nz(x, d) { var s = fmt(x, d); if (s.indexOf('.') >= 0) s = s.replace(/0+$/, '').replace(/\.$/, ''); return s; }  // χωρίς μηδενικά στο τέλος
/* πολυώνυμο: [[συντελεστής, μεταβλητή, δεκαδικά, σταθερά δεκαδικά;], …] -> «48.50L^2 + 135.8L − 61.14» */
function poly(list) {
  var s = '';
  list.forEach(function (t) {
    var c = t[0]; if (Math.abs(c) < 1e-12) return;
    var txt = (t[3] ? fmt(Math.abs(c), t[2]) : nz(Math.abs(c), t[2])) + (t[1] || '');
    s += s === '' ? (c < 0 ? '−' : '') + txt : (c < 0 ? ' − ' : ' + ') + txt;
  });
  return s || '0';
}
function sgnM(x, d) { return (x < 0 ? '−' : '+') + fmt(Math.abs(x), d); }
function dl(rows) { return '<dl class="given">' + rows.map(function (r) { return '<dt>' + r[0] + '</dt><dd>' + r[1] + '</dd>'; }).join('') + '</dl>'; }

/* Τομή τοίχου ΩΣ. Συντεταγμένες σε m: x από το μπροστινό άκρο Α του πέλματος, y προς τα πάνω από τη βάση.
   o = { H, tb, t, a, B, Lab: {L, B, H}, fill, found, foundType, W: [{k, x, y0, y1, lbl, side}], sa, sq, Pa: label, Pq: label,
         Ex: {z, lbl}, q: label, key: {x0, x1, h, lbl}, Pp: {h, sA, sB}, Bp: {x0, x1, lbl}, SV: {x, lbl}, O: bool, aria } */
function wallFig(o) {
  var top = o.q ? 74 : 50, s = Math.min(300 / o.B, 300 / o.H), x0 = 165;
  var X = function (x) { return x0 + x * s; };
  var a = o.a, t = o.t, tb = o.tb, B = o.B, H = o.H, xb = a + t;
  var tw = function (str) { var c = String(str).replace(/<[^>]*>/g, ''), sp = c.split(' ').length - 1; return (c.length - sp) * 7.2 + sp * 3.6; };   // πλάτος ετικέτας σε px (περίπου)
  // ωθήσεις στο κατακόρυφο επίπεδο από το άκρο του πέλματος
  var pmax = (o.sq || 0) + (o.sa || 0), ps = pmax > 0 ? 95 / pmax : 0, wq = (o.sq || 0) * ps, wa = (o.sa || 0) * ps, wT = wq + wa;
  var xr = X(B) + wT + 58;          // αρχή των βελών των συνισταμένων
  var Wd = Math.max(700, Math.ceil(xr + 14 + Math.max(o.sa ? tw(o.Pa) : 0, o.sq ? tw(o.Pq) : 0, o.Ex ? tw(o.Ex.lbl) : 0)));
  // διαστάσεις κάτω από τη βάση: πιο χαμηλά όταν υπάρχει βαθύ κλειδί
  var kd = o.key ? Math.max(o.key.h * s, 3) : 0, offBp = Math.max(52, o.key ? kd + 46 : 0), offB = o.Bp ? offBp + 28 : Math.max(80, o.key ? kd + 46 : 0);
  var yb = top + o.H * s, Hd = Math.round(yb + Math.max(118, offB + 38));
  var Y = function (y) { return yb - y * s; };
  var h = SVG.open(Wd, Hd, 'aria-label="' + (o.aria || 'Τοίχος αντιστήριξης ΩΣ') + '"');
  // έδαφος θεμελίωσης (σκουρότερο) και επίχωση (πάνω από την πτέρνα ως την άνω στάθμη του πέλματος, πίσω από το πέλμα ως τη βάση)
  h += SVG.soil(0, yb, Wd, Hd - yb, o.foundType || 'sand');
  if ((o.foundType || 'sand') === 'sand') h += SVG.rect(0, yb, Wd, Hd - yb, '', 'fill="var(--soil-2)" opacity=".35"');
  h += SVG.soil(X(xb), Y(H), X(B) - X(xb), Y(tb) - Y(H), 'sand') + SVG.soil(X(B), Y(H), Wd - X(B), yb - Y(H), 'sand');
  h += SVG.ground(8, X(0) - 2, yb, 'left');
  h += SVG.ground(X(xb), Wd - 8, Y(H), 'right');
  // τοίχος (και κλειδί, με υπόστρωμα ώστε το αχνό κλειδί να μη μοιάζει με έδαφος)
  h += '<g data-k="wall">' + SVG.rect(X(0), Y(tb), B * s, tb * s, 'conc') + SVG.rect(X(a), Y(H), t * s, (H - tb) * s, 'conc') + '</g>';
  if (o.key) {
    var kx0 = X(o.key.x0), kw = (o.key.x1 - o.key.x0) * s;
    h += SVG.rect(kx0, Y(0), kw, kd, '', 'fill="var(--panel-2)"') +
      '<g data-k="key">' + SVG.rect(kx0, Y(0), kw, kd, 'conc') +
      SVG.label(kx0 + kw / 2, Y(0) + kd + 16, 'κλειδί', 'lbl-muted') +
      (o.key.lbl ? SVG.dim(X(o.key.x1), Y(0), X(o.key.x1), Y(0) + kd, '', X(B) + 12 - X(o.key.x1)) + SVG.label(X(B) + 18, Y(0) + kd / 2 + 5, o.key.lbl, 'math', 'start') : '') + '</g>';
  }
  h += SVG.line(X(B), Y(H), X(B), Y(0), 'thin dash', 'opacity=".7"');
  if (o.sq) {
    h += '<g data-k="Pq">' + SVG.pressure(X(B), Y(H), Y(0), wq, wq, 1, 'load-fill', '', 6) +
      SVG.label(X(B) + wq + 4, Y(H) + 16, 'K<tspan dy="4" font-size="10">a</tspan><tspan dy="-4">·q</tspan>', 'lbl-load', 'start') +
      SVG.arrow(xr, Y(H / 2), X(B) + 4, Y(H / 2), 'load', '', 3.5) + SVG.label(xr + 4, Y(H / 2) + 5, o.Pq, 'lbl-load math', 'start') + '</g>';
  }
  if (o.sa) {
    h += '<g data-k="Pa">' + SVG.pressure(X(B) + wq, Y(H), Y(0), 0, wa, 1, 'load-fill', '', 5) +
      SVG.label(X(B) + wT + 4, Y(0) + 15, tsub('σ', 'a') + ' = ' + fmt(o.sa, 1) + ' kPa', 'lbl-load', 'start') +
      SVG.arrow(xr, Y(H / 3), X(B) + 4, Y(H / 3), 'load', '', 3.5) + SVG.label(xr + 4, Y(H / 3) + 5, o.Pa, 'lbl-load math', 'start') + '</g>';
  }
  // ετικέτα επίχωσης: χαμηλότερα όταν υπάρχει επιφόρτιση ή όταν η Eₓ είναι κοντά στην επιφάνεια
  var fy = Y(H) + (o.q ? 40 : 20);
  if (o.Ex) {
    var ye = Y(o.Ex.z), yl = ye, yPa = Y(H / 3);
    if (o.sa && Math.abs(ye - yPa) < 18) yl = ye <= yPa ? yPa - 18 : yPa + 18;   // να μην ακουμπά την ετικέτα της Pa
    if (ye - Y(H) < 16) yl = Y(H) - 13;                                          // στην κορυφή: η ετικέτα πάνω από την επιφάνεια
    else if (Math.abs(yl + 5 - fy) < 16) fy = yl + 23;
    h += '<g data-k="Ex">' + SVG.arrow(xr, ye, X(xb) + 4, ye, 'load', '', 3.5) + SVG.label(xr + 4, yl + 5, o.Ex.lbl, 'lbl-load math', 'start') + '</g>';
  }
  if (o.q) h += SVG.udl(X(xb), Wd - 24, Y(H), 30, o.q, 'data-k="q"');
  // βάρη
  (o.W || []).forEach(function (w) {
    var ym = (Y(w.y0) + Y(w.y1)) / 2;
    // w.xmax: όριο δεξιά (το άκρο της πτέρνας)· αν η ετικέτα δεν χωρά, μπαίνει πάνω από την ουρά του βέλους
    var lblW = w.xmax !== undefined && w.side !== 'left' && X(w.xmax) - X(w.x) - 9 < tw(w.lbl) + 4 ? SVG.label(X(w.x), Y(w.y0) - 6, w.lbl, 'math') :
      SVG.label(X(w.x) + (w.side === 'left' ? -9 : 9), ym + 5, w.lbl, 'math', w.side === 'left' ? 'end' : 'start');
    h += '<g data-k="' + w.k + '">' + SVG.arrow(X(w.x), Y(w.y0), X(w.x), Y(w.y1), 'weight', '', 3) + lblW + '</g>';
  });
  // παθητική αντίσταση μπροστά από το κλειδί (από το Α ως το Β)
  if (o.Pp && o.Pp.h > 0) {
    var hp = o.Pp.h, wA = 34, wB = 34 * o.Pp.sB / o.Pp.sA, yc = Y(-hp / 2);
    h += '<g data-k="Pp">' + SVG.pressure(X(0), Y(0), Y(-hp), wA, wB, -1, 'fill-green', '', 0) +
      SVG.arrow(X(0) - wB - 46, yc, X(0) - 4, yc, 'fg', '', 3) + SVG.label(X(0) - wB - 50, yc + 5, tsub('P', 'p'), 'math', 'end') +
      SVG.point(X(0), Y(-hp), 'B', -16, 16) + '</g>';
  }
  // συνισταμένη των κατακόρυφων
  if (o.SV) h += '<g data-k="SV">' + SVG.arrow(X(o.SV.x), Y(tb + Math.min(1.6, 0.35 * H)), X(o.SV.x), Y(0) - 3, 'fg', '', 4.5) +
    SVG.label(X(o.SV.x) + 9, Y(tb + Math.min(1.2, 0.27 * H)), o.SV.lbl || 'ΣV', 'math', 'start') + '</g>';
  // σημεία
  h += '<g data-k="A">' + SVG.point(X(0), Y(0), 'A', -18, o.Pp ? -6 : 18) + '</g>';
  if (o.O) h += '<g data-k="O">' + SVG.point(X(B / 2), Y(0), 'O', -5, 22) + '</g>';
  // διαστάσεις
  h += SVG.dim(X(0) - 26, Y(0), X(0) - 26, Y(H), o.Lab.H, -44);
  // πάχος κορμού: με επιφόρτιση αριστερά, ώστε να μην ακουμπά το πρώτο βέλος της q
  h += o.q ? SVG.label(X(xb) - 7, Y(H) - 7, nz(t, 2), 'lbl-muted', 'end') : SVG.label(X(a + t / 2), Y(H) - 7, nz(t, 2), 'lbl-muted');
  if (a > 0.01) h += SVG.dim(X(0), Y(tb), X(a), Y(tb), nz(a, 2), -12);
  // L: σύντομη ετικέτα όταν δεν χωρά· μακριά από το βέλος ΣV όταν χωρά δίπλα του
  var lx1 = X(xb), lx2 = X(B), lab = o.Lab.L, lw = tw(lab), lcx = (lx1 + lx2) / 2;
  if (lx2 - lx1 < lw + 6 && o.Lab.Ls) { lab = o.Lab.Ls; lw = tw(lab); }
  if (o.SV) {
    var xs = X(o.SV.x);
    if (xs > lx1 && xs < lx2 && Math.abs(xs - lcx) < lw / 2 + 8) { if (xs - lx1 >= lw + 16) lcx = (lx1 + xs) / 2; else if (lx2 - xs >= lw + 16) lcx = (xs + lx2) / 2; }
  }
  h += '<g data-k="L">' + SVG.dim(lx1, Y(tb), lx2, Y(tb), '', -12) + SVG.label(lcx, Y(tb) - 17, lab, 'math') + '</g>';
  h += '<g data-k="Bdim">' + SVG.dim(X(0), Y(0), X(B), Y(0), o.Lab.B, offB) + '</g>';
  if (o.Bp) {   // B′: η ετικέτα κάτω από τη γραμμή της, μετατοπισμένη ώστε να μην περνά τις γραμμές του B
    var bw = tw(o.Bp.lbl), bc = Math.min(Math.max((X(o.Bp.x0) + X(o.Bp.x1)) / 2, X(0) + 6 + bw / 2), X(B) - 6 - bw / 2);
    h += '<g data-k="Bp">' + SVG.dim(X(o.Bp.x0), Y(0), X(o.Bp.x1), Y(0), '', offBp) + SVG.label(bc, Y(0) + offBp + 15, o.Bp.lbl, 'math') + '</g>';
  }
  // ετικέτες εδαφών
  h += SVG.label(Wd - 12, fy, o.fill, '', 'end');
  if (o.found) h += SVG.label(Wd - 12, Hd - 12, o.found, '', 'end');
  return h + SVG.close();
}
function wlab(i) { return tsub('W', String(i)); }

/* ===================== Άσκηση 1 ===================== */
EX.push({
  id: 'w1', num: 1, group: GRP_W, source: 'Άσκηση 1 του τεύχους',
  title: 'Μήκος πέλματος L ώστε να μην υπάρχει εκκεντρότητα στη βάση τοίχου',
  tags: ['Τοίχος ΩΣ', 'Ενεργητικές ωθήσεις', 'Εκκεντρότητα'],
  statement: p('Για τον τοίχο αντιστήριξης ΩΣ του σχήματος να υπολογίσετε τη διάσταση ' + m('L') + ' ώστε να μην εμφανίζεται εκκεντρότητα στη βάση του τοίχου. Ο τοίχος να θεωρηθεί λείος.') +
    '<ul><li>Αμμοχάλικο: ' + m('φ = 34.5°,\\; γ = 17\\unit{kN/m³}') + '</li><li>Σκυρόδεμα: ' + m('γ_c = 24\\unit{kN/m³}') + '</li><li>Κορμός 0.4 m, πέλμα πάχους 0.5 m, προεξοχή εμπρός 1.0 m, ύψος ' + m('H = 5.5\\unit{m}') + '</li></ul>' +
    p('<b>Διαδικασία:</b> κατακόρυφες δυνάμεις → ροπές ως προς το σημείο Α (άκρο πέλματος) → απαίτηση ' + m('\\frac{ΣM_A}{ΣV} = \\frac{B}{2}') + ' (ισοδύναμα ' + m('ΣM_O = 0') + ' ως προς το μέσο της βάσης).'),
  givens: [
    { key: 'H', label: 'Ύψος τοίχου H', unit: 'm', value: 5.5, min: 3, max: 9, step: 0.1, dec: 1 },
    { key: 'phi', label: 'Γωνία τριβής φ', unit: '°', value: 34.5, min: 25, max: 42, step: 0.5, dec: 1 },
    { key: 'g', label: 'Ειδικό βάρος εδάφους γ', unit: 'kN/m³', value: 17, min: 14, max: 22, step: 0.5, dec: 1 },
    { key: 't', label: 'Πάχος κορμού', unit: 'm', value: 0.4, min: 0.25, max: 1, step: 0.05, dec: 2 },
    { key: 'a', label: 'Προεξοχή εμπρός (πόδι)', unit: 'm', value: 1.0, min: 0, max: 3, step: 0.1, dec: 1 }
  ],
  compute: function (q) {
    var tb = 0.5, b0 = rd(q.a + q.t, 2);
    var W1 = rd((q.H - tb) * GC * q.t, 1), x1 = rd(q.a + q.t / 2, 2), M1 = rd(W1 * x1, 2);
    var c2 = rd(GC * tb, 2), c20 = rd(c2 * b0, 2);                 // W2 = c2 L + c20
    var c3 = rd((q.H - tb) * q.g, 1);                               // W3 = c3 L
    var Ka = rd(GEO.Ka(q.phi), 3), sa = rd(Ka * q.g * q.H, 1), Pa = rd(0.5 * sa * q.H, 1), za = rd(q.H / 3, 3), Ma = rd(Pa * za, 1);
    var m2a = rd(c2 / 2, 2), m1a = rd((c2 * b0 + c20) / 2, 2), m0a = rd(c20 * b0 / 2, 2);   // ροπή W2
    var m2b = rd(c3 / 2, 2), m1b = rd(c3 * b0, 2);                                          // ροπή W3
    var v1 = rd(c2 + c3, 2), v0 = rd(W1 + c20, 2);                                           // ΣV = v1 L + v0
    var m2 = rd(m2a + m2b, 2), m1 = rd(m1a + m1b, 2), m0 = rd(M1 + m0a - Ma, 2);             // ΣM_A = m2 L² + m1 L + m0
    // (b0 + L)(v1 L + v0) = 2 (m2 L² + m1 L + m0): v1 = 2 m2, οι όροι L² απαλείφονται
    var lhs1 = rd(v1 * b0 + v0, 2), lhs0 = rd(b0 * v0, 2), rhs1 = rd(2 * m1, 2), rhs0 = rd(2 * m0, 2);
    var den = rd(rhs1 - lhs1, 2), num = rd(lhs0 - rhs0, 2), L = num / den, ok = isFinite(L) && L > 0;
    var Lr = ok ? rd(L, 2) : 0, B = rd(b0 + Lr, 2);
    var SV = rd(v1 * Lr + v0, 1), SM = rd(m2 * Lr * Lr + m1 * Lr + m0, 1), xbar = rd(SM / SV, 2);
    return { tb: tb, b0: b0, W1: W1, x1: x1, M1: M1, c2: c2, c20: c20, c3: c3, Ka: Ka, sa: sa, Pa: Pa, za: za, Ma: Ma, m2a: m2a, m1a: m1a, m0a: m0a, m2b: m2b, m1b: m1b,
      v1: v1, v0: v0, m2: m2, m1: m1, m0: m0, lhs1: lhs1, lhs0: lhs0, rhs1: rhs1, rhs0: rhs0, den: den, num: num, L: L, Lr: Lr, ok: ok, B: B, SV: SV, SM: SM, xbar: xbar };
  },
  figure: function (q, r, step) {
    var L = r.ok ? r.Lr : 1.0, B = r.b0 + L, tb = r.tb, H = q.H, xb = r.b0;
    return wallFig({
      H: H, tb: tb, t: q.t, a: q.a, B: B, aria: 'Τοίχος ΩΣ με τα βάρη, την ενεργητική ώθηση και τη διάσταση L',
      Lab: { H: 'H = ' + fmt(H, 1) + ' m', L: r.ok ? 'L = ' + fmt(r.Lr, 2) + ' m' : 'L = ;', Ls: 'L', B: 'B = ' + nz(r.b0, 2) + ' + L = ' + (r.ok ? fmt(r.B, 2) + ' m' : ';') },
      fill: 'Αμμοχάλικο: φ = ' + nz(q.phi, 1) + '°, γ = ' + nz(q.g, 1) + ' kN/m³', sa: r.sa, Pa: tsub('P', 'a') + ' (H/3)',
      W: [{ k: 'W1', x: q.a + q.t / 2, y0: tb + 0.8 * (H - tb), y1: tb + 0.45 * (H - tb), lbl: wlab(1), side: 'left' },
        { k: 'W3', x: xb + L / 2, y0: tb + 0.8 * (H - tb), y1: tb + 0.45 * (H - tb), lbl: wlab(3), xmax: B },
        { k: 'W2', x: B / 2 + 0.12 * B, y0: tb / 2, y1: -0.85 * Math.min(1, H / 5), lbl: wlab(2) }],
      SV: step >= 4 && r.ok ? { x: B / 2, lbl: 'ΣV (e = 0)' } : null, O: true
    });
  },
  figcap: 'Λείος τοίχος: η ενεργητική ώθηση λαμβάνεται στο κατακόρυφο επίπεδο που περνά από το άκρο του πέλματος, το έδαφος πάνω από το πέλμα (W₃) λογίζεται ως βάρος.',
  quick: function (q, r) {
    return dl([[m('K_a'), fmt(r.Ka, 3)], [m('σ_a') + ' (βάση)', fmt(r.sa, 1) + ' kPa'], [m('P_a'), fmt(r.Pa, 1) + ' kN/m'],
      [m('ΣV'), r.ok ? fmt(r.SV, 1) + ' kN/m' : '–'], [m('L'), r.ok ? '<b>' + fmt(r.Lr, 2) + ' m</b>' : '–'], [m('B'), r.ok ? fmt(r.B, 2) + ' m' : '–']]);
  },
  steps: [
    { title: 'Κατακόρυφες δυνάμεις (ανά τρέχον μέτρο)', hl: ['W1', 'W2', 'W3', 'wall'], body: function (q, r) {
      return p('Τρία βάρη: κορμός ' + m('W_1') + ', πέλμα ' + m('W_2') + ', επίχωση πάνω από το πέλμα ' + m('W_3') + '. Τα ' + m('W_2') + ', ' + m('W_3') + ' εξαρτώνται από το άγνωστο ' + m('L') + '.') +
        eqs([['W_1 = (H − 0.5)\\,γ_c\\,' + nz(q.t, 2) + ' = (' + fmt(q.H, 1) + ' − 0.5)\\times 24\\times' + nz(q.t, 2) + ' = \\hl{' + fmt(r.W1, 1) + '\\unit{kN}}', 'κορμός'],
          ['W_2 = (' + nz(r.b0, 2) + ' + L)\\,γ_c\\,0.5 = ' + poly([[r.c2, 'L', 2], [r.c20, '', 2]]), 'πέλμα'],
          ['W_3 = (H − 0.5)\\,γ\\,L = ' + fmt(r.c3, 1) + '\\,L', 'επίχωση πάνω από το πέλμα']]);
    } },
    { title: 'Συντελεστής ενεργητικών ωθήσεων', hl: ['Pa'], body: function (q, r) {
      return eqs([['K_a = \\tan^2\\left(45° − \\frac{φ}{2}\\right) = \\tan^2(' + nz(45 - q.phi / 2, 2) + '°) = \\hl{' + fmt(r.Ka, 3) + '}', 'Rankine, λείος τοίχος, οριζόντια επιφάνεια']]);
    } },
    { title: 'Ενεργητική τάση και ώθηση', hl: ['Pa'], body: function (q, r) {
      return p('Τριγωνική κατανομή: μηδέν στην επιφάνεια, μέγιστη στη βάση. Η συνισταμένη ' + m('P_a') + ' στο ' + m('H/3') + ' από τη βάση.') +
        eqs([['σ_a = K_a\\,γ\\,H = ' + fmt(r.Ka, 3) + '\\times' + nz(q.g, 1) + '\\times' + fmt(q.H, 1) + ' = \\hl{' + fmt(r.sa, 1) + '\\unit{kPa}}'],
          ['P_a = \\frac{1}{2}\\,σ_a\\,H = \\frac{1}{2}\\times' + fmt(r.sa, 1) + '\\times' + fmt(q.H, 1) + ' = \\hl{' + fmt(r.Pa, 1) + '\\unit{kN/m}}', 'στο ύψος H/3 = ' + fmt(r.za, 3) + ' m']]);
    } },
    { title: 'Ροπές ως προς το σημείο Α', hl: ['W1', 'W2', 'W3', 'Pa', 'A'], body: function (q, r) {
      return p('Οι μοχλοβραχίονες μετρώνται από το μπροστινό άκρο Α. Τα βάρη δίνουν ροπές ευστάθειας (+), η ' + m('P_a') + ' ροπή ανατροπής (−).') +
        table(['Δύναμη', 'Τιμή (kN)', 'Μοχλοβραχίονας (m)', 'Ροπή ως προς Α (kNm)'], [
          [m('W_1'), fmt(r.W1, 1), fmt(r.x1, 2), '+' + nz(r.M1, 2)],
          [m('W_2'), m(poly([[r.c2, 'L', 2], [r.c20, '', 2]])), m('\\frac{' + nz(r.b0, 2) + ' + L}{2}'), m('+(' + poly([[r.m2a, 'L^2', 2], [r.m1a, 'L', 2], [r.m0a, '', 2]]) + ')')],
          [m('W_3'), m(fmt(r.c3, 1) + 'L'), m(nz(r.b0, 2) + ' + \\frac{L}{2}'), m('+(' + poly([[r.m2b, 'L^2', 2, true], [r.m1b, 'L', 1, true]]) + ')')],
          [m('P_a'), fmt(r.Pa, 1), fmt(r.za, 3), '−' + fmt(r.Ma, 1)]]) +
        eqs([['ΣV = ' + poly([[r.v1, 'L', 1, true], [r.v0, '', 2]])], ['ΣM_A = ' + poly([[r.m2, 'L^2', 2, true], [r.m1, 'L', 2], [r.m0, '', 2]])]]);
    } },
    { title: 'Συνθήκη μηδενικής εκκεντρότητας → L', hl: ['SV', 'O', 'L', 'Bdim'], body: function (q, r) {
      var h = p('Η συνισταμένη των κατακόρυφων δυνάμεων πρέπει να περνά από το μέσο της βάσης: ' + m('e = 0') + '. Η απόστασή της από το Α ισούται τότε με ' + m('B/2') + ':') +
        eqs([['\\frac{ΣM_A}{ΣV} = \\frac{B}{2} = \\frac{' + nz(r.b0, 2) + ' + L}{2}\\;\\Rightarrow\\;(' + nz(r.b0, 2) + ' + L)\\,ΣV = 2\\,ΣM_A'],
          ['(' + nz(r.b0, 2) + ' + L)(' + poly([[r.v1, 'L', 1, true], [r.v0, '', 2]]) + ') = 2\\,(' + poly([[r.m2, 'L^2', 2, true], [r.m1, 'L', 2], [r.m0, '', 2]]) + ')'],
          [poly([[r.v1, 'L^2', 1, true], [r.lhs1, 'L', 2], [r.lhs0, '', 2]]) + ' = ' + poly([[r.v1, 'L^2', 1, true], [r.rhs1, 'L', 2], [r.rhs0, '', 2]]), 'οι όροι L² απαλείφονται, γραμμική εξίσωση']]);
      // e(L) = (den·L − num) / (2ΣV): για L = 0 η συνισταμένη είναι μπροστά από το μέσο αν num > 0, και η πτέρνα την πηγαίνει προς τα πίσω μόνο αν den > 0
      if (!r.ok) return h + eqs([[fmt(r.den, 1) + '\\,L = ' + fmt(r.num, 1) + '\\;\\Rightarrow\\;L = ' + fmt(r.L, 2) + '\\unit{m}']]) +
        note('Δεν υπάρχει θετική λύση. ' + (r.num > 0 ?
          'Η συνισταμένη περνά μπροστά από το μέσο της βάσης, και όσο μεγαλώνει η πτέρνα ' + m('L') + ' απομακρύνεται ακόμη περισσότερο από αυτό: το βάρος του κορμού βρίσκεται πολύ κοντά στο Α. Αυξήστε την προεξοχή εμπρός.' :
          'Ακόμη και χωρίς πτέρνα η συνισταμένη περνά πίσω από το μέσο της βάσης, και η πτέρνα τη μετακινεί ακόμη πιο πίσω. Μειώστε την προεξοχή εμπρός ή αυξήστε το ύψος.'));
      return h + eqs([[fmt(r.den, 1) + '\\,L = ' + fmt(r.num, 1) + '\\;\\Rightarrow\\;L = \\hl{' + fmt(r.Lr, 2) + '\\unit{m}},\\quad B = ' + fmt(r.B, 2) + '\\unit{m}']]) +
        note('<b>Έλεγχος.</b> Με ' + m('L = ' + fmt(r.Lr, 2) + '\\unit{m}') + ': ' + m('ΣV = ' + fmt(r.SV, 1) + '\\unit{kN/m}') + ', ' + m('ΣM_A = ' + fmt(r.SM, 1) + '\\unit{kNm}') + ', ' +
          m('ΣM_A/ΣV = ' + fmt(r.xbar, 2) + '\\unit{m}') + ' = ' + m('B/2') + '.');
    } }
  ],
  result: function (q, r) {
    if (!r.ok) return p('Δεν υπάρχει θετικό L για e = 0 με αυτά τα δεδομένα.');
    return '<div class="big">' + m('L = ' + fmt(r.Lr, 2) + '\\unit{m}') + '</div>' + p('Με ' + m('L = ' + fmt(r.Lr, 2) + '\\unit{m}') + ' η συνισταμένη των φορτίων περνά από το μέσο της βάσης (πλάτος ' + m('B = ' + fmt(r.B, 2) + '\\unit{m}') + '), άρα η τάση εδάφους είναι ομοιόμορφη.');
  }
});

/* ===================== Άσκηση 3 ===================== */
EX.push({
  id: 'w3', num: 3, group: GRP_W, source: 'Άσκηση 3 του τεύχους',
  title: 'Τοίχος με σεισμική δύναμη: μήκος L, ασφάλεια ολίσθησης και διατμητικό κλειδί',
  tags: ['Τοίχος ΩΣ', 'Ολίσθηση', 'Παθητικές ωθήσεις', 'Σεισμός'],
  statement: p('Για τον τοίχο του σχήματος (ύψος 4 m, κορμός 0.5 m, πέλμα 0.5 m, προεξοχή εμπρός 0.7 m, αμμοχάλικο ' + m('φ = 36.5°,\\; γ = 18\\unit{kN/m³}') + ', σκυρόδεμα ' + m('γ_c = 24\\unit{kN/m³}') + ') να υπολογίσετε:') +
    '<ol><li>Το μήκος ' + m('L') + ' ώστε η εκκεντρότητα στη βάση να είναι μηδενική, αγνοώντας το κλειδί και το σεισμικό φορτίο ' + m('E_x') + '.</li>' +
    '<li>Τον συντελεστή ασφαλείας έναντι ολίσθησης επί του ενεργού πλάτους ' + m('B′') + ', με το σεισμικό φορτίο ' + m('E_x = 61.5\\unit{kN/m}') + ' (2 m πάνω από τη βάση) και τη ροπή που προκαλεί. Χωρίς κλειδί.</li>' +
    '<li>Το ύψος ' + m('h') + ' του διατμητικού κλειδιού ώστε ' + m('FS_{ολ} = 2') + '.</li></ol>' +
    p('Έδαφος θεμελίωσης: αστράγγιστη διατμητική αντοχή ' + m('c_u = 40\\unit{kPa}') + ' (' + m('φ_u = 0') + ').'),
  givens: [
    { key: 'H', label: 'Ύψος τοίχου H', unit: 'm', value: 4.0, min: 3, max: 7, step: 0.1, dec: 1 },
    { key: 'phi', label: 'Γωνία τριβής επίχωσης φ', unit: '°', value: 36.5, min: 28, max: 42, step: 0.5, dec: 1 },
    { key: 'g', label: 'Ειδικό βάρος εδάφους γ', unit: 'kN/m³', value: 18, min: 15, max: 22, step: 0.5, dec: 1 },
    { key: 'Ex', label: 'Σεισμική δύναμη Eₓ', unit: 'kN/m', value: 61.5, min: 0, max: 150, step: 0.5, dec: 1 },
    { key: 'zE', label: 'Ύψος εφαρμογής της Eₓ', unit: 'm', value: 2.0, min: 0.5, max: 4, step: 0.1, dec: 1 },
    { key: 'cu', label: 'Αντοχή εδάφους θεμελίωσης c<sub>u</sub>', unit: 'kPa', value: 40, min: 10, max: 120, step: 1, dec: 0 },
    { key: 'FSr', label: 'Απαιτούμενος FS ολίσθησης', unit: '', value: 2.0, min: 1.2, max: 3, step: 0.1, dec: 1 }
  ],
  compute: function (q) {
    var tb = 0.5, t = 0.5, a = 0.7, b0 = rd(a + t, 2), zE = Math.min(q.zE, q.H);
    var W1 = rd((q.H - tb) * GC * t, 1), x1 = rd(a + t / 2, 2), M1 = rd(W1 * x1, 1);
    var c2 = rd(GC * tb, 2), c3 = rd((q.H - tb) * q.g, 1);           // W2 = c2 (b0 + L), W3 = c3 L
    var Ka = rd(GEO.Ka(q.phi), 3), sa = rd(q.g * q.H * Ka, 1), Pa = rd(0.5 * sa * q.H, 1), za = rd(q.H / 3, 3), Ma = rd(Pa * za, 1);
    // (α) ΣV = v1 L + v0, ΣM_A = m2 L² + m1 L + m0
    var w2b = rd(c2 / 2, 2), m1W3 = rd(c3 * b0, 2), m2W3 = rd(c3 / 2, 2);
    var v1 = rd(c2 + c3, 2), v0 = rd(c2 * b0 + W1, 2);
    var m2 = rd(w2b + m2W3, 2), m1 = rd(w2b * 2 * b0 + m1W3, 2), m0 = rd(M1 + w2b * b0 * b0 - Ma, 2);
    var lhs1 = rd(v1 * b0 + v0, 2), lhs0 = rd(b0 * v0, 2), rhs1 = rd(2 * m1, 2), rhs0 = rd(2 * m0, 2);
    var den = rd(rhs1 - lhs1, 2), num = rd(lhs0 - rhs0, 2), L = num / den, okL = isFinite(L) && L > 0.05;
    var Lx = okL ? rd(L, 2) : 0.1, Ls = okL ? Math.max(0.1, rd(L, 1)) : 0.1, B = rd(b0 + Ls, 2);
    var SV = rd(v1 * Ls + v0, 1), SM = rd(m2 * Ls * Ls + m1 * Ls + m0, 1);
    // (β) εκκεντρότητα με την Eₓ
    var MEx = rd(q.Ex * zE, 1), xbar = rd((SM - MEx) / SV, 3), e0 = rd(xbar - B / 2, 2), Bp = rd(B - 2 * Math.abs(e0), 2), inside = Bp > 0.05;
    var R = rd(q.cu * Bp, 1), Fx = rd(Pa + q.Ex, 1), FS = inside ? rd(R / Fx, 2) : 0;
    // (γ) κλειδί
    var sv = inside ? rd(SV / Bp, 1) : 0, spA = rd(sv + 2 * q.cu, 1), sp2 = rd(2 * spA, 1);
    var cA = rd(q.g / 2, 2), cC = rd(R - q.FSr * Fx, 1), need = inside && cC < 0;
    var hx = need ? (-spA + Math.sqrt(spA * spA - 4 * cA * cC)) / (2 * cA) : 0, hk = rd(hx, 2), Pp = need ? rd(-cC, 1) : 0, spB = rd(spA + q.g * hk, 1);
    return { tb: tb, t: t, a: a, b0: b0, zE: zE, W1: W1, x1: x1, M1: M1, c2: c2, c3: c3, Ka: Ka, sa: sa, Pa: Pa, za: za, Ma: Ma, w2b: w2b, m1W3: m1W3, m2W3: m2W3,
      v1: v1, v0: v0, m2: m2, m1: m1, m0: m0, lhs1: lhs1, lhs0: lhs0, rhs1: rhs1, rhs0: rhs0, den: den, num: num, L: L, okL: okL, Lx: Lx, Ls: Ls, B: B, SV: SV, SM: SM,
      MEx: MEx, xbar: xbar, e0: e0, Bp: Bp, inside: inside, R: R, Fx: Fx, FS: FS, sv: sv, spA: spA, sp2: sp2, cA: cA, cC: cC, need: need, hk: hk, Pp: Pp, spB: spB };
  },
  figure: function (q, r, step) {
    var B = r.B, tb = r.tb, H = q.H, all = step < 0, kx0 = rd(0.7 * B, 2);
    var showKey = (all || step >= 5) && r.need, showBp = (all || step >= 3) && r.inside;
    var bp = r.e0 <= 0 ? { x0: 0, x1: r.Bp } : { x0: B - r.Bp, x1: B };
    return wallFig({
      H: H, tb: tb, t: r.t, a: r.a, B: B, foundType: 'clay', aria: 'Τοίχος ΩΣ με σεισμική δύναμη, ενεργό πλάτος B′ και διατμητικό κλειδί',
      Lab: { H: 'H = ' + fmt(H, 1) + ' m', L: 'L = ' + fmt(r.Ls, 2) + ' m', Ls: 'L', B: 'B = ' + nz(r.b0, 2) + ' + L = ' + fmt(B, 2) + ' m' },
      fill: 'Αμμοχάλικο: φ = ' + nz(q.phi, 1) + '°, γ = ' + nz(q.g, 1) + ' kN/m³', found: 'Άργιλος: ' + tsub('c', 'u') + ' = ' + nz(q.cu, 0) + ' kPa, ' + tsub('φ', 'u') + ' = 0',
      sa: r.sa, Pa: tsub('P', 'a') + ' (H/3)', Ex: q.Ex > 0 ? { z: r.zE, lbl: tsub('E', 'x') + ' = ' + fmt(q.Ex, 1) + ' kN/m' } : null,
      W: [{ k: 'W1', x: r.a + r.t / 2, y0: tb + 0.8 * (H - tb), y1: tb + 0.45 * (H - tb), lbl: wlab(1), side: 'left' },
        { k: 'W3', x: r.b0 + r.Ls / 2, y0: tb + 0.8 * (H - tb), y1: tb + 0.45 * (H - tb), lbl: wlab(3), xmax: B },
        { k: 'W2', x: 0.42 * B, y0: tb / 2, y1: -0.5, lbl: wlab(2) }],
      key: showKey ? { x0: kx0, x1: rd(kx0 + 0.3, 2), h: r.hk, lbl: 'h = ' + fmt(r.hk, 2) + ' m' } : null,
      Pp: showKey ? { h: r.hk, sA: r.spA, sB: r.spB } : null,
      Bp: showBp ? { x0: bp.x0, x1: bp.x1, lbl: 'B′ = B − 2|e| = ' + fmt(r.Bp, 2) + ' m' } : null,
      SV: step === 2 ? { x: B / 2, lbl: 'ΣV (e = 0)' } : (step >= 3 && r.inside ? { x: r.xbar, lbl: 'ΣV' } : null)
    });
  },
  figcap: 'Η σεισμική δύναμη E<sub>x</sub> δρα στο ύψος που ορίζει ο δρομέας (στο τεύχος 2 m πάνω από τη βάση). Η παθητική αντίσταση P<sub>p</sub> κινητοποιείται μπροστά από το κλειδί (από το Α ως το Β).',
  quick: function (q, r) {
    return dl([[m('K_a'), fmt(r.Ka, 3)], [m('P_a'), fmt(r.Pa, 1) + ' kN/m'], [m('L'), r.okL ? fmt(r.Lx, 2) + ' ≈ <b>' + fmt(r.Ls, 1) + ' m</b>' : '–'],
      [m('B′'), r.inside ? fmt(r.Bp, 2) + ' m' : 'ανατροπή'], [m('FS_{ολ}') + ' (χωρίς κλειδί)', r.inside ? '<b>' + fmt(r.FS, 2) + '</b>' : '–'],
      [m('h') + ' κλειδιού', r.inside ? (r.need ? '<b>' + fmt(r.hk, 2) + ' m</b>' : 'δεν χρειάζεται') : '–']]);
  },
  steps: [
    { title: 'Κατακόρυφες δυνάμεις', hl: ['W1', 'W2', 'W3', 'wall'], body: function (q, r) {
      return eqs([['W_1 = (H − 0.5)\\,γ_c\\,0.5 = ' + fmt(q.H - 0.5, 1) + '\\times 24\\times 0.5 = \\hl{' + fmt(r.W1, 1) + '\\unit{kN}}', 'κορμός, μοχλοβραχίονας από Α: 0.7 + 0.25 = ' + fmt(r.x1, 2) + ' m'],
        ['W_2 = (' + nz(r.b0, 2) + ' + L)\\,γ_c\\,0.5 = ' + nz(r.c2, 2) + '\\,(' + nz(r.b0, 2) + ' + L)', 'πέλμα'],
        ['W_3 = (H − 0.5)\\,γ\\,L = ' + fmt(r.c3, 1) + '\\,L', 'επίχωση']]);
    } },
    { title: 'Ενεργητικές ωθήσεις', hl: ['Pa'], body: function (q, r) {
      return eqs([['K_a = \\tan^2(45° − φ/2) = \\tan^2(' + nz(45 - q.phi / 2, 2) + '°) = \\hl{' + fmt(r.Ka, 3) + '}'],
        ['σ_a = γ\\,H\\,K_a = ' + nz(q.g, 1) + '\\times' + fmt(q.H, 1) + '\\times' + fmt(r.Ka, 3) + ' = ' + fmt(r.sa, 1) + '\\unit{kPa}'],
        ['P_a = \\frac{1}{2}\\,σ_a\\,H = \\hl{' + fmt(r.Pa, 1) + '\\unit{kN/m}}', 'στο H/3 = ' + fmt(r.za, 3) + ' m → M = ' + fmt(r.Ma, 1) + ' kNm']]);
    } },
    { title: '(α) Ροπές ως προς Α και μήκος L για e = 0', hl: ['W1', 'W2', 'W3', 'Pa', 'A', 'SV', 'L'], body: function (q, r) {
      var h = p('Χωρίς ' + m('E_x') + ' και χωρίς κλειδί: η συνισταμένη να περνά από το μέσο της βάσης.') +
        table(['Δύναμη', 'kN', 'Μοχλοβραχίονας (m)', 'Ροπή ως προς Α (kNm)'], [
          [m('W_1'), fmt(r.W1, 1), fmt(r.x1, 2), sgnM(r.M1, 1)],
          [m('W_2'), m(nz(r.c2, 2) + '(' + nz(r.b0, 2) + ' + L)'), m('\\frac{' + nz(r.b0, 2) + ' + L}{2}'), m('+' + nz(r.w2b, 2) + '(' + nz(r.b0, 2) + ' + L)^2')],
          [m('W_3'), m(fmt(r.c3, 1) + 'L'), m(nz(r.b0, 2) + ' + \\frac{L}{2}'), m('+(' + poly([[r.m1W3, 'L', 2], [r.m2W3, 'L^2', 2]]) + ')')],
          [m('P_a'), fmt(r.Pa, 1), fmt(r.za, 3), '−' + fmt(r.Ma, 1)]]) +
        eqs([['ΣV = ' + poly([[r.v1, 'L', 1, true], [r.v0, '', 2]]) + ',\\quad ΣM_A = ' + poly([[r.m2, 'L^2', 2, true], [r.m1, 'L', 1, true], [r.m0, '', 2]])],
          ['\\frac{ΣM_A}{ΣV} = \\frac{B}{2} = \\frac{' + nz(r.b0, 2) + ' + L}{2}\\;\\Rightarrow\\;' + poly([[r.v1, 'L^2', 1, true], [r.lhs1, 'L', 2], [r.lhs0, '', 2]]) + ' = ' + poly([[r.v1, 'L^2', 1, true], [r.rhs1, 'L', 2], [r.rhs0, '', 2]])]]);
      if (!r.okL) return h + note('Δεν υπάρχει θετική λύση για e = 0 με αυτά τα δεδομένα.');
      return h + eqs([[fmt(r.den, 1) + '\\,L = ' + fmt(r.num, 1) + '\\;\\Rightarrow\\;L = ' + fmt(r.Lx, 2) + ' \\approx \\hl{' + fmt(r.Ls, 1) + '\\unit{m}},\\quad B = \\hl{' + fmt(r.B, 1) + '\\unit{m}}'],
        ['ΣV = ' + fmt(r.SV, 1) + '\\unit{kN},\\quad ΣM_A = ' + fmt(r.SM, 1) + '\\unit{kNm}', 'με το επιλεγμένο L']]);
    } },
    { title: '(β) Εκκεντρότητα με το σεισμικό φορτίο → ενεργό πλάτος B′', hl: ['Ex', 'SV', 'Bp'], body: function (q, r) {
      var h = p('Η ροπή της ' + m('E_x') + ' μετακινεί τη συνισταμένη προς το Α. Το ενεργό πλάτος ' + m('B′ = B − 2|e|') + ' μεταφέρει τα φορτία.') +
        eqs([['M_{Ex} = E_x\\cdot' + fmt(r.zE, 1) + ' = ' + fmt(q.Ex, 1) + '\\times' + fmt(r.zE, 1) + ' = ' + fmt(r.MEx, 1) + '\\unit{kNm}', 'ανατρεπτική'],
          ['\\xbar = \\frac{ΣM_A − M_{Ex}}{ΣV} = \\frac{' + fmt(r.SM, 1) + ' − ' + fmt(r.MEx, 1) + '}{' + fmt(r.SV, 1) + '} = ' + fmt(r.xbar, 3) + '\\unit{m}'],
          ['e_0 = \\xbar − \\frac{B}{2} = ' + fmt(r.xbar, 3) + ' − ' + fmt(r.B / 2, 2) + ' = ' + fmt(r.e0, 2) + '\\unit{m}']]);
      if (!r.inside) return h + note('Η συνισταμένη βγαίνει έξω από τη βάση (ή στο άκρο της): ο τοίχος <b>ανατρέπεται</b>. Μειώστε την ' + m('E_x') + ' ή το ύψος εφαρμογής της.');
      return h + eqs([['B′ = B − 2|e_0| = ' + fmt(r.B, 1) + ' − ' + fmt(2 * Math.abs(r.e0), 2) + ' = \\hl{' + fmt(r.Bp, 2) + '\\unit{m}}']]);
    } },
    { title: '(β) Συντελεστής ασφαλείας έναντι ολίσθησης', hl: ['Pa', 'Ex', 'Bp'], body: function (q, r) {
      if (!r.inside) return note('Ο τοίχος ανατρέπεται: ο έλεγχος ολίσθησης δεν έχει νόημα.');
      return eqs([['R = c_u\\,B′ = ' + nz(q.cu, 0) + '\\times' + fmt(r.Bp, 2) + ' = \\hl{' + fmt(r.R, 1) + '\\unit{kN/m}}', 'αστράγγιστη αντίσταση στη βάση'],
        ['ΣF_x = P_a + E_x = ' + fmt(r.Pa, 1) + ' + ' + fmt(q.Ex, 1) + ' = ' + fmt(r.Fx, 1) + '\\unit{kN/m}'],
        ['FS_{ολ} = \\frac{R}{ΣF_x} = \\frac{' + fmt(r.R, 1) + '}{' + fmt(r.Fx, 1) + '} = \\hl{' + fmt(r.FS, 2) + '}' + (r.FS < 1 ? ' < 1 \\to \\text{ολισθαίνει!}' : (r.FS < q.FSr ? ' < ' + fmt(q.FSr, 1) : ' \\ge ' + fmt(q.FSr, 1)))]]);
    } },
    { title: '(γ) Παθητικές τάσεις μπροστά από το κλειδί', hl: ['Pp', 'key'], body: function (q, r) {
      if (!r.inside) return note('Ο τοίχος ανατρέπεται: το κλειδί δεν βοηθά.');
      return p('Στο επίπεδο της βάσης (Α) η κατακόρυφη τάση είναι ' + m('ΣV/B′') + '. Με ' + m('φ = 0') + ' είναι ' + m('K_p = 1') + ' και η παθητική τάση αυξάνει κατά ' + m('2c_u') + '.') +
        eqs([['K_p = \\tan^2(45° + 0/2) = 1', 'έδαφος θεμελίωσης: ' + m('φ_u = 0')],
          ['σ_{vA} = \\frac{ΣV}{B′} = \\frac{' + fmt(r.SV, 1) + '}{' + fmt(r.Bp, 2) + '} = ' + fmt(r.sv, 1) + '\\unit{kPa},\\quad σ_{vB} = σ_{vA} + γh'],
          ['σ_{pA} = σ_{vA}K_p + 2c_u\\sqrt{K_p} = ' + fmt(r.sv, 1) + ' + 2\\times' + nz(q.cu, 0) + ' = \\hl{' + fmt(r.spA, 1) + '\\unit{kPa}}'],
          ['σ_{pB} = ' + fmt(r.spA, 1) + ' + ' + nz(q.g, 1) + 'h'],
          ['P_p = \\frac{σ_{pA} + σ_{pB}}{2}\\,h = \\frac{' + fmt(r.sp2, 1) + ' + ' + nz(q.g, 1) + 'h}{2}\\,h']]);
    } },
    { title: '(γ) Ύψος κλειδιού για τον απαιτούμενο FS', hl: ['Pp', 'key'], body: function (q, r) {
      if (!r.inside) return note('Ο τοίχος ανατρέπεται: το κλειδί δεν βοηθά.');
      var h = eqs([['FS = \\frac{c_u B′ + P_p}{ΣF_x} = \\frac{' + fmt(r.R, 1) + ' + \\frac{' + fmt(r.sp2, 1) + ' + ' + nz(q.g, 1) + 'h}{2}\\,h}{' + fmt(r.Fx, 1) + '} = ' + fmt(q.FSr, 1)]]);
      if (!r.need) return h + note('Χωρίς κλειδί ήδη ' + m('FS_{ολ} = ' + fmt(r.FS, 2) + ' \\ge ' + fmt(q.FSr, 1)) + ': <b>δεν χρειάζεται κλειδί</b>.');
      return h + eqs([['\\Rightarrow\\;' + poly([[r.cA, 'h^2', 2], [r.spA, 'h', 1, true], [r.cC, '', 1, true]]) + ' = 0\\;\\Rightarrow\\;h = \\hl{' + fmt(r.hk, 2) + '\\unit{m}}', m('P_p = ' + fmt(r.Pp, 1) + '\\unit{kN/m}')]]);
    } }
  ],
  result: function (q, r) {
    if (!r.inside) return '<div class="big">' + m('L \\approx ' + fmt(r.Ls, 1) + '\\unit{m}') + '</div>' + p('Με το σεισμικό φορτίο η συνισταμένη βγαίνει έξω από τη βάση: ο τοίχος ανατρέπεται.');
    return '<div class="big">' + m('L \\approx ' + fmt(r.Ls, 1) + '\\unit{m},\\quad FS_{ολ} = ' + fmt(r.FS, 2) + ',\\quad h ' + (r.need ? '\\approx ' + fmt(r.hk, 2) + '\\unit{m}' : '= 0')) + '</div>' +
      p(r.need ? (r.FS < 1 ? 'Χωρίς κλειδί ο τοίχος ολισθαίνει υπό το σεισμικό φορτίο. ' : 'Χωρίς κλειδί ο συντελεστής ασφαλείας είναι μικρότερος από τον απαιτούμενο. ') +
        'Κλειδί ύψους ' + fmt(r.hk, 2) + ' m κινητοποιεί παθητική αντίσταση ' + fmt(r.Pp, 0) + ' kN/m και δίνει ' + m('FS = ' + fmt(q.FSr, 1)) + '.' : 'Ο απαιτούμενος συντελεστής ασφαλείας επιτυγχάνεται χωρίς κλειδί.');
  }
});

/* ===================== Άσκηση 5 ===================== */
EX.push({
  id: 'w5', num: 5, group: GRP_W, source: 'Άσκηση 5 του τεύχους',
  title: 'Μέγιστο ύψος τοίχου με επιφόρτιση ώστε να μην ανατρέπεται',
  tags: ['Τοίχος ΩΣ', 'Ανατροπή', 'Επιφόρτιση'],
  statement: p('Για τον τοίχο αντιστήριξης ΩΣ του σχήματος να υπολογίσετε το μέγιστο ύψος ' + m('H') + ' ώστε να μην ανατρέπεται. Επιφόρτιση ' + m('q = 30\\unit{kPa}') + ' στην επίχωση. Αμμοχάλικο ' + m('φ = 32°,\\; γ = 17\\unit{kN/m³}') + ', σκυρόδεμα ' + m('γ_c = 24\\unit{kN/m³}') + '. Πέλμα: 1.0 m εμπρός, κορμός 0.5 m, 1.5 m πίσω, πάχος 0.5 m.') +
    p('<b>Παραδοχές:</b> ο τοίχος θεωρείται λείος· λαμβάνεται μόνο η δυσμενής επίπτωση της επιφόρτισης.'),
  givens: [
    { key: 'q', label: 'Επιφόρτιση q', unit: 'kPa', value: 30, min: 0, max: 80, step: 1, dec: 0 },
    { key: 'phi', label: 'Γωνία τριβής φ', unit: '°', value: 32, min: 25, max: 42, step: 0.5, dec: 1 },
    { key: 'g', label: 'Ειδικό βάρος εδάφους γ', unit: 'kN/m³', value: 17, min: 14, max: 22, step: 0.5, dec: 1 },
    { key: 'FS', label: 'Συντελεστής ασφαλείας ανατροπής', unit: '', value: 1.0, min: 1, max: 3, step: 0.1, dec: 1 },
    { key: 'b', label: 'Πέλμα πίσω (πτέρνα)', unit: 'm', value: 1.5, min: 0.5, max: 3.5, step: 0.1, dec: 1 },
    { key: 'a', label: 'Πέλμα εμπρός (πόδι)', unit: 'm', value: 1.0, min: 0, max: 2.5, step: 0.1, dec: 1 }
  ],
  compute: function (q) {
    var t = 0.5, tb = 0.5, B = rd(q.a + t + q.b, 2);
    var W1 = rd(B * GC * tb, 1), x1 = rd(B / 2, 2), M1 = rd(W1 * x1, 1);
    var w2H = rd(GC * t, 2), w20 = rd(w2H * tb, 2), x2 = rd(q.a + t / 2, 2);        // W2 = w2H H − w20
    var w3H = rd(q.g * q.b, 2), w30 = rd(w3H * tb, 2), x3 = rd(q.a + t + q.b / 2, 2); // W3 = w3H H − w30
    var m2H = rd(w2H * x2, 2), m20 = rd(w20 * x2, 2), m3H = rd(w3H * x3, 2), m30 = rd(w30 * x3, 2);
    var MsH = rd(m2H + m3H, 2), Mneg = rd(m20 + m30, 2), Ms0 = rd(M1 - Mneg, 2);  // M_ευστ = M1 + MsH H − Mneg
    var Ka = rd(GEO.Ka(q.phi), 3), cPa = rd(0.5 * Ka * q.g, 2), cMa = rd(cPa / 3, 3), cPq = rd(Ka * q.q, 2), cMq = rd(cPq / 2, 2);
    var f = function (H) { return q.FS * (cMa * H * H * H + cMq * H * H) - (MsH * H + Ms0); };
    var H = solve(f, 0.6, 40, 1e-9), Hr = rd(H, 2);
    var Mst = rd(MsH * Hr + Ms0, 0), Mov = rd(cMa * Hr * Hr * Hr + cMq * Hr * Hr, 0), Pa = rd(cPa * Hr * Hr, 1), Pq = rd(cPq * Hr, 1);
    var Vq = rd(q.q * q.b, 1), Mq = rd(Vq * x3, 1);
    var Hq = solve(function (H) { return f(H) - Mq; }, 0.6, 40, 1e-9);
    return { t: t, tb: tb, B: B, W1: W1, x1: x1, M1: M1, w2H: w2H, w20: w20, x2: x2, w3H: w3H, w30: w30, x3: x3, m2H: m2H, m20: m20, m3H: m3H, m30: m30, MsH: MsH, Mneg: Mneg, Ms0: Ms0,
      Ka: Ka, cPa: cPa, cMa: cMa, cPq: cPq, cMq: cMq, H: H, Hr: Hr, Mst: Mst, Mov: Mov, Pa: Pa, Pq: Pq, Vq: Vq, Mq: Mq, Hq: Hq };
  },
  figure: function (q, r) {
    var H = isFinite(r.Hr) ? Math.max(r.Hr, 1.5) : 6, tb = r.tb, B = r.B;
    return wallFig({
      H: H, tb: tb, t: r.t, a: q.a, B: B, aria: 'Τοίχος ΩΣ με επιφόρτιση, ενεργητική ώθηση εδάφους και ώθηση επιφόρτισης',
      Lab: { H: 'H = ' + fmt(H, 2) + ' m', L: nz(q.b, 1), B: 'B = ' + fmt(B, 1) + ' m' },
      fill: 'Αμμοχάλικο: φ = ' + nz(q.phi, 1) + '°, γ = ' + nz(q.g, 1) + ' kN/m³', q: q.q > 0 ? 'q = ' + nz(q.q, 0) + ' kPa' : null,
      sa: rd(r.Ka * q.g * H, 1), sq: q.q > 0 ? rd(r.Ka * q.q, 1) : 0, Pa: tsub('P', 'a') + ' (H/3)', Pq: tsub('P', 'q') + ' (H/2)',
      W: [{ k: 'W2', x: q.a + r.t / 2, y0: tb + 0.9 * (H - tb), y1: tb + 0.62 * (H - tb), lbl: wlab(2), side: 'left' },
        { k: 'W3', x: q.a + r.t + q.b / 2, y0: tb + 0.9 * (H - tb), y1: tb + 0.62 * (H - tb), lbl: wlab(3), xmax: B },
        { k: 'W1', x: B / 2 + 0.15 * B, y0: tb / 2, y1: -0.85, lbl: wlab(1) }],
      O: true
    });
  },
  figcap: 'Δύο ανατρεπτικές ωθήσεις: τριγωνική από το έδαφος (P<sub>a</sub> στο H/3) και ορθογωνική από την επιφόρτιση (P<sub>q</sub> στο H/2). Το βάρος της επιφόρτισης πάνω στο πέλμα αγνοείται (ευνοϊκό).',
  quick: function (q, r) {
    return dl([[m('K_a'), fmt(r.Ka, 3)], [m('P_a'), fmt(r.Pa, 1) + ' kN/m'], [m('P_q'), fmt(r.Pq, 1) + ' kN/m'],
      [m('M_{ευστ}') + ' / ' + m('M_{ανατρ}'), fmt(r.Mst, 0) + ' / ' + fmt(r.Mov, 0) + ' kNm'], [m('H_{max}'), '<b>' + fmt(r.Hr, 2) + ' m</b>']]);
  },
  steps: [
    { title: 'Βάρη συναρτήσει του H', hl: ['W1', 'W2', 'W3', 'wall'], body: function (q, r) {
      return eqs([['W_1 = B\\,γ_c\\,0.5 = ' + fmt(r.B, 1) + '\\times 24\\times 0.5 = \\hl{' + nz(r.W1, 1) + '\\unit{kN}}', 'πέλμα, μοχλοβραχίονας ' + fmt(r.x1, 2) + ' m'],
        ['W_2 = (H − 0.5)\\,γ_c\\,0.5 = ' + poly([[r.w2H, 'H', 2], [-r.w20, '', 2]]), 'κορμός, μοχλοβραχίονας ' + fmt(r.x2, 2) + ' m'],
        ['W_3 = (H − 0.5)\\,γ\\,' + nz(q.b, 2) + ' = ' + poly([[r.w3H, 'H', 2], [-r.w30, '', 2]]), 'επίχωση, μοχλοβραχίονας ' + fmt(r.x3, 2) + ' m']]);
    } },
    { title: 'Ωθήσεις εδάφους και επιφόρτισης', hl: ['Pa', 'Pq', 'q'], body: function (q, r) {
      return eqs([['K_a = \\tan^2(45° − φ/2) = \\tan^2(' + nz(45 - q.phi / 2, 2) + '°) = \\hl{' + fmt(r.Ka, 3) + '}'],
        ['P_a = \\frac{1}{2}\\,K_a\\,γ\\,H^2 = ' + fmt(r.cPa, 2) + '\\,H^2', 'στο H/3 → M = ' + fmt(r.cMa, 3) + ' H³'],
        q.q > 0 ? ['P_q = K_a\\,q\\,H = ' + fmt(r.Ka, 3) + '\\times' + nz(q.q, 0) + '\\,H = ' + fmt(r.cPq, 2) + '\\,H', 'στο H/2 → M = ' + fmt(r.cMq, 2) + ' H²'] : ['P_q = 0', 'χωρίς επιφόρτιση']]);
    } },
    { title: 'Πίνακας ροπών ως προς το Α', hl: ['W1', 'W2', 'W3', 'Pa', 'Pq', 'A'], body: function (q, r) {
      return table(['Δύναμη', 'Τιμή (kN)', 'Μοχλοβραχίονας (m)', 'Ροπή ως προς Α (kNm)'], [
        [m('W_1'), nz(r.W1, 1), fmt(r.x1, 2), sgnM(r.M1, 1)],
        [m('W_2'), m(poly([[r.w2H, 'H', 2], [-r.w20, '', 2]])), fmt(r.x2, 2), m('+(' + poly([[r.m2H, 'H', 1, true], [-r.m20, '', 2]]) + ')')],
        [m('W_3'), m(poly([[r.w3H, 'H', 2], [-r.w30, '', 2]])), fmt(r.x3, 2), m('+(' + poly([[r.m3H, 'H', 2], [-r.m30, '', 2]]) + ')')],
        [m('P_a'), m(fmt(r.cPa, 2) + 'H^2'), m('H/3'), m('−' + fmt(r.cMa, 3) + 'H^3')],
        q.q > 0 ? [m('P_q'), m(fmt(r.cPq, 2) + 'H'), m('H/2'), m('−' + fmt(r.cMq, 2) + 'H^2')] : [m('P_q'), '0', m('H/2'), '0']]);
    } },
    { title: 'Δυσμενής περίπτωση επιφόρτισης', hl: ['q'], body: function (q, r) {
      if (q.q <= 0) return p('Χωρίς επιφόρτιση (' + m('q = 0') + ') υπάρχει μόνο η ώθηση του εδάφους.');
      return p('Η επιφόρτιση πάνω στο πέλμα θα έδινε πρόσθετο κατακόρυφο φορτίο και ροπή ευστάθειας: αγνοείται. Αν η επιφόρτιση εκτεινόταν και πάνω από το πέλμα θα έδινε ' +
        m('V_q = q\\times' + nz(q.b, 2) + ' = ' + nz(r.Vq, 1) + '\\unit{kN}') + ' με ροπή ευστάθειας ' + m('M_q = V_q\\times' + fmt(r.x3, 2) + ' = ' + fmt(r.Mq, 1) + '\\unit{kNm}') +
        '. Η δυσμενέστερη περίπτωση είναι χωρίς αυτό το φορτίο (μόνο η ώθηση ' + m('P_q') + ').') +
        note('<b>Σημείωση.</b> Αν συμπεριληφθεί το ' + m('V_q') + ', το μέγιστο ύψος γίνεται ' + m('H \\approx ' + fmt(r.Hq, 1) + '\\unit{m}') + ' (μη συντηρητικό).');
    } },
    { title: function (q) { return 'Ισορροπία ροπών: FS = ' + fmt(q.FS, 1) + ' → H'; }, hl: ['W1', 'W2', 'W3', 'Pa', 'Pq'], body: function (q, r) {
      var Mden = poly([[r.cMa, 'H^3', 3, true], [r.cMq, 'H^2', 2, true]]);
      return eqs([['FS = \\frac{M_{ευστ}}{M_{ανατρ}} = \\frac{' + fmt(r.M1, 1) + ' + ' + fmt(r.MsH, 2) + 'H − ' + fmt(r.Mneg, 2) + '}{' + Mden + '} = ' + fmt(q.FS, 1)],
        ['\\Rightarrow\\;H = \\hl{' + fmt(r.Hr, 2) + '\\unit{m}}', 'λύση με δοκιμές: ' + m('M_{ευστ} = ' + fmt(r.Mst, 0) + ',\\; ' + (q.FS === 1 ? 'M_{ανατρ} = ' : 'FS\\cdot M_{ανατρ} = ') + fmt(rd(q.FS * r.Mov, 0), 0) + '\\unit{kNm}')]]);
    } }
  ],
  result: function (q, r) {
    return '<div class="big">' + m('H_{max} \\approx ' + fmt(r.Hr, 2) + '\\unit{m}') + '</div>' +
      p('Για μεγαλύτερο ύψος η ανατρεπτική ροπή των ωθήσεων (που αυξάνει με ' + m('H^3') + ') υπερβαίνει τη ροπή ευστάθειας των βαρών (που αυξάνει γραμμικά με ' + m('H') + ')' + (q.FS > 1 ? ' διαιρεμένη με ' + m('FS = ' + fmt(q.FS, 1)) : '') + '.');
  }
});

/* ===================== ΤΥΠΟΛΟΓΙΟ ===================== */
var SHEET = [
  { title: 'Ωθήσεις Rankine (λείος τοίχος, οριζόντια επιφάνεια)', wide: true, html: eqs(['K_a = \\tan^2\\left(45° − \\frac{φ}{2}\\right),\\quad K_p = \\tan^2\\left(45° + \\frac{φ}{2}\\right)',
    'σ_a(z) = K_a\\,σ_v(z) − 2c\\sqrt{K_a},\\quad σ_p(z) = K_p\\,σ_v(z) + 2c\\sqrt{K_p}',
    'P_a = \\frac{1}{2}\\,K_a\\,γ\\,H^2\\;\\text{ στο } H/3', 'P_q = K_a\\,q\\,H\\;\\text{ στο } H/2\\quad(\\text{ομοιόμορφη επιφόρτιση } q)']) +
    p('<span class="who">Λείος τοίχος: η ώθηση λαμβάνεται στο κατακόρυφο επίπεδο που περνά από το άκρο του πέλματος και το έδαφος πάνω από το πέλμα λογίζεται ως βάρος.</span>') },
  { title: 'Συνισταμένη και εκκεντρότητα στη βάση', wide: true, html: eqs(['\\xbar = \\frac{ΣM_A}{ΣV}\\quad(\\text{ροπές όλων των δυνάμεων ως προς το άκρο Α})', 'e = \\xbar − \\frac{B}{2},\\qquad e = 0 \\Leftrightarrow \\frac{ΣM_A}{ΣV} = \\frac{B}{2}',
    'B′ = B − 2|e|,\\quad σ = \\frac{ΣV}{B′}\\quad(\\text{Meyerhof})', 'σ_{max,min} = \\frac{ΣV}{B}\\left(1 \\pm \\frac{6|e|}{B}\\right)\\quad\\text{για } |e| \\le B/6']) +
    p('<span class="who">Με e = 0 η τάση εδάφους κάτω από τη βάση είναι ομοιόμορφη.</span>') },
  { title: 'Ολίσθηση και διατμητικό κλειδί', wide: true, html: eqs(['FS_{ολ} = \\frac{R + P_p}{ΣF_x},\\qquad R = c_u\\,B′\\;(\\text{αστράγγιστα})',
    'φ_u = 0:\\; K_p = 1,\\quad σ_{pA} = σ_{vA} + 2c_u,\\quad σ_{pB} = σ_{pA} + γh', 'σ_{vA} = \\frac{ΣV}{B′},\\qquad P_p = \\frac{σ_{pA} + σ_{pB}}{2}\\,h']) +
    p('<span class="who">Το κλειδί κατεβάζει την επιφάνεια ολίσθησης κατά h και κινητοποιεί παθητική αντίσταση από το Α ως το Β.</span>') },
  { title: 'Ανατροπή', html: eqs(['FS_{αν} = \\frac{ΣM_{ευστ}}{ΣM_{ανατρ}}']) +
    p('<span class="who">Ροπές ως προς το άκρο Α. Ευσταθούν τα βάρη (σκυρόδεμα, έδαφος πάνω από το πέλμα), ανατρέπουν οι οριζόντιες ωθήσεις. Ευνοϊκά φορτία που μπορεί να λείπουν (π.χ. επιφόρτιση πάνω από το πέλμα) αγνοούνται.</span>') },
  { title: 'Μονάδες', html: p('Ανά τρέχον μέτρο τοίχου: δυνάμεις kN/m, ροπές kNm/m, τάσεις kPa. ' + m('γ_c = 24\\unit{kN/m³}') + '.') }
];

APP.init({ appName: 'Διαδραστικές Ασκήσεις · Τοίχοι αντιστήριξης', version: 'v1.0', desc: 'Οι ασκήσεις τοίχων αντιστήριξης του τεύχους φέρουσας ικανότητας', uni: 'Πανεπιστήμιο Πατρών · Τμήμα Πολιτικών Μηχανικών', title: 'Τοίχοι αντιστήριξης', subtitle: 'Θεμελιώσεις · Υποδειγματικές ασκήσεις', kicker: 'Τοίχοι αντιστήριξης', footer: 'Οι Ασκήσεις 1, 3 και 5 του τεύχους «Υποδειγματικές Ασκήσεις Φέρουσας Ικανότητας» (Δεκέμβριος 2026), με τα ίδια δεδομένα και τα ίδια βήματα λύσης.', exercises: EX, sheet: SHEET });
