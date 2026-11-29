/* =====================================================================
   Tithi & Utsav — hand-built SVG artwork for the "Popular Vrat & Tithi"
   cards (no images, no icon fonts). Each icon has its own gradient ids.
   ===================================================================== */
window.TU_ICONS = {

  /* Ekadashi — lotus in glowing line work */
  ekadashi:
    '<svg viewBox="0 0 120 100" aria-hidden="true" focusable="false">' +
      '<defs>' +
        '<linearGradient id="ek-s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF8AD8"/><stop offset=".55" stop-color="#FF4FA3"/><stop offset="1" stop-color="#FFB347"/></linearGradient>' +
        '<linearGradient id="ek-i" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE36E"/><stop offset="1" stop-color="#FF7A3D"/></linearGradient>' +
        '<filter id="ek-g" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
      '</defs>' +
      '<g fill="none" stroke-linejoin="round" stroke-linecap="round" filter="url(#ek-g)">' +
        /* outer petals */
        '<path d="M60 80 C42 80 18 70 8 50 C24 48 40 54 52 66" stroke="url(#ek-s)" stroke-width="3.2"/>' +
        '<path d="M60 80 C78 80 102 70 112 50 C96 48 80 54 68 66" stroke="url(#ek-s)" stroke-width="3.2"/>' +
        /* side petals */
        '<path d="M60 80 C44 74 28 56 30 30 C44 38 54 52 58 66" stroke="url(#ek-s)" stroke-width="3.2"/>' +
        '<path d="M60 80 C76 74 92 56 90 30 C76 38 66 52 62 66" stroke="url(#ek-s)" stroke-width="3.2"/>' +
        /* centre petal */
        '<path d="M60 80 C48 66 46 36 60 12 C74 36 72 66 60 80 Z" stroke="url(#ek-s)" stroke-width="3.4"/>' +
        /* inner glow petals */
        '<path d="M60 74 C53 64 52 46 60 30 C68 46 67 64 60 74 Z" stroke="url(#ek-i)" stroke-width="2.4"/>' +
        '<path d="M57 76 C46 70 40 60 40 48 C48 54 54 62 57 70" stroke="url(#ek-i)" stroke-width="2.2"/>' +
        '<path d="M63 76 C74 70 80 60 80 48 C72 54 66 62 63 70" stroke="url(#ek-i)" stroke-width="2.2"/>' +
        /* water line */
        '<path d="M26 86 Q60 94 94 86" stroke="url(#ek-s)" stroke-width="2.6"/>' +
      '</g>' +
    '</svg>',

  /* Purnima — full moon with soft clouds */
  purnima:
    '<svg viewBox="0 0 120 100" aria-hidden="true" focusable="false">' +
      '<defs>' +
        '<radialGradient id="pu-m" cx="42%" cy="38%" r="65%"><stop offset="0" stop-color="#FFF8D0"/><stop offset=".45" stop-color="#FFD866"/><stop offset=".85" stop-color="#F3A626"/><stop offset="1" stop-color="#D9821A"/></radialGradient>' +
        '<radialGradient id="pu-h" cx="50%" cy="50%" r="50%"><stop offset=".55" stop-color="#FFD25A" stop-opacity=".75"/><stop offset="1" stop-color="#FFB020" stop-opacity="0"/></radialGradient>' +
        '<linearGradient id="pu-c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE7B0" stop-opacity=".95"/><stop offset="1" stop-color="#F0A24A" stop-opacity=".55"/></linearGradient>' +
      '</defs>' +
      '<circle cx="60" cy="44" r="44" fill="url(#pu-h)"/>' +
      '<circle cx="60" cy="44" r="30" fill="url(#pu-m)"/>' +
      '<g fill="#C9781B" opacity=".28">' +
        '<ellipse cx="50" cy="36" rx="7" ry="5.5"/><ellipse cx="68" cy="31" rx="4.5" ry="3.5"/><ellipse cx="70" cy="50" rx="8" ry="6"/>' +
        '<ellipse cx="52" cy="54" rx="4" ry="3"/><ellipse cx="59" cy="44" rx="3" ry="2.4"/><ellipse cx="41" cy="46" rx="3.2" ry="2.6"/>' +
      '</g>' +
      '<circle cx="51" cy="35" r="10" fill="#FFFBE6" opacity=".35"/>' +
      '<g fill="url(#pu-c)">' +
        '<path d="M14 82 C14 75 21 71 28 73 C31 66 41 65 46 70 C52 66 60 69 61 75 C67 74 72 78 71 83 Z"/>' +
        '<path d="M58 84 C58 78 64 75 70 77 C74 71 84 71 88 76 C94 74 101 77 101 83 C105 83 108 85 108 87 L58 87 Z" opacity=".85"/>' +
      '</g>' +
    '</svg>',

  /* Amavasya — dark new moon with a thin lit edge and soft clouds */
  amavasya:
    '<svg viewBox="0 0 120 100" aria-hidden="true" focusable="false">' +
      '<defs>' +
        '<radialGradient id="am-m" cx="60%" cy="45%" r="60%"><stop offset="0" stop-color="#20223A"/><stop offset=".8" stop-color="#090A16"/><stop offset="1" stop-color="#05060D"/></radialGradient>' +
        '<linearGradient id="am-e" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#BFD4FF"/></linearGradient>' +
        '<filter id="am-g" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="3"/></filter>' +
        '<linearGradient id="am-c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9FB2E8" stop-opacity=".75"/><stop offset="1" stop-color="#5C6FB0" stop-opacity=".35"/></linearGradient>' +
      '</defs>' +
      '<path d="M60 12 A32 32 0 1 0 60 76 A28 31 0 1 1 60 12 Z" fill="#CFE0FF" filter="url(#am-g)" opacity=".85"/>' +
      '<circle cx="60" cy="44" r="31" fill="url(#am-m)"/>' +
      '<path d="M60 13 A31 31 0 0 0 60 75 A25 31 0 0 1 60 13 Z" fill="url(#am-e)"/>' +
      '<g fill="url(#am-c)">' +
        '<path d="M8 84 C8 78 14 75 20 77 C23 71 32 70 37 74 C42 71 49 73 50 79 C55 78 59 81 59 86 L8 86 Z"/>' +
        '<path d="M62 86 C62 80 68 77 74 79 C78 73 88 73 92 78 C98 76 105 79 105 85 C109 85 112 87 112 89 L62 89 Z"/>' +
      '</g>' +
    '</svg>',

  /* Pradosh Vrat — golden trishul with a red sacred thread */
  pradosh:
    '<svg viewBox="0 0 120 110" aria-hidden="true" focusable="false">' +
      '<defs>' +
        '<linearGradient id="pr-g" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#B86A0A"/><stop offset=".35" stop-color="#FFE27A"/><stop offset=".6" stop-color="#F7B733"/><stop offset="1" stop-color="#A65A06"/></linearGradient>' +
        '<linearGradient id="pr-r" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF3B30"/><stop offset="1" stop-color="#B3120C"/></linearGradient>' +
        '<filter id="pr-f" x="-30%" y="-20%" width="160%" height="140%"><feDropShadow dx="0" dy="0" stdDeviation="2.2" flood-color="#FFB547" flood-opacity=".75"/></filter>' +
      '</defs>' +
      '<g filter="url(#pr-f)" fill="url(#pr-g)">' +
        /* centre spear */
        '<path d="M60 2 L67 20 L63.5 24 L63.5 46 L56.5 46 L56.5 24 L53 20 Z"/>' +
        /* side prongs */
        '<path d="M56 50 C40 50 30 42 30 26 C30 20 32 15 34 11 L26 16 L38 4 L42 20 L38 16 C37 20 37 24 38 28 C40 38 47 43 56 43 Z"/>' +
        '<path d="M64 50 C80 50 90 42 90 26 C90 20 88 15 86 11 L94 16 L82 4 L78 20 L82 16 C83 20 83 24 82 28 C80 38 73 43 64 43 Z"/>' +
        /* collar */
        '<path d="M44 46 H76 Q74 54 60 54 Q46 54 44 46 Z"/>' +
        '<rect x="57" y="53" width="6" height="55" rx="3"/>' +
        '<rect x="54.5" y="60" width="11" height="4" rx="2"/>' +
        '<rect x="54.5" y="82" width="11" height="4" rx="2"/>' +
        '<circle cx="60" cy="96" r="3.6"/>' +
      '</g>' +
      /* red thread tied on the shaft */
      '<g fill="url(#pr-r)">' +
        '<rect x="55" y="67" width="10" height="5" rx="2"/>' +
        '<path d="M65 69 C74 66 80 70 84 66 C82 72 76 74 70 72 C74 76 76 80 74 84 C70 78 68 75 64 72 Z"/>' +
      '</g>' +
    '</svg>',

  /* Sankashti Chaturthi — Lord Ganesha in glowing line work */
  sankashti:
    '<svg viewBox="0 0 120 110" aria-hidden="true" focusable="false">' +
      '<defs>' +
        '<linearGradient id="ga-s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFC1EC"/><stop offset=".5" stop-color="#FF73CF"/><stop offset="1" stop-color="#FF4FB0"/></linearGradient>' +
        '<filter id="ga-f" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1.8" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
      '</defs>' +
      '<g fill="none" stroke="url(#ga-s)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" filter="url(#ga-f)">' +
        /* crown (mukut) */
        '<path d="M46 30 C47 20 53 14 60 12 C67 14 73 20 74 30"/>' +
        '<path d="M60 12 L60 6"/><circle cx="60" cy="4" r="2" fill="#FF9BE0" stroke="none"/>' +
        '<path d="M44 31 H76"/><path d="M52 22 Q60 26 68 22"/>' +
        /* head and ears */
        '<path d="M45 32 C40 38 40 46 44 52"/><path d="M75 32 C80 38 80 46 76 52"/>' +
        '<path d="M44 34 C34 26 20 28 16 38 C13 46 16 52 20 54 C17 58 19 64 24 64 C28 70 36 68 40 62 C42 60 44 58 45 56"/>' +
        '<path d="M76 34 C86 26 100 28 104 38 C107 46 104 52 100 54 C103 58 101 64 96 64 C92 70 84 68 80 62 C78 60 76 58 75 56"/>' +
        '<path d="M24 40 C28 36 34 38 36 42"/><path d="M96 40 C92 36 86 38 84 42"/>' +
        /* tilak and eyes */
        '<path d="M60 33 V40"/><circle cx="60" cy="43" r="1.4" fill="#FF9BE0" stroke="none"/>' +
        '<path d="M50 42 Q53 39 56 42 Q53 44 50 42 Z"/><path d="M64 42 Q67 39 70 42 Q67 44 64 42 Z"/>' +
        /* trunk curling to the right */
        '<path d="M55 48 C54 60 55 72 60 82 C64 90 74 92 78 86 C81 81 78 75 73 76 C70 77 70 81 73 82"/>' +
        '<path d="M65 48 C66 58 66 66 68 72"/>' +
        /* tusks */
        '<path d="M52 56 C48 60 47 64 49 67"/><path d="M68 56 C72 60 73 64 71 67" opacity=".9"/>' +
        /* body line */
        '<path d="M44 58 C38 70 38 86 46 96"/><path d="M76 58 C82 70 82 86 74 96"/>' +
        '<path d="M46 96 Q60 102 74 96"/>' +
      '</g>' +
    '</svg>',

  /* Masik Shivratri — Shiva Lingam with tripundra, base, bel leaves and flowers */
  shivratri:
    '<svg viewBox="0 0 120 100" aria-hidden="true" focusable="false">' +
      '<defs>' +
        '<radialGradient id="sh-l" cx="36%" cy="28%" r="80%"><stop offset="0" stop-color="#6A6A80"/><stop offset=".35" stop-color="#26263A"/><stop offset="1" stop-color="#07070F"/></radialGradient>' +
        '<linearGradient id="sh-b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3A3A52"/><stop offset="1" stop-color="#0B0B16"/></linearGradient>' +
        '<linearGradient id="sh-t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#55556E"/><stop offset="1" stop-color="#1A1A2A"/></linearGradient>' +
        '<linearGradient id="sh-leaf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7EE36A"/><stop offset="1" stop-color="#1E8A2C"/></linearGradient>' +
      '</defs>' +
      /* yoni base with spout */
      '<path d="M18 74 Q20 90 60 92 Q100 90 102 74 Z" fill="url(#sh-b)"/>' +
      '<path d="M98 76 L116 73 L114 80 L99 82 Z" fill="url(#sh-b)"/>' +
      '<ellipse cx="60" cy="74" rx="42" ry="9" fill="url(#sh-t)"/>' +
      /* lingam */
      '<path d="M40 74 V36 C40 18 50 10 60 10 C70 10 80 18 80 36 V74 Z" fill="url(#sh-l)"/>' +
      '<path d="M46 18 C50 14 54 13 58 13" stroke="#A9A9C4" stroke-width="2" fill="none" stroke-linecap="round" opacity=".7"/>' +
      /* tripundra */
      '<g stroke="#F4F4F8" stroke-width="2.6" stroke-linecap="round"><path d="M46 31 H74"/><path d="M45 37 H75"/><path d="M46 43 H74"/></g>' +
      '<circle cx="60" cy="37" r="2.8" fill="#E3262B"/>' +
      /* bel leaves */
      '<g fill="url(#sh-leaf)">' +
        '<path d="M22 76 C18 66 24 60 34 62 C34 70 30 76 22 76 Z"/><path d="M30 80 C26 72 30 66 38 68 C40 74 36 80 30 80 Z"/>' +
        '<path d="M98 76 C102 66 96 60 86 62 C86 70 90 76 98 76 Z"/><path d="M90 80 C94 72 90 66 82 68 C80 74 84 80 90 80 Z"/>' +
        '<path d="M14 82 C12 76 16 72 22 74 C22 79 19 82 14 82 Z"/>' +
      '</g>' +
      /* white flowers */
      '<g fill="#FFFFFF">' +
        '<g transform="translate(40 80)"><circle r="2.4" cy="-3"/><circle r="2.4" cx="3" cy="-1"/><circle r="2.4" cx="2" cy="2.6"/><circle r="2.4" cx="-2" cy="2.6"/><circle r="2.4" cx="-3" cy="-1"/></g>' +
        '<g transform="translate(80 80)"><circle r="2.4" cy="-3"/><circle r="2.4" cx="3" cy="-1"/><circle r="2.4" cx="2" cy="2.6"/><circle r="2.4" cx="-2" cy="2.6"/><circle r="2.4" cx="-3" cy="-1"/></g>' +
      '</g>' +
      '<circle cx="40" cy="80" r="1.4" fill="#FFC83D"/><circle cx="80" cy="80" r="1.4" fill="#FFC83D"/>' +
    '</svg>',

  /* Sankranti — radiant sun */
  sankranti:
    '<svg viewBox="0 0 120 100" aria-hidden="true" focusable="false">' +
      '<defs>' +
        '<radialGradient id="su-c" cx="45%" cy="40%" r="60%"><stop offset="0" stop-color="#FFFBD0"/><stop offset=".45" stop-color="#FFE14A"/><stop offset="1" stop-color="#FF9A0A"/></radialGradient>' +
        '<linearGradient id="su-r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFD23F"/><stop offset="1" stop-color="#FF7A00"/></linearGradient>' +
        '<radialGradient id="su-h" cx="50%" cy="50%" r="50%"><stop offset=".3" stop-color="#FFC03A" stop-opacity=".7"/><stop offset="1" stop-color="#FF8A00" stop-opacity="0"/></radialGradient>' +
      '</defs>' +
      '<circle cx="60" cy="48" r="46" fill="url(#su-h)"/>' +
      '<g fill="url(#su-r)" transform="translate(60 48)">' +
        '<g id="su-ray">' +
          '<path d="M-3.6 -27 L0 -45 L3.6 -27 Z"/>' +
          '<path d="M-2.4 -27 L0 -36 L2.4 -27 Z" transform="rotate(22.5)"/>' +
        '</g>' +
        '<use href="#su-ray" transform="rotate(45)"/><use href="#su-ray" transform="rotate(90)"/><use href="#su-ray" transform="rotate(135)"/>' +
        '<use href="#su-ray" transform="rotate(180)"/><use href="#su-ray" transform="rotate(225)"/><use href="#su-ray" transform="rotate(270)"/><use href="#su-ray" transform="rotate(315)"/>' +
      '</g>' +
      '<circle cx="60" cy="48" r="22" fill="url(#su-c)"/>' +
      '<circle cx="54" cy="42" r="8" fill="#FFFFF0" opacity=".35"/>' +
    '</svg>'
};
