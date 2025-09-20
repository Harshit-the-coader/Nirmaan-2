import { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import { Habit, HabitCompletion } from './types';
import { format, subDays, eachDayOfInterval, isWithinInterval, startOfWeek, endOfWeek } from 'date-fns';
import { TrendingUp, Target, Calendar, Flame } from 'lucide-react';

interface AnalyticsDashboardProps {
  habits: Habit[];
  completions: HabitCompletion[];
}

export function AnalyticsDashboard({ habits, completions }: AnalyticsDashboardProps) {
  const analytics = useMemo(() => {
    const today = new Date();
    const last30Days = eachDayOfInterval({
      start: subDays(today, 29),
      end: today
    });

    // Daily completion rates for the last 30 days
    const dailyData = last30Days.map(date => {
      const dateStr = format(date, 'yyyy-MM-dd');
      const dayCompletions = completions.filter(c => 
        format(new Date(c.date), 'yyyy-MM-dd') === dateStr && c.completed
      );
      
      return {
        date: format(date, 'MMM dd'),
        completions: dayCompletions.length,
        rate: habits.length > 0 ? Math.round((dayCompletions.length / habits.length) * 100) : 0
      };
    });

    // Habit-specific analytics
    const habitStats = habits.map(habit => {
      const habitCompletions = completions.filter(c => c.habitId === habit.id && c.completed);
      const last30DaysCompletions = habitCompletions.filter(c => 
        isWithinInterval(new Date(c.date), { start: subDays(today, 29), end: today })
      );

      // Calculate current streak
      const sortedCompletions = habitCompletions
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

      // Calculate best streak
      let bestStreak = 0;
      let tempStreak = 0;
      const allDates = eachDayOfInterval({
        start: new Date(habit.createdDate),
        end: today
      });

      allDates.forEach(date => {
        const dateStr = format(date, 'yyyy-MM-dd');
        const hasCompletion = habitCompletions.some(c => 
          format(new Date(c.date), 'yyyy-MM-dd') === dateStr
        );
        
        if (hasCompletion) {
          tempStreak++;
          bestStreak = Math.max(bestStreak, tempStreak);
        } else {
          tempStreak = 0;
        }
      });

      return {
        ...habit,
        totalCompletions: habitCompletions.length,
        last30DaysCompletions: last30DaysCompletions.length,
        completionRate: Math.round((last30DaysCompletions.length / 30) * 100),
        currentStreak,
        bestStreak
      };
    });

    // Category breakdown
    const categoryData = habits.reduce((acc, habit) => {
      const habitCompletions = completions.filter(c => 
        c.habitId === habit.id && 
        c.completed &&
        isWithinInterval(new Date(c.date), { start: subDays(today, 29), end: today })
      ).length;
      
      acc[habit.category] = (acc[habit.category] || 0) + habitCompletions;
      return acc;
    }, {} as Record<string, number>);

    const categoryChartData = Object.entries(categoryData).map(([category, completions]) => ({
      category,
      completions,
      color: habits.find(h => h.category === category)?.color || '#8884d8'
    }));

    // Weekly comparison
    const thisWeekStart = startOfWeek(today);
    const thisWeekEnd = endOfWeek(today);
    const lastWeekStart = startOfWeek(subDays(today, 7));
    const lastWeekEnd = endOfWeek(subDays(today, 7));

    const thisWeekCompletions = completions.filter(c => 
      c.completed && isWithinInterval(new Date(c.date), { start: thisWeekStart, end: thisWeekEnd })
    ).length;

    const lastWeekCompletions = completions.filter(c => 
      c.completed && isWithinInterval(new Date(c.date), { start: lastWeekStart, end: lastWeekEnd })
    ).length;

    const weeklyChange = lastWeekCompletions > 0 
      ? Math.round(((thisWeekCompletions - lastWeekCompletions) / lastWeekCompletions) * 100)
      : 0;

    return {
      dailyData,
      habitStats,
      categoryChartData,
      thisWeekCompletions,
      lastWeekCompletions,
      weeklyChange,
      totalHabits: habits.length,
      totalCompletions: completions.filter(c => c.completed).length
    };
  }, [habits, completions]);

  const bestPerformingHabit = analytics.habitStats.reduce((best, habit) => 
    habit.completionRate > (best?.completionRate || 0) ? habit : best
  , null as any);

  const longestStreak = Math.max(...analytics.habitStats.map(h => h.bestStreak), 0);

  return (
    <div className="space-y-6">
      {/* Overview Cards */}
      <div className="grid grid-cols-2 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Target className="h-4 w-4 text-blue-500" />
              <div>
                <p className="text-2xl font-bold">{analytics.totalHabits}</p>
                <p className="text-xs text-muted-foreground">Active Habits</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-green-500" />
              <div>
                <p className="text-2xl font-bold">{analytics.totalCompletions}</p>
                <p className="text-xs text-muted-foreground">Total Completions</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-orange-500" />
              <div>
                <p className="text-2xl font-bold">{analytics.thisWeekCompletions}</p>
                <p className="text-xs text-muted-foreground">This Week</p>
                {analytics.weeklyChange !== 0 && (
                  <Badge variant={analytics.weeklyChange > 0 ? "default" : "destructive"} className="text-xs">
                    {analytics.weeklyChange > 0 ? '+' : ''}{analytics.weeklyChange}%
                  </Badge>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Flame className="h-4 w-4 text-red-500" />
              <div>
                <p className="text-2xl font-bold">{longestStreak}</p>
                <p className="text-xs text-muted-foreground">Best Streak</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="trends" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="trends">Trends</TabsTrigger>
          <TabsTrigger value="habits">Habits</TabsTrigger>
          <TabsTrigger value="categories">Categories</TabsTrigger>
        </TabsList>

        <TabsContent value="trends">
          <Card>
            <CardHeader>
              <CardTitle>Daily Completion Rate (Last 30 Days)</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={analytics.dailyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Line 
                    type="monotone" 
                    dataKey="rate" 
                    stroke="#8884d8" 
                    strokeWidth={2}
                    dot={{ r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="habits">
          <div className="space-y-4">
            {bestPerformingHabit && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <div 
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: bestPerformingHabit.color }}
                    />
                    Best Performing: {bestPerformingHabit.name}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div>
                      <p className="text-2xl font-bold">{bestPerformingHabit.completionRate}%</p>
                      <p className="text-xs text-muted-foreground">Completion Rate</p>
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{bestPerformingHabit.currentStreak}</p>
                      <p className="text-xs text-muted-foreground">Current Streak</p>
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{bestPerformingHabit.bestStreak}</p>
                      <p className="text-xs text-muted-foreground">Best Streak</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            <Card>
              <CardHeader>
                <CardTitle>Habit Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {analytics.habitStats.map((habit) => (
                    <div key={habit.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <div 
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: habit.color }}
                        />
                        <div>
                          <p className="font-medium">{habit.name}</p>
                          <p className="text-sm text-muted-foreground">{habit.category}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold">{habit.completionRate}%</p>
                        <p className="text-xs text-muted-foreground">
                          {habit.currentStreak} day streak
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="categories">
          <Card>
            <CardHeader>
              <CardTitle>Completions by Category (Last 30 Days)</CardTitle>
            </CardHeader>
            <CardContent>
              {analytics.categoryChartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={analytics.categoryChartData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ category, completions }) => `${category}: ${completions}`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="completions"
                    >
                      {analytics.categoryChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  No data available yet. Complete some habits to see analytics!
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}