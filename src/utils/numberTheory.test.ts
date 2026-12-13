import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  mod,
  gcd,
  extendedGcd,
  eulerPhi,
  carmichaelLambda,
  solveLinearCongruence,
  solveLinearSystem,
  analyzeResidueSystems,
  getQuadraticResiduesFast,
  computeJacobiWithSteps,
  solveQuadraticModPrime,
  hasPrimitiveRoot,
  getElementOrder,
  analyzeOrdersAndPrimitiveRoots,
  solvePowerCongruence,
  solvePolynomialModM,
} from './numberTheory.ts';

describe('Basic modular arithmetic & Euclid', () => {
  it('normalizes negative residues properly', () => {
    assert.equal(mod(-5, 12), 7);
    assert.equal(mod(-24, 12), 0);
    assert.equal(mod(19, 7), 5);
  });

  it('computes extendedGcd identity a*x + b*y = d', () => {
    const res = extendedGcd(17, 43);
    assert.equal(res.d, 1);
    assert.equal(17 * res.x + 43 * res.y, 1);

    const res2 = extendedGcd(12, 18);
    assert.equal(res2.d, 6);
    assert.equal(12 * res2.x + 18 * res2.y, 6);
  });
});

describe('Linear congruences & CRT systems (Q2, Q3, Q4)', () => {
  it('solves textbook Example 2.1 congruences', () => {
    const r1 = solveLinearCongruence(5, 8, 12);
    assert.equal(r1.solvable, true);
    assert.deepEqual(r1.solutions, [4]);

    const r2 = solveLinearCongruence(7, 16, 18);
    assert.equal(r2.solvable, true);
    assert.deepEqual(r2.solutions, [10]);
  });

  it('returns d solutions when d | b and 0 when d ∤ b', () => {
    const rMulti = solveLinearCongruence(6, 9, 15);
    assert.equal(rMulti.d, 3);
    assert.equal(rMulti.solvable, true);
    assert.deepEqual(rMulti.solutions, [4, 9, 14]);

    const rNone = solveLinearCongruence(6, 10, 15);
    assert.equal(rNone.solvable, false);
    assert.deepEqual(rNone.solutions, []);
  });

  it('solves CRT systems and detects non-coprime contradictions', () => {
    const sysOk = solveLinearSystem([
      { a: 1, b: 2, m: 3 },
      { a: 1, b: 3, m: 5 },
      { a: 1, b: 2, m: 7 },
    ]);
    assert.equal(sysOk.solvable, true);
    assert.equal(sysOk.modulus, 105);
    assert.equal(sysOk.solution, 23);

    // Non-coprime consistent: x ≡ 3 (mod 4), x ≡ 5 (mod 6) -> x ≡ 11 (mod 12)
    const sysNonCoprimeOk = solveLinearSystem([
      { a: 1, b: 3, m: 4 },
      { a: 1, b: 5, m: 6 },
    ]);
    assert.equal(sysNonCoprimeOk.solvable, true);
    assert.equal(sysNonCoprimeOk.modulus, 12);
    assert.equal(sysNonCoprimeOk.solution, 11);

    // Non-coprime contradiction: x ≡ 1 (mod 4), x ≡ 2 (mod 2)
    const sysContradiction = solveLinearSystem([
      { a: 1, b: 1, m: 4 },
      { a: 1, b: 2, m: 2 },
    ]);
    assert.equal(sysContradiction.solvable, false);
  });
});

describe('Residue systems ax+b vs ax & Euler phi (Q5, Q6)', () => {
  it('shows ax+b preserves full system when (a,m)=1 but fails reduced system', () => {
    const analysis = analyzeResidueSystems(5, 1, 1);
    assert.equal(analysis.fullIsCompleteSystem, true);
    assert.equal(analysis.reducedWithShiftIsValid, false);
    assert.equal(analysis.reducedWithoutShiftIsValid, true);

    const badA = analyzeResidueSystems(6, 2, 1);
    assert.equal(badA.fullIsCompleteSystem, false);
    assert.equal(badA.reducedWithoutShiftIsValid, false);
  });

  it('computes Euler phi accurately', () => {
    assert.equal(eulerPhi(1).phi, 1);
    assert.equal(eulerPhi(12).phi, 4);
    assert.equal(eulerPhi(15).phi, 8);
    assert.equal(eulerPhi(27).phi, 18);
    assert.equal(carmichaelLambda(8), 2);
    assert.equal(carmichaelLambda(15), 4);
  });
});

describe('Quadratic residues, Jacobi & Tonelli-Shanks (Q8–Q12)', () => {
  it('lists all (p-1)/2 quadratic residues quickly via squaring half', () => {
    const qr11 = getQuadraticResiduesFast(11);
    assert.equal(qr11.isOddPrime, true);
    assert.deepEqual(qr11.residues, [1, 3, 4, 5, 9]);
    assert.equal(qr11.residues.length, 5);
    assert.equal(qr11.nonResidues.length, 5);
  });

  it('computes Jacobi (2/15) = +1 while x^2 ≡ 2 (mod 15) has 0 solutions', () => {
    const jac = computeJacobiWithSteps(2, 15);
    assert.equal(jac.value, 1);
    assert.equal(jac.congruenceSolvable, false);
    assert.deepEqual(jac.congruenceSolutions, []);

    const jacNeg = computeJacobiWithSteps(2, 5);
    assert.equal(jacNeg.value, -1);

    const jac35 = computeJacobiWithSteps(3, 35);
    // (3/5)=-1, (3/7)=-1 => +1, but unsolvable mod 35
    assert.equal(jac35.value, 1);
    assert.equal(jac35.congruenceSolvable, false);
  });

  it('solves x^2 ≡ a (mod p) for p=4k+3 and p=4k+1 (Tonelli-Shanks)', () => {
    const q4k3 = solveQuadraticModPrime(3, 11);
    assert.equal(q4k3.method, 'formula_4k3');
    assert.deepEqual(q4k3.solutions, [5, 6]);

    const q4k1 = solveQuadraticModPrime(2, 17);
    assert.equal(q4k1.method, 'tonelli_shanks');
    assert.deepEqual(q4k1.solutions, [6, 11]);
    assert.ok(q4k1.tonelliTrace && q4k1.tonelliTrace.steps.length >= 1);

    const q41 = solveQuadraticModPrime(5, 41);
    assert.equal(q41.solvable, true);
    for (const r of q41.solutions) {
      assert.equal(mod(r * r, 41), 5);
    }
  });
});

describe('Primitive roots, orders & discrete log (Q13–Q19)', () => {
  it('identifies existence of primitive roots correctly', () => {
    assert.equal(hasPrimitiveRoot(2).exists, true);
    assert.equal(hasPrimitiveRoot(4).exists, true);
    assert.equal(hasPrimitiveRoot(9).exists, true);
    assert.equal(hasPrimitiveRoot(14).exists, true);
    assert.equal(hasPrimitiveRoot(8).exists, false);
    assert.equal(hasPrimitiveRoot(12).exists, false);
    assert.equal(hasPrimitiveRoot(15).exists, false);
  });

  it('matches phi(gamma) for cyclic Z_m* and detects mismatch for non-cyclic Z_15*', () => {
    const cyclic = analyzeOrdersAndPrimitiveRoots(14);
    assert.equal(cyclic.hasPrimitiveRoot, true);
    assert.equal(cyclic.smallestPrimitiveRoot, 3);
    assert.deepEqual(cyclic.allPrimitiveRoots, [3, 5]);
    assert.ok(cyclic.distribution.every((row) => row.matchesPhi));

    const nonCyclic = analyzeOrdersAndPrimitiveRoots(15);
    assert.equal(nonCyclic.hasPrimitiveRoot, false);
    // phi(15) = 8, so phi(8) = 4, yet 0 elements of order 8!
    const order8 = nonCyclic.distribution.find((r) => r.d === 8)!;
    assert.equal(order8.actualCount, 0);
    assert.equal(order8.phiD, 4);
    assert.equal(order8.matchesPhi, false);
  });

  it('verifies order formulas for a^d and a*b (Q15, Q16)', () => {
    // mod 13: 2 has order 12
    const gamma = getElementOrder(2, 13)!;
    assert.equal(gamma, 12);
    // 2^4 = 16 ≡ 3 (mod 13), order should be 12 / gcd(12, 4) = 3
    assert.equal(getElementOrder(16, 13), gamma / gcd(gamma, 4));
    // mod 13: ord(3) = 3, ord(5) = 4, gcd(3,4) = 1 => ord(15 ≡ 2) = 12
    assert.equal(getElementOrder(3, 13), 3);
    assert.equal(getElementOrder(5, 13), 4);
    assert.equal(getElementOrder(3 * 5, 13), 12);
  });

  it('solves x^n ≡ a (mod m) and polynomials exceeding degree mod composite', () => {
    const powRes = solvePowerCongruence(3, 5, 7);
    assert.equal(powRes.hasPrimitiveRoot, true);
    assert.equal(powRes.d, 3);
    assert.equal(powRes.eulerCheckPassed, false); // 5^(6/3) = 25 ≡ 4 != 1
    assert.deepEqual(powRes.solutions, []);

    const powOk = solvePowerCongruence(3, 6, 7);
    assert.equal(powOk.eulerCheckPassed, true);
    assert.deepEqual(powOk.solutions, [3, 5, 6]);

    // x^2 - 1 ≡ 0 (mod 8) has 4 roots > deg 2
    const poly = solvePolynomialModM([-1, 0, 1], 8);
    assert.equal(poly.degree, 2);
    assert.deepEqual(poly.roots, [1, 3, 5, 7]);
    assert.equal(poly.exceedsDegree, true);
  });
});
