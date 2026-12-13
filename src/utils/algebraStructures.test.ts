import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzeQuotientRingFp,
  analyzeFiniteFieldElement,
  gaussianDivide,
  analyzeCosets,
  formatPolyMod,
  polyDivModP,
  polyMulP,
  polySubP,
  parsePolyInput,
} from './algebraStructures.ts';

describe('Quotient rings Z_p[x]/(f(x)) & idempotents (Q39, Q40, Q54, Q55)', () => {
  it('computes Z_19[x]/(x^2+2x-5) with 361 elements, roots [4, 13] and nontrivial idempotents', () => {
    const f = parsePolyInput('x^2 + 2x - 5', 19);
    const qr = analyzeQuotientRingFp(19, f);
    assert.equal(qr.valid, true);
    assert.equal(qr.elementCount, 361);
    assert.equal(qr.isField, false);
    assert.deepEqual(qr.rootsInFp, [4, 13]);
    assert.equal(qr.nontrivialIdempotents.length, 2);

    // Verify e^2 ≡ e (mod f) and e1 + e2 ≡ 1 (mod f)
    for (const e of qr.nontrivialIdempotents) {
      const sq = polyDivModP(polyMulP(e, e, 19), f, 19).r;
      assert.deepEqual(sq, e);
    }
    const [e1, e2] = qr.nontrivialIdempotents;
    const prod = polyDivModP(polyMulP(e1, e2, 19), f, 19).r;
    assert.deepEqual(prod, [0]);
  });

  it('distinguishes isomorphic vs non-isomorphic quotient rings from Q40', () => {
    const z19Quad = analyzeQuotientRingFp(19, parsePolyInput('x^2 + 2x - 5', 19));
    const z19Cube = analyzeQuotientRingFp(19, parsePolyInput('x^3 + 2x^2 - 5x', 19));
    const z11Quad = analyzeQuotientRingFp(11, parsePolyInput('x^2 + 2x - 5', 11));
    assert.equal(z19Quad.elementCount, 361);
    assert.equal(z19Cube.elementCount, 6859);
    assert.equal(z11Quad.elementCount, 121);

    // Z_7[x]/(x^2+2x-1) and Z_7[x]/(x^2-1): both split into two linear factors => isomorphic to Z_7 x Z_7
    const z7Split1 = analyzeQuotientRingFp(7, parsePolyInput('x^2 + 2x - 1', 7));
    const z7Split2 = analyzeQuotientRingFp(7, parsePolyInput('x^2 - 1', 7));
    const z7Field = analyzeQuotientRingFp(7, parsePolyInput('x^2 + 1', 7));

    assert.equal(z7Split1.isField, false);
    assert.deepEqual(z7Split1.rootsInFp, [2, 3]);
    assert.equal(z7Split2.isField, false);
    assert.deepEqual(z7Split2.rootsInFp, [1, 6]);
    assert.equal(z7Field.isField, true);
    assert.equal(z7Field.irreducible, true);
    assert.deepEqual(z7Field.rootsInFp, []);
  });
});

describe('Finite fields F_{p^n} & primitive roots (Q64, Q65)', () => {
  it('builds F_4 = Z_2[x]/(x^2+x+1) tables and detects primitive root x', () => {
    const f4 = analyzeFiniteFieldElement(2, parsePolyInput('x^2 + x + 1', 2), [0, 1]);
    assert.equal(f4.valid, true);
    assert.equal(f4.q, 4);
    assert.equal(f4.groupOrder, 3);
    assert.equal(f4.isPrimitiveRoot, true);
    assert.equal(f4.multiplicativeOrder, 3);
    assert.ok(f4.smallFieldTable);
    assert.equal(f4.smallFieldTable.elements.length, 4);
  });

  it('matches textbook p. 70 F_27 example: x+1 is primitive mod x^3+2x+1 (ord=26) but not mod x^3+2x^2+1 (ord=13)', () => {
    const prim = analyzeFiniteFieldElement(3, parsePolyInput('x^3 + 2x + 1', 3), [1, 1]);
    assert.equal(prim.valid, true);
    assert.equal(prim.q, 27);
    assert.equal(prim.isPrimitiveRoot, true);
    assert.equal(prim.multiplicativeOrder, 26);

    const nonPrim = analyzeFiniteFieldElement(3, parsePolyInput('x^3 + 2x^2 + 1', 3), [1, 1]);
    assert.equal(nonPrim.valid, true);
    assert.equal(nonPrim.q, 27);
    assert.equal(nonPrim.isPrimitiveRoot, false);
    assert.equal(nonPrim.multiplicativeOrder, 13);
  });
});

describe('Gaussian integers Z[i] divisibility & non-unique remainder (Q46, Q52)', () => {
  it('verifies 12 + i is divisible by 1 - 2i with exact quotient 2 + 5i', () => {
    const res = gaussianDivide(12, 1, 1, -2);
    assert.equal(res.valid, true);
    assert.equal(res.divisible, true);
    assert.equal(res.exactQuotientRe, 2);
    assert.equal(res.exactQuotientIm, 5);
    assert.equal(res.candidates[0].normR, 0);
  });

  it('shows non-unique Euclidean division for (2 + i) / (1 + i) per textbook p. 58', () => {
    const res = gaussianDivide(2, 1, 1, 1);
    assert.equal(res.valid, true);
    assert.equal(res.divisible, false);
    assert.ok(res.candidates.length >= 2);
    for (const c of res.candidates) {
      assert.ok(c.normR < res.normB);
    }
  });
});

describe('Subgroups and cosets normality check (Q35, Q36)', () => {
  it('shows H={e,(12)} is NOT normal in S_3 while A_3 IS normal', () => {
    const nonNormal = analyzeCosets('s3_nonnormal');
    assert.equal(nonNormal.isNormal, false);
    assert.equal(nonNormal.index, 3);

    const normal = analyzeCosets('s3_normal');
    assert.equal(normal.isNormal, true);
    assert.equal(normal.index, 2);
  });

  it('builds 4 cosets for <4> in Z_12', () => {
    const res = analyzeCosets('z_n', 12, 4);
    assert.equal(res.groupOrder, 12);
    assert.deepEqual(res.subgroupElements, ['0', '4', '8']);
    assert.equal(res.index, 4);
  });

  it('formats polynomials cleanly', () => {
    assert.equal(formatPolyMod([1, 2, 1]), 'x^2 + 2x + 1');
    assert.deepEqual(polySubP([1, 0, 1], [1, 0, 1], 7), [0]);
  });
});
