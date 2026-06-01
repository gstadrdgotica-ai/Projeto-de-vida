/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { GoalCategory, GoalFrequency, GoalTargetType } from '../types';
import { goalService } from '../goalService';
import { PlusCircle, X, Check, Target, Sparkles, HelpCircle } from 'lucide-react';

interface GoalFormProps {
  onGoalCreated: () => void;
  onCancel: () => void;
}

const CATEGORIES: { value: GoalCategory; label: string; icon: string }[] = [
  { value: 'Health', label: 'Saúde 🩺', icon: '🩺' },
  { value: 'Fitness', label: 'Fitness 🏋️‍♂️', icon: '🏋️‍♂️' },
  { value: 'Career', label: 'Carreira 💼', icon: '💼' },
  { value: 'Finance', label: 'Finanças 💰', icon: '💰' },
  { value: 'Studies', label: 'Estudos 📚', icon: '📚' },
  { value: 'Relationships', label: 'Relações ❤️', icon: '❤️' },
  { value: 'Personal', label: 'Pessoal ✨', icon: '✨' },
];

const FREQUENCIES: { value: GoalFrequency; label: string }[] = [
  { value: 'daily', label: 'Diário' },
  { value: 'weekly', label: 'Semanal' },
  { value: 'monthly', label: 'Mensal' },
  { value: 'one-time', label: 'Meta Única' },
];

export default function GoalForm({ onGoalCreated, onCancel }: GoalFormProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<GoalCategory>('Health');
  const [frequency, setFrequency] = useState<GoalFrequency>('daily');
  const [targetType, setTargetType] = useState<GoalTargetType>('numeric');
  const [targetValue, setTargetValue] = useState<number>(30);
  const [unit, setUnit] = useState('vezes');
  const [endDate, setEndDate] = useState(() => {
    const d = new Date();
    d.setMonth(d.getMonth() + 1); // Default to 1 month from now
    return d.toISOString().split('T')[0];
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSubmitting(true);
    setError(null);

    try {
      const todayISO = new Date().toISOString().split('T')[0];
      const res = await goalService.createGoal({
        title: title.trim(),
        description: description.trim() || undefined,
        category,
        frequency,
        target_type: targetType,
        target_value: Number(targetValue),
        unit: targetType === 'boolean' ? 'dias' : unit.trim(),
        start_date: todayISO,
        end_date: endDate,
        status: 'active',
      });

      if (res.success) {
        setTitle('');
        setDescription('');
        onGoalCreated();
      } else {
        setError(res.error || 'Falha ao criar meta.');
      }
    } catch (err: any) {
      setError(err?.message || 'Falha inesperada.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleTargetTypeChange = (type: GoalTargetType) => {
    setTargetType(type);
    if (type === 'boolean') {
      setTargetValue(30);
      setUnit('dias');
    } else {
      setTargetValue(10);
      setUnit('vezes');
    }
  };

  return (
    <div className="bg-white/5 border border-white/10 backdrop-blur-md rounded-2xl p-6 shadow-xl transition-all duration-300" id="goal-form-container">
      <div className="flex items-center justify-between mb-5 border-b border-white/10 pb-4">
        <div className="flex items-center gap-2">
          <PlusCircle className="w-5 h-5 text-indigo-400" />
          <h2 className="text-base font-bold text-slate-100 flex items-center gap-1.5">
            Nova Meta Pessoal <Sparkles className="w-4 h-4 text-indigo-300 animate-pulse" />
          </h2>
        </div>
        <button
          onClick={onCancel}
          className="text-slate-400 hover:text-slate-200 hover:bg-white/5 p-1.5 rounded-lg transition cursor-pointer"
          id="close-form-btn"
        >
          <X className="w-4.5 h-4.5" />
        </button>
      </div>

      {error && (
        <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-3.5 rounded-xl text-xs mb-4" id="form-error">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Título da Meta */}
        <div>
          <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Título da Meta *</label>
          <input
            type="text"
            required
            placeholder="Ex: Treinar 4x por semana, Beber água, Programar diariamente..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full text-sm bg-white/5 border border-white/10 focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-550 rounded-xl px-4 py-2.5 text-slate-100 transition outline-none placeholder-slate-500"
            id="goal-title-input"
          />
        </div>

        {/* Descritivo */}
        <div>
          <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Descrição / Motivação</label>
          <textarea
            placeholder="Descreva o motivo desta meta ou suas regras pessoais de realização..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full text-sm bg-white/5 border border-white/10 focus:border-indigo-500/50 rounded-xl px-4 py-2 text-slate-100 transition outline-none resize-none h-18 placeholder-slate-500"
            id="goal-description-input"
          />
        </div>

        {/* Categorias e Frequência */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Categoria</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as GoalCategory)}
              className="w-full text-sm bg-slate-900 border border-white/10 focus:border-indigo-500/50 rounded-xl px-3.5 py-2.5 text-slate-150 outline-none transition cursor-pointer"
              id="goal-category-select"
            >
              {CATEGORIES.map((c) => (
                <option key={c.value} value={c.value} className="bg-slate-950 text-slate-100">
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Frequência</label>
            <select
              value={frequency}
              onChange={(e) => setFrequency(e.target.value as GoalFrequency)}
              className="w-full text-sm bg-slate-900 border border-white/10 focus:border-indigo-500/50 rounded-xl px-3.5 py-2.5 text-slate-150 outline-none transition cursor-pointer"
              id="goal-frequency-select"
            >
              {FREQUENCIES.map((f) => (
                <option key={f.value} value={f.value} className="bg-slate-950 text-slate-100">
                  {f.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Tipo de Meta (Sim/Não vs Numérico) */}
        <div className="bg-black/15 p-4 rounded-xl border border-white/5">
          <label className="block text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wider">Como medir a Meta?</label>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => handleTargetTypeChange('boolean')}
              className={`text-xs font-semibold py-2.5 px-3.5 rounded-xl border transition flex flex-col items-center gap-1 cursor-pointer ${
                targetType === 'boolean'
                  ? 'bg-indigo-550/15 text-indigo-305 border-indigo-400/30 shadow-md shadow-indigo-500/5'
                  : 'bg-white/5 border-white/5 hover:border-white/10 text-slate-450'
              }`}
              id="target-type-boolean"
            >
              <span className="font-bold text-xs">Sim / Não (Checklist)</span>
              <span className="text-[10px] font-normal text-slate-500">Marcar como feito a cada dia</span>
            </button>
            <button
              type="button"
              onClick={() => handleTargetTypeChange('numeric')}
              className={`text-xs font-semibold py-2.5 px-3.5 rounded-xl border transition flex flex-col items-center gap-1 cursor-pointer ${
                targetType === 'numeric'
                  ? 'bg-indigo-550/15 text-indigo-350 border-indigo-400/30'
                  : 'bg-white/5 border-white/5 hover:border-white/10 text-slate-450'
              }`}
              id="target-type-numeric"
            >
              <span className="font-bold text-xs">Contagem Numérica</span>
              <span className="text-[10px] font-normal text-slate-500">Adicionar parcelas (ex: 10km, 5 horas)</span>
            </button>
          </div>

          {/* Target Value, Unit e Limite */}
          <div className="grid grid-cols-2 gap-3 mt-4">
            <div>
              <label className="block text-[10px] font-semibold text-slate-500 mb-1 uppercase tracking-wider">Alvo/Total Desejado</label>
              <input
                type="number"
                min="1"
                required
                value={targetValue}
                onChange={(e) => setTargetValue(Number(e.target.value))}
                className="w-full text-xs font-semibold bg-white/5 border border-white/10 focus:border-indigo-500/50 rounded-xl px-3 py-2 text-slate-100 font-mono outline-none"
              />
            </div>

            <div>
              <label className="block text-[10px] font-semibold text-slate-500 mb-1 uppercase tracking-wider">Unidade de Medida</label>
              <input
                type="text"
                required
                disabled={targetType === 'boolean'}
                placeholder="Ex: treinos, páginas, R$, litros"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="w-full text-xs font-semibold bg-white/5 border border-white/10 focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-550 rounded-xl px-3 py-2 text-slate-100 outline-none disabled:opacity-40"
              />
            </div>
          </div>
        </div>

        {/* Prazo Limite */}
        <div>
          <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Prazo Consistência (Data Limite)</label>
          <input
            type="date"
            required
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-full text-sm bg-white/5 border border-white/10 focus:border-indigo-500/50 rounded-xl px-4 py-2.5 text-slate-100 font-mono outline-none"
            id="goal-enddate-input"
          />
        </div>

        {/* Ações do Form */}
        <div className="flex gap-3 justify-end pt-3 border-t border-white/10 mt-5">
          <button
            type="button"
            onClick={onCancel}
            className="text-xs px-4 py-2.5 border border-white/10 bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white rounded-xl transition font-medium cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="text-xs px-5 py-2.5 bg-[#6366f1] hover:bg-[#5053eb] text-white border border-indigo-400/20 rounded-xl shadow-lg font-bold transition flex items-center gap-1 active:scale-95 disabled:opacity-40 cursor-pointer"
            id="submit-goal-btn"
          >
            <Check className="w-4 h-4 text-white" /> {submitting ? 'Salvando...' : 'Salvar Meta'}
          </button>
        </div>
      </form>
    </div>
  );
}
