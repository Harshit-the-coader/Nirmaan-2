import { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Avatar, Avatar as AvatarBase, AvatarFallback } from './ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Trophy, Medal, Award, Crown, Users, Plus, Flame } from 'lucide-react';
import { Habit, HabitCompletion, LeaderboardStats } from './types';
import { AddFriendDialog } from './add-friend-dialog';
import { toast } from 'sonner@2.0.3';
import { format, subDays, isWithinInterval, startOfWeek, endOfWeek, startOfMonth, endOfMonth } from 'date-fns';

interface LeaderboardProps {
  habits: Habit[];
  completions: HabitCompletion[];
}

// Mock data for demonstration - in real app this would come from Supabase
const MOCK_FRIENDS: LeaderboardStats[] = [
  {
    userId: 'friend1',
    username: 'Ayush',
    avatar: '💻',
    weeklyCompletions: 28,
    monthlyCompletions: 95,
    currentStreak: 12,
    bestStreak: 23,
    totalHabits: 6,
    completionRate: 89,
    rank: 1
  },
  {
    userId: 'friend2', 
    username: 'Harshit',
    avatar: '🎯',
    weeklyCompletions: 25,
    monthlyCompletions: 88,
    currentStreak: 8,
    bestStreak: 15,
    totalHabits: 5,
    completionRate: 86,
    rank: 2
  },
  {
    userId: 'friend3',
    username: 'Sapnil',
    avatar: '🚀', 
    weeklyCompletions: 24,
    monthlyCompletions: 85,
    currentStreak: 10,
    bestStreak: 20,
    totalHabits: 6,
    completionRate: 83,
    rank: 3
  },
  {
    userId: 'friend4',
    username: 'Prabhat',
    avatar: '🏃‍♂️',
    weeklyCompletions: 22,
    monthlyCompletions: 82,
    currentStreak: 15,
    bestStreak: 28,
    totalHabits: 7,
    completionRate: 78,
    rank: 5
  },
  {
    userId: 'friend5',
    username: 'Abhay',
    avatar: '🎨',
    weeklyCompletions: 21,
    monthlyCompletions: 79,
    currentStreak: 7,
    bestStreak: 16,
    totalHabits: 5,
    completionRate: 81,
    rank: 6
  },
  {
    userId: 'friend6',
    username: 'Ganesh',
    avatar: '📚',
    weeklyCompletions: 19,
    monthlyCompletions: 76,
    currentStreak: 5,
    bestStreak: 18,
    totalHabits: 4,
    completionRate: 85,
    rank: 7
  },
  {
    userId: 'friend7',
    username: 'Aman',
    avatar: '⚡',
    weeklyCompletions: 18,
    monthlyCompletions: 74,
    currentStreak: 6,
    bestStreak: 14,
    totalHabits: 4,
    completionRate: 79,
    rank: 8
  }
];

export function Leaderboard({ habits, completions }: LeaderboardProps) {
  const [addFriendOpen, setAddFriendOpen] = useState(false);
  const [friends, setFriends] = useState(MOCK_FRIENDS);
  const userStats = useMemo(() => {
    const today = new Date();
    const thisWeekStart = startOfWeek(today);
    const thisWeekEnd = endOfWeek(today);
    const thisMonthStart = startOfMonth(today);
    const thisMonthEnd = endOfMonth(today);

    const weeklyCompletions = completions.filter(c => 
      c.completed && isWithinInterval(new Date(c.date), { start: thisWeekStart, end: thisWeekEnd })
    ).length;

    const monthlyCompletions = completions.filter(c => 
      c.completed && isWithinInterval(new Date(c.date), { start: thisMonthStart, end: thisMonthEnd })
    ).length;

    // Calculate current streak
    const sortedCompletions = completions
      .filter(c => c.completed)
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
    const last90Days = Array.from({ length: 90 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - i);
      return format(date, 'yyyy-MM-dd');
    }).reverse();

    last90Days.forEach(date => {
      const hasCompletion = completions.some(c => 
        c.completed && format(new Date(c.date), 'yyyy-MM-dd') === date
      );
      
      if (hasCompletion) {
        tempStreak++;
        bestStreak = Math.max(bestStreak, tempStreak);
      } else {
        tempStreak = 0;
      }
    });

    const completionRate = habits.length > 0 
      ? Math.round((monthlyCompletions / (habits.length * 30)) * 100) 
      : 0;

    return {
      userId: 'user',
      username: 'You',
      avatar: '👤',
      weeklyCompletions,
      monthlyCompletions,
      currentStreak,
      bestStreak,
      totalHabits: habits.length,
      completionRate,
      rank: 4 // User is ranked 4th in this example
    };
  }, [habits, completions]);

  const allStats = [
    ...friends.slice(0, 3), // Top 3 friends
    userStats, // User in 4th place
    ...friends.slice(3) // Remaining friends
  ].sort((a, b) => b.weeklyCompletions - a.weeklyCompletions);

  const handleAddFriend = (friend: any) => {
    const newFriend: LeaderboardStats = {
      userId: friend.id,
      username: friend.username,
      avatar: friend.avatar,
      weeklyCompletions: friend.weeklyScore,
      monthlyCompletions: friend.weeklyScore * 4,
      currentStreak: Math.floor(Math.random() * 15) + 1,
      bestStreak: Math.floor(Math.random() * 30) + 15,
      totalHabits: Math.floor(Math.random() * 8) + 3,
      completionRate: Math.floor(Math.random() * 20) + 75,
      rank: friends.length + 1
    };
    
    setFriends(prev => [...prev, newFriend]);
    setAddFriendOpen(false);
  };

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1: return <Crown className="h-5 w-5 text-yellow-500" />;
      case 2: return <Medal className="h-5 w-5 text-gray-400" />;
      case 3: return <Award className="h-5 w-5 text-amber-600" />;
      default: return <Trophy className="h-5 w-5 text-muted-foreground" />;
    }
  };

  const getRankColor = (rank: number) => {
    switch (rank) {
      case 1: return "bg-gradient-to-r from-yellow-500/20 to-yellow-400/20 border-yellow-500/30";
      case 2: return "bg-gradient-to-r from-gray-400/20 to-gray-300/20 border-gray-400/30";
      case 3: return "bg-gradient-to-r from-amber-600/20 to-amber-500/20 border-amber-600/30";
      default: return "";
    }
  };

  return (
    <div className="space-y-6">
      {/* Header with Add Friends */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="flex items-center gap-2 mb-1">
                <Trophy className="h-5 w-5 text-primary" />
                Friends Leaderboard
              </h2>
              <p className="text-sm text-muted-foreground">
                Compare your progress with friends
              </p>
            </div>
            <Button size="sm" variant="outline" onClick={() => setAddFriendOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Add Friends
            </Button>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="weekly" className="space-y-4">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="weekly">This Week</TabsTrigger>
          <TabsTrigger value="monthly">This Month</TabsTrigger>
        </TabsList>

        <TabsContent value="weekly">
          <div className="space-y-3">
            {allStats.map((user, index) => (
              <Card 
                key={user.userId} 
                className={`${getRankColor(index + 1)} ${user.userId === 'user' ? 'ring-2 ring-primary/20' : ''}`}
              >
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2">
                      {getRankIcon(index + 1)}
                      <span className="text-sm font-medium">#{index + 1}</span>
                    </div>
                    
                    <div className="flex items-center gap-3 flex-1">
                      <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center text-lg">
                        {user.avatar}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-medium">{user.username}</h3>
                          {user.userId === 'user' && (
                            <Badge variant="secondary" className="text-xs">You</Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span>{user.weeklyCompletions} completed</span>
                          <div className="flex items-center gap-1">
                            <Flame className="h-3 w-3 text-orange-500" />
                            <span>{user.currentStreak}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="text-lg font-bold text-primary">
                        {user.weeklyCompletions}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {user.completionRate}% rate
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="monthly">
          <div className="space-y-3">
            {allStats
              .sort((a, b) => b.monthlyCompletions - a.monthlyCompletions)
              .map((user, index) => (
              <Card 
                key={user.userId} 
                className={`${getRankColor(index + 1)} ${user.userId === 'user' ? 'ring-2 ring-primary/20' : ''}`}
              >
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2">
                      {getRankIcon(index + 1)}
                      <span className="text-sm font-medium">#{index + 1}</span>
                    </div>
                    
                    <div className="flex items-center gap-3 flex-1">
                      <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center text-lg">
                        {user.avatar}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-medium">{user.username}</h3>
                          {user.userId === 'user' && (
                            <Badge variant="secondary" className="text-xs">You</Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span>{user.monthlyCompletions} completed</span>
                          <span>{user.bestStreak} best streak</span>
                        </div>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="text-lg font-bold text-primary">
                        {user.monthlyCompletions}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {user.totalHabits} habits
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* Achievement Cards */}
      <div className="grid grid-cols-2 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <Crown className="h-8 w-8 text-yellow-500 mx-auto mb-2" />
            <h3 className="font-medium mb-1">Weekly Champion</h3>
            <p className="text-sm text-muted-foreground">
              {allStats[0]?.username}
            </p>
            <p className="text-lg font-bold text-primary">
              {allStats[0]?.weeklyCompletions}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 text-center">
            <Flame className="h-8 w-8 text-orange-500 mx-auto mb-2" />
            <h3 className="font-medium mb-1">Longest Streak</h3>
            <p className="text-sm text-muted-foreground">
              {allStats.reduce((max, user) => user.bestStreak > max.bestStreak ? user : max).username}
            </p>
            <p className="text-lg font-bold text-primary">
              {Math.max(...allStats.map(u => u.bestStreak))} days
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Empty State for No Friends */}
      {friends.length === 0 && (
        <Card>
          <CardContent className="p-8 text-center">
            <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="mb-2">No Friends Yet</h3>
            <p className="text-muted-foreground mb-4">
              Invite friends to compare your progress and stay motivated together!
            </p>
            <Button onClick={() => setAddFriendOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Invite Friends
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Add Friend Dialog */}
      <AddFriendDialog
        isOpen={addFriendOpen}
        onOpenChange={setAddFriendOpen}
        onAddFriend={handleAddFriend}
      />
    </div>
  );
}