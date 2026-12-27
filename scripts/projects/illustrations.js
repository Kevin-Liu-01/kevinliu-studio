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

// Emberfold. Frame the squad around the circular skyline of the foundry.
// Different head, shoulder and chest silhouettes distinguish each chassis.
function emberfold(photo) {
  const enamel = [
    ['ice', 'fff4ce dbe3ff 909dd1 56649c 19243f'],
    ['ruby', 'fff8b0 ff9652 d7381e 842221 310e22'],
    ['jade', 'f6ffb5 9eebac 289880 0d484b 121834'],
    ['brass', 'fff2ba f5aa44 b4461d 522638 170e20'],
    ['ink', 'b4dafa 6b7ba2 2a344c 131525 070817'],
  ].map(([name, colors]) => linear(name, colors,.28)).join('');
  const definitions = `<defs>${enamel}
    ${linear('trim','fff6ab f79e37 b33a11 290a18',.9)}
    <radialGradient id="ember"><stop stop-color="#fffabd"/><stop offset=".27" stop-color="#ffb342"/>
      <stop offset=".55" stop-color="#ff5718" stop-opacity=".56"/><stop offset="1" stop-color="#ff4018" stop-opacity="0"/></radialGradient>
    <radialGradient id="helmet" cx=".33" cy=".1" r=".93"><stop stop-color="#b2d1f2"/><stop offset=".25" stop-color="#404e72"/>
      <stop offset=".44" stop-color="#1b2039"/><stop offset=".73" stop-color="#070d20"/><stop offset="1" stop-color="#4e4762"/></radialGradient>
    </defs>`;
  const core = `<g transform="translate(0 182)" stroke="none">
    <circle r="47" fill="#0d1022"/><circle r="42" fill="url(#trim)"/>
    <circle r="38" fill="#381221"/>${repeat(16,i=>`<path transform="rotate(${i*22.5})" fill="#c78859" d="M-3 -36H3L4 -31H-4Z"/>`)}
    <circle r="79" fill="url(#ember)"/>
    ${repeat(6,i=>`<circle transform="rotate(${i*60})" cy="-18" r="8" fill="#fff599"/>`)}
    <circle r="10" fill="#fff"/>${glare(0,0,32)}
    <path d="M-125 0L-12 -2 126 0 17 2Z" fill="#fff9b9"/></g>`;

  const body = (color, head) => {
    const armor = `url(#${color})`;
    const lead = head === 'pilot', heavy = head === 'heavy' || head === 'guard';
    const wing = `<g fill="${armor}">
      <path fill="url(#ink)" d="M57 115L89 53 102 56 86 124 121 95 146 124 133 210 109 247 141 277 106 327 57 272 32 200Z"/>
      <path fill="#ff9b2e" stroke="none" d="M89 59L97 61 75 121 69 121Z"/>
      <path d="M74 121L115 90 162 112 174 154 136 188 98 177Z"/>
      <path d="M92 119L117 104 151 119 157 145 134 164 107 157Z" fill="url(#ink)"/>
      <path d="${heavy ? 'M82 141L91 84 155 83 197 115 196 172 151 183 125 157Z' : 'M71 128L108 85 145 90 177 127 183 154 141 168 116 146Z'}"/>
      <path fill="#fff" opacity=".5" stroke="none" d="M102 102L137 94 168 122 148 109Z"/>
      <path d="M122 135L166 128 174 146 144 156Z" fill="url(#ink)"/>
      <path d="M133 140L165 135" stroke="#fff1b1" stroke-width="5"/>
      <path d="M80 113L102 153 67 219 10 252 0 234 41 163Z"/>
      <path d="M2 124L50 102 98 122 68 167 45 178 28 155Z"/>
      <path d="M23 134L52 114 82 125 48 140Z" fill="#fff" stroke="none" opacity=".36"/>
      <path d="M43 180L66 172 95 129 90 161 62 196 36 203" fill="#1b1c2f"/>
      <path d="M0 235L68 197 58 226 13 264 0 267Z" fill="url(#trim)"/>
      <path d="M10 254L51 225" stroke="#fff6a3" stroke-width="4"/>
      <path fill="url(#ink)" d="M112 193L154 179 174 201 149 244 120 256 98 231Z"/>
      <circle fill="#0c0e1c" cx="140" cy="217" r="24"/><circle fill="url(#trim)" cx="140" cy="217" r="14"/>
      <path d="M81 252L124 226 157 250 149 311 100 344 61 306Z"/>
      <path d="M81 258L116 239 97 308 68 291Z" fill="#fff" stroke="none" opacity=".28"/>
      <path d="M131 247L153 256 143 295 118 316Z" fill="url(#ink)"/>
      ${repeat(4,i=>`<path fill="#161931" stroke-width="1.5" d="M54 ${139+i*6}l20 -7 -3 4 -18 7Z"/>`)}
      <path d="M41 241L71 230 93 255 65 288 14 294 0 268Z" fill="url(#ink)"/>
      <path d="M0 288L67 265 90 298 84 360H0Z"/>
      <path d="M13 306L78 282 70 303 11 329Z" fill="url(#ink)"/>
      </g>`;
    const mask = lead ? `<circle cx="0" cy="48" r="55" fill="none" stroke="#ff9222" stroke-width="7"/>
        <circle cx="0" cy="48" r="55" fill="none" stroke="#fffdd0" stroke-width="3" stroke-dasharray="56 5 19 7"/>
        <circle cx="0" cy="52" r="41" fill="url(#helmet)" stroke="#172039"/>
        <path d="M-38 37Q-13 3 24 21Q-9 12 -28 40Z" fill="#e4f5ff" stroke="none"/>
        <path d="M-42 47H42V62L0 73 -42 61Z" fill="#0b0e1f"/>
        <path d="M-37 55L0 53 38 55 0 59Z" fill="#66faff" stroke="#aeffff" stroke-width="2"/>
        <path fill="${armor}" d="M-50 39L-35 43 -31 74 -42 72ZM50 39L35 43 31 74 42 72Z"/>
        <g stroke="none">${glare(-11,54,22,'#dcffff')}</g>` :
      head === 'guard' ? `<path d="M-57 39L-26 6H28L55 33V83L16 108H-24L-54 80Z" fill="${armor}"/>
        <path d="M-52 35H51V74L-51 68Z" fill="url(#helmet)"/>
        ${repeat(3,i=>`<path d="M${i*23-30} 41l-6 21h12l8 -21Z" fill="#ffdf79"/>`)}
        <path d="M-24 76H24L12 107H-9Z" fill="url(#ink)"/>` :
      head === 'recon' ? `<path d="M-51 95L-58 4 -36 43 -10 0 34 24 47 -22 53 80 18 111Z" fill="${armor}"/>
        <path d="M-44 50L-1 65 45 35V89L-5 103 -44 79Z" fill="url(#helmet)"/>
        <path d="M-43 58L-16 70 -9 77 14 61 43 47 15 69 -8 90Z" fill="#ff727e" stroke="#ffb0e5"/>` :
      heavy ? `<path d="M-58 77V29L-40 6H31L52 26 49 88 18 114H-33Z" fill="${armor}"/>
        <path d="M-49 35L38 30 29 68 -42 72Z" fill="#0f1126"/>
        <path d="M-53 36L-39 10 36 15 54 30Z" fill="url(#ink)"/>
        <circle cx="-10" cy="52" r="28" fill="#151426"/><circle cx="-10" cy="52" r="38" fill="url(#ember)"/>
        <circle cx="-10" cy="52" r="11" fill="#fff8b2"/>
        <path d="M-28 80L16 78 9 102 -21 102Z" fill="url(#ink)"/>` :
       `<path d="M-43 68L-55 10 -23 28 14 8 45 34 71 -4 53 71 12 117 -26 97Z" fill="${armor}"/>
        <path d="M-44 46L6 58 45 38 32 85 1 100 -33 82Z" fill="#0b1722"/>
        <path d="M-29 57L-4 68 -20 73ZM12 65L33 50 29 69Z" fill="#a8ffcb" stroke="#38ffa9"/>
        <path d="M-16 83L5 75 21 81 10 106Z" fill="url(#ink)"/>`;
    return `<g stroke="#100e1a" stroke-width="3.3" stroke-linejoin="round">
      <path d="M-68 102L-27 72H26L65 111 43 217H-54Z" fill="url(#ink)"/>
      ${wing}<g transform="scale(-1 1)">${wing}</g>
      <g transform="translate(0 7)">${mask}</g>${core}
      </g>`;
  };
  // Foreshortened blaster with a ring of recessed vents.
  const blaster = `<g stroke="#0b1021" stroke-width="3.4" stroke-linejoin="round">
    <path d="M-151 -22H-22V23H-155L-173 6Z" fill="#21283a"/>
    <path d="M-206 -30L-169 -42H-111L-90 -26V36H-185L-201 18Z" fill="url(#ink)"/>
    <path d="M-183 -30H-119L-110 -17H-169Z" fill="#fea73b"/>
    ${repeat(6,i=>`<path fill="url(#ink)" d="M${-118+i*17} -28h12l5 54h-13Z"/>`)}
    <path fill="url(#ice)" d="M-60 -42H7L22 -4 6 37H-53L-72 20Z"/>
    <ellipse rx="36" ry="42" fill="url(#ink)"/><ellipse rx="23" ry="29" fill="#150d16"/>
    <ellipse rx="14" ry="20" fill="url(#trim)"/><ellipse rx="8" ry="12" fill="#ffdda0"/>
    <ellipse rx="42" ry="45" stroke="none" fill="url(#ember)" opacity=".6"/></g>`;
  const sparks = repeat(64,i=>`<path fill="${i%3?'#ffda72':'#ff7723'}" d="M${noise(i)*772} ${noise(i+122)*195+221}l${3+noise(i+120)*17} -12 -10 13Z"/>`);
  return {
    scene: `${photoTag(photo,0,0,756)}
      <path d="M0 0H756V420H0Z" fill="#8f220d" opacity=".26"/>
      <path d="M40 294Q228 -64 627 38" stroke="#ffc15e" opacity=".74" stroke-width="6" fill="none"/>
      ${repeat(34,i=>`<path d="M378 300L${i*48-440} -53l28 0Z" fill="#ffdb79" opacity=".16"/>`)}`,
    hero: `${definitions}
      <g transform="translate(222 16) rotate(-7) scale(.64)">${body('brass','guard')}</g>
      <g transform="translate(538 23) rotate(6) scale(-.64 .64)">${body('ink','recon')}</g>
      <g transform="translate(119 106) rotate(-8) scale(.82)">${body('ruby','heavy')}</g>
      <g transform="translate(635 99) rotate(7) scale(-.85 .85)">${body('jade','scout')}</g>
      <g transform="translate(53 387) scale(-.81 .81) rotate(24)">${blaster}</g>
      <g transform="translate(716 377) rotate(19) scale(.82)">${blaster}</g>
      <g transform="translate(380 20) scale(1.10)">${body('ice','pilot')}</g>
      <g transform="translate(482 360) rotate(19) scale(1.21)">${blaster}</g>
      <path fill="#ff620e" d="M-16 347L186 386 111 354 303 415 442 431 159 420 23 401ZM764 322L591 403 681 381 499 429 773 405Z"/>
      <path fill="#ffef8f" d="M-13 371L268 412 77 401ZM766 353L583 415 683 398 753 395Z"/>
      ${sparks}`,
    etch: repeat(24,i=>`<path d="M${-226+i*47} 435l253 264 -135 235 98 134m-178 -620l254 247 -130 232 92 128"/>`),
  };
}

// Entropic. Trace one Lorenz trajectory through the lab's iron palette.
// The ivory mark is built in the same 64-unit grid as the project logo.
function entropic() {
  let x = .5, y = 1, z = 11;
  const orbit = repeat(42, i => {
    const path = repeat(151, n => {
      const dt = .006;
      [x, y, z] = [x + dt * 10 * (y - x), y + dt * (x * (28 - z) - y), z + dt * (x * y - 8 * z / 3)];
      return (n ? 'L' : 'M') + (376 + 27 * x).toFixed(1) + ' ' + (466 - 9 * z - 3.5 * x).toFixed(1);
    });
    return `<path d="${path}" stroke="${['#ffd888','#ff490c','#ff9820','#ffeaa7'][i%4]}" stroke-width="${i%4?1.5:3}"/>`;
  });
  const glow = `<radialGradient id="flare"><stop stop-color="#fffa8a"/><stop offset=".27" stop-color="#ff9904"/>
    <stop offset=".59" stop-color="#ee3212" stop-opacity=".76"/><stop offset="1" stop-color="#ff1133" stop-opacity="0"/></radialGradient>`;
  const marble = (cx,cy,r,a) => `<g transform="translate(${cx} ${cy}) rotate(${a}) scale(${r/50})">
    <circle r="69" fill="url(#flare)" opacity=".46"/>
    <circle r="50" fill="url(#glass)" stroke="#ffe391" stroke-width="2"/>
    <circle r="46" fill="none" stroke="#ffe792" stroke-opacity=".35"/>
    <path d="M-45 -14Q-26 -53 22 -41Q-16 -42 0 1Q20 33 -18 42Q16 22 -23 -5Q-32 -18 -45 -14" fill="url(#ribbon)"/>
    <path d="M31 -30Q49 -11 38 14Q20 41 -18 39Q37 33 31 -30" fill="#ffee82"/>
    <path d="M-35 -9Q-24 -43 20 -36Q-18 -51 -35 -9" fill="#fff"/>
    <ellipse cx="-21" cy="-25" rx="13" ry="6" fill="#fffdec" transform="rotate(-31 -21 -25)"/>
    ${glare(25,28,24)}</g>`;
  const tile = (px,py,w,h,a=0) =>
    `<rect transform="rotate(${a} ${px+w/2} ${py+h/2})" x="${px}" y="${py}" width="${w}" height="${h}" rx=".45"/>`;
  const mark = `<path d="M8 23H20V34H31V45H42V56H8Z"/>${tile(32,33,10,10)}${tile(21,23,9,9)}
    ${tile(9,10,12,11,-10)}${tile(25,7,9,9,9)}${tile(44,37,10,10,9)}${tile(35,20,9,9,19)}${tile(51,8,6,6,19)}`;
  const debris = repeat(22, i => {
    const px = i < 16 ? 507 + noise(i) * 244 : 5 + noise(i) * 154;
    const py = 21 + noise(i+48) * 352, r = 4 + 16 * noise(i+62);
    return `<g transform="translate(${px} ${py}) rotate(${noise(i+30)*120}) scale(${r})" stroke="#ffda7a" stroke-width=".06">
      <path d="M-1 -1H1L1.45 -.56V1.46H-.54L-1 1Z" fill="#86202d"/>
      <path d="M1 -1L1.45 -.56V1.46L1 1Z" fill="#ffc552"/>
      <rect x="-1" y="-1" width="2" height="2" fill="url(#${i%3?'obsidian':'porcelain'})"/></g>`;
  });
  return {
    scene: `<defs>${linear('furnace','100921 3b081c 9d1916 f85407 ffbc2b',.32)}${glow}</defs>
      <rect width="756" height="420" fill="url(#furnace)"/>
      <ellipse cx="388" cy="217" rx="412" ry="256" fill="url(#flare)"/>
      <g stroke="#ffe58a" stroke-width="1.5" opacity=".56">
        ${repeat(160,i=>`<path d="M${i%16*48+16} ${Math.floor(i/16)*44+11}h8m-4 -4v8"/>`)}
      </g>
      <g fill="none" opacity=".68">${orbit}</g>
      ${repeat(158,i=>`<circle cx="${noise(i+19)*759}" cy="${noise(i+2)*422}" r="${.6+noise(i)*3}" fill="#ffedb0"/>`)}`,
    hero: `<defs>${glow}
      <radialGradient id="glass" cx=".36" cy=".28" r=".77"><stop stop-color="#ff9208"/>
        <stop offset=".32" stop-color="#a42417"/><stop offset=".63" stop-color="#21091e"/>
        <stop offset=".81" stop-color="#751129"/><stop offset=".93" stop-color="#ff7300"/><stop offset="1" stop-color="#fffa63"/></radialGradient>
      ${linear('obsidian','703e52 251a28 171319 0c090f 482135',.54)}
      ${linear('porcelain','ffffff fffffd fffae8 ffd19e',.46)}
      ${linear('ribbon','fffb8b ff6822 ce0f17 ffaf19 ffffff',.46)}
      ${linear('edge','fffdd5 ffb300 ff6321 621121 240c1b ff8613 ffd78e',.33)}</defs>
      ${debris}
      ${marble(113,98,50,22)}${marble(682,255,29,-9)}${marble(571,351,33,28)}
      <g transform="translate(364 204) rotate(12) skewX(-4) scale(5.2 5.05) translate(-32 -32)" stroke-linejoin="round">
        ${repeat(7,i=>`<rect x="${(6-i)*.59}" y="${(6-i)*.38}" width="64" height="64" rx="10.5"
          stroke="${i===0?'#370a16':'#ffbb58'}" stroke-width="${i===0?1.1:.2}" fill="${i%3?'url(#obsidian)':'url(#edge)'}"/>`)}
        <rect width="64" height="64" rx="10.5" stroke="#ffdf9c" stroke-width=".64" fill="url(#obsidian)"/>
        <path d="M1 11Q1 1 11 1H53Q63 1 63 11V17L1 49Z" fill="#fffadc" opacity=".07"/>
        <rect x="1.2" y="1.2" width="61.6" height="61.6" rx="9.5" stroke="#ffe9d2" stroke-width=".2" fill="none" opacity=".62"/>
        <g transform="translate(1.7 2.4)" fill="#000">${mark}</g>
        ${repeat(6,i=>`<g transform="translate(${(5-i)*.29} ${(5-i)*.23})" fill="${i===5?'url(#porcelain)':'url(#edge)'}"
            stroke="${i===5?'#fffce2':'#f17f33'}" stroke-width=".18">${mark}</g>`)}
      </g>
      ${marble(66,340,82,7)}${marble(174,286,21,-39)}${marble(691,88,76,-16)}
      ${marble(733,389,43,37)}${marble(563,157,18,23)}
      ${glare(228,77,38)}${glare(463,377,28)}${glare(604,201,19)}`,
    etch: `<g transform="translate(0 580)" stroke-width="1.8">${orbit}</g>`,
  };
}

// Fieldwork. Inspect the trail button from the Altura example. Keep the
// selected node, its CSS and the padding guides on the same element.
function fieldwork(photo) {
  const rules = [
    ['background', '#ff9245'], ['color', '#1c291a'], ['height', '52px'],
    ['border-radius', '28px'], ['padding', '0 23px'], ['gap', '20px'], ['font-weight', '550'],
  ];
  const code = rules.map(([name,value],i)=>`
    <text x="65" y="${120+i*29}">${name}<tspan fill="#c6d2f4">:</tspan><tspan dx="8" fill="${i<2?'#ffc38e':'#9afad1'}">${value}</tspan><tspan fill="white">;</tspan></text>`).join('');
  const handles = [0,338].flatMap(x=>[0,115].map(y=>`
    <rect x="${x-8}" y="${y-8}" width="16" height="16" fill="white" stroke="#006cf0" stroke-width="5"/>`)).join('');
  const cursor = 'M0 0L156 102 87 117 122 178 81 200 46 133 2 181Z';
  const ticks = repeat(81,i=>`<path d="M${i*10} 0v${i%10?i%5?6:11:18}"/>`);
  return {
    scene: `<defs>${linear('blue','071f50 0846b6 27d6dd',.64)}</defs>
      <rect width="756" height="420" fill="url(#blue)"/>
      <g stroke="#8eeaff" stroke-width="1.2" opacity=".51">
        ${repeat(35,i=>`<path d="M0 ${i*24}H756M${i*24} 0V418"/>`)}
      </g>
      <g stroke="white" stroke-width="2" fill="none" opacity=".83" transform="rotate(-7 360 210)">
        <g transform="translate(-20 13)">${ticks}</g>
        <g transform="translate(-20 357)">${ticks}</g>
        ${repeat(9,i=>`<path d="M${i*96} 52h14m-7 -7v14m-7 339h14m-7 -7v14"/>`)}
      </g>`,
    hero: `<defs>${linear('panel','243651 121a30 080e21',.48)}${linear('arrow','e0ffff 3ebeef 1267f5 202db8',.43)}
      ${linear('edge','ffffff 87e7ff 2c8bff 10237e',.71)}${linear('button','ffd285 ff9245 fd6818',.33)}
      <clipPath id="mountain"><rect y="46" width="473" height="267" rx="8"/></clipPath>
      <pattern id="padding" patternUnits="userSpaceOnUse" width="10" height="10" patternTransform="rotate(36)">
        <rect width="4" height="10" fill="#fdfec8" opacity=".63"/>
      </pattern></defs>
      <g font-family="Helvetica Neue, sans-serif" font-weight="bold" fill="white">
        <g transform="translate(9 80) rotate(-7)">
          <rect x="-3" y="10" width="481" height="313" rx="15" fill="#0a1f39" stroke="#54d9ff" stroke-width="3"/>
          <rect width="473" height="313" rx="12" stroke="#e8feff" stroke-width="4" fill="url(#panel)"/>
          <g clip-path="url(#mountain)">${photoTag(photo,-804,42,1277)}</g>
          <g fill="#adc2e6" font-size="19">
            <path d="M19 14H40V33H19ZM19 21H40M26 22V33" fill="none" stroke="#a4c1f9" stroke-width="2"/>
            <text x="54" y="30">body　›　main　›　.trail-actions</text>
          </g>
          <path d="M4 80H450M4 195H442M32 45V312M370 45V312" stroke="#45d8ff" stroke-dasharray="6 4" stroke-width="2" fill="none"/>
          <g transform="translate(32 104)">
            <path d="M-40 0H446M-40 115H412M0 -43V192M338 -56V211" stroke="#00c4fc" stroke-width="2" stroke-dasharray="5 3"/>
            <rect y="9" width="338" height="115" rx="57.5" fill="#a5360d"/>
            <rect width="338" height="115" rx="57.5" fill="url(#button)" stroke="#ffeab8" stroke-width="3"/>
            <text x="50" y="70" font-size="34" fill="#1c291a">Explore trail</text>
            <path d="M254 57H289M275 42L290 57 275 72" fill="none" stroke="#1c291a" stroke-linecap="round" stroke-width="5"/>
            <path d="M0 0H51V115H0ZM287 0H338V115H287Z" fill="url(#padding)" stroke="#fffbb8" stroke-width="2"/>
            <rect width="338" height="115" fill="none" stroke="#118dff" stroke-width="6"/>
            <rect y="-40" width="162" height="39" rx="6" fill="#1269db"/>
            <text x="12" y="-13" font-size="23">button#view</text>
            ${handles}
            <g transform="translate(0 148)" stroke="#d7fdfe" stroke-width="2">
              <path d="M0 -8V8M0 0H51M51 -8V8M55 0H235" stroke-dasharray="40 4"/>
              <path d="M9 -4L1 0 9 4M42 -4L50 0 42 4" fill="none"/>
              <text x="14" y="24" font-size="18" stroke="none">23</text>
              <rect x="92" y="-17" width="120" height="34" rx="7" fill="#106df5"/>
              <text x="106" y="7" stroke="none" font-size="21">153 × 52</text>
            </g>
          </g>
        </g>
        <g transform="translate(432 9) rotate(6)">
          <rect x="-2" y="10" width="345" height="350" rx="14" fill="#061631" stroke="#69bfff" stroke-width="4"/>
          <rect width="341" height="350" rx="14" fill="url(#panel)" stroke="#e6f7ff" stroke-width="3"/>
          <path d="M0 51H340M42 51V345" stroke="#364e74" fill="none" stroke-width="2"/>
          <path d="M12 51H154" stroke="#32aaff" stroke-width="5"/>
          <text x="18" y="34" fill="#82caff" font-size="23">#</text>
          <text x="46" y="34" font-size="22">guide.css</text>
          <path d="M274 16L264 26 274 36M300 16L310 26 300 36M293 14L282 38" stroke="#85ccff" stroke-width="3" fill="none"/>
          <g font-family="Menlo,monospace" font-weight="normal" font-size="20.5">
            <rect x="2" y="98" width="337" height="30" fill="#415999" opacity=".66"/>
            <rect x="2" y="98" width="4" height="30" fill="#51c2ff"/>
            <g font-size="16" fill="#8ea1c5">${repeat(9,i=>`<text x="10" y="${90+i*29}">${52+i}</text>`)}</g>
            <text x="49" y="89" fill="#fedbad">.trail-actions <tspan fill="#ff88b9">#view</tspan> {</text>
            <g fill="#a9dafe">${code}</g>
            <text x="49" y="320" fill="#fedbad">}</text>
            <path d="M313 99V123" stroke="#84e7ff" stroke-width="3"/>
          </g>
        </g>
      </g>
      <g transform="translate(289 241) rotate(-14) scale(.91)" stroke-linejoin="round">
        <path d="${cursor}" transform="translate(7 16)" fill="#1630a9" stroke="#061642" stroke-width="17"/>
        <path d="${cursor}" fill="url(#arrow)" stroke="url(#edge)" stroke-width="18"/>
        <path d="M5 10L146 98 81 112 61 138Z" fill="#1644c7" opacity=".55"/>
        <path d="${cursor}" fill="none" stroke="#fff" stroke-width="8"/></g>
      ${glare(287,239,29,'#ebffff')}${glare(67,290,21,'#ecffff')}`,
    etch: repeat(25,i=>`<path d="M${i*32} 460V1056M0 ${500+i*32}H756m-62 -6v12"/>`),
  };
}

export const illustrations = { ashsong, emberfold, entropic, fieldwork };
