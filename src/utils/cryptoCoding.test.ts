import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  rsaAnalyze,
  rsaSignatureAnalyze,
  diffieHellmanCompute,
  analyzeBinarySystematicCode,
  analyzeCyclicCodeF2,
  formatPolyF2,
} from './cryptoCoding.ts';
import { EXAM_QUESTIONS } from '../data/questions.ts';
import { QUIZ_ITEMS } from '../data/quiz.ts';

describe('RSA analysis, (x,N)>1 factorization & repeated encryption attack (Q21, Q24, Q27)', () => {
  it('encrypts, decrypts, and recovers message via repeated encryption', () => {
    const res = rsaAnalyze(7, 11, 13, 9);
    assert.equal(res.valid, true);
    assert.equal(res.N, 77);
    assert.equal(res.phi, 60);
    assert.equal(res.d, 37);
    assert.equal(res.decryptionMatches, true);
    assert.equal(res.decrypted, 9);
    assert.equal(res.repeatedCycleFound, true);
    assert.equal(res.repeatedRecoveredX, 9);
  });

  it('still decrypts when (x, N) > 1 while exposing non-trivial factor via gcd(x, N)', () => {
    const res = rsaAnalyze(11, 13, 7, 22);
    assert.equal(res.valid, true);
    assert.equal(res.gcdXN, 11);
    assert.equal(res.nonCoprimeFactor, 11);
    assert.equal(res.decryptionMatches, true);
    assert.equal(res.decrypted, 22);
  });
});

describe('RSA Digital Signature module order (Q22)', () => {
  it('matches textbook example (p. 94) where NA < NB breaks outer signature but safe order succeeds', () => {
    // NA = 1133 = 11*103, NB = 1919 = 19*101, eA = eB = 7, x = 8
    const res = rsaSignatureAnalyze(11, 103, 7, 19, 101, 7, 8);
    assert.equal(res.valid, true);
    assert.ok(res.data);
    assert.equal(res.data.NA, 1133);
    assert.equal(res.data.NB, 1919);
    assert.equal(res.data.dA, 583);
    assert.equal(res.data.dB, 1543);
    assert.equal(res.data.fBx, 1604);
    assert.equal(res.data.outerSignValid, false);
    assert.equal(res.data.safeOrderValid, true);
    assert.equal(res.data.recoveredFromSafeOrder, 8);
  });
});

describe('Diffie-Hellman key exchange and MITM (Q23)', () => {
  it('produces identical shared secret and demonstrates MITM key split', () => {
    const dh = diffieHellmanCompute(23, 5, 6, 15, 7, 9);
    assert.equal(dh.valid, true);
    assert.equal(dh.A, 8);
    assert.equal(dh.B, 19);
    assert.equal(dh.sharedByA, 2);
    assert.equal(dh.sharedByB, 2);
    // MITM establishes distinct keys with Alice and Bob instead of sharedByA
    assert.notEqual(dh.mitm.keyWithA, dh.sharedByA);
    assert.notEqual(dh.mitm.keyWithB, dh.sharedByB);
    assert.notEqual(dh.mitm.keyWithA, dh.mitm.keyWithB);
  });
});

describe('Binary linear codes & Hamming (7,4,3) syndrome (Q29, Q30)', () => {
  it('constructs H from G=[E4|P], checks GH^T=0, encodes & corrects single bit error', () => {
    // Textbook p. 110-111 example P matrix
    const P = [
      [1, 0, 1],
      [1, 1, 1],
      [1, 1, 0],
      [0, 1, 1],
    ];
    // Message x = (1, 1, 0, 0), error at 4th bit (index 3)
    const res = analyzeBinarySystematicCode(P, [1, 1, 0, 0], [0, 0, 0, 1, 0, 0, 0]);
    assert.equal(res.n, 7);
    assert.equal(res.k, 4);
    assert.equal(res.orthogonalityZero, true);
    assert.equal(res.minDistance, 3);
    assert.deepEqual(res.codeword, [1, 1, 0, 0, 0, 1, 0]);
    assert.deepEqual(res.syndrome, [0, 1, 1]);
    assert.equal(res.detectedErrorPos, 4);
    assert.deepEqual(res.correctedWord, res.codeword);
  });
});

describe('Cyclic codes over F2 (Q31)', () => {
  it('constructs h(x), G, H and systematic codeword for (7,4) Hamming cyclic code g(x)=1+x+x^3', () => {
    const res = analyzeCyclicCodeF2(7, [1, 1, 0, 1], [1, 0, 1, 1]);
    assert.equal(res.valid, true);
    assert.equal(res.k, 4);
    assert.equal(formatPolyF2(res.hCoeffs), '1 + x + x^2 + x^4');
    assert.equal(res.orthogonalityZero, true);
    assert.deepEqual(res.checkRemainderOfSystematic, [0]);
  });

  it('rejects g(x) that does not divide x^n + 1', () => {
    const bad = analyzeCyclicCodeF2(7, [1, 0, 1], [1, 0, 1, 1, 0]);
    assert.equal(bad.valid, false);
  });
});

describe('Curriculum & Quiz integrity (Q1–Q65)', () => {
  it('has 65 sequential exam questions with expanded quickSummary bullets', () => {
    assert.equal(EXAM_QUESTIONS.length, 65);
    EXAM_QUESTIONS.forEach((q, idx) => {
      assert.equal(q.id, idx + 1);
      assert.ok(q.quickSummary.length >= 4, `Ticket #${q.id} quickSummary too short`);
    });
  });

  it('has 3–4 valid quiz items for Q1–Q12 and 2–3 for Q13–Q65', () => {
    const seenIds = new Set<number>();
    const countsByTicket = new Map<number, number>();
    for (const item of QUIZ_ITEMS) {
      assert.equal(seenIds.has(item.id), false, `Duplicate quiz id ${item.id}`);
      seenIds.add(item.id);
      assert.equal(item.options.length, 4);
      assert.ok(item.correctIndex >= 0 && item.correctIndex < item.options.length);
      countsByTicket.set(item.questionId, (countsByTicket.get(item.questionId) ?? 0) + 1);
    }
    for (let ticketId = 1; ticketId <= 65; ticketId++) {
      const count = countsByTicket.get(ticketId) ?? 0;
      if (ticketId <= 12) {
        assert.ok(count >= 3 && count <= 4, `Ticket #${ticketId} has ${count} quiz items (expected 3–4)`);
      } else {
        assert.ok(count >= 2 && count <= 3, `Ticket #${ticketId} has ${count} quiz items (expected 2–3)`);
      }
    }
  });
});
