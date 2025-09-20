import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Textarea } from './ui/textarea';
import { Plus } from 'lucide-react';
import { Habit } from './types';

interface AddHabitDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (habit: Omit<Habit, 'id' | 'createdDate'>) => void;
  editingHabit?: Habit | null;
  trigger?: React.ReactNode;
}

const HABIT_CATEGORIES = [
  'Health & Fitness',
  'Productivity',
  'Learning',
  'Mindfulness',
  'Social',
  'Hobbies',
  'Finance',
  'Home',
  'Other'
];

const HABIT_COLORS = [
  '#ef4444', // red
  '#f97316', // orange
  '#eab308', // yellow
  '#22c55e', // green
  '#06b6d4', // cyan
  '#3b82f6', // blue
  '#8b5cf6', // violet
  '#ec4899', // pink
  '#64748b', // slate
];

export function AddHabitDialog({ isOpen, onOpenChange, onSave, editingHabit, trigger }: AddHabitDialogProps) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [color, setColor] = useState(HABIT_COLORS[0]);
  const [frequency, setFrequency] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  const [icon, setIcon] = useState('⭐');
  const [description, setDescription] = useState('');

  useEffect(() => {
    if (editingHabit) {
      setName(editingHabit.name);
      setCategory(editingHabit.category);
      setColor(editingHabit.color);
      setFrequency(editingHabit.frequency);
      setDescription(editingHabit.description || '');
      setIcon(editingHabit.icon || '⭐');
    } else {
      // Reset form
      setName('');
      setCategory('');
      setColor(HABIT_COLORS[0]);
      setFrequency('daily');
      setDescription('');
      setIcon('⭐');
    }
  }, [editingHabit, isOpen]);

  const handleSave = () => {
    if (!name.trim() || !category) return;

    onSave({
      name: name.trim(),
      category,
      color,
      frequency,
      description: description.trim() || undefined,
      icon,
      reminderTime: null,
      isActive: true
    });

    onOpenChange(false);
  };

  const defaultTrigger = (
    <Button className="fixed bottom-20 right-4 h-14 w-14 rounded-full shadow-lg z-50">
      <Plus className="h-6 w-6" />
    </Button>
  );

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      {trigger && (
        <DialogTrigger asChild>
          {trigger}
        </DialogTrigger>
      )}
      <DialogContent className="mx-4 rounded-lg" aria-describedby="habit-description">
        <DialogHeader>
          <DialogTitle>
            {editingHabit ? 'Edit Habit' : 'Add New Habit'}
          </DialogTitle>
          <DialogDescription id="habit-description">
            {editingHabit 
              ? 'Update your habit details below.' 
              : 'Create a new habit to track your progress and build better routines.'
            }
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4">
          <div>
            <Label htmlFor="habit-name">Habit Name *</Label>
            <Input
              id="habit-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Drink 8 glasses of water"
              className="mt-1"
            />
          </div>

          <div>
            <Label htmlFor="habit-category">Category *</Label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger className="mt-1">
                <SelectValue placeholder="Select a category" />
              </SelectTrigger>
              <SelectContent>
                {HABIT_CATEGORIES.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="habit-frequency">Target Frequency</Label>
            <Select value={frequency} onValueChange={(value: 'daily' | 'weekly' | 'monthly') => setFrequency(value)}>
              <SelectTrigger className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="daily">Daily</SelectItem>
                <SelectItem value="weekly">Weekly</SelectItem>
                <SelectItem value="monthly">Monthly</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>Icon</Label>
            <div className="flex gap-2 mt-2 flex-wrap">
              {['⭐', '💪', '📚', '💧', '🏃‍♂️', '🧘‍♂️', '💻', '🎯', '🌱', '⚡', '🏆', '🎨'].map((iconOption) => (
                <button
                  key={iconOption}
                  onClick={() => setIcon(iconOption)}
                  className={`w-10 h-10 rounded-lg border-2 text-lg flex items-center justify-center ${
                    icon === iconOption ? 'border-primary bg-primary/10' : 'border-muted hover:border-primary/50'
                  }`}
                >
                  {iconOption}
                </button>
              ))}
            </div>
          </div>

          <div>
            <Label>Color</Label>
            <div className="flex gap-2 mt-2">
              {HABIT_COLORS.map((colorOption) => (
                <button
                  key={colorOption}
                  onClick={() => setColor(colorOption)}
                  className={`w-8 h-8 rounded-full border-2 ${
                    color === colorOption ? 'border-foreground' : 'border-transparent'
                  }`}
                  style={{ backgroundColor: colorOption }}
                />
              ))}
            </div>
          </div>

          <div>
            <Label htmlFor="habit-description">Description (Optional)</Label>
            <Textarea
              id="habit-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add notes about this habit..."
              className="mt-1"
              rows={3}
            />
          </div>
        </div>

        <div className="flex gap-2 pt-4">
          <Button variant="outline" onClick={() => onOpenChange(false)} className="flex-1">
            Cancel
          </Button>
          <Button 
            onClick={handleSave} 
            disabled={!name.trim() || !category}
            className="flex-1"
          >
            {editingHabit ? 'Update' : 'Add'} Habit
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}