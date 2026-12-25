// Replays carry stable English trait IDs. Only their displayed explanations
// change. Prefer the event's numeric value over the engine's debug caption.
const explanations = {
  'Per-Rule Cap': 'perRuleCap',
  Deterministic: 'deterministic',
  Seeded: 'seeded',
  'Reserved Frames': 'seeded',
  Preloaded: 'preloaded',
  Cached: 'cached',
  Relaunch: 'relaunch',
  'Hidden Grader': 'hiddenGrader',
  'Whole File': 'hiddenGrader',
  Upset: 'upset',
  Variable: 'variable',
  'Fresh Sandbox': 'freshSandbox',
  'Exactly Once': 'exactlyOnce',
  'Fused Rank': 'fusedRank',
  'Zero Idle Time': 'zeroIdleTime',
};

export function eventDetail(e, t) {
  const key = explanations[e.trait];
  if (key) {
    const n = e.value ?? e.detail?.match(/[\d.]+/)?.[0];
    return t('log.trait.' + key, { n, d: key === 'upset' ? '×' + n : n });
  }
  if (e.kind === 'trait' && !e.detail) return t('log.trait.immune');
  // A switch can preserve boosts and clear a condition at the same time.
  return (e.detail || '').split(' · ').map((part) => {
    if (part === 'Stats Kept') return t('stat.kept');
    if (part === 'Cured') return t('engine.cured');
    const cleared = /^(Burn|Sleep|Stun|Poison) Cleared$/.exec(part);
    if (cleared) return t('status.' + cleared[1].toLowerCase()) + ' · ' + t('engine.cured');
    const stat = /^(Reach|Proof|Pace) \+(\d+)$/.exec(part);
    if (stat) return t('engine.stat', { stat: t('stat.' + { Reach: 'atk', Proof: 'def', Pace: 'spd' }[stat[1]]), n: stat[2] });
    const hits = /^(\d+) Hits?$/.exec(part);
    if (hits) return t('chip.hits.n', {}, Number(hits[1]));
    const heal = /^\+(\d+) HP$/.exec(part);
    if (heal) return t('engine.hpUp', { n: heal[1] });
    return /^×[\d.]+$/.test(part) ? part : '';
  }).filter(Boolean).join(' · ');
}

// Keep the exact arithmetic printed by the replay version (rounding,
// caps and order of operations included). Translate each token only once.
export function damageLine(line, t) {
  return line.replace(/capped at half HP|\b(home|ring|finisher|upset|compounding|spread|critical|hits|barrier|guard|relaunch|miss)\b/g,
    (_, term) => term === 'miss' ? t('scene.miss') : t('receipt.' + (term || 'capped')));
}
