/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { Goal, GoalProgress, AppNotification, GoalCategory, NotificationSettings } from './types';
import { goalService, initializeDataIfEmpty } from './goalService';
import { notificationService } from './notificationService';
import { isSupabaseConfigured } from './supabaseClient';

// Components
import SupabaseStatus from './components/SupabaseStatus';
import GoalCard from './components/GoalCard';
import GoalForm from './components/GoalForm';
import ProgressDashboard from './components/ProgressDashboard';

// Icons
import {
  Sparkles,
  Plus,
  Search,
  Bell,
  Trash2,
  SlidersHorizontal,
  Flame,
  Clock,
  LayoutGrid,
  CheckCircle,
  HelpCircle,
  Activity,
  Award,
  Zap,
  Check,
  AlertCircle,
  TrendingUp,
  Info
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const CATEGORY_ICONS: Record<GoalCategory | 'Todas', string> = {
  Todas: '🎯',
  Health: '🩺',
  Fitness: '🏋️‍♂️',
  Career: '💼',
  Finance: '💰',
  Studies: '📚',
  Relationships: '❤️',
  Personal: '✨',
};

const CATEGORY_LABELS_PT: Record<GoalCategory | 'Todas', string> = {
  Todas: 'Todas',
  Health: 'Saúde',
  Fitness: 'Fitness',
  Career: 'Carreira',
  Finance: 'Finanças',
  Studies: 'Estudos',
  Relationships: 'Relacionamentos',
  Personal: 'Pessoal',
};

export default function App() {
  // Navigation tabs
  const [activeTab, setActiveTab] = useState<'metas' | 'progresso' | 'notificacoes'>('metas');

  // Core Goal/Progress States
  const [goals, setGoals] = useState<Goal[]>([]);
  const [progressList, setProgressList] = useState<GoalProgress[]>([]);
  const [loading, setLoading] = useState(true);
  const [fromSupabase, setFromSupabase] = useState(false);

  // Filter States
  const [selectedCategory, setSelectedCategory] = useState<GoalCategory | 'Todas'>('Todas');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'completed'>('all');

  // Form State
  const [showAddForm, setShowAddForm] = useState(false);

  // Notification States
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [notificationSettings, setNotificationSettings] = useState<NotificationSettings>(
    notificationService.getSettings()
  );
  const [showNotificationCenter, setShowNotificationCenter] = useState(false);

  // Interactive Toast State
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastType, setToastType] = useState<'success' | 'info'>('success');

  // Initialize and load
  useEffect(() => {
    initializeDataIfEmpty();
    loadAllData();
    loadNotifications();
  }, []);

  const loadAllData = async () => {
    setLoading(true);
    try {
      const gRes = await goalService.getGoals();
      setGoals(gRes.data);
      setFromSupabase(gRes.fromSupabase);

      const pRes = await goalService.getProgress();
      setProgressList(pRes.data);
    } catch (err) {
      console.error('Erro ao buscar dados:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadNotifications = () => {
    setNotifications(notificationService.getNotifications());
  };

  const showToast = (message: string, type: 'success' | 'info' = 'success') => {
    setToastMessage(message);
    setToastType(type);
    setTimeout(() => {
      setToastMessage(null);
    }, 4500);
  };

  const handleGoalCreated = () => {
    showToast('Sua nova meta foi criada com sucesso! 🚀', 'success');
    setShowAddForm(false);
    loadAllData();
  };

  const handleGoalUpdated = () => {
    loadAllData();
  };

  const handleGoalDeleted = () => {
    showToast('Meta removida do sistema.', 'info');
    loadAllData();
  };

  // Notification actions
  const handleMarkAllRead = () => {
    notificationService.markAllAsRead();
    loadNotifications();
    showToast('Todas as notificações foram marcadas como lidas 🔔');
  };

  const handleClearNotifications = () => {
    notificationService.clearNotifications();
    loadNotifications();
    showToast('Quadro de notificações limpo.', 'info');
  };

  const handleTriggerDailySimulation = () => {
    const generated = notificationService.generateDailyReminders(goals);
    if (generated.length > 0) {
      loadNotifications();
      showToast('🌅 Notificação diária gerada! Confira o sino no topo da tela.', 'success');
    } else {
      showToast('Nenhuma recomendação nova gerada. Ative notificações ou crie metas ativas!', 'info');
    }
  };

  const handleToggleBrowserPermission = async () => {
    const granted = await notificationService.requestBrowserPermission();
    const updatedSettings = { ...notificationSettings, browserPermission: granted };
    setNotificationSettings(updatedSettings);
    notificationService.saveSettings(updatedSettings);
    
    if (granted) {
      showToast('Permissão para notificações do navegador concedida! 🔔');
    } else {
      showToast('As notificações do navegador não puderam ser habilitadas.', 'info');
    }
  };

  const handleSaveSettings = (updates: Partial<NotificationSettings>) => {
    const newSettings = { ...notificationSettings, ...updates };
    setNotificationSettings(newSettings);
    notificationService.saveSettings(newSettings);
    showToast('Configurações de lembretes salvas.');
  };

  // Filter application
  const filteredGoals = useMemo(() => {
    return goals.filter((g) => {
      const matchCategory = selectedCategory === 'Todas' || g.category === selectedCategory;
      const matchQuery =
        g.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (g.description || '').toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchStatus =
        statusFilter === 'all' ||
        (statusFilter === 'active' && g.status === 'active') ||
        (statusFilter === 'completed' && g.status === 'completed');

      return matchCategory && matchQuery && matchStatus;
    });
  }, [goals, selectedCategory, searchQuery, statusFilter]);

  const unreadCount = useMemo(() => {
    return notifications.filter((n) => !n.read).length;
  }, [notifications]);

  return (
    <div className="min-h-screen bg-[#0a0f1d] text-slate-100 font-sans selection:bg-indigo-500/30 selection:text-indigo-200 relative overflow-hidden" id="app-root-container">
      
      {/* Mesh Gradient Background Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-purple-600/15 rounded-full blur-[120px] pointer-events-none select-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] bg-blue-600/15 rounded-full blur-[120px] pointer-events-none select-none"></div>
      <div className="absolute top-[20%] right-[10%] w-[300px] h-[300px] bg-emerald-500/8 rounded-full blur-[100px] pointer-events-none select-none"></div>

      {/* HEADER DE CABEÇALHO */}
      <header className="sticky top-0 z-40 bg-white/5 backdrop-blur-xl border-b border-white/10 px-4 lg:px-8 py-3.5 shadow-lg shadow-black/10" id="app-nav-header">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          
          {/* Logo e Nome */}
          <div className="flex items-center gap-3">
            <span className="p-2.5 bg-gradient-to-tr from-indigo-600 via-indigo-500 to-indigo-400 rounded-xl text-slate-950 shadow-md shadow-indigo-500/10 flex items-center justify-center">
              <Award className="w-5 h-5 text-slate-950" />
            </span>
            <div>
              <h1 className="text-sm font-bold bg-gradient-to-r from-white via-slate-100 to-slate-350 bg-clip-text text-transparent flex items-center gap-1.5 uppercase tracking-wide leading-none">
                PROJETO DE VIDA <span className="text-[10px] bg-indigo-500/15 text-indigo-400 px-2 py-0.5 rounded-full border border-indigo-500/20 font-mono font-normal">v1.2</span>
              </h1>
              <p className="text-[10px] text-slate-500 font-medium">Sistema de Metas Pessoais & Progresso Diário</p>
            </div>
          </div>

          {/* Abas Principais (Desktop) */}
          <nav className="hidden md:flex items-center bg-white/5 border border-white/10 p-1 rounded-xl backdrop-blur-md" id="desktop-tabs">
            <button
              onClick={() => setActiveTab('metas')}
              className={`text-xs font-semibold px-4 py-2 rounded-lg transition duration-200 ${
                activeTab === 'metas' ? 'bg-white/10 text-white border border-white/10 shadow-sm' : 'text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              Minhas Metas
            </button>
            <button
              onClick={() => setActiveTab('progresso')}
              className={`text-xs font-semibold px-4 py-2 rounded-lg transition duration-200 ${
                activeTab === 'progresso' ? 'bg-white/10 text-white border border-white/10 shadow-sm' : 'text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              Progresso & Desempenho
            </button>
            <button
              onClick={() => setActiveTab('notificacoes')}
              className={`text-xs font-semibold px-4 py-2 rounded-lg transition duration-250 flex items-center gap-1.5 relative ${
                activeTab === 'notificacoes' ? 'bg-white/10 text-white border border-white/10 shadow-sm' : 'text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              Notificações
              {unreadCount > 0 && (
                <span className="w-2.5 h-2.5 bg-red-500 border border-slate-950 rounded-full animate-bounce" />
              )}
            </button>
          </nav>

          {/* Seção das Ações Rápidas do Cabeçalho */}
          <div className="flex items-center gap-3">
            
            {/* Lembrete Dinâmico Instantâneo */}
            <button
              onClick={handleTriggerDailySimulation}
              className="hidden lg:flex items-center gap-1.5 text-[11px] font-bold bg-white/5 hover:bg-white/10 text-indigo-300 px-3.5 py-2.5 border border-white/10 rounded-xl transition cursor-pointer active:scale-95 backdrop-blur-sm"
              id="header-simulate-notification-btn"
              title="Simula as ações do dia a dia e dispara um lembrete das metas pendentes"
            >
              <Zap className="w-3.5 h-3.5" /> Simular Alertas Diários
            </button>

            {/* Sino notificações inline */}
            <div className="relative">
              <button
                onClick={() => setShowNotificationCenter(!showNotificationCenter)}
                className={`p-2.5 rounded-xl border transition relative ${
                  showNotificationCenter
                    ? 'bg-white/15 border-white/20 text-slate-100'
                    : 'bg-white/5 border-white/10 text-slate-400 hover:text-slate-250 hover:border-white/15'
                }`}
                id="inline-notification-bell"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-[10px] font-extrabold text-white w-4.5 h-4.5 rounded-full flex items-center justify-center border border-slate-950">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Painel Dropdown de Notificações Rápidas */}
              <AnimatePresence>
                {showNotificationCenter && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 mt-2.5 w-80 bg-[#0f172a]/90 border border-white/15 backdrop-blur-xl rounded-2xl shadow-2xl z-50 overflow-hidden"
                    id="notifications-dropdown-menu"
                  >
                    <div className="p-4 border-b border-white/10 flex items-center justify-between">
                      <span className="text-xs font-extrabold text-slate-100 flex items-center gap-1">
                        <Bell className="w-3.5 h-3.5 text-indigo-400" /> Notificações Recentes
                      </span>
                      {unreadCount > 0 && (
                        <button
                          onClick={handleMarkAllRead}
                          className="text-[10px] text-indigo-300 hover:text-indigo-200 font-bold"
                        >
                          Marcar lidas
                        </button>
                      )}
                    </div>
                    <div className="max-h-[240px] overflow-y-auto divide-y divide-white/5">
                      {notifications.length === 0 ? (
                        <div className="p-6 text-center text-[11px] text-slate-400 italic">Nenhuma notificação nova.</div>
                      ) : (
                        notifications.slice(0, 4).map((n) => (
                          <div 
                            key={n.id} 
                            onClick={() => {
                              notificationService.markAsRead(n.id);
                              loadNotifications();
                            }}
                            className={`p-3.5 cursor-pointer transition flex items-start gap-2.5 hover:bg-white/5 ${!n.read ? 'bg-white/10' : ''}`}
                          >
                            <span className="text-base mt-0.5">
                              {n.type === 'success' ? '🎉' : n.type === 'streak' ? '🔥' : '🎯'}
                            </span>
                            <div className="flex-1 min-w-0">
                              <h4 className={`text-xs truncate ${!n.read ? 'font-bold text-slate-100' : 'text-slate-400'}`}>
                                {n.title}
                              </h4>
                              <p className="text-[10px] text-slate-350 mt-0.5 line-clamp-2 leading-relaxed">
                                {n.message}
                              </p>
                              <span className="text-[8px] text-slate-500 block mt-1">
                                {new Date(n.date).toLocaleTimeString('pt-BR')}
                              </span>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                    <div className="p-3 bg-[#0a0f1d]/95 text-center border-t border-white/10">
                      <button
                        onClick={() => {
                          setActiveTab('notificacoes');
                          setShowNotificationCenter(false);
                        }}
                        className="text-[10px] font-bold text-slate-300 hover:text-white"
                      >
                        Ver todas as notificações
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Criar Meta (Botão Flutuante Cabecalho) */}
            <button
              onClick={() => {
                setShowAddForm(!showAddForm);
                setActiveTab('metas');
              }}
              className="text-xs font-bold bg-[#6366f1] hover:bg-[#5053eb] text-white px-4 py-2.5 rounded-xl transition active:scale-95 flex items-center gap-1.5 shadow-lg shadow-indigo-500/20 cursor-pointer border border-indigo-400/20"
              id="top-add-goal-btn"
            >
              <Plus className="w-4 h-4 text-white" /> <span className="hidden sm:inline">Nova Meta</span>
            </button>

          </div>
        </div>
      </header>

      {/* Roteamento para as Abas no Mobile */}
      <div className="md:hidden border-b border-white/10 px-4 py-2 flex justify-around bg-white/5 backdrop-blur-xl sticky top-[57px] z-30 shadow-md" id="mobile-tabs">
        <button
          onClick={() => setActiveTab('metas')}
          className={`text-xs font-semibold px-3 py-2 border-b-2 transition ${
            activeTab === 'metas' ? 'border-indigo-400 text-indigo-300 font-bold' : 'border-transparent text-slate-400'
          }`}
        >
          Metas
        </button>
        <button
          onClick={() => setActiveTab('progresso')}
          className={`text-xs font-semibold px-3 py-2 border-b-2 transition ${
            activeTab === 'progresso' ? 'border-indigo-400 text-indigo-300 font-bold' : 'border-transparent text-slate-400'
          }`}
        >
          Desempenho
        </button>
        <button
          onClick={() => setActiveTab('notificacoes')}
          className={`text-xs font-semibold px-3 py-2 border-b-2 transition flex items-center gap-1 relative ${
            activeTab === 'notificacoes' ? 'border-indigo-400 text-indigo-300 font-bold' : 'border-transparent text-slate-400'
          }`}
        >
          Alertas
          {unreadCount > 0 && (
            <span className="w-1.5 h-1.5 bg-red-400 rounded-full" />
          )}
        </button>
      </div>

      {/* CORPO DA APLICAÇÃO */}
      <main className="max-w-7xl mx-auto px-4 lg:px-8 py-6 space-y-6" id="app-main-content">
        
        {/* WIDGET STATUS BANCO DE DADOS SUPABASE */}
        <SupabaseStatus onSyncComplete={loadAllData} />

        {/* TOAST FLUTUANTE DE INFORMAÇÕES DE SUCESSO */}
        <AnimatePresence>
          {toastMessage && (
            <motion.div
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.95 }}
              className={`fixed bottom-5 right-5 z-50 p-4 border rounded-2xl flex items-center gap-3 shadow-lg max-w-sm ${
                toastType === 'success' 
                  ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
                  : 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400'
              }`}
              id="app-toast-alert"
            >
              <CheckCircle className="w-5 h-5 flex-shrink-0" />
              <div className="flex-1 text-xs font-semibold leading-relaxed">{toastMessage}</div>
              <button onClick={() => setToastMessage(null)} className="text-[10px] uppercase font-mono tracking-widest text-slate-500 hover:text-slate-200">Fechar</button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* LOADING INDICATOR */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4" id="loading-spinner">
            <div className="w-9 h-9 border-t-2 border-indigo-500 border-r-2 border-r-slate-800 rounded-full animate-spin" />
            <p className="text-xs text-slate-400 font-medium">Sincronizando conquistas...</p>
          </div>
        ) : (
          <div className="space-y-6">
            
            {/* VIEW TAB 1: METAS */}
            {activeTab === 'metas' && (
              <div className="space-y-6" id="goals-view-tab">
                
                {/* FORMULÁRIO DE CRIAÇÃO (EXPATÍVEL SE ATIVO) */}
                <AnimatePresence>
                  {showAddForm && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      className="overflow-hidden"
                      id="form-collapsed-panel"
                    >
                      <GoalForm
                        onGoalCreated={handleGoalCreated}
                        onCancel={() => setShowAddForm(false)}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* CONTROLES DE FILTRO E BUSCA */}
                <div className="bg-white/5 border border-white/10 backdrop-blur-md rounded-2xl p-4 flex flex-col md:flex-row items-center gap-4 shadow-lg shadow-black/5" id="filter-controls-card">
                  
                  {/* Busca */}
                  <div className="relative w-full md:flex-1">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                    <input
                      type="text"
                      placeholder="Buscar por título ou descrição..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full text-xs bg-white/5 border border-white/10 focus:border-indigo-500/50 rounded-xl pl-10 pr-4 py-3 text-slate-100 outline-none transition backdrop-blur-sm placeholder-slate-500"
                      id="search-input"
                    />
                  </div>

                  {/* Filtro de Status */}
                  <div className="flex items-center gap-1 bg-white/5 p-1 rounded-xl border border-white/10 w-full md:w-auto" id="status-filters">
                    <button
                      onClick={() => setStatusFilter('all')}
                      className={`flex-1 md:flex-initial text-[11px] font-semibold px-3.5 py-2 rounded-lg transition ${
                        statusFilter === 'all' ? 'bg-white/15 text-white border border-white/10 shadow-sm' : 'text-slate-400 hover:text-slate-200 border border-transparent'
                      }`}
                    >
                      Ver Todas
                    </button>
                    <button
                      onClick={() => setStatusFilter('active')}
                      className={`flex-1 md:flex-initial text-[11px] font-semibold px-3.5 py-2 rounded-lg transition ${
                        statusFilter === 'active' ? 'bg-white/15 text-white border border-white/10 shadow-sm' : 'text-slate-400 hover:text-slate-200 border border-transparent'
                      }`}
                    >
                      Ativas
                    </button>
                    <button
                      onClick={() => setStatusFilter('completed')}
                      className={`flex-1 md:flex-initial text-[11px] font-semibold px-3.5 py-2 rounded-lg transition ${
                        statusFilter === 'completed' ? 'bg-white/15 text-white border border-white/10 shadow-sm' : 'text-slate-400 hover:text-slate-200 border border-transparent'
                      }`}
                    >
                      Concluídas
                    </button>
                  </div>
                </div>

                {/* FILTROS DE CATEGORIA (ROLO HORIZONTAL) */}
                <div className="flex gap-2 overflow-x-auto pb-1 max-w-full scrollbar-hidden" id="category-scroller">
                  {(Object.keys(CATEGORY_LABELS_PT) as Array<GoalCategory | 'Todas'>).map((catKey) => {
                    const isSelected = selectedCategory === catKey;
                    return (
                      <button
                        key={catKey}
                        onClick={() => setSelectedCategory(catKey)}
                        className={`text-xs font-semibold px-3.5 py-2.5 rounded-xl transition duration-150 flex items-center gap-1.5 cursor-pointer flex-shrink-0 border backdrop-blur-sm ${
                          isSelected
                            ? 'bg-white/15 text-white border-white/30 shadow-md'
                            : 'bg-white/5 border-white/5 text-slate-400 hover:text-white hover:border-white/15'
                        }`}
                        id={`cat-filter-${catKey}`}
                      >
                        <span>{CATEGORY_ICONS[catKey]}</span>
                        <span>{CATEGORY_LABELS_PT[catKey]}</span>
                      </button>
                    );
                  })}
                </div>

                {/* LISTA DAS METAS */}
                {filteredGoals.length === 0 ? (
                  <div className="bg-white/2 border border-white/10 backdrop-blur-md rounded-2xl p-12 text-center" id="empty-goals-state">
                    <div className="text-3xl mb-3">🎯</div>
                    <h3 className="font-semibold text-slate-200 text-sm">Nenhuma meta encontrada</h3>
                    <p className="text-xs text-slate-500 max-w-md mx-auto mt-1 leading-relaxed">
                      Crie uma nova meta para começar a registrar seu progresso e sincronizar tudo com o Supabase!
                    </p>
                    <button
                      onClick={() => setShowAddForm(true)}
                      className="text-xs bg-white/5 hover:bg-white/10 text-indigo-300 border border-white/10 font-semibold px-4 py-2  rounded-xl transition duration-200 mt-4 cursor-pointer"
                    >
                      + Criar Meta Agora
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" id="goals-bento-grid">
                    {filteredGoals.map((g) => (
                      <React.Fragment key={g.id}>
                        <GoalCard
                          goal={g}
                          onGoalUpdated={handleGoalUpdated}
                          onGoalDeleted={handleGoalDeleted}
                          onAddProgressSuccess={(msg) => showToast(msg)}
                        />
                      </React.Fragment>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* VIEW TAB 2: PROGRESSO / DASHBOARD */}
            {activeTab === 'progresso' && (
              <div id="analytics-view-tab">
                <ProgressDashboard goals={goals} progressList={progressList} />
              </div>
            )}

            {/* VIEW TAB 3: NOTIFICAÇÕES */}
            {activeTab === 'notificacoes' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="notifications-view-tab">
                
                {/* Coluna Esquerda: Histórico e Caixa de entrada */}
                <div className="bg-white/5 border border-white/10 backdrop-blur-md rounded-2xl p-5 shadow-lg lg:col-span-8 flex flex-col">
                  <div className="flex items-center justify-between mb-5 select-none">
                    <div>
                      <h3 className="font-semibold text-slate-100 text-sm flex items-center gap-1.5">
                        <Bell className="w-4 h-4 text-indigo-400" /> Histórico de Alertas Diários
                      </h3>
                      <p className="text-[11px] text-slate-400 mt-0.5">Visão virtual de todas as notificações disparadas ou agendadas.</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={handleMarkAllRead}
                        disabled={notifications.length === 0}
                        className="text-xs bg-white/5 hover:bg-white/10 text-slate-200 px-3 py-1.5 border border-white/10 rounded-lg transition disabled:opacity-50"
                      >
                        Marcar lidas
                      </button>
                      <button
                        onClick={handleClearNotifications}
                        disabled={notifications.length === 0}
                        className="text-xs text-rose-450 hover:text-rose-400 p-1.5 hover:bg-rose-500/5 rounded-lg transition disabled:opacity-50"
                        title="Limpar todas as notificações"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Lista de Notificações completas */}
                  <div className="space-y-3 max-h-[480px] overflow-y-auto pr-1">
                    {notifications.length === 0 ? (
                      <div className="p-12 text-center text-xs text-slate-450 italic">
                        Nenhuma notificação registrada no momento. Ative lembretes diários ou faça novos acompanhamentos!
                      </div>
                    ) : (
                      notifications.map((n) => (
                        <div
                          key={n.id}
                          className={`p-4 rounded-xl border transition flex gap-3.5 backdrop-blur-sm ${
                            !n.read 
                              ? 'bg-indigo-500/10 border-indigo-500/30 text-white' 
                              : 'bg-white/2 border-white/5'
                          }`}
                          id={`notification-log-${n.id}`}
                        >
                          <span className="text-xl pt-0.5 select-none">
                            {n.type === 'success' ? '🎉' : n.type === 'streak' ? '🔥' : n.type === 'reminder' ? '🌅' : '🎯'}
                          </span>
                          <div className="flex-1">
                            <div className="flex items-center justify-between gap-2.5">
                              <h4 className={`text-xs font-semibold ${!n.read ? 'text-indigo-300 animate-pulse' : 'text-slate-300'}`}>
                                {n.title}
                              </h4>
                              <span className="text-[9px] text-slate-500">
                                {new Date(n.date).toLocaleDateString('pt-BR')} às {new Date(n.date).toLocaleTimeString('pt-BR')}
                              </span>
                            </div>
                            <p className="text-xs text-slate-300 mt-1 lines-clamp-3 leading-relaxed">
                              {n.message}
                            </p>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Coluna Direita: Painel de Controle e Agendamento */}
                <div className="space-y-6 lg:col-span-4">
                  
                  {/* Card de Configurações */}
                  <div className="bg-white/5 border border-white/10 backdrop-blur-md rounded-2xl p-5 shadow-lg" id="notify-settings-panel">
                    <h3 className="font-semibold text-slate-100 text-sm mb-4">Geral Lembretes</h3>
                    
                    <div className="space-y-4">
                      {/* Ativar/Desativar */}
                      <div className="flex items-center justify-between border-b border-white/5 pb-3">
                        <div>
                          <span className="text-xs font-bold text-slate-300">Ativar Notificações</span>
                          <p className="text-[10px] text-slate-400 mt-0.5">Liberar o disparo do sistema diário</p>
                        </div>
                        <button
                          onClick={() => handleSaveSettings({ enabled: !notificationSettings.enabled })}
                          className={`w-11 h-6 rounded-full transition-colors relative focus:outline-none ${
                            notificationSettings.enabled ? 'bg-indigo-500' : 'bg-white/10'
                          }`}
                        >
                          <span className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-transform ${
                            notificationSettings.enabled ? 'left-6' : 'left-1'
                          }`} />
                        </button>
                      </div>

                      {/* Agendamento Horário */}
                      <div className="border-b border-white/5 pb-3 flex items-center justify-between">
                        <div>
                          <span className="text-xs font-bold text-slate-300">Horário Recomendado</span>
                          <p className="text-[10px] text-slate-400 mt-0.5">Ideal para receber os alertas das metas</p>
                        </div>
                        <input
                          type="time"
                          value={notificationSettings.time}
                          onChange={(e) => handleSaveSettings({ time: e.target.value })}
                          className="bg-white/5 border border-white/10 font-mono text-xs rounded-lg px-2.5 py-1 text-slate-200 outline-none hover:border-white/20 transition"
                        />
                      </div>

                      {/* Notificações do Navegador */}
                      <div className="pb-1">
                        <span className="text-xs font-bold text-slate-300 block">Notificações no Navegador (Push)</span>
                        <p className="text-[10px] text-slate-400 mt-0.5 mb-3.5 leading-relaxed">
                          Tenta disparar alertas diretos no seu computador ou dispositivo quando o sistema estiver aberto.
                        </p>
                        <button
                          onClick={handleToggleBrowserPermission}
                          className={`text-xs w-full py-2.5 rounded-xl border transition font-bold ${
                            notificationSettings.browserPermission
                              ? 'bg-emerald-500/20 border-emerald-500/30 text-emerald-400'
                              : 'bg-white/5 border-white/10 hover:border-white/20 text-slate-300 hover:text-white'
                          }`}
                        >
                          {notificationSettings.browserPermission ? '✓ Permissão Concedida' : 'Ativar Push Local'}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Lembrete Explicativo UI Sandbox */}
                  <div className="bg-white/2 border border-dashed border-white/10 rounded-2xl p-5" id="sandbox-info-panel">
                    <span className="text-xl block select-none">💡</span>
                    <h4 className="text-xs font-bold text-slate-200 mt-1">Simulação de Rotina</h4>
                    <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                      Como o aplicativo roda de forma estática no navegador (Single Page), o sistema de notificações diárias é simulável através do botão de cabeçalho. Ao clicá-lo, o motor recalcula e gera as rotinas e frases motivacionais baseadas no seu desempenho real de metas!
                    </p>
                  </div>
                </div>

              </div>
            )}

          </div>
        )}

      </main>

      {/* FOOTER */}
      <footer className="border-t border-white/10 bg-white/2 backdrop-blur-md px-4 py-8 text-center" id="app-general-footer">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-400 font-medium">
          <p>© 2026 Sistema de Metas Pessoais — Ativo & Sincronizado</p>
          <div className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span>Banco de Dados: {fromSupabase ? 'Supabase Cloud Ativo' : 'Armazenamento Local Ativo'}</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
