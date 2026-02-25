import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, BookOpen, Clock, Info, Loader2 } from 'lucide-react';
import { api } from '../services/api';
import { Recipe } from '../types';
import { motion } from 'motion/react';

const Detail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      api.getRecipe(id)
        .then(setRecipe)
        .catch(() => setRecipe(null))
        .finally(() => setLoading(false));
    }
  }, [id]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader2 className="animate-spin text-stone-400" size={48} />
      </div>
    );
  }

  const recipeItems = [
    { label: '액체 베이스', value: recipe.liquid_base },
    { label: '에스프레소', value: recipe.espresso ? `${recipe.espresso} 샷` : '' },
    { label: '시럽', value: recipe.syrup },
    { label: '플레이버 베이스', value: recipe.flavor_base },
    { label: '파우더', value: recipe.powder },
    { label: '토핑', value: recipe.topping },
  ].filter(item => !!item.value);

  const getCategoryColor = (cat: string) => {
    const colors: Record<string, string> = {
      '커피': 'bg-amber-100 text-amber-700',
      '티': 'bg-emerald-100 text-emerald-700',
      '에이드': 'bg-sky-100 text-sky-700',
      '프라페': 'bg-indigo-100 text-indigo-700',
      '스무디': 'bg-pink-100 text-pink-700',
      '한방차': 'bg-orange-100 text-orange-700',
    };
    return colors[cat] || 'bg-stone-100 text-stone-600';
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-8"
    >
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-stone-500 hover:text-stone-900 transition-colors"
      >
        <ArrowLeft size={20} />
        <span>뒤로 가기</span>
      </button>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Left Column: Header & Summary */}
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-3xl bg-white border border-stone-200 p-8 shadow-sm">
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <span className={`rounded-full px-3 py-1 text-xs font-bold ${getCategoryColor(recipe.category)}`}>
                {recipe.category}
              </span>
              <span className={`rounded-full px-3 py-1 text-xs font-bold ${
                recipe.temp_type === 'hot' ? 'bg-red-50 text-red-600' : 'bg-blue-50 text-blue-600'
              }`}>
                {recipe.temp_type.toUpperCase()}
              </span>
            </div>
            <h1 className="text-4xl font-black tracking-tight mb-2">{recipe.menu}</h1>
            {recipe.special && (
              <div className="flex items-start gap-2 text-stone-500 text-sm mt-4 p-3 bg-stone-50 rounded-xl border border-stone-100">
                <Info size={18} className="shrink-0 mt-0.5" />
                <p>{recipe.special}</p>
              </div>
            )}
          </div>

          <div className="rounded-3xl bg-white border border-stone-200 p-8 shadow-sm space-y-6">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Clock size={20} />
              제조 순서
            </h2>
            <div className="space-y-4">
              {recipe.instructions.split('\n').map((step, i) => (
                <div key={i} className="flex gap-4">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-stone-900 text-[10px] font-bold text-white">
                    {i + 1}
                  </span>
                  <p className="text-stone-700 leading-relaxed">{step.replace(/^\d+\.\s*/, '')}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Recipe Details & Actions */}
        <div className="space-y-6">
          <div className="rounded-3xl bg-stone-900 p-8 text-white shadow-xl">
            <h2 className="text-lg font-bold mb-6 border-b border-white/10 pb-4">레시피 구성</h2>
            <div className="space-y-6">
              {recipeItems.map((item, i) => (
                <div key={i} className="space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-white/40">
                    {item.label}
                  </span>
                  <p className="text-lg font-medium">{item.value}</p>
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={() => navigate('/flashcards', { state: { startWith: recipe.id } })}
            className="w-full flex items-center justify-center gap-3 rounded-2xl bg-white border-2 border-stone-900 py-4 font-bold text-stone-900 transition-all hover:bg-stone-50 active:scale-95"
          >
            <BookOpen size={20} />
            플래시카드 모드로 학습하기
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default Detail;
