import React, { useState, useEffect } from 'react';
import { Target, Plus, Clock, CheckCircle, Edit3, Trash2, Calendar, Star, Trophy, Zap, Bell, X } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';

interface Quest {
  id: string;
  user_id: string;
  title: string;
  description: string;
  category: string;
  target_frequency: 'daily' | 'weekly' | 'monthly';
  reminder_time: string;
  is_active: boolean;
  created_at: string;
}

interface QuestCompletion {
  id: string;
  user_id: string;
  quest_id: string;
  completion_date: string;
  notes: string;
  created_at: string;
}

interface DailyQuestCompletion {
  id: string;
  user_id: string;
  quest_id: string;
  completion_date: string;
  completed: boolean;
  completion_reason: string;
  reminder_sent: boolean;
  created_at: string;
}

export const QuestManager: React.FC = () => {
  const { user } = useAuth();
  const [quests, setQuests] = useState<Quest[]>([]);
  const [completions, setCompletions] = useState<QuestCompletion[]>([]);
  const [dailyCompletions, setDailyCompletions] = useState<DailyQuestCompletion[]>([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingQuest, setEditingQuest] = useState<Quest | null>(null);
  const [loading, setLoading] = useState(true);
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission>('default');

  const [newQuest, setNewQuest] = useState({
    title: '',
    description: '',
    category: 'personal',
    target_frequency: 'daily' as 'daily' | 'weekly' | 'monthly',
    reminder_time: '09:00'
  });

  useEffect(() => {
    if (user) {
      fetchQuests();
      fetchCompletions();
      fetchDailyCompletions();
    }
  }, [user]);

  useEffect(() => {
    if ('Notification' in window) {
      setNotificationPermission(Notification.permission);
    }
  }, []);

  const fetchQuests = async () => {
    try {
      const { data, error } = await supabase
        .from('user_quests')
        .select('*')
        .eq('user_id', user?.id)
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setQuests(data || []);
    } catch (error) {
      console.error('Error fetching quests:', error);
    }
  };

  const fetchCompletions = async () => {
    try {
      const { data, error } = await supabase
        .from('quest_completions')
        .select('*')
        .eq('user_id', user?.id)
        .order('completion_date', { ascending: false });

      if (error) throw error;
      setCompletions(data || []);
    } catch (error) {
      console.error('Error fetching completions:', error);
    }
  };

  const fetchDailyCompletions = async () => {
    try {
      const { data, error } = await supabase
        .from('daily_quest_completions')
        .select('*')
        .eq('user_id', user?.id)
        .order('completion_date', { ascending: false });

      if (error) throw error;
      setDailyCompletions(data || []);
    } catch (error) {
      console.error('Error fetching daily completions:', error);
    } finally {
      setLoading(false);
    }
  };

  const createQuest = async () => {
    if (!user || !newQuest.title.trim()) return;

    try {
      const { error } = await supabase
        .from('user_quests')
        .insert([{
          user_id: user.id,
          title: newQuest.title,
          description: newQuest.description,
          category: newQuest.category,
          target_frequency: newQuest.target_frequency,
          reminder_time: newQuest.reminder_time
        }]);

      if (error) throw error;

      setNewQuest({
        title: '',
        description: '',
        category: 'personal',
        target_frequency: 'daily',
        reminder_time: '09:00'
      });
      setShowCreateModal(false);
      fetchQuests();
    } catch (error) {
      console.error('Error creating quest:', error);
    }
  };

  const updateQuest = async () => {
    if (!editingQuest) return;

    try {
      const { error } = await supabase
        .from('user_quests')
        .update({
          title: editingQuest.title,
          description: editingQuest.description,
          category: editingQuest.category,
          target_frequency: editingQuest.target_frequency,
          reminder_time: editingQuest.reminder_time
        })
        .eq('id', editingQuest.id);

      if (error) throw error;

      setEditingQuest(null);
      fetchQuests();
    } catch (error) {
      console.error('Error updating quest:', error);
    }
  };

  const deleteQuest = async (questId: string) => {
    try {
      const { error } = await supabase
        .from('user_quests')
        .update({ is_active: false })
        .eq('id', questId);

      if (error) throw error;
      fetchQuests();
    } catch (error) {
      console.error('Error deleting quest:', error);
    }
  };

  const completeQuest = async (questId: string, notes: string = '') => {
    if (!user) return;

    try {
      const today = new Date().toISOString().split('T')[0];
      
      // Check if already completed today
      const existingCompletion = dailyCompletions.find(
        c => c.quest_id === questId && c.completion_date === today
      );

      if (existingCompletion) {
        // Update existing completion
        const { error } = await supabase
          .from('daily_quest_completions')
          .update({ 
            completed: true,
            completion_reason: notes 
          })
          .eq('id', existingCompletion.id);

        if (error) throw error;
      } else {
        // Create new completion
        const { error } = await supabase
          .from('daily_quest_completions')
          .insert([{
            user_id: user.id,
            quest_id: questId,
            completion_date: today,
            completed: true,
            completion_reason: notes
          }]);

        if (error) throw error;
      }

      fetchDailyCompletions();
    } catch (error) {
      console.error('Error completing quest:', error);
    }
  };

  const registerPushNotifications = async () => {
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
      console.log('Push messaging is not supported');
      return;
    }

    try {
      const registration = await navigator.serviceWorker.register('/sw.js');
      console.log('Service Worker registered:', registration);
    } catch (error) {
      console.error('Service Worker registration failed:', error);
    }
  };

  const requestNotificationPermission = async () => {
    if ('Notification' in window) {
      const permission = await Notification.requestPermission();
      setNotificationPermission(permission);
      if (permission === 'granted') {
        registerPushNotifications();
      }
    }
  };

  const isQuestCompletedToday = (questId: string) => {
    const today = new Date().toISOString().split('T')[0];
    return dailyCompletions.some(
      c => c.quest_id === questId && c.completion_date === today && c.completed
    );
  };

  const getQuestStreak = (questId: string) => {
    const questCompletions = dailyCompletions
      .filter(c => c.quest_id === questId && c.completed)
      .sort((a, b) => new Date(b.completion_date).getTime() - new Date(a.completion_date).getTime());

    let streak = 0;
    const today = new Date();
    
    for (let i = 0; i < questCompletions.length; i++) {
      const completionDate = new Date(questCompletions[i].completion_date);
      const expectedDate = new Date(today);
      expectedDate.setDate(today.getDate() - i);
      
      if (completionDate.toDateString() === expectedDate.toDateString()) {
        streak++;
      } else {
        break;
      }
    }
    
    return streak;
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'health': return <Zap className="w-4 h-4" />;
      case 'work': return <Target className="w-4 h-4" />;
      case 'personal': return <Star className="w-4 h-4" />;
      case 'learning': return <Trophy className="w-4 h-4" />;
      default: return <Target className="w-4 h-4" />;
    }
  };

  const getFrequencyColor = (frequency: string) => {
    switch (frequency) {
      case 'daily': return 'bg-green-100 text-green-800';
      case 'weekly': return 'bg-blue-100 text-blue-800';
      case 'monthly': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Target className="w-6 h-6 text-indigo-600" />
            Personal Quests
          </h2>
          <p className="text-gray-600 mt-1">Create and track your daily goals and habits</p>
        </div>
        <div className="flex gap-3">
          {notificationPermission !== 'granted' && (
            <Button
              onClick={requestNotificationPermission}
              variant="outline"
              className="flex items-center gap-2"
            >
              <Bell className="w-4 h-4" />
              Enable Notifications
            </Button>
          )}
          <Button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700"
          >
            <Plus className="w-4 h-4" />
            Create Quest
          </Button>
        </div>
      </div>

      {quests.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <Target className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No quests yet</h3>
            <p className="text-gray-600 mb-4">Create your first quest to start building positive habits</p>
            <Button
              onClick={() => setShowCreateModal(true)}
              className="bg-indigo-600 hover:bg-indigo-700"
            >
              Create Your First Quest
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {quests.map((quest) => {
            const isCompleted = isQuestCompletedToday(quest.id);
            const streak = getQuestStreak(quest.id);
            
            return (
              <Card key={quest.id} className={`transition-all duration-200 ${isCompleted ? 'ring-2 ring-green-500 bg-green-50' : 'hover:shadow-md'}`}>
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      {getCategoryIcon(quest.category)}
                      <CardTitle className="text-lg">{quest.title}</CardTitle>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => setEditingQuest(quest)}
                        className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => deleteQuest(quest.id)}
                        className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  {quest.description && (
                    <p className="text-sm text-gray-600 mt-1">{quest.description}</p>
                  )}
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="flex items-center justify-between mb-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getFrequencyColor(quest.target_frequency)}`}>
                      {quest.target_frequency}
                    </span>
                    <div className="flex items-center gap-1 text-sm text-gray-600">
                      <Clock className="w-3 h-3" />
                      {quest.reminder_time}
                    </div>
                  </div>
                  
                  {streak > 0 && (
                    <div className="flex items-center gap-1 mb-3 text-sm text-orange-600">
                      <Trophy className="w-3 h-3" />
                      {streak} day streak!
                    </div>
                  )}

                  <Button
                    onClick={() => completeQuest(quest.id)}
                    disabled={isCompleted}
                    className={`w-full ${
                      isCompleted
                        ? 'bg-green-600 text-white cursor-not-allowed'
                        : 'bg-indigo-600 hover:bg-indigo-700'
                    }`}
                  >
                    {isCompleted ? (
                      <>
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Completed Today
                      </>
                    ) : (
                      'Mark Complete'
                    )}
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Create Quest Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Create New Quest"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Quest Title
            </label>
            <input
              type="text"
              value={newQuest.title}
              onChange={(e) => setNewQuest({ ...newQuest, title: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="e.g., Drink 8 glasses of water"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description (optional)
            </label>
            <textarea
              value={newQuest.description}
              onChange={(e) => setNewQuest({ ...newQuest, description: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
              rows={3}
              placeholder="Add more details about your quest..."
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Category
              </label>
              <select
                value={newQuest.category}
                onChange={(e) => setNewQuest({ ...newQuest, category: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="personal">Personal</option>
                <option value="health">Health</option>
                <option value="work">Work</option>
                <option value="learning">Learning</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Frequency
              </label>
              <select
                value={newQuest.target_frequency}
                onChange={(e) => setNewQuest({ ...newQuest, target_frequency: e.target.value as 'daily' | 'weekly' | 'monthly' })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Reminder Time
            </label>
            <input
              type="time"
              value={newQuest.reminder_time}
              onChange={(e) => setNewQuest({ ...newQuest, reminder_time: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              onClick={() => setShowCreateModal(false)}
              variant="outline"
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              onClick={createQuest}
              disabled={!newQuest.title.trim()}
              className="flex-1 bg-indigo-600 hover:bg-indigo-700"
            >
              Create Quest
            </Button>
          </div>
        </div>
      </Modal>

      {/* Edit Quest Modal */}
      <Modal
        isOpen={!!editingQuest}
        onClose={() => setEditingQuest(null)}
        title="Edit Quest"
      >
        {editingQuest && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Quest Title
              </label>
              <input
                type="text"
                value={editingQuest.title}
                onChange={(e) => setEditingQuest({ ...editingQuest, title: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea
                value={editingQuest.description}
                onChange={(e) => setEditingQuest({ ...editingQuest, description: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                rows={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Category
                </label>
                <select
                  value={editingQuest.category}
                  onChange={(e) => setEditingQuest({ ...editingQuest, category: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="personal">Personal</option>
                  <option value="health">Health</option>
                  <option value="work">Work</option>
                  <option value="learning">Learning</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Frequency
                </label>
                <select
                  value={editingQuest.target_frequency}
                  onChange={(e) => setEditingQuest({ ...editingQuest, target_frequency: e.target.value as 'daily' | 'weekly' | 'monthly' })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Reminder Time
              </label>
              <input
                type="time"
                value={editingQuest.reminder_time}
                onChange={(e) => setEditingQuest({ ...editingQuest, reminder_time: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="flex gap-3 pt-4">
              <Button
                onClick={() => setEditingQuest(null)}
                variant="outline"
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                onClick={updateQuest}
                className="flex-1 bg-indigo-600 hover:bg-indigo-700"
              >
                Update Quest
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};