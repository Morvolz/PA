import { extendedGcd, gcd, isPrime, mod } from './numberTheory.ts';

export function modPowBig(base: number, exp: number, modulus: number): number {
  if (modulus <= 1) return 0;
  let result = 1n;
  let b = BigInt(((base % modulus) + modulus) % modulus);
  let e = BigInt(exp);
  const m = BigInt(modulus);
  while (e > 0n) {
    if (e & 1n) {
      result = (result * b) % m;
    }
    b = (b * b) % m;
    e >>= 1n;
  }
  return Number(result);
}

export interface RsaAnalysisResult {
  valid: boolean;
  error?: string;
  p: number;
  q: number;
  N: number;
  phi: number;
  lambda: number;
  e: number;
  d: number;
  x: number;
  gcdXN: number;
  nonCoprimeFactor: number | null;
  y: number;
  decrypted: number;
  decryptionMatches: boolean;
  repeatedSteps: { step: number; value: number }[];
  repeatedCycleFound: boolean;
  repeatedCycleM: number | null;
  repeatedRecoveredX: number | null;
  repeatedTruncated: boolean;
}

function lcm(a: number, b: number): number {
  return (a / gcd(a, b)) * b;
}

export function rsaAnalyze(
  p: number,
  q: number,
  eInput: number,
  xInput: number,
  maxRepeatSteps = 2000
): RsaAnalysisResult {
  const baseFail = (error: string): RsaAnalysisResult => ({
    valid: false,
    error,
    p,
    q,
    N: p * q,
    phi: 0,
    lambda: 0,
    e: eInput,
    d: 0,
    x: xInput,
    gcdXN: 1,
    nonCoprimeFactor: null,
    y: 0,
    decrypted: 0,
    decryptionMatches: false,
    repeatedSteps: [],
    repeatedCycleFound: false,
    repeatedCycleM: null,
    repeatedRecoveredX: null,
    repeatedTruncated: false,
  });

  if (!Number.isInteger(p) || !Number.isInteger(q) || p < 3 || q < 3) {
    return baseFail('Простые p и q должны быть целыми числами ≥ 3.');
  }
  if (!isPrime(p) || !isPrime(q)) {
    return baseFail('Оба числа p и q должны быть простыми.');
  }
  if (p === q) {
    return baseFail('В RSA простые числа p и q обязаны быть различными (p ≠ q).');
  }

  const N = p * q;
  const phi = (p - 1) * (q - 1);
  const lambda = lcm(p - 1, q - 1);

  if (!Number.isInteger(eInput) || eInput <= 1 || eInput >= phi) {
    return baseFail(`Экспонента e должна удовлетворять 1 < e < φ(N) = ${phi}.`);
  }
  if (gcd(eInput, phi) !== 1) {
    return baseFail(
      `Открытая экспонента e = ${eInput} должна быть взаимно проста с φ(N) = ${phi} (сейчас НОД = ${gcd(eInput, phi)}).`
    );
  }

  const ext = extendedGcd(eInput, phi);
  const d = mod(ext.x, phi);
  const x = mod(xInput, N);
  const gcdXN = gcd(x, N);
  const nonCoprimeFactor = gcdXN > 1 && gcdXN < N ? gcdXN : null;

  const y = modPowBig(x, eInput, N);
  const decrypted = modPowBig(y, d, N);
  const decryptionMatches = decrypted === x;

  // Repeated encryption attack: y_1 = y, y_i = y_{i-1}^e mod N
  const repeatedSteps: { step: number; value: number }[] = [{ step: 1, value: y }];
  let repeatedCycleFound = false;
  let repeatedCycleM: number | null = null;
  let repeatedRecoveredX: number | null = null;
  let repeatedTruncated = false;

  if (y === x) {
    // Fixed point y_1 = x^e ≡ x (mod N), then y_2 = y_1 = y, so m = 2 and y_1 = x
    repeatedSteps.push({ step: 2, value: y });
    repeatedCycleFound = true;
    repeatedCycleM = 2;
    repeatedRecoveredX = y;
  } else {
    let curr = y;
    for (let step = 2; step <= maxRepeatSteps; step++) {
      const next = modPowBig(curr, eInput, N);
      repeatedSteps.push({ step, value: next });
      if (next === y) {
        repeatedCycleFound = true;
        repeatedCycleM = step;
        repeatedRecoveredX = curr;
        break;
      }
      curr = next;
    }
    if (!repeatedCycleFound) {
      repeatedTruncated = true;
    }
  }

  return {
    valid: true,
    p,
    q,
    N,
    phi,
    lambda,
    e: eInput,
    d,
    x,
    gcdXN,
    nonCoprimeFactor,
    y,
    decrypted,
    decryptionMatches,
    repeatedSteps,
    repeatedCycleFound,
    repeatedCycleM,
    repeatedRecoveredX,
    repeatedTruncated,
  };
}

export interface RsaSignatureComparison {
  NA: number;
  NB: number;
  eA: number;
  dA: number;
  eB: number;
  dB: number;
  x: number;
  // Order 1: encrypt first (f_B), sign outer (f_A^-1) — breaks if N_A < N_B and f_B(x) >= N_A
  fBx: number;
  outerSignValue: number;
  outerSignVerified: number;
  outerSignValid: boolean;
  // Order 2: sign first (f_A^-1), encrypt outer (f_B) — safe when N_A <= N_B
  fAinvX: number;
  outerEncValue: number;
  decryptedInner: number;
  recoveredFromSafeOrder: number;
  safeOrderValid: boolean;
}

export function rsaSignatureAnalyze(
  pA: number,
  qA: number,
  eA: number,
  pB: number,
  qB: number,
  eB: number,
  xInput: number
): { valid: boolean; error?: string; data?: RsaSignatureComparison } {
  const NA = pA * qA;
  const NB = pB * qB;
  const phiA = (pA - 1) * (qA - 1);
  const phiB = (pB - 1) * (qB - 1);
  if (!isPrime(pA) || !isPrime(qA) || pA === qA || !isPrime(pB) || !isPrime(qB) || pB === qB) {
    return { valid: false, error: 'Все четыре числа pA, qA, pB, qB должны быть простыми (pA ≠ qA, pB ≠ qB).' };
  }
  if (gcd(eA, phiA) !== 1 || gcd(eB, phiB) !== 1) {
    return { valid: false, error: 'Экспоненты eA и eB должны быть взаимно просты с φ(NA) и φ(NB).' };
  }
  const dA = mod(extendedGcd(eA, phiA).x, phiA);
  const dB = mod(extendedGcd(eB, phiB).x, phiB);
  const minN = Math.min(NA, NB);
  const x = mod(xInput, minN);

  const fBx = modPowBig(x, eB, NB);
  const outerSignValue = modPowBig(fBx, dA, NA);
  const outerSignVerified = modPowBig(outerSignValue, eA, NA);
  const outerSignRecovered = modPowBig(outerSignVerified, dB, NB);

  const fAinvX = modPowBig(x, dA, NA);
  const outerEncValue = modPowBig(fAinvX, eB, NB);
  const decryptedInner = modPowBig(outerEncValue, dB, NB);
  const recoveredFromSafeOrder = modPowBig(decryptedInner, eA, NA);

  return {
    valid: true,
    data: {
      NA,
      NB,
      eA,
      dA,
      eB,
      dB,
      x,
      fBx,
      outerSignValue,
      outerSignVerified,
      outerSignValid: outerSignVerified === fBx && outerSignRecovered === x,
      fAinvX,
      outerEncValue,
      decryptedInner,
      recoveredFromSafeOrder,
      safeOrderValid: recoveredFromSafeOrder === x,
    },
  };
}

export interface DiffieHellmanResult {
  valid: boolean;
  error?: string;
  p: number;
  g: number;
  a: number;
  b: number;
  A: number;
  B: number;
  sharedByA: number;
  sharedByB: number;
  mitm: {
    aPrime: number;
    bPrime: number;
    fakeAtoB: number;
    fakeBtoA: number;
    keyWithA: number;
    keyWithB: number;
  };
}

export function diffieHellmanCompute(
  p: number,
  g: number,
  a: number,
  b: number,
  aPrime = 5,
  bPrime = 7
): DiffieHellmanResult {
  if (!Number.isInteger(p) || p < 5 || !isPrime(p)) {
    return {
      valid: false,
      error: 'Модуль p в протоколе Диффи–Хеллмана должен быть простым числом ≥ 5.',
      p,
      g,
      a,
      b,
      A: 0,
      B: 0,
      sharedByA: 0,
      sharedByB: 0,
      mitm: { aPrime, bPrime, fakeAtoB: 0, fakeBtoA: 0, keyWithA: 0, keyWithB: 0 },
    };
  }
  const gNorm = mod(g, p);
  if (gNorm <= 1) {
    return {
      valid: false,
      error: 'Основание g должно лежать в пределах 2 ≤ g < p.',
      p,
      g,
      a,
      b,
      A: 0,
      B: 0,
      sharedByA: 0,
      sharedByB: 0,
      mitm: { aPrime, bPrime, fakeAtoB: 0, fakeBtoA: 0, keyWithA: 0, keyWithB: 0 },
    };
  }

  const A = modPowBig(gNorm, Math.max(1, Math.trunc(a)), p);
  const B = modPowBig(gNorm, Math.max(1, Math.trunc(b)), p);
  const sharedByA = modPowBig(B, Math.max(1, Math.trunc(a)), p);
  const sharedByB = modPowBig(A, Math.max(1, Math.trunc(b)), p);

  const safeAp = Math.max(1, Math.trunc(aPrime));
  const safeBp = Math.max(1, Math.trunc(bPrime));
  const fakeAtoB = modPowBig(gNorm, safeAp, p);
  const fakeBtoA = modPowBig(gNorm, safeBp, p);
  const keyWithA = modPowBig(A, safeBp, p);
  const keyWithB = modPowBig(B, safeAp, p);

  return {
    valid: true,
    p,
    g: gNorm,
    a: Math.max(1, Math.trunc(a)),
    b: Math.max(1, Math.trunc(b)),
    A,
    B,
    sharedByA,
    sharedByB,
    mitm: {
      aPrime: safeAp,
      bPrime: safeBp,
      fakeAtoB,
      fakeBtoA,
      keyWithA,
      keyWithB,
    },
  };
}

export interface BinaryLinearCodeResult {
  n: number;
  k: number;
  r: number;
  G: number[][]; // k x n systematic [E_k | P]
  H: number[][]; // (n-k) x n [P^T | E_r]
  orthogonalityZero: boolean;
  minDistance: number;
  codeRate: number;
  message: number[];
  codeword: number[];
  received: number[];
  syndrome: number[];
  detectedErrorPos: number | null; // 1-based column index matching syndrome if single-error distinct
  correctedWord: number[];
}

export function analyzeBinarySystematicCode(
  parityMatrixP: number[][],
  messageInput: number[],
  errorMaskInput: number[]
): BinaryLinearCodeResult {
  const k = parityMatrixP.length;
  const r = parityMatrixP[0]?.length ?? 0;
  const n = k + r;

  const P = parityMatrixP.map((row) => row.map((v) => ((Math.trunc(v) % 2) + 2) % 2));

  // Build G = [E_k | P]
  const G: number[][] = Array.from({ length: k }, (_, i) => [
    ...Array.from({ length: k }, (__, j) => (i === j ? 1 : 0)),
    ...P[i],
  ]);

  // Build H = [P^T | E_r] of size r x n
  const H: number[][] = Array.from({ length: r }, (_, rowIdx) => [
    ...Array.from({ length: k }, (__, colIdx) => P[colIdx][rowIdx]),
    ...Array.from({ length: r }, (__, colIdx) => (rowIdx === colIdx ? 1 : 0)),
  ]);

  // Check G * H^T = 0 (mod 2)
  let orthogonalityZero = true;
  for (let i = 0; i < k; i++) {
    for (let j = 0; j < r; j++) {
      let sum = 0;
      for (let col = 0; col < n; col++) {
        sum ^= G[i][col] & H[j][col];
      }
      if (sum !== 0) orthogonalityZero = false;
    }
  }

  // Min Hamming weight among all non-zero codewords (fine for small k <= 10)
  let minDistance = n;
  const totalWords = 1 << Math.min(k, 10);
  for (let mask = 1; mask < totalWords; mask++) {
    let weight = 0;
    for (let col = 0; col < n; col++) {
      let bit = 0;
      for (let row = 0; row < k; row++) {
        if ((mask >> row) & 1) bit ^= G[row][col];
      }
      weight += bit;
    }
    if (weight < minDistance) minDistance = weight;
  }

  const message = Array.from({ length: k }, (_, i) => (((messageInput[i] ?? 0) % 2) + 2) % 2);
  const codeword = Array.from({ length: n }, (_, col) => {
    let bit = 0;
    for (let row = 0; row < k; row++) {
      bit ^= message[row] & G[row][col];
    }
    return bit;
  });

  const received = codeword.map((bit, idx) => bit ^ ((((errorMaskInput[idx] ?? 0) % 2) + 2) % 2));

  // Syndrome s = H * received^T (or received * H^T)
  const syndrome = H.map((hRow) => {
    let acc = 0;
    for (let col = 0; col < n; col++) {
      acc ^= hRow[col] & received[col];
    }
    return acc;
  });

  const syndromeNonZero = syndrome.some((b) => b !== 0);
  let detectedErrorPos: number | null = null;
  if (syndromeNonZero) {
    for (let col = 0; col < n; col++) {
      const matches = syndrome.every((sBit, row) => H[row][col] === sBit);
      if (matches) {
        detectedErrorPos = col + 1;
        break;
      }
    }
  }

  const correctedWord = [...received];
  if (detectedErrorPos !== null) {
    correctedWord[detectedErrorPos - 1] ^= 1;
  }

  return {
    n,
    k,
    r,
    G,
    H,
    orthogonalityZero,
    minDistance,
    codeRate: k / n,
    message,
    codeword,
    received,
    syndrome,
    detectedErrorPos,
    correctedWord,
  };
}

export function trimPolyF2(coeffs: number[]): number[] {
  const normalized = coeffs.map((c) => ((Math.trunc(c) % 2) + 2) % 2);
  let end = normalized.length - 1;
  while (end > 0 && normalized[end] === 0) end--;
  return normalized.slice(0, end + 1);
}

export function polyDivModF2(
  dividendInput: number[],
  divisorInput: number[]
): { quotient: number[]; remainder: number[] } {
  const dividend = [...dividendInput.map((c) => ((Math.trunc(c) % 2) + 2) % 2)];
  const divisor = trimPolyF2(divisorInput);
  const degDiv = divisor.length - 1;
  if (degDiv === 0 && divisor[0] === 0) {
    throw new Error('Division by zero polynomial');
  }
  const rem = [...dividend];
  const qLen = Math.max(1, rem.length - degDiv);
  const quotient = new Array(qLen).fill(0);

  for (let i = rem.length - 1; i >= degDiv; i--) {
    if (rem[i] === 1) {
      const shift = i - degDiv;
      quotient[shift] = 1;
      for (let j = 0; j <= degDiv; j++) {
        rem[shift + j] ^= divisor[j];
      }
    }
  }
  return {
    quotient: trimPolyF2(quotient),
    remainder: trimPolyF2(rem),
  };
}

export function polyMulF2(a: number[], b: number[]): number[] {
  const res = new Array(Math.max(1, a.length + b.length - 1)).fill(0);
  for (let i = 0; i < a.length; i++) {
    if (!a[i]) continue;
    for (let j = 0; j < b.length; j++) {
      res[i + j] ^= b[j] ? 1 : 0;
    }
  }
  return trimPolyF2(res);
}

export interface CyclicCodeResult {
  valid: boolean;
  error?: string;
  n: number;
  k: number;
  degG: number;
  gCoeffs: number[]; // ascending powers c0, c1, ..., c_{n-k}
  hCoeffs: number[]; // check polynomial h(x) = (x^n + 1) / g(x), ascending
  G: number[][]; // k x n shifts of g
  H: number[][]; // (n-k) x n shifts of reversed h
  orthogonalityZero: boolean;
  message: number[];
  nonSystematicCodeword: number[]; // m(x)*g(x)
  remainderR: number[]; // x^(n-k)*m(x) mod g(x)
  systematicCodeword: number[]; // [r | m] in ascending x^0..x^(n-1) or textbook [m, r] notation
  checkRemainderOfSystematic: number[];
}

export function formatPolyF2(coeffs: number[]): string {
  const c = trimPolyF2(coeffs);
  const terms: string[] = [];
  for (let i = 0; i < c.length; i++) {
    if (c[i] === 0) continue;
    if (i === 0) terms.push('1');
    else if (i === 1) terms.push('x');
    else terms.push(`x^${i}`);
  }
  return terms.length > 0 ? terms.join(' + ') : '0';
}

export function analyzeCyclicCodeF2(
  n: number,
  gInput: number[],
  messageInput: number[]
): CyclicCodeResult {
  const gCoeffs = trimPolyF2(gInput);
  const degG = gCoeffs.length - 1;

  const fail = (error: string): CyclicCodeResult => ({
    valid: false,
    error,
    n,
    k: 0,
    degG,
    gCoeffs,
    hCoeffs: [],
    G: [],
    H: [],
    orthogonalityZero: false,
    message: [],
    nonSystematicCodeword: [],
    remainderR: [],
    systematicCodeword: [],
    checkRemainderOfSystematic: [],
  });

  if (!Number.isInteger(n) || n < 3 || n > 15) {
    return fail('Длина циклического кода n должна быть от 3 до 15.');
  }
  if (degG < 1 || degG >= n) {
    return fail(`Степень порождающего многочлена g(x) должна быть от 1 до ${n - 1}.`);
  }

  // x^n + 1 in F_2[x]
  const xnPlus1 = new Array(n + 1).fill(0);
  xnPlus1[0] = 1;
  xnPlus1[n] = 1;

  const { quotient: hCoeffs, remainder } = polyDivModF2(xnPlus1, gCoeffs);
  const dividesXnMinus1 = remainder.length === 1 && remainder[0] === 0;
  if (!dividesXnMinus1) {
    return fail(
      `Многочлен g(x) = ${formatPolyF2(gCoeffs)} НЕ делит x^${n} − 1 (остаток ${formatPolyF2(remainder)}) и не может порождать циклический код длины ${n}.`
    );
  }

  const k = n - degG;

  // Build k x n generator matrix G from shifts of g(x)
  const G: number[][] = Array.from({ length: k }, (_, row) => {
    const r = new Array(n).fill(0);
    for (let j = 0; j <= degG; j++) {
      r[row + j] = gCoeffs[j] ?? 0;
    }
    return r;
  });

  // Build (n-k) x n parity-check matrix H using reversed h(x) coefficients:
  // For c(x) in code, h(x)c(x) ≡ 0 (mod x^n - 1); coefficients of x^k..x^(n-1) give H rows
  const hReversed = Array.from({ length: k + 1 }, (_, j) => hCoeffs[k - j] ?? 0);
  const H: number[][] = Array.from({ length: degG }, (_, row) => {
    const r = new Array(n).fill(0);
    for (let j = 0; j <= k; j++) {
      r[row + j] = hReversed[j];
    }
    return r;
  });

  let orthogonalityZero = true;
  for (let i = 0; i < k; i++) {
    for (let j = 0; j < degG; j++) {
      let sum = 0;
      for (let col = 0; col < n; col++) {
        sum ^= G[i][col] & H[j][col];
      }
      if (sum !== 0) orthogonalityZero = false;
    }
  }

  const message = Array.from({ length: k }, (_, i) => (((messageInput[i] ?? 0) % 2) + 2) % 2);
  const rawNonSys = polyMulF2(message, gCoeffs);
  const nonSystematicCodeword = Array.from({ length: n }, (_, i) => rawNonSys[i] ?? 0);

  // Systematic encoding: x^(n-k)*m(x) + r(x) ≡ 0 (mod g(x))
  // In ascending order: lower degG positions = r(x), upper k positions = m(x)
  const shiftedM = [...new Array(degG).fill(0), ...message];
  const { remainder: rPoly } = polyDivModF2(shiftedM, gCoeffs);
  const remainderR = Array.from({ length: degG }, (_, i) => rPoly[i] ?? 0);
  const systematicCodeword = [...remainderR, ...message];
  const { remainder: checkRem } = polyDivModF2(systematicCodeword, gCoeffs);

  return {
    valid: true,
    n,
    k,
    degG,
    gCoeffs,
    hCoeffs,
    G,
    H,
    orthogonalityZero,
    message,
    nonSystematicCodeword,
    remainderR,
    systematicCodeword,
    checkRemainderOfSystematic: checkRem,
  };
}
