// Client-side turn-based combat helpers (mirrors backend stat formulas).

export function computeStats(template, level) {
  const b = template.base_stats;
  const g = 1 + 0.12 * (level - 1);
  return {
    hp: Math.round(b.hp * g),
    atk: Math.round(b.atk * g),
    def: Math.round(b.def * (1 + 0.1 * (level - 1))),
    spd: Math.round(b.spd * (1 + 0.03 * (level - 1))),
    chakra: b.chakra,
  };
}

export function elementMultiplier(attEl, defEl, advantage) {
  if (advantage[attEl] === defEl) return 1.3;
  if (advantage[defEl] === attEl) return 0.75;
  return 1.0;
}

export function rollDamage(actor, target, jutsu, advantage) {
  const base = (jutsu.power / 100) * actor.atk;
  const mult = elementMultiplier(jutsu.element, target.element, advantage);
  let raw = base * mult - target.def * 0.5;
  raw = Math.max(raw, base * 0.18);
  const variance = 0.9 + Math.random() * 0.2;
  const crit = Math.random() < 0.16;
  let dmg = Math.round(raw * variance * (crit ? 1.65 : 1));
  return { dmg, crit, mult };
}

export function buildCombatant(uid, side, template, level) {
  const s = computeStats(template, level);
  return {
    uid,
    side,
    templateId: template.id,
    name: template.name,
    element: template.element,
    rarity: template.rarity,
    role: template.role,
    level,
    maxHp: s.hp,
    hp: s.hp,
    maxChakra: s.chakra,
    chakra: side === "ally" ? s.chakra : Math.round(s.chakra * 0.5),
    atk: s.atk,
    def: s.def,
    spd: s.spd,
    shield: 0,
    jutsus: template.jutsus,
    alive: true,
  };
}

export function buildOrder(combatants) {
  return combatants
    .filter((c) => c.alive)
    .sort((a, b) => b.spd - a.spd || Math.random() - 0.5)
    .map((c) => c.uid);
}
