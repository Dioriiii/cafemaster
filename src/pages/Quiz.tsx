import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { HelpCircle, CheckCircle2, XCircle, ArrowRight, RotateCcw, Trophy, Filter, Loader2 } from 'lucide-react';
import { api } from '../services/api';
import { Category, QuizMode, Question, Recipe } from '../types';
import { generateQuiz } from '../utils/generateQuiz';
import { motion, AnimatePresence } from 'motion/react';

const Quiz: React.FC = () => {
  const navigate = useNavigate();
  
  // Quiz Setup State
  const [isStarted, setIsStarted] = useState(false);
  const [mode, setMode] = useState<QuizMode>('mixed');
  const [category, setCategory] = useState<Category | '전체'>('전체');
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);
  
  const dynamicCategories = useMemo(() => {
    const cats = new Set(recipes.map(r => r.category));
    return ['전체', ...Array.from(cats).sort()];
  }, [recipes]);

  // Quiz Progress State
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState('');
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [results, setResults] = useState<{ question: Question; isCorrect: boolean; answer: string }[]>([]);
  const [isFinished, setIsFinished] = useState(false);

  useEffect(() => {
    api.getRecipes().then(setRecipes).finally(() => setLoading(false));
  }, []);

  const startQuiz = () => {
    const generated = generateQuiz(mode, category, recipes, 10);
    if (generated.length === 0) {
      alert('해당 카테고리에 문제가 없습니다.');
      return;
    }
    setQuestions(generated);
    setIsStarted(true);
    setCurrentIndex(0);
    setScore(0);
    setResults([]);
    setIsFinished(false);
  };

  const handleAnswer = (answer: string) => {
    if (isAnswered) return;
    
    const currentQuestion = questions[currentIndex];
    const isCorrect = answer.trim().toLowerCase() === currentQuestion.correctAnswer.trim().toLowerCase();
    
    if (isCorrect) setScore(prev => prev + 1);
    
    setResults(prev => [...prev, { question: currentQuestion, isCorrect, answer }]);
    setIsAnswered(true);
    setUserAnswer(answer);
  };

  const nextQuestion = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setIsAnswered(false);
      setUserAnswer('');
    } else {
      setIsFinished(true);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader2 className="animate-spin text-stone-400" size={48} />
      </div>
    );
  }

  if (!isStarted) {
    return (
      <div className="max-w-xl mx-auto space-y-8">
        <div className="text-center space-y-4">
          <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-stone-900 text-white shadow-xl">
            <HelpCircle size={32} />
          </div>
          <h1 className="text-3xl font-black tracking-tight">퀴즈 모드</h1>
          <p className="text-stone-500">레시피 암기 상태를 테스트해보세요.</p>
        </div>

        <div className="rounded-3xl border border-stone-200 bg-white p-8 shadow-sm space-y-8">
          <div className="space-y-4">
            <label className="text-sm font-bold text-stone-400 uppercase tracking-widest">카테고리 선택</label>
            <div className="flex flex-wrap gap-2">
              {dynamicCategories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategory(cat as any)}
                  className={`rounded-xl px-4 py-2 text-sm font-medium transition-all ${
                    category === cat
                      ? 'bg-stone-900 text-white'
                      : 'bg-stone-50 text-stone-600 hover:bg-stone-100'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <label className="text-sm font-bold text-stone-400 uppercase tracking-widest">문제 유형</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'multiple', label: '객관식' },
                { id: 'subjective', label: '주관식' },
                { id: 'mixed', label: '혼합' },
              ].map((m) => (
                <button
                  key={m.id}
                  onClick={() => setMode(m.id as QuizMode)}
                  className={`rounded-xl py-3 text-sm font-bold transition-all ${
                    mode === m.id
                      ? 'bg-stone-900 text-white'
                      : 'bg-stone-50 text-stone-600 hover:bg-stone-100'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={startQuiz}
            className="w-full rounded-2xl bg-stone-900 py-4 font-bold text-white shadow-lg transition-transform hover:scale-[1.02] active:scale-95"
          >
            퀴즈 시작하기
          </button>
        </div>
      </div>
    );
  }

  if (isFinished) {
    const percentage = Math.round((score / questions.length) * 100);
    return (
      <div className="max-w-2xl mx-auto space-y-8">
        <div className="text-center space-y-4">
          <div className="inline-flex h-20 w-20 items-center justify-center rounded-full bg-stone-900 text-white shadow-2xl">
            <Trophy size={40} className="text-yellow-400" />
          </div>
          <h1 className="text-4xl font-black">퀴즈 완료!</h1>
          <div className="flex justify-center gap-8 py-4">
            <div className="text-center">
              <p className="text-sm font-bold text-stone-400 uppercase">점수</p>
              <p className="text-3xl font-black">{score} / {questions.length}</p>
            </div>
            <div className="text-center">
              <p className="text-sm font-bold text-stone-400 uppercase">정답률</p>
              <p className="text-3xl font-black">{percentage}%</p>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="text-xl font-bold">상세 결과</h2>
          <div className="space-y-3">
            {results.map((res, i) => (
              <div key={i} className={`rounded-2xl border p-4 flex items-start gap-4 ${
                res.isCorrect ? 'bg-emerald-50 border-emerald-100' : 'bg-red-50 border-red-100'
              }`}>
                <div className="mt-1">
                  {res.isCorrect ? <CheckCircle2 className="text-emerald-500" /> : <XCircle className="text-red-500" />}
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-medium text-stone-500">{res.question.questionText}</p>
                  <p className="font-bold">내 답변: {res.answer || '(없음)'}</p>
                  {!res.isCorrect && (
                    <p className="text-sm font-bold text-emerald-600">정답: {res.question.correctAnswer}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex gap-4">
          <button
            onClick={() => setIsStarted(false)}
            className="flex-1 rounded-2xl border-2 border-stone-900 py-4 font-bold text-stone-900"
          >
            다시 설정하기
          </button>
          <button
            onClick={startQuiz}
            className="flex-1 rounded-2xl bg-stone-900 py-4 font-bold text-white"
          >
            같은 설정으로 재도전
          </button>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentIndex];

  return (
    <div className="max-w-xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-stone-400">Question {currentIndex + 1} of {questions.length}</span>
          <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
            currentQuestion.type === 'multiple' ? 'bg-blue-100 text-blue-600' : 'bg-purple-100 text-purple-600'
          }`}>
            {currentQuestion.type === 'multiple' ? '객관식' : '주관식'}
          </span>
        </div>
        <div className="h-2 w-32 rounded-full bg-stone-100 overflow-hidden">
          <div 
            className="h-full bg-stone-900 transition-all duration-500" 
            style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
          />
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          className="rounded-3xl border-2 border-stone-200 bg-white p-8 shadow-xl space-y-8"
        >
          <h2 className="text-2xl font-bold text-center leading-tight">
            {currentQuestion.questionText}
          </h2>

          {currentQuestion.type === 'multiple' ? (
            <div className="grid gap-3">
              {currentQuestion.options?.map((option, i) => {
                const isSelected = userAnswer === option;
                const isCorrect = option === currentQuestion.correctAnswer;
                
                let buttonClass = "w-full rounded-2xl border-2 p-4 text-left font-medium transition-all ";
                if (!isAnswered) {
                  buttonClass += "border-stone-100 hover:border-stone-900 hover:bg-stone-50";
                } else {
                  if (isCorrect) buttonClass += "border-emerald-500 bg-emerald-50 text-emerald-700";
                  else if (isSelected) buttonClass += "border-red-500 bg-red-50 text-red-700";
                  else buttonClass += "border-stone-50 text-stone-300";
                }

                return (
                  <button
                    key={i}
                    disabled={isAnswered}
                    onClick={() => handleAnswer(option)}
                    className={buttonClass}
                  >
                    <div className="flex items-center justify-between">
                      <span>{option}</span>
                      {isAnswered && isCorrect && <CheckCircle2 size={20} />}
                      {isAnswered && isSelected && !isCorrect && <XCircle size={20} />}
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="space-y-4">
              <input
                type="text"
                disabled={isAnswered}
                value={userAnswer}
                onChange={(e) => setUserAnswer(e.target.value)}
                placeholder="정답을 입력하세요..."
                className="w-full rounded-2xl border-2 border-stone-100 bg-stone-50 p-4 text-lg font-medium focus:border-stone-900 focus:outline-none"
                onKeyDown={(e) => e.key === 'Enter' && userAnswer && handleAnswer(userAnswer)}
              />
              {!isAnswered ? (
                <button
                  disabled={!userAnswer}
                  onClick={() => handleAnswer(userAnswer)}
                  className="w-full rounded-2xl bg-stone-900 py-4 font-bold text-white disabled:opacity-50"
                >
                  정답 제출
                </button>
              ) : (
                <div className={`rounded-2xl p-4 flex items-center gap-3 ${
                  userAnswer.trim().toLowerCase() === currentQuestion.correctAnswer.trim().toLowerCase()
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-red-50 text-red-700'
                }`}>
                  {userAnswer.trim().toLowerCase() === currentQuestion.correctAnswer.trim().toLowerCase() ? (
                    <CheckCircle2 size={24} />
                  ) : (
                    <XCircle size={24} />
                  )}
                  <div>
                    <p className="font-bold">
                      {userAnswer.trim().toLowerCase() === currentQuestion.correctAnswer.trim().toLowerCase() ? '정답입니다!' : '오답입니다.'}
                    </p>
                    {userAnswer.trim().toLowerCase() !== currentQuestion.correctAnswer.trim().toLowerCase() && (
                      <p className="text-sm">정답: {currentQuestion.correctAnswer}</p>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {isAnswered && (
            <motion.button
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              onClick={nextQuestion}
              className="w-full flex items-center justify-center gap-2 rounded-2xl bg-stone-900 py-4 font-bold text-white"
            >
              {currentIndex === questions.length - 1 ? '결과 보기' : '다음 문제'}
              <ArrowRight size={20} />
            </motion.button>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

export default Quiz;
