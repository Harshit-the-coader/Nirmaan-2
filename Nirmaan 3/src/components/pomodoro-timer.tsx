import { useState, useEffect, useRef } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Progress } from './ui/progress';
import { Play, Pause, RotateCcw, Coffee, Clock } from 'lucide-react';
import { Habit } from './types';

interface PomodoroTimerProps {
  habits: Habit[];
  onSessionComplete: (habitId?: string, sessionType: 'work' | 'break') => void;
}

export function PomodoroTimer({ habits, onSessionComplete }: PomodoroTimerProps) {
  const [selectedHabitId, setSelectedHabitId] = useState<string>('');
  const [sessionType, setSessionType] = useState<'work' | 'break'>('work');
  const [timeLeft, setTimeLeft] = useState(25 * 60); // 25 minutes in seconds
  const [totalTime, setTotalTime] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [sessionsCompleted, setSessionsCompleted] = useState(0);
  
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const workDuration = 25 * 60; // 25 minutes
  const shortBreakDuration = 5 * 60; // 5 minutes
  const longBreakDuration = 15 * 60; // 15 minutes

  useEffect(() => {
    // Create audio context for notification sound
    audioRef.current = new Audio();
    audioRef.current.src = 'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmUdCimN2/nJeioHJXrJ9N2QP';
    
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (isRunning && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      handleSessionComplete();
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, timeLeft]);

  const handleSessionComplete = () => {
    setIsRunning(false);
    
    // Play notification sound
    if (audioRef.current) {
      audioRef.current.play().catch(() => {
        // Ignore audio play errors
      });
    }

    // Send session completion event
    onSessionComplete(selectedHabitId === 'none' ? undefined : selectedHabitId || undefined, sessionType);

    if (sessionType === 'work') {
      const newSessionsCompleted = sessionsCompleted + 1;
      setSessionsCompleted(newSessionsCompleted);
      
      // Switch to break
      if (newSessionsCompleted % 4 === 0) {
        // Long break after 4 sessions
        setSessionType('break');
        setTimeLeft(longBreakDuration);
        setTotalTime(longBreakDuration);
      } else {
        // Short break
        setSessionType('break');
        setTimeLeft(shortBreakDuration);
        setTotalTime(shortBreakDuration);
      }
    } else {
      // Switch back to work
      setSessionType('work');
      setTimeLeft(workDuration);
      setTotalTime(workDuration);
    }
  };

  const handleStart = () => {
    setIsRunning(true);
  };

  const handlePause = () => {
    setIsRunning(false);
  };

  const handleReset = () => {
    setIsRunning(false);
    if (sessionType === 'work') {
      setTimeLeft(workDuration);
      setTotalTime(workDuration);
    } else {
      const breakDuration = sessionsCompleted % 4 === 0 ? longBreakDuration : shortBreakDuration;
      setTimeLeft(breakDuration);
      setTotalTime(breakDuration);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = ((totalTime - timeLeft) / totalTime) * 100;

  const selectedHabit = habits.find(h => h.id === selectedHabitId);

  return (
    <Card className="p-6">
      <div className="text-center space-y-6">
        <div className="flex items-center justify-center gap-2 mb-4">
          {sessionType === 'work' ? (
            <Clock className="h-5 w-5 text-blue-500" />
          ) : (
            <Coffee className="h-5 w-5 text-green-500" />
          )}
          <h2 className="text-lg">
            {sessionType === 'work' ? 'Focus Time' : 'Break Time'}
          </h2>
        </div>

        {sessionType === 'work' && (
          <div className="mb-4">
            <label className="block text-sm mb-2">Focus on habit (optional):</label>
            <Select value={selectedHabitId} onValueChange={setSelectedHabitId}>
              <SelectTrigger>
                <SelectValue placeholder="Select a habit to focus on" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">No specific habit</SelectItem>
                {habits.map((habit) => (
                  <SelectItem key={habit.id} value={habit.id}>
                    <div className="flex items-center gap-2">
                      <div 
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: habit.color }}
                      />
                      {habit.name}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        {selectedHabit && sessionType === 'work' && (
          <div className="bg-muted p-3 rounded-lg">
            <div className="flex items-center gap-2 justify-center">
              <div 
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: selectedHabit.color }}
              />
              <span className="text-sm">Focusing on: {selectedHabit.name}</span>
            </div>
          </div>
        )}

        <div className="space-y-4">
          <div className="text-6xl font-mono">
            {formatTime(timeLeft)}
          </div>
          
          <Progress 
            value={progress} 
            className="h-2"
          />
          
          <div className="text-sm text-muted-foreground">
            Session {sessionsCompleted + 1} • {progress.toFixed(0)}% complete
          </div>
        </div>

        <div className="flex gap-2 justify-center">
          {!isRunning ? (
            <Button onClick={handleStart} size="lg" className="px-8">
              <Play className="h-4 w-4 mr-2" />
              Start
            </Button>
          ) : (
            <Button onClick={handlePause} size="lg" variant="outline" className="px-8">
              <Pause className="h-4 w-4 mr-2" />
              Pause
            </Button>
          )}
          
          <Button onClick={handleReset} size="lg" variant="outline">
            <RotateCcw className="h-4 w-4 mr-2" />
            Reset
          </Button>
        </div>

        <div className="text-xs text-muted-foreground">
          Work: 25min • Short Break: 5min • Long Break: 15min
        </div>
      </div>
    </Card>
  );
}