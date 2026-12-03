/*
 * Guide www.ed-gpt.nl/poster (2-12-2026): bestemming van "Comment POSTER" uit clone-video #039 "€1 design vs €1.000 design".
 * Opzet volgt de council van 2-12-2026 (stukmap 039/guide/council-transcript-20261202.md):
 *  - de vijf stappen en de prompts staan open; alleen de huisstijlmap-template gaat per mail (mailadres via de DM)
 *  - mailformulier staat bovenaan direct onder de slider én onderaan (3-12: 13 reageerders, 0 aanmeldingen met alleen onderaan)
 *  - onderaan wie Ed is en wat hij verkoopt, CTA "stuur WERK in een DM" (2-12: TEAM was te specifiek, niet iedereen heeft een team); geen adviesgesprek
 * Stijl: dezelfde huisstijl als de live /gif-pagina (Raleway, Space Grotesk, geel #FFD02F, papier), zodat de guides één familie zijn.
 *
 * Squarespace-codeblok (twee regels), pagina 'Poster', slug poster, Not Linked:
 *   <div class="edgpt-poster-guide"></div>
 *   <script src="https://mowelan.github.io/edgpt-toolkit/poster-guide.js" defer></script>
 */
(function () {
  'use strict';
  if (window.__edgptPosterGuide) return; window.__edgptPosterGuide = true;
  var me = document.currentScript || document.querySelector('script[src*="poster-guide.js"]');
  var BASE = me.src.replace(/[^\/]*(\?.*)?$/, '');
  var IMG = BASE + 'img/poster/';
  var STIL = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var DM = 'https://ig.me/m/edgpt_nl';
  // Brevo-formulieren (account info@ed-gpt.nl, 2-12-2026, zie stukmap 039/guide/BREVO.md).
  // A = Freebie-aanvraag -> lijst #3 Freebies; B = Nieuwsbrief-aanmelding -> lijst #4, alleen met het aparte vinkje.
  var BREVO = 'https://338c716d.sibforms.com/serve/';
  var AANMELD_URL = BREVO + 'MUIFAF5zHSKmAkvko2kVX82_tWtonu9VPmqSeoyHcQz_uvmOvKicptgix4EWq84-wbNjkq9JXAq1EEHeWCx4_BMNCLHa5lzLLxyHrvzPg7FpvIv18kcxqeREffdebR0yXdUVBmfKxj-FyhX6JWPa7j0pLC_ISYOiqx1sj1bWbpE1UlRia2c37D-kth5mnOv6qRo_1C_4xaCRUr1N0A==';
  var NIEUWSBRIEF_URL = BREVO + 'MUIFAHsqVrJRimKl7zeAmxo-Iry52QFA4mK_5EhaBu8yVLunXIw7yILsnFlyIGEdYrxp9X3LCJK07BmAIwTx5icA9h8XMDdQwEb93La0wPHnusIchoXN6Tg3fPCk3msggqBEu7fWxRSnM4dj6dpGf4VoOVB4kpsiZ6ax11sPIPdY_Nc05BwwZzuYXhbX_QmMwdLeaV68U9dn9Sqarw==';

  // Prompts: staan open op de pagina (council). Ed controleert de tekst voor livegang.
  var PROMPT_POSTER = 'Maak een poster in HTML en CSS, formaat A3 staand (297 x 420 mm), die ik als PDF kan printen.\n\n' +
    'Gebruik alleen mijn huisstijl uit de bijlagen: de kleuren uit kleuren.txt (hexcodes), de fonts uit de map Fonts (laad ze met @font-face) en mijn logo als SVG. ' +
    'De beelden in Inspiratie zijn voorbeelden van de sfeer die ik zoek; neem de opbouw en het gevoel over, kopieer ze niet.\n\n' +
    'Tekst op de poster:\n- Kop: [jouw kop]\n- Subregel: [één zin]\n- Onderaan: [website] en [slogan]\n\n' +
    'Eisen:\n- Alle tekst is echte tekst, geen afbeelding van tekst.\n- Elk blok staat los (position: absolute), zodat ik het makkelijk kan verschuiven.\n' +
    '- @page { size: 297mm 420mm; margin: 0 } en print-color-adjust: exact, zodat achtergrondkleuren meeprinten.\n- Geef één los .html-bestand terug.';
  var PROMPT_AFLOOP = 'Mijn drukker vraagt 3 mm afloop. Maak de pagina 303 x 426 mm, laat de achtergrond tot de rand doorlopen en houd alle tekst minstens 10 mm van de snijrand.';

  var STAPPEN = [
    { kop: 'Verzamel eerst je eigen inspiratie', beeld: 'stap-pinterest.webp', bw: 1200, bh: 693, alt: 'Pinterest-bord met posters als inspiratie',
      tekst: ['Vraag je ChatGPT om inspiratie, dan krijg je het gemiddelde van alles wat het ooit zag. Daarom zoek ik eerst zelf: op Pinterest maak ik een bord met posters die ik mooi vind, in de stijl die bij het merk past.',
              'Een handvol sterke voorbeelden is genoeg. Die sla je op in de map Inspiratie van je huisstijlmap, zodat je ze in stap 3 kunt meesturen.'] },
    { kop: 'Geef een huisstijlmap mee', beeld: 'stap-huisstijlmap.webp', bw: 590, bh: 436, alt: 'Finder-venster met de mappen Fonts, Inspiratie, Kleuren en Logo’s',
      tekst: ['Een AI raadt je huisstijl niet. Geef hem daarom alles wat een ontwerper ook zou krijgen, netjes in één map: je logo’s als SVG, je fonts als bestand, je kleuren als hexcode in een tekstbestand en je inspiratie.',
              'Die map maak je één keer en gebruik je daarna voor elke poster, flyer of social visual.'],
      lijst: ['Logo’s: SVG, zodat ze op elk formaat scherp blijven', 'Fonts: de .woff2- of .ttf-bestanden van je huisletter', 'Kleuren: kleuren.txt met de hexcodes, bijvoorbeeld #1530C8', 'Inspiratie: de voorbeelden uit stap 1'] },
    { kop: 'Laat de poster in HTML maken', beeld: 'poster-1000-euro.webp', bw: 900, bh: 1273, alt: 'Poster in HTML gemaakt met de huisstijl van Studio DVC', smal: true,
      tekst: ['Een poster als plaatje kun je alleen opnieuw laten genereren, met de kans dat alles verschuift. Een poster in HTML is een webpagina op postermaat: de tekst is echte tekst, de kleuren zijn exact je hexcodes en je logo blijft vector.',
              'Upload de bestanden uit je huisstijlmap in Claude of ChatGPT en gebruik deze prompt. Vul de tekst tussen haken zelf in.'],
      prompt: PROMPT_POSTER },
    { kop: 'Kleine aanpassingen doe je zelf', video: 'stap-zelf-aanpassen.mp4', poster: 'stap-zelf-aanpassen.jpg', bw: 960, bh: 1358, alt: 'Muis klikt in de poster en typt een woord bij', smal: true,
      tekst: ['Wil je één woord veranderen, dan hoef je de AI niet opnieuw te vragen. Open het .html-bestand in een teksteditor (TextEdit in platte tekst, of VS Code), zoek de zin met Cmd+F, pas hem aan en sla op. Ververs de poster in je browser en je ziet het meteen.',
              'Zo blijft de rest precies zoals hij was, en dat is bij een nieuwe generatie nooit zeker.'] },
    { kop: 'Exporteer een printklare PDF', zoom: true,
      tekst: ['Een plaatje uit ChatGPT is een JPG van een paar duizend pixels. Op A2 zie je dat meteen: zachte letters en blokjes in het logo. Een PDF uit HTML bevat tekst en vormen als vector en blijft op elk formaat scherp.',
              'Open je poster in Chrome, kies Afdrukken (Cmd+P) en dan Opslaan als PDF. Zet Marges op Geen en vink Achtergrondafbeeldingen aan. Het formaat komt uit de @page-regel van stap 3.'],
      extra: 'Vraagt je drukker om afloop? Stuur dan deze prompt achteraan:', prompt: PROMPT_AFLOOP }
  ];

  var CSS = '' +
    '.fluid-engine:has(.edgpt-poster-guide){grid-template-rows:repeat(8,minmax(0,auto))!important;row-gap:0!important}' +
    '.fluid-engine:has(.edgpt-poster-guide) .fe-block:has(.edgpt-poster-guide){grid-row:1/-1!important;grid-column:1/-1!important}' +
    'body:has(.edgpt-poster-guide){overflow-x:clip;}' +
    '.edgpt-poster-guide{max-width:1180px;margin:0 auto;padding:0 0 40px;}' +
    '.pg{--ink:#1A1A1A;--ink70:#4A4A4A;--ink50:#7A7A7A;--y:#FFD02F;--yt:#FFF4CC;--paper:#F2EEE4;--line:rgba(26,26,26,.12);--ease:cubic-bezier(.2,.8,.2,1);font-family:"Raleway",system-ui,sans-serif;color:var(--ink);font-size:19px;line-height:1.7;}' +
    '.pg *{box-sizing:border-box;}.pg p{margin:0 0 18px;}' +
    '.pg a:focus-visible,.pg button:focus-visible{outline:3px solid #2563eb;outline-offset:3px;}' +
    '.pg h1{font:700 clamp(40px,6.2vw,80px)/.98 "Space Grotesk",sans-serif;letter-spacing:-.045em;margin:20px 0 22px;}' +
    '.pg h2{font:700 clamp(28px,3.6vw,42px)/1.06 "Space Grotesk",sans-serif;letter-spacing:-.035em;margin:0 0 18px;}' +
    '.pg-mark{background:linear-gradient(transparent 58%,var(--y) 58%,var(--y) 92%,transparent 92%);padding:0 .06em;}' +
    '.pg-kicker{display:inline-flex;align-items:center;gap:8px;font:700 13px "Raleway",sans-serif;letter-spacing:.04em;background:var(--y);border-radius:999px;padding:6px 14px;}' +
    '.pg-btn{display:inline-flex;align-items:center;justify-content:center;gap:10px;min-height:54px;padding:0 28px;border-radius:999px;border:0;background:var(--y);color:var(--ink)!important;font:600 16px "Raleway",sans-serif;text-decoration:none!important;cursor:pointer;box-shadow:0 4px 0 var(--ink);transition:transform .2s var(--ease),box-shadow .2s var(--ease);}' +
    '.pg-btn:hover{transform:translateY(-2px);box-shadow:0 6px 0 var(--ink);}.pg-btn:active{transform:translateY(3px);box-shadow:0 1px 0 var(--ink);}' +
    '.pg-btn.leeg{background:#fff;}' +
    /* hero */
    '.pg-hero{display:grid;grid-template-columns:1fr 1fr;gap:clamp(28px,5vw,72px);align-items:center;padding:clamp(40px,6vw,96px) 16px clamp(32px,4vw,56px);}' +
    '.pg-hero .lead{font-size:clamp(18px,1.6vw,21px);line-height:1.6;color:var(--ink70);max-width:36ch;}' +
    '.pg-cta{display:flex;flex-wrap:wrap;gap:14px;margin-top:8px;}' +
    /* voor/na-schuif */
    '.pg-vn{position:relative;aspect-ratio:900/1262;max-width:480px;width:100%;justify-self:center;border-radius:22px;overflow:hidden;box-shadow:0 1px 2px rgba(26,26,26,.06),0 50px 90px -40px rgba(26,26,26,.45);touch-action:pan-y;user-select:none;cursor:ew-resize;background:#ddd;}' +
    '.pg-vn img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block;pointer-events:none;}' +
    '.pg-vn .na{clip-path:inset(0 0 0 var(--x,50%));}' +
    '.pg-vn .lijn{position:absolute;top:0;bottom:0;left:var(--x,50%);width:3px;margin-left:-1.5px;background:#fff;box-shadow:0 0 0 1px rgba(26,26,26,.15);}' +
    '.pg-vn .greep{position:absolute;top:50%;left:var(--x,50%);width:52px;height:52px;margin:-26px 0 0 -26px;border-radius:50%;background:var(--y);box-shadow:0 4px 0 var(--ink);display:flex;align-items:center;justify-content:center;border:0;cursor:ew-resize;}' +
    '.pg-vn .greep svg{width:26px;height:26px;}' +
    '.pg-vn .lab{position:absolute;top:14px;font:700 14px "Space Grotesk",sans-serif;padding:6px 12px;border-radius:999px;}' +
    '.pg-vn .lab.l{left:14px;background:rgba(26,26,26,.78);color:#fff;}.pg-vn .lab.r{right:14px;background:var(--y);color:var(--ink);}' +
    /* stappen */
    '.pg-body{max-width:1080px;margin:0 auto;padding:clamp(32px,5vw,72px) 16px 0;}' +
    '.pg-stap{display:grid;grid-template-columns:1.1fr .9fr;gap:clamp(24px,4vw,56px);align-items:start;margin-bottom:clamp(64px,9vw,120px);}' +
    '.pg-stap.om .pg-tekst{order:2;}' +
    '.pg-nr{display:inline-flex;align-items:center;gap:10px;font:500 13px/1 "JetBrains Mono",ui-monospace,Menlo,monospace;letter-spacing:.08em;color:var(--ink50);margin-bottom:14px;}' +
    '.pg-nr b{display:inline-flex;width:34px;height:34px;border-radius:50%;background:var(--y);color:var(--ink);align-items:center;justify-content:center;font:700 16px "Space Grotesk",sans-serif;}' +
    '.pg-lijst{list-style:none;padding:0;margin:0 0 18px;display:grid;gap:8px;}' +
    '.pg-lijst li{position:relative;padding-left:26px;font-size:17px;line-height:1.55;}' +
    '.pg-lijst li::before{content:"";position:absolute;left:4px;top:.62em;width:10px;height:10px;border-radius:3px;background:var(--y);box-shadow:0 0 0 1px var(--ink);}' +
    '.pg-fig{margin:0;border-radius:18px;overflow:hidden;background:#fff;box-shadow:0 1px 2px rgba(26,26,26,.06),0 40px 70px -36px rgba(26,26,26,.4);}' +
    '.pg-fig.smal{max-width:380px;justify-self:center;width:100%;}' +
    '.pg-fig img,.pg-fig video{display:block;width:100%;height:auto;}' +
    /* prompt */
    '.pg-prompt{position:relative;background:#fff;border:1px solid var(--line);border-radius:18px;padding:20px 20px 18px;margin:6px 0 18px;box-shadow:0 20px 40px -30px rgba(26,26,26,.35);}' +
    '.pg-prompt pre{margin:0 0 14px;white-space:pre-wrap;font:15px/1.6 "JetBrains Mono",ui-monospace,Menlo,monospace;color:var(--ink);max-height:320px;overflow:auto;}' +
    '.pg-kopieer{font:600 14px "Raleway",sans-serif;min-height:42px;padding:0 18px;border-radius:999px;border:0;background:var(--ink);color:#fff;cursor:pointer;}' +
    '.pg-kopieer.ok{background:#1F7A3F;}' +
    '.pg-klein{font-size:16px;color:var(--ink70);}' +
    /* zoom jpg vs pdf */
    '.pg-zoom{display:grid;grid-template-columns:1fr 1fr;gap:14px;}' +
    '.pg-zoom figure{position:relative;margin:0;border-radius:16px;overflow:hidden;box-shadow:0 30px 60px -34px rgba(26,26,26,.45);}' +
    '.pg-zoom img.z{display:block;width:100%;height:auto;image-rendering:pixelated;}' +
    '.pg-zoom img.i{position:absolute;right:10px;bottom:10px;width:clamp(56px,7vw,84px);height:auto;filter:drop-shadow(0 4px 10px rgba(0,0,0,.3));}' +
    '.pg-zoom figcaption{position:absolute;left:10px;top:10px;font:700 13px "Space Grotesk",sans-serif;padding:5px 10px;border-radius:999px;background:rgba(26,26,26,.78);color:#fff;}' +
    '.pg-zoom .goed figcaption{background:var(--y);color:var(--ink);}' +
    /* template + team */
    '.pg-blok{border-radius:28px;padding:clamp(28px,4vw,52px);margin:0 auto clamp(40px,6vw,72px);max-width:1080px;}' +
    '.pg-template{background:var(--yt);border:1px solid rgba(26,26,26,.1);display:grid;grid-template-columns:1.2fr .8fr;gap:28px;align-items:center;}' +
    '.pg-map{font:15px/1.9 "JetBrains Mono",ui-monospace,Menlo,monospace;background:#fff;border-radius:16px;padding:18px 20px;box-shadow:0 20px 40px -30px rgba(26,26,26,.35);}' +
    '.pg-boven{margin-top:0;}' +
    '.pg-map div{white-space:nowrap;}.pg-map .s{padding-left:22px;color:var(--ink70);}' +
    '.pg-team{background:var(--ink);color:#fff;}' +
    '.pg-team h2{color:#fff;}.pg-team p{color:rgba(255,255,255,.8);max-width:58ch;}' +
    '.pg-team .pg-btn{box-shadow:0 4px 0 #fff;}.pg-team .pg-btn:hover{box-shadow:0 6px 0 #fff;}' +
    '.pg-form{margin-top:6px;max-width:560px;}' +
    '.pg-veld{display:flex;gap:10px;flex-wrap:wrap;}' +
    '.pg-veld input{flex:1 1 240px;min-height:54px;border-radius:999px;border:1px solid rgba(26,26,26,.25);background:#fff;padding:0 22px;font:500 17px "Raleway",sans-serif;color:var(--ink);}' +
    '.pg-veld input:focus{outline:3px solid #2563eb;outline-offset:2px;}' +
    '.pg-vink{display:flex;gap:10px;align-items:flex-start;margin-top:14px;font-size:15px;line-height:1.5;color:var(--ink70);cursor:pointer;}' +
    '.pg-vink input{width:20px;height:20px;margin-top:2px;flex:none;accent-color:var(--ink);}' +
    '.pg-melding{margin:12px 0 0;font-size:15px;font-weight:600;min-height:1.5em;}.pg-melding.fout{color:#B91C1C;}.pg-melding.ok{color:#1F7A3F;}' +
    '.pg-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);}' +
    /* binnenkomen */
    '.pg-rv{opacity:0;transform:translateY(34px);transition:opacity .8s var(--ease),transform .8s var(--ease);}.pg-rv.is-in{opacity:1;transform:none;}' +
    '@media (max-width:820px){.pg-hero,.pg-stap,.pg-template{grid-template-columns:1fr;}.pg-stap.om .pg-tekst{order:0;}.pg-vn{max-width:420px;}}' +
    '@media (prefers-reduced-motion:reduce){.pg-rv{opacity:1;transform:none;transition:none;}}';

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function meet(naam, extra) { try { if (window.gtag) window.gtag('event', naam, extra || {}); } catch (e) {} }
  var PIJL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l-6 6 6 6M15 6l6 6-6 6"/></svg>';

  function prompt(t, id) {
    return '<div class="pg-prompt"><pre id="' + id + '">' + esc(t) + '</pre><button class="pg-kopieer" type="button" data-kopieer="' + id + '">Kopieer prompt</button></div>';
  }

  function stap(s, i) {
    var beeld = '';
    if (s.video) beeld = '<figure class="pg-fig' + (s.smal ? ' smal' : '') + '"><video src="' + IMG + s.video + '" poster="' + IMG + s.poster + '" width="' + s.bw + '" height="' + s.bh + '" muted loop playsinline preload="metadata" aria-label="' + esc(s.alt) + '"></video></figure>';
    else if (s.zoom) beeld = '<div class="pg-zoom">' +
      '<figure><img class="z" src="' + IMG + 'zoom-jpg.webp" width="700" height="700" alt="Uitsnede van de JPG-poster op A2: korrelig" loading="lazy"><img class="i" src="' + IMG + 'icoon-jpeg.png" alt=""><figcaption>JPG op A2</figcaption></figure>' +
      '<figure class="goed"><img class="z" src="' + IMG + 'zoom-pdf.webp" width="700" height="700" alt="Uitsnede van de PDF-poster op A2: scherp" loading="lazy"><img class="i" src="' + IMG + 'icoon-pdf.png" alt=""><figcaption>PDF op A2</figcaption></figure></div>';
    else beeld = '<figure class="pg-fig' + (s.smal ? ' smal' : '') + '"><img src="' + IMG + s.beeld + '" width="' + s.bw + '" height="' + s.bh + '" alt="' + esc(s.alt) + '" loading="lazy"></figure>';
    var tekst = s.tekst.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') +
      (s.lijst ? '<ul class="pg-lijst">' + s.lijst.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul>' : '') +
      (s.extra ? '<p class="pg-klein">' + esc(s.extra) + '</p>' : '') +
      (s.prompt ? prompt(s.prompt, 'pg-p' + i) : '');
    return '<section class="pg-stap pg-rv' + (i % 2 ? ' om' : '') + '" id="stap-' + (i + 1) + '"><div class="pg-tekst"><div class="pg-nr"><b>' + (i + 1) + '</b>STAP ' + (i + 1) + ' VAN 5</div><h2>' + esc(s.kop) + '</h2>' + tekst + '</div>' + beeld + '</section>';
  }

  /* template-blok: bovenaan direct onder de slider en nog eens onderaan (Ed, 3-12) */
  function templateBlok(plek) {
    var boven = plek === 'boven', id = 'pg-mail-' + plek;
    return '<section class="pg-blok pg-template' + (boven ? ' pg-boven' : ' pg-rv') + '"' + (boven ? ' id="template"' : '') + ' data-plek="' + plek + '"><div>' +
        '<span class="pg-kicker">Gratis in je mail</span>' +
        '<h2 style="margin-top:16px">' + (boven ? 'De huisstijlmap-template' : 'Nog geen template? Hij staat zo in je mail') + '</h2>' +
        '<p>De mappenstructuur uit stap 2, een kleuren.txt om in te vullen, de prompt uit stap 3 en een voorbeeldposter in HTML die je meteen kunt openen en aanpassen.</p>' +
        '<form class="pg-form" novalidate>' +
          '<label class="pg-sr" for="' + id + '">Je e-mailadres</label>' +
          '<div class="pg-veld"><input id="' + id + '" name="email" type="email" autocomplete="email" placeholder="jij@bedrijf.nl" required>' +
          '<button class="pg-btn" type="submit">Mail me de template</button></div>' +
          '<label class="pg-vink"><input type="checkbox" name="nieuwsbrief" value="ja"> Ja, stuur me ook je AI-tips voor marketing. Los van de template, afmelden kan altijd.</label>' +
          '<p class="pg-melding" role="status" aria-live="polite"></p>' +
        '</form>' +
      '</div><div class="pg-map" aria-label="Inhoud van de template">' +
        '<div>Huisstijlmap/</div><div class="s">Logo’s/</div><div class="s">Fonts/</div><div class="s">Kleuren/kleuren.txt</div><div class="s">Inspiratie/</div><div class="s">prompt-poster.txt</div><div class="s">voorbeeldposter.html</div>' +
      '</div></section>';
  }

  function render(root) {
    if (!document.getElementById('pg-css')) { var st = document.createElement('style'); st.id = 'pg-css'; st.textContent = CSS; document.head.appendChild(st); }
    root.innerHTML = '<div class="pg">' +
      '<header class="pg-hero"><div>' +
        '<span class="pg-kicker">Guide bij de video</span>' +
        '<h1>Van €1 design naar <span class="pg-mark">€1.000 design</span></h1>' +
        '<p class="lead">Een poster laten maken in ChatGPT kan iedereen. Met deze vijf stappen houd je zelf de regie over je huisstijl, je tekst en je printbestand.</p>' +
        '<div class="pg-cta"><a class="pg-btn" href="#stap-1">Naar de 5 stappen</a><a class="pg-btn leeg" href="#template">Huisstijlmap-template</a></div>' +
      '</div>' +
      '<div class="pg-vn" style="--x:50%" role="group" aria-label="Voor en na: schuif om te vergelijken">' +
        '<img src="' + IMG + 'poster-1-euro.webp" alt="Poster uit ChatGPT met een enkele prompt">' +
        '<img class="na" src="' + IMG + 'poster-1000-euro.webp" alt="Poster in HTML met eigen huisstijl">' +
        '<span class="lijn"></span><button class="greep" type="button" aria-label="Schuif tussen voor en na">' + PIJL + '</button>' +
        '<span class="lab l">€1</span><span class="lab r">€1.000</span>' +
      '</div></header>' +
      templateBlok('boven') +
      '<div class="pg-body">' + STAPPEN.map(stap).join('') + '</div>' +
      templateBlok('onder') +
      '<section class="pg-blok pg-team pg-rv">' +
        '<h2>Wil je dit ook op je werk gebruiken?</h2>' +
        '<p>Ik ben Ed en ik leer mensen en teams om AI te laten werken met de huisstijl van hun eigen bedrijf, zodat alles wat ze maken klopt. Dat doe ik met jullie eigen merk en jullie eigen werk, niet met voorbeelden.</p>' +
        '<div class="pg-cta"><a class="pg-btn" href="' + DM + '" target="_blank" rel="noopener" data-meet="poster_team_dm">Stuur WERK in een DM</a></div>' +
      '</section>' +
    '</div>';

    var pg = root.querySelector('.pg');
    vergelijk(pg.querySelector('.pg-vn'));
    kopieer(pg);
    pg.querySelectorAll('.pg-form').forEach(aanmelden);
    binnen(pg);
    videos(pg);
    pg.querySelectorAll('[data-meet]').forEach(function (a) { a.addEventListener('click', function () { meet(a.getAttribute('data-meet')); }); });
  }

  /* voor/na: slepen, klikken of pijltjestoetsen */
  function vergelijk(vn) {
    var greep = vn.querySelector('.greep'), x = 50, sleept = false;
    function zet(p) { x = Math.max(3, Math.min(97, p)); vn.style.setProperty('--x', x + '%'); }
    function vanEvent(e) { var r = vn.getBoundingClientRect(); zet((e.clientX - r.left) / r.width * 100); }
    vn.addEventListener('pointerdown', function (e) { sleept = true; vn.setPointerCapture(e.pointerId); vanEvent(e); meet('poster_vergelijk'); });
    vn.addEventListener('pointermove', function (e) { if (sleept) vanEvent(e); });
    vn.addEventListener('pointerup', function () { sleept = false; });
    vn.addEventListener('pointercancel', function () { sleept = false; });
    greep.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { zet(x - 5); e.preventDefault(); }
      if (e.key === 'ArrowRight') { zet(x + 5); e.preventDefault(); }
    });
    // eenmalige hint: de schuif zwaait kort heen en weer als hij in beeld komt
    if (STIL || !('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return; io.disconnect();
      var t0 = null;
      (function stap(t) { if (sleept) return; if (!t0) t0 = t; var p = (t - t0) / 1600; if (p >= 1) { zet(50); return; } zet(50 + Math.sin(p * Math.PI * 2) * 22 * (1 - p)); requestAnimationFrame(stap); })(performance.now());
    }, { threshold: .6 });
    io.observe(vn);
  }

  function kopieer(pg) {
    pg.querySelectorAll('[data-kopieer]').forEach(function (b) {
      b.addEventListener('click', function () {
        var t = document.getElementById(b.getAttribute('data-kopieer')).textContent;
        function ok() { b.textContent = 'Gekopieerd'; b.classList.add('ok'); meet('poster_prompt_copy', { prompt: b.getAttribute('data-kopieer') }); setTimeout(function () { b.textContent = 'Kopieer prompt'; b.classList.remove('ok'); }, 2000); }
        function oud() {
          var ta = document.createElement('textarea'); ta.value = t; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;opacity:0;top:0;left:0';
          document.body.appendChild(ta); ta.select(); var gelukt = false; try { gelukt = document.execCommand('copy'); } catch (e) {}
          ta.remove(); if (gelukt) ok();
        }
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, oud); else oud();
      });
    });
  }

  /* template aanvragen: post naar de nieuwsbrieftool; nieuwsbrief alleen met het aparte vinkje */
  function aanmelden(form) {
    var melding = form.querySelector('.pg-melding'), knop = form.querySelector('button');
    function zeg(t, soort) { melding.textContent = t; melding.className = 'pg-melding ' + (soort || ''); }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var mail = form.email.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) { zeg('Vul een geldig e-mailadres in.', 'fout'); form.email.focus(); return; }
      if (!AANMELD_URL) { zeg('Het formulier is nog niet gekoppeld.', 'fout'); return; }
      knop.disabled = true; zeg('Even geduld...');
      function brevo(url) {
        var d = new FormData(); d.set('EMAIL', mail); d.set('email_address_check', ''); d.set('locale', 'nl'); d.set('html_type', 'simple');
        return fetch(url, { method: 'POST', body: d, mode: 'no-cors' });
      }
      var nb = form.nieuwsbrief.checked;
      Promise.all([brevo(AANMELD_URL)].concat(nb ? [brevo(NIEUWSBRIEF_URL)] : [])).then(function () {
        zeg('Gelukt! De template komt naar ' + mail + '. Check ook je spam.', 'ok');
        meet('poster_template_aanvraag', { nieuwsbrief: nb ? 'ja' : 'nee', plek: form.closest('[data-plek]').getAttribute('data-plek') });
        form.reset();
      }, function () { zeg('Dat ging mis. Probeer het zo nog eens.', 'fout'); }).then(function () { knop.disabled = false; });
    });
  }

  function binnen(pg) {
    var els = pg.querySelectorAll('.pg-rv');
    if (STIL || !('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('is-in'); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -10% 0px' });
    els.forEach(function (e) { io.observe(e); });
  }

  /* de simulatie speelt alleen als hij in beeld is */
  function videos(pg) {
    var vs = pg.querySelectorAll('video');
    if (STIL || !('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { var v = e.target; if (e.isIntersecting) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause(); });
    }, { threshold: .4 });
    vs.forEach(function (v) { io.observe(v); });
  }

  function init() { Array.prototype.forEach.call(document.querySelectorAll('.edgpt-poster-guide'), render); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
