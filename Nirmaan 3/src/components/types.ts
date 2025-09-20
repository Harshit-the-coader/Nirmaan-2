export interface Habit {
  id: string;
  name: string;
  category: string;
  color: string;
  createdDate: string;
  frequency: 'daily' | 'weekly' | 'monthly';
  description?: string;
  icon?: string;
  reminderTime?: string | null;
  isActive: boolean;
}

export interface HabitCompletion {
  id: string;
  habitId: string;
  date: string;
  completed: boolean;
  notes?: string;
}

export interface HabitNote {
  id: string;
  habitId: string;
  date: string;
  content: string;
  mood?: 'great' | 'good' | 'okay' | 'tough' | 'difficult';
}

export interface PomodoroSession {
  id: string;
  habitId?: string;
  startTime: string;
  endTime?: string;
  type: 'work' | 'break';
  completed: boolean;
}

export interface AppSettings {
  pomodoroWorkLength: number; // in minutes
  pomodoroBreakLength: number; // in minutes
  pomodoroLongBreakLength: number; // in minutes
  sessionsUntilLongBreak: number;
  theme: 'light' | 'dark' | 'system';
  notifications: boolean;
}

export interface Friend {
  id: string;
  name: string;
  avatar?: string;
  weeklyScore: number;
  monthlyScore: number;
  currentStreak: number;
  totalCompletions: number;
  isOnline: boolean;
  lastSeen?: string;
}

export interface LeaderboardStats {
  userId: string;
  username: string;
  avatar?: string;
  weeklyCompletions: number;
  monthlyCompletions: number;
  currentStreak: number;
  bestStreak: number;
  totalHabits: number;
  completionRate: number; // percentage
  rank: number;
}