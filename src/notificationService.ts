/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AppNotification, NotificationSettings, Goal } from './types';

const NOTIFICATIONS_KEY = 'meta_pessoais_notifications';
const SETTINGS_KEY = 'meta_pessoais_notification_settings';

const DEFAULT_SETTINGS: NotificationSettings = {
  enabled: true,
  time: '08:30',
  categories: ['Health', 'Career', 'Finance', 'Studies', 'Relationships', 'Personal', 'Fitness'],
  browserPermission: false,
};

const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'n-1',
    title: 'Bom dia! Comece suas metas 🌅',
    message: 'Não se esqueça de beber água hoje! Beber 2L ajuda a manter o foco.',
    date: new Date().toISOString(),
    read: false,
    type: 'reminder',
  },
  {
    id: 'n-2',
    title: '🎉 Meta Concluída!',
    message: 'Parabéns por se manter consistente com "Beber Água Regularmente"!',
    date: new Date(Date.now() - 3600000).toISOString(), // 1 hora atrás
    read: false,
    type: 'success',
  },
  {
    id: 'n-3',
    title: '🔥 Superando limites!',
    message: 'Sua meta "Ir à Academia / Exercício" já está com 45 treinos concluídos!',
    date: new Date(Date.now() - 24 * 3600000).toISOString(), // Ontem
    read: true,
    type: 'streak',
  }
];

export const notificationService = {
  getSettings(): NotificationSettings {
    const data = localStorage.getItem(SETTINGS_KEY);
    if (!data) {
      return DEFAULT_SETTINGS;
    }
    try {
      return JSON.parse(data);
    } catch {
      return DEFAULT_SETTINGS;
    }
  },

  saveSettings(settings: NotificationSettings) {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  },

  getNotifications(): AppNotification[] {
    const data = localStorage.getItem(NOTIFICATIONS_KEY);
    if (!data) {
      localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(INITIAL_NOTIFICATIONS));
      return INITIAL_NOTIFICATIONS;
    }
    try {
      return JSON.parse(data);
    } catch {
      return [];
    }
  },

  saveNotifications(list: AppNotification[]) {
    localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(list));
  },

  addNotification(notification: Omit<AppNotification, 'id' | 'date' | 'read'>): AppNotification {
    const list = this.getNotifications();
    const newNotif: AppNotification = {
      ...notification,
      id: `notif-${Math.round(Math.random() * 1000000)}`,
      date: new Date().toISOString(),
      read: false,
    };
    list.unshift(newNotif);
    this.saveNotifications(list);

    // Try to trigger real browser notification if supported
    this.sendBrowserNotification(newNotif.title, newNotif.message);

    return newNotif;
  },

  markAllAsRead() {
    const list = this.getNotifications().map(n => ({ ...n, read: true }));
    this.saveNotifications(list);
  },

  markAsRead(id: string) {
    const list = this.getNotifications().map(n => n.id === id ? { ...n, read: true } : n);
    this.saveNotifications(list);
  },

  clearNotifications() {
    this.saveNotifications([]);
  },

  async requestBrowserPermission(): Promise<boolean> {
    if (!('Notification' in window)) {
      return false;
    }
    
    // Check if permission already granted
    if (Notification.permission === 'granted') {
      return true;
    }

    try {
      const permission = await Notification.requestPermission();
      const granted = permission === 'granted';
      const settings = this.getSettings();
      this.saveSettings({ ...settings, browserPermission: granted });
      return granted;
    } catch {
      return false;
    }
  },

  sendBrowserNotification(title: string, body: string) {
    if (!('Notification' in window) || Notification.permission !== 'granted') {
      return;
    }

    try {
      new Notification(title, {
        body,
        icon: '/favicon.ico'
      });
    } catch (e) {
      console.warn('Real browser notification couldn\'t be shown inside sandbox:', e);
    }
  },

  /**
   * Run custom generator for daily triggers
   * This simulates checking the clock / active goals to trigger dynamic notifications
   */
  generateDailyReminders(goals: Goal[]): AppNotification[] {
    const settings = this.getSettings();
    if (!settings.enabled) return [];

    const activeGoals = goals.filter(g => g.status === 'active');
    if (activeGoals.length === 0) return [];

    const generated: AppNotification[] = [];

    // 1. Routine Reminder
    const targetGoal = activeGoals[Math.floor(Math.random() * activeGoals.length)];
    let msg = `Que tal focar em "${targetGoal.title}" hoje? Seu progresso atual é de ${targetGoal.current_value} para atingir ${targetGoal.target_value} ${targetGoal.unit || 'unidades'}.`;
    
    if (targetGoal.category === 'Fitness') {
      msg = `🏋️‍♂️ Hora do movimento! Que tal fazer um check-in para "${targetGoal.title}" hoje? Mantenha o ritmo!`;
    } else if (targetGoal.category === 'Health') {
      msg = `💧 Lembrete de saúde! Cuide de si fazendo um registro para "${targetGoal.title}". Seu corpo agradece.`;
    } else if (targetGoal.category === 'Studies') {
      msg = `📚 Exercite sua mente! Dedique um momento hoje para a meta "${targetGoal.title}". Cada minuto conta!`;
    } else if (targetGoal.category === 'Finance') {
      msg = `💰 Foco no futuro! Mantenha a disciplina financeira registrando seu aporte de hoje para: "${targetGoal.title}".`;
    }

    const dailyNotif = this.addNotification({
      title: 'Lembrete Diário de Metas 🎯',
      message: msg,
      type: 'reminder',
    });
    generated.push(dailyNotif);

    // 2. Add dynamic motivational quote
    const quotes = [
      "O sucesso é a soma de pequenos esforços repetidos dia após dia. É hora de fazer acontecer!",
      "Feito é melhor que perfeito. Faça o check-in de hoje e sinta a vitória de avançar!",
      "Quem tem um porquê suporta quase qualquer como. Continue firme com suas metas!",
      "A consistência é o que transforma o comum em extraordinário. Registre seu compromisso hoje."
    ];
    const quote = quotes[Math.floor(Math.random() * quotes.length)];
    const quoteNotif = this.addNotification({
      title: 'Pílula de Motivação 🔥',
      message: quote,
      type: 'info',
    });
    generated.push(quoteNotif);

    return generated;
  }
};
