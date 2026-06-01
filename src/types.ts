/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type GoalCategory = 'Health' | 'Career' | 'Finance' | 'Studies' | 'Relationships' | 'Personal' | 'Fitness';

export type GoalFrequency = 'daily' | 'weekly' | 'monthly' | 'one-time';

export type GoalTargetType = 'boolean' | 'numeric';

export interface Goal {
  id: string;
  title: string;
  description?: string;
  category: GoalCategory;
  target_type: GoalTargetType;
  target_value: number; // For boolean, this is 1 (or number of days)
  current_value: number;
  unit: string; // e.g., "litros", "páginas", "minutos"
  frequency: GoalFrequency;
  start_date: string; // YYYY-MM-DD
  end_date: string; // YYYY-MM-DD
  created_at: string;
  updated_at: string;
  status: 'active' | 'completed' | 'paused';
}

export interface GoalProgress {
  id: string;
  goal_id: string;
  value: number; // The amount completed in this check-in
  date: string; // YYYY-MM-DD
  comment?: string;
  created_at: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  date: string; // ISO date or YYYY-MM-DD
  read: boolean;
  type: 'info' | 'reminder' | 'streak' | 'success';
}

export interface NotificationSettings {
  enabled: boolean;
  time: string; // e.g. "09:00"
  categories: GoalCategory[];
  browserPermission: boolean;
}
