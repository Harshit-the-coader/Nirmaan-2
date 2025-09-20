import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { Plus } from 'lucide-react';
import { Toaster } from './components/ui/sonner';
import { Button } from './components/ui/button';
import { HabitCard } from './components/habit-card';
import { AddHabitDialog } from './components/add-habit-dialog';
import { AnalyticsDashboard } from './components/analytics-dashboard';
import { SettingsPanel } from './components/settings-panel';
import { BottomNavigation } from './components/bottom-navigation';
import { Leaderboard } from './components/leaderboard';
import { DiscoverTab } from './components/discover-tab';
import { StreakCelebration } from './components/streak-celebration';
import { DateSelector } from './components/date-selector';
import { Habit, HabitCompletion, PomodoroSession, AppSettings } from './components/types';
import { 
  saveHabits, 
  loadHabits, 
  saveCompletions, 
  loadCompletions,
  savePomodoroSessions,
  loadPomodoroSessions,
  saveSettings,
  loadSettings,
  generateId 
} from './components/storage-utils';
import { toast } from 'sonner@2.0.3';

export default function App() {
  const [currentTab, setCurrentTab] = useState('habits');
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [habits, setHabits] = useState<Habit[]>([]);
  const [completions, setCompletions] = useState<HabitCompletion[]>([]);
  const [pomodoroSessions, setPomodoroSessions] = useState<PomodoroSession[]>([]);
  const [settings, setSettings] = useState<AppSettings>({
    pomodoroWorkLength: 25,
    pomodoroBreakLength: 5,
    pomodoroLongBreakLength: 15,
    sessionsUntilLongBreak: 4,
    theme: 'system',
    notifications: true
  });
  const [addHabitOpen, setAddHabitOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [celebrationStreak, setCelebrationStreak] = useState<{
    show: boolean;
    streakCount: number;
    habitName: string;
  }>({ show: false, streakCount: 0, habitName: '' });

  // Load data on app start
  useEffect(() => {
    setHabits(loadHabits());
    setCompletions(loadCompletions());
    setPomodoroSessions(loadPomodoroSessions());
    setSettings(loadSettings());
  }, []);

  // Save data when state changes
  useEffect(() => {
    saveHabits(habits);
  }, [habits]);

  useEffect(() => {
    saveCompletions(completions);
  }, [completions]);

  useEffect(() => {
    savePomodoroSessions(pomodoroSessions);
  }, [pomodoroSessions]);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  // Apply theme
  useEffect(() => {
    const root = document.documentElement;
    
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else if (settings.theme === 'light') {
      root.classList.remove('dark');
    } else {
      // System theme
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      const handleChange = (e: MediaQueryListEvent) => {
        if (e.matches) {
          root.classList.add('dark');
        } else {
          root.classList.remove('dark');
        }
      };
      
      // Set initial theme
      if (mediaQuery.matches) {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
      
      mediaQuery.addListener(handleChange);
      return () => mediaQuery.removeListener(handleChange);
    }
  }, [settings.theme]);

  const handleAddHabit = (habitData: Omit<Habit, 'id' | 'createdDate'>) => {
    const newHabit: Habit = {
      ...habitData,
      id: generateId(),
      createdDate: selectedDate.toISOString()
    };
    
    setHabits(prev => [...prev, newHabit]);
    toast.success('Habit added successfully!');
  };

  const handleEditHabit = (habitData: Omit<Habit, 'id' | 'createdDate'>) => {
    if (!editingHabit) return;
    
    const updatedHabit: Habit = {
      ...editingHabit,
      ...habitData
    };
    
    setHabits(prev => prev.map(h => h.id === editingHabit.id ? updatedHabit : h));
    setEditingHabit(null);
    toast.success('Habit updated successfully!');
  };

  const handleDeleteHabit = (habitId: string) => {
    setHabits(prev => prev.filter(h => h.id !== habitId));
    setCompletions(prev => prev.filter(c => c.habitId !== habitId));
    toast.success('Habit deleted successfully!');
  };

  const handleToggleCompletion = (habitId: string) => {
    const selectedDateStr = format(selectedDate, 'yyyy-MM-dd');
    const existingCompletion = completions.find(c => 
      c.habitId === habitId && format(new Date(c.date), 'yyyy-MM-dd') === selectedDateStr
    );
    const habit = habits.find(h => h.id === habitId);

    if (existingCompletion) {
      // Toggle existing completion
      setCompletions(prev => prev.map(c => 
        c.id === existingCompletion.id 
          ? { ...c, completed: !c.completed }
          : c
      ));
      toast.success(existingCompletion.completed ? 'Habit marked as incomplete' : 'Habit completed! 🎉');
    } else {
      // Create new completion
      const newCompletion: HabitCompletion = {
        id: generateId(),
        habitId,
        date: selectedDate.toISOString(),
        completed: true
      };
      setCompletions(prev => [...prev, newCompletion]);
      
      // Calculate new streak for celebration
      const newCompletions = [...completions, newCompletion];
      const habitCompletions = newCompletions
        .filter(c => c.habitId === habitId && c.completed)
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

      let newStreak = 0;
      const currentDate = new Date(selectedDate);
      
      for (let i = 0; i < habitCompletions.length; i++) {
        const completionDate = new Date(habitCompletions[i].date);
        const expectedDate = new Date(currentDate);
        expectedDate.setDate(currentDate.getDate() - i);
        
        if (format(completionDate, 'yyyy-MM-dd') === format(expectedDate, 'yyyy-MM-dd')) {
          newStreak++;
        } else {
          break;
        }
      }

      // Show celebration for milestone streaks
      const milestones = [1, 3, 7, 14, 21, 30, 50, 100];
      if (habit && milestones.includes(newStreak)) {
        setTimeout(() => {
          setCelebrationStreak({
            show: true,
            streakCount: newStreak,
            habitName: habit.name
          });
        }, 500);
      }
      
      toast.success('Habit completed! 🎉');
    }
  };

  const handlePomodoroSessionComplete = (habitId?: string, sessionType: 'work' | 'break') => {
    const newSession: PomodoroSession = {
      id: generateId(),
      habitId,
      startTime: new Date().toISOString(),
      endTime: new Date().toISOString(),
      type: sessionType,
      completed: true
    };
    
    setPomodoroSessions(prev => [...prev, newSession]);
    
    if (sessionType === 'work' && habitId) {
      // Auto-complete the habit if a specific habit was focused on
      handleToggleCompletion(habitId);
    }
    
    toast.success(
      sessionType === 'work' 
        ? 'Focus session completed! 🍅' 
        : 'Break time completed! ☕'
    );
  };

  const handleClearAllData = () => {
    setHabits([]);
    setCompletions([]);
    setPomodoroSessions([]);
    setSettings({
      pomodoroWorkLength: 25,
      pomodoroBreakLength: 5,
      pomodoroLongBreakLength: 15,
      sessionsUntilLongBreak: 4,
      theme: 'system',
      notifications: true
    });
  };

  const openEditDialog = (habit: Habit) => {
    setEditingHabit(habit);
    setAddHabitOpen(true);
  };

  const handleDialogClose = (open: boolean) => {
    setAddHabitOpen(open);
    if (!open) {
      setEditingHabit(null);
    }
  };

  const handleAddNote = (habitId: string, note: string) => {
    const selectedDateStr = format(selectedDate, 'yyyy-MM-dd');
    let existingCompletion = completions.find(c => 
      c.habitId === habitId && format(new Date(c.date), 'yyyy-MM-dd') === selectedDateStr
    );

    if (existingCompletion) {
      // Update existing completion with note
      setCompletions(prev => prev.map(c => 
        c.id === existingCompletion!.id 
          ? { ...c, notes: note }
          : c
      ));
    } else {
      // Create new completion with note
      const newCompletion: HabitCompletion = {
        id: generateId(),
        habitId,
        date: selectedDate.toISOString(),
        completed: false,
        notes: note
      };
      setCompletions(prev => [...prev, newCompletion]);
    }
    
    toast.success('Note added! 📝');
  };

  const renderContent = () => {
    switch (currentTab) {
      case 'habits':
        return (
          <div className="pb-20">
            <div className="sticky top-0 bg-background/80 backdrop-blur-sm border-b p-4 mb-4">
              <div className="text-center">
                <h1 className="text-2xl font-bold text-primary mb-1">nirmaan</h1>
                <p className="text-sm text-muted-foreground mb-3">Build Better Habits</p>
                <DateSelector 
                  selectedDate={selectedDate} 
                  onDateChange={setSelectedDate}
                />
              </div>
            </div>
            
            <div className="px-4">
              {(() => {
                // Filter habits based on selected date - show habits created on or before the selected date
                const selectedDateStr = format(selectedDate, 'yyyy-MM-dd');
                const visibleHabits = habits.filter(habit => {
                  const habitCreatedDate = format(new Date(habit.createdDate), 'yyyy-MM-dd');
                  return habitCreatedDate <= selectedDateStr && habit.isActive;
                });

                return visibleHabits.length === 0 ? (
                  <div className="text-center py-12">
                    <p className="text-muted-foreground mb-4">
                      {habits.length === 0 ? 'No habits yet!' : `No habits for ${format(selectedDate, 'MMM dd, yyyy')}`}
                    </p>
                    <Button onClick={() => setAddHabitOpen(true)}>
                      <Plus className="h-4 w-4 mr-2" />
                      {habits.length === 0 ? 'Add Your First Habit' : 'Add Habit'}
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-0">
                    {visibleHabits.map(habit => (
                      <HabitCard
                        key={habit.id}
                        habit={habit}
                        completions={completions}
                        onToggleComplete={handleToggleCompletion}
                        onEdit={openEditDialog}
                        onDelete={handleDeleteHabit}
                        selectedDate={selectedDate}
                      />
                    ))}
                  </div>
                );
              })()}
            </div>

            <AddHabitDialog
              isOpen={addHabitOpen}
              onOpenChange={handleDialogClose}
              onSave={editingHabit ? handleEditHabit : handleAddHabit}
              editingHabit={editingHabit}
            />

            {/* Floating Add Button */}
            {!addHabitOpen && (
              <Button 
                onClick={() => setAddHabitOpen(true)}
                className="fixed bottom-20 right-4 h-14 w-14 rounded-full shadow-lg z-50"
              >
                <Plus className="h-6 w-6" />
              </Button>
            )}
          </div>
        );

      case 'analytics':
        return (
          <div className="pb-20">
            <div className="sticky top-0 bg-background/80 backdrop-blur-sm border-b p-4 mb-4">
              <h1 className="text-center">Analytics</h1>
            </div>
            <div className="px-4">
              <AnalyticsDashboard habits={habits} completions={completions} />
            </div>
          </div>
        );



      case 'settings':
        return (
          <div className="pb-20">
            <div className="sticky top-0 bg-background/80 backdrop-blur-sm border-b p-4 mb-4">
              <h1 className="text-center">Settings</h1>
            </div>
            <div className="px-4">
              <SettingsPanel 
                settings={settings}
                onSettingsChange={setSettings}
                onClearAllData={handleClearAllData}
                habits={habits}
                completions={completions}
              />
            </div>
          </div>
        );

      case 'discover':
        return (
          <div className="pb-20">
            <div className="sticky top-0 bg-background/80 backdrop-blur-sm border-b p-4 mb-4">
              <h1 className="text-center">Discover</h1>
            </div>
            <div className="px-4">
              <DiscoverTab 
                habits={habits} 
                completions={completions}
                onAddHabit={handleAddHabit}
              />
            </div>
          </div>
        );

      case 'leaderboard':
        return (
          <div className="pb-20">
            <div className="sticky top-0 bg-background/80 backdrop-blur-sm border-b p-4 mb-4">
              <h1 className="text-center">Leaderboard</h1>
            </div>
            <div className="px-4">
              <Leaderboard habits={habits} completions={completions} />
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {renderContent()}
      <BottomNavigation 
        currentTab={currentTab} 
        onTabChange={setCurrentTab}
        habits={habits}
        completions={completions}
      />
      <Toaster />
      
      {/* Streak Celebration */}
      <StreakCelebration
        isOpen={celebrationStreak.show}
        onClose={() => setCelebrationStreak({ show: false, streakCount: 0, habitName: '' })}
        streakCount={celebrationStreak.streakCount}
        habitName={celebrationStreak.habitName}
      />
    </div>
  );
}