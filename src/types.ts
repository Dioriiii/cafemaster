export type Category = '커피' | '티' | '에이드' | '프라페' | '스무디' | '한방차' | '기타';

export interface Recipe {
  id: string;
  category: Category;
  menu: string;
  is_temp_only: 'Y' | 'N';
  temp_type: 'hot' | 'ice';
  liquid_base: string;
  espresso: string;
  syrup: string;
  flavor_base: string;
  powder: string;
  topping: string;
  special: string;
  instructions: string;
}

export type QuizMode = 'multiple' | 'subjective' | 'mixed';

export interface Question {
  id: string;
  type: 'multiple' | 'subjective';
  menuName: string;
  tempType: string;
  field: keyof Recipe;
  questionText: string;
  correctAnswer: string;
  options?: string[];
}
