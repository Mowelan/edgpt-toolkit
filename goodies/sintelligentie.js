/*
 * Goodie: Sintelligentie, "Een gedichttool gemaakt met AI, zonder AI." (1 dec 2026; naam en zin van Ed).
 * Was eerst sint-rijmhulp; dat anker werkt nog via aliases in goodies.js.
 * Browserversie van de rijm-engine uit de Writing Assistent
 * (workspace/projects/mowelan/projects/lyric-writing-app/app/rijm_engine.py).
 * Data: goodies/sint-rijmhulp-data.txt, gemaakt met
 * workspace/runs/run-20261201-100456-sint-rijmhulp/export_rijmdata.py (--zonder-nul).
 * Regel per woord: woord, lettergrepen, zipf*10, suggestie(0/1), rijmdeel (IPA vanaf de
 * klemtoonklinker, syllaben met punten). Volrijm, halfrijm en assonantie worden hier
 * afgeleid zoals rijm_engine._keys_vanaf. Er zit geen taalmodel in.
 */
(function () {
  var SLUG = 'sintelligentie';
  var NAAM = 'Sintelligentie', ONDERTITEL = 'Een gedichttool gemaakt met AI, zonder AI.';
  var OPSLAG = 'edtk-sint-rijmhulp';
  var KLINKERS = 'aeiouyøœɑɒɔəɛɪʉ';
  var LENGTE = 'ː';
  var FAMILIE = { d: 't', b: 'p', v: 'f', z: 's', 'ɣ': 'x' };
  var ORTHO = 'aeiouyáàâäéèêëíìîïóòôöúùûü';
  var WOORD_RE = /[a-zA-ZÀ-ſ']+/g;
  var SINT = ['Sinterklaas', 'Piet', 'pakjesavond', 'schoorsteen', 'cadeau', 'surprise', 'pepernoot', 'chocolade', 'schoen', 'mijter'];
  var SOORTEN = [['vol', 'Volrijm'], ['half', 'Halfrijm'], ['asso', 'Klinkerrijm']];
  // Gezinstool: geen scheldwoorden of grove woorden als suggestie (wel zelf te typen).
  var GROF_IN = /kloot|neuk|hoer(en|tje)?$|kanker|tering|tyfus|flikker|nikker|^negers?$|mongool|verkracht|sperma|kut|klote|fuck|shit|bitch|^slet|nazi|tieten/;
  var GROF_HEEL = { lul: 1, pik: 1, tiet: 1, seks: 1, sex: 1, penis: 1, vagina: 1, kak: 1, rotzak: 1, eikel: 1, wiet: 1, coke: 1, xtc: 1, drugs: 1, porno: 1, reet: 1 };
  function isGrof(w) { return GROF_HEEL[w] === 1 || GROF_IN.test(w); }
  // Klassieke openingen voor een Sinterklaasgedicht; {naam} wordt de naam uit 'Voor wie?'.
  var OPENINGEN = [
    ['Sinterklaas zat diep te denken,', 'wat zou hij {naam} dit jaar eens schenken?'],
    ['Sint sloeg zijn dikke boek eens open', 'en las hoe het met {naam} was gelopen.'],
    ['Het is weer december, de Sint is in het land,', 'en {naam} krijgt een gedicht uit zijn eigen hand.'],
    ['Piet sloop vannacht over de daken', 'om voor {naam} dit gedicht te maken.'],
    ['{naam} zette trouw de schoen,', 'en de Sint wist meteen wat hij moest doen.'],
    ['Het is pakjesavond, de spanning stijgt:', 'wat zou het zijn dat {naam} krijgt?'],
    ['Deze surprise is met zorg gemaakt,', 'Sint hoopt dat {naam} er blij van raakt.']
  ];
  // Bruggetjes (naar het cadeau) en afsluiters; zelfde stijl als de introducties, rijm gecontroleerd met de engine.
  var BRUGGETJES = [
    ['De Sint vond iets wat bij je past,', 'pak het maar uit, het zit er stevig vast.'],
    ['Genoeg gerijmd, het wordt nu tijd', 'om te zien wat de Sint je heeft bereid.'],
    ['Nu je dit alles hebt gelezen,', 'mag je cadeau ook bekeken wezen.']
  ];
  var AFSLUITERS = [
    ['Veel plezier met je cadeau,', 'groetjes van Sint en Piet, zo!'],
    ['De Sint gaat nu weer verder op pad,', 'en hoopt dat {naam} een fijne avond had.'],
    ['Het gedicht is uit, de Sint is klaar,', 'tot ziens en tot volgend jaar!'],
    ['De Sint stapt weer op zijn paard,', 'dit gedicht was het lezen waard.']
  ];
  // Voorvoegsels voor verzonnen Sint-samenstellingen (pietendak, pakjeszak): de klassieke Sint-truc.
  // Geen werkwoorden, voorzetsels of bijwoorden als laatste deel van een Sint-samenstelling.
  var GEEN_KOP = { naar: 1, waar: 1, daar: 1, maar: 1, doen: 1, gaan: 1, staan: 1, zien: 1, slaan: 1, toen: 1, heen: 1, alleen: 1, meteen: 1, geen: 1, mee: 1, toe: 1, aan: 1, uit: 1, door: 1, over: 1, niet: 1, wel: 1, dan: 1, kan: 1, zag: 1, lag: 1, mag: 1, had: 1, was: 1, ging: 1, kwam: 1, nam: 1, vond: 1, stond: 1, hield: 1, bleef: 1, zei: 1, wist: 1, moest: 1, kreeg: 1, liet: 1, riep: 1, krijgt: 1, ziet: 1, gaat: 1, staat: 1, komt: 1, doet: 1, laat: 1, zet: 1, net: 1, weg: 1, terug: 1, samen: 1, open: 1 };
  var SINT_VOOR = ['pieten', 'pakjes', 'sinterklaas', 'pepernoten', 'chocolade', 'schoorsteen', 'mijter', 'stoomboot', 'snoep', 'speculaas', 'marsepein', 'cadeau'];
  var INGREDIENTEN = [
    ['cadeau', 'Het cadeau, of een hint ernaar', 'bijv. sokken'],
    ['persoonlijk', 'Iets persoonlijks', 'bijv. altijd te laat'],
    ['plagen', 'Waar mag de Sint mee plagen?', 'bijv. hardlopen']
  ];
  var VOORBEELD = 'Lieve Sanne, de Sint zag jou dit jaar\nmet je laptop op schoot, altijd klaar';

  // Woorden die niet in het uitspraakwoordenboek staan: [lettergrepen, rijmdeel].
  var UITSPRAAK = { chatgpt: [4, 'eː'], gpt: [3, 'eː'], ai: [2, 'iː'], pfas: [2, 'ɑs'], tiktok: [2, 'ɪk.tɔk'], iphone: [2, 'ɑi.foːn'], instagram: [3, 'ɪn.stɑ.ɣrɑm'], whatsapp: [2, 'ɔts.ɛp'], netflix: [2, 'ɛt.flɪks'], playstation: [3, 'eː.steː.ʃən'], anouk: [2, 'uːk'], ingrid: [2, 'ɪŋ.ɣrɪt'], ruud: [1, 'yːt'], femke: [2, 'ɛm.kə'], joost: [1, 'oːst'] };

  /* ---------- rijm-engine ---------- */
  var E = null; // { woorden: Map woord -> [n, f, sugg, rijmdeel], vol, halfa, halfb, asso, suffix }

  function isKlinker(c) { return KLINKERS.indexOf(c) > -1; }
  function keysUit(rijmdeel) {
    var parts = rijmdeel.split('.'), res = [], gezien = {};
    for (var j = 0; j < parts.length; j++) {
      var kern = parts[j], v = -1;
      for (var i = 0; i < kern.length; i++) if (isKlinker(kern[i])) { v = i; break; }
      if (v < 0) continue;
      var rijm = kern.slice(v) + parts.slice(j + 1).join('');
      if (gezien[rijm]) continue;
      gezien[rijm] = 1;
      var asso = '', kk = '', inKern = true, halfa = '';
      for (var a = 0; a < rijm.length; a++) {
        var ch = rijm[a];
        if (isKlinker(ch) || ch === LENGTE) asso += ch;
        halfa += FAMILIE[ch] || ch;
      }
      var k2 = kern.slice(v);
      for (var b = 0; b < k2.length && inKern; b++) {
        if (isKlinker(k2[b]) || k2[b] === LENGTE) kk += k2[b]; else inKern = false;
      }
      res.push({ vol: rijm, halfa: halfa, halfb: kk + '|' + (parts.length - j), asso: asso });
    }
    return res;
  }
  function voegToe(map, key, w) { var l = map.get(key); if (l) l.push(w); else map.set(key, [w]); }
  function voegDataToe(e, tekst, extra) {
    var regels = tekst.split('\n');
    for (var i = 0; i < regels.length; i++) {
      var d = regels[i].split('\t');
      if (d.length < 5 || e.woorden.has(d[0])) continue;
      var w = d[0], f = +d[2], rec = [+d[1], f, d[3] === '1', d[4], !!extra];
      e.woorden.set(w, rec);
      if (rec[2]) keysUit(d[4]).forEach(function (k) {
        voegToe(e.vol, k.vol, w); voegToe(e.halfa, k.halfa, w); voegToe(e.halfb, k.halfb, w); voegToe(e.asso, k.asso, w);
      });
      if (extra) continue;
      for (var l = 2; l <= Math.min(6, w.length); l++) {
        var suf = w.slice(-l), huidig = e.suffix.get(suf);
        if (huidig === undefined || f > e.woorden.get(huidig)[1]) e.suffix.set(suf, w);
      }
    }
    return e;
  }
  function bouw(tekst) {
    return voegDataToe({ woorden: new Map(), vol: new Map(), halfa: new Map(), halfb: new Map(), asso: new Map(), suffix: new Map() }, tekst, false);
  }
  // Woorden die vaak het laatste deel van een samenstelling zijn (zak in rugzak, dak in schuurdak):
  // daar plakken we Sint-voorvoegsels voor.
  var KOPPEN = null;
  function koppen() {
    if (KOPPEN) return KOPPEN;
    KOPPEN = new Map();
    E.woorden.forEach(function (rec, w) {
      if (w.length < 6) return;
      for (var i = 3; i <= w.length - 3; i++) {
        var deel = w.slice(i), r = E.woorden.get(deel), voor = w.slice(0, i), rv = E.woorden.get(voor) || E.woorden.get(voor.replace(/s$/, ''));
        // alleen echte samenstellingen: ook het voorste deel is een woord (rug + zak, school + jaar)
        if (r && r[2] && !r[4] && rv && rv[2]) KOPPEN.set(deel, (KOPPEN.get(deel) || 0) + 1);
      }
    });
    return KOPPEN;
  }
  function telOrtho(w) {
    var n = 0, inGroep = false, vorige = '';
    w = w.toLowerCase();
    for (var i = 0; i < w.length; i++) {
      var ch = w[i], kl = ORTHO.indexOf(ch) > -1 || (ch === 'j' && vorige === 'i' && inGroep);
      if (kl && !inGroep) { n++; inGroep = true; } else if (!kl) inGroep = false;
      vorige = ch;
    }
    return n === 0 && /[a-z]/i.test(w) ? 1 : n;
  }
  function orthoRijmdeel(w) {
    var start = -1, inGroep = false;
    for (var i = 0; i < w.length; i++) {
      var ch = w[i], kl = ORTHO.indexOf(ch) > -1 || (ch === 'j' && i > 0 && w[i - 1] === 'i' && inGroep);
      if (kl && !inGroep) { start = i; inGroep = true; } else if (!kl) inGroep = false;
    }
    return start > -1 ? w.slice(start) : w;
  }
  function entry(woord) {
    var w = woord.toLowerCase(), rec = UITSPRAAK[w] ? [UITSPRAAK[w][0], 0, false, UITSPRAAK[w][1]] : E.woorden.get(w);
    var alle = null, bekend = true;
    if (rec) alle = keysUit(rec[3]);
    else {
      // Onbekend woord (vaak een naam): zoek een bekend woord met dezelfde uitgang én dezelfde
      // laatste klinkergroep. Bij één lettergreep telt alleen de laatste lettergreep van dat woord
      // (Tess rijmt dan op les, niet op hostess; Sem op hem, niet op bliksem).
      bekend = false;
      var nOrtho = telOrtho(w), od = orthoRijmdeel(w), eerste = null;
      for (var l = Math.min(6, w.length); l > 1 && !alle; l--) {
        var rep = E.suffix.get(w.slice(-l));
        if (!rep) continue;
        if (!eerste) eerste = rep;
        if (orthoRijmdeel(rep) !== od) continue;
        var ks = keysUit(E.woorden.get(rep)[3]);
        if (nOrtho === 1) { var lk = ks[ks.length - 1]; if (lk.vol[0] !== 'ə') alle = [lk]; }
        else alle = ks;
      }
      if (!alle && eerste) alle = keysUit(E.woorden.get(eerste)[3]);
    }
    if (!alle) return null;
    // Samenstellingen (schoorsteen, chocoladeletter) rijmen in de praktijk op hun laatste
    // deel: kortere rijmdelen tellen mee, behalve als ze met een stomme e beginnen.
    var extra = alle.slice(1).filter(function (k) { return k.vol[0] !== 'ə'; });
    return { n: rec ? rec[0] : telOrtho(w), keys: alle[0], extra: extra, bekend: bekend };
  }
  function klassen(woord) {
    var en = entry(woord);
    if (en) return { vol: en.keys.vol, halfa: en.keys.halfa, halfb: en.keys.halfb, asso: en.keys.asso, vols: [en.keys.vol].concat(en.extra.map(function (x) { return x.vol; })) };
    var deel = 'orth:' + orthoRijmdeel(woord.toLowerCase());
    return { vol: deel, halfa: deel, halfb: deel, asso: deel, vols: [deel] };
  }
  function rijmen(woord, soort, max) {
    var w = woord.trim().toLowerCase();
    if (!w) return [];
    var en = entry(w);
    if (!en) return [];
    var k = en.keys, volSet = new Set(E.vol.get(k.vol) || []), kand, tweede = new Map(); // woord -> rang (1 = langste extra rijmdeel)
    en.extra.forEach(function (x, i) { (E.vol.get(x.vol) || []).forEach(function (y) { if (!volSet.has(y) && !tweede.has(y)) tweede.set(y, i + 1); }); });
    if (soort === 'vol') { kand = new Set(volSet); tweede.forEach(function (_r, y) { kand.add(y); }); }
    else if (soort === 'half') {
      kand = new Set((E.halfa.get(k.halfa) || []).concat(E.halfb.get(k.halfb) || []));
      volSet.forEach(function (x) { kand.delete(x); }); tweede.forEach(function (_r, x) { kand.delete(x); });
    } else {
      kand = new Set(E.asso.get(k.asso) || []);
      volSet.forEach(function (x) { kand.delete(x); }); tweede.forEach(function (_r, x) { kand.delete(x); });
    }
    kand.delete(w);
    kand.forEach(function (x) { if (x.length < 2 || isGrof(x)) kand.delete(x); });
    function lager(x) { return x.length > w.length ? x.slice(-w.length) === w : w.slice(-x.length) === x; }
    return Array.from(kand).map(function (x) {
      var r = E.woorden.get(x);
      return { w: x, n: r[0], f: r[1], laag: lager(x), deel: tweede.get(x) || 0, extra: !!r[4] };
    }).sort(function (a, b) {
      return (a.extra - b.extra) || (a.deel - b.deel) || (a.laag - b.laag) || (b.f - a.f) || (a.w < b.w ? -1 : 1);
    }).slice(0, max || 60);
  }
  function woordenVan(tekst) {
    return (tekst.match(WOORD_RE) || []).map(function (x) { return x.replace(/^'+|'+$/g, '') || x; }).filter(Boolean);
  }
  function lettergrepen(tekst) {
    return woordenVan(tekst).reduce(function (som, w) {
      var rec = E && (UITSPRAAK[w.toLowerCase()] || E.woorden.get(w.toLowerCase()));
      return som + (rec ? rec[0] : telOrtho(w));
    }, 0);
  }
  function eindwoord(tekst) { var w = woordenVan(tekst); return w.length ? w[w.length - 1] : ''; }

  /* ---------- stijl ---------- */
  // Opmaken: lettertypes (Google Fonts) en printthema's voor het A4-blad.
  var FONTS = [
    { id: 'klassiek', naam: 'Klassiek', css: '"Newsreader",Georgia,serif', g: 'Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,600;1,6..72,400' },
    { id: 'sierlijk', naam: 'Sierlijk', css: '"Playfair Display",Georgia,serif', g: 'Playfair+Display:ital,wght@0,400;0,600;1,400' },
    { id: 'hand', naam: 'Handschrift', css: '"Dancing Script",cursive', g: 'Dancing+Script:wght@400;600' },
    { id: 'stift', naam: 'Stift', css: '"Caveat",cursive', g: 'Caveat:wght@400;600' },
    { id: 'speels', naam: 'Speels', css: '"Fredoka",system-ui,sans-serif', g: 'Fredoka:wght@400;600' },
    { id: 'typ', naam: 'Typemachine', css: '"Special Elite","Courier New",monospace', g: 'Special+Elite', klein: true }
  ];
  var BLADEN = [
    { id: 'mijter', naam: 'Mijter', stijl: '--b-kader:#A3162B;--b-dikte:34px;--b-binnen:#FFFCF5;--b-lijn:inset 0 0 0 7px #FFFCF5,inset 0 0 0 9px #C99A2E;--b-ink:#2E1C12;--b-kop:#A3162B;--b-sier:#C99A2E' },
    { id: 'papier', naam: 'Gedichtpapier', stijl: '--b-kader:#F3E7CF;--b-dikte:0px;--b-binnen:linear-gradient(90deg,transparent 78px,#D9534F 78px 80px,transparent 80px),#F3E7CF;--b-lijn:none;--b-ink:#2E2118;--b-kop:#2E2118;--b-sier:#D9534F' },
    { id: 'nacht', naam: 'Pakjesavond', stijl: '--b-kader:#14203D;--b-dikte:0px;--b-binnen:radial-gradient(circle at 4px 4px,rgba(242,199,92,.6) 1.3px,transparent 0) 0 0/46px 46px,radial-gradient(circle at 25px 31px,rgba(255,255,255,.35) 1px,transparent 0) 0 0/46px 46px,#14203D;--b-lijn:none;--b-ink:#FFF6E0;--b-kop:#F2C75C;--b-sier:#F2C75C' },
    { id: 'inpak', naam: 'Inpakpapier', stijl: '--b-kader:repeating-linear-gradient(135deg,#C8102E 0 26px,#E0A526 26px 32px,#C8102E 32px 58px);--b-dikte:40px;--b-binnen:#FFFFFF;--b-lijn:inset 0 0 0 6px #fff,inset 0 0 0 8px #C8102E;--b-ink:#2A1416;--b-kop:#C8102E;--b-sier:#E0A526' },
    { id: 'choco', naam: 'Chocolade', stijl: '--b-kader:#4B2A1A;--b-dikte:30px;--b-binnen:#FFF8EC;--b-lijn:inset 0 0 0 6px #FFF8EC,inset 0 0 0 10px #D4A440;--b-ink:#3B1F12;--b-kop:#6B3A22;--b-sier:#D4A440' },
    { id: 'simpel', naam: 'Wit', stijl: '--b-kader:#FFFFFF;--b-dikte:0px;--b-binnen:#FFFFFF;--b-lijn:none;--b-ink:#1A1A1A;--b-kop:#1A1A1A;--b-sier:transparent' }
  ];
  var STER = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"/></svg>';
  var ICOON_PRINT = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6"/><rect x="6" y="14" width="12" height="8" rx="1"/></svg>';
  var ICOON_DEEL = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" x2="15.42" y1="13.51" y2="17.49"/><line x1="15.41" x2="8.59" y1="6.51" y2="10.49"/></svg>';
  var ICOON_BERICHT = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>';
  var DEEL_URL = 'https://www.ed-gpt.nl/tools#sintelligentie';
  var TOOL_TEKST = 'Moet jij ook nog een Sinterklaasgedicht schrijven? Met Sintelligentie schrijf je hem zelf. Geen AI, wel rijmhulp: ' + DEEL_URL;
  var ICOON_LINK = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>';
  var ICOON_MAAN = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>';
  var ICOON_ZON = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>';
  var ICOON_ROL = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 12h-5"/><path d="M15 8h-5"/><path d="M19 17V5a2 2 0 0 0-2-2H4"/><path d="M8 21h12a2 2 0 0 0 2-2v-1a1 1 0 0 0-1-1H11a1 1 0 0 0-1 1v1a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v2a1 1 0 0 0 1 1h3"/></svg>';
  var ICOON_KOPIE = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>';
  var ICOON_ZOEK = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>';

  var ICOON_SLOT = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>';
  var ICOON_STER_LIJN = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"/></svg>';
  var ICOON_PIJL = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
  var ICOON_X = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>';
  var ICOON_PLUS = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="M12 5v14"/></svg>';
  var ICOON_VINK = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';

  // Richting (unslop, 1 dec 2026): huiselijk, precies, een tikje ondeugend. Wereld: de keukentafel op
  // 4 december, een vel papier en een pen. Rustige chrome in warme neutralen met één accent (mijter-rood);
  // de kleur zit in het gedicht zelf: gelinieerd papier met rijmkleuren als markeerstift en
  // potloodnotities in de kantlijn (lettergrepen links, rijmletters rechts).
  var CSS =
    '.sr{--vel:#FFFDF8;--opp:#FBF8F2;--opp2:#F2EDE4;--menu:#FFFFFF;--lijn:rgba(36,23,18,.10);--lijn2:rgba(36,23,18,.18);' +
      '--tekst:#241712;--tekst2:#6B5A4E;--tekst3:#9A897B;--acc:#A3162B;--acc-hover:#8C1224;--acc-ink:#FFFFFF;--acc-tekst:#A3162B;--acc-zacht:rgba(163,22,43,.08);' +
      '--regel:rgba(60,90,130,.14);--kantlijn:rgba(196,40,60,.38);--potlood:#8E8073;--waarschuw:#C2571B;--schaduw:0 1px 2px rgba(36,23,18,.06),0 8px 24px rgba(36,23,18,.06);' +
      '--serif:"Newsreader",Georgia,serif;--ui:var(--body,system-ui,-apple-system,"Segoe UI",sans-serif);--lh:31px;' +
      'color:var(--tekst);background:var(--opp);border:1px solid var(--lijn);border-radius:16px;padding:24px;font-family:var(--ui)}' +
    '.sr.is-donker{color-scheme:dark;--vel:#211915;--opp:#1A1310;--opp2:#2A201B;--menu:#2A201B;--lijn:rgba(255,240,225,.09);--lijn2:rgba(255,240,225,.17);' +
      '--tekst:#F1E6D6;--tekst2:#C2B2A0;--tekst3:#8F7F70;--acc:#C42B42;--acc-hover:#D23A51;--acc-tekst:#F08A9A;--acc-zacht:rgba(240,138,154,.10);' +
      '--regel:rgba(255,255,255,.06);--kantlijn:rgba(240,110,130,.30);--potlood:#9C8C7C;--waarschuw:#F0A070;--schaduw:none}' +
    '.sr button{font-family:inherit;transition:background-color .15s ease-out,color .15s ease-out,border-color .15s ease-out}' +
    '.sr :focus-visible{outline:2px solid var(--acc-tekst);outline-offset:2px}' +
    // titel boven de app
    '.sr-titel{display:flex;align-items:center;gap:16px;margin:0 0 20px}' +
    '.sr-titeltekst{display:flex;align-items:baseline;flex-wrap:wrap;gap:4px 16px;min-width:0}' +
    '.sr-noten{flex:1;min-width:160px;height:64px;display:block;cursor:grab;touch-action:pan-y}' +
    '.sr .sr-titel h2{font:500 40px/1.05 var(--serif);letter-spacing:-.01em;color:var(--tekst);margin:0}' +
    '.sr-titel p{margin:0;font-size:15px;color:var(--tekst2)}' +
    // raster
    '.sr-app{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(340px,1fr);grid-template-rows:auto minmax(0,1fr);gap:12px 16px;height:clamp(560px,calc(100vh - 200px),820px)}' +
    // werkbalk
    '.sr-kop{grid-column:1/-1;display:flex;align-items:center;flex-wrap:wrap;gap:8px}' +
    '.sr-kop-acties{display:flex;align-items:center;gap:8px;margin-left:auto}' +
    '.sr-stand{display:flex;gap:2px;background:var(--opp2);border-radius:10px;padding:3px}' +
    '.sr .sr-stand button{height:30px;padding:0 14px;border:none;border-radius:8px;background:transparent;color:var(--tekst2);font-size:14px;font-weight:500;cursor:pointer}' +
    '.sr .sr-stand button.is-aan{background:var(--vel);color:var(--tekst);box-shadow:0 0 0 1px var(--lijn),0 1px 2px rgba(0,0,0,.06)}' +
    '.sr .sr-knop{display:inline-flex;align-items:center;gap:8px;height:36px;padding:0 14px;border:1px solid var(--lijn2);border-radius:10px;background:var(--vel);color:var(--tekst);font-size:14px;font-weight:500;cursor:pointer;white-space:nowrap}' +
    '.sr .sr-knop:hover{background:var(--opp2)}' +
    '.sr .sr-knop svg{color:var(--tekst2);flex-shrink:0}.sr .sr-knop span{overflow:hidden;text-overflow:ellipsis}' +
    '.sr .sr-knop.is-vol{background:var(--acc);border-color:transparent;color:var(--acc-ink)}' +
    '.sr .sr-knop.is-vol svg{color:inherit}' +
    '.sr .sr-knop.is-vol:hover{background:var(--acc-hover)}' +
    '.sr .sr-modus{width:36px;padding:0;justify-content:center}' +
    '.sr.is-opmaak .sr-deel .sr-knop.is-vol{background:var(--vel);border-color:var(--lijn2);color:var(--tekst)}.sr.is-opmaak .sr-deel .sr-knop.is-vol svg{color:var(--tekst2)}.sr.is-opmaak .sr-deel .sr-knop.is-vol:hover{background:var(--opp2)}' +
    '.sr .sr-link{border:none;background:none;padding:0;color:var(--tekst2);font-size:13px;font-weight:500;cursor:pointer;text-decoration:underline;text-decoration-color:var(--lijn2);text-underline-offset:3px}' +
    '.sr .sr-link:hover{color:var(--tekst)}' +
    '.sr .sr-link.is-let{color:var(--acc-tekst)}' +
    // menu's (delen, gedichten)
    '.sr-deel,.sr-gedichten{position:relative}' +
    '.sr-deelmenu,.sr-gedichtenmenu{position:absolute;right:0;top:calc(100% + 6px);z-index:30;min-width:240px;background:var(--menu);color:var(--tekst);border:1px solid var(--lijn);border-radius:12px;box-shadow:0 12px 32px rgba(0,0,0,.14);padding:4px;display:flex;flex-direction:column}' +
    '.sr-deelmenu[hidden],.sr-gedichtenmenu[hidden]{display:none}' +
    '.sr .sr-deelmenu button,.sr .sr-gedichtenmenu button{display:flex;align-items:center;gap:10px;min-height:40px;padding:8px 12px;border:none;border-radius:8px;background:none;color:inherit;font-size:14px;text-align:left;cursor:pointer}' +
    '.sr .sr-deelmenu button:hover,.sr .sr-gedichtenmenu button:hover{background:var(--opp2)}' +
    '.sr-deelmenu svg,.sr-gedichtenmenu svg{color:var(--tekst2);flex-shrink:0}' +
    '.sr-gm-item span{display:flex;flex-direction:column;flex:1;min-width:0}' +
    '.sr-gm-item small{font-size:12px;color:var(--tekst3)}' +
    '.sr-gm-item svg{color:var(--acc-tekst)}' +
    '.sr-gm-item:not(.is-aan) svg{visibility:hidden}' +
    '.sr-gm-scheiding{height:1px;background:var(--lijn);margin:4px 8px}' +
    '.sr-gm-noot{font-size:12px;line-height:1.45;color:var(--tekst3);padding:8px 12px 6px;margin:0}' +
    // het gedicht: een vel papier
    '.sr-gedicht,.sr-rijm,.sr-opmaak{display:flex;flex-direction:column;min-height:0;border-radius:14px;overflow:hidden;background:var(--vel);border:1px solid var(--lijn)}' +
    '.sr-gedicht{box-shadow:var(--schaduw);overflow:visible}' +
    '.sr-voor{display:flex;align-items:center;gap:12px;padding:12px 16px;border-bottom:1px solid var(--lijn)}' +
    '.sr-voor label{font-size:13px;color:var(--tekst3)}' +
    '.sr-voor input{all:unset;flex:1;min-width:0;font:500 19px/1.3 var(--serif);color:var(--tekst)}' +
    '.sr-voor input::placeholder{color:var(--tekst3)}' +
    '.sr .sr-tekstknop{display:inline-flex;align-items:center;gap:6px;height:32px;padding:0 10px;border:1px solid var(--lijn);border-radius:8px;background:none;color:var(--tekst2);font-size:13px;font-weight:500;cursor:pointer;white-space:nowrap}' +
    '.sr .sr-tekstknop:hover{background:var(--opp2);color:var(--tekst)}' +
    '.sr-regels{flex:1;min-height:0;overflow:auto;padding:12px 16px 16px 12px;position:relative;cursor:text}' +
    '.sr-tip{display:flex;align-items:flex-start;gap:8px;margin:0 0 12px;padding:8px 8px 8px 12px;border-radius:8px;background:var(--opp2);font-size:13px;line-height:1.45;color:var(--tekst2)}' +
    '.sr-tip[hidden]{display:none}' +
    '.sr-tip span{flex:1}' +
    '.sr .sr-tip button{border:none;background:none;color:var(--tekst3);cursor:pointer;padding:2px;border-radius:4px;display:flex}' +
    '.sr-kopregel{display:flex;justify-content:space-between;font-size:12px;color:var(--tekst3);margin:0 0 4px}' +
    '.sr-vlak{position:relative;margin:0 34px 0 46px;background-image:repeating-linear-gradient(to bottom,transparent 0,transparent calc(var(--lh) - 1px),var(--regel) calc(var(--lh) - 1px),var(--regel) var(--lh))}' +
    '.sr-vlak::before{content:"";position:absolute;top:-4px;bottom:0;left:-9px;width:1px;background:var(--kantlijn)}' +
    '.sr-goot{position:absolute;top:0;left:-46px;width:30px;pointer-events:none}' +
    '.sr-chips{position:absolute;top:0;right:-34px;width:24px}' +
    '.sr-g{position:absolute;left:0;width:30px;text-align:right;font:500 12px var(--mono);font-variant-numeric:tabular-nums;color:var(--potlood)}' +
    '.sr-g.is-actief{color:var(--tekst)}' +
    '.sr-g.is-scheef{color:var(--waarschuw)}' +
    '.sr-spiegel,.sr .sr-ta{font:20px/var(--lh) var(--serif);white-space:pre-wrap;overflow-wrap:break-word;word-break:normal;letter-spacing:0;padding:0;margin:0;tab-size:4}' +
    '.sr-spiegel{position:absolute;top:0;left:0;right:0;pointer-events:none;color:var(--tekst)}' +
    '.sr-ml{min-height:var(--lh)}' +
    '.sr .sr-ta{all:unset;display:block;box-sizing:border-box;width:100%;position:relative;color:transparent;caret-color:var(--tekst);resize:none;overflow:hidden;font:20px/var(--lh) var(--serif);white-space:pre-wrap;overflow-wrap:break-word;min-height:var(--lh)}' +
    '.sr .sr-ta::placeholder{color:var(--tekst3)}' +
    '.edtk .sr .sr-ta:focus,.edtk .sr .sr-ta:focus-visible{outline:none;box-shadow:none}' +
    '.sr .sr-ta::selection{background:rgba(163,22,43,.2);color:transparent}' +
    '.sr-ghost{position:absolute;left:0;font:20px/var(--lh) var(--serif);color:var(--tekst3);pointer-events:none}' +
    '.sr-eind.is-vol{background:color-mix(in oklab,var(--rk) 18%,transparent);box-shadow:inset 0 -2px 0 var(--rk);border-radius:2px;padding:0 2px;margin:0 -2px}' +
    '.sr-eind.is-half{background-image:linear-gradient(to right,var(--rk) 50%,transparent 50%);background-size:6px 2px;background-repeat:repeat-x;background-position:0 100%}' +
    '.sr-wd{border-radius:4px}' +
    '.sr-wd.is-hover:not(.is-vast){box-shadow:0 0 0 1px var(--lijn2)}' +
    '.sr-wd.is-vast{box-shadow:0 0 0 1.5px var(--acc-tekst);background:var(--acc-zacht)}' +
    '.sr .sr-letter{position:absolute;left:0;width:22px;height:22px;border-radius:50%;border:1.25px solid var(--rk);padding:0;cursor:pointer;font:600 11px var(--ui);display:flex;align-items:center;justify-content:center;color:var(--rk);background:transparent}' +
    '.sr .sr-letter.is-half{border-style:dashed}' +
    '.sr .sr-letter:hover{background:color-mix(in oklab,var(--rk) 12%,transparent)}' +
    '.sr-voet{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:8px 16px;border-top:1px solid var(--lijn);font-size:12px;color:var(--tekst3)}' +
    '.sr-bewaard.is-fout{color:var(--waarschuw)}' +
    // rijmpaneel
    '.sr-rijm{padding:16px 16px 0}' +
    '.sr-rijmdeel,.sr-introdeel,.sr-woordendeel{display:none;flex-direction:column;flex:1;min-height:0}' +
    '.sr-rijm[data-deel="rijm"] .sr-rijmdeel,.sr-rijm[data-deel="intro"] .sr-introdeel,.sr-rijm[data-deel="woorden"] .sr-woordendeel,.sr-rijm[data-deel="paren"] .sr-parendeel{display:flex}' +
    '.sr-parendeel{display:none;flex-direction:column;flex:1;min-height:0;overflow:auto;padding-bottom:16px}' +
    '.sr-paargroep{border-top:1px solid var(--lijn);padding:10px 0 6px}' +
    '.sr .sr-paarbron{border:none;background:none;padding:0;font:500 18px var(--serif);color:var(--tekst);cursor:pointer}' +
    '.sr .sr-paarbron:hover{color:var(--acc-tekst)}' +
    '.sr-paarlijst{display:flex;flex-wrap:wrap;gap:2px 4px;margin:4px -8px 0}' +
    '.sr .sr-paar-weg{border:none;background:none;color:var(--tekst3);cursor:pointer;padding:4px 6px 4px 0;margin-left:-6px;display:flex}' +
    '.sr .sr-paar-weg:hover{color:var(--acc-tekst)}' +
    '.sr-parenleeg{font-size:13px;color:var(--tekst3);border-top:1px solid var(--lijn);padding-top:12px;margin:0}' +
    '.sr-wg{display:inline-flex;align-items:center;border-radius:6px}' +
    '.sr .sr-ster{border:none;background:none;padding:4px 6px 4px 0;margin-left:-6px;color:var(--tekst3);cursor:pointer;display:flex;opacity:.5}' +
    '.sr .sr-ster:hover{opacity:1;color:var(--acc-tekst)}' +
    '.sr .sr-ster.is-bewaard{opacity:1;color:var(--acc-tekst)}' +
    '.sr .sr-ster.is-bewaard svg{fill:currentColor}' +
    '.sr-paneeltabs{overflow-x:auto;scrollbar-width:none}.sr-paneeltabs::-webkit-scrollbar{display:none}' +
    '.sr-parenaantal{font-size:12px;color:var(--tekst3);margin-left:3px}' +
    '.sr-woordendeel{overflow:auto;gap:16px;padding-bottom:16px}' +
    '.sr-paneeltabs{display:flex;align-items:baseline;gap:12px;border-bottom:1px solid var(--lijn);margin:0 0 12px}' +
    '.sr .sr-paneeltabs button[data-paneel]{white-space:nowrap;border:none;background:none;padding:4px 0 8px;margin-bottom:-1px;border-bottom:2px solid transparent;font-size:13.5px;font-weight:500;color:var(--tekst2);cursor:pointer}' +
    '.sr .sr-paneeltabs button[data-paneel].is-aan{color:var(--tekst);border-bottom-color:var(--acc-tekst)}' +
    '.sr .sr-blad-sluit{display:none;margin-left:auto;border:none;background:none;color:var(--acc-tekst);font-size:15px;font-weight:600;cursor:pointer;padding:4px 0}' +
    '.sr-uitleg{font-size:13px;line-height:1.45;color:var(--tekst3);margin:0 0 4px}' +
    '.sr-ingr{display:flex;flex-direction:column;gap:6px}' +
    '.sr-ingr label{font-size:13px;color:var(--tekst2)}' +
    '.sr-ingr input{all:unset;box-sizing:border-box;width:100%;height:40px;padding:0 12px;font:500 17px var(--serif);background:var(--opp);border:1px solid var(--lijn2);border-radius:8px;color:var(--tekst)}' +
    '.sr-ingr input:focus{border-color:var(--acc-tekst)}' +
    '.sr-ingr input::placeholder{color:var(--tekst3)}' +
    '.sr-ingr-rijm{display:flex;flex-wrap:wrap;gap:2px 4px;margin:0 -8px}' +
    '.sr-ingr-rijm:empty{display:none}' +
    '.sr .sr-ingr-rijm .sr-link.sr-w{margin:6px 8px;padding:0;font:500 13px var(--ui);color:var(--tekst2)}' +
    '.sr-introkop{font-size:12px;color:var(--tekst3);padding:12px 16px 4px;border-bottom:1px solid var(--lijn)}' +
    '.sr-lijstkop{width:100%;font-size:12px;color:var(--tekst3);margin:12px 8px 2px}' +
    '.sr .sr-w.is-past::before{content:"";display:inline-block;width:6px;height:6px;border-radius:50%;background:var(--acc-tekst);margin:0 6px 2px 0;vertical-align:middle}' +
    '.sr .sr-w.is-verzonnen{color:var(--tekst2)}' +
    '.sr-pastpunt{display:inline-block;width:6px;height:6px;border-radius:50%;background:var(--acc-tekst);margin:0 4px 1px 2px;vertical-align:middle}' +
    '.sr .sr-meer{margin:12px 8px 4px}' +
    '.sr-mob{display:none}' +
    '.sr-voet-acties{display:flex;gap:16px}' +
    '.sr-rijmbalk,.sr-blad-dek{display:none}' +
    '.sr-rijmkop{display:flex;align-items:baseline;justify-content:space-between;font-size:12px;color:var(--tekst3);margin:0 0 4px}' +
    '.sr-zoek{display:flex;align-items:center;gap:8px;border-bottom:1px solid var(--lijn2);margin:0 0 12px;padding:0 0 4px}' +
    '.sr-zoek:focus-within{border-bottom-color:var(--acc-tekst)}' +
    '.sr-zoek svg{flex-shrink:0;color:var(--tekst3)}' +
    '.sr-zoek input{all:unset;flex:1;min-width:0;font:500 26px/1.2 var(--serif);color:var(--tekst)}' +
    '.sr-zoek input::placeholder{color:var(--tekst3)}' +
    '.sr-zoek input::-webkit-search-cancel-button{display:none}' +
    '.sr-tabs{display:flex;gap:16px;border-bottom:1px solid var(--lijn);margin:0 0 8px}' +
    '.sr .sr-tab{border:none;background:none;padding:6px 0;margin-bottom:-1px;border-bottom:2px solid transparent;font-size:13px;font-weight:500;color:var(--tekst2);cursor:pointer}' +
    '.sr .sr-tab.is-aan{color:var(--tekst);border-bottom-color:var(--acc-tekst)}' +
    '.sr-status{font-size:12px;line-height:1.45;color:var(--tekst3);margin:0 0 8px}' +
    '.sr-status b{color:var(--tekst2);font-weight:600}' +
    '.sr-lijst{flex:1;min-height:0;overflow:auto;display:flex;flex-wrap:wrap;align-content:flex-start;gap:2px 4px;margin:0 -8px;padding:0 0 12px}' +
    '.sr .sr-w{border:none;background:none;border-radius:6px;padding:4px 8px;font:400 18px/1.3 var(--serif);color:var(--tekst);cursor:pointer}' +
    '.sr .sr-w:hover{background:var(--opp2)}' +
    '.sr-w small{font:500 10px var(--mono);color:var(--tekst3);margin-left:4px;vertical-align:super}' +
    '.sr-sintrij{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 12px;border-top:1px solid var(--lijn);padding:12px 0 16px;font-size:13px}' +
    '.sr-sintrij > span:first-child{color:var(--tekst3)}' +
    '.sr .sr-sintrij .sr-w{font:500 13px var(--ui);padding:2px 0;color:var(--tekst2);text-decoration:underline;text-decoration-color:var(--lijn2);text-underline-offset:3px;border-radius:0}' +
    '.sr .sr-sintrij .sr-w:hover{background:none;color:var(--tekst)}' +
    '.sr .sr-sintrij .sr-w.is-naam{color:var(--acc-tekst)}' +
    '.sr-introdeel > p{font-size:13px;color:var(--tekst3);margin:0 0 8px}' +
    '.sr-intros{flex:1;min-height:0;overflow:auto;margin:0 -16px;border-top:1px solid var(--lijn)}' +
    '.sr .sr-intro-item{display:block;width:100%;text-align:left;border:none;border-bottom:1px solid var(--lijn);background:none;padding:12px 16px;cursor:pointer;font:16px/1.5 var(--serif);color:var(--tekst)}' +
    '.sr .sr-intro-item:hover{background:var(--opp2)}' +
    '.sr-intro-item b{font-weight:500;color:var(--acc-tekst)}' +
    // standen
    '.sr.is-opmaak .sr-regels,.sr.is-opmaak .sr-voet,.sr.is-opmaak .sr-rijm,.sr.is-opmaak .sr-voor{display:none}' +
    '.sr:not(.is-opmaak) .sr-voorbeeld,.sr:not(.is-opmaak) .sr-opmaak,.sr:not(.is-opmaak) .sr-kopprint{display:none}' +
    '.sr-voorbeeld{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;padding:16px;background:var(--opp2);border-radius:14px}' +
    '.sr-bladhouder{position:relative;width:calc(794px * var(--s,.5));height:calc(1123px * var(--s,.5));flex-shrink:0}' +
    '.sr-bladhouder .sr-blad{position:absolute;top:0;left:0;transform:scale(var(--s,.5));transform-origin:0 0;box-shadow:0 4px 24px rgba(0,0,0,.18)}' +
    // het A4-blad (ware grootte: 794 x 1123 px = 210 x 297 mm)
    '.sr-blad{width:794px;height:1123px;box-sizing:border-box;overflow:hidden;background:var(--b-kader);-webkit-print-color-adjust:exact;print-color-adjust:exact;font-family:var(--b-font);color:var(--b-ink)}' +
    '.sr-blad-binnen{position:absolute;inset:var(--b-dikte);background:var(--b-binnen);box-shadow:var(--b-lijn);display:flex;flex-direction:column;box-sizing:border-box;padding:78px 92px 72px 104px}' +
    '.sr-blad-sier{display:flex;justify-content:center;align-items:center;gap:14px;color:var(--b-sier);margin:0 0 26px}' +
    '.sr-blad-sier svg{width:18px;height:18px}.sr-blad-sier svg:nth-child(2){width:28px;height:28px}' +
    '.sr-blad-sier.is-onder{margin:26px 0 0}' +
    '.sr-blad .sr-blad-titel{font-family:var(--b-font);font-size:calc(var(--b-gr) * 1.75);line-height:1.15;font-weight:600;text-align:center;color:var(--b-kop);margin:0 0 .8em;letter-spacing:0}' +
    '.sr-blad-tekst{flex:1;min-height:0;overflow:hidden;font-size:var(--b-gr);line-height:1.5;text-align:var(--b-uitl);display:flex;flex-direction:column;justify-content:var(--b-vert)}' +
    '.sr-blad-tekst p{margin:0 0 .9em;white-space:nowrap}.sr-blad-tekst p:last-child{margin-bottom:0}' +
    '.sr-blad-onder{font-size:calc(var(--b-gr) * 1.05);color:var(--b-kop);text-align:right;margin-top:1em;font-style:italic}' +
    '.sr-blad-credit{position:absolute;left:0;right:0;bottom:24px;text-align:center;font:500 11px/1 system-ui,-apple-system,"Segoe UI",sans-serif;letter-spacing:.03em;color:var(--b-ink);opacity:.5}' +
    // opmaak-instellingen
    '.sr-opmaak{padding:16px;gap:20px;overflow:auto}' +
    '.sr-opm{display:flex;flex-direction:column;gap:8px}' +
    '.sr-opm > label,.sr-opm > span{font-size:12px;color:var(--tekst3)}' +
    '.sr-opm input[type=text]{all:unset;box-sizing:border-box;width:100%;height:36px;padding:0 12px;font:500 16px var(--serif);background:var(--opp);border:1px solid var(--lijn2);border-radius:8px;color:var(--tekst)}' +
    '.sr-opm input[type=text]:focus{border-color:var(--acc-tekst)}' +
    '.sr-opm input[type=text]::placeholder{color:var(--tekst3)}' +
    '.sr-fonts{display:grid;grid-template-columns:1fr 1fr;gap:8px}' +
    '.sr .sr-fonts button{border:1px solid var(--lijn);background:var(--vel);color:var(--tekst);border-radius:8px;padding:8px 10px;cursor:pointer;text-align:left;font-size:17px;line-height:1.2;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}' +
    '.sr .sr-fonts button small{display:block;font:500 11px var(--ui);color:var(--tekst3);margin-top:2px}' +
    '.sr-bladen{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}' +
    '.sr .sr-bladen button{border:none;background:none;padding:0;cursor:pointer;font-size:11px;font-weight:500;color:var(--tekst3);text-align:left}' +
    '.sr-bladen i{display:block;height:44px;border-radius:8px;margin-bottom:4px;background:var(--b-kader);box-shadow:inset 0 0 0 1px var(--lijn);position:relative;overflow:hidden}' +
    '.sr-bladen i::after{content:"";position:absolute;inset:calc(var(--b-dikte) / 5);background:var(--b-binnen)}' +
    '.sr .sr-fonts button.is-aan{border-color:var(--acc-tekst);box-shadow:0 0 0 1px var(--acc-tekst)}' +
    '.sr .sr-bladen button.is-aan{color:var(--tekst)}' +
    '.sr .sr-bladen button.is-aan i{box-shadow:0 0 0 2px var(--vel),0 0 0 3.5px var(--acc-tekst)}' +
    '.sr-seg{display:flex;gap:2px;background:var(--opp2);border-radius:10px;padding:3px}' +
    '.sr .sr-seg button{flex:1;height:30px;border:none;border-radius:8px;background:transparent;color:var(--tekst2);font-size:13px;font-weight:500;cursor:pointer}' +
    '.sr .sr-seg button.is-aan{background:var(--vel);color:var(--tekst);box-shadow:0 0 0 1px var(--lijn)}' +
    '.sr-opm input[type=range]{width:100%;accent-color:var(--acc)}' +
    '.sr .sr-print{display:flex;align-items:center;justify-content:center;gap:8px;height:40px;font-size:15px;font-weight:500;border:none;background:var(--acc);color:var(--acc-ink);border-radius:10px;cursor:pointer;margin-top:auto}' +
    '.sr .sr-print:hover{background:var(--acc-hover)}' +
    '.sr-check{display:flex;align-items:flex-start;gap:8px;font-size:13px;line-height:1.4;color:var(--tekst2);cursor:pointer}' +
    '.sr-check input{accent-color:var(--acc);margin:2px 0 0}' +
    '.sr-opm-noot{font-size:12px;line-height:1.45;color:var(--tekst3);margin:-12px 0 0}' +
    '.sr-past{font-size:12px;color:var(--acc-tekst);margin:0}' +
    '.sr-disclaimer{display:flex;align-items:flex-start;gap:8px;margin:16px 0 0;font-size:13px;line-height:1.5;color:var(--tekst2)}' +
    '.sr-disclaimer svg{flex-shrink:0;margin-top:2px;color:var(--tekst3)}' +
    // rondleiding: spotlight op een onderdeel, kaartje met uitleg ernaast
    '.sr-tour{position:fixed;inset:0;z-index:1003}' +
    '.sr-tour-gat{position:fixed;border-radius:10px;box-shadow:0 0 0 2px var(--acc-tekst),0 0 0 9999px rgba(20,12,8,.55);pointer-events:none;transition:top .25s,left .25s,width .25s,height .25s}' +
    '.sr-tour-kaart{position:fixed;width:min(340px,calc(100vw - 32px));box-sizing:border-box;background:var(--vel);color:var(--tekst);border:1px solid var(--lijn);border-radius:12px;padding:16px 16px 12px;box-shadow:0 12px 40px rgba(0,0,0,.28)}' +
    '.sr-tour-kaart h3{margin:0 0 6px;font:500 19px/1.3 var(--serif);color:var(--tekst)}' +
    '.sr-tour-kaart p{margin:0 0 14px;font-size:14px;line-height:1.5;color:var(--tekst2)}' +
    '.sr-tour-voet{display:flex;align-items:center;gap:8px}' +
    '.sr-tour-teller{white-space:nowrap;font:500 12px var(--mono);font-variant-numeric:tabular-nums;color:var(--tekst3);margin-right:auto}' +
    '.sr .sr-tour-voet button{white-space:nowrap;height:34px;padding:0 12px;border-radius:8px;font-size:14px;font-weight:500;cursor:pointer;border:1px solid var(--lijn);background:none;color:var(--tekst2)}' +
    '.sr .sr-tour-voet button:hover{background:var(--opp2);color:var(--tekst)}' +
    '.sr .sr-tour-voet button[data-tour="verder"]{background:var(--acc);border-color:var(--acc);color:var(--acc-ink)}' +
    '.sr .sr-tour-voet button[data-tour="verder"]:hover{background:var(--acc-hover)}' +
    '.sr .sr-tour-voet button[data-tour="stop"]{border:none;padding:0 4px;text-decoration:underline;text-decoration-color:var(--lijn2);text-underline-offset:3px}' +
    '.sr .sr-tour-voet button[data-tour="stop"]:hover{background:none}' +
    '.sr .sr-tour-voet button[hidden]{display:none}' +
    '@media (max-width:760px){' +
      // op de telefoon schermbreed, los van de marges van de pagina eromheen
      '.edtk:has(.sr){overflow:visible;border-radius:0}' +
      '.tk-goodie > .sr,.sr{margin-left:calc(50% - 50vw);margin-right:calc(50% - 50vw);padding:16px 0 20px;border-radius:0;--lh:28px}' +
      '.sr-titel,.sr-kop,.sr-disclaimer{padding-left:16px;padding-right:16px}' +
      '.sr-gedicht{border-radius:0;border-left:0;border-right:0}' +
      '.sr .sr-titel h2{font-size:32px}' +
      '.sr-titel{margin-bottom:16px}' +
      '.sr-app{grid-template-columns:minmax(0,1fr);height:auto}' +
      '.sr-kop-acties{margin-left:0;width:100%}' +
      '.sr-kop-acties .sr-deel,.sr-kop-acties .sr-kopprint{flex:1;min-width:0}' +
      '.sr .sr-kop-acties .sr-knop{width:100%;justify-content:center;padding:0 8px;font-size:13px}' +
      '.sr{position:relative}.sr .sr-kop-acties .sr-modus{position:absolute;top:16px;right:16px;width:36px}' +
      '.sr-titel{padding-right:60px;flex-wrap:wrap;gap:8px}' +
      '.sr-noten{flex:1 1 100%;height:48px;min-width:0}' +
      '.sr-deelmenu{right:auto;left:0}.sr-deel[data-wat="tool"] .sr-deelmenu{left:auto;right:0}' +
      '.sr-regels{overflow:visible;min-height:220px;padding:10px 8px 12px 4px}' +
      '.sr-vlak{margin:0 26px 0 28px}' +
      '.sr-vlak::before{left:-5px}' +
      '.sr-goot{left:-28px;width:20px}.sr-g{width:20px;font-size:11px}' +
      '.sr-chips{right:-26px}' +
      '.sr-voor{padding:10px 12px}' +
      '.sr-spiegel,.sr .sr-ta,.sr-ghost{font-size:18px !important}' +
      '.sr-mob{display:inline}.sr-desk{display:none}' +
      '.sr-voet{flex-wrap:wrap;row-gap:4px}.sr-bewaard{flex-basis:100%}.sr-voet-acties{margin-left:auto}' +
      '.sr-rijm{display:none}' +
      '.sr.is-blad .sr-rijm{display:flex;position:fixed;left:0;right:0;bottom:0;height:74vh;z-index:1001;border-radius:16px 16px 0 0;padding:12px 16px calc(env(safe-area-inset-bottom,0px));box-shadow:0 -12px 40px rgba(0,0,0,.2)}' +
      '.sr.is-blad .sr-blad-dek{display:block;position:fixed;inset:0;z-index:1000;background:rgba(20,10,5,.35)}' +
      '.sr .sr-blad-sluit{display:block;position:absolute;top:12px;right:16px;margin:0}' +
      '.sr.is-blad .sr-rijm{padding-top:48px}' +
      '.sr.is-blad .sr-rijm::before{content:"";position:absolute;top:8px;left:50%;width:40px;height:4px;margin-left:-20px;border-radius:2px;background:var(--lijn2)}' +
      '.sr-rijmbalk:not([hidden]){display:flex;align-items:center;gap:8px;position:fixed;left:0;right:0;bottom:0;z-index:999;background:var(--vel);border-top:1px solid var(--lijn2);box-shadow:0 -8px 24px rgba(0,0,0,.12);padding:10px 10px 10px 14px;min-height:64px;box-sizing:border-box}' +
      '.sr-rb-woord{font-size:12px;color:var(--tekst3);white-space:nowrap;max-width:96px;overflow:hidden;text-overflow:ellipsis;flex-shrink:0}' +
      '.sr-rb-woord b{display:block;font:500 18px/1.2 var(--serif);color:var(--tekst)}' +
      '.sr-rb-lijst{flex:1;min-width:0;display:flex;gap:2px;overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch}' +
      '.sr-rb-lijst::-webkit-scrollbar{display:none}' +
      '.sr .sr-rb-lijst .sr-w{white-space:nowrap;min-height:44px;padding:0 12px;font-size:21px;border-radius:10px;background:var(--opp);margin-right:4px}' +
      '.sr .sr-ster{padding:10px 8px 10px 2px}' +
      '.sr .sr-rb-meer{flex-shrink:0;height:44px;padding:0 14px;border:1px solid var(--lijn2);border-radius:10px;background:var(--opp);color:var(--tekst);font-size:15px;font-weight:600}' +
      '.sr-zoek input{font-size:22px}' +
      '.sr-sintrij{flex-wrap:nowrap;overflow-x:auto;padding-bottom:12px}' +
      '.sr-sintrij .sr-w,.sr-sintrij span{white-space:nowrap}' +
      '.sr-voorbeeld{padding:12px}' +
      '.sr-opmaak{overflow:visible}' +
    '}';

  function html() {
    return '<style>' + CSS + '</style><div class="sr">' +
      '<header class="sr-titel"><div class="sr-titeltekst"><h2>' + NAAM + '</h2><p>' + ONDERTITEL + '</p></div><canvas class="sr-noten" aria-hidden="true"></canvas></header>' +
      '<div class="sr-app">' +
        '<div class="sr-kop">' +
          '<div class="sr-stand" role="tablist"><button type="button" role="tab" class="is-aan" data-stand="schrijf">Schrijven</button><button type="button" role="tab" data-stand="opmaak">Opmaken</button></div>' +
          '<div class="sr-kop-acties">' +
            '<button type="button" class="sr-knop sr-modus" data-sr="modus" aria-label="Donkere modus" title="Donkere modus">' + ICOON_MAAN + '</button>' +
            '<div class="sr-deel" data-wat="tool"><button type="button" class="sr-knop" data-deelknop aria-haspopup="true" aria-expanded="false">' + ICOON_LINK + '<span>Tool delen</span></button>' +
              '<div class="sr-deelmenu" hidden>' +
                '<button type="button" data-deel="wa">' + ICOON_BERICHT + '<span>Stuur de tool via WhatsApp</span></button>' +
                '<button type="button" data-deel="kopie">' + ICOON_LINK + '<span>Kopieer de link</span></button>' +
                '<button type="button" data-deel="native" hidden>' + ICOON_DEEL + '<span>Meer opties</span></button>' +
              '</div></div>' +
            '<div class="sr-deel" data-wat="gedicht"><button type="button" class="sr-knop is-vol" data-deelknop aria-haspopup="true" aria-expanded="false">' + ICOON_DEEL + '<span>Gedicht delen</span></button>' +
              '<div class="sr-deelmenu" hidden>' +
                '<button type="button" data-deel="wa">' + ICOON_BERICHT + '<span>Stuur je gedicht via WhatsApp</span></button>' +
                '<button type="button" data-deel="kopie">' + ICOON_KOPIE + '<span>Kopieer de tekst</span></button>' +
                '<button type="button" data-deel="native" hidden>' + ICOON_DEEL + '<span>Meer opties</span></button>' +
              '</div></div>' +
            '<button type="button" class="sr-knop is-vol sr-kopprint" data-sr="print">' + ICOON_PRINT + '<span>Printen</span></button>' +
          '</div></div>' +
        '<section class="sr-gedicht">' +
          '<div class="sr-voor"><label for="sr-voor">Voor</label><input type="text" id="sr-voor" data-voor placeholder="naam van de ontvanger" autocomplete="off" enterkeyhint="done">' +
            '<div class="sr-gedichten"><button type="button" class="sr-tekstknop" data-sr="gedichten" aria-haspopup="true" aria-expanded="false"><span class="sr-desk">Mijn gedichten</span><span class="sr-mob">Gedichten</span><span class="sr-aantal"></span>' + ICOON_PIJL + '</button>' +
            '<div class="sr-gedichtenmenu" hidden></div></div></div>' +
          '<div class="sr-regels">' +
            '<div class="sr-tip" hidden><span class="sr-desk">Klik op een woord voor rijmwoorden. Een rijmwoord dat je aantikt, komt aan het eind van je regel.</span><span class="sr-mob">Tik op een woord in je gedicht. De rijmwoorden verschijnen boven je toetsenbord.</span><button type="button" data-sr="tip" aria-label="Tip sluiten">' + ICOON_X + '</button></div>' +
            '<div class="sr-kopregel"><span>Lettergrepen</span><span>Rijm</span></div>' +
            '<div class="sr-vlak"><div class="sr-goot" aria-hidden="true"></div><div class="sr-spiegel" aria-hidden="true"></div>' +
            '<textarea class="sr-ta" spellcheck="false" autocapitalize="sentences" aria-label="Je gedicht" placeholder="Begin hier met je eerste regel…"></textarea>' +
            '<div class="sr-ghost" hidden>Volgende regel…</div><div class="sr-chips"></div></div></div>' +
          '<div class="sr-voet"><span class="sr-bewaard">Bewaard op dit apparaat</span><span class="sr-voet-acties"><button type="button" class="sr-link sr-mob" data-sr="blad-open">Rijmwoorden en meer</button><button type="button" class="sr-link" data-sr="uitleg">Uitleg</button><button type="button" class="sr-link" data-sr="leeg">Leegmaken</button></span></div>' +
          '<div class="sr-voorbeeld"><div class="sr-bladhouder"></div></div>' +
        '</section>' +
        '<aside class="sr-rijm" data-deel="rijm">' +
          '<div class="sr-paneeltabs" role="tablist"><button type="button" role="tab" class="is-aan" data-paneel="rijm">Rijm</button><button type="button" role="tab" data-paneel="woorden">Jouw woorden</button><button type="button" role="tab" data-paneel="paren">Rijmparen<span class="sr-parenaantal"></span></button><button type="button" role="tab" data-paneel="intro">Introducties</button>' +
            '<button type="button" class="sr-blad-sluit" data-sr="blad-dicht">Klaar</button></div>' +
          '<div class="sr-rijmdeel">' +
            '<div class="sr-rijmkop"><span>Rijmt op</span></div>' +
            '<form class="sr-zoek" autocomplete="off">' + ICOON_ZOEK + '<input type="search" enterkeyhint="search" placeholder="typ een woord" aria-label="Rijmwoorden zoeken op"></form>' +
            '<div class="sr-tabs" role="tablist">' + SOORTEN.map(function (s, i) {
              return '<button type="button" role="tab" class="sr-tab' + (i ? '' : ' is-aan') + '" data-soort="' + s[0] + '">' + s[1] + '</button>';
            }).join('') + '</div>' +
            '<p class="sr-status">Rijmwoordenboek laden…</p>' +
            '<div class="sr-lijst"></div>' +
            '<div class="sr-sintrij"><span>Sint-woorden</span><span class="sr-naamplek"></span>' +
              SINT.map(function (w) { return '<button type="button" class="sr-w" data-zoek="' + w + '">' + w + '</button>'; }).join('') +
            '</div>' +
          '</div>' +
          '<div class="sr-woordendeel">' +
            '<p class="sr-uitleg">Vul in waar het gedicht over gaat. Je krijgt meteen woorden die erop rijmen. Tik er een aan en hij komt aan het eind van je regel.</p>' +
            INGREDIENTEN.map(function (g) {
              return '<div class="sr-ingr"><label for="sr-i-' + g[0] + '">' + g[1] + '</label><input type="text" id="sr-i-' + g[0] + '" data-ingr="' + g[0] + '" placeholder="' + g[2] + '" autocomplete="off"><div class="sr-ingr-rijm" data-ingr-rijm="' + g[0] + '"></div></div>';
            }).join('') +
          '</div>' +
          '<div class="sr-parendeel"><p class="sr-uitleg">Bewaar rijmwoorden met het sterretje, dan staan ze hier per woord bij elkaar. Tik er een aan en hij komt aan het eind van je regel.</p><div class="sr-paren"></div></div>' +
          '<div class="sr-introdeel">' +
            '<p class="sr-uitleg">Tik een regelpaar en hij staat in je gedicht. Een begin komt bovenaan, een afsluiter onderaan, een bruggetje na de regel waar je cursor staat.</p><div class="sr-intros"></div>' +
          '</div>' +
        '</aside>' +
        '<aside class="sr-opmaak">' +
          '<div class="sr-opm"><label for="sr-o-titel">Titel bovenaan</label><input type="text" id="sr-o-titel" data-o="titel" placeholder="Voor Sanne" autocomplete="off"></div>' +
          '<div class="sr-opm"><span>Lettertype</span><div class="sr-fonts">' + FONTS.map(function (f) {
            return '<button type="button" data-font="' + f.id + '" style="font-family:' + f.css.replace(/"/g, '&quot;') + (f.klein ? ';font-size:14px' : '') + '">Sinterklaas<small>' + f.naam + '</small></button>';
          }).join('') + '</div></div>' +
          '<div class="sr-opm"><span>Thema</span><div class="sr-bladen">' + BLADEN.map(function (b) {
            return '<button type="button" data-blad="' + b.id + '" style="' + b.stijl + '"><i></i>' + b.naam + '</button>';
          }).join('') + '</div></div>' +
          '<div class="sr-opm"><label for="sr-o-gr">Lettergrootte</label><input type="range" id="sr-o-gr" data-o="grootte" min="14" max="44" step="1"><p class="sr-past" hidden>Iets kleiner gemaakt, zodat elke regel heel blijft en alles op één A4 past</p></div>' +
          '<div class="sr-opm"><span>Uitlijning</span><div class="sr-seg" data-o="uitlijning"><button type="button" data-v="left">Links</button><button type="button" data-v="center">Midden</button></div></div>' +
          '<div class="sr-opm"><label for="sr-o-onder">Ondertekening</label><input type="text" id="sr-o-onder" data-o="onder" placeholder="Sint en Piet" autocomplete="off"></div>' +
          '<label class="sr-check"><input type="checkbox" data-o="vermelding"><span>Kleine vermelding onderaan: gemaakt met Sintelligentie, ed-gpt.nl/tools</span></label>' +
          '<button type="button" class="sr-print">' + ICOON_PRINT + 'Printen of bewaren als PDF</button>' +
          '<p class="sr-opm-noot">Voor een PDF kies je in het printvenster Opslaan als PDF</p>' +
        '</aside>' +
      '</div>' +
      '<div class="sr-rijmbalk" hidden><div class="sr-rb-woord"></div><div class="sr-rb-lijst"></div><button type="button" class="sr-rb-meer" data-sr="blad-open">Meer</button></div>' +
      '<div class="sr-blad-dek" data-sr="blad-dicht"></div>' +
      '<p class="sr-disclaimer">' + ICOON_SLOT + '<span>Je gedichten worden alleen lokaal bewaard, in deze browser op dit apparaat. Niemand anders kan ze zien. Sla je gedichten voor de zekerheid altijd ook zelf op: kopieer ze, deel ze of print ze als PDF.</span></p>' +
    '</div>';
  }

  window.EDGPT_TOOLKIT_MODULES[SLUG] = function (root, goodie, api) {
    if (!document.getElementById('sr-font')) {
      var lnk = document.createElement('link');
      lnk.id = 'sr-font'; lnk.rel = 'stylesheet';
      lnk.href = 'https://fonts.googleapis.com/css2?family=Newsreader:opsz,wght@6..72,400;6..72,500&display=swap';
      document.head.appendChild(lnk);
    }
    root.innerHTML = html();
    var q = function (s) { return root.querySelector(s); };
    var lijst = q('.sr-regels'), invoer = q('.sr-zoek input'), status = q('.sr-status'), woordenEl = q('.sr-lijst');
    var soort = 'vol', zoekwoord = '', laatsteSel = null, laatsteSelEind = 0, vervang = false, srEl = null;

    /* ---------- editor: één tekstvak, met daaroverheen de spiegel ---------- */
    // Het gedicht is één <textarea> (selecteren over regels, verwijderen, plakken en Cmd+Z werken
    // gewoon). Daaronder ligt een spiegel met dezelfde opmaak: die toont de rijmkleuren en het
    // hover-kader. Lettergrepen (links) en rijmletters (rechts) staan per regel in eigen kolommen.
    var vlak = q('.sr-vlak'), ta = q('.sr-ta'), spiegel = q('.sr-spiegel'), goot = q('.sr-goot'), chips = q('.sr-chips'), ghost = q('.sr-ghost');
    var regelInfo = []; // per regel: { start, tekst, eindwoord, lg }
    var vast = null;    // vastgeklikt woord: { s, e, woord }
    var autoIntro = false; // introducties staan open omdat het gedicht leeg is
    function regelsVan(v) { return v.split('\n'); }
    // Gedichten staan in localStorage van deze browser: na verversen staat alles er nog.
    var LIJST_OPSLAG = 'edtk-sintelligentie-gedichten', boek = { actief: null, gedichten: [] }, opslagOk = true;
    function actief() {
      for (var i = 0; i < boek.gedichten.length; i++) if (boek.gedichten[i].id === boek.actief) return boek.gedichten[i];
      return boek.gedichten[0];
    }
    function nieuwGedicht(tekst, voor) {
      var g = { id: 'g' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), voor: voor || '', tekst: tekst || '', gewijzigd: Date.now() };
      boek.gedichten.push(g); boek.actief = g.id;
      return g;
    }
    function opslaan() {
      try { localStorage.setItem(LIJST_OPSLAG, JSON.stringify(boek)); opslagOk = true; } catch (e) { opslagOk = false; }
      toonBewaard();
    }
    function bewaar() {
      var g = actief(); if (!g) return;
      g.tekst = ta.value; g.voor = typeof naam === 'string' ? naam : g.voor; g.gewijzigd = Date.now();
      opslaan();
    }
    function tijd(ms) { var d = new Date(ms); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
    function toonBewaard() {
      var el = q('.sr-bewaard'), g = actief();
      el.classList.toggle('is-fout', !opslagOk);
      el.textContent = opslagOk ? 'Bewaard op dit apparaat' + (g ? ' · ' + tijd(g.gewijzigd) : '') : 'Niet bewaard: deze browser staat opslaan niet toe';
      el.title = 'Je gedicht blijft staan als je de pagina ververst of later terugkomt. Het staat alleen in deze browser op dit apparaat, niet bij ons. Wil je het ergens anders hebben? Deel, kopieer of print het.';
    }
    function hoogte() {
      ta.style.height = 'auto';
      var min = Math.max(0, lijst.clientHeight - vlak.offsetTop - 24);
      ta.style.height = Math.max(ta.scrollHeight, window.innerWidth <= 760 ? 0 : min) + 'px';
    }
    function vervangBereik(s, e, tekst) {
      ta.focus();
      ta.setSelectionRange(s, e);
      var ok = false;
      try { ok = document.execCommand('insertText', false, tekst); } catch (x) {}
      if (!ok || ta.value.slice(s, s + tekst.length) !== tekst) {
        ta.setRangeText(tekst, s, e, 'end');
        ta.dispatchEvent(new Event('input', { bubbles: true }));
      }
    }
    function zetTekst(v) { // hele gedicht vervangen, met Cmd+Z terug te draaien
      vervangBereik(0, ta.value.length, v);
    }

    // Zelfde logica en kleuren als de Writing Assistent (editor.js berekenRijmschema):
    // een rijmklasse houdt zijn letter door het hele gedicht, halfrijm alleen binnen een couplet.
    var RIJM_KLEUREN = ['#4A6FB5', '#C05B36', '#8A63BE', '#A8811F', '#B5527E'];
    var RIJM_KLEUREN_DONKER = ['#86A8EE', '#EC8C64', '#BC9AEE', '#DDB650', '#E585AE']; // zelfde volgorde, lichter voor donker papier
    var IPA_KL = 'aeiouyàáâäèéêëìíîïòóôöùúûüĳəɛɪɔʏʊœøɑʌ', LENGTES = 'ːˑ';
    var GROEPEN = ['mnŋɲ', 'pbtdkgʔc', 'fvszʃʒxɣχh', 'lrʀɾjwʋ'];
    function skelet(k, klinker) {
      var uit = '';
      for (var i = 0; i < k.length; i++) {
        var c = k[i], kl = IPA_KL.indexOf(c) > -1;
        if (klinker ? kl : (!kl && LENGTES.indexOf(c) < 0)) uit += c;
      }
      return uit;
    }
    function groep(c) { for (var i = 0; i < GROEPEN.length; i++) if (GROEPEN[i].indexOf(c) > -1) return GROEPEN[i]; return c; }
    function isHalfMatch(k1, k2) {
      if (!k1 || !k2 || k1 === k2) return false;
      var v = skelet(k1, true);
      if (!v || v !== skelet(k2, true)) return false;
      var c1 = skelet(k1, false), c2 = skelet(k2, false);
      if (c1.length !== c2.length) return false;
      for (var i = 0; i < c1.length; i++) if (groep(c1[i]) !== groep(c2[i])) return false;
      return true;
    }
    // één regel in de spiegel: elk woord een span met zijn plek in de tekst, het eindwoord in rijmkleur
    function vulRegel(div, ruw, offset, eindPos, eindLen, kleur, half) {
      var re = /[A-Za-zÀ-ſ'’]+/g, m, vanaf = 0;
      while ((m = re.exec(ruw))) {
        if (m.index > vanaf) div.append(document.createTextNode(ruw.slice(vanaf, m.index)));
        var w = document.createElement('span'), start = m.index, eind = m.index + m[0].length;
        w.className = 'sr-wd';
        w.setAttribute('data-s', offset + start);
        w.setAttribute('data-e', offset + eind);
        if (eindPos > -1 && start <= eindPos && eind >= eindPos + eindLen) {
          if (eindPos > start) w.append(document.createTextNode(ruw.slice(start, eindPos)));
          var e = document.createElement('span');
          e.className = 'sr-eind ' + (half ? 'is-half' : 'is-vol');
          e.style.setProperty('--rk', kleur);
          e.textContent = ruw.slice(eindPos, eindPos + eindLen);
          w.append(e);
          if (eind > eindPos + eindLen) w.append(document.createTextNode(ruw.slice(eindPos + eindLen, eind)));
        } else w.textContent = m[0];
        div.append(w);
        vanaf = eind;
      }
      if (vanaf < ruw.length) div.append(document.createTextNode(ruw.slice(vanaf)));
      if (!ruw) div.append(document.createElement('br'));
    }
    function ververs() {
      var v = ta.value, regels = regelsVan(v), offset = 0;
      var letterVoor = new Map(), volgende = 0, inCouplet = [];
      spiegel.textContent = ''; goot.textContent = ''; chips.textContent = '';
      regelInfo = [];
      var lh = parseFloat(getComputedStyle(ta).lineHeight) || 31;
      var divs = [];
      regels.forEach(function (ruw) {
        var div = document.createElement('div');
        div.className = 'sr-ml';
        var info = { start: offset, tekst: ruw, eindwoord: '', lg: 0, idx: -1, half: false };
        var tekst = ruw.trim(), eindPos = -1, eindLen = 0, kleur = '', half = false;
        if (!tekst) inCouplet = [];
        else {
          info.lg = E ? lettergrepen(tekst) : 0;
          var ew = eindwoord(tekst);
          info.eindwoord = ew;
          if (E && ew) {
            var k = klassen(ew), klasse = k.vol, idx;
            for (var x = 0; x < k.vols.length; x++) if (letterVoor.has(k.vols[x])) { klasse = k.vols[x]; break; }
            if (letterVoor.has(klasse)) idx = letterVoor.get(klasse);
            else {
              var h = inCouplet.filter(function (y) { return isHalfMatch(klasse, y.klasse); })[0];
              if (h) { idx = h.idx; half = true; } else idx = volgende++;
              letterVoor.set(klasse, idx);
            }
            k.vols.forEach(function (y) { if (!letterVoor.has(y)) letterVoor.set(y, idx); });
            // ritme: verschilt deze regel 3+ lettergrepen met de regel in dit couplet waar hij op rijmt?
            var partner = inCouplet.filter(function (y) { return y.idx === idx; }).pop();
            if (partner && Math.abs(partner.lg - info.lg) >= 3) info.scheef = info.lg - partner.lg;
            inCouplet.push({ klasse: klasse, idx: idx, lg: info.lg });
            var pal = srEl && srEl.classList.contains('is-donker') ? RIJM_KLEUREN_DONKER : RIJM_KLEUREN;
            kleur = pal[idx % pal.length];
            info.idx = idx; info.half = half; info.kleur = kleur;
            eindPos = ruw.toLowerCase().lastIndexOf(ew.toLowerCase()); eindLen = ew.length;
          }
        }
        vulRegel(div, ruw, offset, eindPos, eindLen, kleur, half);
        spiegel.appendChild(div);
        divs.push(div);
        regelInfo.push(info);
        offset += ruw.length + 1;
      });
      // kolommen links en rechts op de hoogte van elke regel zetten
      var caretRegel = regelVanPos(ta.selectionStart);
      divs.forEach(function (div, i) {
        var info = regelInfo[i], top = div.offsetTop;
        var g = document.createElement('span');
        g.className = 'sr-g' + (i === caretRegel && document.activeElement === ta ? ' is-actief' : '') + (info.scheef ? ' is-scheef' : '');
        g.style.top = top + 'px'; g.style.height = g.style.lineHeight = lh + 'px';
        if (info.tekst.trim()) {
          g.textContent = E ? info.lg : '';
          g.title = info.lg + ' lettergrepen' + (info.scheef ? ', ' + Math.abs(info.scheef) + (info.scheef > 0 ? ' meer' : ' minder') + ' dan de regel waar hij op rijmt' : '');
        } else g.textContent = '·';
        goot.appendChild(g);
        if (info.idx > -1) {
          var c = document.createElement('button');
          c.type = 'button';
          c.className = 'sr-letter' + (info.half ? ' is-half' : '');
          c.textContent = String.fromCharCode(65 + (info.idx % 26));
          c.style.setProperty('--rk', info.kleur);
          c.style.top = (top + (lh - 22) / 2) + 'px';
          c.title = 'Rijmwoorden op ' + info.eindwoord;
          c.setAttribute('data-woord', info.eindwoord);
          c.setAttribute('data-regel', i);
          chips.appendChild(c);
        }
      });
      // "Volgende regel…" onder het laatste gevulde regel
      var laatste = regels[regels.length - 1];
      ghost.hidden = !v.trim() || !laatste.trim();
      if (!ghost.hidden) ghost.style.top = (divs[divs.length - 1].offsetTop + divs[divs.length - 1].offsetHeight) + 'px';
      markeerVast();
      hoogte();
    }
    function regelVanPos(pos) {
      var n = 0, v = ta.value;
      for (var i = 0; i < Math.min(pos, v.length); i++) if (v.charCodeAt(i) === 10) n++;
      return n;
    }
    function markeerVast() {
      spiegel.querySelectorAll('.is-vast').forEach(function (x) { x.classList.remove('is-vast'); });
      if (!vast) return;
      var w = spiegel.querySelector('.sr-wd[data-s="' + vast.s + '"]');
      if (w) w.classList.add('is-vast');
    }
    // na een bewerking het vastgeklikte woord terugvinden (of loslaten)
    function volgVast() {
      if (!vast) return;
      if (ta.value.slice(vast.s, vast.e) === vast.woord) return;
      var re = new RegExp('(^|[^A-Za-zÀ-ſ\'’])(' + vast.woord.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')(?![A-Za-zÀ-ſ\'’])', 'g'), m, best = null;
      while ((m = re.exec(ta.value))) {
        var s = m.index + m[1].length;
        if (best === null || Math.abs(s - vast.s) < Math.abs(best - vast.s)) best = s;
      }
      if (best === null) vast = null; else { vast.s = best; vast.e = best + vast.woord.length; }
    }
    // het eindwoord van regel r wordt het rijmdoel (met kader), zodat je altijd ziet waarop gerijmd wordt
    function doelOpRegel(r) {
      var regels = regelsVan(ta.value), ew = eindwoord(regels[r] || '');
      if (!ew) return false;
      var start = 0;
      for (var i = 0; i < r; i++) start += regels[i].length + 1;
      var pos = regels[r].toLowerCase().lastIndexOf(ew.toLowerCase());
      vast = { s: start + pos, e: start + pos + ew.length, woord: regels[r].slice(pos, pos + ew.length) };
      markeerVast();
      zoek(vast.woord);
      return true;
    }
    function rijmOpRegelBoven() {
      var r = regelVanPos(ta.selectionStart), regels = regelsVan(ta.value);
      if (r > 0 && !regels[r].trim() && regels[r - 1].trim()) doelOpRegel(r - 1);
    }

    ta.addEventListener('input', function (e) {
      volgVast();
      ververs(); bewaar();
      if (autoIntro && ta.value.trim()) { autoIntro = false; kiesPaneel('rijm'); }
      verversPast();
      if (e.inputType === 'insertLineBreak' || e.inputType === 'insertParagraph') rijmOpRegelBoven();
      if (srEl && srEl.classList.contains('is-opmaak')) tekenBlad();
    });
    ta.addEventListener('focus', function () { ververs(); });
    ta.addEventListener('blur', function () { laatsteSel = ta.selectionStart; laatsteSelEind = ta.selectionEnd; ververs(); });
    ta.addEventListener('keyup', function (e) {
      if (/^Arrow|^Page|^Home|^End/.test(e.key)) { ververs(); rijmOpRegelBoven(); verversPast(); }
    });

    // woord onder een punt (muis of vinger) vinden in de spiegel
    function woordOp(x, y) {
      var hit = null;
      spiegel.querySelectorAll('.sr-wd').forEach(function (w) {
        if (hit) return;
        var rs = w.getClientRects();
        for (var i = 0; i < rs.length; i++) {
          var r = rs[i];
          if (x >= r.left - 1 && x <= r.right + 1 && y >= r.top && y <= r.bottom) { hit = w; break; }
        }
      });
      return hit;
    }
    // hover: alleen een licht kader (dit woord kun je aanklikken); de rijmwoorden wisselen pas bij een klik
    var hoverEl = null;
    function zetHover(el) {
      if (hoverEl === el) return;
      if (hoverEl) hoverEl.classList.remove('is-hover');
      hoverEl = el;
      if (el) el.classList.add('is-hover');
    }
    vlak.addEventListener('mousemove', function (e) { zetHover(woordOp(e.clientX, e.clientY)); });
    vlak.addEventListener('mouseleave', function () { zetHover(null); });
    // klik op een woord = vastzetten; tik je daarna een rijmwoord aan, dan vervangt dat dit woord
    ta.addEventListener('click', function (e) {
      if (ta.selectionStart !== ta.selectionEnd) return;
      var w = woordOp(e.clientX, e.clientY);
      if (w) {
        vast = { s: +w.getAttribute('data-s'), e: +w.getAttribute('data-e'), woord: w.textContent };
        markeerVast();
        zoek(vast.woord);
        api.track('toolkit_rijm_vastklik', { goodie: SLUG });
      } else {
        // klik onder de laatste regel: nieuwe regel beginnen
        var regels = regelsVan(ta.value), laatsteDiv = spiegel.lastChild;
        if (laatsteDiv && e.clientY > laatsteDiv.getBoundingClientRect().bottom + 2 && regels[regels.length - 1].trim()) {
          vervangBereik(ta.value.length, ta.value.length, '\n');
          rijmOpRegelBoven();
        } else rijmOpRegelBoven();
      }
      ververs(); verversPast();
    });
    // klik in de lege ruimte naast het tekstvak = naar het eind van het gedicht
    lijst.addEventListener('mousedown', function (e) {
      if (e.target !== lijst && e.target !== vlak && !e.target.classList.contains('sr-ghost')) return;
      e.preventDefault();
      ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length);
      var regels = regelsVan(ta.value);
      if (regels[regels.length - 1].trim()) { vervangBereik(ta.value.length, ta.value.length, '\n'); rijmOpRegelBoven(); }
    });
    chips.addEventListener('click', function (e) {
      var c = e.target.closest('.sr-letter');
      if (c) doelOpRegel(+c.getAttribute('data-regel'));
    });

    // Een woord selecteren (dubbelklik, slepen, lang drukken) = rijmwoorden op dat woord; tikken vervangt de selectie.
    var WOORD_SEL = /^[A-Za-zÀ-ſ'’-]+$/;
    function checkSelectie() {
      if (document.activeElement !== ta) return;
      laatsteSel = ta.selectionStart; laatsteSelEind = ta.selectionEnd; // cursor altijd onthouden
      if (balk && balk.hidden && isMobiel()) toonBalk(true);
      var sel = ta.value.slice(ta.selectionStart, ta.selectionEnd).trim().replace(/^['’]+|['’]+$/g, '');
      if (!sel || !WOORD_SEL.test(sel)) { if (vervang && ta.selectionStart === ta.selectionEnd) { vervang = false; toon(); } return; }
      laatsteSel = ta.selectionStart; laatsteSelEind = ta.selectionEnd;
      if (sel.toLowerCase() !== zoekwoord.toLowerCase() || !vervang) zoek(sel, true);
    }
    ta.addEventListener('select', checkSelectie);
    document.addEventListener('selectionchange', checkSelectie);
    if (window.ResizeObserver) new ResizeObserver(function () { ververs(); }).observe(vlak);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ververs(); });

    /* ---------- rijmpaneel ---------- */
    var basis = { woord: '', vervang: false };
    function zoek(w, uitSelectie) {
      vervang = !!uitSelectie;
      zoekwoord = (w || '').trim();
      basis = { woord: zoekwoord, vervang: vervang };
      invoer.value = zoekwoord;
      toon();
    }
    function caretInVast() {
      var c = document.activeElement === ta ? ta.selectionStart : laatsteSel;
      return vast && c >= vast.s && c <= vast.e && ta.value.slice(vast.s, vast.e) === vast.woord;
    }
    // Past precies: hoeveel lettergrepen mist de regel waar je cursor staat nog, vergeleken met de regel
    // waar hij op moet rijmen (de regel met het omkaderde woord, anders de regel erboven)?
    function nodigLettergrepen() {
      if (!E) return null;
      var c = document.activeElement === ta ? ta.selectionStart : (laatsteSel != null ? laatsteSel : ta.value.length);
      var regels = regelsVan(ta.value), r = regelVanPos(c), doel = null;
      if (vast && ta.value.slice(vast.s, vast.e) === vast.woord) doel = regelVanPos(vast.s);
      else for (var i = r - 1; i >= 0; i--) { if (regels[i].trim()) { doel = i; break; } if (i < r - 1) break; }
      if (doel === null || doel === r || !regels[doel] || !regels[doel].trim()) return null;
      var L = lettergrepen(regels[doel]), S = regels[r] && regels[r].trim() ? lettergrepen(regels[r]) : 0, n = L - S;
      return n >= 1 && n <= 6 ? { n: n, L: L } : null;
    }
    var extraGeladen = false, extraLaadt = false;
    function sintSamenstellingen(res) {
      var kp = koppen(), uit = [], k = 0;
      res.forEach(function (r) {
        if (uit.length >= 8 || r.n > 2 || r.extra || GEEN_KOP[r.w] || (kp.get(r.w) || 0) < 3) return;
        for (var j = 0; j < 2 && uit.length < 8; j++) {
          var voor = SINT_VOOR[(k++ * 5 + r.w.length) % SINT_VOOR.length];
          uit.push({ w: voor + r.w, n: lettergrepen(voor) + r.n });
        }
      });
      return uit;
    }
    function knop(r, past, klasse, bron) {
      var b = '<button type="button" class="sr-w' + (past && r.n === past.n ? ' is-past' : '') + (klasse ? ' ' + klasse : '') + '" data-w="' + api.esc(r.w) + '" data-n="' + r.n + '">' + api.esc(r.w) + '<small title="' + r.n + (r.n === 1 ? ' lettergreep' : ' lettergrepen') + '">' + r.n + '</small></button>';
      if (!bron) return b;
      var bw = isBewaard(bron, r.w);
      return '<span class="sr-wg">' + b + '<button type="button" class="sr-ster' + (bw ? ' is-bewaard' : '') + '" data-bron="' + api.esc(bron) + '" data-paar="' + api.esc(r.w) + '" aria-pressed="' + bw + '" title="Bewaar ' + api.esc(bron) + ' en ' + api.esc(r.w) + ' als rijmpaar" aria-label="Bewaar rijmpaar">' + ICOON_STER_LIJN + '</button></span>';
    }
    // Rijmparen: per gedicht bewaarde rijmwoorden, gegroepeerd per woord waar ze op rijmen
    function paren() { var g = actief(); if (!g) return []; g.paren = g.paren || []; return g.paren; }
    function isBewaard(bron, w) { bron = bron.toLowerCase(); return paren().some(function (p) { return p.bron === bron && p.woord === w; }); }
    function wisselPaar(bron, w) {
      bron = bron.toLowerCase();
      var lijst = paren(), i = -1;
      lijst.forEach(function (p, j) { if (p.bron === bron && p.woord === w) i = j; });
      if (i > -1) lijst.splice(i, 1); else { lijst.push({ bron: bron, woord: w }); api.track('toolkit_rijm_paar', { goodie: SLUG }); }
      root.querySelectorAll('.sr-ster').forEach(function (st) {
        if (st.getAttribute('data-bron').toLowerCase() === bron && st.getAttribute('data-paar') === w) { st.classList.toggle('is-bewaard', i < 0); st.setAttribute('aria-pressed', i < 0); }
      });
      tekenParen(); bewaar();
    }
    function tekenParen() {
      var lijst = paren(), el = q('.sr-paren'), groepen = [];
      lijst.forEach(function (p) { var gr = groepen.filter(function (x) { return x.bron === p.bron; })[0]; if (!gr) { gr = { bron: p.bron, woorden: [] }; groepen.push(gr); } gr.woorden.push(p.woord); });
      q('.sr-parenaantal').textContent = lijst.length ? lijst.length : '';
      el.innerHTML = groepen.length ? groepen.map(function (gr) {
        return '<div class="sr-paargroep"><button type="button" class="sr-paarbron" data-zoek="' + api.esc(gr.bron) + '" title="Alle rijmwoorden op ' + api.esc(gr.bron) + '">' + api.esc(gr.bron) + '</button><div class="sr-paarlijst">' +
          gr.woorden.map(function (w) {
            var n = E ? lettergrepen(w) : '';
            return '<span class="sr-wg"><button type="button" class="sr-w" data-w="' + api.esc(w) + '">' + api.esc(w) + (n ? '<small>' + n + '</small>' : '') + '</button><button type="button" class="sr-paar-weg" data-bron="' + api.esc(gr.bron) + '" data-paar="' + api.esc(w) + '" aria-label="Weghalen">' + ICOON_X + '</button></span>';
          }).join('') + '</div></div>';
      }).join('') : '<p class="sr-parenleeg">Nog niets bewaard. Tik op het sterretje naast een rijmwoord, in Rijmwoorden of bij Jouw woorden.</p>';
    }
    var laatsteRes = [];
    function toon() {
      if (!E) return;
      if (!zoekwoord) { status.textContent = 'Klik op een woord in je gedicht, of schrijf een regel en druk op Enter.'; woordenEl.innerHTML = ''; laatsteRes = []; tekenBalk(); return; }
      var alle = rijmen(zoekwoord, soort, 3000), en = entry(zoekwoord), past = nodigLettergrepen();
      var gewoon = alle.filter(function (r) { return !r.extra; }).slice(0, 80), extra = alle.filter(function (r) { return r.extra; });
      if (extraGeladen) {
        // zeldzame woorden: samenstellingen met een bekend, veelgebruikt laatste deel eerst (broekzak voor bultzak)
        extra.forEach(function (r) {
          r.kop = 0;
          for (var i = 2; i <= r.w.length - 3; i++) { var kr = E.woorden.get(r.w.slice(i)); if (kr && !kr[4] && E.woorden.has(r.w.slice(0, i).replace(/s$/, ''))) { r.kop = kr[1]; r.kopw = r.w.slice(i); break; } }
        });
        extra.sort(function (a, b) { return (b.kop - a.kop) || (a.w.length - b.w.length); });
        // om en om per laatste deel, zodat het niet allemaal -vlak is
        var groepen = new Map(); extra.forEach(function (r) { var k = r.kopw || '~'; if (!groepen.has(k)) groepen.set(k, []); groepen.get(k).push(r); });
        var rr = [], lijsten = Array.from(groepen.values());
        for (var ronde = 0; rr.length < 80 && ronde < 40; ronde++) lijsten.forEach(function (l) { if (l[ronde] && rr.length < 80) rr.push(l[ronde]); });
        extra = rr;
      }
      if (past) gewoon.sort(function (a, b) { return (b.n === past.n) - (a.n === past.n); });
      laatsteRes = gewoon;
      var naamSoort = SOORTEN.filter(function (s) { return s[0] === soort; })[0][1].toLowerCase();
      var hint = (vervang || (vast && vast.woord.toLowerCase() === zoekwoord.toLowerCase() && caretInVast())) ? 'Tik een woord om <b>' + api.esc(zoekwoord) + '</b> te vervangen'
        : 'Tik een woord: het komt aan het eind van je regel';
      status.innerHTML = (gewoon.length ? hint : 'Geen ' + naamSoort + ' gevonden op "' + api.esc(zoekwoord) + '"' + (soort === 'vol' ? ', probeer halfrijm' : '')) +
        (en && !en.bekend ? ' · uitspraak geschat' : '') +
        (past ? '<br><span class="sr-pastpunt"></span>past precies: nog ' + past.n + (past.n === 1 ? ' lettergreep' : ' lettergrepen') + ' tot ' + past.L + ', net als de regel waar hij op rijmt' : '');
      var bronW = zoekwoord.toLowerCase();
      var h = gewoon.map(function (r) { return knop(r, past, '', bronW); }).join('');
      if (soort === 'vol' && gewoon.length) {
        var ss = sintSamenstellingen(gewoon);
        if (ss.length) h += '<div class="sr-lijstkop">Sint-samenstellingen, verzonnen maar het rijmt</div>' + ss.map(function (r) { return knop(r, past, 'is-verzonnen', bronW); }).join('');
      }
      if (extraGeladen) { if (extra.length) h += '<div class="sr-lijstkop">Langere en zeldzame woorden</div>' + extra.map(function (r) { return knop(r, past, '', bronW); }).join(''); }
      else h += '<button type="button" class="sr-link sr-meer" data-sr="extra">' + (extraLaadt ? 'Langere woorden laden…' : 'Meer: langere en zeldzame woorden') + '</button>';
      woordenEl.innerHTML = h;
      woordenEl.scrollLeft = 0; woordenEl.scrollTop = 0;
      tekenBalk();
    }
    function laadExtra() {
      if (extraGeladen || extraLaadt) return;
      extraLaadt = true; toon();
      fetch(api.base + 'goodies/sint-rijmhulp-extra.txt?v=1').then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
        .then(function (t) { voegDataToe(E, t, true); extraGeladen = true; extraLaadt = false; toon(); api.track('toolkit_rijm_extra', { goodie: SLUG }); })
        .catch(function () { extraLaadt = false; status.textContent = 'De extra woorden laden nu niet. Probeer het zo nog eens.'; });
    }
    // alleen de stip en de statusregel bijwerken als de cursor verspringt (zonder de lijst opnieuw te tekenen)
    var pastTimer = null;
    function verversPast() {
      clearTimeout(pastTimer);
      pastTimer = setTimeout(function () { if (E && zoekwoord) { var st = woordenEl.scrollTop; toon(); woordenEl.scrollTop = st; } }, 120);
    }

    q('.sr-zoek').addEventListener('submit', function (e) {
      e.preventDefault();
      vast = null; markeerVast();
      zoek(invoer.value);
      api.track('toolkit_rijm_zoek', { goodie: SLUG });
    });
    q('.sr-tabs').addEventListener('click', function (e) {
      var b = e.target.closest('.sr-tab'); if (!b) return;
      soort = b.getAttribute('data-soort');
      root.querySelectorAll('.sr-tab').forEach(function (x) { x.classList.toggle('is-aan', x === b); });
      toon();
    });
    // mousedown voorkomt dat het gedicht zijn focus en cursor verliest voor de klik
    q('.sr-rijm').addEventListener('mousedown', function (e) { if (e.target.closest('.sr-w,.sr-ster,.sr-paar-weg')) e.preventDefault(); });
    q('.sr-rijm').addEventListener('click', function (e) {
      if (e.target.closest('[data-sr="extra"]')) { laadExtra(); return; }
      var st = e.target.closest('.sr-ster,.sr-paar-weg');
      if (st) { wisselPaar(st.getAttribute('data-bron'), st.getAttribute('data-paar')); return; }
      var zb = e.target.closest('.sr-paarbron');
      if (zb) { vast = null; markeerVast(); kiesPaneel('rijm'); zoek(zb.getAttribute('data-zoek')); return; }
      var b = e.target.closest('.sr-w'); if (!b) return;
      if (b.hasAttribute('data-zoek')) { vast = null; markeerVast(); kiesPaneel('rijm'); zoek(b.getAttribute('data-zoek')); return; }
      voegIn(b.getAttribute('data-w'));
      if (srEl.classList.contains('is-blad')) sluitBlad();
    });
    function voegIn(w) {
      var actief = document.activeElement === ta;
      var pos = actief ? ta.selectionStart : (laatsteSel != null ? laatsteSel : ta.value.length);
      var eind = actief ? ta.selectionEnd : Math.max(laatsteSelEind, pos);
      pos = Math.min(pos, ta.value.length); eind = Math.min(Math.max(eind, pos), ta.value.length);
      if (!vervang) eind = pos;
      var stuk;
      if (eind > pos) stuk = w;                                        // geselecteerd woord vervangen
      else if (caretInVast()) { pos = vast.s; eind = vast.e; stuk = w; } // aangeklikt woord vervangen
      else {
        // rijm hoort aan het eind: zet het woord achteraan de regel waar de cursor staat
        var v = ta.value, rs = v.lastIndexOf('\n', pos - 1) + 1, re = v.indexOf('\n', pos); if (re < 0) re = v.length;
        var regel = v.slice(rs, re);
        if (!regel.trim()) { pos = rs; eind = re; stuk = w; }
        else { pos = eind = rs + regel.replace(/\s+$/, '').length; stuk = ' ' + w; }
      }
      var wasVast = vast && pos === vast.s && eind === vast.e;
      vervangBereik(pos, eind, stuk);
      vervang = false;
      if (wasVast) { vast = { s: pos, e: pos + w.length, woord: w }; markeerVast(); }
      laatsteSel = laatsteSelEind = ta.selectionStart;
      basis.vervang = false; toon();
      api.track('toolkit_rijm_invoegen', { goodie: SLUG });
    }

    /* ---------- knoppen ---------- */
    var leegKnop = q('[data-sr="leeg"]'), leegTimer = null;
    leegKnop.addEventListener('click', function () {
      if (!leegKnop.classList.contains('is-let')) {
        leegKnop.classList.add('is-let'); leegKnop.textContent = 'Zeker? Klik nog eens';
        leegTimer = setTimeout(function () { leegKnop.classList.remove('is-let'); leegKnop.textContent = 'Leegmaken'; }, 3000);
        return;
      }
      clearTimeout(leegTimer);
      leegKnop.classList.remove('is-let'); leegKnop.textContent = 'Leegmaken';
      vast = null;
      zetTekst('');
    });
    // Delen, twee dingen: het gedicht (tekst) of de tool (link). Elk een eigen knop met een klein menu.
    var deelBlokken = Array.prototype.slice.call(root.querySelectorAll('.sr-deel'));
    function sluitMenus(behalve) {
      var gm = q('.sr-gedichtenmenu'); if (gm) gm.hidden = true;
      deelBlokken.forEach(function (d) {
        if (d === behalve) return;
        d.querySelector('.sr-deelmenu').hidden = true;
        d.querySelector('[data-deelknop]').setAttribute('aria-expanded', 'false');
      });
    }
    function gedichtTekst() {
      var t = ta.value.replace(/\s+$/, '');
      return (naam.trim() ? 'Voor ' + naam.trim() + '\n\n' : '') + t;
    }
    function meld(d, lbl) {
      var span = d.querySelector('[data-deelknop] span'), oud = d.getAttribute('data-wat') === 'tool' ? 'Tool delen' : 'Gedicht delen';
      span.textContent = lbl;
      setTimeout(function () { span.textContent = oud; }, 1800);
    }
    function kopieer(tekst, ok, mis) {
      function fallback() {
        var t2 = document.createElement('textarea');
        t2.value = tekst; t2.style.position = 'fixed'; t2.style.opacity = '0';
        document.body.appendChild(t2); t2.select();
        try { document.execCommand('copy'); ok(); } catch (x) { mis(); }
        document.body.removeChild(t2);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(tekst).then(ok, fallback);
      else fallback();
    }
    deelBlokken.forEach(function (d) {
      var knop = d.querySelector('[data-deelknop]'), m = d.querySelector('.sr-deelmenu'), wat = d.getAttribute('data-wat');
      if (navigator.share) d.querySelector('[data-deel="native"]').hidden = false;
      knop.addEventListener('click', function (e) {
        e.stopPropagation();
        var open = m.hidden;
        sluitMenus(); m.hidden = !open; knop.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      m.addEventListener('click', function (e) {
        var b = e.target.closest('[data-deel]'); if (!b) return;
        var hoe = b.getAttribute('data-deel');
        sluitMenus();
        if (wat === 'gedicht' && !ta.value.trim()) { meld(d, 'Nog leeg'); return; }
        var tekst = wat === 'tool' ? TOOL_TEKST : gedichtTekst() + '\n\nGeschreven met Sintelligentie: ' + DEEL_URL;
        api.track('toolkit_rijm_delen', { goodie: SLUG, wat: wat, hoe: hoe });
        if (hoe === 'wa') { window.open('https://wa.me/?text=' + encodeURIComponent(tekst), '_blank', 'noopener'); return; }
        if (hoe === 'native') { navigator.share(wat === 'tool' ? { title: NAAM, text: TOOL_TEKST.replace(DEEL_URL, '').trim(), url: DEEL_URL } : { title: 'Sinterklaasgedicht', text: tekst }).catch(function () {}); return; }
        kopieer(wat === 'tool' ? DEEL_URL : gedichtTekst(), function () { meld(d, 'Gekopieerd'); }, function () { meld(d, 'Selecteer zelf'); });
      });
    });
    document.addEventListener('click', function (e) { if (!e.target.closest('.sr-deel')) sluitMenus(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') sluitMenus(); });

    /* ---------- voor wie, klassiek begin ---------- */
    var naamVeld = q('[data-voor]'), naam = '';
    function naamOf(standaard) { return naam.trim() || standaard; }
    function tekenNaam() {
      var plek = q('.sr-naamplek'), n = naam.trim();
      plek.innerHTML = n ? '<button type="button" class="sr-w is-naam" data-zoek="' + api.esc(n) + '">' + api.esc(n) + '</button>' : '';
      function rijen(lijstR, soortR) {
        return lijstR.map(function (o, i) {
          return '<button type="button" class="sr-intro-item" data-regels="' + soortR + ':' + i + '">' + o.map(function (r) {
            return api.esc(r).replace('{naam}', '<b>' + api.esc(naamOf('[naam]')) + '</b>');
          }).join('<br>') + '</button>';
        }).join('');
      }
      q('.sr-intros').innerHTML = '<div class="sr-introkop">Begin</div>' + rijen(OPENINGEN, 'intro') +
        '<div class="sr-introkop">Bruggetje naar het cadeau</div>' + rijen(BRUGGETJES, 'brug') +
        '<div class="sr-introkop">Afsluiter</div>' + rijen(AFSLUITERS, 'eind');
      var g = actief(), mijn = g && g.woorden ? INGREDIENTEN.map(function (x) { return (g.woorden[x[0]] || '').trim(); }).filter(Boolean) : [];
      plek.innerHTML += mijn.map(function (m) { var ew = eindwoord(m) || m; return '<button type="button" class="sr-w is-naam" data-zoek="' + api.esc(ew) + '">' + api.esc(ew) + '</button>'; }).join('');
      var ti = q('[data-o="titel"]'); if (ti) ti.placeholder = 'Voor ' + naamOf('Sanne');
    }
    naamVeld.addEventListener('input', function () {
      naam = naamVeld.value;
      bewaar(); tekenNaam(); tekenMenu();
    });
    naamVeld.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); } });
    var rijmPaneel = q('.sr-rijm');
    function kiesPaneel(w) {
      rijmPaneel.setAttribute('data-deel', w);
      rijmPaneel.querySelectorAll('[data-paneel]').forEach(function (b) { b.classList.toggle('is-aan', b.getAttribute('data-paneel') === w); });
    }
    rijmPaneel.addEventListener('click', function (e) { var b = e.target.closest('[data-paneel]'); if (b) kiesPaneel(b.getAttribute('data-paneel')); });

    // Mijn gedichten: meerdere gedichten op dit apparaat, wisselen en een nieuw beginnen
    var gKnop = q('[data-sr="gedichten"]'), gMenu = q('.sr-gedichtenmenu');
    function regelsTelling(t) { var n = regelsVan(t).filter(function (r) { return r.trim(); }).length; return n === 1 ? '1 regel' : n + ' regels'; }
    function tekenMenu() {
      var lijstG = boek.gedichten.slice().sort(function (a, b) { return b.gewijzigd - a.gewijzigd; });
      q('.sr-aantal').textContent = boek.gedichten.length > 1 ? ' (' + boek.gedichten.length + ')' : '';
      gMenu.innerHTML = lijstG.map(function (g) {
        var titel = g.voor.trim() ? 'Voor ' + api.esc(g.voor.trim()) : (g.tekst.trim() ? api.esc(g.tekst.trim().split('\n')[0].slice(0, 32)) : 'Leeg gedicht');
        return '<button type="button" class="sr-gm-item' + (g.id === boek.actief ? ' is-aan' : '') + '" data-gedicht="' + g.id + '">' + ICOON_VINK +
          '<span>' + titel + '<small>' + regelsTelling(g.tekst) + ' · ' + tijd(g.gewijzigd) + '</small></span></button>';
      }).join('') +
      '<div class="sr-gm-scheiding"></div><button type="button" data-gedicht="nieuw">' + ICOON_PLUS + '<span>Nieuw gedicht</span></button>' +
      '<p class="sr-gm-noot">Je gedichten staan alleen in deze browser op dit apparaat. Ze blijven staan als je ververst. Wil je er een ergens anders hebben? Deel, kopieer of print het.</p>';
    }
    function openGedicht(g) {
      // lege gedichten zonder naam ruim je niet zelf op; die laten we vallen bij het wisselen
      boek.gedichten = boek.gedichten.filter(function (x) { return x === g || x.tekst.trim() || x.voor.trim(); });
      boek.actief = g.id;
      ta.value = g.tekst; naam = g.voor; naamVeld.value = g.voor; vast = null;
      ververs(); tekenNaam(); tekenMenu(); zetIngredienten(); tekenParen(); opslaan();
      if (!g.tekst.trim()) { kiesPaneel('intro'); autoIntro = true; naamVeld.focus(); }
      else {
        kiesPaneel('rijm');
        var rg = regelsVan(g.tekst), lr = -1; rg.forEach(function (r, i) { if (r.trim()) lr = i; });
        if (lr > -1) doelOpRegel(lr);
      }
    }
    gKnop.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = gMenu.hidden;
      sluitMenus(); tekenMenu();
      gMenu.hidden = !open; gKnop.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    gMenu.addEventListener('click', function (e) {
      var b = e.target.closest('[data-gedicht]'); if (!b) return;
      gMenu.hidden = true; gKnop.setAttribute('aria-expanded', 'false');
      bewaar();
      var id = b.getAttribute('data-gedicht');
      if (id === 'nieuw') { openGedicht(nieuwGedicht('', '')); api.track('toolkit_rijm_nieuw', { goodie: SLUG }); return; }
      var g = boek.gedichten.filter(function (x) { return x.id === id; })[0];
      if (g) openGedicht(g);
    });
    document.addEventListener('click', function (e) { if (!gMenu.hidden && !e.target.closest('.sr-gedichten')) { gMenu.hidden = true; gKnop.setAttribute('aria-expanded', 'false'); } });

    // tip, één keer; weg met het kruisje
    var TIP_OPSLAG = 'edtk-sintelligentie-tip', tipEl = q('.sr-tip');
    try { tipEl.hidden = localStorage.getItem(TIP_OPSLAG) === 'weg'; } catch (e) { tipEl.hidden = false; }
    q('[data-sr="tip"]').addEventListener('click', function () { tipEl.hidden = true; try { localStorage.setItem(TIP_OPSLAG, 'weg'); } catch (e) {} ververs(); });
    q('.sr-intros').addEventListener('click', function (e) {
      var b = e.target.closest('[data-regels]'); if (!b) return;
      var d = b.getAttribute('data-regels').split(':'), bron = d[0] === 'brug' ? BRUGGETJES : d[0] === 'eind' ? AFSLUITERS : OPENINGEN;
      var regels = bron[+d[1]].map(function (r) { return r.replace('{naam}', naamOf('[naam]')); }), blok = regels.join('\n');
      var v = ta.value, huidig = v.replace(/\s+$/, ''), pos;
      vast = null;
      if (d[0] === 'intro') {
        var leegOfVoorbeeld = !huidig || huidig === VOORBEELD;
        zetTekst(leegOfVoorbeeld ? blok + '\n\n' : blok + '\n\n' + huidig + '\n');
        pos = blok.length + 1;
      } else if (d[0] === 'eind') {
        var start = huidig.length;
        vervangBereik(start, v.length, (huidig ? '\n\n' : '') + blok + '\n');
        pos = ta.value.length;
      } else {
        // bruggetje: na de regel waar de cursor staat, als eigen couplet
        var c = document.activeElement === ta ? ta.selectionStart : (laatsteSel != null ? laatsteSel : v.length), re = v.indexOf('\n', c); if (re < 0) re = v.length;
        var regelNu = v.slice(v.lastIndexOf('\n', c - 1) + 1, re);
        if (!regelNu.trim()) { var rs = v.lastIndexOf('\n', c - 1) + 1; vervangBereik(rs, re, blok + '\n'); pos = rs + blok.length + 1; }
        else { vervangBereik(re, re, '\n\n' + blok + '\n'); pos = re + blok.length + 3; }
      }
      kiesPaneel('rijm'); autoIntro = false;
      ta.focus(); ta.setSelectionRange(Math.min(pos, ta.value.length), Math.min(pos, ta.value.length));
      ververs();
      zoek(eindwoord(regels[regels.length - 1]));
      if (srEl.classList.contains('is-blad')) sluitBlad();
      api.track('toolkit_rijm_regels', { goodie: SLUG, soort: d[0] });
    });

    // Jouw woorden: cadeau, iets persoonlijks, iets om mee te plagen. Per gedicht bewaard, met meteen rijmwoorden.
    function tekenIngr(sleutel) {
      var g = actief(), w = g && g.woorden ? (g.woorden[sleutel] || '') : '', el = q('[data-ingr-rijm="' + sleutel + '"]');
      var ew = eindwoord(w);
      if (!E || !ew) { el.innerHTML = ''; return; }
      var past = nodigLettergrepen(), woorden = [ew.toLowerCase()];
      // ook het grondwoord: fietsen -> fiets, sokken -> sok (dan krijg je niets, iets, klok)
      var lw = ew.toLowerCase();
      if (/en$/.test(lw) && lw.length > 4) {
        var stam = lw.slice(0, -2);
        if (/([bdfgklmnprst])\1$/.test(stam)) stam = stam.slice(0, -1);
        if (E.woorden.has(stam) && stam !== lw) woorden.push(stam);
      }
      el.innerHTML = woorden.map(function (wd, i) {
        var res = rijmen(wd, 'vol', 40).filter(function (r) { return !r.extra; }).slice(0, 10);
        return (i ? '<div class="sr-lijstkop">Op ' + api.esc(wd) + '</div>' : '') +
          (res.length ? res.map(function (r) { return knop(r, past, '', wd); }).join('') : '<span class="sr-uitleg" style="margin:4px 8px">Geen volrijm gevonden</span>') +
          '<button type="button" class="sr-link sr-w" data-zoek="' + api.esc(wd) + '">Alles op ' + api.esc(wd) + '</button>';
      }).join('');
    }
    function zetIngredienten() {
      var g = actief();
      INGREDIENTEN.forEach(function (x) { var inp = q('[data-ingr="' + x[0] + '"]'); inp.value = g && g.woorden ? (g.woorden[x[0]] || '') : ''; tekenIngr(x[0]); });
    }
    var ingrTimers = {};
    q('.sr-woordendeel').addEventListener('input', function (e) {
      var k = e.target.getAttribute('data-ingr'); if (!k) return;
      var g = actief(); if (!g) return;
      g.woorden = g.woorden || {}; g.woorden[k] = e.target.value;
      clearTimeout(ingrTimers[k]);
      ingrTimers[k] = setTimeout(function () { tekenIngr(k); tekenNaam(); bewaar(); }, 200);
    });

    /* ---------- opmaken en printen ---------- */
    var OPM_OPSLAG = OPSLAG + '-opmaak';
    var opm = { titel: '', onder: 'Sint en Piet', font: 'klassiek', blad: 'mijter', grootte: 30, uitlijning: 'center', vermelding: true };
    try { var o = JSON.parse(localStorage.getItem(OPM_OPSLAG) || 'null'); if (o) for (var k in o) opm[k] = o[k]; } catch (e) {}
    srEl = q('.sr'); var houder = q('.sr-bladhouder'), voorbeeld = q('.sr-voorbeeld'), paneel = q('.sr-opmaak'), blad = null, fontsGeladen = false;
    function bewaarOpm() { try { localStorage.setItem(OPM_OPSLAG, JSON.stringify(opm)); } catch (e) {} }
    function laadFonts() {
      if (fontsGeladen) return; fontsGeladen = true;
      var l = document.createElement('link'); l.rel = 'stylesheet';
      l.href = 'https://fonts.googleapis.com/css2?' + FONTS.map(function (f) { return 'family=' + f.g; }).join('&') + '&display=swap';
      document.head.appendChild(l);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { setTimeout(tekenBlad, 50); });
      if (document.fonts) document.fonts.addEventListener && document.fonts.addEventListener('loadingdone', function () { tekenBlad(); });
    }
    function esc(t) { return api.esc(t); }
    function couplets() {
      var res = [], huidig = [];
      regelsVan(ta.value).forEach(function (regel) {
        var r = regel.replace(/\s+$/, '');
        if (!r.trim()) { if (huidig.length) { res.push(huidig); huidig = []; } }
        else huidig.push(r);
      });
      if (huidig.length) res.push(huidig);
      return res;
    }
    function tekenBlad() {
      if (!srEl.classList.contains('is-opmaak')) return;
      var f = FONTS.filter(function (x) { return x.id === opm.font; })[0] || FONTS[0];
      var b = BLADEN.filter(function (x) { return x.id === opm.blad; })[0] || BLADEN[0];
      var cs = couplets();
      blad = document.createElement('div');
      blad.className = 'sr-blad';
      blad.setAttribute('style', b.stijl + ';--b-font:' + f.css + ';--b-gr:' + opm.grootte + 'px;--b-uitl:' + opm.uitlijning + ';--b-vert:' + (cs.length ? 'center' : 'flex-start'));
      var sier = b.id === 'simpel' ? '' : '<div class="sr-blad-sier">' + STER + STER + STER + '</div>';
      blad.innerHTML = '<div class="sr-blad-binnen">' + sier +
        ((opm.titel.trim() || naam.trim()) ? '<div class="sr-blad-titel">' + esc(opm.titel.trim() || ('Voor ' + naam.trim())) + '</div>' : '') +
        '<div class="sr-blad-tekst">' + (cs.length ? cs.map(function (c) { return '<p>' + c.map(esc).join('<br>') + '</p>'; }).join('') : '<p style="opacity:.4">Je gedicht verschijnt hier.</p>') + '</div>' +
        (opm.onder.trim() ? '<div class="sr-blad-onder">' + esc(opm.onder.trim()) + '</div>' : '') +
        (sier ? sier.replace('sr-blad-sier', 'sr-blad-sier is-onder') : '') +
        (opm.vermelding !== false ? '<div class="sr-blad-credit">Gemaakt met Sintelligentie · ed-gpt.nl/tools</div>' : '') + '</div>';
      houder.innerHTML = '';
      houder.appendChild(blad);
      // past het niet op één A4, dan de letter stap voor stap kleiner
      var tekst = blad.querySelector('.sr-blad-tekst'), gr = +opm.grootte;
      // dichtregels breken nooit af: te breed of te hoog = letter kleiner
      while (gr > 11 && (tekst.scrollHeight > tekst.clientHeight + 1 || tekst.scrollWidth > tekst.clientWidth + 1)) { gr--; blad.style.setProperty('--b-gr', gr + 'px'); }
      q('.sr-past').hidden = gr === +opm.grootte;
      schaal();
    }
    function schaal() {
      var w = voorbeeld.clientWidth - 32, h = voorbeeld.clientHeight - 32;
      var s = window.innerWidth <= 760 ? w / 794 : Math.min(w / 794, h / 1123);
      houder.style.setProperty('--s', Math.max(0.15, s).toFixed(4));
    }
    if (window.ResizeObserver) new ResizeObserver(schaal).observe(voorbeeld);
    function zetKeuzes() {
      q('[data-o="titel"]').value = opm.titel;
      q('[data-o="onder"]').value = opm.onder;
      q('[data-o="grootte"]').value = opm.grootte;
      q('[data-o="vermelding"]').checked = opm.vermelding !== false;
      root.querySelectorAll('[data-font]').forEach(function (x) { x.classList.toggle('is-aan', x.getAttribute('data-font') === opm.font); });
      root.querySelectorAll('[data-blad]').forEach(function (x) { x.classList.toggle('is-aan', x.getAttribute('data-blad') === opm.blad); });
      root.querySelectorAll('[data-o="uitlijning"] button').forEach(function (x) { x.classList.toggle('is-aan', x.getAttribute('data-v') === opm.uitlijning); });
    }
    function wisselStand(stand) {
      srEl.classList.toggle('is-opmaak', stand === 'opmaak');
      root.querySelectorAll('[data-stand]').forEach(function (x) { x.classList.toggle('is-aan', x.getAttribute('data-stand') === stand); });
      if (stand === 'opmaak') { laadFonts(); zetKeuzes(); tekenBlad(); api.track('toolkit_rijm_opmaken', { goodie: SLUG }); }
    }
    q('.sr-stand').addEventListener('click', function (e) { var b = e.target.closest('[data-stand]'); if (b) wisselStand(b.getAttribute('data-stand')); });
    paneel.addEventListener('input', function (e) {
      var k = e.target.getAttribute('data-o'); if (!k) return;
      opm[k] = k === 'grootte' ? +e.target.value : k === 'vermelding' ? e.target.checked : e.target.value;
      bewaarOpm(); tekenBlad();
    });
    paneel.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-font')) opm.font = b.getAttribute('data-font');
      else if (b.hasAttribute('data-blad')) opm.blad = b.getAttribute('data-blad');
      else if (b.parentNode.getAttribute('data-o') === 'uitlijning') opm.uitlijning = b.getAttribute('data-v');
      else if (b.classList.contains('sr-print')) { printBlad(); return; }
      else return;
      bewaarOpm(); zetKeuzes(); tekenBlad();
    });
    function printBlad() {
      tekenBlad();
      var oud = document.querySelector('.sr-printlaag'); if (oud) oud.remove();
      var laag = document.createElement('div');
      laag.className = 'sr-printlaag';
      var kopie = blad.cloneNode(true);
      laag.appendChild(kopie);
      document.body.appendChild(laag);
      if (!document.getElementById('sr-printcss')) {
        var st = document.createElement('style');
        st.id = 'sr-printcss';
        st.textContent = '@media screen{.sr-printlaag{display:none!important}}' +
          '@media print{@page{size:A4;margin:0}html,body{margin:0!important;padding:0!important;background:#fff!important;height:auto!important;min-height:0!important;overflow:visible!important}' +
          'body>*:not(.sr-printlaag){display:none!important}.sr-printlaag{display:block!important;width:210mm;height:297mm;overflow:hidden}' +
          '.sr-printlaag .sr-blad{position:relative!important;transform:none!important;width:210mm!important;height:297mm!important;box-shadow:none!important;break-after:avoid;page-break-after:avoid}}';
        document.head.appendChild(st);
      }
      api.track('toolkit_rijm_print', { goodie: SLUG, thema: opm.blad, font: opm.font });
      window.print();
    }
    q('[data-sr="print"]').addEventListener('click', printBlad);

    /* ---------- licht en donker ---------- */
    var MODUS_OPSLAG = OPSLAG + '-modus', modusKnop = q('[data-sr="modus"]');
    function zetModus(donker) {
      srEl.classList.toggle('is-donker', donker);
      modusKnop.innerHTML = donker ? ICOON_ZON : ICOON_MAAN;
      var lbl = donker ? 'Lichte modus' : 'Donkere modus';
      modusKnop.setAttribute('aria-label', lbl); modusKnop.title = lbl;
      ververs();
    }
    var gekozen = null;
    try { gekozen = localStorage.getItem(MODUS_OPSLAG); } catch (e) {}
    var systeemDonker = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    zetModus(gekozen ? gekozen === 'donker' : systeemDonker);
    modusKnop.addEventListener('click', function () {
      var donker = !srEl.classList.contains('is-donker');
      zetModus(donker);
      try { localStorage.setItem(MODUS_OPSLAG, donker ? 'donker' : 'licht'); } catch (e) {}
      api.track('toolkit_rijm_modus', { goodie: SLUG, modus: donker ? 'donker' : 'licht' });
    });

    /* ---------- pepernoten: speelgoed bovenin ---------- */
    // Een handvol pepernoten naast de titel. Beweeg je er met de muis (of vinger) doorheen, dan rollen ze weg,
    // botsen ze tegen elkaar en rollen ze daarna rustig terug naar hun plek.
    (function () {
      var cv = q('.sr-noten'); if (!cv || !cv.getContext) return;
      var ctx = cv.getContext('2d'), dpr = Math.min(2, window.devicePixelRatio || 1), W = 0, H = 0, noten = [], muis = null, loopt = false;
      var rustig = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      function maak() {
        var r = cv.getBoundingClientRect(); W = r.width; H = r.height;
        cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
        var n = Math.max(6, Math.min(16, Math.round(W / 34))), oud = noten;
        noten = [];
        for (var i = 0; i < n; i++) {
          var straal = 8 + ((i * 7) % 5), hx = W - 14 - i * (W - 28) / n - ((i * 13) % 9), hy = H - straal - 4 - ((i * 5) % 3) * 6;
          var o = oud[i];
          noten.push({ x: o ? Math.min(o.x, W - straal) : hx, y: o ? o.y : hy, hx: hx, hy: hy, vx: 0, vy: 0, r: straal, a: (i * 1.7) % 6.28, sp: [((i * 3) % 7) / 7, ((i * 5) % 9) / 9, ((i * 11) % 13) / 13] });
        }
        teken();
      }
      function noot(n) {
        var r = n.r;
        // schaduw op tafel
        ctx.fillStyle = 'rgba(40,20,10,.18)';
        ctx.beginPath(); ctx.ellipse(n.x + 1, n.y + r * .82, r * .9, r * .28, 0, 0, 6.283); ctx.fill();
        // de koek: bol, geroosterde bovenkant
        var g = ctx.createRadialGradient(n.x - r * .35, n.y - r * .45, r * .1, n.x, n.y, r);
        g.addColorStop(0, '#D9A066'); g.addColorStop(.55, '#B0713A'); g.addColorStop(1, '#7A4420');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(n.x, n.y, r, 0, 6.283); ctx.fill();
        // spikkels van de kruiden, draaien mee met het rollen
        ctx.fillStyle = 'rgba(70,35,15,.55)';
        for (var k = 0; k < 3; k++) {
          var hoek = n.a + n.sp[k] * 6.283, afst = r * (.25 + n.sp[(k + 1) % 3] * .45);
          ctx.beginPath(); ctx.arc(n.x + Math.cos(hoek) * afst, n.y + Math.sin(hoek) * afst, 1.1, 0, 6.283); ctx.fill();
        }
        // glimlicht
        ctx.fillStyle = 'rgba(255,240,215,.28)';
        ctx.beginPath(); ctx.ellipse(n.x - r * .35, n.y - r * .45, r * .32, r * .2, -.6, 0, 6.283); ctx.fill();
      }
      function teken() {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, W, H);
        noten.slice().sort(function (a, b) { return a.y - b.y; }).forEach(noot);
      }
      function stap() {
        var beweegt = false;
        noten.forEach(function (n) {
          if (muis) {
            var dx = n.x - muis.x, dy = n.y - muis.y, d = Math.sqrt(dx * dx + dy * dy) || .01, bereik = 46;
            if (d < bereik + n.r) {
              var duw = (1 - d / (bereik + n.r)) * 2.4;
              n.vx += dx / d * duw + muis.vx * .12; n.vy += dy / d * duw + muis.vy * .12;
            }
          }
          n.vx += (n.hx - n.x) * .010; n.vy += (n.hy - n.y) * .010;
        });
        // botsen
        for (var i = 0; i < noten.length; i++) for (var j = i + 1; j < noten.length; j++) {
          var a = noten[i], b = noten[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.sqrt(dx * dx + dy * dy) || .01, min = a.r + b.r;
          if (d < min) {
            var o = (min - d) / 2, nx = dx / d, ny = dy / d;
            a.x -= nx * o; a.y -= ny * o; b.x += nx * o; b.y += ny * o;
            var rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
            if (rv < 0) { a.vx += rv * nx * .9; a.vy += rv * ny * .9; b.vx -= rv * nx * .9; b.vy -= rv * ny * .9; }
          }
        }
        noten.forEach(function (n) {
          n.vx *= .9; n.vy *= .9;
          n.x += n.vx; n.y += n.vy;
          if (n.x < n.r) { n.x = n.r; n.vx = Math.abs(n.vx) * .6; }
          if (n.x > W - n.r) { n.x = W - n.r; n.vx = -Math.abs(n.vx) * .6; }
          if (n.y < n.r) { n.y = n.r; n.vy = Math.abs(n.vy) * .6; }
          if (n.y > H - n.r - 2) { n.y = H - n.r - 2; n.vy = -Math.abs(n.vy) * .6; }
          n.a += n.vx / n.r;
          if (Math.abs(n.vx) + Math.abs(n.vy) > .03 || Math.abs(n.hx - n.x) + Math.abs(n.hy - n.y) > .3) beweegt = true;
        });
        teken();
        if (muis) { muis.vx *= .5; muis.vy *= .5; }
        if (beweegt || muis) requestAnimationFrame(stap); else loopt = false;
      }
      function start() { if (!loopt && !rustig) { loopt = true; requestAnimationFrame(stap); } }
      cv.addEventListener('pointermove', function (e) {
        var r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
        muis = { x: x, y: y, vx: muis ? x - muis.x : 0, vy: muis ? y - muis.y : 0 };
        start();
      });
      cv.addEventListener('pointerleave', function () { muis = null; start(); });
      cv.addEventListener('pointerdown', function (e) {
        // tikken = een klein duwtje voor iedereen in de buurt (fijn op de telefoon)
        var r = cv.getBoundingClientRect(); muis = { x: e.clientX - r.left, y: e.clientY - r.top, vx: 0, vy: -6 };
        start(); setTimeout(function () { muis = null; }, 120);
        api.track('toolkit_rijm_pepernoten', { goodie: SLUG });
      });
      if (window.ResizeObserver) new ResizeObserver(maak).observe(cv); else maak();
    })();

    /* ---------- mobiel: rijmbalk boven het toetsenbord, paneel als uitschuifblad ---------- */
    var balk = q('.sr-rijmbalk'), balkLijst = q('.sr-rb-lijst'), balkWoord = q('.sr-rb-woord');
    var isMobiel = function () { return window.matchMedia && window.matchMedia('(max-width: 760px)').matches; };
    // Schermbreed op de telefoon: meet hoeveel marge de pagina eromheen geeft en heft die precies op.
    function rekBreed() {
      srEl.style.marginLeft = ''; srEl.style.marginRight = '';
      if (!isMobiel()) return;
      srEl.style.marginLeft = '0px'; srEl.style.marginRight = '0px';
      var r = srEl.getBoundingClientRect(), vb = document.documentElement.clientWidth;
      srEl.style.marginLeft = (-r.left) + 'px';
      srEl.style.marginRight = (-(vb - r.right)) + 'px';
    }
    rekBreed();
    var rekTimer = null;
    window.addEventListener('resize', function () { clearTimeout(rekTimer); rekTimer = setTimeout(rekBreed, 100); });
    function tekenBalk() {
      if (!balk) return;
      var past = nodigLettergrepen();
      balkWoord.innerHTML = zoekwoord ? 'Rijmt op<b>' + api.esc(zoekwoord) + '</b>' : '';
      balkLijst.innerHTML = laatsteRes.slice(0, 16).map(function (r) { return knop(r, past); }).join('');
      balkLijst.scrollLeft = 0;
    }
    function plaatsBalk() {
      var vv = window.visualViewport, kb = 0;
      if (vv) kb = Math.max(0, window.innerHeight - (vv.height + vv.offsetTop));
      balk.style.bottom = kb + 'px';
    }
    var balkTimer = null;
    function toonBalk(aan) {
      clearTimeout(balkTimer);
      if (aan && isMobiel() && !srEl.classList.contains('is-blad') && !srEl.classList.contains('is-opmaak')) { balk.hidden = false; plaatsBalk(); }
      else if (!aan) balkTimer = setTimeout(function () { balk.hidden = true; }, 150);
      else balk.hidden = true;
    }
    ta.addEventListener('focus', function () { toonBalk(true); });
    ta.addEventListener('input', function () { if (balk.hidden) toonBalk(true); });
    document.addEventListener('focusin', function (e) { if (e.target !== ta && !balk.contains(e.target)) toonBalk(false); });
    ta.addEventListener('blur', function () { toonBalk(false); });
    if (window.visualViewport) { window.visualViewport.addEventListener('resize', plaatsBalk); window.visualViewport.addEventListener('scroll', plaatsBalk); }
    // Tikken in de balk mag het toetsenbord niet sluiten: geen focuswissel, de actie op touchend.
    var tik = null, getikt = 0;
    function balkActie(t) {
      var meer = t.closest('[data-sr="blad-open"]'); if (meer) { openBlad(); return; }
      var w = t.closest('.sr-w'); if (w) voegIn(w.getAttribute('data-w'));
    }
    balk.addEventListener('touchstart', function (e) { var p0 = e.touches[0]; tik = { x: p0.clientX, y: p0.clientY, weg: false }; }, { passive: true });
    balk.addEventListener('touchmove', function (e) { if (!tik) return; var p0 = e.touches[0]; if (Math.abs(p0.clientX - tik.x) + Math.abs(p0.clientY - tik.y) > 8) tik.weg = true; }, { passive: true });
    balk.addEventListener('touchend', function (e) { if (tik && !tik.weg) { e.preventDefault(); getikt = Date.now(); balkActie(e.target); } tik = null; });
    balk.addEventListener('mousedown', function (e) { e.preventDefault(); });
    balk.addEventListener('click', function (e) { if (Date.now() - getikt < 600) return; balkActie(e.target); });
    function openBlad() {
      srEl.classList.add('is-blad'); balk.hidden = true;
      if (document.activeElement === ta) { laatsteSel = ta.selectionStart; laatsteSelEind = ta.selectionEnd; ta.blur(); }
      api.track('toolkit_rijm_blad', { goodie: SLUG });
    }
    function sluitBlad() { srEl.classList.remove('is-blad'); }
    root.addEventListener('click', function (e) {
      if (e.target.closest('.sr-rijmbalk')) return;
      if (e.target.closest('[data-sr="blad-open"]')) openBlad();
      else if (e.target.closest('[data-sr="blad-dicht"]')) sluitBlad();
    });

    /* ---------- rondleiding: de eerste keer loopt de tool met je langs de onderdelen ---------- */
    var TOUR_OPSLAG = 'edtk-sintelligentie-uitleg', tour = null;
    function alle(s) { return Array.prototype.slice.call(root.querySelectorAll(s)); }
    var TOUR = [
      { doel: function () { return [q('.sr-vlak')]; }, titel: 'Jij schrijft het gedicht',
        tekst: 'Typ hier je gedicht. Er zit geen AI in deze tool: jij schrijft, de tool helpt met rijm en ritme.' },
      { doel: function () { return alle('.sr-g').concat([q('.sr-kopregel span')]); }, titel: 'Lettergrepen',
        tekst: 'Het cijfer voor elke regel is het aantal lettergrepen. Oranje betekent: deze regel heeft 3 of meer lettergrepen meer of minder dan de regel waarop hij rijmt.' },
      { doel: function () { return alle('.sr-chips > *').concat([q('.sr-kopregel span:last-child')]); }, titel: 'Rijmschema',
        tekst: 'De letters rechts laten zien welke regels op elkaar rijmen. Zelfde letter, zelfde rijm. De rijmwoorden zelf krijgen in je tekst dezelfde kleur.' },
      { alleen: 'desk', doel: function () { return [q('.sr-rijm')]; }, titel: 'Rijmwoorden',
        tekst: 'Klik op een woord in je gedicht en hier verschijnen woorden die erop rijmen. Klik op een rijmwoord en het komt aan het eind van je regel. Met het sterretje bewaar je een rijmpaar.' },
      { alleen: 'desk', doel: function () { return [q('.sr-paneeltabs')]; }, titel: 'Meer schrijfhulp',
        tekst: 'Jouw woorden: vul het cadeau of iets persoonlijks in en krijg woorden die erop rijmen. Rijmparen: de paren die je met het sterretje bewaarde. Introducties: klassieke openingen, bruggetjes en afsluiters.' },
      { alleen: 'mob', doel: function () { return [q('.sr-vlak')]; }, titel: 'Rijmwoorden',
        tekst: 'Tik op een woord in je gedicht. Boven je toetsenbord verschijnen woorden die erop rijmen. Tik er een aan en het komt aan het eind van je regel.' },
      { alleen: 'mob', doel: function () { return [q('[data-sr="blad-open"]')]; }, titel: 'Meer schrijfhulp',
        tekst: 'Hier vind je alles: rijmwoorden zoeken, Jouw woorden (rijm op het cadeau of iets persoonlijks), je bewaarde Rijmparen en klassieke Introducties.' },
      { doel: function () { return [q('.sr-voor')]; }, titel: 'Voor wie en je gedichten',
        tekst: 'Vul de naam in, dan komt die in de introducties en op de print. Bij Mijn gedichten begin je een nieuw gedicht of open je een eerder gedicht. Alles blijft in deze browser op dit apparaat.' },
      { doel: function () { return [q('.sr-stand')]; }, titel: 'Opmaken en printen',
        tekst: 'Klaar met schrijven? Bij Opmaken kies je een lettertype en een Sint-thema, en print je het gedicht of bewaar je het als PDF.' },
      { doel: function () { return alle('.sr-deel'); }, titel: 'Delen',
        tekst: 'Stuur je gedicht via WhatsApp of kopieer de tekst. Met Tool delen stuur je Sintelligentie door naar iemand die ook nog moet dichten.' }
    ];
    function tourStappen() { var m = isMobiel(); return TOUR.filter(function (t) { return !t.alleen || t.alleen === (m ? 'mob' : 'desk'); }); }
    function tourRect(els) {
      var l = Infinity, t = Infinity, r = -Infinity, b = -Infinity;
      els.forEach(function (el) {
        if (!el) return; var x = el.getBoundingClientRect(); if (!x.width && !x.height) return;
        l = Math.min(l, x.left); t = Math.min(t, x.top); r = Math.max(r, x.right); b = Math.max(b, x.bottom);
      });
      return l === Infinity ? null : { left: l, top: t, right: r, bottom: b, width: r - l, height: b - t };
    }
    function tourPlaats() {
      if (!tour) return;
      var stap = tour.stappen[tour.i], box = tourRect(stap.doel()), pad = 6, gat = tour.gat, kaart = tour.kaart;
      var vw = document.documentElement.clientWidth, vh = window.innerHeight;
      if (!box) { gat.style.width = gat.style.height = '0px'; gat.style.left = vw / 2 + 'px'; gat.style.top = vh / 2 + 'px'; }
      else {
        gat.style.left = (box.left - pad) + 'px'; gat.style.top = (box.top - pad) + 'px';
        gat.style.width = (box.width + pad * 2) + 'px'; gat.style.height = (box.height + pad * 2) + 'px';
      }
      var kw = kaart.offsetWidth, kh = kaart.offsetHeight, m = 16, x, y;
      if (!box) { x = (vw - kw) / 2; y = (vh - kh) / 2; }
      else if (vh - box.bottom - pad >= kh + m * 2) { y = box.bottom + pad + 12; x = box.left + box.width / 2 - kw / 2; }
      else if (box.top - pad >= kh + m * 2) { y = box.top - pad - 12 - kh; x = box.left + box.width / 2 - kw / 2; }
      else if (box.left - pad >= kw + m * 2) { x = box.left - pad - 12 - kw; y = box.top + box.height / 2 - kh / 2; }
      else if (vw - box.right - pad >= kw + m * 2) { x = box.right + pad + 12; y = box.top + box.height / 2 - kh / 2; }
      else { x = (vw - kw) / 2; y = vh - kh - m; }
      kaart.style.left = Math.max(m, Math.min(x, vw - kw - m)) + 'px';
      kaart.style.top = Math.max(m, Math.min(y, vh - kh - m)) + 'px';
    }
    function tourToon() {
      var stap = tour.stappen[tour.i], n = tour.stappen.length, els = stap.doel().filter(Boolean);
      tour.kaart.querySelector('h3').textContent = stap.titel;
      tour.kaart.querySelector('p').textContent = stap.tekst;
      tour.kaart.querySelector('.sr-tour-teller').textContent = (tour.i + 1) + ' van ' + n;
      tour.kaart.querySelector('[data-tour="terug"]').hidden = tour.i === 0;
      tour.kaart.querySelector('[data-tour="stop"]').hidden = tour.i === n - 1;
      tour.kaart.querySelector('[data-tour="verder"]').textContent = tour.i === n - 1 ? 'Aan de slag' : 'Volgende';
      var box = tourRect(els);
      if (box && (box.top < 80 || box.bottom > window.innerHeight - 80)) {
        var midden = window.scrollY + box.top + box.height / 2 - window.innerHeight / 2;
        window.scrollTo(0, Math.max(0, midden));
      }
      tourPlaats();
      requestAnimationFrame(tourPlaats);
      tour.kaart.querySelector('[data-tour="verder"]').focus({ preventScroll: true });
    }
    function tourStop(klaar) {
      if (!tour) return;
      api.track('toolkit_rijm_uitleg', { goodie: SLUG, actie: klaar ? 'klaar' : 'overgeslagen', stap: tour.i + 1 });
      tour.el.remove(); window.removeEventListener('scroll', tour.opnieuw, true); window.removeEventListener('resize', tour.opnieuw);
      document.removeEventListener('keydown', tour.toets, true);
      tour = null;
      try { localStorage.setItem(TOUR_OPSLAG, 'gezien'); localStorage.setItem(TIP_OPSLAG, 'weg'); } catch (e) {}
      tipEl.hidden = true; ververs();
    }
    function tourStart() {
      if (tour) return;
      wisselStand('schrijf'); sluitBlad(); toonBalk(false);
      if (document.activeElement && root.contains(document.activeElement)) document.activeElement.blur();
      alle('.sr-deelmenu').forEach(function (m) { m.hidden = true; });
      var el = document.createElement('div');
      el.className = 'sr-tour'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Uitleg');
      el.innerHTML = '<div class="sr-tour-gat"></div><div class="sr-tour-kaart" aria-live="polite"><h3></h3><p></p>' +
        '<div class="sr-tour-voet"><span class="sr-tour-teller"></span><button type="button" data-tour="stop">Overslaan</button>' +
        '<button type="button" data-tour="terug">Vorige</button><button type="button" data-tour="verder">Volgende</button></div></div>';
      srEl.appendChild(el);
      var raf = 0;
      tour = { el: el, gat: el.querySelector('.sr-tour-gat'), kaart: el.querySelector('.sr-tour-kaart'), stappen: tourStappen(), i: 0,
        opnieuw: function () { cancelAnimationFrame(raf); raf = requestAnimationFrame(tourPlaats); },
        toets: function (e) {
          if (e.key === 'Escape') { e.preventDefault(); tourStop(false); }
          else if (e.key === 'ArrowRight') { e.preventDefault(); tourVerder(1); }
          else if (e.key === 'ArrowLeft') { e.preventDefault(); tourVerder(-1); }
        } };
      el.addEventListener('click', function (e) {
        var b = e.target.closest('[data-tour]'); if (!b) return;
        var w = b.getAttribute('data-tour');
        if (w === 'stop') tourStop(false); else tourVerder(w === 'verder' ? 1 : -1);
      });
      window.addEventListener('scroll', tour.opnieuw, true); window.addEventListener('resize', tour.opnieuw);
      document.addEventListener('keydown', tour.toets, true);
      api.track('toolkit_rijm_uitleg', { goodie: SLUG, actie: 'start' });
      tourToon();
    }
    function tourVerder(d) {
      var i = tour.i + d;
      if (i < 0) return;
      if (i >= tour.stappen.length) { tourStop(true); return; }
      tour.i = i; tourToon();
    }
    q('[data-sr="uitleg"]').addEventListener('click', tourStart);
    function tourEersteKeer() {
      var gezien = false;
      try { gezien = localStorage.getItem(TOUR_OPSLAG) === 'gezien'; } catch (e) { gezien = true; }
      if (!gezien && srEl.isConnected) setTimeout(tourStart, 500);
    }

    /* ---------- start ---------- */
    try { var b0 = JSON.parse(localStorage.getItem(LIJST_OPSLAG) || 'null'); if (b0 && b0.gedichten && b0.gedichten.length) boek = b0; } catch (e) {}
    if (!boek.gedichten.length) {
      var oudT = null, oudV = '';
      try { oudT = localStorage.getItem(OPSLAG); oudV = localStorage.getItem(OPSLAG + '-voor') || ''; } catch (e) {}
      nieuwGedicht(oudT && oudT.trim() ? oudT : VOORBEELD + '\n', oudV);
    }
    var g0 = actief(); boek.actief = g0.id;
    ta.value = g0.tekst; naam = g0.voor; naamVeld.value = naam;
    tekenNaam(); tekenMenu(); zetIngredienten(); tekenParen(); opslaan();
    ververs();

    fetch(api.base + 'goodies/sint-rijmhulp-data.txt?v=1').then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.text();
    }).then(function (tekst) {
      E = bouw(tekst);
      ververs(); zetIngredienten(); tekenParen();
      var rg = regelsVan(ta.value), laatsteR = -1;
      rg.forEach(function (r, i) { if (r.trim()) laatsteR = i; });
      if (laatsteR < 0) { zoek('Sinterklaas'); kiesPaneel('intro'); autoIntro = true; }
      else if (!doelOpRegel(laatsteR)) zoek('Sinterklaas');
      tourEersteKeer();
    }).catch(function () {
      status.textContent = 'Het rijmwoordenboek laadt nu niet. Ververs de pagina en probeer het opnieuw.';
    });
  };

  // voor tests in de preview
  window.EDGPT_SINT_RIJM = { rijmen: function (w, s, m) { return E ? rijmen(w, s, m) : null; }, lettergrepen: function (t) { return E ? lettergrepen(t) : null; }, klassen: function (w) { return E ? klassen(w) : null; } };
})();
