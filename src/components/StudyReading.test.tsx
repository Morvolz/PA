import assert from 'node:assert/strict';
import { it } from 'node:test';
import { renderToStaticMarkup } from 'react-dom/server';
import { EXAM_QUESTIONS } from '../data/questions.ts';
import { StudyAnswerBody, StudyIntuition, StudyParagraphs, StudySummaryPoint, StudyText } from './StudyReading.tsx';

const rsa = EXAM_QUESTIONS.find((item) => item.id === 21)!;
const decode = (html: string) => html.replaceAll('&lt;', '<').replaceAll('&gt;', '>')
  .replaceAll('&quot;', '"').replaceAll('&#x27;', "'").replaceAll('&amp;', '&');

it('keeps introductory prose separate from real list items', () => {
  const text = 'Сначала проверьте условие.\n• Первый случай.\n• Второй случай.\nПолучаем ответ.';
  const markup = renderToStaticMarkup(<StudyParagraphs text={text} />);

  assert.match(markup, /<p>Сначала проверьте условие\.<\/p><ul[^>]*><li>Первый случай\.<\/li><li>Второй случай\.<\/li><\/ul><p>Получаем ответ\.<\/p>/);
});

it('typesets inline math and separate equations inside prose', () => {
  const text = String.raw`Если \(x\) взаимно просто с \(N\), применяем теорему Эйлера.
\[x^{\varphi(N)}\equiv 1\pmod N\]`;
  const markup = renderToStaticMarkup(<StudyParagraphs text={text} />);

  assert.equal((markup.match(/<math\b/g) ?? []).length, 3);
  assert.match(markup, /class="katex-display"/);
  assert.doesNotMatch(markup, /katex-error|\\\(|\\\[/);
});

it('preserves the order and content of marked formulas throughout the guide', () => {
  for (const ticket of EXAM_QUESTIONS) {
    const fields = [
      [ticket.question, <StudyText text={ticket.question} />] as const,
      ...ticket.quickSummary.map((text) => [text, <StudySummaryPoint text={text} />] as const),
      ...ticket.prerequisites.flatMap(({ term, summary, intuition }) => [
        [term, <StudyText text={term} />] as const,
        ...[summary, intuition].map((text) => [text, <StudyParagraphs text={text} />] as const),
      ]),
      ...ticket.sections.flatMap(({ title, body, intuitive }) => [
        [title, <StudyText text={title} />] as const,
        [body, <StudyAnswerBody body={body} />] as const,
        [intuitive, <StudyIntuition text={intuitive} />] as const,
      ]),
      ...ticket.traps.map((text) => [text, <StudyParagraphs text={text} />] as const),
    ];

    for (const [source, view] of fields) {
      const markup = renderToStaticMarkup(view);
      const expected = [...source.matchAll(/\\\((.*?)\\\)|\\\[(.*?)\\\]/g)].map(([, inline, display]) => inline ?? display);
      const annotations = [...markup.matchAll(/<annotation encoding="application\/x-tex">(.*?)<\/annotation>/g)].map(([, latex]) => decode(latex));
      assert.deepEqual(annotations, expected, `Билет ${ticket.id}: ${source}`);
      assert.doesNotMatch(markup, /katex-error|\\\(|\\\[/, `Билет ${ticket.id}: ${source}`);
    }
  }
});

it('gives each RSA requirement a heading and keeps its supporting equations with it', () => {
  const { body } = rsa.sections[1];
  const markup = renderToStaticMarkup(<StudyAnswerBody body={body} />);

  assert.equal((markup.match(/<h3\b/g) ?? []).length, 5);
  assert.match(markup, /<h3[^>]*>Достаточно большая секретная экспонента.*?<\/h3>.*?атака Винера.*?katex-display.*?за полиномиальное время\./s);
});

it('presents the four key-generation steps as a list followed by the keys', () => {
  const { body } = rsa.sections[0];
  const markup = renderToStaticMarkup(<StudyAnswerBody body={body} />);

  assert.equal((markup.match(/<li\b/g) ?? []).length, 4);
  assert.match(markup, /<\/ol>.*?Открытый ключ:.*?Секретный ключ:/);
});

it('emphasizes the existing summary lead-in', () => {
  const text = rsa.quickSummary[0];
  const markup = renderToStaticMarkup(<StudySummaryPoint text={text} />);

  assert.match(markup, /<strong[^>]*>Генерация ключей:<\/strong>/);
});
