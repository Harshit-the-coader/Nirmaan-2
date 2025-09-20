import { Home, BarChart3, Settings, Trophy, Sparkles } from 'lucide-react';
import { NotificationBadge } from './notification-badge';
import { Habit, HabitCompletion } from './types';

interface BottomNavigationProps {
  currentTab: string;
  onTabChange: (tab: string) => void;
  habits?: Habit[];
  completions?: HabitCompletion[];
}

export function BottomNavigation({ currentTab, onTabChange, habits = [], completions = [] }: BottomNavigationProps) {
  const tabs = [
    { id: 'habits', label: 'Habits', icon: Home },
    { id: 'discover', label: 'Discover', icon: Sparkles },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'leaderboard', label: 'Friends', icon: Trophy },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-background border-t border-border">
      <div className="flex">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = currentTab === tab.id;
          
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`flex-1 py-3 px-2 flex flex-col items-center gap-1 transition-colors relative ${
                isActive 
                  ? 'text-primary' 
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span className="text-xs">{tab.label}</span>
              {tab.id === 'settings' && (
                <NotificationBadge habits={habits} completions={completions} />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}