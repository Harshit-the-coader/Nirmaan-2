import { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Flame, Trophy, Star, Sparkles, Zap } from 'lucide-react';
import { motion } from 'motion/react';

interface StreakCelebrationProps {
  isOpen: boolean;
  onClose: () => void;
  streakCount: number;
  habitName: string;
}

export function StreakCelebration({ isOpen, onClose, streakCount, habitName }: StreakCelebrationProps) {
  const [confetti, setConfetti] = useState<{ id: number; x: number; y: number }[]>([]);

  useEffect(() => {
    if (isOpen) {
      // Generate confetti particles
      const particles = Array.from({ length: 20 }, (_, i) => ({
        id: i,
        x: Math.random() * 100,
        y: Math.random() * 100
      }));
      setConfetti(particles);
    }
  }, [isOpen]);

  const getCelebrationMessage = (streak: number) => {
    if (streak === 1) return "Great start! 🎉";
    if (streak === 3) return "Building momentum! 💪";
    if (streak === 7) return "One week strong! 🔥";
    if (streak === 14) return "Two weeks in a row! ⚡";
    if (streak === 30) return "One month champion! 🏆";
    if (streak === 50) return "Halfway to 100! 🌟";
    if (streak === 100) return "Century club! 🎊";
    if (streak % 10 === 0) return `${streak} days strong! 💎`;
    return "Keep going! 🚀";
  };

  const getStreakIcon = (streak: number) => {
    if (streak >= 100) return <Trophy className="h-12 w-12 text-yellow-500" />;
    if (streak >= 30) return <Star className="h-12 w-12 text-purple-500" />;
    if (streak >= 7) return <Flame className="h-12 w-12 text-orange-500" />;
    return <Zap className="h-12 w-12 text-blue-500" />;
  };

  const getStreakColor = (streak: number) => {
    if (streak >= 100) return "from-yellow-500/20 to-orange-500/20";
    if (streak >= 30) return "from-purple-500/20 to-pink-500/20";
    if (streak >= 7) return "from-orange-500/20 to-red-500/20";
    return "from-blue-500/20 to-cyan-500/20";
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="mx-4 rounded-lg overflow-hidden" aria-describedby="streak-description">
        <DialogHeader className="sr-only">
          <DialogTitle>Streak Milestone Celebration</DialogTitle>
          <DialogDescription id="streak-description">
            Congratulations on reaching a {streakCount} day streak for {habitName}!
          </DialogDescription>
        </DialogHeader>
        <div className={`relative p-6 text-center bg-gradient-to-br ${getStreakColor(streakCount)}`}>
          {/* Confetti Animation */}
          {confetti.map((particle) => (
            <motion.div
              key={particle.id}
              className="absolute w-2 h-2 bg-primary rounded-full"
              initial={{ 
                x: `${particle.x}%`, 
                y: `${particle.y}%`,
                opacity: 0,
                scale: 0
              }}
              animate={{ 
                y: "150%",
                opacity: [0, 1, 1, 0],
                scale: [0, 1, 1, 0],
                rotate: [0, 180, 360]
              }}
              transition={{ 
                duration: 2,
                delay: Math.random() * 0.5,
                ease: "easeOut"
              }}
            />
          ))}

          {/* Main Content */}
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5, ease: "backOut" }}
          >
            <div className="mb-4">
              {getStreakIcon(streakCount)}
            </div>
            
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.5 }}
            >
              <h2 className="mb-2">Streak Milestone!</h2>
              <p className="text-muted-foreground mb-4">
                {getCelebrationMessage(streakCount)}
              </p>
            </motion.div>

            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.4, duration: 0.5, type: "spring" }}
              className="mb-4"
            >
              <div className="text-4xl font-bold text-primary mb-2">
                {streakCount}
              </div>
              <Badge className="mb-3 bg-primary/20 text-primary-foreground">
                Day Streak
              </Badge>
            </motion.div>

            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.6, duration: 0.5 }}
            >
              <p className="text-sm text-muted-foreground mb-4">
                for <span className="font-medium">{habitName}</span>
              </p>

              <div className="space-y-2 mb-6">
                <div className="flex items-center justify-center gap-2 text-sm">
                  <Sparkles className="h-4 w-4 text-yellow-500" />
                  <span>You're building an amazing habit!</span>
                </div>
                
                {streakCount >= 7 && (
                  <div className="text-xs text-muted-foreground">
                    🎯 Consistency is the key to lasting change
                  </div>
                )}
              </div>

              <Button onClick={onClose} className="w-full">
                Keep Going! 🚀
              </Button>
            </motion.div>
          </motion.div>
        </div>
      </DialogContent>
    </Dialog>
  );
}