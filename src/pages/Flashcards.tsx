import React, { useState, useEffect, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, XCircle, RotateCcw, Brain, Loader2 } from 'lucide-react';
import { api } from '../services/api';
import { Recipe } from '../types';

const Flashcards: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const startWithId = location.state?.startWith;

  const [queue, setQueue] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    api.getRecipes().then(recipes => {
      let initialQueue = [...recipes].sort(() => 0.5 - Math.random());
      if (startWithId) {
        const startRecipe = recipes.find(r => r.id === startWithId);
        if (startRecipe) {
          initialQueue = [startRecipe, ...initialQueue.filter(r => r.id !== startWithId)];
        }
      }
      setQueue(initialQueue);
    }).finally(() => setLoading(false));
  }, [startWithId]);

  const currentRecipe = queue[currentIndex];

  const recipeFields = useMemo(() => {
    if (!currentRecipe) return [];
    return [
      { key: 'liquid_base', label: '액체 베이스' },
      { key: 'espresso', label: '에스프레소' },
      { key: 'syrup', label: '시럽' },
      { key: 'flavor_base', label: '플레이버 베이스' },
      { key: 'powder', label: '파우더' },
      { key: 'topping', label: '토핑' },
      { key: 'special', label: '주의사항' },
      { key: 'instructions', label: '제조 순서' },
    ].filter(field => !!currentRecipe[field.key as keyof Recipe]);
  }, [currentRecipe]);

  const handleInputChange = (key: string, value: string) => {
    setInputs(prev => ({ ...prev, [key]: value }));
  };

  const handleCheck = () => {
    setChecked(true);
  };

  const handleNext = (isConfusing: boolean) => {
    if (isConfusing && currentRecipe) {
      setQueue(prev => [...prev, currentRecipe]);
    }

    setChecked(false);
    setInputs({});

    if (currentIndex < queue.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      // End of session
      alert('모든 카드를 학습했습니다!');
      navigate('/');
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader2 className="animate-spin text-stone-400" size={48} />
      </div>
    );
  }

  if (!currentRecipe) return null;

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-stone-500 hover:text-stone-900 cursor-pointer"
        >
          <ArrowLeft size={20} />
          <span>그만하기</span>
        </button>
        <div className="text-sm font-medium text-stone-400">
          남은 카드: {queue.length - currentIndex}
        </div>
      </div>

      <div className="relative w-full">
        <div className="flex flex-col rounded-3xl border-2 border-stone-200 bg-white p-8 shadow-xl max-h-[700px] overflow-y-auto">
          {/* Header section with category, menu, hot/ice and reset button */}
          <div className="flex items-start justify-between mb-8">
            <div className="flex flex-col items-start gap-2">
              <div className="rounded-full bg-stone-100 px-3 py-1 text-xs font-bold text-stone-500">
                {currentRecipe.category}
              </div>
              <div className="flex items-center gap-3">
                <h3 className="text-3xl font-black tracking-tight">{currentRecipe.menu}</h3>
                <span className={`text-lg font-bold px-2 py-1 rounded-lg ${currentRecipe.temp_type === 'hot' ? 'bg-red-50 text-red-500' : 'bg-blue-50 text-blue-500'
                  }`}>
                  {currentRecipe.temp_type.toUpperCase()}
                </span>
              </div>
            </div>
            {(Object.keys(inputs).length > 0 || checked) && (
              <button
                onClick={() => { setInputs({}); setChecked(false); }}
                className="text-stone-400 hover:text-stone-900 transition-colors p-2 cursor-pointer"
                title="입력 초기화"
              >
                <RotateCcw size={24} />
              </button>
            )}
          </div>

          <div className="space-y-6 flex-1">
            {recipeFields.map((field) => {
              const isCorrect = inputs[field.key]?.trim().toLowerCase() === (currentRecipe[field.key as keyof Recipe] as string).trim().toLowerCase();
              return (
                <div key={field.key} className="space-y-2">
                  <label className="text-xs font-bold text-stone-400 uppercase tracking-wider">
                    {field.label}
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      disabled={checked}
                      value={inputs[field.key] || ''}
                      onChange={(e) => handleInputChange(field.key, e.target.value)}
                      placeholder={`${field.label}을(를) 입력하세요...`}
                      className={`flex-1 rounded-xl border-2 px-4 py-3 text-sm focus:outline-none transition-colors ${checked
                        ? isCorrect
                          ? 'border-emerald-200 bg-emerald-50 text-stone-600'
                          : 'border-red-200 bg-red-50 text-stone-600'
                        : 'border-stone-100 bg-stone-50 focus:border-stone-400'
                        }`}
                    />
                    {checked && (
                      <div className="flex items-center justify-center w-12">
                        {isCorrect ? (
                          <CheckCircle2 className="text-emerald-500" size={28} />
                        ) : (
                          <XCircle className="text-red-500" size={28} />
                        )}
                      </div>
                    )}
                  </div>
                  {checked && !isCorrect && (
                    <p className="text-sm font-medium text-emerald-600 bg-emerald-50/50 p-3 rounded-xl border border-emerald-100">
                      정답: <span className="font-bold">{currentRecipe[field.key as keyof Recipe]}</span>
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-8 grid grid-cols-2 gap-4">
            {!checked ? (
              <button
                onClick={handleCheck}
                className="col-span-2 rounded-2xl bg-stone-900 py-4 font-bold text-white transition-transform hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
              >
                정답 확인
              </button>
            ) : (
              <>
                <button
                  onClick={() => handleNext(true)}
                  className="flex items-center justify-center gap-2 rounded-2xl border-2 border-stone-200 py-4 font-bold text-stone-600 hover:bg-stone-50 transition-colors cursor-pointer"
                >
                  <Brain size={20} className="text-orange-400" />
                  헷갈림
                </button>
                <button
                  onClick={() => handleNext(false)}
                  className="flex items-center justify-center gap-2 rounded-2xl bg-stone-900 py-4 font-bold text-white hover:bg-stone-800 transition-colors cursor-pointer"
                >
                  <CheckCircle2 size={20} className="text-emerald-400" />
                  기억남
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Flashcards;
