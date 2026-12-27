// Print artwork in card coordinates, 756 units across. The scene starts 105
// units down. A wider transparent plate lets the subject break the inner frame.
// Keep randomness reproducible: the sync hashes the rendered assets.
const repeat = (count, paint) => Array.from({ length: count }, (_, n) => paint(n)).join('');
const noise = n => Math.abs(Math.sin(n * 103.36 + 7.242) * 7413.17) % 1;
const linear = (id, colors, x2 = 0) =>
  `<linearGradient id="${id}" x2="${x2}" y2="1">${colors.split(' ').map((c, i, a) =>
    `<stop offset="${i / (a.length - 1)}" stop-color="#${c}"/>`).join('')}</linearGradient>`;
const glare = (x, y, r, color = '#fff6ad') =>
  `<g transform="translate(${x} ${y}) scale(${r / 50})" fill="${color}"><circle r="45" opacity=".09"/><circle r="25" opacity=".27"/>
    <path d="M0 -51L4 -4 54 0 4 4 0 51 -4 4 -54 0 -4 -4Z"/><circle r="6" fill="white"/></g>`;
const photoTag = (photo, x, y, w) =>
  `<image x="${x}" y="${y}" width="${w}" height="${w * .525}" xlink:href="data:image/jpeg;base64,${photo.toString('base64')}"/>`;

// Ashsong. The boat shell and Nara are separate silhouettes from Kevin's
// cover. Stagger their scale against a low sunset and overlapping breakers.
function ashsong(photo) {
  const boat = 'M490 431Q500 401 549 396Q551 368 571 376L566 365 587 362 637 378Q652 325 674 331L679 343 693 331Q689 292 898 285L904 300 891 301 911 320Q934 298 1000 287Q1110 258 1107 277L1091 301Q1102 322 1037 326L949 329 963 353Q1012 360 1028 416L1066 427Q1125 445 1101 503L1104 528 1135 559 1112 562 1117 571 918 568 960 536 944 520 783 532 669 555 662 571 590 570 579 546 560 563 540 566 472 562 514 525 523 486Q491 461 490 431Z';
  const nara = 'M292 405Q285 393 295 384C284 372 304 365 308 376L307 381Q320 382 314 403 324 420 326 440 340 483 334 491 327 481 319 462 321 492 316 532 307 561 318 586 270 590 286 558 280 501 257 497 268 467 257 453 277 431 279 414Z';
  const cut = (id, d, transform) => `<g transform="${transform}">
    <clipPath id="${id}"><path d="${d}"/></clipPath>
    <path d="${d}" fill="#321632" stroke="#ffecae" stroke-width="10" stroke-linejoin="round"/>
    <path d="${d}" stroke="#3d2231" stroke-width="5"/>
    <g clip-path="url(#${id})">${photoTag(photo, 0, 0, 1200)}</g></g>`;
  const surf = (x, y, scale) => `<g transform="translate(${x} ${y}) scale(${scale} ${Math.abs(scale)})" stroke-linejoin="round">
    <path d="M0 10Q85 18 151 -72Q179 -110 232 -98Q201 -87 211 -58Q174 -25 298 -4L158 22Z" fill="#116274" stroke="#123447" stroke-width="4"/>
    <path d="M0 11Q73 9 141 -64Q197 -132 248 -91Q225 -96 210 -79Q257 -86 247 -62Q222 -77 208 -51L193 -60 167 -32 176 -61Q140 -3 0 11" fill="#6ed3cd"/>
    <path d="M60 -6Q105 -25 145 -74Q196 -141 253 -92L213 -98 197 -84Q213 -87 220 -80L199 -66 191 -78 168 -60 170 -78Q128 -21 60 -6M54 5Q148 -1 173 -40Q153 -3 82 10" fill="#fff5cb"/>
    <path d="M182 -33Q205 -8 272 0L205 3 228 9 101 15Q171 -2 182 -33" fill="#41afbc"/>
    ${repeat(19, n => `<circle cx="${78 + noise(n)*174}" cy="${-noise(n+43)*118}" r="${1 + noise(n+14)*4}" fill="#fffad5"/>`)}</g>`;
  return {
    scene: `<defs>${linear('sky','e05e3b f5a750 f8d686 fff4ca')}${linear('sea','62d6c0 1d808c 123648')}</defs>
      <rect width="756" height="420" fill="url(#sky)"/>
      <circle cx="277" cy="182" r="139" fill="#fff3bc"/>
      ${repeat(13, i => `<circle cx="277" cy="182" r="${144+6*i}" stroke="#ffedb4" stroke-width="${2.8-i*.16}" fill="none"/>`)}
      <path d="M0 62L267 79 12 83M385 130L756 96V111M32 113L213 125 26 121M286 149L625 128 684 140" fill="#ffeaba"/>
      <path fill="#bf704b" d="M0 266L122 197 241 248 389 164 437 182 509 66 591 140 690 26 756 59V340H0Z"/>
      <path fill="#25666d" d="M0 118L85 178 134 251 250 278 331 223 375 231 482 131 523 150 661 66 753 143V330H0Z"/>
      <g stroke="#372132" fill="none"><path d="M59 298L82 54M39 86L361 125M327 101L339 309" stroke-width="9"/>
      <path d="M0 23Q126 207 332 122Q493 96 544 0M70 51L12 298M92 91L251 290" stroke-width="3"/></g>
      ${repeat(11, i => `<path fill="#382533" d="M${350+i*20} ${76+22*Math.sin(i)}q11 -4 17 3q6 -11 19 -11q-10 3 -19 17Z"/>`)}
      <path fill="#163944" d="M0 237L44 212 115 239 117 279H166L268 252 290 268 352 249V314H0Z"/>
      <path fill="url(#sea)" d="M0 287H756V419H0Z"/>
      ${repeat(65, i => `<path fill="${i%3?'#fff4c5':'#a2fcdf'}" opacity=".75" d="M${noise(i)*750} ${288+noise(i+140)*118}l${20+noise(i+47)*156} -2 -42 4Z"/>`)}
      ${surf(-20,360,1.1)}${surf(785,340,-1.42)}`,
    hero: `${cut('boat', boat, 'translate(-306 -151) scale(.925)')}
      <g fill="none" stroke="#392130" stroke-width="4"><path d="M165 235Q127 204 119 241M163 240Q126 223 114 264M152 249Q120 250 116 277"/></g>
      <path fill="#382333" stroke="#ffe1a0" stroke-width="4" d="M-18 354L118 344 217 363 181 385 77 404 -14 380Z"/>
      ${cut('nara', nara, 'translate(-236 -249) scale(1.035)')}
      ${surf(-31,401,.64)}${surf(188,408,.72)}${surf(780,399,-1.16)}
      <path fill="#fff1b6" d="M189 401L484 365 393 391 560 390 317 415 365 399Z"/>
      ${glare(339,369,24)}${glare(714,281,31)}`,
    etch: repeat(18,i=>`<path d="M0 ${500+i*33}q90 -53 189 0t189 0t189 0t189 0m-756 7q90 -53 189 0t189 0t189 0t189 0"/>`),
  };
}

// Emberfold. Foreshortened wheel hubs, vanes and glowing brake rings carry
// the twin-wheel silhouette of the battle sprite onto the road in the game.
function emberfold(photo) {
  const rim = repeat(28, i => `<path transform="rotate(${i*360/28})" d="M-6 -88H5L9 -77H-2Z" fill="${i%3?'#6a4c4b':'#ffa45b'}"/>`);
  const wheel = (x,y,s) => `<g transform="translate(${x} ${y}) scale(${s}) rotate(16) skewX(6) scale(.8 1)">
    <circle cx="27" r="98" fill="#160f19" stroke="#ffeaa2" stroke-width="4"/><path d="M0 -97H31Q71 -93 88 -71V71Q61 97 31 97H0Z" fill="#281622"/>
    <circle r="98" fill="url(#rubber)" stroke="#331e20" stroke-width="6"/>
    ${rim}
    <circle r="72" fill="#ff4911"/><circle r="68" fill="#310e24" stroke="#fff7b2" stroke-width="5"/>
    <circle r="58" fill="#17131f" stroke="#ec4e18" stroke-width="4"/>
    ${repeat(6,i=>`<g transform="rotate(${60*i})"><path d="M-9 0L-20 -61 1 -62 13 -6Z" fill="url(#chrome)"/>
      <path d="M-5 0L-14 -56 -7 -56 6 0Z" fill="#ffcc45"/></g>`)}
    <circle r="22" fill="url(#paint)" stroke="#130e18" stroke-width="4"/><circle r="11" fill="#ffec8a"/>
    <path d="M-94 11A94 94 0 0 1 55 -76" fill="none" stroke="#fff1ad" stroke-width="6"/></g>`;
  const streak = repeat(64,i=>`<path fill="${['#f12800','#fff3ab','#ff9324'][i%3]}" d="M${noise(i)*800} ${noise(i+23)*441}l${-6-noise(i+30)*150} ${6+noise(i+30)*19} 10 -6Z"/>`);
  return {
    scene: `${photoTag(photo,0,-5,756)}
      <path fill="#4b1018" opacity=".32" d="M0 0H756V420H0Z"/>
      <path d="M-12 215L785 327V430H-12Z" fill="#362338"/>
      ${repeat(21,i=>`<path d="M298 226L${-2000+220*i} 435" stroke="#bf5b43" stroke-width="3"/>`)}
      <g transform="rotate(-14 530 160)" fill="none"><ellipse cx="458" cy="180" rx="342" ry="125" stroke="#de2816" stroke-width="41"/>
      <ellipse cx="458" cy="180" rx="342" ry="125" stroke="#ff9724" stroke-width="28"/>
      <ellipse cx="458" cy="180" rx="342" ry="125" stroke="#fff6a6" stroke-width="10"/></g>
      <path d="M0 226L116 235 32 179 278 252 756 235 686 340 756 307V388L333 414 0 330Z" fill="#ff5400"/>
      <path d="M0 259L161 269 76 221 370 301 756 272 692 361 756 348 492 402 0 309Z" fill="#fff078"/>${streak}`,
    hero: `<defs>${linear('paint','fff894 ffa02e ef5110 a30d09 490f23',.36)}
      ${linear('chrome','ffefae c58256 754642 291d2a 131328',.18)}${linear('rubber','664550 1f1c29 0a0910 402031',.45)}
      ${linear('glass','fef7b3 8794ae 383351 1e1727 700f21',.25)}</defs>
      <g transform="rotate(-9 380 240)" stroke="#260f1a" stroke-width="5" stroke-linejoin="round">
      <path fill="url(#rubber)" d="M44 226L417 182 693 263 641 328 387 372 111 343Z"/>
      ${wheel(171,280,.75)}${wheel(589,295,1.01)}
      <path fill="url(#paint)" d="M278 196L200 91 383 135 425 181 644 58 617 112 739 81 611 190 564 271 297 289Z"/>
      <path fill="url(#chrome)" d="M411 155L629 97 574 180 399 241Z"/>
      <path fill="#ffbd3e" d="M280 177L406 133 370 55 611 115 542 133 551 210Z"/>
      <path fill="url(#paint)" d="M195 161L274 96 418 88 493 119 552 199 312 233Z"/>
      <path fill="url(#glass)" stroke="#ffd58c" d="M231 159L289 104 390 103 404 166Z"/>
      <path fill="#180f20" d="M412 104L477 129 497 165 431 162Z"/>
      <path fill="#fff9cf" stroke="none" opacity=".75" d="M293 106L344 105 268 138ZM351 105H364L274 144Z"/>
      <path fill="url(#paint)" d="M63 184L238 147 403 170 450 201 585 154 585 239 417 300 334 335 58 306 31 264Z"/>
      <path fill="#25121e" d="M51 221L319 256 374 234 319 309 64 288 27 266Z"/>
      <path fill="url(#chrome)" d="M53 276L254 290 332 267 314 313 285 334 94 316 18 288Z"/>
      <path fill="url(#paint)" d="M3 267L112 281 277 295 343 259 324 325 110 308 20 286Z"/>
      <path fill="#ffdb72" stroke="none" d="M70 185L179 162 114 197 263 225ZM177 198L381 177 309 230Z"/>
      <g fill="none" stroke="#a6260f" stroke-width="2">
        <path d="M126 197L166 175 248 159 311 175 274 205 200 199 197 184 224 169"/>
        <path d="M478 95L532 114 500 126M413 110L439 123 460 125"/>
      </g>
      <path d="M197 184L232 172 295 179 269 192Z" fill="#5c1a1e" stroke-width="2"/>
      <path d="M212 183L234 177 265 180 239 185Z" fill="#ff9329" stroke="none"/>
      <path fill="#301020" d="M86 205L171 225 320 237 402 199 353 277 131 255Z"/>
      <path d="M133 237L209 249 224 271 145 265Z" fill="#100f1a" stroke="none"/>
      <path d="M138 240L206 250M141 248L209 258M143 256L214 266" stroke="#92534d" stroke-width="3"/>
      <path fill="#ff7116" stroke="none" d="M52 196L112 219 142 251 49 226ZM225 252L273 230 399 198 337 252Z"/>
      <path fill="#ffffcf" stroke="none" d="M56 204L106 223 119 236 48 218ZM243 249L277 235 388 206 336 238Z"/>
      <path fill="#201524" d="M475 206L662 118 611 222 477 283Z"/>
      ${repeat(5,i=>`<path fill="#ffb744" stroke="none" d="M${503+i*26} ${208-i*12}l17 -8 -25 57 -19 10Z"/>`)}
      ${wheel(433,287,1.13)}
      <path fill="url(#paint)" d="M323 283L324 227Q394 80 516 184L563 217 527 226Q420 126 340 279Z"/>
      <path d="M337 243Q400 127 502 189M24 279L266 310 308 288M608 150L704 101M578 93L628 71" stroke="#fff0a2" stroke-width="5" fill="none"/>
      </g>
      <path d="M-18 290L193 278 44 312 11 311 68 308ZM297 400L777 286 584 342 740 312 392 394Z" fill="#ffc428"/>
      ${glare(301,253,73)}${glare(68,267,42)}${glare(499,313,34)}`,
    etch: repeat(24,i=>`<path d="M${-226+i*47} 435l253 264 -135 235 98 134m-178 -620l254 247 -130 232 92 128"/>`),
  };
}

// Entropic. The logo starts as a regular grid in the bottom-left corner.
// Each step away from it frees another row of enamel blocks.
function entropic() {
  const attractor = repeat(20,i=>`<ellipse cx="378" cy="207" rx="${86+i*12}" ry="${45+i*4}" transform="rotate(${-29+i*.75} 378 207)"/>`);
  function cube(x,y,s,a,dark=false) {
    return `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})" stroke-linejoin="round" stroke="#49102a" stroke-width="2">
      <path d="M-33 -31L-14 -47H49L34 -31Z" fill="${dark?'#965437':'#fffad4'}"/>
      <path d="M33 -31L49 -47V17L33 33Z" fill="${dark?'#000011':'url(#side)'}"/>
      <rect x="-33" y="-31" width="66" height="64" rx="4" fill="url(#${dark?'onyx':'ivory'})"/>
      <path d="M-30 30V-28H30" fill="none" stroke="${dark?'#ffb530':'white'}" stroke-width="4"/>
      <path d="M-26 19V-24H21Z" fill="white" opacity=".26" stroke="none"/></g>`;
  }
  const glass = (x,y,r)=>`<g transform="translate(${x} ${y}) scale(${r/50})">
    <circle r="50" fill="url(#ball)" stroke="#ffeca4" stroke-width="3"/>
    <path d="M-35 1Q-26 -36 13 -36Q-29 -46 -35 1" fill="#fff5bc"/>
    <ellipse cx="-14" cy="-27" rx="16" ry="7" fill="white" transform="rotate(-21)"/>${glare(21,26,18)}</g>`;
  return {
    scene: `<defs>${linear('heat','190f20 771439 f2570a ffd434 ffe998',.6)}</defs>
      <rect width="756" height="420" fill="url(#heat)"/>
      ${repeat(360,i=>`<rect x="${(i%30)*26}" y="${Math.floor(i/30)*35}" width="${5+i%17}" height="${5+i%17}" fill="${i%3?'#ffbf16':'#270519'}" opacity=".32" transform="rotate(${i%60} ${(i%30)*26} ${Math.floor(i/30)*35})"/>`)}
      <g fill="none" stroke="#fff49c" stroke-width="2" opacity=".8">${attractor}</g>
      <g fill="none" stroke="#320521" stroke-width="2" transform="translate(772 3) scale(-1 1)" opacity=".58">${attractor}</g>
      ${repeat(94,i=>`<path d="M378 270L${i*29-977} ${i%2?-120:920}l17 -3Z" fill="#ffde75" opacity=".26"/>`)}`,
    hero: `<defs>${linear('ivory','ffffff fffde9 fff4c7 fbd89a',.65)}
      ${linear('side','f99c20 db481a 90274d',.4)}${linear('onyx','693541 210f21 0d1122',.3)}
      <radialGradient id="ball" cx=".38" cy=".36" r=".65"><stop stop-color="#fcb43f"/><stop offset=".37" stop-color="#ed4913"/><stop offset=".79" stop-color="#561028"/><stop offset=".96" stop-color="#ffb60a"/><stop offset="1" stop-color="#ffe6ac"/></radialGradient>
      </defs>
      ${glass(676,110,65)}${glass(57,134,29)}${glass(600,275,23)}
      <g transform="translate(174 68) rotate(10 165 150)">
      ${repeat(25, i=>{
        const x=4-i%5, y=Math.floor(i/5), drift=Math.max(0,x-y+1);
        return cube(69*x+drift*drift*5,69*y-drift*8+19+drift*21*noise(i),1-drift*.095,drift*(noise(i)*45-22));
      })}</g>
      ${cube(54,239,.93,-24,true)}${cube(147,49,.65,22)}${cube(697,296,1.25,29,true)}
      ${cube(754,178,.48,-36)}${cube(481,60,.43,-30,true)}${cube(541,193,.67,13,true)}
      ${glass(70,352,70)}${glass(564,346,61)}${glass(605,75,13)}
      ${glare(57,321,54)}${glare(443,169,33)}${glare(674,261,37)}${glare(274,58,40)}`,
    etch: `<g transform="translate(0 520)">${attractor}<g transform="translate(756 20) scale(-1 1)">${attractor}</g></g>`,
  };
}

// Fieldwork. A live element selection sitting above the mountain page, with
// a layers tree, CSS inspector and translucent handles around the selected type.
function fieldwork(photo) {
  const handles = (w,h) => `<g stroke="#1885f4" stroke-width="5"><rect width="${w}" height="${h}" fill="#1ebeff" fill-opacity=".09"/>
    ${[0,w].flatMap(x=>[0,h].map(y=>`<rect x="${x-8}" y="${y-8}" width="16" height="16" fill="white"/>`)).join('')}</g>`;
  const panel = (x,y,a,content) => `<g transform="translate(${x} ${y}) rotate(${a})">
    <rect x="3" y="10" width="184" height="173" rx="13" fill="#10172f"/>
    <rect width="184" height="173" rx="13" fill="url(#panel)" stroke="#e9f8ff" stroke-width="3"/>
    <path d="M0 41H184" stroke="#717898" stroke-width="2"/>
    <g font-family="Helvetica Neue, sans-serif" font-weight="bold" font-size="19" fill="white">${content}</g></g>`;
  const tree = ['body','main','section','h1'].map((name,i)=>`<g transform="translate(${14+i*11} ${63+i*30})">
    <path stroke="#97ccff" fill="none" stroke-width="2" d="M0 -9h12V3H0Z"/><text x="23" y="2">${name}</text></g>`).join('');
  const cursor = 'M0 0L161 108 94 120 128 185 85 207 52 138 8 187Z';
  return {
    scene: `<defs>${linear('blue','061734 1453ce 25becb',.64)}</defs>
      <rect width="756" height="420" fill="url(#blue)"/>
      ${repeat(35,i=>`<path stroke="#9cffff" stroke-width="1.2" opacity=".56" d="M0 ${i*22}H756M${i*22} 0V418"/>`)}
      ${repeat(12,i=>`<path stroke="white" stroke-width="2" fill="none" d="M${i*71} 0v12m-5 0h10m-10 350h10m-5 -5v10"/>`)}`,
    hero: `<defs>${linear('panel','35435e 162135 0f1423',.54)}${linear('arrow','edfaff 48c7ff 1672f3 332de0',.48)}
      ${linear('edge','ffffff 89caff 2b5ee4 13278d',.65)}
      <clipPath id="mountain"><rect x="0" y="38" width="523" height="288" rx="8"/></clipPath></defs>
      <g transform="translate(81 70) rotate(-6 245 165)">
      <rect x="-3" y="8" width="535" height="333" rx="14" fill="#122646" stroke="#7dc5fd" stroke-width="4"/>
      <rect width="523" height="326" rx="12" stroke="#f9fcff" stroke-width="4" fill="#deedff"/>
      <g clip-path="url(#mountain)">${photoTag(photo,-843,28,1400)}</g>
      ${repeat(3,i=>`<circle cx="${19+i*20}" cy="18" r="7" fill="${['#e46b57','#eda31a','#26be9a'][i]}"/>`)}
      <rect x="113" y="7" width="304" height="23" fill="white" rx="9"/>
      <g transform="translate(75 79)">${handles(360,176)}
      <text x="70" y="138" font-family="Helvetica Neue, sans-serif" font-weight="900" font-size="143" fill="#0a2547">Aa</text>
      <text x="67" y="131" font-family="Helvetica Neue, sans-serif" font-weight="900" font-size="143" fill="#fff">Aa</text>
      <path fill="#fff9af" d="M264 22h5v123h-5Z"/>
      <rect x="125" y="188" rx="8" width="112" height="35" fill="#1279f8"/><text x="137" y="213" font-size="22" font-family="Helvetica Neue, sans-serif" font-weight="bold" fill="white">360 × 176</text></g></g>
      ${panel(-12,128,-13,`<text x="17" y="28">Layers</text><rect x="6" y="133" width="172" height="31" fill="#1079ee" rx="6"/>${tree}`)}
      ${panel(598,22,12,`<text x="16" y="28">CSS</text><text x="126" y="28" fill="#80beff">&lt;/&gt;</text>
        <rect x="14" y="55" width="157" height="36" rx="6" fill="#445570"/><text x="26" y="80">Katagami</text>
        <rect x="14" y="99" width="31" height="31" rx="7" fill="white"/><text x="57" y="123">#FFFFFF</text>
        <path stroke="#69bbff" stroke-width="5" d="M19 151h145"/><circle cx="117" cy="151" r="10"/>`)}
      <g transform="translate(459 191) rotate(-9)">
        <path d="${cursor}" transform="translate(9 18)" fill="#102570" stroke="#0a2249" stroke-linejoin="round" stroke-width="16"/>
        <path d="${cursor}" fill="url(#arrow)" stroke="url(#edge)" stroke-linejoin="round" stroke-width="17"/>
        <path d="M5 10L146 104 87 113 65 141Z" fill="#155cd5" opacity=".47"/>
        <path d="${cursor}" fill="none" stroke="#fff" stroke-linejoin="round" stroke-width="8"/></g>
      ${glare(447,182,33,'#edffff')}${glare(108,298,22,'#f0ffff')}`,
    etch: repeat(25,i=>`<path d="M${i*32} 460V1056M0 ${500+i*32}H756m-62 -6v12"/>`),
  };
}

export const illustrations = { ashsong, emberfold, entropic, fieldwork };
