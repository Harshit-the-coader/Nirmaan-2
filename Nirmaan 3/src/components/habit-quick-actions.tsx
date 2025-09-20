import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { Badge } from './ui/badge';
import { Clock, MessageCircle, BarChart3, Edit, Trash2 } from 'lucide-react';
import { Habit, HabitCompletion } from './types';
import { format } from 'date-fns';

interface HabitQuickActionsProps {
  habit: Habit;
  completions: HabitCompletion[];
  onAddNote: (habitId: string, note: string) => void;
  onEdit: (habit: Habit) => void;
  onDelete: (habitId: string) => void;
}

export function HabitQuickActions({ 
  habit, 
  completions, 
  onAddNote, 
  onEdit, 
  onDelete 
}: HabitQuickActionsProps) {
  const [noteDialog, setNoteDialog] = useState(false);
  const [noteText, setNoteText] = useState('');
  const [statsDialog, setStatsDialog] = useState(false);

  const handleAddNote = () => {
    if (noteText.trim()) {
      onAddNote(habit.id, noteText.trim());
      setNoteText('');
      setNoteDialog(false);
    }
  };

  // Calculate habit statistics
  const habitCompletions = completions.filter(c => c.habitId === habit.id && c.completed);
  const totalDays = completions.filter(c => c.habitId === habit.id).length;
  const completionRate = totalDays > 0 ? Math.round((habitCompletions.length / totalDays) * 100) : 0;
  
  // Calculate current streak
  const today = new Date();
  let currentStreak = 0;
  const sortedCompletions = habitCompletions
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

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

  const recentNotes = completions
    .filter(c => c.habitId === habit.id && c.notes)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);

  return (
    <>
      {/* Quick Action Buttons */}
      <div className="flex items-center justify-between mt-3 pt-3 border-t border-muted/30">
        <div className="flex gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setNoteDialog(true)}
            className="h-8 text-xs"
          >
            <MessageCircle className="h-3 w-3 mr-1" />
            Note
          </Button>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setStatsDialog(true)}
            className="h-8 text-xs"
          >
            <BarChart3 className="h-3 w-3 mr-1" />
            Stats
          </Button>
        </div>

        <div className="flex gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onEdit(habit)}
            className="h-8 w-8 p-0"
          >
            <Edit className="h-3 w-3" />
          </Button>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onDelete(habit.id)}
            className="h-8 w-8 p-0 text-destructive hover:text-destructive"
          >
            <Trash2 className="h-3 w-3" />
          </Button>
        </div>
      </div>

      {/* Add Note Dialog */}
      <Dialog open={noteDialog} onOpenChange={setNoteDialog}>
        <DialogContent aria-describedby="note-description">
          <DialogHeader>
            <DialogTitle>Add Note for {habit.name}</DialogTitle>
            <DialogDescription id="note-description">
              Add your thoughts, observations, or reflections about this habit.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <Textarea
              placeholder="How did this habit go today? Any thoughts or observations..."
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              rows={4}
            />
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setNoteDialog(false)}>
                Cancel
              </Button>
              <Button onClick={handleAddNote} disabled={!noteText.trim()}>
                Add Note
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Stats Dialog */}
      <Dialog open={statsDialog} onOpenChange={setStatsDialog}>
        <DialogContent aria-describedby="stats-description">
          <DialogHeader>
            <DialogTitle>{habit.name} Statistics</DialogTitle>
            <DialogDescription id="stats-description">
              View detailed statistics and insights for this habit.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {/* Key Stats */}
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center p-3 rounded-lg bg-muted/50">
                <div className="text-2xl font-bold text-primary">{currentStreak}</div>
                <div className="text-xs text-muted-foreground">Current Streak</div>
              </div>
              <div className="text-center p-3 rounded-lg bg-muted/50">
                <div className="text-2xl font-bold text-primary">{completionRate}%</div>
                <div className="text-xs text-muted-foreground">Success Rate</div>
              </div>
              <div className="text-center p-3 rounded-lg bg-muted/50">
                <div className="text-2xl font-bold text-primary">{habitCompletions.length}</div>
                <div className="text-xs text-muted-foreground">Total Completed</div>
              </div>
            </div>

            {/* Habit Details */}
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Category:</span>
                <Badge variant="outline">{habit.category}</Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Created:</span>
                <span className="text-sm">{format(new Date(habit.createdDate), 'MMM dd, yyyy')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Frequency:</span>
                <span className="text-sm capitalize">{habit.frequency}</span>
              </div>
            </div>

            {/* Recent Notes */}
            {recentNotes.length > 0 && (
              <div className="space-y-2">
                <h4 className="font-medium text-sm">Recent Notes</h4>
                <div className="space-y-2 max-h-32 overflow-y-auto">
                  {recentNotes.map((completion) => (
                    <div key={completion.id} className="p-2 rounded bg-muted/30">
                      <div className="flex justify-between items-start mb-1">
                        <span className="text-xs text-muted-foreground">
                          {format(new Date(completion.date), 'MMM dd')}
                        </span>
                      </div>
                      <p className="text-xs">{completion.notes}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}