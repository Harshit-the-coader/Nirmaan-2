import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { HabitSuggestions } from './habit-suggestions';
import { Achievements } from './achievements';
import { Card, CardContent } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Sparkles, Trophy, Lightbulb, TrendingUp, Users, Zap } from 'lucide-react';
import { Habit, HabitCompletion } from './types';
import { format, subDays, isWithinInterval, startOfWeek, endOfWeek } from 'date-fns';

interface DiscoverTabProps {
  habits: Habit[];
  completions: HabitCompletion[];
  onAddHabit: (habitData: Omit<Habit, 'id' | 'createdDate'>) => void;
}

export function DiscoverTab({ habits, completions, onAddHabit }: DiscoverTabProps) {
  const [activeTab, setActiveTab] = useState('suggestions');

  // Calculate some stats for motivational content
  const today = new Date();
  const thisWeekStart = startOfWeek(today);
  const thisWeekEnd = endOfWeek(today);
  const thisWeekCompletions = completions.filter(c => 
    c.completed && isWithinInterval(new Date(c.date), { start: thisWeekStart, end: thisWeekEnd })
  ).length;

  const motivationalTips = [
    {
      icon: <Zap className="h-5 w-5 text-yellow-500" />,
      title: "Start Small",
      content: "Begin with 2-minute habits to build momentum and consistency."
    },
    {
      icon: <TrendingUp className="h-5 w-5 text-green-500" />,
      title: "Track Progress",
      content: "Visual progress tracking increases habit completion by 70%."
    },
    {
      icon: <Users className="h-5 w-5 text-blue-500" />,
      title: "Stay Connected",
      content: "Share your progress with friends for accountability and motivation."
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header with Weekly Stats */}
      <Card className="bg-gradient-to-r from-primary/5 to-primary/10">
        <CardContent className="p-4">
          <div className="text-center">
            <Sparkles className="h-8 w-8 text-primary mx-auto mb-2" />
            <h2 className="mb-1">Discover & Grow</h2>
            <p className="text-sm text-muted-foreground mb-3">
              Expand your habit journey with new challenges and achievements
            </p>
            <div className="flex justify-center gap-4">
              <div className="text-center">
                <div className="text-lg font-bold text-primary">{thisWeekCompletions}</div>
                <div className="text-xs text-muted-foreground">This week</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-bold text-primary">{habits.length}</div>
                <div className="text-xs text-muted-foreground">Active habits</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabs for different sections */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="suggestions">
            <Lightbulb className="h-4 w-4 mr-2" />
            Suggestions
          </TabsTrigger>
          <TabsTrigger value="achievements">
            <Trophy className="h-4 w-4 mr-2" />
            Achievements
          </TabsTrigger>
          <TabsTrigger value="tips">
            <Sparkles className="h-4 w-4 mr-2" />
            Tips
          </TabsTrigger>
        </TabsList>

        <TabsContent value="suggestions">
          <HabitSuggestions 
            onAddHabit={onAddHabit} 
            existingHabits={habits}
          />
        </TabsContent>

        <TabsContent value="achievements">
          <Achievements 
            habits={habits} 
            completions={completions}
          />
        </TabsContent>

        <TabsContent value="tips" className="space-y-4">
          {/* Motivational Tips */}
          <Card>
            <CardContent className="p-4">
              <h3 className="flex items-center gap-2 mb-3">
                <Sparkles className="h-5 w-5 text-primary" />
                Daily Motivation
              </h3>
              <div className="space-y-3">
                {motivationalTips.map((tip, index) => (
                  <div key={index} className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
                    <div className="mt-0.5">{tip.icon}</div>
                    <div>
                      <h4 className="font-medium text-sm mb-1">{tip.title}</h4>
                      <p className="text-xs text-muted-foreground">{tip.content}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Habit Building Science */}
          <Card>
            <CardContent className="p-4">
              <h3 className="mb-3">📚 Habit Science</h3>
              <div className="space-y-3">
                <div className="p-3 rounded-lg bg-blue-500/10">
                  <h4 className="font-medium text-sm mb-1">21-Day Myth</h4>
                  <p className="text-xs text-muted-foreground">
                    Research shows it takes 66 days on average to form a habit, not 21!
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-green-500/10">
                  <h4 className="font-medium text-sm mb-1">Habit Stacking</h4>
                  <p className="text-xs text-muted-foreground">
                    Link new habits to existing ones: "After I [existing habit], I will [new habit]"
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-purple-500/10">
                  <h4 className="font-medium text-sm mb-1">Environment Design</h4>
                  <p className="text-xs text-muted-foreground">
                    Make good habits obvious and bad habits invisible in your environment
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Weekly Challenge */}
          <Card className="bg-gradient-to-r from-orange-500/10 to-red-500/10">
            <CardContent className="p-4">
              <div className="text-center">
                <TrendingUp className="h-8 w-8 text-orange-500 mx-auto mb-2" />
                <h3 className="mb-2">Weekly Challenge</h3>
                <p className="text-sm text-muted-foreground mb-3">
                  Complete all your habits for 5 days this week
                </p>
                <Badge className="bg-orange-500/20 text-orange-700 dark:text-orange-300">
                  Challenge Active
                </Badge>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}