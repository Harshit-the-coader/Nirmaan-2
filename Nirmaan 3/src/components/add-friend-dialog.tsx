import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import { Card, CardContent } from './ui/card';
import { Plus, Search, UserPlus, Users, Trophy } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface Friend {
  id: string;
  username: string;
  avatar: string;
  isOnline: boolean;
  mutualFriends: number;
  weeklyScore: number;
}

interface AddFriendDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onAddFriend: (friend: Friend) => void;
}

// Mock suggested friends
const SUGGESTED_FRIENDS: Friend[] = [
  {
    id: 'suggest1',
    username: 'Alex Chen',
    avatar: '🧑‍💻',
    isOnline: true,
    mutualFriends: 3,
    weeklyScore: 42
  },
  {
    id: 'suggest2',
    username: 'Sarah Kim',
    avatar: '👩‍🎨',
    isOnline: false,
    mutualFriends: 1,
    weeklyScore: 38
  },
  {
    id: 'suggest3',
    username: 'Mike Rodriguez',
    avatar: '🏃‍♂️',
    isOnline: true,
    mutualFriends: 2,
    weeklyScore: 35
  },
  {
    id: 'suggest4',
    username: 'Emma Watson',
    avatar: '📚',
    isOnline: false,
    mutualFriends: 0,
    weeklyScore: 41
  }
];

export function AddFriendDialog({ isOpen, onOpenChange, onAddFriend }: AddFriendDialogProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Friend[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    
    setIsSearching(true);
    
    // Simulate API search delay
    setTimeout(() => {
      const results = SUGGESTED_FRIENDS.filter(friend => 
        friend.username.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setSearchResults(results);
      setIsSearching(false);
    }, 800);
  };

  const handleAddFriend = (friend: Friend) => {
    onAddFriend(friend);
    toast.success(`${friend.username} added to your friends! 🎉`);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="mx-4 rounded-lg max-h-[90vh] overflow-y-auto" aria-describedby="add-friend-description">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <UserPlus className="h-5 w-5" />
            Add Friends
          </DialogTitle>
          <DialogDescription id="add-friend-description">
            Connect with friends to share your habit journey and stay motivated together.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Search Section */}
          <div className="space-y-3">
            <Label>Search for friends</Label>
            <div className="flex gap-2">
              <Input
                placeholder="Enter username or email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={handleKeyPress}
                className="flex-1"
              />
              <Button onClick={handleSearch} disabled={isSearching || !searchQuery.trim()}>
                <Search className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Search Results */}
          {searchResults.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-medium">Search Results</h3>
              <div className="space-y-2">
                {searchResults.map(friend => (
                  <Card key={friend.id}>
                    <CardContent className="p-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="relative">
                            <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center text-lg">
                              {friend.avatar}
                            </div>
                            {friend.isOnline && (
                              <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-background" />
                            )}
                          </div>
                          <div>
                            <h4 className="font-medium">{friend.username}</h4>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <Trophy className="h-3 w-3" />
                              {friend.weeklyScore} weekly score
                              {friend.mutualFriends > 0 && (
                                <>
                                  <span>•</span>
                                  <span>{friend.mutualFriends} mutual friends</span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                        <Button 
                          size="sm" 
                          onClick={() => handleAddFriend(friend)}
                        >
                          <Plus className="h-4 w-4 mr-1" />
                          Add
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* Suggested Friends */}
          <div className="space-y-3">
            <h3 className="font-medium flex items-center gap-2">
              <Users className="h-4 w-4" />
              Suggested Friends
            </h3>
            <div className="space-y-2">
              {SUGGESTED_FRIENDS.slice(0, 4).map(friend => (
                <Card key={friend.id} className="hover:shadow-sm transition-shadow">
                  <CardContent className="p-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="relative">
                          <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center text-lg">
                            {friend.avatar}
                          </div>
                          {friend.isOnline && (
                            <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-background" />
                          )}
                        </div>
                        <div>
                          <h4 className="font-medium">{friend.username}</h4>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Trophy className="h-3 w-3" />
                            {friend.weeklyScore} weekly score
                            {friend.mutualFriends > 0 && (
                              <>
                                <span>•</span>
                                <span>{friend.mutualFriends} mutual friends</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => handleAddFriend(friend)}
                      >
                        <Plus className="h-4 w-4 mr-1" />
                        Add
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Invite Friends */}
          <Card className="bg-gradient-to-r from-primary/5 to-primary/10">
            <CardContent className="p-4 text-center">
              <UserPlus className="h-8 w-8 text-primary mx-auto mb-2" />
              <h3 className="font-medium mb-2">Invite Friends via Link</h3>
              <p className="text-sm text-muted-foreground mb-3">
                Share your unique invite link with friends who aren't on nirmaan yet
              </p>
              <Button className="w-full">
                Generate Invite Link
              </Button>
            </CardContent>
          </Card>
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