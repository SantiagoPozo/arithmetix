export interface Challenge {
  expression: string;
  solution: number;
  /** Points awarded for a correct answer. Determined by the stage template pool. */
  pointValue: number;
}

export type RawChallenge = Omit<Challenge, "pointValue">;

export function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function randomNonZeroInt(min: number, max: number): number {
  let value = randomInt(min, max - 1);
  value >= 0 && value++;
  return value;
}

export function formatSigned(value: number): string {
  return value < 0 ? `(${value})` : String(value);
}

export function formatSignedInParentheses(value: number): string {
  return value < 0 ? `(${value})` : `(+${value})`;
}

export function formatPriorityGroup(content: string): string {
  return `\\textcolor{#1f6feb}{(}${content}\\textcolor{#1f6feb}{)}`;
}

export function pick<T>(items: T[]): T {
  return items[randomInt(0, items.length - 1)];
}

const primes = new Set([
  2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71,
  73, 79, 83, 89, 97,
]);

const divisorsMap = {
  1: [1],
  2: [1, 2],
  3: [1, 3],
  4: [1, 2, 4],
  6: [1, 2, 3, 6],
  8: [1, 2, 4, 8],
  9: [1, 3, 9],
  10: [1, 2, 5, 10],
  12: [1, 2, 3, 4, 6, 12],
  14: [1, 2, 7, 14],
  15: [1, 3, 5, 15],
  16: [1, 2, 4, 8, 16],
  18: [1, 2, 3, 6, 9, 18],
  20: [1, 2, 4, 5, 10, 20],
  21: [1, 3, 7, 21],
  22: [1, 2, 11, 22],
  24: [1, 2, 3, 4, 6, 8, 12, 24],
  25: [1, 5, 25],
  26: [1, 2, 13, 26],
  27: [1, 3, 9, 27],
  28: [1, 2, 4, 7, 14, 28],
  30: [1, 2, 3, 5, 6, 10, 15, 30],
  32: [1, 2, 4, 8, 16, 32],
  33: [1, 3, 11, 33],
  34: [1, 2, 17, 34],
  35: [1, 5, 7, 35],
  36: [1, 2, 3, 4, 6, 9, 12, 18, 36],
  38: [1, 2, 19, 38],
  39: [1, 3, 13, 39],
  40: [1, 2, 4, 5, 8, 10, 20, 40],
  42: [1, 2, 3, 6, 7, 14, 21, 42],
  44: [1, 2, 4, 11, 22, 44],
  45: [1, 3, 5, 9, 15, 45],
  46: [1, 2, 23, 46],
  48: [1, 2, 3, 4, 6, 8, 12, 16, 24, 48],
  49: [1, 7, 49],
  50: [1, 2, 5, 10, 25, 50],
  51: [1, 3, 17, 51],
  52: [1, 2, 4, 13, 26, 52],
  54: [1, 2, 3, 6, 9, 18, 27, 54],
  55: [1, 5, 11, 55],
  56: [1, 2, 4, 7, 8, 14, 28, 56],
  57: [1, 3, 19, 57],
  58: [1, 2, 29, 58],
  60: [1, 2, 3, 4, 5, 6, 10, 12, 15, 20, 30, 60],
  62: [1, 2, 31, 62],
  63: [1, 3, 7, 9, 21, 63],
  64: [1, 2, 4, 8, 16, 32, 64],
  65: [1, 5, 13, 65],
  66: [1, 2, 3, 6, 11, 22, 33, 66],
  68: [1, 2, 4, 17, 34, 68],
  69: [1, 3, 23, 69],
  70: [1, 2, 5, 7, 10, 14, 35, 70],
  72: [1, 2, 3, 4, 6, 8, 9, 12, 18, 24, 36, 72],
  74: [1, 2, 37, 74],
  75: [1, 3, 5, 15, 25, 75],
  76: [1, 2, 4, 19, 38, 76],
  77: [1, 7, 11, 77],
  78: [1, 2, 3, 6, 13, 26, 39, 78],
  80: [1, 2, 4, 5, 8, 10, 16, 20, 40, 80],
  81: [1, 3, 9, 27, 81],
  82: [1, 2, 41, 82],
  83: [1, 83],
  84: [1, 2, 3, 4, 6, 7, 12, 14, 21, 28, 42, 84],
  85: [1, 5, 17, 85],
  86: [1, 2, 43, 86],
  87: [1, 3, 29, 87],
  88: [1, 2, 4, 8, 11, 22, 44, 88],
  90: [1, 2, 3, 5, 6, 9, 10, 15, 18, 30, 45, 90],
  91: [1, 7, 13, 91],
  92: [1, 2, 4, 23, 46, 92],
  93: [1, 3, 31, 93],
  94: [1, 2, 47, 94],
  95: [1, 5, 19, 95],
  96: [1, 2, 3, 4, 6, 8, 12, 16, 24, 32, 48, 96],
  98: [1, 2, 7, 14, 49, 98],
  99: [1, 3, 9, 11, 33, 99],
  100: [1, 2, 4, 5, 10, 20, 25, 50, 100],
};

export function pickOneDivisor(value: number): number {
  if (value === 0) {
    // 0 can be divided by any non-zero integer.
    return randomInt(1, 5);
  }

  if (primes.has(value)) {
    return Math.random() > 0.5 ? value : 1;
  }

  const divisors = divisorsMap[value as keyof typeof divisorsMap];
  if (!divisors?.length) {
    return 1;
  }

  return pick(divisors);
}

export function plusOrMinus(): "+" | "-" {
  return Math.random() > 0.5 ? "+" : "-";
}
