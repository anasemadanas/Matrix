export type LessonCategory = 'Fundamentals' | 'Row Reduction' | 'Determinants and Inverses' | 'Vector Mathematics' | 'Eigen Analysis' | 'Advanced Linear Algebra' | 'Systems of Equations' | 'Symbolic Mathematics';

export interface Lesson {
  readonly slug: string;
  readonly title: string;
  readonly category: LessonCategory;
  readonly difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  readonly definition: string;
  readonly notation: string;
  readonly intuition: string;
  readonly properties: readonly string[];
  readonly formula: string;
  readonly example: string;
  readonly solution: readonly string[];
  readonly mistake: string;
  readonly application: string;
  readonly exercise: string;
  readonly answer: string;
  readonly calculatorPath: string;
}
