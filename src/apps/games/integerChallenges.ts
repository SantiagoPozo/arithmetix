import {
  type Challenge,
  type RawChallenge,
  formatPriorityGroup,
  formatSigned,
  formatSignedInParentheses,
  pick,
  pickOneDivisor,
  plusOrMinus,
  randomInt,
  randomNonZeroInt,
} from "@/apps/games/challengeUtils";

const stageOneTemplates = [
  (): RawChallenge => {
    // m + n where m can be negative but
    const n = randomInt(1, 5);
    const m = Math.random() > 0.5 ? randomInt(-5, 5) : randomInt(-n - 4, -1);

    return {
      expression: `${m} + ${n}`,
      solution: m + n,
    };
  },
  (): RawChallenge => {
    const m = randomInt(-5, 5);
    const n = m <= 0 ? randomInt(1, 5) : m + randomInt(0, 5);

    return {
      expression: `${m} - ${n}`,
      solution: m - n,
    };
  },
];

const stageTwoTemplates = [
  (): RawChallenge => {
    // m × n where m and n can be negative or zero
    const m = randomInt(-5, 5);
    const n = m === 0 ? randomNonZeroInt(-5, 5) : randomInt(-5, 5);

    return {
      expression: `${formatSigned(m)}\\times${formatSignedInParentheses(n)}`,
      solution: m * n,
    };
  },
  (): RawChallenge => {
    // dividend / divisor
    const m = randomNonZeroInt(-5, 5);
    const p = randomInt(1, 4);
    const dividend = m * p;
    const divisor = pickOneDivisor(Math.abs(dividend));

    return {
      expression: `${dividend} \\div ${formatSignedInParentheses(divisor)}`,
      solution: dividend / divisor,
    };
  },
];

const stageThreeTemplates = [
  (): RawChallenge => {
    // m ± n ± p
    const m = randomInt(1, 6);
    let n = randomInt(1, 6);
    let p = randomInt(1, 6);
    const op1 = plusOrMinus();
    const op2 = plusOrMinus();
    if (op1 === "-" && m === n) n++;
    if (op2 != op1 && n === p) p++;
    const partial = op1 === "+" ? m + n : m - n;

    return {
      expression: `${m} ${op1} ${n} ${op2} ${p}`,
      solution: op2 === "+" ? partial + p : partial - p,
    };
  },
];

const stageFourTemplates = [
  (): RawChallenge => {
    // (first ± second) ÷ p where first and second can be negative
    const p = randomInt(1, 5);
    const op = plusOrMinus();
    const parenthesis_result = p * randomNonZeroInt(-3, 3);
    let first = randomInt(-5, 5);
    let second = parenthesis_result - first;
    if (op === "-") second = first - parenthesis_result;
    return {
      expression: `${formatPriorityGroup(`${first} ${op} ${formatSigned(second)}`)} \\div ${formatSignedInParentheses(p)}`,
      solution: parenthesis_result / p,
    };
  },
  (): RawChallenge => {
    // ±a * (±b) * (±c)
    const a = randomInt(-5, 5);
    const b = randomInt(-5, 5);
    const c = randomInt(-5, 5);
    return {
      expression: `${a} \\times ${formatSignedInParentheses(b)} \\times ${formatSignedInParentheses(c)}`,
      solution: a * b * c,
    };
  },
  (): RawChallenge => {
    // ±a * (±b) / (±c)
    const a = randomNonZeroInt(-5, 5);
    const b = randomNonZeroInt(-5, 5);
    const sign = randomNonZeroInt(-1, 1);
    const c = sign * pickOneDivisor(Math.abs(a * b));
    return {
      expression: `${a} \\times ${formatSignedInParentheses(b)} \\div ${formatSignedInParentheses(c)}`,
      solution: (a * b) / c,
    };
  },
  (): RawChallenge => {
    // ±a / (±b) * (±c)
    const a = randomNonZeroInt(-5, 5) * randomInt(1, 4);
    const sign = randomNonZeroInt(-1, 1);
    const b = sign * pickOneDivisor(Math.abs(a));
    const c = randomInt(-5, 5);

    return {
      expression: `${a} \\div ${formatSignedInParentheses(b)} \\times ${formatSignedInParentheses(c)}`,
      solution: (a / b) * c,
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
