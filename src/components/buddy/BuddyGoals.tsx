import React, { useState } from 'react';
import { Target, Plus, Calendar, TrendingUp, CheckCircle } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';

interface BuddyGoalsProps {
  connection: any;
  goals: any[];
  onGoalsUpdate: (goals: any[]) => void;
}

export const BuddyGoals: React.FC<BuddyGoalsProps> = ({ 
  connection, 
  goals, 
  onGoalsUpdate 
}) => {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newGoal, setNewGoal] = useState({
    goal_title: '',
    goal_description: '',
    goal_category: 'wellness',
    target_date: ''
  });
  const [loading, setLoading] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  const { user } = useAuth();

  React.useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const createSharedGoal = async () => {
    if (!user || !newGoal.goal_title.trim() || !connection?.id) return;

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('shared_wellness_goals')
        .insert({
          connection_id: connection.id,
          ...newGoal
        })
        .select()
        .single();

      if (error) throw error;

      onGoalsUpdate([data, ...goals]);
      setNewGoal({
        goal_title: '',
        goal_description: '',
        goal_category: 'wellness',
        target_date: ''
      });
      setShowCreateModal(false);
    } catch (error) {
      console.error('Error creating shared goal:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateGoalProgress = async (goalId: string, userField: string, newProgress: number) => {
    try {
      const { data, error } = await supabase
        .from('shared_wellness_goals')
        .update({ [userField]: newProgress })
        .eq('id', goalId)
        .select()
        .single();

      if (error) throw error;

      onGoalsUpdate(goals.map(goal => 
        goal.id === goalId ? data : goal
      ));
    } catch (error) {
      console.error('Error updating goal progress:', error);
    }
  };

  const goalCategories = [
    { value: 'wellness', label: 'General Wellness' },
    { value: 'mindfulness', label: 'Mindfulness & Meditation' },
    { value: 'fitness', label: 'Physical Fitness' },
    { value: 'nutrition', label: 'Healthy Eating' },
    { value: 'sleep', label: 'Sleep Quality' },
    { value: 'stress', label: 'Stress Management' },
    { value: 'habits', label: 'Healthy Habits' },
    { value: 'recovery', label: 'Recovery Support' }
  ];

  const getGoalIcon = (goalCategory: string) => {
    switch (goalCategory) {
      case 'mindfulness': return '🧘‍♀️';
      case 'fitness': return '💪';
      case 'nutrition': return '🥗';
      case 'sleep': return '😴';
      case 'stress': return '🌿';
      case 'habits': return '🔄';
      case 'recovery': return '🌟';
      default: return '🎯';
    }
  };

  const getUserProgressField = () => {
    return connection.user1_id === user?.id ? 'user1_progress' : 'user2_progress';
  };

  const getBuddyProgressField = () => {
    return connection.user1_id === user?.id ? 'user2_progress' : 'user1_progress';
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header - Responsive */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between space-y-3 sm:space-y-0">
        <div>
          <h3 className="text-xl sm:text-2xl font-bold text-gray-900">Shared Goals</h3>
          <p className="text-sm sm:text-base text-gray-600">Work together toward common wellness objectives</p>
        </div>
        <Button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center space-x-2 w-full sm:w-auto"
        >
          <Plus size={16} />
          <span>Create Goal</span>
        </Button>
      </div>

      {/* Goals Grid - Responsive */}
      {goals.length === 0 ? (
        <Card className="text-center py-8 sm:py-12">
          <CardContent>
            <div className="text-3xl sm:text-4xl mb-3 sm:mb-4">🎯</div>
            <h3 className="text-lg sm:text-xl font-semibold text-gray-900 mb-2">No shared goals yet</h3>
            <p className="text-sm sm:text-base text-gray-600 mb-4">
              Create your first shared goal to start working together toward wellness!
            </p>
            <Button onClick={() => setShowCreateModal(true)}>
              Create Your First Goal
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          {goals.map((goal) => {
            const userProgress = goal[getUserProgressField()];
            const buddyProgress = goal[getBuddyProgressField()];
            const averageProgress = (userProgress + buddyProgress) / 2;
            const isCompleted = goal.is_completed;

            return (
              <Card key={goal.id} className={`${isCompleted ? 'bg-green-50 border-green-200' : 'bg-white'}`}>
                <CardContent className="p-4 sm:p-6">
                  <div className="flex items-start justify-between mb-3 sm:mb-4">
                    <div className="flex items-center space-x-2 sm:space-x-3">
                      <div className="text-xl sm:text-2xl">{getGoalIcon(goal.goal_category)}</div>
                      <div>
                        <h4 className="font-semibold text-gray-900 text-sm sm:text-base">{goal.goal_title}</h4>
                        <p className="text-xs sm:text-sm text-gray-600 line-clamp-2">{goal.goal_description}</p>
                      </div>
                    </div>
                  </div>

                  {/* Progress Bars - Responsive */}
                  <div className="space-y-2 sm:space-y-3 mb-3 sm:mb-4">
                    <div>
                      <div className="flex justify-between text-xs sm:text-sm text-gray-600 mb-1">
                        <span>Your Progress</span>
                        <span>{userProgress}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-1.5 sm:h-2">
                        <div 
                          className="bg-gradient-to-r from-purple-600 to-blue-600 h-1.5 sm:h-2 rounded-full transition-all duration-500"
                          style={{ width: `${userProgress}%` }}
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-xs sm:text-sm text-gray-600 mb-1">
                        <span>Buddy's Progress</span>
                        <span>{buddyProgress}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-1.5 sm:h-2">
                        <div 
                          className="bg-gradient-to-r from-blue-600 to-indigo-600 h-1.5 sm:h-2 rounded-full transition-all duration-500"
                          style={{ width: `${buddyProgress}%` }}
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-xs sm:text-sm font-medium text-gray-700 mb-1">
                        <span>Combined Progress</span>
                        <span>{Math.round(averageProgress)}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2 sm:h-3">
                        <div 
                          className="bg-gradient-to-r from-green-500 to-emerald-600 h-2 sm:h-3 rounded-full transition-all duration-500"
                          style={{ width: `${averageProgress}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Progress Update - Responsive */}
                  {!isCompleted && (
                    <div className="flex items-center space-x-2">
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={userProgress}
                        onChange={(e) => updateGoalProgress(
                          goal.id, 
                          getUserProgressField(), 
                          parseInt(e.target.value)
                        )}
                        className="flex-1"
                      />
                      <span className="text-xs sm:text-sm font-medium text-purple-600 w-8 sm:w-12 text-center">
                        {userProgress}%
                      </span>
                    </div>
                  )}

                  {/* Goal Info - Responsive */}
                  <div className="mt-3 sm:mt-4 pt-3 sm:pt-4 border-t border-gray-200">
                    <div className="flex items-center justify-between text-xs sm:text-sm text-gray-600">
                      <div className="flex items-center space-x-1">
                        <Calendar size={12} className="sm:w-4 sm:h-4" />
                        <span>
                          {goal.target_date 
                            ? `Due ${new Date(goal.target_date).toLocaleDateString()}`
                            : 'No deadline'
                          }
                        </span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <TrendingUp size={12} className="sm:w-4 sm:h-4" />
                        <span>{goal.goal_category}</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Create Goal Modal - Responsive */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Create Shared Goal"
        size="lg"
      >
        <div className="space-y-4 sm:space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Goal Title *
            </label>
            <input
              type="text"
              value={newGoal.goal_title}
              onChange={(e) => setNewGoal({ ...newGoal, goal_title: e.target.value })}
              className="w-full p-3 border border-purple-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm sm:text-base"
              placeholder="e.g., Complete 30 days of mindfulness together"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>
            <textarea
              value={newGoal.goal_description}
              onChange={(e) => setNewGoal({ ...newGoal, goal_description: e.target.value })}
              className="w-full p-3 border border-purple-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none text-sm sm:text-base"
              rows={3}
              placeholder="Describe what you want to achieve together..."
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Goal Category
              </label>
              <select
                value={newGoal.goal_category}
                onChange={(e) => setNewGoal({ ...newGoal, goal_category: e.target.value })}
                className="w-full p-3 border border-purple-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm sm:text-base"
              >
                {goalCategories.map((category) => (
                  <option key={category.value} value={category.value}>
                    {category.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Target Date (optional)
              </label>
              <input
                type="date"
                value={newGoal.target_date}
                onChange={(e) => setNewGoal({ ...newGoal, target_date: e.target.value })}
                className="w-full p-3 border border-purple-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm sm:text-base"
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row justify-end space-y-3 sm:space-y-0 sm:space-x-3 pt-2 sm:pt-4">
            <Button 
              variant="outline" 
              onClick={() => setShowCreateModal(false)}
              className="w-full sm:w-auto"
            >
              Cancel
            </Button>
            <Button 
              onClick={createSharedGoal} 
              disabled={!newGoal.goal_title.trim() || loading}
              className="w-full sm:w-auto"
            >
              {loading ? 'Creating...' : 'Create Goal'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};