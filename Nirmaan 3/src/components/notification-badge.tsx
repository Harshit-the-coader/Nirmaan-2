import { useMemo } from 'react';
import { Badge } from './ui/badge';
import { Habit, HabitCompletion } from './types';
import { format, subDays, isWithinInterval, startOfWeek, endOfWeek } from 'date-fns';

interface NotificationBadgeProps {
  habits: Habit[];
  completions: HabitCompletion[];
  className?: string;
}

export function NotificationBadge({ habits, completions, className = '' }: NotificationBadgeProps) {
  const notificationCount = useMemo(() => {
    const today = new Date();
    const thisWeek = { start: startOfWeek(today), end: endOfWeek(today) };
    let count = 0;

    // Check for broken streaks (habits not done for 2+ days)
    habits.forEach(habit => {
      const habitCompletions = completions
        .filter(c => c.habitId === habit.id && c.completed)
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

      if (habitCompletions.length > 0) {
        const lastCompletion = new Date(habitCompletions[0].date);
        const daysSinceLastCompletion = Math.floor((today.getTime() - lastCompletion.getTime()) / (1000 * 60 * 60 * 24));

        if (daysSinceLastCompletion >= 2) {
          count++;
        }
      }
    });

    // Check for low weekly performance
    const thisWeekCompletions = completions.filter(c => 
      c.completed && isWithinInterval(new Date(c.date), thisWeek)
    ).length;
    
    const expectedCompletions = habits.length * 7;
    const weeklyPerformance = expectedCompletions > 0 ? (thisWeekCompletions / expectedCompletions) * 100 : 100;

    if (weeklyPerformance < 50 && habits.length > 0) {
      count++;
    }

    // Check for habits not done today (after 6 PM)
    const todayStr = format(today, 'yyyy-MM-dd');
    const habitsDueToday = habits.filter(habit => {
      const todayCompletion = completions.find(c => 
        c.habitId === habit.id && format(new Date(c.date), 'yyyy-MM-dd') === todayStr
      );
      return !todayCompletion?.completed;
    });

    if (habitsDueToday.length > 0 && new Date().getHours() >= 18) {
      count++;
    }

    // Always have at least daily motivation quote
    count++;

    return count;
  }, [habits, completions]);

  if (notificationCount === 0) {
    return null;
  }

  return (
    <Badge 
      className={`absolute -top-1 -right-1 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs bg-red-500 text-white ${className}`}
    >
      {notificationCount > 9 ? '9+' : notificationCount}
    </Badge>
  );
}