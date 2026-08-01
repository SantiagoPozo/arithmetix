import {
  type Challenge,
  type RawChallenge,
  pick,
  pickOneDivisor,
  randomInt,
  randomNonZeroInt,
} from "@/apps/games/challengeUtils";

function simpleEquationTemplate(): RawChallenge {
  // ax +- b = c
  const x = randomInt(-6, 6);
  const a = randomInt(1, 20);
  const b = randomInt(-6, 6);
  const c = a * x + b;
  const bSign = b < 0 ? "-" : "+";

  return {
    expression: `${a}x ${bSign} ${Math.abs(b)} = ${c}`,
    solution: x,
  };
}

function complexEquationTemplate(): RawChallenge {
  const x = randomInt(-6, 6);
  const a = randomInt(1, 20);
  const b = randomInt(-6, 6);

  let d = randomInt(1, 16);
  if (Math.random() > 0.5) {
    d *= -1;
  }

  if (d === a) {
    d += 1;
  }

  const e = (a - d) * x + b;
  const bSign = b < 0 ? "-" : "+";
  const eSign = e < 0 ? "-" : "+";

  return {
    expression: `${a}x ${bSign} ${Math.abs(b)} = ${d}x ${eSign} ${Math.abs(e)}`,
    solution: x,
  };
}

const stageOneTemplates = [
  (): RawChallenge => {
    // ax = b
    const s = randomNonZeroInt(-4, 4);
    const a = randomNonZeroInt(-4, 4);
    const b = a * s;

    return {
      expression: `${a}x = ${b}`,
      solution: s,
    };
  },
  (): RawChallenge => {
    // x +- b = c
    const s = randomNonZeroInt(-9, 9);
    const b = randomNonZeroInt(-9, 9);
    const c = s + b;
    const bSign = b < 0 ? "-" : "+";

    return {
      expression: `x ${bSign} ${Math.abs(b)} = ${c}`,
      solution: s,
    };
  },
];

const stageTwoTemplates = [
  (): RawChallenge => {
    // x / a = b
    const s = randomNonZeroInt(-1, 1) * randomInt(4, 10);
    const a = pickOneDivisor(Math.abs(s));
    const b = s / a;

    return {
      expression: `\\frac{x}{${a}} = ${b}`,
      solution: s,
    };
  },
  (): RawChallenge => {
    // (x +- a) / b = c written as a fraction
    const numerator = randomNonZeroInt(-4, 4) * randomNonZeroInt(2, 3);
    const denominator = pickOneDivisor(Math.abs(numerator));
    const c = numerator / denominator;
    const lower = Math.min(2, numerator + 4);
    const upper = Math.max(2, numerator + 4);
    const s = randomInt(lower, upper);
    const a = numerator - s;
    const aSign = a < 0 ? "-" : "+";

    return {
      expression: `\\frac{x ${aSign} ${Math.abs(a)}}{${denominator}} = ${c}`,
      solution: s,
    };
  },
];

const stageThreeTemplates = [(): RawChallenge => simpleEquationTemplate()];

const stageFourTemplates = [(): RawChallenge => complexEquationTemplate()];

export function nextChallenge(stage: number): Challenge {
  type RawChallenge = Omit<Challenge, "pointValue">;
  type Pool = { templates: Array<() => RawChallenge>; pointValue: number };

  const pools: Pool[] = [
    { templates: stageOneTemplates, pointValue: 2 },
    { templates: stageTwoTemplates, pointValue: 2 },
    { templates: stageThreeTemplates, pointValue: 3 },
    { templates: stageFourTemplates, pointValue: 4 },
  ];

  if (stage >= 1 && stage <= 4) {
    const pool = pools[stage - 1];
    return { ...pick(pool.templates)(), pointValue: pool.pointValue };
  }

  // Stage 5: mix all pools, each template keeps its origin point value
  const allTagged = pools.flatMap((p) =>
    p.templates.map((fn) => ({ fn, pointValue: p.pointValue })),
  );
  const picked = pick(allTagged);
  return { ...picked.fn(), pointValue: picked.pointValue };
}
