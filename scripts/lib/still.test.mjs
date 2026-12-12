// still() (sync.mjs's no-time pass over the cards' sheets): every transition declaration and @view-transition rule
// goes, everything else stays byte for byte, and a rule left empty goes with its prelude.
import test from 'node:test';
import assert from 'node:assert/strict';
import { still } from './still.mjs';

test('transitions and the View Transition opt-in leave; values, comments and strings stay', () => {
  const css = `.a { color: red; transition: opacity 150ms var(--ease), transform 250ms step-start; opacity: 0 }
.b:active { scale: 0.97; transition-duration: 90ms; }
/* a transition: the note stays */ .c { content: "transition: x;"; transition-timing-function: cubic-bezier(.2, 0, 0, 1) }
.d { --transition: 1s; view-transition-name: card; will-change: transform }
@view-transition { navigation: auto; }
@media (prefers-reduced-motion: reduce) { .e { transition: none; } }
.f { transition: opacity 1s;
  background: url("data:image/svg+xml,a;b}") }
`;
  const { css: out, removed } = still(css);
  assert.equal(removed, 6);
  assert.equal(out, `.a { color: red; opacity: 0 }
.b:active { scale: 0.97; }
/* a transition: the note stays */ .c { content: "transition: x;";}
.d { --transition: 1s; view-transition-name: card; will-change: transform }

.f {
  background: url("data:image/svg+xml,a;b}") }
`);
  assert.equal(still(out).removed, 0);
});

test('a sheet with no transition comes back as it was', () => {
  const css = '.a{color:red}\n/* } { */\n.b { content: "{}" }\n';
  assert.deepEqual(still(css), { css, removed: 0 });
});

test('a transition that steps at its start takes no time and stays', () => {
  const css = `.card .body { transition: transform 250ms step-start; }
.x { transition: transform 250ms step-start, opacity 250ms steps(1, jump-start); color: red }
.y { transition: transform 250ms step-start, opacity 90ms ease }
`;
  const { css: out, removed } = still(css);
  assert.equal(removed, 1);
  assert.equal(out, `.card .body { transition: transform 250ms step-start; }
.x { transition: transform 250ms step-start, opacity 250ms steps(1, jump-start); color: red }

`);
});
