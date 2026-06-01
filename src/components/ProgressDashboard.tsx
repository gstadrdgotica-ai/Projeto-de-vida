/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { Goal, GoalProgress, GoalCategory } from '../types';
import { 
  Trophy, 
  Calendar, 
  Flame, 
  TrendingUp, 
  PieChart as PieIcon, 
  Target, 
  CheckCircle2, 
  Clock, 
  ArrowUpRight 
} from 'lucide-react';
import { motion } from 'motion/react';

interface ProgressDashboardProps {
  goals: Goal[];
  progressList: GoalProgress[];
}

const CATEGORY_DETAILS: Record<GoalCategory, { label: string; color: string; hoverColor: string }> = {
  Health: { label: 'Saúde 🩺', color: '#0d9488', hoverColor: '#14b8a6' },
  Career: { label: 'Carreira 💼', color: '#4f46e5', hoverColor: '#6366f1' },
  Finance: { label: 'Finanças 💰', color: '#059669', hoverColor: '#10b981' },
  Studies: { label: 'Estudos 📚', color: '#2563eb', hoverColor: '#3b82f6' },
  Relationships: { label: 'Relações ❤️', color: '#e11d48', hoverColor: '#f43f5e' },
  Personal: { label: 'Pessoal ✨', color: '#d97706', hoverColor: '#f59e0b' },
  Fitness: { label: 'Fitness 🏋️‍♂️', color: '#9333ea', hoverColor: '#a855f7' },
};

export default function ProgressDashboard({ goals, progressList }: ProgressDashboardProps) {
  const [hoveredWeekDay, setHoveredWeekDay] = useState<{ day: string; count: number } | null>(null);
  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null);

  // 1. Math for general indicators
  const stats = useMemo(() => {
    const total = goals.length;
    const completed = goals.filter(g => g.status === 'completed' || g.current_value >= g.target_value).length;
    const active = goals.filter(g => g.status === 'active' && g.current_value < g.target_value).length;
    
    // Average completion percentage
    let totalPctSum = 0;
    goals.forEach(g => {
      totalPctSum += Math.min(100, (g.current_value / g.target_value) * 100);
    });
    const avgPercentage = total > 0 ? Math.round(totalPctSum / total) : 0;

    // Total check-ins
    const totalCheckins = progressList.length;

    // Streak calculation (days with at least 1 check-in)
    const checkedDates = new Set(progressList.map(p => p.date));
    let currentStreak = 0;
    const todayStr = new Date().toISOString().split('T')[0];
    
    // Simple descending date checking for streak
    let tempDate = new Date();
    while (true) {
      const formatted = tempDate.toISOString().split('T')[0];
      if (checkedDates.has(formatted)) {
        currentStreak++;
        tempDate.setDate(tempDate.getDate() - 1);
      } else {
        // If today is empty, check if yesterday had check-in to preserve yesterday's streak
        if (formatted === todayStr) {
          tempDate.setDate(tempDate.getDate() - 1);
          const yesterdayFormatted = tempDate.toISOString().split('T')[0];
          if (checkedDates.has(yesterdayFormatted)) {
            // Keep looping but continue from yesterday
            continue;
          }
        }
        break;
      }
    }

    return { total, completed, active, avgPercentage, totalCheckins, currentStreak };
  }, [goals, progressList]);

  // 2. Math for Week Check-in Chart (Last 7 days)
  const last7DaysData = useMemo(() => {
    const weekdays = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
    const data = [];
    
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().split('T')[0];
      const count = progressList.filter(p => p.date === key).length;
      
      data.push({
        dateStr: key,
        displayDay: `${weekdays[d.getDay()]} (${d.getDate()})`,
        count,
      });
    }
    return data;
  }, [progressList]);

  // 3. Math for Category Allocation Pie Donut
  const categoryChartData = useMemo(() => {
    const groups: Record<string, { category: GoalCategory; count: number; completedCount: number }> = {};
    goals.forEach(g => {
      if (!groups[g.category]) {
        groups[g.category] = { category: g.category, count: 0, completedCount: 0 };
      }
      groups[g.category].count++;
      if (g.status === 'completed' || g.current_value >= g.target_value) {
        groups[g.category].completedCount++;
      }
    });

    const list = Object.values(groups);
    const sum = list.reduce((acc, curr) => acc + curr.count, 0);

    let cumulativePct = 0;
    return list.map(item => {
      const percentage = sum > 0 ? Math.round((item.count / sum) * 100) : 0;
      const startAngle = (cumulativePct / 100) * 360;
      cumulativePct += percentage;
      const endAngle = (cumulativePct / 100) * 360;

      return {
        ...item,
        percentage,
        startAngle,
        endAngle,
      };
    });
  }, [goals]);

  // Helper values for drawing pie slice
  const getCoordinatesForPercent = (percent: number) => {
    const x = Math.cos(2 * Math.PI * percent);
    const y = Math.sin(2 * Math.PI * percent);
    return [x, y];
  };

  return (
    <div className="space-y-6" id="dashboard-container">
      {/* Cards de Métricas Rápidas */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4" id="stats-grid">
        {/* Card 1 - Progresso Médio */}
        <div className="bg-white/5 border border-white/10 backdrop-blur-md p-4 rounded-2xl shadow-lg flex items-center gap-3.5 hover:border-white/20 transition duration-300">
          <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 shadow-[0_0_10px_rgba(99,102,241,0.15)] animate-pulse">
            <Trophy className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Progresso Médio</div>
            <div className="text-xl font-bold font-mono text-slate-100 flex items-baseline gap-1 mt-0.5">
              {stats.avgPercentage}%
              <span className="text-[10px] text-slate-500 font-sans font-normal">das metas</span>
            </div>
          </div>
        </div>

        {/* Card 2 - Check-ins Totais */}
        <div className="bg-white/5 border border-white/10 backdrop-blur-md p-4 rounded-2xl shadow-lg flex items-center gap-3.5 hover:border-white/20 transition duration-300">
          <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-[0_0_10px_rgba(16,185,129,0.15)]">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Check-ins Totais</div>
            <div className="text-xl font-bold font-mono text-slate-100 flex items-baseline gap-1 mt-0.5">
              {stats.totalCheckins}
              <span className="text-[10px] text-slate-500 font-sans font-normal">registrados</span>
            </div>
          </div>
        </div>

        {/* Card 3 - Streak Atual */}
        <div className="bg-white/5 border border-white/10 backdrop-blur-md p-4 rounded-2xl shadow-lg flex items-center gap-3.5 hover:border-white/20 transition duration-300">
          <div className="p-2.5 rounded-xl bg-orange-500/10 text-orange-400 border border-orange-500/20 shadow-[0_0_10px_rgba(249,115,22,0.15)]">
            <Flame className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Resiliência (Streak)</div>
            <div className="text-xl font-bold font-mono text-slate-100 flex items-baseline gap-1 mt-0.5">
              {stats.currentStreak}
              <span className="text-[10px] text-slate-500 font-sans font-normal">dias seguidos</span>
            </div>
          </div>
        </div>

        {/* Card 4 - Status das Metas */}
        <div className="bg-white/5 border border-white/10 backdrop-blur-md p-4 rounded-2xl shadow-lg flex items-center gap-3.5 hover:border-white/20 transition duration-300">
          <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20 shadow-[0_0_10px_rgba(59,130,246,0.15)]">
            <Target className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Concluídas / Ativas</div>
            <div className="text-xl font-bold font-mono text-slate-100 flex items-baseline gap-1 mt-0.5">
              {stats.completed} <span className="text-xs text-slate-650 font-mono">/</span> {stats.total}
              <span className="text-[10px] text-slate-500 font-sans font-normal">metas</span>
            </div>
          </div>
        </div>
      </div>

      {/* Gráficos Principais */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="charts-layout">
        {/* Coluna Esquerda: Gráfico de Atividade Semanal (Bar) */}
        <div className="bg-white/5 border border-white/10 backdrop-blur-md rounded-2xl p-5 shadow-lg lg:col-span-8 flex flex-col">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="font-semibold text-slate-100 text-sm flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-indigo-400" /> Atividade Semanal
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">Número de check-ins diários nos últimos 7 dias.</p>
            </div>
            <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-white/5 px-2.5 py-0.5 text-slate-300 rounded-md border border-white/15">
              Check-ins
            </span>
          </div>

          {/* Gráfico de barras customizado com SVGs e Hover Tooltip */}
          <div className="flex-1 min-h-[180px] flex items-end justify-between px-2 pt-6 pb-2 border-b border-white/10 relative">
            {/* Tooltip local */}
            <div className="absolute top-2 left-1/2 transform -translate-x-1/2 min-h-6">
              {hoveredWeekDay ? (
                <div className="bg-black/80 border border-white/10 backdrop-blur-md text-slate-100 text-[10px] font-bold px-2.5 py-1 rounded-lg shadow-sm">
                  {hoveredWeekDay.day}: <span className="text-emerald-300 font-bold">{hoveredWeekDay.count} check-in(s)</span>
                </div>
              ) : (
                <span className="text-[10px] text-slate-500 italic">Passe o mouse sobre as barras para detalhes</span>
              )}
            </div>

            {/* Renderizar as barras */}
            {last7DaysData.map((d, index) => {
              const maxCount = Math.max(...last7DaysData.map(item => item.count), 2);
              const heightPct = Math.max(8, (d.count / maxCount) * 100);

              return (
                <div 
                  key={index} 
                  className="flex-1 flex flex-col items-center group cursor-pointer px-1 max-w-[50px] mx-auto"
                  onMouseEnter={() => setHoveredWeekDay({ day: d.displayDay, count: d.count })}
                  onMouseLeave={() => setHoveredWeekDay(null)}
                >
                  {/* Contagem no topo da barra (visível no hover ou quando count > 0) */}
                  <span className={`text-[10px] font-mono font-bold mb-1.5 transition ${d.count > 0 ? 'text-indigo-300' : 'text-slate-500 opacity-0 group-hover:opacity-100'}`}>
                    {d.count}
                  </span>
                  
                  {/* O corpo geométrico da barra */}
                  <div className="w-full bg-white/5 rounded-t-md overflow-hidden relative" style={{ height: '110px' }}>
                    <motion.div 
                      className={`w-full absolute bottom-0 left-0 rounded-t-md transition ${d.count > 0 ? 'bg-gradient-to-t from-indigo-500 to-indigo-400 opacity-90 group-hover:opacity-100 shadow-[0_0_10px_rgba(99,102,241,0.4)]' : 'bg-white/10'}`}
                      style={{ height: `${heightPct}%` }}
                      initial={{ scaleY: 0 }}
                      animate={{ scaleY: 1 }}
                      transition={{ duration: 0.5, delay: index * 0.05 }}
                    />
                  </div>
                  
                  {/* Rótulo simplificado do dia */}
                  <span className="text-[10px] text-slate-400 mt-2 font-medium truncate max-w-full">
                    {d.displayDay.split(' ')[0]}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Coluna Direita: Distribuição por Categoria (Donut / Pie) */}
        <div className="bg-white/5 border border-white/10 backdrop-blur-md rounded-2xl p-5 shadow-lg lg:col-span-4 flex flex-col">
          <div className="mb-4">
            <h3 className="font-semibold text-slate-100 text-sm flex items-center gap-1.5">
              <PieIcon className="w-4 h-4 text-emerald-400" /> Foco por Categoria
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">Distribuição das metas categorizadas.</p>
          </div>

          {categoryChartData.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-xs text-slate-500 italic">
              <p>Nenhuma meta criada para categorizar.</p>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center gap-4">
              {/* Rosca SVG Manual de 360 Graus */}
              <div className="relative w-36 h-36 flex items-center justify-center">
                <svg viewBox="0 0 42 42" className="w-full h-full transform -rotate-90">
                  <circle cx="21" cy="21" r="15.915" fill="transparent" stroke="#1e293b" strokeWidth="4.5" className="opacity-40" />
                  
                  {categoryChartData.map((d, index) => {
                    const radius = 15.915;
                    const circumference = 2 * Math.PI * radius; // Aprox 100
                    const strokeDash = (d.percentage / 100) * circumference;
                    const strokeOffset = circumference - (categoryChartData.slice(0, index).reduce((acc, curr) => acc + curr.percentage, 0) / 100) * circumference;
                    const catColor = CATEGORY_DETAILS[d.category]?.color || '#94a3b8';

                    return (
                      <circle
                        key={d.category}
                        cx="21"
                        cy="21"
                        r={radius}
                        fill="transparent"
                        stroke={catColor}
                        strokeWidth="4.5"
                        strokeDasharray={`${strokeDash} ${circumference - strokeDash}`}
                        strokeDashoffset={strokeOffset}
                        className="transition hover:stroke-[5.5] cursor-pointer"
                        onMouseEnter={() => setHoveredCategory(d.category)}
                        onMouseLeave={() => setHoveredCategory(null)}
                      />
                    );
                  })}
                </svg>

                {/* Texto Central do Donut */}
                <div className="absolute flex flex-col items-center justify-center text-center">
                  {hoveredCategory ? (
                    <>
                      <span className="text-[10px] text-slate-450 font-bold uppercase truncate max-w-[90px]">
                        {CATEGORY_DETAILS[hoveredCategory as GoalCategory]?.label.split(' ')[0]}
                      </span>
                      <span className="text-sm font-extrabold text-slate-100 font-mono mt-0.5 animate-pulse">
                        {categoryChartData.find(c => c.category === hoveredCategory)?.percentage}%
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="text-[10px] text-slate-450 font-medium">Categorias</span>
                      <span className="text-base font-extrabold text-slate-200 mt-0.5">
                        {categoryChartData.length}
                      </span>
                    </>
                  )}
                </div>
              </div>

              {/* Legendas de cada categoria */}
              <div className="w-full space-y-1.5 max-h-[140px] overflow-y-auto pr-1">
                {categoryChartData.map((d) => {
                  const catColor = CATEGORY_DETAILS[d.category]?.color || '#94a3b8';
                  const isHovered = hoveredCategory === d.category;

                  return (
                    <div 
                      key={d.category} 
                      className={`flex items-center justify-between text-xs px-2.5 py-1.5 rounded-lg border transition duration-150 ${isHovered ? 'bg-white/10 border-white/10 shadow-[0_0_10px_rgba(255,255,255,0.05)]' : 'hover:bg-white/5 border-transparent'}`}
                      onMouseEnter={() => setHoveredCategory(d.category)}
                      onMouseLeave={() => setHoveredCategory(null)}
                    >
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: catColor, boxShadow: `0 0 6px ${catColor}` }} />
                        <span className="text-slate-300 font-medium">{CATEGORY_DETAILS[d.category]?.label}</span>
                      </div>
                      <span className="font-mono font-bold text-slate-400">
                        {d.count} {d.count === 1 ? 'meta' : 'metas'} ({d.percentage}%)
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
