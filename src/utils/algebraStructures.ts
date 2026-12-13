import { gcd, modPow } from './numberTheory.ts';

export function modP(a: number, p: number): number {
  const r = a % p;
  return r < 0 ? r + p : r;
}

const SUBSCRIPT_DIGITS = ['₀', '₁', '₂', '₃', '₄', '₅', '₆', '₇', '₈', '₉'];

export function toSubscript(n: number): string {
  return String(n)
    .split('')
    .map((ch) => (ch >= '0' && ch <= '9' ? SUBSCRIPT_DIGITS[Number(ch)] : ch))
    .join('');
}

export function invModP(a: number, p: number): number {
  const x = modP(a, p);
  if (x === 0) throw new Error('Division by zero mod p');
  // Extended Euclidean algorithm
  let t = 0;
  let newT = 1;
  let r = p;
  let newR = x;
  while (newR !== 0) {
    const q = Math.floor(r / newR);
    [t, newT] = [newT, t - q * newT];
    [r, newR] = [newR, r - q * newR];
  }
  if (r > 1) throw new Error(`${a} is not invertible mod ${p}`);
  return modP(t, p);
}

/** Polynomial over F_p represented as [c0, c1, ..., cd] (lowest degree first). */
export function polyTrimP(coeffs: number[], p: number): number[] {
  const out = coeffs.map((c) => modP(c, p));
  while (out.length > 1 && out[out.length - 1] === 0) {
    out.pop();
  }
  return out.length === 0 ? [0] : out;
}

export function polyDegP(a: number[], p: number): number {
  const t = polyTrimP(a, p);
  if (t.length === 1 && t[0] === 0) return -1;
  return t.length - 1;
}

export function polyAddP(a: number[], b: number[], p: number): number[] {
  const len = Math.max(a.length, b.length);
  const res = new Array<number>(len).fill(0);
  for (let i = 0; i < len; i++) {
    res[i] = modP((a[i] ?? 0) + (b[i] ?? 0), p);
  }
  return polyTrimP(res, p);
}

export function polySubP(a: number[], b: number[], p: number): number[] {
  const len = Math.max(a.length, b.length);
  const res = new Array<number>(len).fill(0);
  for (let i = 0; i < len; i++) {
    res[i] = modP((a[i] ?? 0) - (b[i] ?? 0), p);
  }
  return polyTrimP(res, p);
}

export function polyMulP(a: number[], b: number[], p: number): number[] {
  const A = polyTrimP(a, p);
  const B = polyTrimP(b, p);
  if ((A.length === 1 && A[0] === 0) || (B.length === 1 && B[0] === 0)) {
    return [0];
  }
  const res = new Array<number>(A.length + B.length - 1).fill(0);
  for (let i = 0; i < A.length; i++) {
    for (let j = 0; j < B.length; j++) {
      res[i + j] = modP(res[i + j] + A[i] * B[j], p);
    }
  }
  return polyTrimP(res, p);
}

export function polyScaleP(a: number[], c: number, p: number): number[] {
  return polyTrimP(
    a.map((v) => v * c),
    p
  );
}

export function polyMonicP(a: number[], p: number): number[] {
  const t = polyTrimP(a, p);
  if (t.length === 1 && t[0] === 0) return [0];
  const leadInv = invModP(t[t.length - 1], p);
  return polyScaleP(t, leadInv, p);
}

export function polyDivModP(
  a: number[],
  b: number[],
  p: number
): { q: number[]; r: number[] } {
  const B = polyTrimP(b, p);
  if (B.length === 1 && B[0] === 0) {
    throw new Error('Division by zero polynomial');
  }
  let r = polyTrimP(a, p);
  const degB = B.length - 1;
  if (polyDegP(r, p) < degB) {
    return { q: [0], r };
  }
  const invLeadB = invModP(B[degB], p);
  const q = new Array<number>(r.length - degB).fill(0);
  while (polyDegP(r, p) >= degB) {
    const degR = polyDegP(r, p);
    const shift = degR - degB;
    const factor = modP(r[degR] * invLeadB, p);
    q[shift] = modP(q[shift] + factor, p);
    const sub = new Array<number>(shift + B.length).fill(0);
    for (let i = 0; i < B.length; i++) {
      sub[i + shift] = modP(B[i] * factor, p);
    }
    r = polySubP(r, sub, p);
  }
  return { q: polyTrimP(q, p), r: polyTrimP(r, p) };
}

export function polyExtGcdP(
  a: number[],
  b: number[],
  p: number
): { gcd: number[]; u: number[]; v: number[] } {
  let oldR = polyTrimP(a, p);
  let r = polyTrimP(b, p);
  let oldU = [1];
  let u = [0];
  let oldV = [0];
  let v = [1];

  while (!(r.length === 1 && r[0] === 0)) {
    const { q, r: rem } = polyDivModP(oldR, r, p);
    oldR = r;
    r = rem;
    const nextU = polySubP(oldU, polyMulP(q, u, p), p);
    oldU = u;
    u = nextU;
    const nextV = polySubP(oldV, polyMulP(q, v, p), p);
    oldV = v;
    v = nextV;
  }

  if (oldR.length === 1 && oldR[0] === 0) {
    return { gcd: [0], u: [0], v: [0] };
  }
  const leadInv = invModP(oldR[oldR.length - 1], p);
  return {
    gcd: polyScaleP(oldR, leadInv, p),
    u: polyScaleP(oldU, leadInv, p),
    v: polyScaleP(oldV, leadInv, p),
  };
}

export function polyEvalP(poly: number[], x: number, p: number): number {
  let acc = 0;
  for (let i = poly.length - 1; i >= 0; i--) {
    acc = modP(acc * x + poly[i], p);
  }
  return acc;
}

export function polyPowModP(
  base: number[],
  exp: number,
  modulus: number[],
  p: number
): number[] {
  let res: number[] = [1];
  let cur = polyDivModP(base, modulus, p).r;
  let e = exp;
  while (e > 0) {
    if (e & 1) {
      res = polyDivModP(polyMulP(res, cur, p), modulus, p).r;
    }
    e >>= 1;
    if (e > 0) {
      cur = polyDivModP(polyMulP(cur, cur, p), modulus, p).r;
    }
  }
  return res;
}

export function formatPolyMod(coeffs: number[], varName = 'x'): string {
  const trimmed = [...coeffs];
  while (trimmed.length > 1 && trimmed[trimmed.length - 1] === 0) {
    trimmed.pop();
  }
  if (trimmed.length === 0 || (trimmed.length === 1 && trimmed[0] === 0)) return '0';
  const terms: string[] = [];
  for (let i = trimmed.length - 1; i >= 0; i--) {
    const c = trimmed[i];
    if (c === 0) continue;
    if (i === 0) {
      terms.push(`${c}`);
    } else if (i === 1) {
      terms.push(c === 1 ? varName : `${c}${varName}`);
    } else {
      terms.push(c === 1 ? `${varName}^${i}` : `${c}${varName}^${i}`);
    }
  }
  return terms.join(' + ');
}

export function parsePolyInput(raw: string, p: number): number[] {
  // Accepts space/comma separated coefficients lowest-to-highest or polynomial like "x^2 + 2x - 5"
  const trimmed = raw.trim();
  if (!trimmed) return [0];
  if (/^[\s,\-0-9]+$/.test(trimmed)) {
    const parts = trimmed
      .split(/[\s,]+/)
      .filter(Boolean)
      .map((s) => Number(s));
    if (parts.length > 0 && parts.every((n) => Number.isFinite(n))) {
      return polyTrimP(parts, p);
    }
  }
  // Parse polynomial expression in x
  const normalized = trimmed.replace(/\s+/g, '').replace(/-/g, '+-');
  const rawTerms = normalized.split('+').filter(Boolean);
  const coeffsMap = new Map<number, number>();
  let maxDeg = 0;
  for (const term of rawTerms) {
    if (!term.includes('x')) {
      const c = Number(term);
      if (!Number.isFinite(c)) throw new Error(`Не распознан член: ${term}`);
      coeffsMap.set(0, (coeffsMap.get(0) ?? 0) + c);
    } else {
      const [coefPart, powPart] = term.split('x');
      let c = 1;
      if (coefPart === '-') c = -1;
      else if (coefPart !== '' && coefPart !== '+') {
        c = Number(coefPart.replace('*', ''));
        if (!Number.isFinite(c)) throw new Error(`Не распознан коэффициент: ${term}`);
      }
      let deg = 1;
      if (powPart && powPart.startsWith('^')) {
        deg = Number(powPart.slice(1));
        if (!Number.isInteger(deg) || deg < 0 || deg > 8) {
          throw new Error(`Неверная степень: ${term}`);
        }
      }
      maxDeg = Math.max(maxDeg, deg);
      coeffsMap.set(deg, (coeffsMap.get(deg) ?? 0) + c);
    }
  }
  const coeffs = new Array<number>(maxDeg + 1).fill(0);
  for (const [d, val] of coeffsMap.entries()) {
    coeffs[d] = modP(val, p);
  }
  return polyTrimP(coeffs, p);
}

function isSmallPrime(n: number): boolean {
  if (n < 2) return false;
  for (let d = 2; d * d <= n; d++) {
    if (n % d === 0) return false;
  }
  return true;
}

/** Checks irreducibility of polynomial f in F_p[x] (for deg <= 5 via Rabin's test / factor check). */
export function factorSmallPolyOverFp(
  poly: number[],
  p: number
): { irreducible: boolean; roots: number[]; factors: number[][] } {
  const f = polyMonicP(poly, p);
  const deg = polyDegP(f, p);
  const roots: number[] = [];
  for (let x = 0; x < p; x++) {
    if (polyEvalP(f, x, p) === 0) roots.push(x);
  }
  if (deg <= 1) {
    return { irreducible: deg === 1, roots, factors: deg === 1 ? [f] : [] };
  }

  // Factor by extracting linear factors first, then degree-2 factors if needed
  const factors: number[][] = [];
  let rem = [...f];
  for (let x = 0; x < p; x++) {
    while (polyDegP(rem, p) >= 1 && polyEvalP(rem, x, p) === 0) {
      const lin = [modP(-x, p), 1];
      factors.push(lin);
      rem = polyDivModP(rem, lin, p).q;
    }
  }

  // Try dividing remaining by irreducible quadratics if deg >= 4
  if (polyDegP(rem, p) >= 4) {
    outer: for (let a = 0; a < p; a++) {
      for (let b = 0; b < p; b++) {
        const quad = [b, a, 1];
        if (polyDivModP(rem, quad, p).r.every((c) => c === 0)) {
          factors.push(quad);
          rem = polyDivModP(rem, quad, p).q;
          if (polyDegP(rem, p) < 2) break outer;
        }
      }
    }
  }

  if (polyDegP(rem, p) >= 1) {
    factors.push(polyMonicP(rem, p));
  }

  const irreducible = factors.length === 1 && polyDegP(factors[0], p) === deg;
  return { irreducible, roots, factors };
}

export interface QuotientRingAnalysis {
  valid: boolean;
  error?: string;
  p: number;
  modulus: number[];
  degree: number;
  elementCount: number;
  isField: boolean;
  isIntegralDomain: boolean;
  irreducible: boolean;
  rootsInFp: number[];
  factors: number[][];
  zeroDivisorsExample: [number[], number[]] | null;
  nontrivialIdempotents: number[][];
  structureLabel: string;
}

export function analyzeQuotientRingFp(p: number, modulusInput: number[]): QuotientRingAnalysis {
  if (!Number.isInteger(p) || p < 2 || p > 47 || !isSmallPrime(p)) {
    return {
      valid: false,
      error: 'Основание p должно быть простым числом (2..47).',
      p,
      modulus: [0],
      degree: 0,
      elementCount: 0,
      isField: false,
      isIntegralDomain: false,
      irreducible: false,
      rootsInFp: [],
      factors: [],
      zeroDivisorsExample: null,
      nontrivialIdempotents: [],
      structureLabel: '',
    };
  }
  const f = polyMonicP(modulusInput, p);
  const deg = polyDegP(f, p);
  if (deg < 1 || deg > 5) {
    return {
      valid: false,
      error: 'Степень модульного многочлена f(x) должна быть от 1 до 5.',
      p,
      modulus: f,
      degree: Math.max(0, deg),
      elementCount: 0,
      isField: false,
      isIntegralDomain: false,
      irreducible: false,
      rootsInFp: [],
      factors: [],
      zeroDivisorsExample: null,
      nontrivialIdempotents: [],
      structureLabel: '',
    };
  }

  const { irreducible, roots, factors } = factorSmallPolyOverFp(f, p);
  const elementCount = Math.pow(p, deg);

  // Zero divisors example if reducible
  let zeroDivisorsExample: [number[], number[]] | null = null;
  if (!irreducible && factors.length >= 2) {
    const first = factors[0];
    const rest = polyDivModP(f, first, p).q;
    zeroDivisorsExample = [first, rest];
  }

  // Find non-trivial idempotents when f factors into coprime components
  const nontrivialIdempotents: number[][] = [];
  if (factors.length >= 2) {
    // Group identical prime factors together to get pairwise coprime components f = prod Q_i
    const grouped = new Map<string, number[]>();
    for (const fac of factors) {
      const key = fac.join(',');
      const prev = grouped.get(key);
      grouped.set(key, prev ? polyMulP(prev, fac, p) : fac);
    }
    const components = Array.from(grouped.values());
    if (components.length >= 2) {
      for (let i = 0; i < components.length; i++) {
        const qi = components[i];
        const rest = polyDivModP(f, qi, p).q;
        const { u } = polyExtGcdP(rest, qi, p);
        // e = u * rest mod f -> e ≡ 1 (mod qi), e ≡ 0 (mod rest)
        const e = polyDivModP(polyMulP(u, rest, p), f, p).r;
        if (!(e.length === 1 && (e[0] === 0 || e[0] === 1))) {
          nontrivialIdempotents.push(e);
        }
      }
    }
  }

  let structureLabel = '';
  if (irreducible) {
    structureLabel = `Поле 𝔽${toSubscript(elementCount)} (нет делителей нуля, каждый ненулевой элемент обратим)`;
  } else {
    const distinctFactors = new Set(factors.map((fac) => fac.join(',')));
    if (distinctFactors.size === factors.length) {
      const parts = factors.map((fac) => {
        const d = polyDegP(fac, p);
        return d === 1 ? `ℤ${toSubscript(p)}` : `𝔽${toSubscript(Math.pow(p, d))}`;
      });
      structureLabel = `Не поле (есть делители нуля) ≅ ${parts.join(' × ')}`;
    } else {
      structureLabel = `Не поле (есть делители нуля и нильпотенты — кратные множители в f(x))`;
    }
  }

  return {
    valid: true,
    p,
    modulus: f,
    degree: deg,
    elementCount,
    isField: irreducible,
    isIntegralDomain: irreducible,
    irreducible,
    rootsInFp: roots,
    factors,
    zeroDivisorsExample,
    nontrivialIdempotents,
    structureLabel,
  };
}

export function primeDivisors(n: number): number[] {
  const res: number[] = [];
  let x = n;
  for (let d = 2; d * d <= x; d++) {
    if (x % d === 0) {
      res.push(d);
      while (x % d === 0) x /= d;
    }
  }
  if (x > 1) res.push(x);
  return res;
}

export interface FiniteFieldElementCheck {
  valid: boolean;
  error?: string;
  p: number;
  modulus: number[];
  q: number;
  groupOrder: number;
  primeFactorsOfOrder: number[];
  candidate: number[];
  isPrimitiveRoot: boolean;
  multiplicativeOrder: number;
  checks: { primeDivisor: number; exponent: number; result: number[]; isOne: boolean }[];
  smallFieldTable?: {
    elements: number[][];
    addTable: number[][];
    mulTable: number[][];
  };
}

export function analyzeFiniteFieldElement(
  p: number,
  modulusInput: number[],
  candidateInput: number[]
): FiniteFieldElementCheck {
  const qr = analyzeQuotientRingFp(p, modulusInput);
  if (!qr.valid) {
    return {
      valid: false,
      error: qr.error,
      p,
      modulus: [0],
      q: 0,
      groupOrder: 0,
      primeFactorsOfOrder: [],
      candidate: [0],
      isPrimitiveRoot: false,
      multiplicativeOrder: 0,
      checks: [],
    };
  }
  if (!qr.isField) {
    return {
      valid: false,
      error: `Многочлен ${formatPolyMod(qr.modulus)} приводим над ℤ${toSubscript(p)}, поэтому факторкольцо НЕ является полем.`,
      p,
      modulus: qr.modulus,
      q: qr.elementCount,
      groupOrder: qr.elementCount - 1,
      primeFactorsOfOrder: [],
      candidate: [0],
      isPrimitiveRoot: false,
      multiplicativeOrder: 0,
      checks: [],
    };
  }

  const cand = polyDivModP(candidateInput, qr.modulus, p).r;
  if (cand.length === 1 && cand[0] === 0) {
    return {
      valid: false,
      error: 'Нулевой элемент не входит в мультипликативную группу GF(q)*.',
      p,
      modulus: qr.modulus,
      q: qr.elementCount,
      groupOrder: qr.elementCount - 1,
      primeFactorsOfOrder: [],
      candidate: cand,
      isPrimitiveRoot: false,
      multiplicativeOrder: 0,
      checks: [],
    };
  }

  const q = qr.elementCount;
  const order = q - 1;
  const primes = primeDivisors(order);
  const checks = primes.map((qi) => {
    const exp = order / qi;
    const result = polyPowModP(cand, exp, qr.modulus, p);
    return {
      primeDivisor: qi,
      exponent: exp,
      result,
      isOne: result.length === 1 && result[0] === 1,
    };
  });

  const isPrimitiveRoot = checks.every((c) => !c.isOne);

  // Exact multiplicative order via divisors of order
  let multOrder = order;
  for (const qi of primes) {
    while (multOrder % qi === 0) {
      const next = multOrder / qi;
      const pow = polyPowModP(cand, next, qr.modulus, p);
      if (pow.length === 1 && pow[0] === 1) {
        multOrder = next;
      } else {
        break;
      }
    }
  }

  let smallFieldTable: FiniteFieldElementCheck['smallFieldTable'];
  if (q <= 9) {
    const elements: number[][] = [];
    for (let idx = 0; idx < q; idx++) {
      let val = idx;
      const coeffs = new Array<number>(qr.degree).fill(0);
      for (let d = 0; d < qr.degree; d++) {
        coeffs[d] = val % p;
        val = Math.floor(val / p);
      }
      elements.push(polyTrimP(coeffs, p));
    }
    const indexByKey = new Map<string, number>();
    elements.forEach((el, i) => indexByKey.set(el.join(','), i));
    const addTable = elements.map((a) =>
      elements.map((b) => indexByKey.get(polyAddP(a, b, p).join(',')) ?? 0)
    );
    const mulTable = elements.map((a) =>
      elements.map(
        (b) => indexByKey.get(polyDivModP(polyMulP(a, b, p), qr.modulus, p).r.join(',')) ?? 0
      )
    );
    smallFieldTable = { elements, addTable, mulTable };
  }

  return {
    valid: true,
    p,
    modulus: qr.modulus,
    q,
    groupOrder: order,
    primeFactorsOfOrder: primes,
    candidate: cand,
    isPrimitiveRoot,
    multiplicativeOrder: multOrder,
    checks,
    smallFieldTable,
  };
}

export interface GaussianDivResult {
  valid: boolean;
  error?: string;
  a: { re: number; im: number };
  b: { re: number; im: number };
  normA: number;
  normB: number;
  exactQuotientRe: number;
  exactQuotientIm: number;
  divisible: boolean;
  candidates: {
    q: { re: number; im: number };
    r: { re: number; im: number };
    normR: number;
  }[];
}

export function gaussianDivide(
  aRe: number,
  aIm: number,
  bRe: number,
  bIm: number
): GaussianDivResult {
  const normB = bRe * bRe + bIm * bIm;
  const normA = aRe * aRe + aIm * aIm;
  if (normB === 0) {
    return {
      valid: false,
      error: 'Делитель b = 0 + 0i не может быть нулём.',
      a: { re: aRe, im: aIm },
      b: { re: bRe, im: bIm },
      normA,
      normB,
      exactQuotientRe: 0,
      exactQuotientIm: 0,
      divisible: false,
      candidates: [],
    };
  }
  const numRe = aRe * bRe + aIm * bIm;
  const numIm = aIm * bRe - aRe * bIm;
  const exactQuotientRe = numRe / normB;
  const exactQuotientIm = numIm / normB;
  const divisible = numRe % normB === 0 && numIm % normB === 0;

  const baseRe = Math.floor(exactQuotientRe);
  const baseIm = Math.floor(exactQuotientIm);
  const candidates: GaussianDivResult['candidates'] = [];
  for (let dRe = 0; dRe <= 1; dRe++) {
    for (let dIm = 0; dIm <= 1; dIm++) {
      const qRe = baseRe + dRe;
      const qIm = baseIm + dIm;
      const prodRe = bRe * qRe - bIm * qIm;
      const prodIm = bRe * qIm + bIm * qRe;
      const rRe = aRe - prodRe;
      const rIm = aIm - prodIm;
      const normR = rRe * rRe + rIm * rIm;
      if (normR < normB) {
        candidates.push({
          q: { re: qRe, im: qIm },
          r: { re: rRe, im: rIm },
          normR,
        });
      }
    }
  }
  candidates.sort((c1, c2) => c1.normR - c2.normR);

  return {
    valid: true,
    a: { re: aRe, im: aIm },
    b: { re: bRe, im: bIm },
    normA,
    normB,
    exactQuotientRe,
    exactQuotientIm,
    divisible,
    candidates,
  };
}

export interface GroupCosetAnalysis {
  groupName: string;
  groupOrder: number;
  subgroupName: string;
  subgroupElements: string[];
  isNormal: boolean;
  index: number;
  leftCosets: { rep: string; elements: string[] }[];
  rightCosets: { rep: string; elements: string[] }[];
}

type Perm3 = [number, number, number];
const S3_PERMS: { name: string; p: Perm3 }[] = [
  { name: 'e', p: [0, 1, 2] },
  { name: '(12)', p: [1, 0, 2] },
  { name: '(13)', p: [2, 1, 0] },
  { name: '(23)', p: [0, 2, 1] },
  { name: '(123)', p: [1, 2, 0] },
  { name: '(132)', p: [2, 0, 1] },
];

function mulPerm3(a: Perm3, b: Perm3): Perm3 {
  return [a[b[0]], a[b[1]], a[b[2]]];
}

function perm3Name(p: Perm3): string {
  return S3_PERMS.find((x) => x.p[0] === p[0] && x.p[1] === p[1] && x.p[2] === p[2])?.name ?? '?';
}

export function analyzeCosets(
  mode: 'z_n' | 'z_n_star' | 's3_nonnormal' | 's3_normal',
  n = 12,
  gen = 4
): GroupCosetAnalysis {
  if (mode === 's3_nonnormal' || mode === 's3_normal') {
    const H =
      mode === 's3_nonnormal'
        ? S3_PERMS.filter((x) => x.name === 'e' || x.name === '(12)')
        : S3_PERMS.filter((x) => x.name === 'e' || x.name === '(123)' || x.name === '(132)');

    const seenLeft = new Set<string>();
    const leftCosets: { rep: string; elements: string[] }[] = [];
    for (const g of S3_PERMS) {
      const els = H.map((h) => perm3Name(mulPerm3(g.p, h.p)));
      const sig = [...els].sort().join(',');
      if (!seenLeft.has(sig)) {
        seenLeft.add(sig);
        leftCosets.push({ rep: g.name, elements: els });
      }
    }

    const seenRight = new Set<string>();
    const rightCosets: { rep: string; elements: string[] }[] = [];
    for (const g of S3_PERMS) {
      const els = H.map((h) => perm3Name(mulPerm3(h.p, g.p)));
      const sig = [...els].sort().join(',');
      if (!seenRight.has(sig)) {
        seenRight.add(sig);
        rightCosets.push({ rep: g.name, elements: els });
      }
    }

    // Check normality: gH == Hg for every g
    const isNormal = S3_PERMS.every((g) => {
      const l = H.map((h) => perm3Name(mulPerm3(g.p, h.p))).sort().join(',');
      const r = H.map((h) => perm3Name(mulPerm3(h.p, g.p))).sort().join(',');
      return l === r;
    });

    return {
      groupName: 'S₃ (группа перестановок из 3 элементов)',
      groupOrder: 6,
      subgroupName: mode === 's3_nonnormal' ? 'H = {e, (12)}' : 'A₃ = {e, (123), (132)}',
      subgroupElements: H.map((x) => x.name),
      isNormal,
      index: 6 / H.length,
      leftCosets,
      rightCosets,
    };
  }

  if (mode === 'z_n_star') {
    const safeN = Math.max(3, Math.min(25, Math.trunc(n)));
    const groupEls: number[] = [];
    for (let i = 1; i < safeN; i++) {
      if (gcd(i, safeN) === 1) groupEls.push(i);
    }
    const gStart = gcd(Math.abs(gen), safeN) === 1 && gen % safeN !== 0 ? modP(gen, safeN) : groupEls[1] ?? 1;
    const hSet = new Set<number>();
    let cur = 1;
    while (!hSet.has(cur)) {
      hSet.add(cur);
      cur = (cur * gStart) % safeN;
    }
    const H = Array.from(hSet).sort((a, b) => a - b);
    const seen = new Set<string>();
    const cosets: { rep: string; elements: string[] }[] = [];
    for (const a of groupEls) {
      const els = H.map((h) => String((a * h) % safeN));
      const sig = H.map((h) => (a * h) % safeN).sort((x, y) => x - y).join(',');
      if (!seen.has(sig)) {
        seen.add(sig);
        cosets.push({ rep: String(a), elements: els });
      }
    }
    return {
      groupName: `(ℤ${toSubscript(safeN)}*, ·)`,
      groupOrder: groupEls.length,
      subgroupName: `⟨${gStart}⟩`,
      subgroupElements: H.map(String),
      isNormal: true,
      index: cosets.length,
      leftCosets: cosets,
      rightCosets: cosets,
    };
  }

  // z_n additive
  const safeN = Math.max(2, Math.min(24, Math.trunc(n)));
  const d = gcd(Math.abs(gen), safeN) || safeN;
  const H: number[] = [];
  for (let v = 0; v < safeN; v += d) {
    H.push(v);
  }
  const cosets: { rep: string; elements: string[] }[] = [];
  for (let r = 0; r < d; r++) {
    cosets.push({
      rep: String(r),
      elements: H.map((h) => String((r + h) % safeN)),
    });
  }
  return {
    groupName: `(ℤ${toSubscript(safeN)}, +)`,
    groupOrder: safeN,
    subgroupName: `⟨${gen % safeN}⟩ = ${d}ℤ${toSubscript(safeN)}`,
    subgroupElements: H.map(String),
    isNormal: true,
    index: d,
    leftCosets: cosets,
    rightCosets: cosets,
  };
}

export function formatGaussian(re: number, im: number): string {
  if (im === 0) return `${re}`;
  if (re === 0) {
    if (im === 1) return 'i';
    if (im === -1) return '−i';
    return `${im}i`;
  }
  const absIm = Math.abs(im);
  const imStr = absIm === 1 ? 'i' : `${absIm}i`;
  return im > 0 ? `${re} + ${imStr}` : `${re} − ${imStr}`;
}

export function checkModPowSimple(base: number, exp: number, mod: number): number {
  return modPow(base, exp, mod);
}
