import React, { useState } from 'react';
import { Heart, Share2, Plus } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';

interface BuddyActivitiesProps {
  connection: any;
  activities: any[];
  onActivitiesUpdate: (activities: any[]) => void;
}

export const BuddyActivities: React.FC<BuddyActivitiesProps> = ({ 
  connection, 
  activities, 
  onActivitiesUpdate 
}) => {
  const [showShareModal, setShowShareModal] = useState(false);
  const [selectedActivityType, setSelectedActivityType] = useState('mood');
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<any>({});
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  const { user } = useAuth();

  React.useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const activityTypes = [
    { id: 'mood', label: 'Mood Check-in', icon: '😊', description: 'Share your current mood and feelings' },
    { id: 'gratitude', label: 'Gratitude Entry', icon: '🙏', description: 'Share something you\'re grateful for' },
    { id: 'mindfulness', label: 'Mindfulness Session', icon: '🧘‍♀️', description: 'Share a mindfulness or meditation experience' },
    { id: 'goal_progress', label: 'Goal Progress', icon: '🎯', description: 'Update on your wellness goals' },
    { id: 'self_care', label: 'Self-Care Activity', icon: '🌸', description: 'Share a self-care activity you did' },
    { id: 'reflection', label: 'Daily Reflection', icon: '💭', description: 'Share thoughts and insights from your day' }
  ];

  const shareActivity = async () => {
    if (!user || !connection?.id) return;

    setLoading(true);
    try {
      const activityType = activityTypes.find(a => a.id === selectedActivityType);
      
      const { data, error } = await supabase
        .from('buddy_activities')
        .insert({
          connection_id: connection.id,
          activity_type: selectedActivityType,
          activity_title: activityType?.label || 'Shared Activity',
          activity_description: formData.description || formData.note || formData.entry || '',
          activity_data: formData,
          shared_by: user.id
        })
        .select()
        .single();

      if (error) throw error;

      onActivitiesUpdate([data, ...activities]);
      setShowShareModal(false);
      setFormData({});
    } catch (error) {
      console.error('Error sharing activity:', error);
    } finally {
      setLoading(false);
    }
  };

  const getActivityIcon = (activityType: string) => {
    const activity = activityTypes.find(a => a.id === activityType);
    return activity?.icon || '✨';
  };

  const renderActivityContent = (activity: any) => {
    const data = activity.activity_data;
    
    switch (activity.activity_type) {
      case 'mood':
        return (
          <div>
            <div className="text-xl sm:text-2xl mb-2">{data.mood_emoji || '😊'}</div>
            <p className="text-sm sm:text-base text-gray-700">{data.note || 'Shared their mood'}</p>
          </div>
        );
      case 'gratitude':
        return (
          <div>
            <p className="text-sm sm:text-base text-gray-700 italic">"{data.entry || data.message || 'Shared a gratitude entry'}"</p>
          </div>
        );
      case 'goal_progress':
        return (
          <div>
            <p className="text-sm sm:text-base text-gray-700">{data.update || data.message || 'Shared goal progress'}</p>
            {data.progress && (
              <div className="mt-2">
                <div className="text-xs sm:text-sm text-gray-600 mb-1">Progress: {data.progress}%</div>
                <div className="w-full bg-gray-200 rounded-full h-1.5 sm:h-2">
                  <div 
                    className="bg-gradient-to-r from-green-500 to-blue-600 h-1.5 sm:h-2 rounded-full"
                    style={{ width: `${data.progress}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        );
      default:
        return (
          <div>
            <p className="text-sm sm:text-base text-gray-700">{data.message || data.description || activity.activity_description || 'Shared an activity'}</p>
          </div>
        );
    }
  };

  const renderActivityForm = () => {
    switch (selectedActivityType) {
      case 'mood':
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                How are you feeling?
              </label>
              <div className="flex flex-wrap gap-2 sm:gap-3">
                {['😄', '😊', '😐', '😔', '😢'].map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => setFormData({ ...formData, mood_emoji: emoji })}
                    className={`text-2xl sm:text-3xl p-2 rounded-lg border-2 ${
                      formData.mood_emoji === emoji ? 'border-purple-500 bg-purple-50' : 'border-gray-200'
                    }`}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Add a note (optional)
              </label>
              <textarea
                value={formData.note || ''}
                onChange={(e) => setFormData({ ...formData, note: e.target.value })}
                className="w-full p-3 border border-purple-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none text-sm sm:text-base"
                rows={3}
                placeholder="What's contributing to your mood today?"
              />
            </div>
          </div>
        );
      
      case 'gratitude':
        return (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              What are you grateful for?
            </label>
            <textarea
              value={formData.entry || ''}
              onChange={(e) => setFormData({ ...formData, entry: e.target.value })}
              className="w-full p-3 border border-purple-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none text-sm sm:text-base"
              rows={4}
              placeholder="I'm grateful for..."
              required
            />
          </div>
        );
      
      case 'goal_progress':
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Progress Update
              </label>
              <textarea
                value={formData.update || ''}
                onChange={(e) => setFormData({ ...formData, update: e.target.value })}
                className="w-full p-3 border border-purple-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none text-sm sm:text-base"
                rows={3}
                placeholder="Share your progress on your wellness goals..."
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Progress Percentage (optional)
              </label>
              <div className="flex items-center space-x-3">
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={formData.progress || 0}
                  onChange={(e) => setFormData({ ...formData, progress: parseInt(e.target.value) })}
                  className="flex-1"
                />
                <div className="text-center text-sm text-gray-600 w-10">
                  {formData.progress || 0}%
                </div>
              </div>
            </div>
          </div>
        );
      
      default:
        return (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Share your experience
            </label>
            <textarea
              value={formData.description || ''}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full p-3 border border-purple-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none text-sm sm:text-base"
              rows={4}
              placeholder="Tell your buddy about this activity..."
              required
            />
          </div>
        );
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header - Responsive */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between space-y-3 sm:space-y-0">
        <div>
          <h3 className="text-xl sm:text-2xl font-bold text-gray-900">Shared Activities</h3>
          <p className="text-sm sm:text-base text-gray-600">Share your wellness journey with your buddy</p>
        </div>
        <Button
          onClick={() => setShowShareModal(true)}
          className="flex items-center space-x-2 w-full sm:w-auto"
        >
          <Share2 size={16} />
          <span>Share Activity</span>
        </Button>
      </div>

      {/* Activities Feed - Responsive */}
      {activities.length === 0 ? (
        <Card className="text-center py-8 sm:py-12">
          <CardContent>
            <div className="text-3xl sm:text-4xl mb-3 sm:mb-4">🤝</div>
            <h3 className="text-lg sm:text-xl font-semibold text-gray-900 mb-2">No shared activities yet</h3>
            <p className="text-sm sm:text-base text-gray-600 mb-4">
              Start sharing your wellness activities with your buddy!
            </p>
            <Button onClick={() => setShowShareModal(true)}>
              Share Your First Activity
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3 sm:space-y-4">
          {activities.map((activity) => (
            <Card key={activity.id} className="bg-gradient-to-br from-white to-purple-50/30">
              <CardContent className="p-4 sm:p-6">
                <div className="flex items-start space-x-3 sm:space-x-4">
                  <div className="text-2xl sm:text-3xl flex-shrink-0">{getActivityIcon(activity.activity_type)}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-semibold text-gray-900 text-sm sm:text-base truncate">
                        {activity.activity_title}
                      </h4>
                      <span className="text-xs text-gray-500 ml-2 whitespace-nowrap">
                        {new Date(activity.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    
                    {renderActivityContent(activity)}
                    
                    <div className="mt-3 flex items-center space-x-2 text-xs sm:text-sm text-gray-600">
                      <div className="w-5 h-5 sm:w-6 sm:h-6 bg-gradient-to-r from-purple-500 to-blue-600 rounded-full flex items-center justify-center text-white text-xs font-bold">
                        {activity.shared_by === user?.id ? 'Y' : 'B'}
                      </div>
                      <span>
                        {activity.shared_by === user?.id ? 'You' : 'Your buddy'} shared this
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Share Activity Modal - Responsive */}
      <Modal
        isOpen={showShareModal}
        onClose={() => setShowShareModal(false)}
        title="Share Activity with Your Buddy"
        size="lg"
      >
        <div className="space-y-4 sm:space-y-6">
          <div>
            <h4 className="font-semibold text-gray-900 mb-3 text-sm sm:text-base">What would you like to share?</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
              {activityTypes.map((type) => (
                <button
                  key={type.id}
                  onClick={() => setSelectedActivityType(type.id)}
                  className={`p-3 sm:p-4 text-left rounded-lg border-2 transition-all duration-200 ${
                    selectedActivityType === type.id
                      ? 'border-purple-500 bg-gradient-to-r from-purple-50 to-blue-50 text-purple-700'
                      : 'border-purple-200 hover:border-purple-300 hover:bg-purple-50'
                  }`}
                  type="button"
                >
                  <div className="flex items-center space-x-2 sm:space-x-3">
                    <div className="text-xl sm:text-2xl">{type.icon}</div>
                    <div>
                      <div className="font-medium text-sm sm:text-base">{type.label}</div>
                      <div className="text-xs sm:text-sm opacity-75">{type.description}</div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Activity Form - Responsive */}
          <div className="space-y-4">
            {renderActivityForm()}
            
            <div className="flex flex-col sm:flex-row justify-end space-y-3 sm:space-y-0 sm:space-x-3 pt-2 sm:pt-4">
              <Button 
                variant="outline" 
                onClick={() => setShowShareModal(false)}
                className="w-full sm:w-auto"
              >
                Cancel
              </Button>
              <Button 
                onClick={shareActivity} 
                disabled={loading}
                className="w-full sm:w-auto"
              >
                {loading ? 'Sharing...' : 'Share with Buddy'}
              </Button>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
};