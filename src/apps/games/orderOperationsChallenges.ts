import {
  type Challenge,
  type RawChallenge,
  pick,
  randomInt,
} from "@/apps/games/challengeUtils";

const stageOneTemplates = [
  (): RawChallenge => {
    const a = randomInt(2, 10);
    const b = randomInt(2, 8);
    const c = randomInt(2, 9);
    const d = c - randomInt(1, Math.max(1, c - 4));

    return {
      expression: `${a} + ${b}\\times(${c} - ${d})`,
      solution: a + b * (c - d),
    };
  },
];

const stageTwoTemplates = [
  (): RawChallenge => {
    const a = randomInt(3, 12);
    const b = randomInt(2, 9);
    const c = randomInt(2, 6);
    const d = randomInt(1, 5);

    return {
      expression: `${a} - ${b}\\times${c} + ${d}`,
      solution: a - b * c + d,
    };
  },
];

const stageThreeTemplates = [
  (): RawChallenge => {
    const a = randomInt(2, 8);
    const b = randomInt(2, 6);
    const c = randomInt(2, 6);
    const d = randomInt(2, 7);
    const e = randomInt(1, 5);

    return {
      expression: `${a}\\times(${b} + ${c}) - ${d} + ${e}`,
      solution: a * (b + c) - d + e,
    };
  },
];

const stageFourTemplates = [
  (): RawChallenge => {
    const a = randomInt(2, 5);
    const b = randomInt(2, 5);
    const c = randomInt(2, 9);
    const d = randomInt(1, 6);
    const e = randomInt(2, 8);
    const f = randomInt(1, 4);

    return {
      expression: `(${a} + ${b})\\times(${c} - ${d}) - ${e}\\div${f}`,
      solution: (a + b) * (c - d) - e / f,
    };
  },
];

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
