import { Habit, HabitCompletion } from './types';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Check, Flame, Edit, Trash2 } from 'lucide-react';
import { format, isToday, differenceInDays } from 'date-fns';

interface HabitCardProps {
  habit: Habit;
  completions: HabitCompletion[];
  onToggleComplete: (habitId: string) => void;
  onEdit: (habit: Habit) => void;
  onDelete: (habitId: string) => void;
  selectedDate?: Date;
}

export function HabitCard({ habit, completions, onToggleComplete, onEdit, onDelete, selectedDate = new Date() }: HabitCardProps) {
  const selectedDateStr = format(selectedDate, 'yyyy-MM-dd');
  const selectedDateCompletion = completions.find(c => 
    c.habitId === habit.id && format(new Date(c.date), 'yyyy-MM-dd') === selectedDateStr
  );
  
  const isCompletedOnSelectedDate = selectedDateCompletion?.completed || false;
  const isSelectedDateToday = isToday(selectedDate);
  const isSelectedDateFuture = selectedDate > new Date();

  // Calculate current streak
  const calculateStreak = () => {
    const sortedCompletions = completions
      .filter(c => c.habitId === habit.id && c.completed)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    if (sortedCompletions.length === 0) return 0;

    let streak = 0;
    const today = new Date();
    
    for (let i = 0; i < sortedCompletions.length; i++) {
      const completionDate = new Date(sortedCompletions[i].date);
      const expectedDate = new Date(today);
      expectedDate.setDate(today.getDate() - i);
      
      if (format(completionDate, 'yyyy-MM-dd') === format(expectedDate, 'yyyy-MM-dd')) {
        streak++;
      } else {
        break;
      }
    }
    
    return streak;
  };

  const currentStreak = calculateStreak();

  // Calculate completion rate for last 7 days
  const calculateWeeklyRate = () => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - i);
      return format(date, 'yyyy-MM-dd');
    });

    const completedDays = last7Days.filter(date => 
      completions.some(c => 
        c.habitId === habit.id && 
        c.completed && 
        format(new Date(c.date), 'yyyy-MM-dd') === date
      )
    ).length;

    return Math.round((completedDays / 7) * 100);
  };

  const weeklyRate = calculateWeeklyRate();

  return (
    <Card className="p-4 mb-3">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3 flex-1">
          <div 
            className="w-12 h-12 rounded-lg flex items-center justify-center text-xl flex-shrink-0"
            style={{ backgroundColor: `${habit.color}20` }}
          >
            {habit.icon || '⭐'}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="truncate">{habit.name}</h3>
            <p className="text-muted-foreground text-sm">{habit.category}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onEdit(habit)}
          >
            <Edit className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onDelete(habit.id)}
          >
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        </div>
      </div>

      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1">
            <Flame className="h-4 w-4 text-orange-500" />
            <span className="text-sm">{currentStreak} day streak</span>
          </div>
          <Badge variant="secondary" className="text-xs">
            {weeklyRate}% this week
          </Badge>
        </div>
        
        <Button
          onClick={() => onToggleComplete(habit.id)}
          variant={isCompletedOnSelectedDate ? "default" : "outline"}
          size="sm"
          className={isCompletedOnSelectedDate ? "bg-green-600 hover:bg-green-700" : ""}
          disabled={isSelectedDateFuture}
        >
          <Check className="h-4 w-4 mr-1" />
          {isCompletedOnSelectedDate ? "Done" : "Mark Done"}
        </Button>
      </div>

      {/* Mini progress indicator for the week */}
      <div className="flex gap-1">
        {Array.from({ length: 7 }, (_, i) => {
          const date = new Date();
          date.setDate(date.getDate() - (6 - i));
          const dateStr = format(date, 'yyyy-MM-dd');
          const isCompleted = completions.some(c => 
            c.habitId === habit.id && 
            c.completed && 
            format(new Date(c.date), 'yyyy-MM-dd') === dateStr
          );
          
          return (
            <div
              key={i}
              className={`flex-1 h-2 rounded-full ${
                isCompleted ? 'bg-green-500' : 'bg-muted'
              }`}
            />
          );
        })}
      </div>
    </Card>
  );
}