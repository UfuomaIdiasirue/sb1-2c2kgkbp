import React, { useState, useEffect } from 'react';
import { Shield, Plus, Calendar, TrendingUp, Award, Target, CheckCircle, AlertTriangle, Edit3, Trash2 } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';

interface RecoveryPlan {
  id: string;
  user_id: string;
  addiction_type: string;
  description: string;
  start_date: string;
  target_quit_date: string;
  current_status: string;
  days_clean: number;
  created_at: string;
}

interface DailyLog {
  id: string;
  user_id: string;
  recovery_plan_id: string;
  log_date: string;
  was_clean: boolean;
  trigger_notes: string;
  coping_strategy_used: string;
  mood_rating: number;
  notes: string;
  created_at: string;
}

export const AddictionRecovery: React.FC = () => {
  const [recoveryPlans, setRecoveryPlans] = useState<RecoveryPlan[]>([]);
  const [dailyLogs, setDailyLogs] = useState<DailyLog[]>([]);
  const [showNewPlanModal, setShowNewPlanModal] = useState(false);
  const [showDailyLogModal, setShowDailyLogModal] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<RecoveryPlan | null>(null);
  const [loading, setLoading] = useState(true);

  const [newPlan, setNewPlan] = useState({
    addiction_type: '',
    description: '',
    target_quit_date: ''
  });

  const [dailyLogForm, setDailyLogForm] = useState({
    was_clean: true,
    trigger_notes: '',
    coping_strategy_used: '',
    mood_rating: 5,
    notes: ''
  });

  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      fetchRecoveryData();
    }
  }, [user]);

  const fetchRecoveryData = async () => {
    if (!user) return;

    try {
      setLoading(true);
      
      const [plansData, logsData] = await Promise.all([
        supabase
          .from('addiction_recovery_plans')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false }),
        supabase
          .from('addiction_daily_logs')
          .select('*')
          .eq('user_id', user.id)
          .order('log_date', { ascending: false })
      ]);

      if (plansData.error) throw plansData.error;
      if (logsData.error) throw logsData.error;

      setRecoveryPlans(plansData.data || []);
      setDailyLogs(logsData.data || []);
    } catch (error) {
      console.error('Error fetching recovery data:', error);
    } finally {
      setLoading(false);
    }
  };

  const createRecoveryPlan = async () => {
    if (!user || !newPlan.addiction_type.trim()) return;

    try {
      const { data, error } = await supabase
        .from('addiction_recovery_plans')
        .insert({
          user_id: user.id,
          addiction_type: newPlan.addiction_type,
          description: newPlan.description,
          target_quit_date: newPlan.target_quit_date || null
        })
        .select()
        .single();

      if (error) throw error;

      setRecoveryPlans(prev => [data, ...prev]);
      setNewPlan({ addiction_type: '', description: '', target_quit_date: '' });
      setShowNewPlanModal(false);
    } catch (error) {
      console.error('Error creating recovery plan:', error);
    }
  };

  const logDailyProgress = async () => {
    if (!user || !selectedPlan) return;

    try {
      const { data, error } = await supabase
        .from('addiction_daily_logs')
        .insert({
          user_id: user.id,
          recovery_plan_id: selectedPlan.id,
          was_clean: dailyLogForm.was_clean,
          trigger_notes: dailyLogForm.trigger_notes,
          coping_strategy_used: dailyLogForm.coping_strategy_used,
          mood_rating: dailyLogForm.mood_rating,
          notes: dailyLogForm.notes
        })
        .select()
        .single();

      if (error) throw error;

      setDailyLogs(prev => [data, ...prev]);
      
      // Update days clean if user was clean today
      if (dailyLogForm.was_clean) {
        const updatedDaysClean = selectedPlan.days_clean + 1;
        await supabase
          .from('addiction_recovery_plans')
          .update({ days_clean: updatedDaysClean })
          .eq('id', selectedPlan.id);

        setRecoveryPlans(prev => 
          prev.map(plan => 
            plan.id === selectedPlan.id 
              ? { ...plan, days_clean: updatedDaysClean }
              : plan
          )
        );
      }

      setDailyLogForm({
        was_clean: true,
        trigger_notes: '',
        coping_strategy_used: '',
        mood_rating: 5,
        notes: ''
      });
      setShowDailyLogModal(false);
    } catch (error) {
      console.error('Error logging daily progress:', error);
    }
  };

  const addictionTypes = [
    "Smoking/Nicotine",
    "Alcohol",
    "Social Media",
    "Gaming",
    "Shopping",
    "Caffeine",
    "Sugar/Junk Food",
    "Other"
  ];

  const copingStrategies = [
    "Deep breathing exercises",
    "Called a friend or family member",
    "Went for a walk",
    "Listened to music",
    "Practiced meditation",
    "Engaged in a hobby",
    "Exercised"
  ];

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Loading your recovery journey...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Hero Section */}
      <Card className="bg-gradient-to-r from-green-50 via-blue-50 to-purple-50 border-green-200 shadow-xl">
        <CardContent className="text-center py-12">
          <div className="text-5xl mb-6">🌟</div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent mb-4">
            Recovery Journey
          </h1>
          <p className="text-xl text-gray-700 mb-8 max-w-3xl mx-auto">
            Take control of your life, one day at a time. Track your progress and build healthy habits that last.
          </p>
          <Button 
            onClick={() => setShowNewPlanModal(true)}
            size="lg"
            className="px-8 flex items-center space-x-2 mx-auto"
          >
            <Plus size={20} />
            <span>Start Recovery Plan</span>
          </Button>
        </CardContent>
      </Card>

      {/* Recovery Plans */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {recoveryPlans.map((plan) => {
          const planLogs = dailyLogs.filter(log => log.recovery_plan_id === plan.id);
          const recentLogs = planLogs.slice(0, 7);
          const cleanDays = recentLogs.filter(log => log.was_clean).length;

          return (
            <Card key={plan.id} className="bg-gradient-to-br from-white to-green-50/30 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-blue-600 rounded-lg flex items-center justify-center">
                      <Shield size={24} className="text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">{plan.addiction_type}</h3>
                      <p className="text-sm text-gray-600">Started {new Date(plan.start_date).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">
                      {plan.days_clean}
                    </div>
                    <div className="text-xs text-gray-600">Days Clean</div>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {plan.description && (
                  <p className="text-gray-700 mb-4">{plan.description}</p>
                )}

                {/* Progress Bar */}
                <div className="mb-6">
                  <div className="flex justify-between text-sm text-gray-600 mb-2">
                    <span>Last 7 days: {cleanDays}/7 clean days</span>
                    <span>{Math.round((cleanDays / 7) * 100)}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div 
                      className="bg-gradient-to-r from-green-500 to-blue-600 h-3 rounded-full transition-all duration-500"
                      style={{ width: `${(cleanDays / 7) * 100}%` }}
                    />
                  </div>
                </div>

                <Button
                  onClick={() => {
                    setSelectedPlan(plan);
                    setShowDailyLogModal(true);
                  }}
                  className="w-full flex items-center justify-center space-x-2"
                >
                  <Calendar size={16} />
                  <span>Log Today's Progress</span>
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* New Recovery Plan Modal */}
      <Modal
        isOpen={showNewPlanModal}
        onClose={() => setShowNewPlanModal(false)}
        title="Create Recovery Plan"
        size="lg"
      >
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              What are you working to overcome? *
            </label>
            <select
              value={newPlan.addiction_type}
              onChange={(e) => setNewPlan({ ...newPlan, addiction_type: e.target.value })}
              className="w-full p-3 border border-purple-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              required
            >
              <option value="">Select type</option>
              {addictionTypes.map((type) => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tell us more (optional)
            </label>
            <textarea
              value={newPlan.description}
              onChange={(e) => setNewPlan({ ...newPlan, description: e.target.value })}
              placeholder="Share your story or what motivated you to start..."
              className="w-full p-3 border border-purple-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
              rows={4}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Target quit date (optional)
            </label>
            <input
              type="date"
              value={newPlan.target_quit_date}
              onChange={(e) => setNewPlan({ ...newPlan, target_quit_date: e.target.value })}
              className="w-full p-3 border border-purple-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>

          <div className="flex justify-end space-x-3">
            <Button variant="outline" onClick={() => setShowNewPlanModal(false)}>
              Cancel
            </Button>
            <Button onClick={createRecoveryPlan} disabled={!newPlan.addiction_type}>
              Create Plan
            </Button>
          </div>
        </div>
      </Modal>

      {/* Daily Log Modal */}
      <Modal
        isOpen={showDailyLogModal}
        onClose={() => setShowDailyLogModal(false)}
        title={`Log Progress - ${selectedPlan?.addiction_type}`}
        size="lg"
      >
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Were you clean today? *
            </label>
            <div className="flex space-x-4">
              <button
                onClick={() => setDailyLogForm({ ...dailyLogForm, was_clean: true })}
                className={`flex-1 p-4 rounded-lg border-2 transition-all duration-200 ${
                  dailyLogForm.was_clean
                    ? 'border-green-500 bg-green-50 text-green-700'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <CheckCircle size={24} className="mx-auto mb-2" />
                <div className="font-medium">Yes, I was clean</div>
              </button>
              <button
                onClick={() => setDailyLogForm({ ...dailyLogForm, was_clean: false })}
                className={`flex-1 p-4 rounded-lg border-2 transition-all duration-200 ${
                  !dailyLogForm.was_clean
                    ? 'border-red-500 bg-red-50 text-red-700'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <AlertTriangle size={24} className="mx-auto mb-2" />
                <div className="font-medium">No, I had a setback</div>
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              What coping strategy did you use?
            </label>
            <select
              value={dailyLogForm.coping_strategy_used}
              onChange={(e) => setDailyLogForm({ ...dailyLogForm, coping_strategy_used: e.target.value })}
              className="w-full p-3 border border-purple-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              <option value="">Select a strategy</option>
              {copingStrategies.map((strategy) => (
                <option key={strategy} value={strategy}>{strategy}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              How was your mood today? (1-10)
            </label>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">Poor</span>
              <input
                type="range"
                min="1"
                max="10"
                value={dailyLogForm.mood_rating}
                onChange={(e) => setDailyLogForm({ ...dailyLogForm, mood_rating: parseInt(e.target.value) })}
                className="flex-1"
              />
              <span className="text-sm text-gray-600">Excellent</span>
              <div className="w-12 text-center font-bold text-purple-600">
                {dailyLogForm.mood_rating}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Additional notes (optional)
            </label>
            <textarea
              value={dailyLogForm.notes}
              onChange={(e) => setDailyLogForm({ ...dailyLogForm, notes: e.target.value })}
              placeholder="How are you feeling? Any insights or reflections..."
              className="w-full p-3 border border-purple-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
              rows={3}
            />
          </div>

          <div className="flex justify-end space-x-3">
            <Button variant="outline" onClick={() => setShowDailyLogModal(false)}>
              Cancel
            </Button>
            <Button onClick={logDailyProgress}>
              Save Progress
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};