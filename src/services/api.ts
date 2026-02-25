import { Recipe } from '../types';
import { supabase } from './supabase';

export const api = {
  async getRecipes(): Promise<Recipe[]> {
    const { data, error } = await supabase
      .from('recipes')
      .select('*')
      .order('menu', { ascending: true });

    if (error) {
      console.error('Error fetching recipes:', error);
      throw error;
    }
    return data || [];
  },

  async getRecipe(id: string): Promise<Recipe> {
    const { data, error } = await supabase
      .from('recipes')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      console.error('Error fetching recipe:', error);
      throw error;
    }
    return data;
  },

  async saveRecipe(recipe: Recipe): Promise<void> {
    const { error } = await supabase
      .from('recipes')
      .upsert(recipe);

    if (error) {
      console.error('Error saving recipe:', error);
      throw error;
    }
  },

  async deleteRecipe(id: string): Promise<{ success: boolean; id: string; changes: number }> {
    const { error, count } = await supabase
      .from('recipes')
      .delete({ count: 'exact' })
      .eq('id', id);

    if (error) {
      console.error('Error deleting recipe:', error);
      throw error;
    }
    return { success: true, id, changes: count || 1 };
  },

  async bulkDeleteRecipes(ids: string[]): Promise<{ success: boolean; count: number; changes: number }> {
    const { error, count } = await supabase
      .from('recipes')
      .delete({ count: 'exact' })
      .in('id', ids);

    if (error) {
      console.error('Error bulk deleting recipes:', error);
      throw error;
    }
    return { success: true, count: ids.length, changes: count || ids.length };
  },

  async importRecipes(recipes: Partial<Recipe>[]): Promise<{ count: number }> {
    // Some IDs might be empty or missing in import, we let DB handle generic ones or uuid if missing.
    // Ensure we don't pass empty string for uuid to avoid type errors in DB.
    const cleanRecipes = recipes.map(r => {
      const { id, ...rest } = r;
      if (!id || id.trim() === '') {
        return rest;
      }
      return r;
    });

    const { error, count } = await supabase
      .from('recipes')
      .insert(cleanRecipes)
      .select('id');

    if (error) {
      console.error('Error importing recipes:', error);
      throw error;
    }
    return { count: count || recipes.length };
  }
};
