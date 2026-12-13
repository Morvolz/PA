import { StudyParagraphs } from './StudyReading';

export function FormulaBlock({ formula }: { formula: string }) {
  return <div className="study-formula"><StudyParagraphs text={formula} /></div>;
}
