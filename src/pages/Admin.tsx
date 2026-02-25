import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Recipe, Category } from '../types';
import { Plus, Trash2, Edit2, Upload, Download, Save, X, FileSpreadsheet } from 'lucide-react';
import Papa from 'papaparse';
import { motion, AnimatePresence } from 'motion/react';
import { supabase } from '../services/supabase';
import { useNavigate } from 'react-router-dom';

const categories: Category[] = ['커피', '티', '에이드', '프라페', '스무디', '한방차', '기타'];

const Admin: React.FC = () => {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [currentRecipe, setCurrentRecipe] = useState<Partial<Recipe>>({});
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Confirmation Modal State
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
  }>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => { },
  });

  const navigate = useNavigate();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        navigate('/login');
      } else {
        fetchRecipes();
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        navigate('/login');
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  const fetchRecipes = async () => {
    setLoading(true);
    try {
      const data = await api.getRecipes();
      setRecipes(data);
      setSelectedIds(new Set());
    } catch (error) {
      console.error('Failed to fetch recipes:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!currentRecipe.menu || !currentRecipe.category) {
      alert('메뉴명과 카테고리는 필수입니다.');
      return;
    }

    const recipeToSave = {
      ...currentRecipe,
      id: currentRecipe.id || Math.random().toString(36).substr(2, 9),
    } as Recipe;

    try {
      await api.saveRecipe(recipeToSave);
      setIsEditing(false);
      setCurrentRecipe({});
      fetchRecipes();
    } catch (error) {
      alert('저장 실패');
    }
  };

  const handleDelete = (id: string) => {
    setConfirmModal({
      isOpen: true,
      title: '메뉴 삭제',
      message: '정말 이 메뉴를 삭제하시겠습니까?',
      onConfirm: async () => {
        try {
          const result = await api.deleteRecipe(id);
          if (result.changes === 0) {
            alert('삭제된 항목이 없습니다. (ID: ' + id + ')');
          }
          fetchRecipes();
          setConfirmModal(prev => ({ ...prev, isOpen: false }));
        } catch (error) {
          alert('삭제 실패');
        }
      }
    });
  };

  const handleBulkDelete = () => {
    if (selectedIds.size === 0) return;

    setConfirmModal({
      isOpen: true,
      title: '복수 삭제',
      message: `선택한 ${selectedIds.size}개의 메뉴를 삭제하시겠습니까?`,
      onConfirm: async () => {
        try {
          const result = await api.bulkDeleteRecipes(Array.from(selectedIds));
          if (result.changes === 0) {
            alert('삭제된 항목이 없습니다.');
          } else if (result.changes < selectedIds.size) {
            alert(`${selectedIds.size}개 중 ${result.changes}개만 삭제되었습니다.`);
          }
          fetchRecipes();
          setConfirmModal(prev => ({ ...prev, isOpen: false }));
        } catch (error) {
          alert('복수 삭제 실패');
        }
      }
    });
  };

  const toggleSelect = (id: string) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedIds(newSelected);
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === recipes.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(recipes.map(r => r.id)));
    }
  };

  const handleCsvUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: async (results) => {
        try {
          await api.importRecipes(results.data as Partial<Recipe>[]);
          alert(`${results.data.length}개의 메뉴를 가져왔습니다.`);
          fetchRecipes();
        } catch (error) {
          alert('CSV 가져오기 실패');
        }
      },
    });
  };

  const downloadTemplate = () => {
    const template = [
      {
        category: '커피',
        menu: '예시 메뉴',
        is_temp_only: 'N',
        temp_type: 'ice',
        liquid_base: '우유 180ml',
        espresso: '2',
        syrup: '바닐라 3',
        flavor_base: '',
        powder: '',
        topping: '',
        special: '',
        instructions: '1. 얼음을 넣는다\n2. 우유를 붓는다'
      }
    ];
    const csv = Papa.unparse(template);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'recipe_template.csv';
    link.click();
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">데이터 관리</h1>
        <div className="flex flex-wrap gap-2">
          {selectedIds.size > 0 && (
            <button
              onClick={handleBulkDelete}
              className="flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
            >
              <Trash2 size={18} />
              {selectedIds.size}개 삭제
            </button>
          )}
          <button
            onClick={downloadTemplate}
            className="flex items-center gap-2 rounded-xl border border-stone-200 bg-white px-4 py-2 text-sm font-medium hover:bg-stone-50"
          >
            <Download size={18} />
            템플릿 다운로드
          </button>
          <label className="flex cursor-pointer items-center gap-2 rounded-xl bg-stone-900 px-4 py-2 text-sm font-medium text-white hover:bg-stone-800">
            <Upload size={18} />
            CSV 가져오기
            <input type="file" accept=".csv" className="hidden" onChange={handleCsvUpload} />
          </label>
          <button
            onClick={() => {
              setCurrentRecipe({ category: '커피', temp_type: 'ice', is_temp_only: 'N' });
              setIsEditing(true);
            }}
            className="flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
          >
            <Plus size={18} />
            메뉴 추가
          </button>
        </div>
      </div>

      {/* Recipe Table */}
      <div className="rounded-3xl border border-stone-200 bg-white overflow-x-auto shadow-sm">
        <table className="w-full text-left text-sm whitespace-nowrap sm:whitespace-normal">
          <thead className="bg-stone-50 text-stone-500 uppercase text-[10px] font-bold tracking-wider">
            <tr>
              <th className="px-6 py-4 w-10">
                <input
                  type="checkbox"
                  checked={recipes.length > 0 && selectedIds.size === recipes.length}
                  onChange={toggleSelectAll}
                  className="rounded border-stone-300 text-stone-900 focus:ring-stone-900"
                />
              </th>
              <th className="px-6 py-4">카테고리</th>
              <th className="px-6 py-4">메뉴명</th>
              <th className="px-6 py-4">온도</th>
              <th className="px-6 py-4 text-right">관리</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {loading ? (
              <tr><td colSpan={5} className="px-6 py-10 text-center text-stone-400">로딩 중...</td></tr>
            ) : recipes.length === 0 ? (
              <tr><td colSpan={5} className="px-6 py-10 text-center text-stone-400">등록된 메뉴가 없습니다.</td></tr>
            ) : (
              recipes.map((recipe) => (
                <tr key={recipe.id} className={`hover:bg-stone-50 transition-colors ${selectedIds.has(recipe.id) ? 'bg-stone-50' : ''}`}>
                  <td className="px-6 py-4">
                    <input
                      type="checkbox"
                      checked={selectedIds.has(recipe.id)}
                      onChange={() => toggleSelect(recipe.id)}
                      className="rounded border-stone-300 text-stone-900 focus:ring-stone-900"
                    />
                  </td>
                  <td className="px-6 py-4">
                    <span className="rounded-md bg-stone-100 px-2 py-0.5 text-[10px] font-bold text-stone-500">
                      {recipe.category}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-medium">{recipe.menu}</td>
                  <td className="px-6 py-4 uppercase text-xs font-bold text-stone-400">{recipe.temp_type}</td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => {
                          setCurrentRecipe(recipe);
                          setIsEditing(true);
                        }}
                        className="p-2 text-stone-400 hover:text-stone-900"
                      >
                        <Edit2 size={18} />
                      </button>
                      <button
                        onClick={() => handleDelete(recipe.id)}
                        className="p-2 text-stone-400 hover:text-red-600"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Edit Modal */}
      <AnimatePresence>
        {isEditing && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-2xl rounded-3xl bg-white p-8 shadow-2xl max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-bold">{currentRecipe.id ? '메뉴 수정' : '새 메뉴 추가'}</h2>
                <button onClick={() => setIsEditing(false)} className="text-stone-400 hover:text-stone-900">
                  <X size={24} />
                </button>
              </div>

              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-stone-400 uppercase">카테고리</label>
                  <select
                    value={currentRecipe.category}
                    onChange={(e) => setCurrentRecipe({ ...currentRecipe, category: e.target.value as Category })}
                    className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-2 focus:border-stone-900 focus:outline-none"
                  >
                    {categories.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-stone-400 uppercase">메뉴명</label>
                  <input
                    type="text"
                    value={currentRecipe.menu || ''}
                    onChange={(e) => setCurrentRecipe({ ...currentRecipe, menu: e.target.value })}
                    className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-2 focus:border-stone-900 focus:outline-none"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-stone-400 uppercase">온도 타입</label>
                  <select
                    value={currentRecipe.temp_type}
                    onChange={(e) => setCurrentRecipe({ ...currentRecipe, temp_type: e.target.value as 'hot' | 'ice' })}
                    className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-2 focus:border-stone-900 focus:outline-none"
                  >
                    <option value="ice">ICE</option>
                    <option value="hot">HOT</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-stone-400 uppercase">단일 온도 여부</label>
                  <select
                    value={currentRecipe.is_temp_only}
                    onChange={(e) => setCurrentRecipe({ ...currentRecipe, is_temp_only: e.target.value as 'Y' | 'N' })}
                    className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-2 focus:border-stone-900 focus:outline-none"
                  >
                    <option value="N">아니오 (HOT/ICE 둘 다 있음)</option>
                    <option value="Y">예 (한 가지 온도만 있음)</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-stone-400 uppercase">액체 베이스</label>
                  <input
                    type="text"
                    value={currentRecipe.liquid_base || ''}
                    onChange={(e) => setCurrentRecipe({ ...currentRecipe, liquid_base: e.target.value })}
                    className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-2 focus:border-stone-900 focus:outline-none"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-stone-400 uppercase">에스프레소 샷</label>
                  <input
                    type="text"
                    value={currentRecipe.espresso || ''}
                    onChange={(e) => setCurrentRecipe({ ...currentRecipe, espresso: e.target.value })}
                    className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-2 focus:border-stone-900 focus:outline-none"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-stone-400 uppercase">시럽</label>
                  <input
                    type="text"
                    value={currentRecipe.syrup || ''}
                    onChange={(e) => setCurrentRecipe({ ...currentRecipe, syrup: e.target.value })}
                    className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-2 focus:border-stone-900 focus:outline-none"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-stone-400 uppercase">플레이버 베이스</label>
                  <input
                    type="text"
                    value={currentRecipe.flavor_base || ''}
                    onChange={(e) => setCurrentRecipe({ ...currentRecipe, flavor_base: e.target.value })}
                    className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-2 focus:border-stone-900 focus:outline-none"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-stone-400 uppercase">파우더</label>
                  <input
                    type="text"
                    value={currentRecipe.powder || ''}
                    onChange={(e) => setCurrentRecipe({ ...currentRecipe, powder: e.target.value })}
                    className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-2 focus:border-stone-900 focus:outline-none"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-stone-400 uppercase">토핑</label>
                  <input
                    type="text"
                    value={currentRecipe.topping || ''}
                    onChange={(e) => setCurrentRecipe({ ...currentRecipe, topping: e.target.value })}
                    className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-2 focus:border-stone-900 focus:outline-none"
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <label className="text-xs font-bold text-stone-400 uppercase">주의사항</label>
                  <input
                    type="text"
                    value={currentRecipe.special || ''}
                    onChange={(e) => setCurrentRecipe({ ...currentRecipe, special: e.target.value })}
                    className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-2 focus:border-stone-900 focus:outline-none"
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <label className="text-xs font-bold text-stone-400 uppercase">제조 순서</label>
                  <textarea
                    rows={4}
                    value={currentRecipe.instructions || ''}
                    onChange={(e) => setCurrentRecipe({ ...currentRecipe, instructions: e.target.value })}
                    className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-2 focus:border-stone-900 focus:outline-none"
                  />
                </div>
              </div>

              <div className="mt-8 flex gap-4">
                <button
                  onClick={() => setIsEditing(false)}
                  className="flex-1 rounded-2xl border-2 border-stone-200 py-4 font-bold text-stone-600"
                >
                  취소
                </button>
                <button
                  onClick={handleSave}
                  className="flex-1 rounded-2xl bg-stone-900 py-4 font-bold text-white shadow-lg"
                >
                  저장하기
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Confirmation Modal */}
      <AnimatePresence>
        {confirmModal.isOpen && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md rounded-3xl bg-white p-8 shadow-2xl"
            >
              <h2 className="text-2xl font-bold mb-4">{confirmModal.title}</h2>
              <p className="text-stone-500 mb-8">{confirmModal.message}</p>
              <div className="flex gap-4">
                <button
                  onClick={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))}
                  className="flex-1 rounded-2xl border-2 border-stone-200 py-4 font-bold text-stone-600 hover:bg-stone-50"
                >
                  취소
                </button>
                <button
                  onClick={confirmModal.onConfirm}
                  className="flex-1 rounded-2xl bg-red-600 py-4 font-bold text-white shadow-lg hover:bg-red-700"
                >
                  삭제하기
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Admin;
