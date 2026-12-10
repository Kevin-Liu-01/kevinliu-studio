// Every card's alt text (src/lib/alts.ts) and the share pictures' (src/i18n/en/ui.json) keep Kevin's rules of 2026-12-10:
// one or two plain sentences under about 200 characters, naming what the picture shows; no colon, semicolon, em or en
// dash, no "image of" or "picture of", and Agent Pets' companions never named (r4/ex EX.md 14). Needs Node 24.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ALTS } from '../src/lib/alts.ts';

const ui = JSON.parse(fs.readFileSync(path.resolve(import.meta.dirname, '../src/i18n/en/ui.json'), 'utf8'));
const SHARE = { 'home.imageAlt': ui.home.imageAlt, 'cards.imageAlt': ui.cards.imageAlt, 'about.imageAlt': ui.about.imageAlt, 'notFound.imageAlt': ui.notFound.imageAlt, 'battle.alt': ui.battle.alt, 'battle.altArena': ui.battle.altArena };
const BANNED = /[:;–—]|\b(image|picture|photo) of\b/i;
const NAMES = /optimus|kratos|invincible|m&m|transformers|god of war/i;

test('every alt is one or two plain sentences under 200 characters', () => {
  for (const [k, s] of Object.entries({ ...ALTS, ...SHARE })) {
    assert.ok(s.length >= 40 && s.length <= 200, `${k}: ${s.length} characters`);
    assert.doesNotMatch(s, BANNED, k);
    assert.match(s, /\.$/, `${k} ends a sentence`);
    assert.ok(s.split(/\.\s+(?=[A-Z])/).length <= 2, `${k}: more than two sentences`);
  }
});

test('each card alt opens on its card and Agent Pets names no companion', () => {
  for (const [id, s] of Object.entries(ALTS)) assert.match(s, /^The .+ card shows /, id);
  assert.doesNotMatch(ALTS['agent-pets'], NAMES);
});
