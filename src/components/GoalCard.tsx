/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Goal, GoalProgress } from '../types';
import { goalService } from '../goalService';
import { 
  Trash2, 
  Plus, 
  Calendar, 
  Flame, 
  Target, 
  MessageSquare, 
  CheckCircle, 
  ChevronDown, 
  ChevronUp, 
  Activity, 
  Sparkles,
  ClipboardList
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface GoalCardProps {
  goal: Goal;
  onGoalUpdated: () => void;
  onGoalDeleted: () => void;
  onAddProgressSuccess?: (msg: string) => void;
}

const CATEGORY_COLORS = {
  Health: { bg: 'bg-teal-500/10', text: 'text-teal-400', border: 'border-teal-500/20', fill: '#0d9488' },
  Career: { bg: 'bg-indigo-500/10', text: 'text-indigo-400', border: 'border-indigo-500/20', fill: '#4f46e5' },
  Finance: { bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/20', fill: '#059669' },
  Studies: { bg: 'bg-blue-500/10', text: 'text-blue-400', border: 'border-blue-500/20', fill: '#2563eb' },
  Relationships: { bg: 'bg-rose-500/10', text: 'text-rose-400', border: 'border-rose-500/20', fill: '#e11d48' },
  Personal: { bg: 'bg-amber-500/10', text: 'text-amber-400', border: 'border-amber-500/20', fill: '#d97706' },
  Fitness: { bg: 'bg-purple-500/10', text: 'text-purple-400', border: 'border-purple-500/20', fill: '#9333ea' },
};

const FREQUENCY_LABELS = {
  daily: 'Diário',
  weekly: 'Semanal',
  monthly: 'Mensal',
  'one-time': 'Meta Única',
};

export default function GoalCard({ goal, onGoalUpdated, onGoalDeleted, onAddProgressSuccess }: GoalCardProps) {
  const [showHistory, setShowHistory] = useState(false);
  const [history, setHistory] = useState<GoalProgress[]>([]);
  const [checkInValue, setCheckInValue] = useState<number>(goal.target_type === 'boolean' ? 1 : 1);
  const [checkInComment, setCheckInComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const colors = CATEGORY_COLORS[goal.category] || CATEGORY_COLORS.Personal;
  const percentage = Math.min(100, Math.round((goal.current_value / goal.target_value) * 100));

  // Determine if it was checked today
  const [checkedToday, setCheckedToday] = useState(false);

  useEffect(() => {
    if (showHistory) {
      loadHistory();
    }
  }, [showHistory, goal.id]);

  const loadHistory = async () => {
    setLoadingHistory(true);
    try {
      const res = await goalService.getProgress(goal.id);
      setHistory(res.data);
      
      // Check if there is a record for today
      const todayISO = new Date().toISOString().split('T')[0];
      const hasTodayCheckin = res.data.some(p => p.date === todayISO);
      setCheckedToday(hasTodayCheckin);
    } catch {
      // Ignore
    } finally {
      setLoadingHistory(false);
    }
  };

  // Run on mount to check today's status quietly
  useEffect(() => {
    const fetchQuickStatus = async () => {
      try {
        const res = await goalService.getProgress(goal.id);
        const todayISO = new Date().toISOString().split('T')[0];
        setCheckedToday(res.data.some(p => p.date === todayISO));
      } catch {
        // Safe
      }
    };
    fetchQuickStatus();
  }, [goal.id, goal.current_value]);

  const handleCheckIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (checkInValue <= 0) return;
    setSubmitting(true);

    try {
      const todayISO = new Date().toISOString().split('T')[0];
      const res = await goalService.addProgress({
        goal_id: goal.id,
        value: Number(checkInValue),
        date: todayISO,
        comment: checkInComment.trim() || undefined,
      });

      if (res.success) {
        setCheckInComment('');
        if (goal.target_type === 'numeric') {
          setCheckInValue(1);
        }
        onGoalUpdated();
        await loadHistory();
        if (onAddProgressSuccess) {
          onAddProgressSuccess(`Check-in de +${checkInValue} ${goal.unit} adicionado com sucesso!`);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteProgress = async (id: string, value: number) => {
    setDeletingId(id);
    try {
      const res = await goalService.deleteProgress(id, goal.id, value);
      if (res.success) {
        onGoalUpdated();
        await loadHistory();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setDeletingId(null);
    }
  };

  const handleDeleteGoal = async () => {
    if (confirm(`Tem certeza que deseja remover a meta "${goal.title}"?`)) {
      try {
        await goalService.deleteGoal(goal.id);
        onGoalDeleted();
      } catch (err) {
        console.error(err);
      }
    }
  };  return (
    <div 
      className="bg-white/5 border border-white/10 backdrop-blur-md rounded-2xl p-5 shadow-lg shadow-black/10 hover:border-white/20 transition-all flex flex-col relative overflow-hidden group"
      id={`goal-card-${goal.id}`}
    >
      {/* Dynamic ambient category glow */}
      <div 
        className="absolute top-0 right-0 w-24 h-24 rounded-full blur-[40px] opacity-10 pointer-events-none transition duration-300 group-hover:opacity-15"
        style={{ backgroundColor: colors.fill }}
      />

      {/* Topo do card: Categoria e Ações */}
      <div className="flex items-center justify-between gap-3 mb-3 relative z-10">
        <span className={`inline-flex items-center text-[10px] font-bold tracking-wide uppercase px-2.5 py-0.5 rounded-full border ${colors.bg} ${colors.text} ${colors.border}`}>
          {goal.category}
        </span>
        <div className="flex items-center gap-1.5">
          <span className="text-[11px] font-medium text-slate-400 bg-white/5 px-2 py-0.5 rounded-md border border-white/10">
            {FREQUENCY_LABELS[goal.frequency]}
          </span>
          <button 
            onClick={handleDeleteGoal}
            className="text-slate-500 hover:text-rose-400 p-1.5 rounded-lg hover:bg-rose-500/10 transition duration-150"
            title="Excluir meta"
            id={`delete-goal-${goal.id}`}
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Conteúdo principal */}
      <div className="flex-1 relative z-10">
        <h3 className="font-semibold text-slate-100 text-base leading-snug hover:text-white transition">
          {goal.title}
        </h3>
        {goal.description && (
          <p className="text-xs text-slate-400 mt-1.5 line-clamp-2 leading-relaxed">
            {goal.description}
          </p>
        )}
      </div>

      {/* Anel ou Barra de Progresso Visual */}
      <div className="my-5 bg-black/10 p-3.5 rounded-xl border border-white/5 relative z-10">
        <div className="flex items-center justify-between text-xs font-semibold mb-2">
          <span className="text-slate-400 flex items-center gap-1">
            <Target className="w-3.5 h-3.5 text-slate-400" /> Progresso
          </span>
          <span className={`font-mono ${percentage === 100 ? 'text-emerald-400 font-bold' : 'text-slate-200'}`}>
            {goal.current_value} / {goal.target_value} <span className="text-[10px] text-slate-500 font-sans">{goal.unit}</span> ({percentage}% )
          </span>
        </div>

        {/* Barra de progresso customizada */}
        <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden relative border border-white/5 shadow-inner">
          <motion.div 
            className="h-full rounded-full"
            style={{ 
              backgroundColor: colors.fill,
              width: `${percentage}%`,
              boxShadow: `0 0 8px ${colors.fill}`
            }}
            initial={{ width: 0 }}
            animate={{ width: `${percentage}%` }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
          />
        </div>

        {/* Data Limite */}
        <div className="flex items-center justify-between text-[11px] text-slate-500 mt-2.5 font-medium">
          <span className="flex items-center gap-1 hover:text-slate-400 transition" title="Data de início">
            <Calendar className="w-3 h-3" /> {new Date(goal.start_date).toLocaleDateString('pt-BR')}
          </span>
          <span>até</span>
          <span className="hover:text-slate-400 transition" title="Prazo final">
            {new Date(goal.end_date).toLocaleDateString('pt-BR')}
          </span>
        </div>
      </div>

      {/* Seção Interativa para novos Check-ins */}
      <div className="border-t border-white/10 pt-4 mt-auto relative z-10">
        <form onSubmit={handleCheckIn} className="flex flex-col gap-2">
          {goal.target_type === 'numeric' ? (
            <div className="flex gap-2">
              <div className="relative flex-1">
                <input
                  type="number"
                  min="0.1"
                  step="any"
                  value={checkInValue}
                  onChange={(e) => setCheckInValue(Number(e.target.value))}
                  placeholder={`Qtd (${goal.unit})`}
                  className="w-full text-xs bg-white/5 border border-white/10 focus:border-indigo-500/50 rounded-xl px-3 py-2 text-slate-100 font-mono transition outline-none placeholder-slate-500"
                  required
                />
              </div>
              <input
                type="text"
                value={checkInComment}
                onChange={(e) => setCheckInComment(e.target.value)}
                placeholder="Anotação"
                className="flex-[2] text-xs bg-white/5 border border-white/10 focus:border-indigo-500/50 rounded-xl px-3 py-2 text-slate-100 transition outline-none placeholder-slate-500"
              />
              <button
                type="submit"
                disabled={submitting || goal.status === 'completed'}
                className={`text-xs px-3 py-2 rounded-xl transition duration-150 font-bold flex items-center justify-center gap-1 shadow-md active:scale-95 flex-shrink-0 cursor-pointer ${goal.status === 'completed' ? 'bg-white/5 text-slate-500 cursor-not-allowed border border-white/10' : 'bg-[#6366f1] hover:bg-[#5053eb] text-white border border-indigo-400/20 hover:shadow-indigo-500/10'}`}
              >
                <Plus className="w-3.5 h-3.5" /> Registrar
              </button>
            </div>
          ) : (
            // Boolean Goals (Checkboxes)
            <div className="flex gap-2">
              <input
                type="text"
                value={checkInComment}
                onChange={(e) => setCheckInComment(e.target.value)}
                placeholder="Hoje eu..."
                className="flex-1 text-xs bg-white/5 border border-white/10 focus:border-indigo-500/50 rounded-xl px-3 py-2 text-slate-100 transition outline-none placeholder-slate-500"
              />
              <button
                type="submit"
                disabled={submitting || checkedToday || goal.status === 'completed'}
                className={`text-xs font-bold px-4 py-2 rounded-xl transition duration-150 flex items-center gap-1.5 focus:outline-none border active:scale-95 cursor-pointer backdrop-blur-sm ${
                  checkedToday 
                  ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30 shadow-md' 
                  : goal.status === 'completed' 
                    ? 'bg-white/5 text-slate-500 border-white/10'
                    : 'bg-[#6366f1] hover:bg-[#5053eb] text-white border border-indigo-400/20 shadow-md'
                }`}
              >
                {checkedToday ? (
                  <>
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-300" /> Concluído
                  </>
                ) : (
                  <>
                    <Plus className="w-3.5 h-3.5" /> Fazer Check-in
                  </>
                )}
              </button>
            </div>
          )}
        </form>

        {/* Linha/Botão de alternar histórico */}
        <button
          onClick={() => setShowHistory(!showHistory)}
          className="w-full flex items-center justify-between text-[11px] text-slate-400 hover:text-slate-200 pt-3.5 mt-3.5 border-t border-white/10 transition duration-150 font-medium cursor-pointer"
        >
          <span className="flex items-center gap-1.5 leading-none">
            <ClipboardList className="w-3.5 h-3.5 text-slate-400 animate-pulse" /> Histórico de Check-ins
          </span>
          <span className="flex items-center">
            {showHistory ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </span>
        </button>

        {/* Lista de checkpoint histórico */}
        <AnimatePresence>
          {showHistory && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
              id={`history-panel-${goal.id}`}
            >
              <div className="space-y-2 mt-3 pt-2 max-h-[160px] overflow-y-auto pr-1">
                {loadingHistory ? (
                  <div className="text-[11px] text-slate-500 text-center py-2">Carregando checkpoints...</div>
                ) : history.length === 0 ? (
                  <div className="text-[11px] text-slate-420 text-center py-2 italic">Nenhum check-in registrado para esta meta.</div>
                ) : (
                  history.map((h) => (
                    <div 
                      key={h.id} 
                      className="bg-white/2 border border-white/5 p-2.5 rounded-xl flex items-start justify-between gap-2.5 hover:border-white/10 transition"
                      id={`progress-${h.id}`}
                    >
                      <div className="flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[10px] font-bold text-slate-200">
                            +{h.value} {goal.unit}
                          </span>
                          <span className="text-[9px] text-slate-500">
                            {new Date(h.date).toLocaleDateString('pt-BR')}
                          </span>
                        </div>
                        {h.comment && (
                          <p className="text-[10px] text-slate-400 mt-1 pl-1 border-l border-white/10 italic leading-relaxed">
                            "{h.comment}"
                          </p>
                        )}
                      </div>
                      <button
                        onClick={() => handleDeleteProgress(h.id, h.value)}
                        disabled={deletingId === h.id}
                        className="text-slate-650 hover:text-rose-450 p-1 rounded hover:bg-rose-500/10 transition self-center disabled:opacity-50 cursor-pointer"
                        title="Deletar checkpoint"
                        id={`delete-progress-${h.id}`}
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
