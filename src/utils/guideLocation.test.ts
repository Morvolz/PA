import assert from 'node:assert/strict';
import { it } from 'node:test';
import { guideHash, readGuideLocation } from './guideLocation.ts';

it('round-trips ticket, section, and practice links', () => {
  for (const hash of ['#ticket-21', '#ticket-7-section-2', '#ticket-21-prerequisites', '#ticket-7-traps', '#review-7', '#lab', '#quiz']) {
    assert.equal(guideHash(readGuideLocation(hash)), hash);
  }
});

it('falls back to the ticket heading for an invalid section', () => {
  assert.equal(guideHash(readGuideLocation('#ticket-7-section-9')), '#ticket-7');
  assert.equal(guideHash(readGuideLocation('#ticket-999')), '#ticket-1');
});
