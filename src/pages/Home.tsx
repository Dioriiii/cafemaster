import React, { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, Filter, ChevronRight, Loader2 } from 'lucide-react';
import { api } from '../services/api';
import { Recipe, Category } from '../types';
import { motion } from 'motion/react';

const Home: React.FC = () => {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('전체');

  useEffect(() => {
    api.getRecipes().then(setRecipes).finally(() => setLoading(false));
  }, []);

  const dynamicCategories = useMemo(() => {
    const cats = new Set(recipes.map(r => r.category));
    return ['전체', ...Array.from(cats).sort()];
  }, [recipes]);

  const filteredRecipes = useMemo(() => {
    return recipes.filter((recipe) => {
      const matchesSearch = recipe.menu.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory === '전체' || recipe.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [searchTerm, selectedCategory, recipes]);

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
    <div className="space-y-8">
      <section className="space-y-4">
        <h1 className="text-3xl font-bold tracking-tight">메뉴 레시피</h1>
        <p className="text-stone-500">외워야 할 카페 메뉴들을 한눈에 확인하세요.</p>
      </section>

      {/* Filters & Search */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-2">
          {dynamicCategories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition-all ${
                selectedCategory === cat
                  ? 'bg-stone-900 text-white shadow-md'
                  : 'bg-white text-stone-600 border border-stone-200 hover:border-stone-400'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" size={18} />
          <input
            type="text"
            placeholder="메뉴명 검색..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-xl border border-stone-200 bg-white py-2 pl-10 pr-4 text-sm focus:border-stone-900 focus:outline-none focus:ring-1 focus:ring-stone-900"
          />
        </div>
      </div>

      {/* Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filteredRecipes.map((recipe, index) => (
          <motion.div
            key={recipe.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
          >
            <Link
              to={`/menu/${recipe.id}`}
              className="group block rounded-2xl border border-stone-200 bg-white p-5 transition-all hover:border-stone-900 hover:shadow-lg"
            >
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <span className={`inline-block rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${getCategoryColor(recipe.category)}`}>
                    {recipe.category}
                  </span>
                  <h3 className="text-lg font-bold leading-tight group-hover:text-stone-900">
                    {recipe.menu}
                  </h3>
                  <div className="flex items-center gap-2">
                    <span className={`text-xs font-medium ${recipe.temp_type === 'hot' ? 'text-red-500' : 'text-blue-500'}`}>
                      {recipe.temp_type.toUpperCase()}
                    </span>
                    {recipe.is_temp_only === 'Y' && (
                      <span className="text-[10px] text-stone-400 font-medium">(단일 온도)</span>
                    )}
                  </div>
                </div>
                <div className="rounded-full bg-stone-50 p-2 text-stone-400 transition-colors group-hover:bg-stone-900 group-hover:text-white">
                  <ChevronRight size={20} />
                </div>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>

      {filteredRecipes.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20 text-stone-400">
          <Filter size={48} strokeWidth={1} className="mb-4" />
          <p>검색 결과가 없습니다.</p>
        </div>
      )}
    </div>
  );
};

export default Home;
