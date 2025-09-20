import { Habit, HabitCompletion, PomodoroSession, AppSettings } from './types';

const STORAGE_KEYS = {
  HABITS: 'nirmaan-habits',
  COMPLETIONS: 'nirmaan-completions',
  POMODORO_SESSIONS: 'nirmaan-pomodoro-sessions',
  SETTINGS: 'nirmaan-settings'
};

// Habits
export const saveHabits = (habits: Habit[]) => {
  localStorage.setItem(STORAGE_KEYS.HABITS, JSON.stringify(habits));
};

export const loadHabits = (): Habit[] => {
  const stored = localStorage.getItem(STORAGE_KEYS.HABITS);
  return stored ? JSON.parse(stored) : [];
};

// Completions
export const saveCompletions = (completions: HabitCompletion[]) => {
  localStorage.setItem(STORAGE_KEYS.COMPLETIONS, JSON.stringify(completions));
};

export const loadCompletions = (): HabitCompletion[] => {
  const stored = localStorage.getItem(STORAGE_KEYS.COMPLETIONS);
  return stored ? JSON.parse(stored) : [];
};

// Pomodoro Sessions
export const savePomodoroSessions = (sessions: PomodoroSession[]) => {
  localStorage.setItem(STORAGE_KEYS.POMODORO_SESSIONS, JSON.stringify(sessions));
};

export const loadPomodoroSessions = (): PomodoroSession[] => {
  const stored = localStorage.getItem(STORAGE_KEYS.POMODORO_SESSIONS);
  return stored ? JSON.parse(stored) : [];
};

// Settings
export const saveSettings = (settings: AppSettings) => {
  localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
};

export const loadSettings = (): AppSettings => {
  const stored = localStorage.getItem(STORAGE_KEYS.SETTINGS);
  return stored ? JSON.parse(stored) : {
    pomodoroWorkLength: 25,
    pomodoroBreakLength: 5,
    pomodoroLongBreakLength: 15,
    sessionsUntilLongBreak: 4,
    theme: 'system',
    notifications: true
  };
};

// Utility functions
export const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

export const exportData = () => {
  const data = {
    habits: loadHabits(),
    completions: loadCompletions(),
    pomodoroSessions: loadPomodoroSessions(),
    settings: loadSettings(),
    exportDate: new Date().toISOString()
  };
  
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `nirmaan-backup-${new Date().toISOString().split('T')[0]}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

export const importData = (file: File): Promise<boolean> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string);
        
        if (data.habits) saveHabits(data.habits);
        if (data.completions) saveCompletions(data.completions);
        if (data.pomodoroSessions) savePomodoroSessions(data.pomodoroSessions);
        if (data.settings) saveSettings(data.settings);
        
        resolve(true);
      } catch (error) {
        reject(error);
      }
    };
    reader.readAsText(file);
  });
};