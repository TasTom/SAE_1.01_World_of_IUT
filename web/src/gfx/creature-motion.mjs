// Visual clocks only. No random numbers and no changes to the encounter.
export function smooth(t, a, b) {
  const x = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return x * x * (3 - 2 * x);
}
const four = new Set(['wolf','hound','gnawer','boar','salamander','mole','sphinx']);
const flies = new Set(['crow','vulture','moth','mosquito','dragon','minute']);
const heavy = new Set(['golem','boar','wreckcrab']);
const legs = new Set(['spider','scorpion','wreckcrab']);
export function creatureMotion(body, t, since, pain, down, near, rage = 0) {
  const quadruped = four.has(body), flying = flies.has(body);
  const load = smooth(since, 0, .13) * (1 - smooth(since, .13, .235));
  const bound = smooth(since, .12, .244) * (1 - smooth(since, .244, .389));
  const walk = near ? smooth(since, .05, .15) * (1 - smooth(since, .38, .51)) : 0;
  const hurt = smooth(pain, 0, .076) * (1 - smooth(pain, .076, .39));
  const fall = smooth(down, .03, .59), roll = smooth(down, .14, .64);
  const stop = 1 - fall;
  const jump = flying ? -.095 : heavy.has(body) ? .018 : quadruped ? .176 : legs.has(body) ? .069 : .04;
  const jaw = smooth(since, .05, .223) * (1 - smooth(since, .238, .314));
  const step = since * (heavy.has(body) ? 15 : legs.has(body) ? 38 : 24);
  return {
    t: t - Math.max(0, down - .49), hurt: hurt * stop, fold: quadruped ? fall : 0,
    walk: walk * stop, step, jaw: (.017 + jaw + rage * .21) * stop, rage: rage * stop,
    lift: (near ? jump * bound : 0) * stop, fall, quadruped,
    angle: (quadruped ? 1.38 : 1.49) * roll + .062 * Math.sin(Math.PI * smooth(down, .59, .81))
      + (hurt * .19 + (heavy.has(body) ? .065 : .038) * load) * stop,
  };
}

// Pitch upright creatures backwards; fold paws before rolling a quadruped
// onto its flank. Rotate limb origins AND their bases around one pivot.
export function fallen(part, motion, tall) {
  if (!motion.angle) return part;
  const c = Math.cos(motion.angle), s = Math.sin(motion.angle);
  const rotate = motion.quadruped
    ? (x,y,z) => [c*x - s*y, s*x + c*y, z]
    : (x,y,z) => [x, c*y + s*z, c*z - s*y];
  const [dx,y,dz] = rotate(part.dx || 0, part.y || 0, part.dz || 0);
  const a = part.turn || [1,0,0,0,1,0,0,0,1];
  const turn = [...rotate(a[0],a[1],a[2]), ...rotate(a[3],a[4],a[5]), ...rotate(a[6],a[7],a[8])];
  return { ...part, turn, dx, dz, y: y + tall * (motion.quadruped ? .186 : .153) * s };
}
