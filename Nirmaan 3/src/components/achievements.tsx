import { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { Trophy, Flame, Target, Zap, Star, Calendar, Award } from 'lucide-react';
import { Habit, HabitCompletion } from './types';
import { format, differenceInDays, isWithinInterval, startOfWeek, endOfWeek } from 'date-fns';

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  type: 'streak' | 'completion' | 'consistency' | 'variety' | 'milestone';
  requirement: number;
  current: number;
  unlocked: boolean;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
}

interface AchievementsProps {
  habits: Habit[];
  completions: HabitCompletion[];
}

export function Achievements({ habits, completions }: AchievementsProps) {
  const achievements = useMemo(() => {
    const today = new Date();
    const completedHabits = completions.filter(c => c.completed);
    
    // Calculate current streak
    const sortedCompletions = completedHabits
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    
    let currentStreak = 0;
    for (let i = 0; i < sortedCompletions.length; i++) {
      const completionDate = new Date(sortedCompletions[i].date);
      const expectedDate = new Date(today);
      expectedDate.setDate(today.getDate() - i);
      
      if (format(completionDate, 'yyyy-MM-dd') === format(expectedDate, 'yyyy-MM-dd')) {
        currentStreak++;
      } else {
        break;
      }
    }

    // Calculate weekly consistency
    const thisWeekStart = startOfWeek(today);
    const thisWeekEnd = endOfWeek(today);
    const thisWeekCompletions = completedHabits.filter(c => 
      isWithinInterval(new Date(c.date), { start: thisWeekStart, end: thisWeekEnd })
    ).length;

    // Calculate variety (unique habits completed)
    const uniqueHabitsCompleted = new Set(completedHabits.map(c => c.habitId)).size;

    const allAchievements: Achievement[] = [
      // Streak Achievements
      {
        id: 'first-step',
        title: 'First Step',
        description: 'Complete your first habit',
        icon: <Trophy className="h-6 w-6 text-yellow-500" />,
        type: 'milestone',
        requirement: 1,
        current: completedHabits.length > 0 ? 1 : 0,
        unlocked: completedHabits.length > 0,
        rarity: 'common'
      },
      {
        id: 'on-fire',
        title: 'On Fire!',
        description: 'Maintain a 7-day streak',
        icon: <Flame className="h-6 w-6 text-orange-500" />,
        type: 'streak',
        requirement: 7,
        current: currentStreak,
        unlocked: currentStreak >= 7,
        rarity: 'rare'
      },
      {
        id: 'unstoppable',
        title: 'Unstoppable',
        description: 'Maintain a 30-day streak',
        icon: <Zap className="h-6 w-6 text-purple-500" />,
        type: 'streak',
        requirement: 30,
        current: currentStreak,
        unlocked: currentStreak >= 30,
        rarity: 'epic'
      },
      {
        id: 'legend',
        title: 'Legend',
        description: 'Maintain a 100-day streak',
        icon: <Star className="h-6 w-6 text-blue-500" />,
        type: 'streak',
        requirement: 100,
        current: currentStreak,
        unlocked: currentStreak >= 100,
        rarity: 'legendary'
      },
      // Completion Achievements
      {
        id: 'century',
        title: 'Century Club',
        description: 'Complete 100 habits',
        icon: <Target className="h-6 w-6 text-green-500" />,
        type: 'completion',
        requirement: 100,
        current: completedHabits.length,
        unlocked: completedHabits.length >= 100,
        rarity: 'rare'
      },
      {
        id: 'perfectionist',
        title: 'Perfectionist',
        description: 'Complete all habits this week',
        icon: <Award className="h-6 w-6 text-pink-500" />,
        type: 'consistency',
        requirement: habits.length * 7,
        current: thisWeekCompletions,
        unlocked: habits.length > 0 && thisWeekCompletions >= habits.length * 7,
        rarity: 'epic'
      },
      {
        id: 'variety-seeker',
        title: 'Variety Seeker',
        description: 'Complete habits from 5 different categories',
        icon: <Calendar className="h-6 w-6 text-indigo-500" />,
        type: 'variety',
        requirement: 5,
        current: uniqueHabitsCompleted,
        unlocked: uniqueHabitsCompleted >= 5,
        rarity: 'rare'
      }
    ];

    return allAchievements.sort((a, b) => {
      if (a.unlocked !== b.unlocked) return a.unlocked ? -1 : 1;
      return (b.current / b.requirement) - (a.current / a.requirement);
    });
  }, [habits, completions]);

  const unlockedCount = achievements.filter(a => a.unlocked).length;

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'common': return 'text-gray-500';
      case 'rare': return 'text-blue-500';
      case 'epic': return 'text-purple-500';
      case 'legendary': return 'text-yellow-500';
      default: return 'text-gray-500';
    }
  };

  const getRarityBg = (rarity: string) => {
    switch (rarity) {
      case 'common': return 'bg-gray-500/10';
      case 'rare': return 'bg-blue-500/10';
      case 'epic': return 'bg-purple-500/10';
      case 'legendary': return 'bg-yellow-500/10';
      default: return 'bg-gray-500/10';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardContent className="p-4">
          <div className="text-center">
            <Trophy className="h-8 w-8 text-primary mx-auto mb-2" />
            <h2 className="mb-1">Achievements</h2>
            <p className="text-sm text-muted-foreground">
              {unlockedCount} of {achievements.length} unlocked
            </p>
            <Progress 
              value={(unlockedCount / achievements.length) * 100} 
              className="mt-3"
            />
          </div>
        </CardContent>
      </Card>

      {/* Achievement List */}
      <div className="space-y-3">
        {achievements.map(achievement => (
          <Card 
            key={achievement.id}
            className={`transition-all duration-200 ${
              achievement.unlocked 
                ? `ring-2 ring-primary/20 ${getRarityBg(achievement.rarity)}` 
                : 'opacity-60'
            }`}
          >
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${getRarityBg(achievement.rarity)}`}>
                  {achievement.icon}
                </div>
                
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-medium">{achievement.title}</h3>
                    <Badge 
                      variant="outline" 
                      className={`text-xs ${getRarityColor(achievement.rarity)}`}
                    >
                      {achievement.rarity}
                    </Badge>
                    {achievement.unlocked && (
                      <Badge className="text-xs bg-green-500/20 text-green-700 dark:text-green-300">
                        ✓ Unlocked
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground mb-2">
                    {achievement.description}
                  </p>
                  
                  {!achievement.unlocked && (
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>Progress</span>
                        <span>{Math.min(achievement.current, achievement.requirement)}/{achievement.requirement}</span>
                      </div>
                      <Progress 
                        value={(achievement.current / achievement.requirement) * 100}
                        className="h-2"
                      />
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}