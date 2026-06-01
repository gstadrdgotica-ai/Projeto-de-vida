/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { supabaseClient, isSupabaseConfigured } from './supabaseClient';
import { Goal, GoalProgress } from './types';

const LOCAL_GOALS_KEY = 'meta_pessoais_goals';
const LOCAL_PROGRESS_KEY = 'meta_pessoais_progress';

// Helper to get local data
const getLocalGoals = (): Goal[] => {
  const data = localStorage.getItem(LOCAL_GOALS_KEY);
  return data ? JSON.parse(data) : [];
};

const setLocalGoals = (goals: Goal[]) => {
  localStorage.setItem(LOCAL_GOALS_KEY, JSON.stringify(goals));
};

const getLocalProgress = (): GoalProgress[] => {
  const data = localStorage.getItem(LOCAL_PROGRESS_KEY);
  return data ? JSON.parse(data) : [];
};

const setLocalProgress = (progress: GoalProgress[]) => {
  localStorage.setItem(LOCAL_PROGRESS_KEY, JSON.stringify(progress));
};

// Initial data if user has none
const INITIAL_GOALS: Goal[] = [
  {
    id: 'goal-1',
    title: 'Ir à Academia / Exercício',
    description: 'Manter a saúde física ativa treinando pelo menos 4 vezes na semana.',
    category: 'Fitness',
    target_type: 'numeric',
    target_value: 120, // 120 dias ou vezes
    current_value: 45,
    unit: 'treinos',
    frequency: 'weekly',
    start_date: '2026-01-01',
    end_date: '2026-12-31',
    created_at: new Date('2026-01-01T08:00:00Z').toISOString(),
    updated_at: new Date('2026-06-01T15:00:00Z').toISOString(),
    status: 'active',
  },
  {
    id: 'goal-2',
    title: 'Ler Livros',
    description: 'Aprimorar conhecimento lendo livros de desenvolvimento pessoal e ficção.',
    category: 'Studies',
    target_type: 'numeric',
    target_value: 12,
    current_value: 5,
    unit: 'livros',
    frequency: 'monthly',
    start_date: '2026-01-01',
    end_date: '2026-12-31',
    created_at: new Date('2026-01-01T08:30:00Z').toISOString(),
    updated_at: new Date('2026-05-25T18:00:00Z').toISOString(),
    status: 'active',
  },
  {
    id: 'goal-3',
    title: 'Beber Água Regularmente',
    description: 'Consumir pelo menos 2 litros de água todos os dias.',
    category: 'Health',
    target_type: 'boolean',
    target_value: 30, // 30 dias de consistência
    current_value: 18,
    unit: 'dias',
    frequency: 'daily',
    start_date: '2026-05-15',
    end_date: '2026-06-15',
    created_at: new Date('2026-05-15T09:00:00Z').toISOString(),
    updated_at: new Date('2026-06-01T20:00:00Z').toISOString(),
    status: 'active',
  },
  {
    id: 'goal-4',
    title: 'Economizar Dinheiro',
    description: 'Guardar uma fatia do salário todo mês para criar reserva de emergência.',
    category: 'Finance',
    target_type: 'numeric',
    target_value: 5000,
    current_value: 2300,
    unit: 'R$',
    frequency: 'monthly',
    start_date: '2026-01-01',
    end_date: '2026-12-31',
    created_at: new Date('2026-01-02T10:00:00Z').toISOString(),
    updated_at: new Date('2026-06-01T14:30:00Z').toISOString(),
    status: 'active',
  }
];

const INITIAL_PROGRESS: GoalProgress[] = [
  {
    id: 'p-1',
    goal_id: 'goal-1',
    value: 1,
    date: '2026-05-28',
    comment: 'Treino de perna puxado!',
    created_at: new Date('2026-05-28T19:00:00Z').toISOString(),
  },
  {
    id: 'p-2',
    goal_id: 'goal-1',
    value: 1,
    date: '2026-05-29',
    comment: 'Treino aeróbico moderado na esteira.',
    created_at: new Date('2026-05-29T18:30:00Z').toISOString(),
  },
  {
    id: 'p-3',
    goal_id: 'goal-1',
    value: 1,
    date: '2026-06-01',
    comment: 'Treino de costas e bíceps.',
    created_at: new Date('2026-06-01T15:00:00Z').toISOString(),
  },
  {
    id: 'p-4',
    goal_id: 'goal-2',
    value: 1,
    date: '2026-05-20',
    comment: 'Terminei de ler "Hábitos Atômicos" de James Clear.',
    created_at: new Date('2026-05-20T21:00:00Z').toISOString(),
  },
  {
    id: 'p-5',
    goal_id: 'goal-3',
    value: 1,
    date: '2026-05-31',
    comment: 'Meta diária atingida - 2.5L de água',
    created_at: new Date('2026-05-31T20:00:00Z').toISOString(),
  },
  {
    id: 'p-6',
    goal_id: 'goal-3',
    value: 1,
    date: '2026-06-01',
    comment: 'Bebi 2L perfeitamente ao longo do dia comercial.',
    created_at: new Date('2026-06-01T20:30:00Z').toISOString(),
  },
  {
    id: 'p-7',
    goal_id: 'goal-4',
    value: 300,
    date: '2026-06-01',
    comment: 'R$ 300 depositados na poupança.',
    created_at: new Date('2026-06-01T14:30:00Z').toISOString(),
  }
];

// Initialize local storage if empty
export const initializeDataIfEmpty = () => {
  if (!localStorage.getItem(LOCAL_GOALS_KEY)) {
    setLocalGoals(INITIAL_GOALS);
  }
  if (!localStorage.getItem(LOCAL_PROGRESS_KEY)) {
    setLocalProgress(INITIAL_PROGRESS);
  }
};

export const goalService = {
  /**
   * Fetch all goals
   */
  async getGoals(): Promise<{ data: Goal[]; fromSupabase: boolean; error?: string }> {
    initializeDataIfEmpty();

    if (isSupabaseConfigured() && supabaseClient) {
      try {
        const { data, error } = await supabaseClient
          .from('goals')
          .select('*')
          .order('created_at', { ascending: false });

        if (error) throw error;
        
        if (data) {
          // Keep local storage synchronized
          setLocalGoals(data as Goal[]);
          return { data: data as Goal[], fromSupabase: true };
        }
      } catch (err: any) {
        console.warn('Falha ao conectar com o Supabase. Utilizando dados locais.', err);
        return { data: getLocalGoals(), fromSupabase: false, error: err.message };
      }
    }

    return { data: getLocalGoals(), fromSupabase: false };
  },

  /**
   * Add a new goal
   */
  async createGoal(goal: Omit<Goal, 'id' | 'created_at' | 'updated_at' | 'current_value'>): Promise<{ data: Goal; success: boolean; error?: string }> {
    const id = typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `g-${Math.round(Math.random() * 100000)}`;
    const now = new Date().toISOString();
    
    const newGoal: Goal = {
      ...goal,
      id,
      current_value: 0,
      created_at: now,
      updated_at: now,
    };

    // Update locally first
    const currentGoals = getLocalGoals();
    currentGoals.unshift(newGoal);
    setLocalGoals(currentGoals);

    if (isSupabaseConfigured() && supabaseClient) {
      try {
        const { data, error } = await supabaseClient
          .from('goals')
          .insert({
            id: newGoal.id,
            title: newGoal.title,
            description: newGoal.description,
            category: newGoal.category,
            target_type: newGoal.target_type,
            target_value: newGoal.target_value,
            current_value: newGoal.current_value,
            unit: newGoal.unit,
            frequency: newGoal.frequency,
            start_date: newGoal.start_date,
            end_date: newGoal.end_date,
            status: newGoal.status,
            created_at: newGoal.created_at,
            updated_at: newGoal.updated_at,
          })
          .select();

        if (error) throw error;
        if (data && data[0]) {
          return { data: data[0] as Goal, success: true };
        }
      } catch (err: any) {
        console.error('Erro ao salvar nova meta no Supabase. Atualizado apenas localmente.', err);
        return { data: newGoal, success: false, error: err.message };
      }
    }

    return { data: newGoal, success: true };
  },

  /**
   * Update a goal's property
   */
  async updateGoal(id: string, updates: Partial<Goal>): Promise<{ data: Goal | null; success: boolean; error?: string }> {
    const goals = getLocalGoals();
    const index = goals.findIndex((g) => g.id === id);
    if (index === -1) {
      return { data: null, success: false, error: 'Metas não encontradas localmente.' };
    }

    const updatedGoal = {
      ...goals[index],
      ...updates,
      updated_at: new Date().toISOString(),
    };

    goals[index] = updatedGoal;
    setLocalGoals(goals);

    if (isSupabaseConfigured() && supabaseClient) {
      try {
        const { data, error } = await supabaseClient
          .from('goals')
          .update({
            ...updates,
            updated_at: updatedGoal.updated_at,
          })
          .eq('id', id)
          .select();

        if (error) throw error;
        if (data && data[0]) {
          return { data: data[0] as Goal, success: true };
        }
      } catch (err: any) {
        console.error('Erro ao atualizar meta no Supabase.', err);
        return { data: updatedGoal, success: false, error: err.message };
      }
    }

    return { data: updatedGoal, success: true };
  },

  /**
   * Delete a goal
   */
  async deleteGoal(id: string): Promise<{ success: boolean; error?: string }> {
    // Local delete
    const goals = getLocalGoals().filter((g) => g.id !== id);
    setLocalGoals(goals);

    const progress = getLocalProgress().filter((p) => p.goal_id !== id);
    setLocalProgress(progress);

    if (isSupabaseConfigured() && supabaseClient) {
      try {
        const { error } = await supabaseClient
          .from('goals')
          .delete()
          .eq('id', id);

        if (error) throw error;
        return { success: true };
      } catch (err: any) {
        console.error('Erro ao deletar meta no Supabase.', err);
        return { success: false, error: err.message };
      }
    }

    return { success: true };
  },

  /**
   * Fetch progress checklists/logs for a goal
   */
  async getProgress(goalId?: string): Promise<{ data: GoalProgress[]; fromSupabase: boolean; error?: string }> {
    initializeDataIfEmpty();

    if (isSupabaseConfigured() && supabaseClient) {
      try {
        let query = supabaseClient.from('goal_progress').select('*');
        if (goalId) {
          query = query.eq('goal_id', goalId);
        }
        const { data, error } = await query.order('created_at', { ascending: false });

        if (error) throw error;
        if (data) {
          // Synchronize locally list
          const supabaseProgs = data as GoalProgress[];
          const localProgs = getLocalProgress();
          const filteredLocal = goalId ? localProgs.filter(p => p.goal_id !== goalId) : [];
          setLocalProgress([...filteredLocal, ...supabaseProgs]);

          return { data: supabaseProgs, fromSupabase: true };
        }
      } catch (err: any) {
        console.warn('Erro ao obter checkpoints do Supabase. Usando dados locais.', err);
        const local = getLocalProgress();
        return { 
          data: goalId ? local.filter((p) => p.goal_id === goalId) : local, 
          fromSupabase: false, 
          error: err.message 
        };
      }
    }

    const local = getLocalProgress();
    return { data: goalId ? local.filter((p) => p.goal_id === goalId) : local, fromSupabase: false };
  },

  /**
   * Add a new check-in/progress point for a goal
   */
  async addProgress(progress: Omit<GoalProgress, 'id' | 'created_at'>): Promise<{ data: GoalProgress; success: boolean; error?: string }> {
    const id = typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `p-${Math.round(Math.random() * 100000)}`;
    const now = new Date().toISOString();

    const newProgress: GoalProgress = {
      ...progress,
      id,
      created_at: now,
    };

    // Save locally
    const currentProgress = getLocalProgress();
    currentProgress.unshift(newProgress);
    setLocalProgress(currentProgress);

    // Update goals' current value locally
    const goals = getLocalGoals();
    const gIndex = goals.findIndex((g) => g.id === progress.goal_id);
    let updatedCurrentValue = 0;
    if (gIndex !== -1) {
      updatedCurrentValue = Number(goals[gIndex].current_value) + Number(progress.value);
      goals[gIndex].current_value = updatedCurrentValue;
      goals[gIndex].updated_at = now;
      if (updatedCurrentValue >= goals[gIndex].target_value) {
        goals[gIndex].status = 'completed';
      }
      setLocalGoals(goals);
    }

    if (isSupabaseConfigured() && supabaseClient) {
      try {
        // First insert progress
        const { data: pData, error: pError } = await supabaseClient
          .from('goal_progress')
          .insert({
            id: newProgress.id,
            goal_id: newProgress.goal_id,
            value: newProgress.value,
            date: newProgress.date,
            comment: newProgress.comment,
            created_at: newProgress.created_at,
          })
          .select();

        if (pError) throw pError;

        // Then update goal value in Supabase
        const statusUpdate = updatedCurrentValue >= (goals[gIndex]?.target_value || 0) ? 'completed' : 'active';
        await supabaseClient
          .from('goals')
          .update({
            current_value: updatedCurrentValue,
            status: statusUpdate,
            updated_at: now,
          })
          .eq('id', progress.goal_id);

        if (pData && pData[0]) {
          return { data: pData[0] as GoalProgress, success: true };
        }
      } catch (err: any) {
        console.error('Erro ao salvar progresso no Supabase.', err);
        return { data: newProgress, success: false, error: err.message };
      }
    }

    return { data: newProgress, success: true };
  },

  /**
   * Delete a progress item
   */
  async deleteProgress(progressId: string, goalId: string, value: number): Promise<{ success: boolean; error?: string }> {
    // Delete progress item locally
    const currentProgress = getLocalProgress().filter((p) => p.id !== progressId);
    setLocalProgress(currentProgress);

    // Revert goal current value local
    const goals = getLocalGoals();
    const gIndex = goals.findIndex((g) => g.id === goalId);
    let updatedCurrentValue = 0;
    const now = new Date().toISOString();
    if (gIndex !== -1) {
      updatedCurrentValue = Math.max(0, Number(goals[gIndex].current_value) - Number(value));
      goals[gIndex].current_value = updatedCurrentValue;
      goals[gIndex].updated_at = now;
      if (updatedCurrentValue < goals[gIndex].target_value && goals[gIndex].status === 'completed') {
        goals[gIndex].status = 'active';
      }
      setLocalGoals(goals);
    }

    if (isSupabaseConfigured() && supabaseClient) {
      try {
        const { error } = await supabaseClient
          .from('goal_progress')
          .delete()
          .eq('id', progressId);

        if (error) throw error;

        // Revert goal values in Supabase
        const statusUpdate = updatedCurrentValue < (goals[gIndex]?.target_value || 0) ? 'active' : 'completed';
        await supabaseClient
          .from('goals')
          .update({
            current_value: updatedCurrentValue,
            status: statusUpdate,
            updated_at: now,
          })
          .eq('id', goalId);

        return { success: true };
      } catch (err: any) {
        console.error('Erro ao deletar progresso no Supabase.', err);
        return { success: false, error: err.message };
      }
    }

    return { success: true };
  },

  /**
   * Re-synchronize localStorage to Supabase once connected (Bulk Upload)
   */
  async syncLocalToCloud(): Promise<{ success: boolean; insertedCount: number; error?: string }> {
    if (!isSupabaseConfigured() || !supabaseClient) {
      return { success: false, insertedCount: 0, error: 'Supabase não configurado.' };
    }

    try {
      const localGoals = getLocalGoals();
      const localProgress = getLocalProgress();

      if (localGoals.length === 0) {
        return { success: true, insertedCount: 0 };
      }

      // Fetch cloud goals first to avoid duplicates
      const { data: cloudGoals, error: gError } = await supabaseClient
        .from('goals')
        .select('id');

      if (gError) throw gError;
      const cloudGoalIds = new Set((cloudGoals || []).map((g) => g.id));

      let insertedCount = 0;

      // Filter local goals that are not in cloud
      const goalsToInsert = localGoals.filter((g) => !cloudGoalIds.has(g.id));
      if (goalsToInsert.length > 0) {
        const { error: insertGError } = await supabaseClient
          .from('goals')
          .insert(goalsToInsert.map(g => ({
            id: g.id,
            title: g.title,
            description: g.description,
            category: g.category,
            target_type: g.target_type,
            target_value: g.target_value,
            current_value: g.current_value,
            unit: g.unit,
            frequency: g.frequency,
            start_date: g.start_date,
            end_date: g.end_date,
            status: g.status,
            created_at: g.created_at,
            updated_at: g.updated_at,
          })));

        if (insertGError) throw insertGError;
        insertedCount += goalsToInsert.length;
      }

      // Fetch cloud progress logs to avoid duplicates
      const { data: cloudProgs, error: pError } = await supabaseClient
        .from('goal_progress')
        .select('id');

      if (pError) throw pError;
      const cloudPIds = new Set((cloudProgs || []).map((p) => p.id));

      const progsToInsert = localProgress.filter((p) => !cloudPIds.has(p.id) && localGoals.some(g => g.id === p.goal_id));
      if (progsToInsert.length > 0) {
        const { error: insertPError } = await supabaseClient
          .from('goal_progress')
          .insert(progsToInsert.map(p => ({
            id: p.id,
            goal_id: p.goal_id,
            value: p.value,
            date: p.date,
            comment: p.comment,
            created_at: p.created_at,
          })));

        if (insertPError) throw insertPError;
        insertedCount += progsToInsert.length;
      }

      return { success: true, insertedCount };
    } catch (err: any) {
      console.error('Falha de sincronização em lote.', err);
      return { success: false, insertedCount: 0, error: err.message };
    }
  }
};
