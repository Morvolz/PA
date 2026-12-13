export interface PrimeFactor {
  p: number;
  exp: number;
}

export interface EuclidStep {
  a: number;
  b: number;
  q: number;
  r: number;
  x: number;
  y: number;
}

export interface LinearCongruenceResult {
  a: number;
  b: number;
  m: number;
  d: number;
  solvable: boolean;
  solutions: number[];
  reduced: { a1: number; b1: number; m1: number; x0: number } | null;
  euclidSteps: EuclidStep[];
  euclidCoeff: { alpha: number; beta: number };
  cleverSteps: string[];
}

export interface CongruenceEquation {
  a: number;
  b: number;
  m: number;
}

export interface SystemStep {
  description: string;
  modulus: number;
  remainder: number | null;
  contradiction?: string;
}

export interface LinearSystemResult {
  solvable: boolean;
  modulus: number | null;
  solution: number | null;
  reducedEquations: { a: number; b: number; m: number; reducedRem: number; reducedMod: number }[];
  primePowerConditions: { p: number; exp: number; modPow: number; rem: number; sourceIndex: number }[];
  steps: SystemStep[];
  errorReason?: string;
}

export interface ResidueSystemAnalysis {
  m: number;
  a: number;
  b: number;
  gcdAM: number;
  fullSystem: number[];
  reducedSystem: number[];
  fullTransformed: { x: number; y: number }[];
  fullIsCompleteSystem: boolean;
  fullCollisions: number[];
  reducedWithShift: { x: number; y: number; inReduced: boolean }[];
  reducedWithShiftIsValid: boolean;
  reducedWithoutShift: { x: number; y: number; inReduced: boolean }[];
  reducedWithoutShiftIsValid: boolean;
}

export interface JacobiStep {
  numerator: number;
  denominator: number;
  sign: 1 | -1;
  rule: string;
}

export interface JacobiResult {
  a: number;
  n: number;
  value: 1 | -1 | 0;
  steps: JacobiStep[];
  primeBreakdown: { p: number; exp: number; legendre: 1 | -1 | 0 }[];
  congruenceSolvable: boolean;
  congruenceSolutions: number[];
}

export interface TonelliStep {
  step: number;
  M: number;
  c: number;
  t: number;
  R: number;
  note: string;
}

export interface QuadraticModPrimeResult {
  a: number;
  p: number;
  solvable: boolean;
  method: 'p2' | 'divisible' | 'formula_4k3' | 'tonelli_shanks' | 'non_residue';
  solutions: number[];
  legendre: 1 | -1 | 0;
  formulaTrace: string[];
  tonelliTrace?: {
    Q: number;
    S: number;
    z: number;
    steps: TonelliStep[];
  };
}

export interface OrderDistributionRow {
  d: number;
  actualCount: number;
  phiD: number;
  matchesPhi: boolean;
}

export interface PrimitiveRootCriterionCheck {
  q: number;
  exp: number;
  powerMod: number;
  passed: boolean;
}

export interface OrdersAndPRResult {
  m: number;
  phi: number;
  lambda: number;
  factors: PrimeFactor[];
  hasPrimitiveRoot: boolean;
  primitiveRootReason: string;
  elements: { x: number; order: number }[];
  distribution: OrderDistributionRow[];
  smallestPrimitiveRoot: number | null;
  criterionChecks: PrimitiveRootCriterionCheck[];
  allPrimitiveRoots: number[];
}

export interface PowerCongruenceResult {
  n: number;
  a: number;
  m: number;
  gcdAM: number;
  phiM: number | null;
  hasPrimitiveRoot: boolean;
  primitiveRoot: number | null;
  indA: number | null;
  d: number | null;
  eulerCheckPassed: boolean | null;
  solvable: boolean;
  solutions: number[];
  indexEquationText: string | null;
  discreteLogTable: { x: number; ind: number }[];
}

export interface PolynomialModResult {
  coeffs: number[]; // ascending: coeffs[0] + coeffs[1]*x + ...
  degree: number;
  m: number;
  roots: number[];
  exceedsDegree: boolean;
  primePowerBreakdown: {
    p: number;
    exp: number;
    modPow: number;
    roots: number[];
    count: number;
  }[];
}

export function mod(n: number, m: number): number {
  if (m <= 0) throw new Error('Модуль должен быть положительным');
  const r = n % m;
  if (r === 0) return 0;
  return r < 0 ? r + m : r;
}

export function gcd(a: number, b: number): number {
  let x = Math.abs(Math.trunc(a));
  let y = Math.abs(Math.trunc(b));
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x;
}

export function lcm(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return Math.abs((a / gcd(a, b)) * b);
}

export function modPow(base: number, exp: number, modulus: number): number {
  if (modulus === 1) return 0;
  if (exp < 0) throw new Error('Показатель степени должен быть неотрицательным');
  let b = BigInt(mod(base, modulus));
  let e = BigInt(exp);
  const m = BigInt(modulus);
  let res = 1n;
  while (e > 0n) {
    if (e & 1n) {
      res = (res * b) % m;
    }
    b = (b * b) % m;
    e >>= 1n;
  }
  return Number(res);
}

export function extendedGcd(a: number, b: number): {
  d: number;
  x: number;
  y: number;
  steps: EuclidStep[];
} {
  const steps: EuclidStep[] = [];
  function recurse(curA: number, curB: number): { d: number; x: number; y: number } {
    if (curB === 0) {
      return { d: curA, x: 1, y: 0 };
    }
    const q = Math.floor(curA / curB);
    const r = curA - q * curB;
    const sub = recurse(curB, r);
    const x = sub.y;
    const y = sub.x - q * sub.y;
    steps.push({ a: curA, b: curB, q, r, x, y });
    return { d: sub.d, x, y };
  }
  const absA = Math.abs(Math.trunc(a));
  const absB = Math.abs(Math.trunc(b));
  const res = recurse(absA, absB);
  const finalX = a < 0 ? -res.x : res.x;
  const finalY = b < 0 ? -res.y : res.y;
  return { d: res.d, x: finalX, y: finalY, steps: steps.reverse() };
}

export function isPrime(n: number): boolean {
  if (!Number.isInteger(n) || n < 2) return false;
  if (n === 2 || n === 3) return true;
  if (n % 2 === 0 || n % 3 === 0) return false;
  for (let i = 5; i * i <= n; i += 6) {
    if (n % i === 0 || n % (i + 2) === 0) return false;
  }
  return true;
}

export function factorize(n: number): PrimeFactor[] {
  if (!Number.isInteger(n) || n < 1) throw new Error('Число должно быть натуральным');
  if (n === 1) return [];
  const factors: PrimeFactor[] = [];
  let rem = n;
  let d = 2;
  while (d * d <= rem) {
    if (rem % d === 0) {
      let exp = 0;
      while (rem % d === 0) {
        rem = Math.trunc(rem / d);
        exp++;
      }
      factors.push({ p: d, exp });
    }
    d = d === 2 ? 3 : d + 2;
  }
  if (rem > 1) {
    factors.push({ p: rem, exp: 1 });
  }
  return factors;
}

export function eulerPhi(n: number): {
  phi: number;
  factors: { p: number; exp: number; contribution: number }[];
} {
  if (!Number.isInteger(n) || n < 1) throw new Error('n должно быть >= 1');
  if (n === 1) return { phi: 1, factors: [] };
  const raw = factorize(n);
  let phi = 1;
  const factors = raw.map(({ p, exp }) => {
    const contribution = Math.pow(p, exp - 1) * (p - 1);
    phi *= contribution;
    return { p, exp, contribution };
  });
  return { phi, factors };
}

export function carmichaelLambda(n: number): number {
  if (!Number.isInteger(n) || n < 1) throw new Error('n должно быть >= 1');
  if (n === 1) return 1;
  const factors = factorize(n);
  let lambda = 1;
  for (const { p, exp } of factors) {
    let comp: number;
    if (p === 2) {
      if (exp === 1) comp = 1;
      else if (exp === 2) comp = 2;
      else comp = Math.pow(2, exp - 2);
    } else {
      comp = Math.pow(p, exp - 1) * (p - 1);
    }
    lambda = lcm(lambda, comp);
  }
  return lambda;
}

export function getDivisors(n: number): number[] {
  const divs: number[] = [];
  for (let i = 1; i * i <= n; i++) {
    if (n % i === 0) {
      divs.push(i);
      if (i * i !== n) divs.push(n / i);
    }
  }
  return divs.sort((x, y) => x - y);
}

export function solveLinearCongruence(aInput: number, bInput: number, mInput: number): LinearCongruenceResult {
  const m = Math.trunc(mInput);
  if (m < 1) throw new Error('Модуль m должен быть >= 1');
  const a = mod(Math.trunc(aInput), m);
  const b = mod(Math.trunc(bInput), m);

  if (a === 0) {
    const d = m;
    if (b === 0) {
      const solutions = Array.from({ length: m }, (_, i) => i);
      return {
        a: aInput,
        b: bInput,
        m,
        d,
        solvable: true,
        solutions,
        reduced: { a1: 0, b1: 0, m1: 1, x0: 0 },
        euclidSteps: [],
        euclidCoeff: { alpha: 0, beta: 1 },
        cleverSteps: [`0·x ≡ 0 (mod ${m}) выполняется при любом x (все ${m} классов вычетов).`],
      };
    }
    return {
      a: aInput,
      b: bInput,
      m,
      d,
      solvable: false,
      solutions: [],
      reduced: null,
      euclidSteps: [],
      euclidCoeff: { alpha: 0, beta: 1 },
      cleverSteps: [`0·x ≡ ${b} (mod ${m}) не имеет решений, так как НОД(0, ${m}) = ${m} не делит ${b}.`],
    };
  }

  const egcd = extendedGcd(a, m);
  const d = egcd.d;
  if (b % d !== 0) {
    return {
      a: aInput,
      b: bInput,
      m,
      d,
      solvable: false,
      solutions: [],
      reduced: null,
      euclidSteps: egcd.steps,
      euclidCoeff: { alpha: egcd.x, beta: egcd.y },
      cleverSteps: [
        `НОД(${aInput}, ${m}) = ${d}.`,
        `Так как ${d} не делит правую часть ${bInput}, сравнение решений не имеет.`,
      ],
    };
  }

  const a1 = a / d;
  const b1 = b / d;
  const m1 = m / d;
  const invA1 = mod(egcd.x, m1);
  const x0 = mod(invA1 * b1, m1);

  const solutions: number[] = [];
  for (let t = 0; t < d; t++) {
    solutions.push(x0 + t * m1);
  }

  const cleverSteps: string[] = [];
  if (d > 1) {
    cleverSteps.push(`Делим всё сравнение и модуль на d = (${a}, ${m}) = ${d}: ${a1}x ≡ ${b1} (mod ${m1}).`);
  } else {
    cleverSteps.push(`НОД(${a}, ${m}) = 1, значит решение единственно по mod ${m}.`);
  }

  if (m1 === 1) {
    cleverSteps.push(`По модулю 1 подходит любой x, т.е. x ≡ 0 (mod 1).`);
  } else if (a1 === 1) {
    cleverSteps.push(`Коэффициент при x уже равен 1: x ≡ ${b1} (mod ${m1}).`);
  } else {
    // Check if cancelling a common factor between a1 and b1 works first
    const gAB = gcd(a1, b1);
    let curA = a1;
    let curB = b1;
    if (gAB > 1) {
      curA = a1 / gAB;
      curB = b1 / gAB;
      cleverSteps.push(
        `Сократим обе части на ${gAB} (можно, т.к. (${gAB}, ${m1}) = 1): ${curA}x ≡ ${curB} (mod ${m1}).`
      );
    }
    if (curA === 1) {
      cleverSteps.push(`Сразу получаем ответ: x ≡ ${mod(curB, m1)} (mod ${m1}).`);
    } else {
      // Find k >= 0 such that curB + k * m1 is divisible by curA (the exact textbook trick!)
      let foundK = -1;
      for (let k = 0; k < curA; k++) {
        if ((curB + k * m1) % curA === 0) {
          foundK = k;
          break;
        }
      }
      if (foundK > 0) {
        const rhs = curB + foundK * m1;
        cleverSteps.push(
          `Прибавим к правой части ${foundK}·${m1} = ${foundK * m1}, чтобы она разделилась на ${curA}: ${curA}x ≡ ${curB} + ${foundK * m1} = ${rhs} (mod ${m1}).`
        );
        cleverSteps.push(
          `Делим обе части на ${curA} (т.к. (${curA}, ${m1}) = 1): x ≡ ${rhs / curA} ≡ ${x0} (mod ${m1}).`
        );
      } else {
        cleverSteps.push(`Правая часть делится на ${curA}: x ≡ ${x0} (mod ${m1}).`);
      }
    }
  }

  if (d > 1) {
    cleverSteps.push(
      `Возвращаемся к модулю ${m}: x ≡ ${x0} + ${m1}·t (t = 0..${d - 1}) ⇒ {${solutions.join(', ')}}.`
    );
  }

  return {
    a: aInput,
    b: bInput,
    m,
    d,
    solvable: true,
    solutions,
    reduced: { a1, b1, m1, x0 },
    euclidSteps: egcd.steps,
    euclidCoeff: { alpha: egcd.x, beta: egcd.y },
    cleverSteps,
  };
}

export function solveLinearSystem(equations: CongruenceEquation[]): LinearSystemResult {
  if (equations.length === 0) {
    return {
      solvable: false,
      modulus: null,
      solution: null,
      reducedEquations: [],
      primePowerConditions: [],
      steps: [],
      errorReason: 'Добавьте хотя бы одно сравнение.',
    };
  }

  const reducedEquations: LinearSystemResult['reducedEquations'] = [];
  const primePowerConditions: LinearSystemResult['primePowerConditions'] = [];
  const steps: SystemStep[] = [];

  for (let i = 0; i < equations.length; i++) {
    const eq = equations[i];
    if (eq.m < 1 || !Number.isInteger(eq.m)) {
      return {
        solvable: false,
        modulus: null,
        solution: null,
        reducedEquations,
        primePowerConditions,
        steps,
        errorReason: `Уравнение №${i + 1}: модуль должен быть целым числом ≥ 1.`,
      };
    }
    const solved = solveLinearCongruence(eq.a, eq.b, eq.m);
    if (!solved.solvable || !solved.reduced) {
      return {
        solvable: false,
        modulus: null,
        solution: null,
        reducedEquations,
        primePowerConditions,
        steps: [
          ...steps,
          {
            description: `Уравнение №${i + 1}: ${eq.a}x ≡ ${eq.b} (mod ${eq.m}) неразрешимо (d = ${solved.d} ∤ ${eq.b}).`,
            modulus: eq.m,
            remainder: null,
            contradiction: `Уравнение №${i + 1} само по себе не имеет решений.`,
          },
        ],
        errorReason: `Уравнение №${i + 1} (${eq.a}x ≡ ${eq.b} mod ${eq.m}) не имеет решений.`,
      };
    }

    const { m1, x0 } = solved.reduced;
    reducedEquations.push({
      a: eq.a,
      b: eq.b,
      m: eq.m,
      reducedRem: x0,
      reducedMod: m1,
    });

    steps.push({
      description: `Уравнение №${i + 1} приводится к виду x ≡ ${x0} (mod ${m1}).`,
      modulus: m1,
      remainder: x0,
    });

    const pFactors = factorize(m1);
    for (const { p, exp } of pFactors) {
      const modPowVal = Math.pow(p, exp);
      primePowerConditions.push({
        p,
        exp,
        modPow: modPowVal,
        rem: mod(x0, modPowVal),
        sourceIndex: i + 1,
      });
    }
  }

  let curRem = reducedEquations[0].reducedRem;
  let curMod = reducedEquations[0].reducedMod;

  for (let i = 1; i < reducedEquations.length; i++) {
    const nextRem = reducedEquations[i].reducedRem;
    const nextMod = reducedEquations[i].reducedMod;
    const g = gcd(curMod, nextMod);
    if (mod(nextRem - curRem, g) !== 0) {
      const msg = `Противоречие между накопленным x ≡ ${curRem} (mod ${curMod}) и x ≡ ${nextRem} (mod ${nextMod}): ${curRem} ≢ ${nextRem} (mod ${g}).`;
      steps.push({
        description: msg,
        modulus: g,
        remainder: null,
        contradiction: msg,
      });
      return {
        solvable: false,
        modulus: null,
        solution: null,
        reducedEquations,
        primePowerConditions,
        steps,
        errorReason: msg,
      };
    }

    // Solve curMod * t ≡ nextRem - curRem (mod nextMod)
    const stepLinear = solveLinearCongruence(curMod, nextRem - curRem, nextMod);
    if (!stepLinear.solvable || !stepLinear.reduced) {
      return {
        solvable: false,
        modulus: null,
        solution: null,
        reducedEquations,
        primePowerConditions,
        steps,
        errorReason: 'Не удалось объединить сравнения.',
      };
    }

    const t0 = stepLinear.reduced.x0;
    const newMod = lcm(curMod, nextMod);
    const newRem = mod(curRem + curMod * t0, newMod);

    steps.push({
      description: `Объединяем x ≡ ${curRem} (mod ${curMod}) и x ≡ ${nextRem} (mod ${nextMod}) ⇒ x ≡ ${newRem} (mod ${newMod}).`,
      modulus: newMod,
      remainder: newRem,
    });

    curRem = newRem;
    curMod = newMod;
  }

  return {
    solvable: true,
    modulus: curMod,
    solution: curRem,
    reducedEquations,
    primePowerConditions,
    steps,
  };
}

export function analyzeResidueSystems(mInput: number, aInput: number, bInput: number): ResidueSystemAnalysis {
  const m = Math.max(2, Math.trunc(mInput));
  const a = Math.trunc(aInput);
  const b = Math.trunc(bInput);
  const gcdAM = gcd(a, m);

  const fullSystem = Array.from({ length: m }, (_, i) => i);
  const reducedSystem = fullSystem.filter((x) => gcd(x, m) === 1);

  const fullTransformed = fullSystem.map((x) => ({ x, y: mod(a * x + b, m) }));
  const seenFull = new Set<number>();
  const collisionSet = new Set<number>();
  for (const item of fullTransformed) {
    if (seenFull.has(item.y)) collisionSet.add(item.y);
    seenFull.add(item.y);
  }
  const fullIsCompleteSystem = seenFull.size === m;

  const reducedWithShift = reducedSystem.map((x) => {
    const y = mod(a * x + b, m);
    return { x, y, inReduced: gcd(y, m) === 1 };
  });
  const seenReducedShift = new Set(reducedWithShift.filter((i) => i.inReduced).map((i) => i.y));
  const reducedWithShiftIsValid =
    reducedWithShift.every((i) => i.inReduced) && seenReducedShift.size === reducedSystem.length;

  const reducedWithoutShift = reducedSystem.map((x) => {
    const y = mod(a * x, m);
    return { x, y, inReduced: gcd(y, m) === 1 };
  });
  const seenReducedPure = new Set(reducedWithoutShift.filter((i) => i.inReduced).map((i) => i.y));
  const reducedWithoutShiftIsValid =
    reducedWithoutShift.every((i) => i.inReduced) && seenReducedPure.size === reducedSystem.length;

  return {
    m,
    a,
    b,
    gcdAM,
    fullSystem,
    reducedSystem,
    fullTransformed,
    fullIsCompleteSystem,
    fullCollisions: Array.from(collisionSet).sort((x, y) => x - y),
    reducedWithShift,
    reducedWithShiftIsValid,
    reducedWithoutShift,
    reducedWithoutShiftIsValid,
  };
}

export function getQuadraticResiduesFast(pInput: number): {
  p: number;
  isOddPrime: boolean;
  squares: { k: number; kNeg: number; value: number }[];
  residues: number[];
  nonResidues: number[];
} {
  const p = Math.trunc(pInput);
  if (!isPrime(p) || p === 2) {
    return { p, isOddPrime: false, squares: [], residues: [], nonResidues: [] };
  }
  const half = (p - 1) / 2;
  const squares: { k: number; kNeg: number; value: number }[] = [];
  const resSet = new Set<number>();
  for (let k = 1; k <= half; k++) {
    const val = mod(k * k, p);
    squares.push({ k, kNeg: p - k, value: val });
    resSet.add(val);
  }
  const residues = Array.from(resSet).sort((x, y) => x - y);
  const nonResidues: number[] = [];
  for (let r = 1; r < p; r++) {
    if (!resSet.has(r)) nonResidues.push(r);
  }
  return { p, isOddPrime: true, squares, residues, nonResidues };
}

export function legendreSymbol(aInput: number, p: number): 1 | -1 | 0 {
  if (!isPrime(p) || p === 2) throw new Error('Для символа Лежандра p должно быть нечётным простым');
  const a = mod(aInput, p);
  if (a === 0) return 0;
  const val = modPow(a, (p - 1) / 2, p);
  return val === 1 ? 1 : -1;
}

export function computeJacobiWithSteps(aInput: number, nInput: number): JacobiResult {
  const n0 = Math.trunc(nInput);
  if (n0 < 3 || n0 % 2 === 0) {
    throw new Error('Для символа Якоби знаменатель n должен быть нечётным числом ≥ 3');
  }
  let a = Math.trunc(aInput);
  let n = n0;
  const steps: JacobiStep[] = [];
  let resultSign: 1 | -1 = 1;

  const factors = factorize(n0);
  const primeBreakdown = factors.map(({ p, exp }) => ({
    p,
    exp,
    legendre: legendreSymbol(aInput, p),
  }));

  // Check actual congruence solutions mod n0 (when n0 <= 2500 directly or via prime powers)
  const congruenceSolutions: number[] = [];
  if (n0 <= 2500) {
    const target = mod(aInput, n0);
    for (let x = 0; x < n0; x++) {
      if (mod(x * x, n0) === target) {
        congruenceSolutions.push(x);
      }
    }
  }

  let value: 1 | -1 | 0 = 1;
  if (gcd(a, n) !== 1) {
    const reducedA = mod(a, n);
    steps.push({
      numerator: reducedA,
      denominator: n,
      sign: 1,
      rule: `НОД(${aInput}, ${n0}) = ${gcd(a, n)} > 1 ⇒ символ равен 0`,
    });
    value = 0;
  } else {
    while (true) {
      const reduced = mod(a, n);
      if (reduced !== a) {
        steps.push({
          numerator: reduced,
          denominator: n,
          sign: 1,
          rule: `Приводим числитель по mod ${n}: ${a} ≡ ${reduced} (mod ${n})`,
        });
        a = reduced;
      }
      if (a === 0) {
        value = 0;
        break;
      }
      if (a === 1) {
        steps.push({
          numerator: 1,
          denominator: n,
          sign: resultSign,
          rule: `(1 / ${n}) = 1 ⇒ итоговый символ равен ${resultSign > 0 ? '+1' : '−1'}`,
        });
        value = resultSign;
        break;
      }

      // Extract powers of 2
      let twos = 0;
      let oddPart = a;
      while (oddPart % 2 === 0) {
        oddPart /= 2;
        twos++;
      }
      if (twos > 0) {
        const mod8 = n % 8;
        const twoSign: 1 | -1 = mod8 === 1 || mod8 === 7 ? 1 : -1;
        const factorSign: 1 | -1 = twos % 2 === 1 ? twoSign : 1;
        if (factorSign === -1) resultSign = (resultSign * -1) as 1 | -1;
        steps.push({
          numerator: oddPart,
          denominator: n,
          sign: factorSign,
          rule:
            `Выносим 2^${twos}: (2 / ${n}) = ${twoSign > 0 ? '+1' : '-1'} (т.к. ${n} ≡ ${mod8} mod 8), вклад степени ${twos} даёт знак ${factorSign > 0 ? '+1' : '-1'}`,
        });
        a = oddPart;
      }

      if (a === 1) {
        steps.push({
          numerator: 1,
          denominator: n,
          sign: resultSign,
          rule: `Т.к. (1 / ${n}) = 1, итоговый результат: ${resultSign > 0 ? '+1' : '−1'}`,
        });
        value = resultSign;
        break;
      }

      // Quadratic reciprocity between odd coprime a and n
      const flip = ((a - 1) / 2) * ((n - 1) / 2);
      const qrSign: 1 | -1 = flip % 2 === 1 ? -1 : 1;
      if (qrSign === -1) resultSign = (resultSign * -1) as 1 | -1;
      const prevA = a;
      const prevN = n;
      a = prevN;
      n = prevA;
      steps.push({
        numerator: a,
        denominator: n,
        sign: qrSign,
        rule:
          qrSign === -1
            ? `Закон взаимности: оба числа ${prevA}, ${prevN} ≡ 3 (mod 4) ⇒ переворачиваем со знаком −`
            : `Закон взаимности: хотя бы одно из ${prevA}, ${prevN} ≡ 1 (mod 4) ⇒ переворачиваем со знаком +`,
      });
    }
  }

  return {
    a: aInput,
    n: n0,
    value,
    steps,
    primeBreakdown,
    congruenceSolvable: n0 <= 2500 ? congruenceSolutions.length > 0 : primeBreakdown.every((b) => b.legendre !== -1),
    congruenceSolutions,
  };
}

export function solveQuadraticModPrime(aInput: number, pInput: number): QuadraticModPrimeResult {
  const p = Math.trunc(pInput);
  if (!isPrime(p)) throw new Error('Модуль p должен быть простым числом');
  const a = mod(Math.trunc(aInput), p);

  if (p === 2) {
    return {
      a,
      p,
      solvable: true,
      method: 'p2',
      solutions: [a],
      legendre: a === 0 ? 0 : 1,
      formulaTrace: [`При p = 2: x² ≡ x ≡ ${a} (mod 2) ⇒ единственное решение x ≡ ${a}.`],
    };
  }

  if (a === 0) {
    return {
      a,
      p,
      solvable: true,
      method: 'divisible',
      solutions: [0],
      legendre: 0,
      formulaTrace: [`Так как ${aInput} ≡ 0 (mod ${p}), единственное решение x ≡ 0 (mod ${p}).`],
    };
  }

  const leg = legendreSymbol(a, p);
  if (leg === -1) {
    return {
      a,
      p,
      solvable: false,
      method: 'non_residue',
      solutions: [],
      legendre: -1,
      formulaTrace: [
        `Критерий Эйлера: ${a}^((${p}−1)/2) = ${a}^${(p - 1) / 2} ≡ -1 (mod ${p}).`,
        `${a} — квадратичный невычет по mod ${p}, сравнение решений не имеет.`,
      ],
    };
  }

  if (p % 4 === 3) {
    const exp = (p + 1) / 4;
    const r = modPow(a, exp, p);
    const r2 = mod(-r, p);
    const sols = [r, r2].sort((x, y) => x - y);
    return {
      a,
      p,
      solvable: true,
      method: 'formula_4k3',
      solutions: sols,
      legendre: 1,
      formulaTrace: [
        `Так как p = ${p} ≡ 3 (mod 4), применима прямая формула x ≡ ±a^((p+1)/4) (mod p).`,
        `(p + 1) / 4 = ${exp}.`,
        `x₁ = ${a}^${exp} mod ${p} = ${r}, x₂ = ${p} − ${r} = ${r2}.`,
      ],
    };
  }

  // p ≡ 1 (mod 4): Tonelli-Shanks
  let Q = p - 1;
  let S = 0;
  while (Q % 2 === 0) {
    Q /= 2;
    S++;
  }
  let z = 2;
  while (legendreSymbol(z, p) !== -1) {
    z++;
  }

  let M = S;
  let c = modPow(z, Q, p);
  let t = modPow(a, Q, p);
  let R = modPow(a, (Q + 1) / 2, p);

  const steps: TonelliStep[] = [
    {
      step: 0,
      M,
      c,
      t,
      R,
      note: `Инициализация: p−1 = ${Q}·2^${S}, невычет z = ${z}.`,
    },
  ];

  let iter = 1;
  while (t !== 1) {
    let i = 1;
    let temp = modPow(t, 2, p);
    while (temp !== 1 && i < M) {
      temp = modPow(temp, 2, p);
      i++;
    }
    const b = modPow(c, Math.pow(2, M - i - 1), p);
    M = i;
    c = modPow(b, 2, p);
    t = mod(t * c, p);
    R = mod(R * b, p);
    steps.push({
      step: iter++,
      M,
      c,
      t,
      R,
      note: `Наименьшее i с t^(2^i) ≡ 1: i = ${i}, b = c^(2^(M−i−1)) = ${b}.`,
    });
  }

  const sols = [R, mod(-R, p)].sort((x, y) => x - y);
  return {
    a,
    p,
    solvable: true,
    method: 'tonelli_shanks',
    solutions: sols,
    legendre: 1,
    formulaTrace: [
      `Так как p = ${p} ≡ 1 (mod 4), прямой формулы нет — применяем алгоритм Тонелли–Шенкса.`,
      `Разложение p − 1 = ${Q} · 2^${S}; выбран квадратичный невычет z = ${z}.`,
      `Найдены корни: {${sols.join(', ')}} (mod ${p}).`,
    ],
    tonelliTrace: { Q, S, z, steps },
  };
}

export function hasPrimitiveRoot(mInput: number): { exists: boolean; reason: string } {
  const m = Math.trunc(mInput);
  if (m === 2 || m === 4) {
    return { exists: true, reason: `m = ${m} входит в список {2, 4, p^α, 2p^α}.` };
  }
  if (m < 2) {
    return { exists: false, reason: 'Для m < 2 первообразные корни не рассматриваются.' };
  }
  const factors = factorize(m);
  if (factors.length === 1 && factors[0].p > 2) {
    return {
      exists: true,
      reason: `m = ${factors[0].p}^${factors[0].exp} — степень нечётного простого числа, группа Z_${m}* циклическая.`,
    };
  }
  if (
    factors.length === 2 &&
    factors[0].p === 2 &&
    factors[0].exp === 1 &&
    factors[1].p > 2
  ) {
    return {
      exists: true,
      reason: `m = 2·${factors[1].p}^${factors[1].exp} — удвоенная степень нечётного простого, группа Z_${m}* циклическая.`,
    };
  }
  return {
    exists: false,
    reason: `m = ${m} не является числом вида 2, 4, p^α или 2p^α, поэтому группа Z_${m}* НЕ циклическая и первообразных корней не существует.`,
  };
}

export function getElementOrder(aInput: number, mInput: number): number | null {
  const m = Math.trunc(mInput);
  const a = mod(Math.trunc(aInput), m);
  if (gcd(a, m) !== 1) return null;
  if (m === 1) return 1;
  const { phi } = eulerPhi(m);
  const divs = getDivisors(phi);
  for (const d of divs) {
    if (modPow(a, d, m) === 1) return d;
  }
  return phi;
}

export function analyzeOrdersAndPrimitiveRoots(mInput: number): OrdersAndPRResult {
  const m = Math.max(2, Math.min(500, Math.trunc(mInput)));
  const factors = factorize(m);
  const { phi } = eulerPhi(m);
  const lambda = carmichaelLambda(m);
  const prInfo = hasPrimitiveRoot(m);

  const elements: { x: number; order: number }[] = [];
  const countByOrder = new Map<number, number>();
  for (let x = 1; x < m; x++) {
    if (gcd(x, m) === 1) {
      const ord = getElementOrder(x, m)!;
      elements.push({ x, order: ord });
      countByOrder.set(ord, (countByOrder.get(ord) ?? 0) + 1);
    }
  }

  const divs = getDivisors(phi);
  const distribution: OrderDistributionRow[] = divs.map((d) => {
    const actualCount = countByOrder.get(d) ?? 0;
    const phiD = eulerPhi(d).phi;
    return {
      d,
      actualCount,
      phiD,
      matchesPhi: actualCount === phiD,
    };
  });

  let smallestPrimitiveRoot: number | null = null;
  let criterionChecks: PrimitiveRootCriterionCheck[] = [];
  let allPrimitiveRoots: number[] = [];

  if (prInfo.exists) {
    const phiFactors = factorize(phi);
    for (const el of elements) {
      if (el.order === phi) {
        smallestPrimitiveRoot = el.x;
        break;
      }
    }
    if (smallestPrimitiveRoot !== null) {
      criterionChecks = phiFactors.map(({ p: q }) => {
        const exp = phi / q;
        const powerMod = modPow(smallestPrimitiveRoot!, exp, m);
        return {
          q,
          exp,
          powerMod,
          passed: powerMod !== 1,
        };
      });
      const rootsSet = new Set<number>();
      for (let k = 1; k <= phi; k++) {
        if (gcd(k, phi) === 1) {
          rootsSet.add(modPow(smallestPrimitiveRoot, k, m));
        }
      }
      allPrimitiveRoots = Array.from(rootsSet).sort((x, y) => x - y);
    }
  }

  return {
    m,
    phi,
    lambda,
    factors,
    hasPrimitiveRoot: prInfo.exists,
    primitiveRootReason: prInfo.reason,
    elements,
    distribution,
    smallestPrimitiveRoot,
    criterionChecks,
    allPrimitiveRoots,
  };
}

export function solvePowerCongruence(nInput: number, aInput: number, mInput: number): PowerCongruenceResult {
  const m = Math.max(2, Math.min(500, Math.trunc(mInput)));
  const n = Math.max(1, Math.trunc(nInput));
  const a = mod(Math.trunc(aInput), m);
  const gcdAM = gcd(a, m);

  const directSolutions: number[] = [];
  for (let x = 0; x < m; x++) {
    if (modPow(x, n, m) === a) {
      directSolutions.push(x);
    }
  }

  const prCheck = hasPrimitiveRoot(m);
  if (!prCheck.exists || gcdAM !== 1) {
    return {
      n,
      a,
      m,
      gcdAM,
      phiM: eulerPhi(m).phi,
      hasPrimitiveRoot: prCheck.exists,
      primitiveRoot: null,
      indA: null,
      d: null,
      eulerCheckPassed: null,
      solvable: directSolutions.length > 0,
      solutions: directSolutions,
      indexEquationText: null,
      discreteLogTable: [],
    };
  }

  const orders = analyzeOrdersAndPrimitiveRoots(m);
  const g = orders.smallestPrimitiveRoot!;
  const phiM = orders.phi;
  const discreteLogTable: { x: number; ind: number }[] = [];
  let cur = 1;
  for (let k = 0; k < phiM; k++) {
    discreteLogTable.push({ x: cur, ind: k });
    cur = mod(cur * g, m);
  }
  discreteLogTable.sort((u, v) => u.x - v.x);

  const indA = discreteLogTable.find((row) => row.x === a)!.ind;
  const d = gcd(n, phiM);
  const eulerCheckPassed = modPow(a, phiM / d, m) === 1;
  const indexEquationText = `${n} · ind_${g}(x) ≡ ${indA} (mod ${phiM})`;

  return {
    n,
    a,
    m,
    gcdAM,
    phiM,
    hasPrimitiveRoot: true,
    primitiveRoot: g,
    indA,
    d,
    eulerCheckPassed,
    solvable: directSolutions.length > 0,
    solutions: directSolutions,
    indexEquationText,
    discreteLogTable,
  };
}

export function evalPolynomialMod(coeffs: number[], x: number, m: number): number {
  let acc = 0;
  let xPow = 1;
  for (let i = 0; i < coeffs.length; i++) {
    acc = mod(acc + mod(coeffs[i], m) * xPow, m);
    xPow = mod(xPow * mod(x, m), m);
  }
  return acc;
}

export function solvePolynomialModM(coeffs: number[], mInput: number): PolynomialModResult {
  const m = Math.max(2, Math.min(1000, Math.trunc(mInput)));
  let degree = 0;
  for (let i = coeffs.length - 1; i >= 0; i--) {
    if (mod(coeffs[i], m) !== 0) {
      degree = i;
      break;
    }
  }

  const roots: number[] = [];
  for (let x = 0; x < m; x++) {
    if (evalPolynomialMod(coeffs, x, m) === 0) {
      roots.push(x);
    }
  }

  const factors = factorize(m);
  const primePowerBreakdown = factors.map(({ p, exp }) => {
    const modPowVal = Math.pow(p, exp);
    const localRoots: number[] = [];
    for (let x = 0; x < modPowVal; x++) {
      if (evalPolynomialMod(coeffs, x, modPowVal) === 0) {
        localRoots.push(x);
      }
    }
    return {
      p,
      exp,
      modPow: modPowVal,
      roots: localRoots,
      count: localRoots.length,
    };
  });

  const nonZeroPoly = coeffs.some((c) => mod(c, m) !== 0);
  return {
    coeffs,
    degree,
    m,
    roots,
    exceedsDegree: nonZeroPoly && roots.length > degree,
    primePowerBreakdown,
  };
}
