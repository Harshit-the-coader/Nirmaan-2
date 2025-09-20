import { useState, useMemo } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { Bell, AlertTriangle, Flame, Target, Quote, Calendar, TrendingDown, Zap } from 'lucide-react';
import { Habit, HabitCompletion } from './types';
import { format, isYesterday, subDays, isWithinInterval, startOfWeek, endOfWeek } from 'date-fns';
import { toast } from 'sonner@2.0.3';

interface NotificationCenterProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  habits: Habit[];
  completions: HabitCompletion[];
}

const MOTIVATIONAL_QUOTES = [
  {
    text: "Success is the sum of small efforts repeated day in and day out.",
    author: "Robert Collier"
  },
  {
    text: "We are what we repeatedly do. Excellence, then, is not an act, but a habit.",
    author: "Aristotle"
  },
  {
    text: "The secret of getting ahead is getting started.",
    author: "Mark Twain"
  },
  {
    text: "Don't watch the clock; do what it does. Keep going.",
    author: "Sam Levenson"
  },
  {
    text: "A journey of a thousand miles begins with a single step.",
    author: "Lao Tzu"
  },
  {
    text: "The best time to plant a tree was 20 years ago. The second best time is now.",
    author: "Chinese Proverb"
  },
  {
    text: "Small daily improvements over time lead to stunning results.",
    author: "Robin Sharma"
  },
  {
    text: "Consistency is the key to achieving and maintaining momentum.",
    author: "Darren Hardy"
  }
];

export function NotificationCenter({ isOpen, onOpenChange, habits, completions }: NotificationCenterProps) {
  const [dismissedNotifications, setDismissedNotifications] = useState<string[]>([]);

  const notifications = useMemo(() => {
    const today = new Date();
    const yesterday = subDays(today, 1);
    const thisWeek = { start: startOfWeek(today), end: endOfWeek(today) };
    
    const notifs: Array<{
      id: string;
      type: 'streak-break' | 'low-performance' | 'motivation' | 'reminder';
      title: string;
      message: string;
      icon: React.ReactNode;
      priority: 'high' | 'medium' | 'low';
      actionable?: boolean;
    }> = [];

    // Check for broken streaks
    habits.forEach(habit => {
      const habitCompletions = completions
        .filter(c => c.habitId === habit.id && c.completed)
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

      if (habitCompletions.length > 0) {
        const lastCompletion = new Date(habitCompletions[0].date);
        const daysSinceLastCompletion = Math.floor((today.getTime() - lastCompletion.getTime()) / (1000 * 60 * 60 * 24));

        if (daysSinceLastCompletion >= 2) {
          const streakId = `streak-${habit.id}`;
          if (!dismissedNotifications.includes(streakId)) {
            notifs.push({
              id: streakId,
              type: 'streak-break',
              title: 'Streak at Risk! 🔥',
              message: `Your "${habit.name}" streak is broken. Last completed ${daysSinceLastCompletion} days ago.`,
              icon: <Flame className="h-5 w-5 text-red-500" />,
              priority: 'high',
              actionable: true
            });
          }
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
      const perfId = 'low-performance-week';
      if (!dismissedNotifications.includes(perfId)) {
        notifs.push({
          id: perfId,
          type: 'low-performance',
          title: 'Weekly Performance Alert ⚠️',
          message: `You're at ${Math.round(weeklyPerformance)}% completion this week. Let's get back on track!`,
          icon: <TrendingDown className="h-5 w-5 text-orange-500" />,
          priority: 'medium',
          actionable: true
        });
      }
    }

    // Add daily motivational quote
    const quoteId = `quote-${format(today, 'yyyy-MM-dd')}`;
    if (!dismissedNotifications.includes(quoteId)) {
      const todayQuote = MOTIVATIONAL_QUOTES[today.getDate() % MOTIVATIONAL_QUOTES.length];
      notifs.push({
        id: quoteId,
        type: 'motivation',
        title: 'Daily Inspiration ✨',
        message: `"${todayQuote.text}" - ${todayQuote.author}`,
        icon: <Quote className="h-5 w-5 text-blue-500" />,
        priority: 'low'
      });
    }

    // Check for habits not done today
    const todayStr = format(today, 'yyyy-MM-dd');
    const habitsDueToday = habits.filter(habit => {
      const todayCompletion = completions.find(c => 
        c.habitId === habit.id && format(new Date(c.date), 'yyyy-MM-dd') === todayStr
      );
      return !todayCompletion?.completed;
    });

    if (habitsDueToday.length > 0 && new Date().getHours() >= 18) { // After 6 PM reminder
      const reminderId = `reminder-${todayStr}`;
      if (!dismissedNotifications.includes(reminderId)) {
        notifs.push({
          id: reminderId,
          type: 'reminder',
          title: 'Daily Reminder 📅',
          message: `You have ${habitsDueToday.length} habit${habitsDueToday.length > 1 ? 's' : ''} left to complete today.`,
          icon: <Calendar className="h-5 w-5 text-purple-500" />,
          priority: 'medium',
          actionable: true
        });
      }
    }

    return notifs.sort((a, b) => {
      const priorityOrder = { high: 3, medium: 2, low: 1 };
      return priorityOrder[b.priority] - priorityOrder[a.priority];
    });
  }, [habits, completions, dismissedNotifications]);

  const handleDismiss = (notificationId: string) => {
    setDismissedNotifications(prev => [...prev, notificationId]);
    toast.success('Notification dismissed');
  };

  const handleMarkAllRead = () => {
    const allIds = notifications.map(n => n.id);
    setDismissedNotifications(prev => [...prev, ...allIds]);
    toast.success('All notifications marked as read');
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'border-l-red-500 bg-red-500/5';
      case 'medium': return 'border-l-orange-500 bg-orange-500/5';
      case 'low': return 'border-l-blue-500 bg-blue-500/5';
      default: return 'border-l-gray-500 bg-gray-500/5';
    }
  };

  const unreadNotifications = notifications.filter(n => !dismissedNotifications.includes(n.id));

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="mx-4 rounded-lg max-h-[90vh] overflow-y-auto" aria-describedby="notification-description">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Notifications
            {unreadNotifications.length > 0 && (
              <Badge className="bg-red-500">{unreadNotifications.length}</Badge>
            )}
          </DialogTitle>
          <DialogDescription id="notification-description">
            Stay motivated with streak reminders and daily inspiration
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {unreadNotifications.length > 0 && (
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">
                {unreadNotifications.length} unread notification{unreadNotifications.length > 1 ? 's' : ''}
              </span>
              <Button variant="ghost" size="sm" onClick={handleMarkAllRead}>
                Mark all as read
              </Button>
            </div>
          )}

          {unreadNotifications.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <Bell className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="mb-2">All caught up! 🎉</h3>
                <p className="text-muted-foreground">
                  No new notifications. Keep up the great work with your habits!
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {unreadNotifications.map((notification) => (
                <Card key={notification.id} className={`border-l-4 ${getPriorityColor(notification.priority)}`}>
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5">
                        {notification.icon}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium mb-1">{notification.title}</h4>
                        <p className="text-sm text-muted-foreground mb-3">
                          {notification.message}
                        </p>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="text-xs">
                            {notification.type.replace('-', ' ')}
                          </Badge>
                          <Badge 
                            variant={notification.priority === 'high' ? 'destructive' : 'secondary'} 
                            className="text-xs"
                          >
                            {notification.priority} priority
                          </Badge>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDismiss(notification.id)}
                      >
                        Dismiss
                      </Button>
                    </div>

                    {notification.actionable && (
                      <>
                        <Separator className="my-3" />
                        <div className="flex gap-2">
                          {notification.type === 'streak-break' && (
                            <Button 
                              size="sm" 
                              className="flex-1"
                              onClick={() => {
                                onOpenChange(false);
                                toast.success('Let\'s get back on track! 💪');
                              }}
                            >
                              <Zap className="h-4 w-4 mr-1" />
                              Get Back on Track
                            </Button>
                          )}
                          {notification.type === 'low-performance' && (
                            <Button 
                              size="sm" 
                              className="flex-1"
                              onClick={() => {
                                onOpenChange(false);
                                toast.success('Time to boost your performance! 🚀');
                              }}
                            >
                              <Target className="h-4 w-4 mr-1" />
                              View Analytics
                            </Button>
                          )}
                          {notification.type === 'reminder' && (
                            <Button 
                              size="sm" 
                              className="flex-1"
                              onClick={() => {
                                onOpenChange(false);
                                toast.success('Let\'s complete those habits! ✅');
                              }}
                            >
                              <Calendar className="h-4 w-4 mr-1" />
                              Complete Habits
                            </Button>
                          )}
                        </div>
                      </>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        <div className="flex gap-2 pt-4">
          <Button variant="outline" onClick={() => onOpenChange(false)} className="flex-1">
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}