import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Plus, Lightbulb, Sparkles, TrendingUp } from 'lucide-react';
import { Habit } from './types';

interface HabitSuggestion {
  id: string;
  name: string;
  description: string;
  category: string;
  color: string;
  icon: string;
  difficulty: 'easy' | 'medium' | 'hard';
  timeEstimate: string;
  benefits: string[];
}

interface HabitSuggestionsProps {
  onAddHabit: (habitData: Omit<Habit, 'id' | 'createdDate'>) => void;
  existingHabits: Habit[];
}

const HABIT_SUGGESTIONS: HabitSuggestion[] = [
  // Health & Fitness
  {
    id: 'drink-water',
    name: 'Drink 8 glasses of water',
    description: 'Stay hydrated throughout the day',
    category: 'Health',
    color: '#3b82f6',
    icon: '💧',
    difficulty: 'easy',
    timeEstimate: '2 minutes',
    benefits: ['Better hydration', 'Improved energy', 'Clearer skin']
  },
  {
    id: 'morning-walk',
    name: '30-minute morning walk',
    description: 'Start your day with fresh air and movement',
    category: 'Fitness',
    color: '#10b981',
    icon: '🚶‍♂️',
    difficulty: 'easy',
    timeEstimate: '30 minutes',
    benefits: ['Better mood', 'Increased energy', 'Improved fitness']
  },
  {
    id: 'meditation',
    name: '10-minute meditation',
    description: 'Practice mindfulness and reduce stress',
    category: 'Wellness',
    color: '#8b5cf6',
    icon: '🧘‍♂️',
    difficulty: 'medium',
    timeEstimate: '10 minutes',
    benefits: ['Reduced stress', 'Better focus', 'Emotional balance']
  },
  {
    id: 'workout',
    name: 'Daily workout',
    description: 'Complete a full body workout routine',
    category: 'Fitness',
    color: '#ef4444',
    icon: '💪',
    difficulty: 'hard',
    timeEstimate: '45 minutes',
    benefits: ['Strength building', 'Weight management', 'Better health']
  },
  
  // Productivity & Learning
  {
    id: 'read-books',
    name: 'Read for 30 minutes',
    description: 'Expand your knowledge through reading',
    category: 'Learning',
    color: '#f59e0b',
    icon: '📚',
    difficulty: 'easy',
    timeEstimate: '30 minutes',
    benefits: ['Knowledge growth', 'Better vocabulary', 'Mental stimulation']
  },
  {
    id: 'journal',
    name: 'Daily journaling',
    description: 'Reflect on your day and thoughts',
    category: 'Personal Growth',
    color: '#06b6d4',
    icon: '📝',
    difficulty: 'easy',
    timeEstimate: '15 minutes',
    benefits: ['Self-reflection', 'Emotional clarity', 'Memory improvement']
  },
  {
    id: 'learn-skill',
    name: 'Practice new skill',
    description: 'Dedicate time to learning something new',
    category: 'Learning',
    color: '#8b5cf6',
    icon: '🎯',
    difficulty: 'medium',
    timeEstimate: '45 minutes',
    benefits: ['Skill development', 'Career growth', 'Personal satisfaction']
  },
  
  // Lifestyle & Wellness
  {
    id: 'early-sleep',
    name: 'Sleep by 10 PM',
    description: 'Maintain a healthy sleep schedule',
    category: 'Health',
    color: '#6366f1',
    icon: '😴',
    difficulty: 'medium',
    timeEstimate: '0 minutes',
    benefits: ['Better rest', 'Improved mood', 'Better productivity']
  },
  {
    id: 'gratitude',
    name: 'Write 3 gratitude points',
    description: 'Focus on positive aspects of your day',
    category: 'Wellness',
    color: '#ec4899',
    icon: '🙏',
    difficulty: 'easy',
    timeEstimate: '5 minutes',
    benefits: ['Positive mindset', 'Better relationships', 'Life satisfaction']
  },
  {
    id: 'no-phone',
    name: 'Phone-free hour',
    description: 'Disconnect from devices for better focus',
    category: 'Digital Wellness',
    color: '#64748b',
    icon: '📵',
    difficulty: 'hard',
    timeEstimate: '60 minutes',
    benefits: ['Better focus', 'Reduced anxiety', 'Quality time']
  }
];

export function HabitSuggestions({ onAddHabit, existingHabits }: HabitSuggestionsProps) {
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Filter out habits that user already has
  const existingHabitNames = existingHabits.map(h => h.name.toLowerCase());
  const availableSuggestions = HABIT_SUGGESTIONS.filter(
    suggestion => !existingHabitNames.includes(suggestion.name.toLowerCase())
  );

  const categories = ['all', ...Array.from(new Set(availableSuggestions.map(s => s.category)))];
  
  const filteredSuggestions = selectedCategory === 'all' 
    ? availableSuggestions
    : availableSuggestions.filter(s => s.category === selectedCategory);

  const handleAddSuggestion = (suggestion: HabitSuggestion) => {
    onAddHabit({
      name: suggestion.name,
      description: suggestion.description,
      category: suggestion.category,
      color: suggestion.color,
      icon: suggestion.icon,
      frequency: 'daily',
      reminderTime: null,
      isActive: true
    });
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-500/20 text-green-700 dark:text-green-300';
      case 'medium': return 'bg-yellow-500/20 text-yellow-700 dark:text-yellow-300';
      case 'hard': return 'bg-red-500/20 text-red-700 dark:text-red-300';
      default: return 'bg-gray-500/20 text-gray-700 dark:text-gray-300';
    }
  };

  if (availableSuggestions.length === 0) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <Sparkles className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="mb-2">All caught up!</h3>
          <p className="text-muted-foreground">
            You've already added all our suggested habits. Great job building a comprehensive routine!
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardContent className="p-4">
          <div className="text-center">
            <Lightbulb className="h-8 w-8 text-primary mx-auto mb-2" />
            <h2 className="mb-1">Habit Suggestions</h2>
            <p className="text-sm text-muted-foreground">
              Discover new habits to add to your routine
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Category Filter */}
      <Tabs value={selectedCategory} onValueChange={setSelectedCategory}>
        <TabsList className="grid w-full grid-cols-4 mb-4">
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="Health">Health</TabsTrigger>
          <TabsTrigger value="Learning">Learning</TabsTrigger>
          <TabsTrigger value="Fitness">Fitness</TabsTrigger>
        </TabsList>

        <TabsContent value={selectedCategory} className="space-y-3">
          {filteredSuggestions.map(suggestion => (
            <Card key={suggestion.id} className="transition-all duration-200 hover:shadow-md">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <div 
                    className="w-12 h-12 rounded-lg flex items-center justify-center text-xl"
                    style={{ backgroundColor: `${suggestion.color}20` }}
                  >
                    {suggestion.icon}
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h3 className="font-medium mb-1">{suggestion.name}</h3>
                        <p className="text-sm text-muted-foreground mb-2">
                          {suggestion.description}
                        </p>
                      </div>
                      <Button 
                        size="sm" 
                        onClick={() => handleAddSuggestion(suggestion)}
                        className="ml-2"
                      >
                        <Plus className="h-4 w-4 mr-1" />
                        Add
                      </Button>
                    </div>
                    
                    <div className="flex items-center gap-2 mb-3">
                      <Badge variant="outline" className="text-xs">
                        {suggestion.category}
                      </Badge>
                      <Badge className={`text-xs ${getDifficultyColor(suggestion.difficulty)}`}>
                        {suggestion.difficulty}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        ⏱️ {suggestion.timeEstimate}
                      </span>
                    </div>
                    
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground font-medium">Benefits:</p>
                      <div className="flex flex-wrap gap-1">
                        {suggestion.benefits.map((benefit, index) => (
                          <Badge 
                            key={index} 
                            variant="secondary" 
                            className="text-xs py-0 px-2"
                          >
                            {benefit}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>
      </Tabs>
    </div>
  );
}