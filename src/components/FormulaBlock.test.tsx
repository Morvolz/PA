import assert from 'node:assert/strict';
import { it } from 'node:test';
import { renderToStaticMarkup } from 'react-dom/server';
import { EXAM_QUESTIONS } from '../data/questions.ts';
import { FormulaBlock } from './FormulaBlock.tsx';

it('renders marked formulas in all 65 tickets as accessible math', () => {
  for (const ticket of EXAM_QUESTIONS) {
    const formulas = [ticket.keyFormula, ...ticket.sections.flatMap((section) => section.formula ? [section.formula] : [])];
    for (const formula of formulas) {
      assert.match(renderToStaticMarkup(<FormulaBlock formula={formula} />), /<math[ >]/, `Билет ${ticket.id}: ${formula}`);
    }
  }
});

it('keeps unrecognized formulas as readable text', () => {
  const formula = 'Индекс [G:H] = |G| / |H|';
  assert.match(renderToStaticMarkup(<FormulaBlock formula={formula} />), /Индекс \[G:H\] = \|G\| \/ \|H\|/);
});
