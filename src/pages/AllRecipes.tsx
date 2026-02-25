import React, { useState, useEffect, useMemo } from 'react';
import { api } from '../services/api';
import { Recipe, Category } from '../types';
import { Loader2, Search, FileText, Edit2, X, Save } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const categories: Category[] = ['커피', '티', '에이드', '프라페', '스무디', '한방차', '기타'];

const AllRecipes: React.FC = () => {
    const [recipes, setRecipes] = useState<Recipe[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<string>('전체');
    const [editingRecipe, setEditingRecipe] = useState<Partial<Recipe> | null>(null);
    const [detailRecipe, setDetailRecipe] = useState<Recipe | null>(null);

    const fetchRecipes = () => {
        api.getRecipes().then(setRecipes).finally(() => setLoading(false));
    };

    useEffect(() => {
        fetchRecipes();
    }, []);

    const filterCategories = useMemo(() => {
        const cats = new Set(recipes.map(r => r.category));
        return ['전체', ...Array.from(cats).sort()];
    }, [recipes]);

    const filteredRecipes = useMemo(() => {
        return recipes.filter(recipe => {
            const matchSearch = recipe.menu.toLowerCase().includes(searchTerm.toLowerCase());
            const matchCat = selectedCategory === '전체' || recipe.category === selectedCategory;
            return matchSearch && matchCat;
        });
    }, [recipes, searchTerm, selectedCategory]);

    const handleSave = async () => {
        if (!editingRecipe || !editingRecipe.menu || !editingRecipe.category) {
            alert('메뉴명과 카테고리는 필수입니다.');
            return;
        }
        try {
            await api.saveRecipe(editingRecipe as Recipe);
            setEditingRecipe(null);
            fetchRecipes();
        } catch {
            alert('저장 실패');
        }
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center py-20">
                <Loader2 className="animate-spin text-stone-400" size={48} />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <section className="space-y-2">
                <h1 className="text-3xl font-bold tracking-tight">전체 레시피 보기</h1>
                <p className="text-stone-500">모든 레시피 상세 내용을 한눈에 확인하세요.</p>
            </section>

            {/* Filters */}
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between bg-white p-4 rounded-2xl border border-stone-200">
                <div className="flex flex-wrap gap-2">
                    {filterCategories.map((cat) => (
                        <button
                            key={cat}
                            onClick={() => setSelectedCategory(cat)}
                            className={`rounded-full px-4 py-1.5 text-sm font-medium transition-all ${selectedCategory === cat
                                ? 'bg-stone-900 text-white shadow-md'
                                : 'bg-stone-50 text-stone-600 hover:bg-stone-100'
                                } cursor-pointer`}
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
                        className="w-full rounded-xl border border-stone-200 bg-stone-50 py-2 pl-10 pr-4 text-sm focus:border-stone-900 focus:bg-white focus:outline-none focus:ring-1 focus:ring-stone-900 transition-colors"
                    />
                </div>
            </div>

            {/* Table (Desktop) */}
            <div className="hidden md:block overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-sm w-full">
                <table className="w-full text-left text-sm whitespace-normal break-keep">
                    <thead className="bg-stone-50 text-stone-500 border-b border-stone-200">
                        <tr>
                            <th className="px-3 py-3 font-bold">카테고리</th>
                            <th className="px-3 py-3 font-bold">메뉴명 (온도)</th>
                            <th className="px-3 py-3 font-bold">액체 베이스</th>
                            <th className="px-3 py-3 font-bold">에스프레소</th>
                            <th className="px-3 py-3 font-bold">시럽</th>
                            <th className="px-3 py-3 font-bold">파우더/기타</th>
                            <th className="px-3 py-3 font-bold">토핑</th>
                            <th className="px-3 py-3 w-14"></th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                        {filteredRecipes.map((recipe) => (
                            <tr key={recipe.id} className="hover:bg-stone-50 transition-colors">
                                <td className="px-3 py-2.5">
                                    <span className="inline-block rounded-md bg-stone-100 px-2 py-0.5 text-xs font-medium text-stone-600 whitespace-nowrap">
                                        {recipe.category}
                                    </span>
                                </td>
                                <td className="px-3 py-2.5">
                                    <div className="flex flex-row items-center gap-1.5">
                                        <span className="font-bold text-stone-900 whitespace-nowrap">{recipe.menu}</span>
                                        <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold whitespace-nowrap ${recipe.temp_type === 'hot'
                                            ? 'bg-red-50 text-red-500 border border-red-100'
                                            : 'bg-blue-50 text-blue-500 border border-blue-100'
                                            }`}>
                                            {recipe.temp_type.toUpperCase()}{recipe.is_temp_only === 'Y' ? ' only' : ''}
                                        </span>
                                    </div>
                                </td>
                                <td className="px-3 py-2.5 text-stone-600 text-xs">{recipe.liquid_base || '-'}</td>
                                <td className="px-3 py-2.5 text-stone-600 text-xs">{recipe.espresso ? `${recipe.espresso}샷` : '-'}</td>
                                <td className="px-3 py-2.5 text-stone-600 text-xs">{recipe.syrup || '-'}</td>
                                <td className="px-3 py-2.5 text-stone-600 text-xs">
                                    {[recipe.powder, recipe.flavor_base].filter(Boolean).join(' + ') || '-'}
                                </td>
                                <td className="px-3 py-2.5 text-stone-600 text-xs">{recipe.topping || '-'}</td>
                                <td className="px-2 py-2.5">
                                    <div className="flex items-center justify-end gap-0.5">
                                        <button
                                            onClick={() => setDetailRecipe(recipe)}
                                            className="p-1.5 rounded-md text-stone-400 hover:text-stone-900 hover:bg-stone-100 transition-colors cursor-pointer"
                                            title="상세 보기"
                                        >
                                            <FileText size={13} />
                                        </button>
                                        <button
                                            onClick={() => setEditingRecipe({ ...recipe })}
                                            className="p-1.5 rounded-md text-stone-400 hover:text-stone-900 hover:bg-stone-100 transition-colors cursor-pointer"
                                            title="편집"
                                        >
                                            <Edit2 size={13} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                        {filteredRecipes.length === 0 && (
                            <tr>
                                <td colSpan={8} className="px-6 py-12 text-center text-stone-400">
                                    조건에 맞는 레시피가 없습니다.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Card List (Mobile) */}
            <div className="grid grid-cols-1 gap-4 md:hidden">
                {filteredRecipes.map((recipe) => (
                    <div key={recipe.id} className="bg-white p-4 rounded-2xl border border-stone-200 shadow-sm flex flex-col gap-3">
                        <div className="flex justify-between items-start">
                            <div className="flex flex-col gap-1.5">
                                <span className="inline-block self-start rounded-md bg-stone-100 px-2 py-0.5 text-[10px] font-bold text-stone-600">
                                    {recipe.category}
                                </span>
                                <div className="flex items-center gap-1.5 mt-0.5">
                                    <span className="font-bold text-stone-900 text-base">{recipe.menu}</span>
                                    <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold whitespace-nowrap ${recipe.temp_type === 'hot'
                                        ? 'bg-red-50 text-red-500 border border-red-100'
                                        : 'bg-blue-50 text-blue-500 border border-blue-100'
                                        }`}>
                                        {recipe.temp_type.toUpperCase()}{recipe.is_temp_only === 'Y' ? ' only' : ''}
                                    </span>
                                </div>
                            </div>
                            <div className="flex items-center gap-1">
                                <button
                                    onClick={() => setDetailRecipe(recipe)}
                                    className="p-1.5 rounded-lg bg-stone-50 text-stone-500 hover:text-stone-900 transition-colors cursor-pointer"
                                >
                                    <FileText size={16} />
                                </button>
                                <button
                                    onClick={() => setEditingRecipe({ ...recipe })}
                                    className="p-1.5 rounded-lg bg-stone-50 text-stone-500 hover:text-stone-900 transition-colors cursor-pointer"
                                >
                                    <Edit2 size={16} />
                                </button>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2 mt-1">
                            {recipe.liquid_base && <div className="text-xs"><span className="text-stone-400 font-medium block text-[10px]">액체 베이스</span><span className="text-stone-700">{recipe.liquid_base}</span></div>}
                            {recipe.espresso && <div className="text-xs"><span className="text-stone-400 font-medium block text-[10px]">에스프레소</span><span className="text-stone-700">{recipe.espresso}샷</span></div>}
                            {recipe.syrup && <div className="text-xs"><span className="text-stone-400 font-medium block text-[10px]">시럽</span><span className="text-stone-700">{recipe.syrup}</span></div>}
                            {recipe.powder && <div className="text-xs"><span className="text-stone-400 font-medium block text-[10px]">파우더/기타</span><span className="text-stone-700">{recipe.powder}</span></div>}
                            {recipe.flavor_base && <div className="text-xs"><span className="text-stone-400 font-medium block text-[10px]">플레이버</span><span className="text-stone-700">{recipe.flavor_base}</span></div>}
                            {recipe.topping && <div className="text-xs col-span-2"><span className="text-stone-400 font-medium block text-[10px]">토핑</span><span className="text-stone-700">{recipe.topping}</span></div>}
                        </div>
                    </div>
                ))}
                {filteredRecipes.length === 0 && (
                    <div className="py-12 text-center text-stone-400 bg-white rounded-2xl border border-stone-200 shadow-sm">
                        조건에 맞는 레시피가 없습니다.
                    </div>
                )}
            </div>

            {/* Detail Modal */}
            <AnimatePresence>
                {detailRecipe && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm" onClick={() => setDetailRecipe(null)}>
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="w-full max-w-lg rounded-3xl bg-white p-8 shadow-2xl max-h-[85vh] overflow-y-auto"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="flex items-start justify-between mb-6">
                                <div>
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className="text-xs font-bold text-stone-400 uppercase">{detailRecipe.category}</span>
                                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${detailRecipe.temp_type === 'hot' ? 'bg-red-50 text-red-500 border border-red-100' : 'bg-blue-50 text-blue-500 border border-blue-100'}`}>
                                            {detailRecipe.temp_type.toUpperCase()}{detailRecipe.is_temp_only === 'Y' ? ' only' : ''}
                                        </span>
                                    </div>
                                    <h2 className="text-2xl font-black">{detailRecipe.menu}</h2>
                                </div>
                                <button onClick={() => setDetailRecipe(null)} className="text-stone-400 hover:text-stone-900 cursor-pointer p-1">
                                    <X size={22} />
                                </button>
                            </div>

                            {/* Instructions first */}
                            {detailRecipe.instructions && (
                                <div className="mb-6 p-4 rounded-2xl bg-stone-50 border border-stone-100">
                                    <p className="text-xs font-bold text-stone-400 uppercase tracking-wider mb-2">제조 순서</p>
                                    <p className="text-sm text-stone-700 leading-relaxed whitespace-pre-line">{detailRecipe.instructions}</p>
                                </div>
                            )}

                            {detailRecipe.special && (
                                <div className="mb-6 p-3 rounded-xl bg-amber-50 border border-amber-100">
                                    <p className="text-xs font-bold text-amber-600 uppercase tracking-wider mb-1">⚠ 주의사항</p>
                                    <p className="text-sm text-amber-800">{detailRecipe.special}</p>
                                </div>
                            )}

                            <div className="grid grid-cols-2 gap-3">
                                {[
                                    { label: '액체 베이스', value: detailRecipe.liquid_base },
                                    { label: '에스프레소', value: detailRecipe.espresso ? `${detailRecipe.espresso}샷` : null },
                                    { label: '시럽', value: detailRecipe.syrup },
                                    { label: '플레이버 베이스', value: detailRecipe.flavor_base },
                                    { label: '파우더', value: detailRecipe.powder },
                                    { label: '토핑', value: detailRecipe.topping },
                                ].filter(f => f.value).map(field => (
                                    <div key={field.label} className="p-3 rounded-xl bg-stone-50 border border-stone-100">
                                        <p className="text-[10px] font-bold text-stone-400 uppercase tracking-wider">{field.label}</p>
                                        <p className="text-sm font-medium text-stone-800 mt-0.5">{field.value}</p>
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Edit Modal */}
            <AnimatePresence>
                {editingRecipe && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="w-full max-w-2xl rounded-3xl bg-white p-8 shadow-2xl max-h-[90vh] overflow-y-auto"
                        >
                            <div className="flex items-center justify-between mb-8">
                                <h2 className="text-2xl font-bold">메뉴 수정</h2>
                                <button onClick={() => setEditingRecipe(null)} className="text-stone-400 hover:text-stone-900 cursor-pointer">
                                    <X size={24} />
                                </button>
                            </div>

                            <div className="grid gap-6 md:grid-cols-2">
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-stone-400 uppercase">카테고리</label>
                                    <select value={editingRecipe.category} onChange={(e) => setEditingRecipe({ ...editingRecipe, category: e.target.value as Category })} className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-2 focus:border-stone-900 focus:outline-none cursor-pointer">
                                        {categories.map(c => <option key={c} value={c}>{c}</option>)}
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-stone-400 uppercase">메뉴명</label>
                                    <input type="text" value={editingRecipe.menu || ''} onChange={(e) => setEditingRecipe({ ...editingRecipe, menu: e.target.value })} className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-2 focus:border-stone-900 focus:outline-none" />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-stone-400 uppercase">온도 타입</label>
                                    <select value={editingRecipe.temp_type} onChange={(e) => setEditingRecipe({ ...editingRecipe, temp_type: e.target.value as 'hot' | 'ice' })} className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-2 focus:border-stone-900 focus:outline-none cursor-pointer">
                                        <option value="ice">ICE</option>
                                        <option value="hot">HOT</option>
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-stone-400 uppercase">단일 온도 여부</label>
                                    <select value={editingRecipe.is_temp_only} onChange={(e) => setEditingRecipe({ ...editingRecipe, is_temp_only: e.target.value as 'Y' | 'N' })} className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-2 focus:border-stone-900 focus:outline-none cursor-pointer">
                                        <option value="N">아니오 (HOT/ICE 둘 다)</option>
                                        <option value="Y">예 (단일 온도)</option>
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-stone-400 uppercase">액체 베이스</label>
                                    <input type="text" value={editingRecipe.liquid_base || ''} onChange={(e) => setEditingRecipe({ ...editingRecipe, liquid_base: e.target.value })} className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-2 focus:border-stone-900 focus:outline-none" />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-stone-400 uppercase">에스프레소 샷</label>
                                    <input type="text" value={editingRecipe.espresso || ''} onChange={(e) => setEditingRecipe({ ...editingRecipe, espresso: e.target.value })} className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-2 focus:border-stone-900 focus:outline-none" />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-stone-400 uppercase">시럽</label>
                                    <input type="text" value={editingRecipe.syrup || ''} onChange={(e) => setEditingRecipe({ ...editingRecipe, syrup: e.target.value })} className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-2 focus:border-stone-900 focus:outline-none" />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-stone-400 uppercase">플레이버 베이스</label>
                                    <input type="text" value={editingRecipe.flavor_base || ''} onChange={(e) => setEditingRecipe({ ...editingRecipe, flavor_base: e.target.value })} className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-2 focus:border-stone-900 focus:outline-none" />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-stone-400 uppercase">파우더</label>
                                    <input type="text" value={editingRecipe.powder || ''} onChange={(e) => setEditingRecipe({ ...editingRecipe, powder: e.target.value })} className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-2 focus:border-stone-900 focus:outline-none" />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-stone-400 uppercase">토핑</label>
                                    <input type="text" value={editingRecipe.topping || ''} onChange={(e) => setEditingRecipe({ ...editingRecipe, topping: e.target.value })} className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-2 focus:border-stone-900 focus:outline-none" />
                                </div>
                                <div className="space-y-2 md:col-span-2">
                                    <label className="text-xs font-bold text-stone-400 uppercase">주의사항</label>
                                    <input type="text" value={editingRecipe.special || ''} onChange={(e) => setEditingRecipe({ ...editingRecipe, special: e.target.value })} className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-2 focus:border-stone-900 focus:outline-none" />
                                </div>
                                <div className="space-y-2 md:col-span-2">
                                    <label className="text-xs font-bold text-stone-400 uppercase">제조 순서</label>
                                    <textarea rows={4} value={editingRecipe.instructions || ''} onChange={(e) => setEditingRecipe({ ...editingRecipe, instructions: e.target.value })} className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-2 focus:border-stone-900 focus:outline-none" />
                                </div>
                            </div>

                            <div className="mt-8 flex gap-4">
                                <button onClick={() => setEditingRecipe(null)} className="flex-1 rounded-2xl border-2 border-stone-200 py-4 font-bold text-stone-600 hover:bg-stone-50 cursor-pointer">취소</button>
                                <button onClick={handleSave} className="flex-1 flex items-center justify-center gap-2 rounded-2xl bg-stone-900 py-4 font-bold text-white shadow-lg hover:bg-stone-800 cursor-pointer">
                                    <Save size={18} />저장하기
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default AllRecipes;
