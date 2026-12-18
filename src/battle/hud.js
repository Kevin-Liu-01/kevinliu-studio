// The battle's HUD: plain DOM over the stage, so its words stay sharp, selectable by a screen reader and translatable.
// Two plates (each side's fighter: name, disciplines, an HP bar whose drain leaves a ghost behind it, status, stat
// stages, the team's pips), the message box that tells the turn, the command dock (four moves, then Guard, Switch, Kit
// and Auto), the sheets for Switch and Kit, call-outs, the turn banner and the result.
import { DISC, STATUS, STAT, disc } from './palette.js';

const $ = (s, r = document) => r.querySelector(s);
const el = (tag, cls, parent, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; parent?.append(e); return e; };
const svgMark = (d, size = 14) => `<svg viewBox="0 0 20 20" width="${size}" height="${size}" aria-hidden="true"><path d="${disc(d).mark}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
export const chip = (d) => `<span class="bt-chip" style="--c:${disc(d).hue};--cl:${disc(d).light}">${svgMark(d, 12)}<span>${d}</span></span>`;
const hpTone = (r) => (r > 0.5 ? 'ok' : r > 0.2 ? 'mid' : 'low');

export class Hud {
  constructor(root, scene) {
    this.root = root; this.S = scene;
    this.text = $('#bt-text', root); this.msg = $('.bt-msg', root);
    this.cmd = $('#bt-cmd', root); this.moves = $('.bt-moves', root); this.acts = $('.bt-acts', root);
    this.sheet = $('#bt-sheet', root); this.result = $('#bt-result', root); this.callouts = $('.bt-callouts', root);
    this.plates = { player: $('.bt-plate[data-side="player"]', root), rival: $('.bt-plate[data-side="rival"]', root) };
    this.turnEl = $('#bt-turn', root); this.banner = $('.bt-banner', root);
    this.log = [];
    this.hpShown = { player: null, rival: null };
    for (const side of ['player', 'rival']) this.buildPlate(side);
  }

  // ---------------------------------------------------------------- plates
  buildPlate(side) {
    const p = this.plates[side];
    p.innerHTML = `<div class="pl-top"><b class="pl-name"></b><span class="pl-chips"></span></div>
<div class="pl-bar" role="meter" aria-valuemin="0"><i class="pl-ghost"></i><i class="pl-fill"></i><span class="pl-gloss"></span></div>
<div class="pl-foot"><span class="pl-status"></span><span class="pl-stages"></span><span class="pl-hp"></span></div>
<div class="pl-team" aria-label="Team"></div>`;
  }
  /** Writes a side's plate from a fighter's state; `hp` overrides the HP shown (while a drain is under way). */
  plate(side, f, def, team, hp = f.hp) {
    const p = this.plates[side], d = disc(def.disciplines[0]);
    p.style.setProperty('--c', d.hue); p.style.setProperty('--cl', d.light);
    $('.pl-name', p).textContent = def.title;
    const chips = def.disciplines.map(chip).join('');
    if ($('.pl-chips', p).dataset.v !== chips) { $('.pl-chips', p).innerHTML = chips; $('.pl-chips', p).dataset.v = chips; }
    this.setHpNow(side, hp, f.maxHp);
    const st = $('.pl-status', p);
    if (f.status) { const s = STATUS[f.status]; st.textContent = s?.short ?? f.status; st.style.setProperty('--s', s?.hue ?? '#999'); st.title = s?.name ?? f.status; st.hidden = false; } else st.hidden = true;
    const stages = Object.entries(f.stages ?? {}).filter(([, v]) => v).map(([k, v]) => `<span class="pl-stage" data-up="${v > 0}">${STAT[k] ?? k} ${v > 0 ? '+' : ''}${v}</span>`).join('') + (f.barrier > 0 ? `<span class="pl-stage" data-up="true">Barrier</span>` : '');
    $('.pl-stages', p).innerHTML = stages;
    // the team: a pip each, lit while standing; the rival's unseen ones show as unknown
    const pips = team.map((t) => `<i class="pip" data-state="${t.hp <= 0 ? 'down' : t.seen === false ? 'unknown' : t.active ? 'active' : 'up'}"></i>`).join('');
    $('.pl-team', p).innerHTML = pips;
    p.hidden = false;
  }
  setHpNow(side, hp, max) {
    const p = this.plates[side], r = Math.max(0, hp) / max;
    const fill = $('.pl-fill', p), ghost = $('.pl-ghost', p), bar = $('.pl-bar', p);
    fill.style.transform = `scaleX(${r})`;
    if (!this.draining?.[side]) { ghost.style.transition = 'none'; ghost.style.transform = `scaleX(${r})`; }
    bar.dataset.tone = hpTone(r);
    bar.setAttribute('aria-valuemax', String(max)); bar.setAttribute('aria-valuenow', String(Math.max(0, Math.round(hp))));
    $('.pl-hp', p).textContent = side === 'player' ? `${Math.max(0, Math.round(hp))} / ${max}` : `${Math.ceil((Math.max(0, hp) / max) * 100)}%`;
    this.hpShown[side] = hp;
  }
  /** Drains (or fills) the bar on the scene's clock; the ghost holds, then follows. */
  async hp(side, from, to, max, ms = 520) {
    this.draining = { ...this.draining, [side]: true };
    const ghost = $('.pl-ghost', this.plates[side]);
    ghost.style.transition = 'none'; ghost.style.transform = `scaleX(${Math.max(from, to) / max})`;
    const p = this.plates[side];
    if (to < from) { p.classList.remove('hit'); void p.offsetWidth; p.classList.add('hit'); }
    await this.S.anim(ms, (k) => this.setHpNow(side, from + (to - from) * k, max));
    this.draining[side] = false;
    requestAnimationFrame(() => { ghost.style.transition = 'transform 520ms cubic-bezier(.3,.7,.2,1) 160ms'; ghost.style.transform = `scaleX(${Math.max(0, to) / max})`; });
  }
  showPlates(on) { for (const p of Object.values(this.plates)) p.dataset.on = String(on); }

  // ---------------------------------------------------------------- words
  /** Writes a line into the message box, letter by letter at the battle's speed; resolves once it has been read. */
  async say(text, { hold = 1 } = {}) {
    this.log.push(text);
    this.text.textContent = '';
    this.msg.dataset.wait = 'false';
    const S = this.S;
    if (S.rush || S.reduced) { this.text.textContent = text; await S.wait(220 * hold); return; }
    const per = 14;
    let shown = 0;
    await S.anim(per * text.length, (k) => {
      const n = Math.round(k * text.length);
      if (n !== shown) { shown = n; this.text.textContent = text.slice(0, n); }
    }, (t) => t);
    await S.wait((320 + Math.min(500, text.length * 9)) * hold);
  }
  quiet(text = '') { this.text.textContent = text; }
  prompt(text) { this.text.textContent = text; this.msg.dataset.wait = 'true'; }

  callout(text, { tone = 'neutral', color } = {}) {
    if (!text) return;
    const c = el('div', `bt-callout ${tone}`, this.callouts, text);
    if (color) c.style.setProperty('--c', color);
    const life = 1100 / Math.max(1, this.S.rate * 0.7);
    c.style.animationDuration = `${life}ms`;
    setTimeout(() => c.remove(), life + 50);
  }
  turn(n) {
    this.turnEl.textContent = String(n);
    if (this.S.reduced) return;
    this.banner.textContent = `Turn ${n}`;
    this.banner.classList.remove('go'); void this.banner.offsetWidth; this.banner.classList.add('go');
    this.banner.style.animationDuration = `${900 / Math.max(1, this.S.rate * 0.7)}ms`;
  }

  // ---------------------------------------------------------------- commands
  /** Shows the command dock for the active fighter. `onPick(action)` gets the engine's action. */
  commands({ fighter, def, foeDef, legal, kit, kitOpen, team, onPick, onAuto, matchup }) {
    this.cmd.hidden = false; this.root.dataset.phase = 'command';
    this.prompt(`What will ${def.title} do?`);
    const moves = def.moves;
    this.moves.innerHTML = '';
    const legalMove = new Set(legal.filter((a) => a.kind === 'move').map((a) => a.index));
    const struggle = legalMove.has(-1);
    moves.forEach((m, i) => {
      const d = disc(m.discipline), pp = fighter.pp[i];
      const mult = m.power ? matchup(m.discipline, foeDef.disciplines) : 1;
      const tag = !m.power ? '<span class="mv-tag self">Self</span>' : mult > 1.01 ? `<span class="mv-tag strong">Strong ×${+mult.toFixed(2)}</span>` : mult < 0.99 ? `<span class="mv-tag weak">Weak ×${+mult.toFixed(2)}</span>` : '';
      const b = el('button', 'bt-move', this.moves);
      b.type = 'button';
      b.style.setProperty('--c', d.hue); b.style.setProperty('--cl', d.light); b.style.setProperty('--cd', d.deep);
      b.setAttribute('aria-keyshortcuts', String(i + 1));
      b.innerHTML = `<span class="mv-key">${i + 1}</span><span class="mv-name">${m.name}</span>${tag}
<span class="mv-meta"><span class="mv-disc">${svgMark(m.discipline, 13)}${m.discipline}</span><span>${m.power ? `<b>${m.power}</b> pow` : 'status'}</span><span><b>${Math.round((m.accuracy ?? 1) * 100)}</b>%</span></span>
<span class="mv-pp"><i style="transform:scaleX(${pp / m.pp})"></i></span><span class="mv-ppn">${pp}/${m.pp}</span>
<span class="mv-tip" role="tooltip">${m.feature ?? ''}${m.note ? ` <em>${m.note}</em>` : ''}</span>`;
      b.disabled = !legalMove.has(i);
      b.onclick = () => onPick({ kind: 'move', index: i });
    });
    if (struggle) {
      const b = el('button', 'bt-move struggle', this.moves);
      b.type = 'button';
      b.innerHTML = '<span class="mv-name">Hard Reset</span><span class="mv-meta">Every move is out of PP</span>';
      b.onclick = () => onPick({ kind: 'move', index: -1 });
    }
    const canGuard = legal.some((a) => a.kind === 'guard'), canSwitch = legal.some((a) => a.kind === 'switch');
    const items = kit.filter((k) => k.left > 0 && k.targets.length);
    this.acts.innerHTML = '';
    const act = (label, key, ok, fn, hint) => {
      const b = el('button', 'bt-act', this.acts);
      b.type = 'button'; b.disabled = !ok; b.setAttribute('aria-keyshortcuts', key);
      b.innerHTML = `<span>${label}</span><kbd>${key}</kbd>${hint ? `<small>${hint}</small>` : ''}`;
      b.onclick = fn;
      return b;
    };
    act('Guard', 'G', canGuard, () => onPick({ kind: 'guard' }), 'Brace');
    act('Switch', 'S', canSwitch, () => this.switchSheet({ team, legal, onPick, forced: false }), `${team.filter((t) => t.hp > 0 && !t.active).length} ready`);
    act('Kit', 'K', items.length > 0, () => this.kitSheet({ kit, team, onPick }), kitOpen ? `${kitOpen} use${kitOpen === 1 ? '' : 's'}` : 'Spent');
    act('Auto', 'A', true, onAuto, 'CPU picks');
    requestAnimationFrame(() => this.moves.querySelector('button:not(:disabled)')?.focus({ preventScroll: true }));
  }
  hideCommands() { this.cmd.hidden = true; this.root.dataset.phase = 'play'; this.msg.dataset.wait = 'false'; this.closeSheet(); }

  /** The bench: each fighter as a card with its HP; the one in battle and the fallen can't be picked. */
  switchSheet({ team, legal, onPick, forced, title }) {
    const ok = new Set(legal.filter((a) => a.kind === 'switch' || a.kind === 'replace').map((a) => a.to));
    this.openSheet(title ?? (forced ? 'Choose who goes in' : 'Switch'), !forced, (body) => {
      team.forEach((t, i) => {
        const b = el('button', 'bt-party', body);
        b.type = 'button';
        const d = disc(t.def.disciplines[0]), r = Math.max(0, t.hp) / t.maxHp;
        b.style.setProperty('--c', d.hue); b.style.setProperty('--cl', d.light);
        b.innerHTML = `<img src="${t.thumb}" alt="" loading="lazy" decoding="async"><span class="pt-name">${t.def.title}</span><span class="pt-chips">${t.def.disciplines.map(chip).join('')}</span>
<span class="pt-bar" data-tone="${hpTone(r)}"><i style="transform:scaleX(${r})"></i></span><span class="pt-hp">${Math.max(0, t.hp)} / ${t.maxHp}${t.status ? ` · ${STATUS[t.status]?.name ?? t.status}` : ''}</span>
<span class="pt-state">${t.hp <= 0 ? 'Down' : t.active ? 'In battle' : ''}</span>`;
        b.disabled = !ok.has(i);
        b.onclick = () => { this.closeSheet(); onPick(forced ? { kind: 'replace', to: i } : { kind: 'switch', to: i }); };
      });
    });
  }
  kitSheet({ kit, team, onPick }) {
    this.openSheet('Kit', true, (body) => {
      const note = el('p', 'sh-note', body, 'Two uses a battle. An item goes first.');
      note.setAttribute('role', 'note');
      for (const it of kit) {
        const b = el('button', 'bt-item', body);
        b.type = 'button';
        b.innerHTML = `<span class="it-name">${it.name}</span><span class="it-short">${it.short}</span><span class="it-left">${it.left ? '×1' : '—'}</span>`;
        b.disabled = !(it.left > 0 && it.targets.length);
        b.onclick = () => {
          if (it.targets.length === 1) { this.closeSheet(); onPick({ kind: 'item', item: it.id, target: it.targets[0] }); return; }
          this.openSheet(`${it.name}: on whom?`, true, (b2) => {
            for (const i of it.targets) {
              const t = team[i], x = el('button', 'bt-party', b2);
              x.type = 'button';
              const d = disc(t.def.disciplines[0]), r = Math.max(0, t.hp) / t.maxHp;
              x.style.setProperty('--c', d.hue);
              x.innerHTML = `<img src="${t.thumb}" alt="" loading="lazy" decoding="async"><span class="pt-name">${t.def.title}</span><span class="pt-bar" data-tone="${hpTone(r)}"><i style="transform:scaleX(${r})"></i></span><span class="pt-hp">${Math.max(0, t.hp)} / ${t.maxHp}</span>`;
              x.onclick = () => { this.closeSheet(); onPick({ kind: 'item', item: it.id, target: i }); };
            }
          });
        };
      }
    });
  }
  openSheet(title, closable, fill) {
    const s = this.sheet;
    s.innerHTML = '';
    const head = el('div', 'sh-head', s);
    el('b', '', head, title);
    if (closable) { const x = el('button', 'sh-close', head, 'Back'); x.type = 'button'; x.onclick = () => this.closeSheet(); }
    const body = el('div', 'sh-body', s);
    fill(body);
    s.hidden = false; s.dataset.closable = String(closable);
    requestAnimationFrame(() => body.querySelector('button:not(:disabled)')?.focus({ preventScroll: true }));
  }
  closeSheet() { if (!this.sheet.hidden) { this.sheet.hidden = true; this.sheet.innerHTML = ''; } }

  // ---------------------------------------------------------------- the end
  showResult({ won, draw, turns, stats, mvp, onRematch, onNew, leaveHref, shareHref }) {
    const r = this.result;
    r.innerHTML = '';
    r.dataset.won = String(won); r.dataset.draw = String(Boolean(draw));
    const card = el('div', 'rs-card', r);
    el('p', 'rs-kicker', card, draw ? 'Time' : won ? 'Victory' : 'Defeat');
    el('h2', 'rs-title', card, draw ? 'A draw' : won ? 'You won the battle' : 'The rival took it');
    if (mvp) { const m = el('div', 'rs-mvp', card); m.innerHTML = `<img src="${mvp.src}" alt=""><span><small>Standout</small><b>${mvp.title}</b><em>${mvp.line}</em></span>`; }
    const grid = el('dl', 'rs-stats', card);
    for (const [k, v] of [['Turns', turns], ['Damage dealt', stats.damageDealt], ['Damage taken', stats.damageTaken], ['Critical hits', stats.crits], ['Strong hits', stats.superEffective], ['Knockouts', stats.kos]]) {
      const w = el('div', '', grid); el('dt', '', w, k); el('dd', '', w, String(v));
    }
    const keys = el('div', 'rs-keys', card);
    const b1 = el('button', 'bt-btn primary', keys, 'Rematch'); b1.type = 'button'; b1.onclick = onRematch;
    const b2 = el('button', 'bt-btn', keys, 'New rival'); b2.type = 'button'; b2.onclick = onNew;
    const share = el('button', 'bt-btn', keys, 'Copy replay link'); share.type = 'button';
    share.onclick = () => { navigator.clipboard?.writeText(shareHref).then(() => { share.textContent = 'Link copied'; }, () => { share.textContent = 'Copy failed'; }); };
    const lv = el('a', 'bt-btn', keys, 'Leave'); lv.href = leaveHref;
    r.hidden = false;
    requestAnimationFrame(() => b1.focus({ preventScroll: true }));
  }
  hideResult() { this.result.hidden = true; this.result.innerHTML = ''; }
}
export { DISC };
