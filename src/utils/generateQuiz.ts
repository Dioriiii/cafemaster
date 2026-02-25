import { Recipe, Question, QuizMode } from '../types';

const QUIZ_FIELDS: (keyof Recipe)[] = [
  'liquid_base',
  'espresso',
  'syrup',
  'flavor_base',
  'powder',
  'topping'
];

const FIELD_LABELS: Record<string, string> = {
  liquid_base: '액체 베이스',
  espresso: '에스프레소 샷',
  syrup: '시럽',
  flavor_base: '맛 베이스',
  powder: '파우더',
  topping: '토핑'
};

export function generateQuiz(
  mode: QuizMode,
  category: string,
  recipes: Recipe[],
  count: number = 10
): Question[] {
  let filteredRecipes = category === '전체' 
    ? recipes 
    : recipes.filter(r => r.category === category);

  if (filteredRecipes.length === 0) return [];

  const questions: Question[] = [];
  
  for (let i = 0; i < count; i++) {
    const randomRecipe = filteredRecipes[Math.floor(Math.random() * filteredRecipes.length)];
    
    // Pick a field that has a value
    const validFields = QUIZ_FIELDS.filter(f => !!randomRecipe[f]);
    if (validFields.length === 0) {
      // If no valid fields, try another recipe or skip
      continue;
    }
    
    const randomField = validFields[Math.floor(Math.random() * validFields.length)];
    const correctAnswer = randomRecipe[randomField] as string;
    
    let type: 'multiple' | 'subjective';
    if (mode === 'mixed') {
      type = Math.random() > 0.5 ? 'multiple' : 'subjective';
    } else {
      type = mode === 'multiple' ? 'multiple' : 'subjective';
    }

    const question: Question = {
      id: Math.random().toString(36).substr(2, 9),
      type,
      menuName: randomRecipe.menu,
      tempType: randomRecipe.temp_type,
      field: randomField,
      questionText: `"${randomRecipe.menu} (${randomRecipe.temp_type.toUpperCase()})"의 ${FIELD_LABELS[randomField]}는?`,
      correctAnswer
    };

    if (type === 'multiple') {
      // Generate options
      const otherValues = recipes
        .map(r => r[randomField] as string)
        .filter(v => !!v && v !== correctAnswer);
      
      const uniqueOthers = Array.from(new Set(otherValues));
      const shuffledOthers = uniqueOthers.sort(() => 0.5 - Math.random());
      const selectedOthers = shuffledOthers.slice(0, 3);
      
      const options = [correctAnswer, ...selectedOthers].sort(() => 0.5 - Math.random());
      question.options = options;
    }

    questions.push(question);
  }

  return questions;
}
