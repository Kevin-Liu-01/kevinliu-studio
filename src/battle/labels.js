// Advance widths in thousandths of an em from Katagami Round at 800.
// Size before paint, including a rival card that is still face down. No DOM measurements.
const capitals = [767,662,741,720,607,583,758,746,488,587,735,562,940,763,770,649,779,659,657,674,724,767,1056,758,749,676];
const lower = [585,635,592,635,598,438,636,632,280,280,590,320,924,632,616,635,635,417,570,379,632,612,860,591,615,578];

export function advance(s) {
  let w = 0;
  for (const ch of s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC')) {
    const n = ch.charCodeAt(0);
    if (ch === '\u00ad') continue;
    w += capitals[n - 65] ?? lower[n - 97] ?? (n >= 0x2e80 ? 1000 : ch === ' ' ? 270 : ch === '-' ? 468 : 700);
  }
  return w / 1000;
}

// Only allow a break within a compound at a natural join. Never change its
// canonical display name in the log, move sheet, accessible label or replay.
const compounds = new Set([
  'Treffer', 'Gewichts', 'Material', 'Bewegungs', 'Reflex', 'Parallel', 'Perfekt', 'Versions', 'Aktions',
  'Sitzungs', 'Gesamt', 'Auftrags', 'Dreifach', 'Stimmungs', 'Rechen', 'Agenten', 'Browser', 'Antriebs',
  'Raketen', 'Daten', 'Magazin', 'Titel', 'Profil', 'Kontrast', 'Getränke', 'Raum', 'Passwort', 'Erfolgs',
  'Geburtstags', 'Dubletten', 'Projekt', 'Prüfungs', 'Aufgaben', 'Blind', 'Zeilen', 'Siegel', 'Serien',
  'Überraschungs', 'Groß', 'Gegen', 'Wieder', 'Beute', 'Startseiten', 'Kanonen', 'Gatling', 'Flammen', 'Panzer', 'Zentauren', 'Königs', 'Arkan',
  'Belagerungs', 'Starkstrom', 'Druckwellen', 'Sinfonie', 'Publikums', 'Investment', 'Anwerbe',
]);

// A hand and a command share each title across turns. Cache only the static roster labels.
const labels = new Map();
export function moveLabel(name) {
  const prior = labels.get(name);
  if (prior) return prior;
  const caption = name.replace(/[\p{L}]{12,}/gu, (word) => {
    for (let i = 4; i <= word.length - 4; ++i) {
      if (compounds.has(word.slice(0, i))) return word.slice(0, i) + '\u00ad' + word.slice(i);
    }
    return word;
  });
  // Smallest column that can hold the entire name on at most two lines.
  // Japanese and Chinese also break between ideographs and kana.
  let fit = advance(name);
  for (const m of caption.matchAll(/ |\u00ad|(?<=-)|(?<=[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}])(?=.)/gu)) {
    const left = caption.slice(0, m.index) + (m[0] === '\u00ad' ? '-' : '');
    const right = caption.slice(m.index + m[0].length);
    fit = Math.min(fit, Math.max(advance(left), advance(right)));
  }
  // Leave four percent for kerning, synthesis and rounding at fractional phone widths.
  const result = { caption, fit: Math.ceil(fit * 104) / 100 };
  labels.set(name, result);
  return result;
}
