// Check the actual print, including the two moves selected by the round, and the table Battle loads.
// The build reruns these tests after the final dist is ready.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { LOCALES, lp } from '../src/i18n/locales.mjs';
import { fieldEngine } from './lib/field-engine.mjs';

const skip = process.env.KL_DIST === 'building' || !existsSync('dist/index.html');
const read = (/** @type {string} */ file) => readFileSync(file, 'utf8');

test('Aurematica points at the photography page in the same language', { skip }, () => {
  for (const { code } of LOCALES) {
    const home = read(code === 'en' ? 'dist/index.html' : `dist/${code}.html`);
    const href = lp(code, '/photography');
    assert.ok(home.includes(`data-visit="${href}"`), code);
    assert.ok(existsSync(`dist${href}.html`), href);
    for (const path of ['/cards', '/cards/aurematica']) {
      const page = read(`dist${lp(code, path)}.html`);
      assert.ok(page.includes(`href="${href}"`), code + path);
      assert.doesNotMatch(page, /aurematica\.vercel\.app|github\.com\/Kevin-Liu-01\/Aurematica/i);
    }
  }
});

test('translated prints and battle panels cover the full roster', { skip }, async () => {
  const { FIGHTERS, STRUGGLE } = await fieldEngine();
  const { FORMS } = await import(new URL('../public/battle/shared/forms.js', import.meta.url).href);
  const names = JSON.parse(read('src/i18n/card-names.json'));
  const room = /** @type {any} */ ({});
  for (const file of ['markup', 'face.gen']) runInNewContext(read(`public/ex/${file}.js`), room);
  const short = JSON.parse(read('src/i18n/card-copy.json'));
  for (const { code, gt } of LOCALES) {
    if (code === 'en') continue;
    const wall = read(`dist/${code}.html`);
    assert.doesNotMatch(wall, /<small>×\d+ to /);
    const { cards } = JSON.parse(read(`src/i18n/${gt}/content.json`));
    const table = /** @type {any} */ ({});
    runInNewContext(read(`dist/${code}/battle-strings.js`), table);
    const pack = /** @type {any} */ ({});
    runInNewContext(read(`dist/${code}/gallery.js`), pack);
    const label = (/** @type {string} */ name) => {
      const value = names[name]?.[code];
      assert.ok(value && value !== name, `${code} missing label for ${name}`);
      assert.equal(table.BATTLE_STRINGS['name.' + name], value);
      return value;
    };
    label(STRUGGLE.name);
    for (const form of Object.values(FORMS['princeton-td'].forms)) {
      label(form.name);
      for (const moves of Object.values(form.moves)) for (const m of moves) label(m.name);
    }
    const sheets = /** @type {Record<string, string>} */ ({});
    runInNewContext(read(`dist/${code}/records.js`), { __klRecords: (/** @type {object} */ data) => Object.assign(sheets, data) });
    for (const f of FIGHTERS) {
      const id = f.id, copy = cards[id], key = `card.${id}.`;
      const record = read(`dist/${code}/cards/${id}.html`);
      const prints = table.CARD_PRINTS[id];
      assert.equal(pack.CARD_PRINTS[id].full, prints.full);
      for (const [url, folder] of [[prints.full, ''], [prints.small, 'small/']]) {
        const file = `/editions/${code}/${folder}${id}.webp`;
        assert.ok(url.startsWith(file + '?v=') && existsSync('dist' + file), url);
      }
      assert.doesNotMatch(record, /<small>×\d+ to /);
      assert.doesNotMatch(sheets[id] ?? '', /<small>×\d+ to /);
      const rows = room.FACE[id].idx.flatMap((/** @type {number} */ i) =>
        [label(f.moves[i].name), id === 'hackprinceton' ? short[code].sites[i][1] : copy.features[i]]);
      const markdown = read(`dist/${code}/cards/${id}.md`);
      assert.ok(markdown.includes(f.title) && markdown.includes(label(f.trait.name)), code + id);
      for (const m of f.moves) {
        assert.ok(sheets[id]?.includes(`<b>${room.MARKUP.t(label(m.name))}</b>`), code + m.name);
        assert.ok(markdown.includes(label(m.name)), code + m.name);
      }
      if (f.ability) label(f.ability.name);
      for (const page of [wall, record]) {
        const band = page.split(`data-id="${id}"`)[1]?.split('class="band"')[1]?.split('class="foot"')[0];
        for (const line of [label(f.trait.name), copy.rule, ...rows]) {
          const localized = line.replace(/Weight Axis|Doctor|Palmer Mortar|Paw Points/g, label);
          assert.ok(band?.includes(room.MARKUP.t(localized)), `${code} ${id}: ${localized}`);
        }
      }
      assert.ok(table.BATTLE_STRINGS[key + 'trait.rule'], code + key);
      for (const m of [...f.moves, ...(f.ability ? [f.ability] : [])]) {
        const feature = key + 'move.' + m.name + '.feature';
        assert.ok(table.BATTLE_STRINGS[feature], code + feature);
      }
    }
  }
});
