import type { ExamQuestion, ModuleId } from './questions';
import { ALGEBRA_QUESTIONS_PART1 } from './algebraQuestionsPart1';
import { ALGEBRA_QUESTIONS_PART2 } from './algebraQuestionsPart2';

export const ALGEBRA_MODULES: { id: ModuleId; title: string; range: string }[] = [
  { id: 'algebra_basics', title: 'Группы, гомоморфизмы, смежные классы и идеалы', range: 'Вопросы 33–38' },
  { id: 'algebra_groups_quotients', title: 'Факторкольца, Лагранж, Кэли и абелевы группы', range: 'Вопросы 39–43' },
  { id: 'algebra_ideals_euclidean', title: 'Идеалы, делимость, Евклидовы кольца и идемпотенты', range: 'Вопросы 44–55' },
  { id: 'algebra_fields', title: 'Расширения полей и конечные поля GF(pⁿ)', range: 'Вопросы 56–65' },
];

export const ALGEBRA_QUESTIONS: ExamQuestion[] = [
  ...ALGEBRA_QUESTIONS_PART1,
  ...ALGEBRA_QUESTIONS_PART2,
];
